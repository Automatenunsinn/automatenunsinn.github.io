/** @jest-environment jsdom */
import { button, input, openPage } from '../test/pageDom';

test('PowerTool rejects invalid serials and request codes and clears old results', () => {
    openPage('pt');
    const generate = () => {
        input('volumeSerial').value = 'ABCD-0123';
        window.calcRequestCode();
        window.calculateCode();
        expect(input('requestCode').value).toBe(String((0xABCD0123 + 0x0F9DEE1) & 0x7FFFFFFF));
        expect(input('out').value).toMatch(/^\d+$/);
        expect(button('downloadButton').disabled).toBe(false);
    };
    const expectNoResult = () => {
        expect(input('out').value).toBe('');
        expect(button('downloadButton').disabled).toBe(true);
    };

    for (const serial of ['', 'ABCD', 'ABCD-012Z']) {
        generate();
        input('volumeSerial').value = serial;
        window.calcRequestCode();
        expect(input('requestCode').value).toBe('');
        expect(input('volumeSerial').classList.contains('is-invalid')).toBe(true);
        expectNoResult();
    }
    for (const request of ['', '12abc', '-1']) {
        generate();
        input('requestCode').value = request;
        window.calculateCode();
        expect(input('requestCode').classList.contains('is-invalid')).toBe(true);
        expectNoResult();
    }
});
