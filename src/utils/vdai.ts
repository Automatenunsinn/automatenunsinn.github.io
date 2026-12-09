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

export function formatVdaiComputerReadout(data: Uint8Array): string {
    const text: number[] = [];
    for (const byte of data) {
        if (byte === 0x0a || byte === 0x0d || byte === 0x09 || (byte >= 0x20 && byte <= 0x7e)) {
            text.push(byte);
        }
    }
    return new TextDecoder('iso-8859-1').decode(new Uint8Array(text)).replace(/\r\n?/g, '\n').trimEnd();
}

export async function receiveVdaiComputerReadout(
    port: SerialPort,
    configuration: string,
    onData: (chunk: Uint8Array) => void,
    onStatus: (text: string) => void,
    timeoutMs: number = 5000,
    signal?: AbortSignal
): Promise<void> {
    signal?.throwIfAborted();
    if (!/^[1-4]$/.test(configuration)) throw new Error('Ungültige VDAI-Prüfkonfiguration.');
    if (!port.readable || !port.writable) throw new Error('Keine serielle Verbindung.');

    const reader = port.readable.getReader();
    const writer = port.writable.getWriter();
    const cancelRead = (): void => { void reader.cancel().catch(() => {}); };
    signal?.addEventListener('abort', cancelRead, { once: true });
    let pending: Uint8Array<ArrayBufferLike> = new Uint8Array();
    let receivedData = false;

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

    async function readLine(): Promise<Uint8Array> {
        const line: number[] = [];
        while (line.length < 128) {
            while (pending.length) {
                const byte = pending[0];
                pending = pending.subarray(1);
                if (byte === 0x0a) return new Uint8Array(line);
                line.push(byte);
            }
            pending = await read();
        }
        throw new Error('Ungültige Steuersequenz vom Automaten.');
    }

    try {
        onStatus('Warte auf Gerätekenndaten...');
        await writer.write(new Uint8Array([0x05, 0x0a]));
        let identification: Uint8Array<ArrayBufferLike> = new Uint8Array();
        for (let attempt = 0; attempt < 3; attempt++) {
            const line = await readLine();
            if (line[0] === 0x1b && line[1] === 0x50) {
                identification = line;
                break;
            }
        }
        if (identification[0] !== 0x1b || identification[1] !== 0x50) {
            throw new Error('Ungültige Gerätekenndaten vom Automaten.');
        }

        signal?.throwIfAborted();
        await writer.write(new Uint8Array([0x1b, 0x4d, configuration.charCodeAt(0), 0x0a]));
        onStatus('Prüfkonfiguration gesendet, fordere Spieldatensätze an...');
        const confirmation = await readLine();
        if (confirmation.length !== 3 || confirmation[0] !== 0x1b
            || confirmation[1] !== 0x4d || confirmation[2] !== configuration.charCodeAt(0)) {
            throw new Error('Der Automat hat die Prüfkonfiguration nicht bestätigt.');
        }

        signal?.throwIfAborted();
        await writer.write(new Uint8Array([0x11, 0x0a]));
        onStatus('Spieldatensätze werden empfangen...');
        let record = new Uint8Array();
        while (true) {
            const chunk = pending.length ? pending : await read();
            pending = new Uint8Array();
            for (let index = 0; index < chunk.length; index++) {
                const byte = chunk[index];
                if (record.length >= 2 && record[record.length - 2] === 0x1b
                    && [0x44, 0x45, 0x46].includes(record[record.length - 1]) && byte === 0x0a) {
                    record = new Uint8Array([...record, byte]);
                    onData(record);
                    receivedData ||= record.length > 0;
                    if (!receivedData) throw new Error('Der Automat hat keine Spieldatensätze gesendet.');
                    return;
                }
                if (byte === 0x04) {
                    if (record.length) onData(record);
                    if (!receivedData && record.length === 0) {
                        throw new Error('Der Automat hat keine Spieldatensätze gesendet.');
                    }
                    return;
                }
                if (record.length && record[record.length - 1] === 0x1b
                    && (byte === 0x44 || byte === 0x45 || byte === 0x46)) {
                    record = new Uint8Array([...record, byte]);
                    continue;
                }
                record = new Uint8Array([...record, byte]);
                if (byte === 0x03) {
                    onData(record);
                    receivedData = true;
                    record = new Uint8Array();
                }
            }
        }
    } finally {
        signal?.removeEventListener('abort', cancelRead);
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
        await writer.write(new Uint8Array([0x05]));
        // The host sends the VDAI command immediately after the short acknowledgement delay.
        await new Promise<void>((resolve, reject) => {
            const timer = setTimeout(() => {
                signal?.removeEventListener('abort', abortDelay);
                resolve();
            }, 100);
            const abortDelay = (): void => {
                clearTimeout(timer);
                reject(signal?.reason ?? new DOMException('Aborted', 'AbortError'));
            };
            signal?.addEventListener('abort', abortDelay, { once: true });
        });
        signal?.throwIfAborted();
        const command = `\x1b${code.padEnd(17, ' ')}\n`;
        await writer.write(new TextEncoder().encode(command));
        onStatus('Druckerausgabe wird empfangen...');
        let bytesReceived = 0;
        let chunk: Uint8Array<ArrayBufferLike> = new Uint8Array();
        let printoutStarted = false;
        while (true) {
            if (!printoutStarted) {
                const sectionStart = chunk.findIndex((byte, index) => byte === 0x1b && chunk[index + 1] === 0x4b);
                if (sectionStart < 0) {
                    chunk = chunk[chunk.length - 1] === 0x1b ? chunk.subarray(-1) : new Uint8Array();
                    chunk = new Uint8Array([...chunk, ...await read()]);
                    continue;
                }
                chunk = chunk.subarray(sectionStart);
                printoutStarted = true;
            }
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
