type Send = (text: string) => Promise<void>;

export async function wakeAdp(
    reader: ReadableStreamDefaultReader<Uint8Array>, send: Send, signal: AbortSignal
): Promise<void> {
    // The firmware may poll the UART only once per machine cycle.
    // Retry only an empty line until the machine echoes it, never a write.
    let ready: ReturnType<typeof reader.read> | undefined;
    for (let attempt = 0; attempt < 100; attempt++) {
        signal.throwIfAborted();
        await send('\r');
        const response = await Promise.race([
            ready ??= reader.read(),
            new Promise<null>(resolve => setTimeout(() => resolve(null), 200))
        ]);
        signal.throwIfAborted();
        if (!response) continue;
        if (response.done || !response.value.length || !response.value.every(b => (b & 0x7f) === 13)) {
            throw new Error('Unerwartete Antwort beim Verbindungsaufbau.');
        }
        return;
    }
    throw new Error('Der Automat antwortet nicht.');
}

export function buildAdpTime(date: Date): string {
    // The RTC expects packed decimal fields and counts Sunday as day 1.
    const fields = [date.getHours(), date.getMinutes(), date.getDate(),
        date.getMonth() + 1, date.getFullYear() % 100, date.getDay() + 1, date.getSeconds()];
    return '**ZEIT*:' + fields.map(n => String(n).padStart(2, '0')).join('');
}

export async function sendAdpService(
    input: ReadableStream<Uint8Array>, send: Send, signal: AbortSignal, command: string,
    onHeader: () => void
): Promise<void> {
    signal.throwIfAborted();
    const reader = input.getReader();
    const cancel = (): void => { void reader.cancel().catch(() => {}); };
    signal.addEventListener('abort', cancel, { once: true });
    const request = command + '\r';
    let echoed = 0;
    let packet = '';
    let started = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        await wakeAdp(reader, send, signal);
        signal.throwIfAborted();
        await send(request);
        while (true) {
            // The simulation can run for a long time between progress reports.
            if (!started || packet) timer = setTimeout(cancel, 5000);
            const { value, done } = await reader.read();
            clearTimeout(timer);
            signal.throwIfAborted();
            if (done) throw new Error('Verbindung unterbrochen oder Zeitlimit erreicht.');
            for (const raw of value) {
                signal.throwIfAborted();
                const char = String.fromCharCode(raw & 0x7f);
                if (echoed < request.length) {
                    if (!echoed && char === '\r') continue;
                    if (char !== request[echoed++]) throw new Error('Unerwartetes Befehlsecho.');
                    if (echoed === request.length && command !== 'MILLIONENSPIEL') return;
                    continue;
                }
                if (!packet && char !== '\x11') throw new Error('Unerwarteter Beginn des Testberichts.');
                await send('@');
                packet += char;
                if (packet.endsWith('\x02\r')) {
                    if (!started) onHeader();
                    started = true;
                    if (packet.includes('ZUSAMMENFASSUNG')) return;
                    packet = '';
                }
            }
        }
    } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
        reader.releaseLock();
    }
}
