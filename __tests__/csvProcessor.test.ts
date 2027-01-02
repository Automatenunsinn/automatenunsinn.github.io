import { processCSVSync } from '../src/utils/csvProcessor';

test('keeps the original CSV columns and identifiers, including nonstandard order numbers', () => {
    const rows = processCSVSync('Bezeichnung;Bestell-Nr;Teile-Nr;Merkmale\n'
        + 'Platine Blende;3570/030601;;\n'
        + 'Datenbank;00065196;4520/0069007FA;"A; B"\n');
    expect(rows).toEqual([
        { Bezeichnung: 'Platine Blende', 'Bestell-Nr': '3570/030601', 'Teile-Nr': '', Merkmale: '' },
        { Bezeichnung: 'Datenbank', 'Bestell-Nr': '00065196', 'Teile-Nr': '4520/0069007FA', Merkmale: 'A; B' },
    ]);
});
