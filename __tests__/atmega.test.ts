/** @jest-environment jsdom */
import { TextDecoder, TextEncoder } from 'node:util';
import '../src/atmega';
import { eraseChip, uploadEeprom, verifyEeprom } from '../src/stk500utils';

jest.mock('../src/utils/async', () => ({ delay: async () => {} }));
jest.mock('../src/stk500utils', () => ({
    ...jest.requireActual('../src/stk500utils'),
    SerialPortWrapper: jest.fn(() => ({ startReading: jest.fn(), close: jest.fn() })),
    verifyDeviceSignature: jest.fn(),
    eraseChip: jest.fn(),
    uploadEeprom: jest.fn(),
    verifyEeprom: jest.fn()
}));
jest.mock('stk500', () => jest.fn(() => {
    const succeed = (...args: any[]) => args.pop()();
    return {
        sync: succeed, setOptions: succeed, enterProgrammingMode: succeed,
        exitProgrammingMode: succeed, upload: succeed, verify: succeed
    };
}));

const openPort = jest.fn();

beforeEach(async () => {
    jest.clearAllMocks();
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
    document.querySelector<HTMLButtonElement>('#connectBtn')!.click();
    await Promise.resolve();
    await selectFile('hexFile');
    await selectFile('eepromFile');
});

async function selectFile(inputId: string, name = '', contents = ''): Promise<void> {
    const input = document.getElementById(inputId) as HTMLInputElement;
    const file = new File([contents], name);
    Object.defineProperty(file, 'arrayBuffer', {
        value: async () => new TextEncoder().encode(contents).buffer
    });
    Object.defineProperty(input, 'files', { value: name ? [file] : [], configurable: true });
    input.dispatchEvent(new Event('change'));
    await Promise.resolve();
}

test('a HEX file with a bad checksum blocks flashing even with a valid EEPROM selected', async () => {
    const flashButton = document.querySelector<HTMLButtonElement>('#flashBtn')!;
    await selectFile('eepromFile', 'eeprom.bin', 'data');
    expect(flashButton.disabled).toBe(false);

    await selectFile('hexFile', 'invalid.hex', ':010000002AD4\n:00000001FF\n');

    expect(document.querySelector<HTMLTextAreaElement>('#logArea')!.value).toMatch(/invalid\.hex.*Invalid checksum/);
    expect(flashButton.disabled).toBe(true);
});

test('file inputs are disabled during flashing and restored after a failure', async () => {
    openPort.mockRejectedValueOnce(new Error('Port unavailable'));
    await selectFile('hexFile', 'flash.bin', 'data');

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

test.each([
    ['hexFile', 4096],
    ['eepromFile', 256]
] as const)('%s rejects empty and oversized images before opening the port', async (id, capacity) => {
    const button = document.querySelector<HTMLButtonElement>('#flashBtn')!;
    await selectFile(id, 'valid.bin', 'x'.repeat(capacity));
    expect(button.disabled).toBe(false);
    for (const size of [0, capacity + 1]) {
        await selectFile(id, 'invalid.bin', 'x'.repeat(size));
        expect(button.disabled).toBe(true);
        button.click();
        expect(openPort).not.toHaveBeenCalled();
    }
});

test.each([false, true])('EEPROM upload with flash selected = %s', async (withFlash) => {
    await selectFile('eepromFile', 'eeprom.bin', 'data');
    if (withFlash) await selectFile('hexFile', 'flash.bin', 'program');
    document.querySelector<HTMLButtonElement>('#flashBtn')!.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(uploadEeprom).toHaveBeenCalledTimes(1);
    expect(verifyEeprom).toHaveBeenCalledTimes(1);
    expect(eraseChip).toHaveBeenCalledTimes(withFlash ? 1 : 0);
});
