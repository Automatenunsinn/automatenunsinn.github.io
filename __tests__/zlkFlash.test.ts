/** @jest-environment jsdom */
import { TextEncoder } from 'node:util';
import { readFileSync } from 'node:fs';
import { applyCardType, autoSelectMachine, flashCard } from '../src/zlk';
import { loadBauartMap } from '../src/bauartMap';
import { settle } from '../test/pageDom';
import { renderZlkPage } from '../test/renderZlkPage';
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

describe('on the real page', () => {
    const field = (id: string) => document.getElementById(id) as HTMLInputElement;

    beforeEach(async () => {
        const csv = readFileSync('src/ptb.csv', 'utf8');
        global.fetch = jest.fn().mockResolvedValue({ ok: true, text: async () => csv });
        await loadBauartMap();
        document.body.innerHTML = renderZlkPage();
        mocked.fetchHex.mockResolvedValue(Buffer.alloc(4096) as any);
    });

    function select(cardType: string, serial: string): void {
        field('cardTypeSelect').value = cardType;
        applyCardType();
        field('serialInput').value = serial;
        autoSelectMachine();
    }

    test('a V2 card is not written with the machine selected for V1', async () => {
        select('v1', '280312345');
        expect(field('machinebyte').value).toBe('8202');
        await flashCard();

        for (const write of [mocked.resetFusesToFactoryDefaults, mocked.eraseChip, mocked.uploadFirmware, mocked.uploadEeprom]) {
            expect(write).not.toHaveBeenCalled();
        }
        expect(status()).toContain('ZLK V2');
        expect(status()).toContain('nichts geschrieben');
        expect(field('cardTypeSelect').value).toBe('v2');
        expect(field('machinebyte').value).toBe('1155');
        expect(field('machinetype').disabled).toBe(false);

        // Starting again writes exactly what the page shows.
        await flashCard();
        expect(status()).toMatch(/^Erfolgreich geflasht/);
        expect(mocked.fetchHex).toHaveBeenCalledWith('./hex/firmware_v3.bin');
        expect(Buffer.from(mocked.uploadEeprom.mock.calls[0][2]).subarray(0x47, 0x49).toString('hex')).toBe('1155');
    });

    test('a V1 card is not written with the V2 selection', async () => {
        select('v2', '210312345');
        mocked.readDeviceSignature.mockResolvedValueOnce(stk.AT90S1200_BOARD.signature);
        await flashCard();
        expect(mocked.eraseChip).not.toHaveBeenCalled();
        expect(status()).toContain('ZLK V1');
        expect(field('cardTypeSelect').value).toBe('v1');
        // V1 has only one generation, its selector must stay locked.
        expect(field('machinetype').disabled).toBe(true);
        expect(field('flashButton').disabled).toBe(false);
    });

    test('a second click is ignored while flashing', async () => {
        select('v2', '210312345');
        const requestPort = jest.fn(async () => ({ open: jest.fn() }));
        Object.defineProperty(navigator, 'serial', { value: { requestPort }, configurable: true });
        let finish!: () => void;
        mocked.uploadFirmware.mockReturnValueOnce(new Promise<void>(resolve => { finish = resolve; }));

        const running = flashCard();
        await settle();
        expect(mocked.uploadFirmware).toHaveBeenCalledTimes(1);
        expect(field('flashButton').disabled).toBe(true);
        expect(field('serialInput').disabled).toBe(true);
        const before = status();
        await flashCard();
        expect(requestPort).toHaveBeenCalledTimes(1);
        expect(status()).toBe(before);

        finish();
        await running;
        expect(status()).toMatch(/^Erfolgreich geflasht/);
        expect(field('flashButton').disabled).toBe(false);
    });

    test('a failed attempt unlocks the page', async () => {
        select('v2', '210312345');
        mocked.fetchHex.mockRejectedValueOnce(new Error('offline'));
        await flashCard();
        expect(status()).toBe('Fehler: offline');
        expect(field('flashButton').disabled).toBe(false);
    });
});
