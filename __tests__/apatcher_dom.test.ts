/** @jest-environment jsdom */

import { readFileSync } from 'fs';
import { join } from 'path';

jest.mock('../src/apatcherCore', () => ({
    mergeAdpRoms: jest.fn(() => new Uint8Array([1, 2])),
    patchAdpRom: jest.fn(() => ({ rom: new Uint8Array([3, 4]), changes: ['Patched'] })),
    splitAdpRom: jest.fn(() => [new Uint8Array([3]), new Uint8Array([4])])
}));

jest.mock('../src/utils/ui', () => ({ downloadBlob: jest.fn() }));

import { downloadBlob } from '../src/utils/ui';

import { patchAdpRom } from '../src/apatcherCore';

test('checksum checkbox defaults to preserve and invalidates downloads when changed', async () => {
    document.documentElement.innerHTML = readFileSync(join(__dirname, '../src/pages/apatcher.html'), 'utf8');
    const checksum = document.getElementById('checksum') as HTMLInputElement;
    expect(checksum.type).toBe('checkbox');
    expect(checksum.checked).toBe(true);
    expect(document.querySelector('select')).toBeNull();

    const read = jest.spyOn(FileReader.prototype, 'readAsArrayBuffer').mockImplementation(function (
        this: FileReader
    ) {
        Object.defineProperty(this, 'result', { configurable: true, value: new ArrayBuffer(1) });
        this.onload?.call(this, new ProgressEvent('load') as ProgressEvent<FileReader>);
    });
    for (const id of ['u2Rom', 'u6Rom']) {
        Object.defineProperty(document.getElementById(id), 'files', {
            value: [new File(['x'], id + '.bin')]
        });
    }

    require('../src/apatcher');
    document.dispatchEvent(new Event('DOMContentLoaded'));
    document.getElementById('loadButton')!.click();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    document.getElementById('patchButton')!.click();
    expect(patchAdpRom).toHaveBeenLastCalledWith(
        expect.any(Uint8Array),
        expect.objectContaining({ checksum: 'preserve' })
    );
    expect((document.getElementById('downloadButton') as HTMLButtonElement).disabled).toBe(false);
    document.getElementById('downloadButton')!.click();
    expect(downloadBlob).toHaveBeenCalledTimes(2);
    expect(downloadBlob).toHaveBeenNthCalledWith(1, expect.any(Blob), 'u2Rom_patched.u2');
    expect(downloadBlob).toHaveBeenNthCalledWith(2, expect.any(Blob), 'u6Rom_patched.u6');

    checksum.checked = false;
    checksum.dispatchEvent(new Event('change'));
    expect((document.getElementById('downloadButton') as HTMLButtonElement).disabled).toBe(true);
    document.getElementById('patchButton')!.click();
    expect(patchAdpRom).toHaveBeenLastCalledWith(
        expect.any(Uint8Array),
        expect.objectContaining({ checksum: 'none' })
    );
    read.mockRestore();
});
