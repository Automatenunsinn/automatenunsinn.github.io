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
    // Eight key digits followed by eight option slots.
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
    return Array.from(data, byte => {
        if (byte === 0x1b) return '[ESC]';
        if (byte === 0x03) return '[ETX]\n';
        if (byte === 0x0a || byte === 0x0d || (byte >= 0x20 && byte <= 0x7e)) return String.fromCharCode(byte);
        return '[0x' + byte.toString(16).toUpperCase().padStart(2, '0') + ']';
    }).join('')
        .replace(/\r\n?/g, '\n').trimEnd();
}

export interface VdaiComputerSession {
    sendBooking(record: string): Promise<void>;
    reply(allow: boolean): Promise<void>;
}

export interface VdaiComputerEvents {
    onReady?: (session: VdaiComputerSession) => void;
    onReceive?: (chunk: Uint8Array) => void;
    onBooking?: (record: string | null) => void;
    onAwaitingAnswer?: (waiting: boolean) => void;
}

// Tables 9 and 10: amounts, YYMMDD, hhmmsss, state, reserved byte.
function isBooking(record: string): boolean {
    return /^(?:[0-2][0-9]{2}[0-9]{13}[01]0|[A-C][A-J]{3}[0-9]{13}00)$/.test(record);
}

export function buildVdaiBooking(kind: string, cents: number, timestamp: string, paused: boolean): string {
    if (!Number.isInteger(cents) || cents < 0 || !/^\d{13}$/.test(timestamp)) {
        throw new Error('Ungültiger Betrag oder Zeitstempel.');
    }
    let amount: string;
    if (kind === 'stake' && cents <= 299) amount = cents.toString().padStart(3, '0');
    else if (kind === 'win' && cents <= 2999 && !paused) {
        amount = cents.toString().padStart(4, '0').replace(/\d/g, digit => String.fromCharCode(65 + Number(digit)));
    } else throw new Error('Einsatz: 0–299 Cent; Gewinn: 0–2999 Cent, Zustand aktiv.');
    return amount + timestamp + (paused ? '1' : '0') + '0';
}

function validateIdentification(line: Uint8Array): void {
    const text = new TextDecoder().decode(line);
    const data = text.slice(2);
    const count = Number(data.slice(61, 65));
    if (!text.startsWith('\x1bP') || data.length < 66
        || !/^[\x20-\x7e]{3}\/[A-Z][A-Z0-9 -]{29}\/[\x20-\x7a]{6}\d{6}[\x20-\x7a]{6}\d{6}[1-4][0-9]\d{4}\x03/.test(data)
        || data.split('\x03').length !== count + 2 || !data.endsWith('\x03')
        || data.slice(66).split('\x03').slice(0, -1).some(row => !/^[\x20-\x7a]{7,8}$/.test(row))) {
        throw new Error('Ungültige Gerätekenndaten (Tabelle 8).');
    }
}

export async function receiveVdaiComputerReadout(
    port: SerialPort,
    configuration: string,
    onData: (chunk: Uint8Array) => void,
    onStatus: (text: string) => void,
    timeoutMs: number = 5000,
    signal?: AbortSignal,
    events: VdaiComputerEvents = {}
): Promise<void> {
    signal?.throwIfAborted();
    if (!/^[1-4]$/.test(configuration)) throw new Error('Ungültige VDAI-Prüfkonfiguration.');
    if (!port.readable || !port.writable) throw new Error('Keine serielle Verbindung.');
    const reader = port.readable.getReader();
    const writer = port.writable.getWriter();
    const cancelRead = (): void => { void reader.cancel().catch(() => {}); };
    signal?.addEventListener('abort', cancelRead, { once: true });
    const encoder = new TextEncoder();
    let pending: Uint8Array<ArrayBufferLike> = new Uint8Array();
    let started = false;
    let ready = false;
    let booking: string | null = null;
    let awaitingAnswer = false;
    let stage = 'Gerätekenndaten';
    let receivedTail = new Uint8Array();
    function protocolError(message: string): Error {
        const hex = Array.from(receivedTail, byte => byte.toString(16).toUpperCase().padStart(2, '0')).join(' ');
        return new Error(`${message} Phase: ${stage}. RX (Hex, letzte 64 Bytes): ${hex || 'keine'}`);
    }
    // All writes, including EOT on cancellation, use this writer in order.
    let writes: Promise<void> = Promise.resolve();
    function write(text: string): Promise<void> {
        const operation = writes.then(() => writer.write(encoder.encode(text)));
        writes = operation.catch(() => {});
        return operation;
    }
    async function read(timed: boolean): Promise<Uint8Array> {
        signal?.throwIfAborted();
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
            const result = await Promise.race([
                reader.read(),
                new Promise<never>((_, reject) => {
                    if (timed) timer = setTimeout(() => reject(new Error('Zeitüberschreitung beim Messstart.')), timeoutMs);
                })
            ]);
            if (signal?.aborted) return new Uint8Array();
            if (result.done) throw new Error('Die Verbindung wurde während der Messung geschlossen.');
            receivedTail = new Uint8Array([...receivedTail, ...result.value].slice(-64));
            events.onReceive?.(result.value);
            return result.value;
        } finally { clearTimeout(timer); }
    }
    async function frame(timed: boolean, identification = false): Promise<Uint8Array> {
        const bytes: number[] = [];
        while (!signal?.aborted) {
            if (!pending.length) pending = await read(timed);
            while (pending.length) {
                const byte = pending[0];
                pending = pending.subarray(1);
                // Some printers reply with 11 1B 53 1A 01 0A.
                // Recognize it as a different protocol; never use it as PTB identification.
                const printerReply = stage === 'Gerätekenndaten'
                    && (bytes[0] === 0x11 || (bytes[0] === 0x1b && bytes[1] === 0x53));
                if (!printerReply && !(stage === 'Gerätekenndaten' && bytes.length === 0 && byte === 0x11)
                    && byte !== 0x1b && byte !== 0x03 && byte !== 0x0a && (byte < 0x20 || byte > 0x7e)) {
                    throw protocolError(`Ungültiges Zeichen 0x${byte.toString(16).toUpperCase().padStart(2, '0')} im Messprotokoll.`);
                }
                bytes.push(byte);
                const control = bytes[0] === 0x1b || bytes[0] === 0x11;
                if ((control && byte === 0x0a) || (!control && byte === 0x03)) {
                    if (printerReply) {
                        onData(new Uint8Array(bytes));
                        throw protocolError('VDAI-Druckerantwort statt PTB-Gerätekenndaten empfangen. '
                            + 'Für Ausdrucke „VDAI-Drucker“ wählen. Für den Messcomputer ist ein freigeschalteter '
                            + 'PTB-Prüfzugang nach Technischer Richtlinie 4.1 erforderlich; dieser muss vom Gerät unterstützt werden.');
                    }
                    return new Uint8Array(bytes);
                }
                if (bytes.length > (identification ? 100000 : 128)) throw new Error('Datensatz zu lang.');
            }
        }
        return new Uint8Array();
    }
    const session: VdaiComputerSession = {
        async sendBooking(record) {
            if (!ready || signal?.aborted || !['1', '2'].includes(configuration) || awaitingAnswer || !isBooking(record)) {
                throw new Error('Keine gültige Buchungsanfrage möglich.');
            }
            awaitingAnswer = true;
            events.onAwaitingAnswer?.(true);
            await write(record + '\x03');
        },
        async reply(allow) {
            if (!ready || signal?.aborted || configuration !== '3' || !booking) throw new Error('Keine offene Buchungsanfrage.');
            const request = booking;
            const stake = /^[0-2]/.test(request);
            const amountLength = stake ? 3 : 4;
            const time = request.slice(amountLength + 6, amountLength + 12);
            const paused = stake && request[16] === '1';
            const reply = allow
                ? (paused ? 'y' : 'Y') + request.slice(0, amountLength + 6) + time
                : (paused ? 'n' : 'N') + time;
            booking = null;
            events.onBooking?.(null);
            await write(reply + '\x03');
        }
    };
    try {
        onStatus('Warte auf Gerätekenndaten...');
        started = true;
        await write('\x05\n');
        const identification = await frame(true, true);
        if (signal?.aborted) return;
        validateIdentification(identification.subarray(0, -1));
        onData(identification);
        stage = 'Prüfkonfiguration';
        onStatus('Warte auf Bestätigung der Prüfkonfiguration...');
        await write('\x1bM' + configuration + '\n');
        let confirmation = await frame(true, true);
        // A separate KE may supply its own identification (section 5.3.1.2).
        if (confirmation[0] === 0x1b && confirmation[1] === 0x50) {
            validateIdentification(confirmation.subarray(0, -1));
            onData(confirmation);
            confirmation = await frame(true);
        }
        if (signal?.aborted) return;
        if (new TextDecoder().decode(confirmation) !== '\x1bM' + configuration + '\n') {
            throw new Error('Der Automat hat die Prüfkonfiguration nicht bestätigt.');
        }
        stage = 'Empfangsbereitschaft';
        onStatus('Warte auf Empfangsbereitschaft...');
        await write('\x11\n');
        const initial = await frame(true);
        if (signal?.aborted) return;
        const expected = ['1', '2'].includes(configuration) ? '\x1bE\n' : '\x1bD\n';
        if (new TextDecoder().decode(initial) !== expected) throw new Error('Ungültige Bereitschaftsmeldung.');
        onData(initial);
        ready = true;
        stage = 'Spieldatensätze';
        onStatus('Messung aktiv. Zum Beenden „Messung stoppen“ wählen.');
        events.onReady?.(session);
        while (!signal?.aborted) {
            const record = await frame(false);
            if (signal?.aborted) break;
            const text = new TextDecoder().decode(record);
            onData(record);
            if (text.startsWith('\x1b')) throw new Error('Fehlerhafte Steuersequenz während der Messung.');
            const body = text.slice(0, -1);
            const isAnswer = /^(?:[Yy](?:[0-2][0-9]{2}|[A-C][A-J]{3})[0-9]{12}|[Nn][0-9]{6})$/.test(body);
            const isBalance = /^[P-T][0-9]{12}$/.test(body);
            if (!isBooking(body) && !isAnswer && !isBalance) throw new Error('Ungültiger Spieldatensatz.');
            if (['1', '2'].includes(configuration)) {
                if (!isAnswer || !awaitingAnswer) throw new Error('Unerwartete KE-Antwort.');
                awaitingAnswer = false;
                events.onAwaitingAnswer?.(false);
                onStatus('KE-Antwort empfangen. Nächste Buchungsanfrage möglich.');
            } else if (configuration === '3') {
                if (isAnswer) throw new Error('Unerwartete Antwort einer internen KE in Modus B.');
                if (isBooking(body)) {
                    if (booking) throw new Error('Weitere Buchungsanfrage vor KE-Antwort.');
                    booking = body;
                    events.onBooking?.(body);
                }
            }
        }
    } catch (error) {
        if (!signal?.aborted) onStatus('Messprotokoll: ' + String(error));
        throw error;
    } finally {
        ready = false;
        events.onBooking?.(null);
        signal?.removeEventListener('abort', cancelRead);
        try {
            if (started) await write('\x04\n');
        } finally {
            try { await reader.cancel(); }
            finally { reader.releaseLock(); writer.releaseLock(); }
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
    let pendingRead: ReturnType<typeof reader.read> | undefined;
    function nextChunk() {
        return pendingRead ??= reader.read();
    }

    let bytesReceived = 0;
    const greeting: number[] = [];
    async function poll(ms: number): Promise<Uint8Array | null> {
        signal?.throwIfAborted();
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
            const result = await Promise.race([
                nextChunk(),
                new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), ms); })
            ]);
            signal?.throwIfAborted();
            if (!result) return null;
            pendingRead = undefined;
            if (result.done) throw new Error('Die Verbindung wurde vor dem Übertragungsende geschlossen.');
            return result.value;
        } finally {
            clearTimeout(timer);
        }
    }

    async function read(): Promise<Uint8Array> {
        const chunk = await poll(timeoutMs);
        if (chunk) return chunk;
        const reason = bytesReceived ? 'Übertragungsende (SYN) fehlt.' : 'Kein Druckbeginn (ESC K) empfangen.';
        throw new Error('Zeitüberschreitung: ' + reason);
    }

    try {
        onStatus('Warte auf Antwort des Automaten...');
        // Dataprint repeats ENQ until the machine responds. Bound the wait
        // for older machines that expect a command without a greeting.
        const deadline = Date.now() + Math.min(timeoutMs, 1000);
        do {
            await writer.write(new Uint8Array([0x05]));
            const reply = await poll(Math.min(100, Math.max(0, deadline - Date.now())));
            if (reply) {
                for (const byte of reply) greeting.push(byte);
                break;
            }
        } while (Date.now() < deadline);

        // A printer identification starts with optional XON, ESC S and two
        // identifier bytes. Read any model-specific suffix through LF.
        const start = greeting[0] === 0x11 ? 1 : 0;
        const prefix = [0x1b, 0x53];
        const identifying = () => prefix.every((byte, i) =>
            start + i >= greeting.length || greeting[start + i] === byte);
        const frameDeadline = Date.now() + timeoutMs;
        while (greeting.length && identifying() && !greeting.includes(0x0a)) {
            if (greeting.length >= 64 || Date.now() >= frameDeadline) {
                throw new Error('Unvollständige Druckerkennung (LF fehlt).');
            }
            const part = await poll(frameDeadline - Date.now());
            if (!part) throw new Error('Zeitüberschreitung: Unvollständige Druckerkennung (LF fehlt).');
            for (const byte of part) greeting.push(byte);
        }
        const st25 = identifying() && greeting[start + 2] === 0x0e && greeting[start + 3] === 0x01;
        if (greeting.length) {
            const hex = greeting.slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join(' ').toUpperCase();
            onStatus(`Antwort auf ENQ (Hex): ${hex}`);
        } else {
            onStatus('Keine Antwort auf ENQ. Sende Druckbefehl ohne Kennung.');
        }
        // Dataprint sends the whole line in one burst after a short delay.
        if (greeting.length) await new Promise<void>(resolve => setTimeout(resolve, st25 ? 7 : 100));
        signal?.throwIfAborted();
        await writer.write(new TextEncoder().encode(`\x1b${code}\n`));
        onStatus('Druckbefehl gesendet. Warte auf Druckbeginn...');
        let chunk: Uint8Array<ArrayBufferLike> = new Uint8Array(greeting);
        let printoutStarted = false;
        while (true) {
            if (!printoutStarted) {
                const sectionStart = chunk.findIndex((byte, index) => byte === 0x1b && chunk[index + 1] === 0x4b);
                if (sectionStart < 0) {
                    if (st25) {
                        // ST25 sends ESC f1 or f2 when it rejects a print request.
                        const error = chunk.findIndex((byte, i) => byte === 0x1b && chunk[i + 1] === 0x66);
                        if (error >= 0 && chunk[error + 2] === 0x31) throw new Error('ST25: Druckerschlüssel abgelehnt (f1).');
                        if (error >= 0 && chunk[error + 2] === 0x32) throw new Error('ST25: Druckauftrag abgelehnt (f2).');
                    }
                    chunk = chunk.subarray(-2);
                    chunk = new Uint8Array([...chunk, ...await read()]);
                    continue;
                }
                chunk = chunk.subarray(sectionStart);
                printoutStarted = true;
                onStatus('Druckerausgabe wird empfangen...');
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
                if (st25) {
                    await new Promise<void>(resolve => setTimeout(resolve, 10));
                    signal?.throwIfAborted();
                }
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
