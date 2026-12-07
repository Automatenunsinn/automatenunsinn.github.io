import { SerialPort } from '../types/webserial.js';

export interface VdaiOptions {
    deleteData: boolean;
    accounting: string;
    statistics: boolean;
    lastCollections: boolean;
    copy: boolean;
    checksum: boolean;
}

export function buildVdaiCode(options: VdaiOptions): string {
    // Mega Fifty-Five ROM 0x10e06: eight key digits, then eight option slots.
    return 'S01010101'
        + (options.deleteData ? 'L' : 'l')
        + (options.accounting || ' ')
        + (options.statistics ? 'S' : ' ')
        + (options.lastCollections ? 'L' : ' ')
        + (options.copy ? 'K' : ' ')
        + (options.checksum ? 'C' : ' ')
        + '  ';
}

export function formatVdaiPrintout(data: Uint8Array): string {
    const text: number[] = [];
    for (let i = 0; i < data.length; i++) {
        if (data[i] === 0x1b) {
            // ESC K n identifies a print section; n can also be above ASCII.
            if (data[i + 1] === 0x4b || data[i + 1] === 0x66) i += 2;
            else if (data[i + 1] === 0x43) i += 5; // ESC C + four checksum digits
            else i++;
        } else if (data[i] === 0x0a || data[i] === 0x0d || data[i] === 0x09
            || (data[i] >= 0x20 && data[i] !== 0x7f)) {
            text.push(data[i]);
        }
    }
    return new TextDecoder('iso-8859-1').decode(new Uint8Array(text))
        .replace(/\r\n?/g, '\n').trimEnd();
}

export async function receiveVdaiPrintout(
    port: SerialPort,
    code: string,
    onData: (chunk: Uint8Array) => void,
    onStatus: (text: string) => void,
    timeoutMs: number = 5000,
    signal?: AbortSignal
): Promise<void> {
    signal?.throwIfAborted();
    if (!/^S[0-9]{8}[lL][ eEgG][ S][ L][ K][ C] {2}$/.test(code)) {
        throw new Error('Ungültiger VDAI-Befehl. Bitte die Druckoptionen erneut auswählen.');
    }
    if (!port.readable || !port.writable) throw new Error('Keine serielle Verbindung.');

    const reader = port.readable.getReader();
    const writer = port.writable.getWriter();
    const cancelRead = (): void => { void reader.cancel().catch(() => {}); };
    signal?.addEventListener('abort', cancelRead, { once: true });
    async function read(): Promise<Uint8Array> {
        signal?.throwIfAborted();
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
            const result = await Promise.race([
                reader.read(),
                new Promise<never>((_, reject) => {
                    timer = setTimeout(() => reject(new Error(
                        'Zeitüberschreitung: Der Automat hat die Übertragung nicht abgeschlossen.'
                    )), timeoutMs);
                })
            ]);
            signal?.throwIfAborted();
            if (result.done) throw new Error('Die Verbindung wurde vor dem Übertragungsende geschlossen.');
            return result.value;
        } finally {
            clearTimeout(timer);
        }
    }

    try {
        onStatus('Warte auf Antwort des Automaten...');
        await writer.write(new Uint8Array([0x05, 0x1b]));
        let handshakeLength = 0;
        let chunk: Uint8Array;
        while (true) {
            chunk = await read();
            const end = chunk.indexOf(0x0a);
            handshakeLength += end < 0 ? chunk.length : end + 1;
            if (handshakeLength > 128) throw new Error('Ungültige Antwort des Automaten.');
            if (end >= 0) {
                chunk = chunk.subarray(end + 1);
                break;
            }
        }

        signal?.throwIfAborted();
        await writer.write(new TextEncoder().encode(code + '\n'));
        onStatus('Druckerausgabe wird empfangen...');
        let bytesReceived = 0;
        while (true) {
            const end = chunk.indexOf(0x16);
            const data = end >= 0 ? chunk.subarray(0, end + 1) : chunk;
            if (data.length) {
                onData(data);
                bytesReceived += data.length;
            }
            if (end >= 0) {
                signal?.throwIfAborted();
                if (bytesReceived < 8) throw new Error('Der Automat hat keinen Ausdruck gesendet.');
                await writer.write(new Uint8Array([0x16]));
                onStatus('Übertragung abgeschlossen und bestätigt.');
                return;
            }
            chunk = await read();
        }
    } finally {
        signal?.removeEventListener('abort', cancelRead);
        // A timeout leaves reader.read() pending. Cancel it before releasing/closing.
        try {
            await reader.cancel();
        } catch {
            // A disconnected device may already have errored the stream.
        } finally {
            reader.releaseLock();
            writer.releaseLock();
        }
    }
}
