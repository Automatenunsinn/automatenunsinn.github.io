// The white CPU sends all records in order. RAMSET itself is a write command,
// even when only an index is supplied. Never use it to request a record.
export interface RamsetWrite {
    index: number;
    data: string;
}

export async function transferRamset(
    input: ReadableStream<Uint8Array>,
    send: (text: string) => Promise<void>,
    signal: AbortSignal,
    write?: RamsetWrite,
    onRecord?: (record: string) => void
): Promise<string[]> {
    if (write && (!Number.isInteger(write.index) || write.index < 0 || write.index > 0x28
        || !/^(?:[0-9A-F]{2}){1,15}$/.test(write.data))) {
        throw new Error('Ungültiger RAMSET-Schreibauftrag.');
    }
    signal.throwIfAborted();
    const reader = input.getReader();
    const cancel = (): void => { void reader.cancel().catch(() => {}); };
    signal.addEventListener('abort', cancel, { once: true });
    let chunk: Uint8Array = new Uint8Array();
    let offset = 0;

    async function frame(echo: boolean): Promise<string> {
        let line = '';
        while (line.length <= 38) {
            signal.throwIfAborted();
            if (offset === chunk.length) {
                const timer = setTimeout(cancel, 5000);
                try {
                    const result = await reader.read();
                    signal.throwIfAborted();
                    if (result.done) throw new Error('RAMSET: Verbindung unterbrochen oder Zeitlimit erreicht.');
                    chunk = result.value;
                    offset = 0;
                    continue;
                } finally {
                    clearTimeout(timer);
                }
            }
            const char = String.fromCharCode(chunk[offset++] & 0x7f);
            if (!line && (char === '\r' || char === '\n')) continue;
            if (echo) await send(char);
            if (char === '\r') return line;
            line += char;
        }
        throw new Error('RAMSET-Datensatz zu lang.');
    }

    async function command(text: string): Promise<void> {
        signal.throwIfAborted();
        await send(text + '\r');
        if (await frame(false) !== text) throw new Error('Unerwartetes RAMSET-Befehlsecho.');
    }

    async function readAll(): Promise<string[]> {
        await command('GIRADA');
        const records: string[] = [];
        for (let i = 0; i <= 0x28; i++) {
            const index = i.toString(16).toUpperCase().padStart(2, '0');
            const record = await frame(true);
            if (!record.startsWith('RAMSET' + index) || !/^(?:[0-9A-F]{2}){1,15}$/.test(record.slice(8))) {
                throw new Error('Unerwarteter RAMSET-Datensatz für Index ' + index);
            }
            records.push(record);
            onRecord?.(record);
            // Allow the UART to switch back to receive after the echoed CR.
            await new Promise<void>(resolve => setTimeout(resolve, 25));
            await command('RSOK');
        }
        return records;
    }

    try {
        // The firmware may poll the UART only once per machine cycle.
        // Retry only an empty line until the machine echoes it, never a write.
        let ready: ReturnType<typeof reader.read> | undefined;
        let awake = false;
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
                throw new Error('Unerwartete Antwort beim Start der RAMSET-Übertragung.');
            }
            awake = true;
            break;
        }
        if (!awake) throw new Error('RAMSET: Der Automat antwortet nicht.');
        const records = await readAll();
        if (!write) return records;
        const previous = records[write.index];
        if (previous.length !== write.data.length + 8) {
            throw new Error('Erwartete Datenlänge in Bytes: ' + (previous.length - 8) / 2);
        }
        const updated = previous.slice(0, 8) + write.data;
        await command(updated);
        if (await frame(true) !== 'RSOK') throw new Error('RAMSET-Schreibauftrag nicht bestätigt.');
        const verified = await readAll();
        if (verified[write.index] !== updated) throw new Error('RAMSET-Rückleseprüfung fehlgeschlagen.');
        return verified;
    } finally {
        signal.removeEventListener('abort', cancel);
        reader.releaseLock();
    }
}
