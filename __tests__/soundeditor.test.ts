/** @jest-environment jsdom */
import { button, input, openPage, settle } from '../test/pageDom';

jest.mock('../src/utils/ui', () => ({
    ...jest.requireActual('../src/utils/ui'),
    downloadUint8Array: jest.fn()
}));

async function choose(id: string, arrayBuffer: () => Promise<ArrayBuffer>) {
    Object.defineProperty(input(id), 'files', {
        configurable: true, value: [{ name: 'test.bin', arrayBuffer }]
    });
    input(id).dispatchEvent(new Event('change'));
    await settle();
}

test('sound editor blocks pending exports and clears stale ROMs on failed loads', async () => {
    const decode = jest.fn();
    Object.assign(window, {
        ResizeObserver: class { observe() {} },
        AudioContext: class { decodeAudioData = decode; async close() {} }
    });
    Object.assign(URL, { createObjectURL: () => 'blob:test', revokeObjectURL: jest.fn() });
    jest.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    openPage('soundeditor');
    const download = require('../src/utils/ui').downloadUint8Array;
    const build = button('build');
    const data = new Uint8Array(32);
    data[5] = 0x40;
    data[8] = 24;
    data[20] = 32;
    await choose('romFile', async () => data.buffer);
    expect(build.disabled).toBe(false);
    let finish!: () => void;
    decode.mockReturnValue(new Promise(resolve => {
        finish = () => resolve({ length: 1, sampleRate: 44100, numberOfChannels: 1, getChannelData: () => [0.5] });
    }));
    await choose('audioFile', async () => new ArrayBuffer(1));
    expect(build.disabled).toBe(true);
    build.dispatchEvent(new Event('click'));
    expect(download).not.toHaveBeenCalled();
    finish();
    await settle();
    build.click();
    expect(download.mock.calls[0][0][24]).not.toBe(0);
    for (const fail of [async () => new ArrayBuffer(0), async () => { throw new Error('read'); }]) {
        await choose('romFile', async () => data.buffer);
        await choose('romFile', fail);
        expect(build.disabled).toBe(true);
        expect(button('editor').hidden).toBe(true);
        expect(button('romFilename').textContent).not.toContain('test.bin');
        build.dispatchEvent(new Event('click'));
        expect(download).toHaveBeenCalledTimes(1);
    }
});
