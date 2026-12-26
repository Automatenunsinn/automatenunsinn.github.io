/** @jest-environment jsdom */
import { TextEncoder } from 'node:util';
import { flashCard } from '../src/zlk';
import * as stk from '../src/stk500utils';

jest.mock('../src/utils/async', () => ({ delay: async () => {} }));
jest.mock('../src/stk500utils', () => {
    const actual = jest.requireActual('../src/stk500utils');
    return {
        ...actual,
        SerialPortWrapper: jest.fn(() => ({ startReading: jest.fn(), close: jest.fn() })),
        readDeviceSignature: jest.fn(async () => actual.ATMEGA48P_BOARD.signature),
        verifyDeviceSignature: jest.fn(),
        fetchHex: jest.fn(),
        resetFusesToFactoryDefaults: jest.fn(),
        eraseChip: jest.fn(),
        uploadFirmware: jest.fn(),
        verifyFirmware: jest.fn(),
        uploadEeprom: jest.fn(),
        verifyEeprom: jest.fn()
    };
});
jest.mock('stk500', () => jest.fn(() => {
    const succeed = (...args: any[]) => args.pop()();
    return { sync: succeed, setOptions: succeed, enterProgrammingMode: succeed, exitProgrammingMode: succeed };
}));

const mocked = jest.mocked(stk);
const status = () => document.getElementById('statusText')!.textContent;

beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(globalThis, 'TextEncoder', { value: TextEncoder, configurable: true });
    document.body.innerHTML = `
        <input id="serialInput" value="123456789">
        <select id="cardTypeSelect"><option value="v2" selected></option></select>
        <select id="machineSelect"><optgroup data-generation="2"><option data-code="0x0287" selected>A</option></optgroup></select>
        <input id="machinebyte" value="0287">
        <div id="statusText"></div>
        <progress id="progressBar" max="100"></progress>`;
    Object.defineProperty(navigator, 'serial', {
        value: { requestPort: async () => ({ open: jest.fn() }) }, configurable: true
    });
});

test.each([
    ['a failed download', () => mocked.fetchHex.mockRejectedValueOnce(new Error('offline'))],
    ['an empty firmware', () => mocked.fetchHex.mockResolvedValueOnce(Buffer.alloc(0) as any)],
    ['an oversized firmware', () => mocked.fetchHex.mockResolvedValueOnce(Buffer.alloc(4097) as any)]
])('%s leaves the V2 card untouched', async (_name, prepare) => {
    prepare();
    await flashCard();
    expect(status()).toMatch(/^Fehler: /);
    expect(mocked.fetchHex).toHaveBeenCalledTimes(1);
    expect(mocked.resetFusesToFactoryDefaults).not.toHaveBeenCalled();
    expect(mocked.eraseChip).not.toHaveBeenCalled();
});

test('a V2 card is written completely once the firmware is loaded', async () => {
    mocked.fetchHex.mockResolvedValueOnce(Buffer.alloc(4096) as any);
    await flashCard();
    expect(status()).toMatch(/^Erfolgreich geflasht/);
    expect(mocked.eraseChip).toHaveBeenCalledTimes(1);
    expect(mocked.uploadFirmware).toHaveBeenCalledTimes(1);
    expect(mocked.uploadEeprom).toHaveBeenCalledTimes(1);
});
