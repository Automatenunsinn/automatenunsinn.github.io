/** @jest-environment jsdom */
import { downloadUint8Array } from '../src/utils/ui';

test('binary downloads contain only the selected byte range', async () => {
    const create = jest.fn(() => 'blob:test');
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: jest.fn() });
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
        downloadUint8Array(Uint8Array.of(1, 2, 3, 4).subarray(1, 3), 'test.bin');
        const reader = new FileReader();
        const result = new Promise(resolve => { reader.onload = () => resolve(reader.result); });
        reader.readAsArrayBuffer(jest.mocked(URL.createObjectURL).mock.calls[0][0] as Blob);
        expect(new Uint8Array(await result as ArrayBuffer)).toEqual(Uint8Array.of(2, 3));
    } finally {
        click.mockRestore();
    }
});
