import { fetchAsset } from './assets.js';
import { delay } from './async.js';
import { SerialPort } from '../types/webserial.js';

export async function writePort(port: SerialPort, data: Uint8Array, delayMs: number = 2): Promise<void> {
    if (!port?.writable) throw new Error('Serial port is not writable');

    const writer = port.writable.getWriter();
    try {
        if (delayMs === 0) {
            await writer.write(data);
        } else {
            for (const byte of data) {
                await writer.write(new Uint8Array([byte]));
                await delay(delayMs);
            }
        }
    } finally {
        writer.releaseLock();
    }
}

export function assembleChunks(chunks: Uint8Array[], totalLength: number): Uint8Array {
    const fullData = new Uint8Array(totalLength);
    let offset = 0;
    for (const c of chunks) {
        fullData.set(c, offset);
        offset += c.length;
    }
    return fullData;
}

/** A timeout ends this stream. The caller still owns the reader lock. */
export async function readWithTimeout(
    reader: ReadableStreamDefaultReader<Uint8Array>,
    timeoutMs: number = 5000
): Promise<{ value?: Uint8Array; done?: boolean }> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        return await Promise.race([
            reader.read(),
            new Promise<never>((_, reject) => {
                timer = setTimeout(() => {
                    reject(new Error('Timeout'));
                    void reader.cancel().catch(() => {});
                }, timeoutMs);
            })
        ]);
    } finally {
        clearTimeout(timer);
    }
}

export function readLoop(
    port: SerialPort,
    onData: (data: Uint8Array) => void,
    onError?: (error: any) => void,
    onEnd?: () => void
): { stop: () => Promise<void> } {
    let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
    let stopping: Promise<void> | undefined;
    let stopped = false;

    const doRead = async (): Promise<void> => {
        while (!stopped && port.readable) {
            const readable = port.readable;
            reader = readable.getReader();
            try {
                while (!stopped) {
                    const { value, done } = await reader.read();
                    if (stopped) return;
                    if (done) {
                        onEnd?.();
                        return;
                    }
                    if (value) onData(value);
                }
            } catch (error) {
                if (!stopped) onError?.(error);
                if (port.readable === readable) return;
            } finally {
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
                const cancellation = reader?.cancel().catch(() => {});
                stopping = Promise.all([cancellation, reading]).then(() => {});
            }
            return stopping;
        }
    };
}

export async function loadFileFromUrl(url: string): Promise<Uint8Array | null> {
    try {
        const response = await fetchAsset(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        return new Uint8Array(arrayBuffer);
    } catch (error) {
        console.error('Error loading file:', error);
        return null;
    }
}
