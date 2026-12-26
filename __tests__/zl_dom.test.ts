/** @jest-environment jsdom */
import { input, openPage, settle } from '../test/pageDom';

const version = () => (document.getElementById('version') as HTMLSelectElement).value;

async function open(query = ''): Promise<void> {
    jest.resetModules();
    window.history.replaceState(null, '', '/zl.html' + query);
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, text: async () => 'Bauartnummer\n' });
    openPage('zl');
    await settle();
}

function enter(value: string): void {
    input('zlNr').value = value;
    input('zlNr').dispatchEvent(new Event('input'));
}

test('a pasted number selects its version, and a manual choice survives later edits', async () => {
    await open();
    enter('212345678');
    expect(version()).toBe('V2');
    (document.getElementById('version') as HTMLSelectElement).value = 'V3';
    enter('212345679');
    expect(version()).toBe('V3');
    enter('412345678');
    enter('212345678');
    expect(version()).toBe('V2');
});

test('a linked number selects its version before the code is generated', async () => {
    await open('?q=212345678');
    expect(version()).toBe('V2');
    const linked = input('out').value;
    expect(linked).toMatch(/^\d{8}$/);
    (document.getElementById('version') as HTMLSelectElement).value = 'V3';
    window.main();
    expect(input('out').value).not.toBe(linked);
});

test('incomplete numbers clear the previous code', async () => {
    await open();
    for (const value of ['', '2123', '21234567x']) {
        input('zlNr').value = '212345678';
        window.main();
        expect(input('out').value).toMatch(/^\d{8}$/);
        expect(input('zlNr').classList.contains('is-valid')).toBe(true);
        input('zlNr').value = value;
        window.main();
        expect(input('out').value).toBe('');
        expect(input('zlNr').classList.contains('is-invalid')).toBe(true);
    }
});
