/** @jest-environment jsdom */
import { autoSelectMachine, patchCode, applyCardType } from '../src/zlk';
import { bauartMap, loadBauartMap } from '../src/bauartMap';
import { renderZlkPage } from '../test/renderZlkPage';
import { readFileSync } from 'fs';
import { TextEncoder } from 'node:util';
import * as ui from '../src/utils/ui';

beforeAll(async () => {
    const csv = readFileSync('src/ptb.csv', 'utf8');
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: async () => csv });
    await loadBauartMap();
});

beforeEach(() => {
    document.body.innerHTML = renderZlkPage();
    applyCardType();
});

test.each([
    ['1152', 'ALSUNA', '00 89'],
    ['1171', 'MERKUR ALSUNA', '00 89'],
    ['1465', 'MERKUR WORLD CUP', '02 33'],
    ['2068', 'SIRIUS-JACKPOT', '81 12'],
    ['1066', 'PALACE EURO', '00 68'],
    ['2101', 'MEGA WINNER', '81 19'],
    ['2103', 'ADP 1017 (MULTI MULTI)', '02 91'],
    ['2124', 'MAGIE 1 ERGO', '03 15'],
    ['2347', 'ADP 1321 (CRUISER)', '92 69'],
    ['2100', 'ADP-1019 (TRIO)', '81 20'],
    ['2111', 'TRIO', '81 21'],
    ['2147', 'ADP-1040 (WINNER JACKPOT)', '81 39'],
    ['2150', 'ADP-1089 (WINNER JACKPOT)', '81 43'],
    ['2302', 'ADP 1023 (ROULETTE)', '03 80'],
    ['2500', 'ADP 1079 (ROULETTE)', '05 52'],
])('selects PTB name for ZL prefix %s', (prefix, name, bytes) => {
    (document.getElementById('serialInput') as HTMLInputElement).value = prefix + '12345';
    autoSelectMachine();
    expect((document.getElementById('machineSelect') as HTMLSelectElement).value).toBe(name);
    expect((document.getElementById('machinebyte') as HTMLInputElement).value).toBe(bytes.replace(' ', ''));
});

test('removes redundant ALSUNA and LED aliases', () => {
    const options = document.querySelectorAll<HTMLOptionElement>('[data-generation="2"] option');
    const names = Array.from(options, option => option.value);
    expect(names.filter(name => name.startsWith('MERKUR ALSUNA'))).toEqual(['MERKUR ALSUNA']);
    expect(names).not.toContain('MERKUR GOLD CUP LED');
    expect(names).not.toContain('MERKUR STRATOS LED');
});

test('selects mixed-case keys from PTB names', () => {
    bauartMap['4999'] = 'MERKUR MAGIE 88 ERGOLINE';
    (document.getElementById('serialInput') as HTMLInputElement).value = '499912345';
    autoSelectMachine();
    expect((document.getElementById('machineSelect') as HTMLSelectElement).value).toBe('MERKUR MAGIE 88 Ergoline');
});

test('uses the PTB ID when different models share a game name', () => {
    (document.getElementById('serialInput') as HTMLInputElement).value = '208312345';
    autoSelectMachine();
    expect((document.getElementById('machinebyte') as HTMLInputElement).value).toBe('9217');
    (document.getElementById('serialInput') as HTMLInputElement).value = '208112345';
    autoSelectMachine();
    expect((document.getElementById('machinebyte') as HTMLInputElement).value).toBe('0265');
});

test.each(['ABcd', 'abcd'])('downloads the typed machine code %s', async code => {
    const download = jest.spyOn(ui, 'downloadUint8Array').mockImplementation(() => {});
    const originalEncoder = globalThis.TextEncoder;
    Object.assign(globalThis, { TextEncoder });
    try {
        (document.getElementById('serialInput') as HTMLInputElement).value = '115212345';
        autoSelectMachine();
        (document.getElementById('machinebyte') as HTMLInputElement).value = code;

        await patchCode();

        expect(download).toHaveBeenCalledTimes(1);
        const [[image, filename]] = download.mock.calls;
        expect(filename).toBe('eeprom.bin');
        expect(Array.from(image.slice(0x47, 0x49))).toEqual([0xAB, 0xCD]);
    } finally {
        Object.assign(globalThis, { TextEncoder: originalEncoder });
        download.mockRestore();
    }
});
