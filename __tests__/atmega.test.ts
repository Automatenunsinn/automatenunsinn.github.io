/** @jest-environment jsdom */
import { TextDecoder, TextEncoder } from 'node:util';
import '../src/atmega';

const openPort = jest.fn();

beforeEach(async () => {
    openPort.mockReset();
    document.body.innerHTML = `
        <button id="connectBtn">Verbinden</button>
        <input id="hexFile" type="file">
        <input id="eepromFile" type="file">
        <button id="flashBtn" disabled>Flashen</button>
        <textarea id="logArea"></textarea>
    `;
    Object.defineProperty(globalThis, 'TextDecoder', { value: TextDecoder, configurable: true });
    Object.defineProperty(navigator, 'serial', {
        value: { requestPort: jest.fn().mockResolvedValue({ open: openPort }) },
        configurable: true
    });
    document.dispatchEvent(new Event('DOMContentLoaded'));
    document.querySelector('#hexFile')!.dispatchEvent(new Event('change'));
    document.querySelector('#eepromFile')!.dispatchEvent(new Event('change'));
    document.querySelector<HTMLButtonElement>('#connectBtn')!.click();
    await Promise.resolve();

});

test.each([
    ['#hexFile', 'empty.bin', '', 0, 4096],
    ['#eepromFile', 'empty.bin', '', 0, 256],
    ['#hexFile', 'oversized.bin', 'x'.repeat(4097), 4097, 4096],
    ['#eepromFile', 'oversized.bin', 'x'.repeat(257), 257, 256],
    ['#hexFile', 'out-of-range.hex', ':011000002AC5\n:00000001FF\n', 4097, 4096]
])('%s rejects %s before accessing the programmer', async (input, name, contents, size, capacity) => {
    const flashButton = document.querySelector<HTMLButtonElement>('#flashBtn')!;
    const otherInput = input === '#hexFile' ? '#eepromFile' : '#hexFile';
    await selectFile(otherInput, 'valid.bin', 'data');
    expect(flashButton.disabled).toBe(false);

    await selectFile(input, name, contents);

    expect(flashButton.disabled).toBe(true);
    expect(document.querySelector<HTMLTextAreaElement>('#logArea')!.value)
        .toContain(`hat ${size} Bytes. Erlaubt sind 1 bis ${capacity} Bytes.`);
    flashButton.dispatchEvent(new MouseEvent('click'));
    expect(openPort).not.toHaveBeenCalled();

    await selectFile(input, 'full-size.bin', 'x'.repeat(capacity));
    expect(flashButton.disabled).toBe(false);
});

async function selectFile(inputId: string, name: string, contents: string): Promise<void> {
    const input = document.querySelector<HTMLInputElement>(inputId)!;
    const file = new File([contents], name);
    Object.defineProperty(file, 'arrayBuffer', {
        value: async () => new TextEncoder().encode(contents).buffer
    });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change'));
    await Promise.resolve();
}

test('a HEX file with a bad checksum blocks flashing even with a valid EEPROM selected', async () => {
    const flashButton = document.querySelector<HTMLButtonElement>('#flashBtn')!;
    await selectFile('#eepromFile', 'eeprom.bin', 'data');
    expect(flashButton.disabled).toBe(false);

    await selectFile('#hexFile', 'invalid.hex', ':010000002AD4\n:00000001FF\n');

    expect(document.querySelector<HTMLTextAreaElement>('#logArea')!.value).toMatch(/invalid\.hex.*Invalid checksum/);
    expect(flashButton.disabled).toBe(true);
});

test('file inputs are disabled during flashing and restored after a failure', async () => {
    openPort.mockRejectedValueOnce(new Error('Port unavailable'));
    await selectFile('#hexFile', 'flash.bin', 'data');

    const flashButton = document.querySelector<HTMLButtonElement>('#flashBtn')!;
    const flashInput = document.querySelector<HTMLInputElement>('#hexFile')!;
    const eepromInput = document.querySelector<HTMLInputElement>('#eepromFile')!;
    flashButton.click();

    expect(openPort).toHaveBeenCalledTimes(1);
    expect(flashInput.disabled).toBe(true);
    expect(eepromInput.disabled).toBe(true);

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(flashInput.disabled).toBe(false);
    expect(eepromInput.disabled).toBe(false);
    expect(flashButton.disabled).toBe(false);
});
