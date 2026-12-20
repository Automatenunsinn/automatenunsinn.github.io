import { delay } from './async.js';
export async function writePort(port, data, delayMs = 2) {
    if (!port?.writable)
        throw new Error('Serial port is not writable');
    const writer = port.writable.getWriter();
    try {
        if (delayMs === 0) {
            await writer.write(data);
        }
        else {
            for (const byte of data) {
                await writer.write(new Uint8Array([byte]));
                await delay(delayMs);
            }
        }
    }
    finally {
        writer.releaseLock();
    }
}
export function assembleChunks(chunks, totalLength) {
    const fullData = new Uint8Array(totalLength);
    let offset = 0;
    for (const c of chunks) {
        fullData.set(c, offset);
        offset += c.length;
    }
    return fullData;
}
/** A timeout ends this stream. The caller still owns the reader lock. */
export async function readWithTimeout(reader, timeoutMs = 5000) {
    let timer;
    try {
        return await Promise.race([
            reader.read(),
            new Promise((_, reject) => {
                timer = setTimeout(() => {
                    reject(new Error('Timeout'));
                    void reader.cancel().catch(() => { });
                }, timeoutMs);
            })
        ]);
    }
    finally {
        clearTimeout(timer);
    }
}
export function readLoop(port, onData, onError, onEnd) {
    let reader = null;
    let stopping;
    let stopped = false;
    const doRead = async () => {
        while (!stopped && port.readable) {
            const readable = port.readable;
            reader = readable.getReader();
            try {
                while (!stopped) {
                    const { value, done } = await reader.read();
                    if (stopped)
                        return;
                    if (done) {
                        onEnd?.();
                        return;
                    }
                    if (value)
                        onData(value);
                }
            }
            catch (error) {
                if (!stopped)
                    onError?.(error);
                if (port.readable === readable)
                    return;
            }
            finally {
                reader.releaseLock();
                reader = null;
            }
        }
    };
    const reading = doRead();
    return {
        stop() {
            if (!stopping) {
                stopped = true;
                // Cancellation can reject if the stream has already errored.
                const cancellation = reader?.cancel().catch(() => { });
                stopping = Promise.all([cancellation, reading]).then(() => { });
            }
            return stopping;
        }
    };
}
export async function loadFileFromUrl(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        return new Uint8Array(arrayBuffer);
    }
    catch (error) {
        console.error('Error loading file:', error);
        return null;
    }
}
