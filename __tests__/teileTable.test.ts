import { renderTeileTable } from '../src/utils/teileTable';

test('parts table keeps the Merkmale column and drops blank rows', () => {
    const html = renderTeileTable('Bezeichnung;Bestell-Nr;Teile-Nr;Merkmale\n'
        + 'Datenbank;60065196;4520/0069007FA;Redesign <1MB>\n;;;\nLuftrosette;60004113;;\n\n');
    expect(html.match(/<th scope/g)).toHaveLength(4);
    expect(html).toContain('<td>60065196</td><td>4520/0069007FA</td>');
    expect(html).toContain('<th scope="col">Merkmale</th>');
    expect(html).toContain('<td>Redesign &lt;1MB&gt;</td>');
    expect(html.match(/<tr>/g)).toHaveLength(3);
});
