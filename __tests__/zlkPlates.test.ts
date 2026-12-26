/** @jest-environment jsdom */
import { readFileSync } from 'fs';
import { checkPlate, clearPlate } from '../test/identificationPlate';
import { renderZlkPage } from '../test/renderZlkPage';

test('ZLK and ATU synchronize names, manufacturer and dates from either number', async () => {
    document.body.innerHTML = renderZlkPage();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: async () => readFileSync('src/ptb.csv', 'utf8') });
    await import('../src/zlk');
    document.dispatchEvent(new Event('DOMContentLoaded'));
    await new Promise(resolve => setTimeout(resolve, 0));
    const serial = document.getElementById('serialInput') as HTMLInputElement;
    const atu = document.getElementById('atuZlInput') as HTMLInputElement;
    const end = document.getElementById('dateInput') as HTMLInputElement;
    expect(end.value).toBe('2085-12-31');
    for (const input of [serial, atu]) {
        checkPlate(serial, input);
        expect(end.value).toBe('2085-12-31');
        clearPlate(serial, input);
    }
    atu.value = '117112345';
    atu.dispatchEvent(new Event('input'));
    expect((document.getElementById('machineSelect') as HTMLSelectElement).value).toBe('MERKUR ALSUNA');
    expect((document.getElementById('machinebyte') as HTMLInputElement).value).toBe('0089');
    expect(end.value).toBe('2085-12-31');

    const card = document.querySelector<HTMLSelectElement>('#cardTypeSelect')!;
    const generation = document.querySelector<HTMLSelectElement>('#machinetype')!;
    const machine = document.querySelector<HTMLSelectElement>('#machineSelect')!;
    generation.value = '3';
    generation.dispatchEvent(new Event('change'));
    expect(machine.querySelector<HTMLOptGroupElement>('[data-generation="2"]')?.hidden).toBe(true);
    machine.value = 'MERKUR MAGIE 90 Casino';
    machine.dispatchEvent(new Event('change'));
    expect((document.getElementById('machinebyte') as HTMLInputElement).value).toBe('1190');

    card.value = 'v1';
    window.updateCardType();
    expect(generation.value).toBe('1');
    expect(generation.disabled).toBe(true);
    expect(machine.value).toBe('MERKUR ALSUNA');
    expect(machine.querySelector<HTMLOptGroupElement>('[data-generation="3"]')?.hidden).toBe(true);

    card.value = 'v2';
    window.updateCardType();
    expect(generation.value).toBe('2');
    expect(generation.disabled).toBe(false);
});
