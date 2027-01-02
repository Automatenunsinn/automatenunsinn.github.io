/** @jest-environment jsdom */
import { readFileSync } from 'node:fs';
import { TextEncoder } from 'node:util';

test('file handlers work before PTB resolves and cleared files stay clear after CRC lookup', async () => {
    Object.assign(global, { TextEncoder });
    document.body.innerHTML = readFileSync('src/pages/bpatcher.html', 'utf8');
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
    let finishCrc!: () => void;
    const pending = new Promise<void>(resolve => { finishCrc = resolve; });
    global.fetch = jest.fn().mockImplementation(async url => {
        if (url === 'ptb.csv') return pending.then(() => ({ ok: false, status: 503 }));
        await pending;
        return { ok: false, status: 503 };
    });
    await import('../src/bpatcher');
    document.dispatchEvent(new Event('DOMContentLoaded'));
    const input = document.querySelector<HTMLInputElement>('#singleRom')!;
    const files = [{ name: 'first.bin', size: 64, arrayBuffer: async () => new ArrayBuffer(64) }];
    Object.defineProperty(input, 'files', { value: files });
    input.dispatchEvent(new Event('change'));
    await Promise.resolve();
    expect(global.fetch).toHaveBeenCalledWith('listcrc.csv');
    const file = files.pop()!;
    input.dispatchEvent(new Event('change'));
    finishCrc();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(document.getElementById('singleRomCrc')?.textContent).toBe('');

    files.push(file);
    input.dispatchEvent(new Event('change'));
    const actions = window as unknown as { loadSingleFile(): Promise<boolean> };
    expect(await actions.loadSingleFile()).toBe(true);
    expect(document.getElementById('singleRomCrc')?.getAttribute('aria-label')).toContain('nicht verfügbar');
    expect(document.querySelector<HTMLButtonElement>('#patchButton')?.disabled).toBe(false);
    warning.mockRestore();
});
