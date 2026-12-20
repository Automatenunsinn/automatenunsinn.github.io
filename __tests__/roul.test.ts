/** @jest-environment jsdom */
import { button, input, openPage } from '../test/pageDom';

test('roulette invalidates derived fields and rejects partial or overflowing numbers', () => {
    openPage('roul');
    const serial = input('volumeSerial');
    const request = input('requestCode');
    const download = button('downloadButton');
    serial.value = 'ABCD-0123';
    window.calcRouletteRequestCode();
    window.calculateRouletteCode();
    expect(download.disabled).toBe(false);
    serial.value = 'ABCD-012Z';
    serial.dispatchEvent(new Event('input'));
    expect(request.value).toBe('');
    expect(download.disabled).toBe(true);
    window.calcRouletteRequestCode();
    expect(request.value).toBe('');
    request.value = '2147483647';
    window.calculateRouletteCode();
    expect(download.disabled).toBe(false);
    request.dispatchEvent(new Event('input'));
    expect(input('out').value).toBe('');
    expect(download.disabled).toBe(true);
    for (const value of ['123x', '-1', '2147483648', '1.2', '']) {
        request.value = value;
        window.calculateRouletteCode();
        expect(download.disabled).toBe(true);
    }
});
