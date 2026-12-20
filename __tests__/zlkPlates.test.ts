/** @jest-environment jsdom */
import { readFileSync } from 'fs';
import { renderZlkPage } from '../test/renderZlkPage';

test('ZLK and ATU synchronize names, manufacturer and dates from either number', async () => {
    document.body.innerHTML = renderZlkPage();
    global.fetch = jest.fn().mockResolvedValue({ text: async () => readFileSync('src/ptb.csv', 'utf8') });
    await import('../src/zlk');
    document.dispatchEvent(new Event('DOMContentLoaded'));
    await new Promise(resolve => setTimeout(resolve, 0));
    const serial = document.getElementById('serialInput') as HTMLInputElement;
    const atu = document.getElementById('atuZlInput') as HTMLInputElement;
    const end = document.getElementById('dateInput') as HTMLInputElement;
    expect(end.value).toBe('2085-12-31');
    for (const input of [serial, atu]) {
        input.value = '295512345';
        input.dispatchEvent(new Event('input'));
        expect(serial.value).toBe(input.value);
        expect(atu.value).toBe(input.value);
        expect((document.getElementById('gamename') as HTMLInputElement).value).toBe('BW3190');
        expect((document.getElementById('atuMachinename') as HTMLInputElement).value).toBe('BW3190');
        expect(document.getElementById('plateManufacturer')?.textContent).toContain('Bally Wulff');
        expect(document.getElementById('plateApprovalDate')?.textContent).toBe('05.08.2014');
        expect(end.value).toBe('2085-12-31');
        input.value = '';
        input.dispatchEvent(new Event('input'));
        expect(serial.value).toBe('');
        expect(atu.value).toBe('');
        expect((document.getElementById('atuMachinename') as HTMLInputElement).value).toBe('');
        expect(document.getElementById('plateManufacturer')?.textContent).toBe('-');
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
