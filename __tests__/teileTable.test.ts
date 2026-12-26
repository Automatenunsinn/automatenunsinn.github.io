import { renderTeileTable } from '../src/utils/teileTable';

test('parts table keeps the Merkmale column and drops blank rows', () => {
    const html = renderTeileTable('Bezeichnung\tBestell-Nr\tTeile-Nr\tMerkmale\n'
        + 'Datenbank\t60065196\t4520/0069007FA\tRedesign <1MB>\n\t\t\t\nLuftrosette\t60004113\t\t\n\n');
    expect(html).toContain('<th scope="col">Merkmale</th>');
    expect(html).toContain('<td>Redesign &lt;1MB&gt;</td>');
    expect(html.match(/<tr>/g)).toHaveLength(3);
});
