import $ from 'jquery';

function addSortingFunctionality() {
    const $headers: JQuery<HTMLElement> = $('th');

    $headers.click(function (this: HTMLElement) {
        const columnIndex = $(this).index();
        const rows: HTMLElement[] = $('#csv-table tbody tr').get();

        // Sort rows
        rows.sort((a, b) => {
            const aText = $(a).find('td').eq(columnIndex).text().toUpperCase();
            const bText = $(b).find('td').eq(columnIndex).text().toUpperCase();

            if (aText < bText) return -1;
            if (aText > bText) return 1;
            return 0;
        });

        // Append sorted rows to the table body
        $.each(rows, (_, row: HTMLElement) => $('#csv-table tbody').append(row));
    });
}

addSortingFunctionality();

function normalizeSearch(value: string): string {
    return value.toLocaleLowerCase('de').replaceAll('ß', 'ss')
        .normalize('NFD').replace(/\p{M}/gu, '');
}

const filter = document.querySelector<HTMLElement>('#parts-filter')!;
const query = document.querySelector<HTMLInputElement>('#parts-query')!;
const results = document.querySelector<HTMLElement>('#parts-results')!;
const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('#csv-table tbody tr'), row => {
    const [name, orderSeries, orderNumber, partSeries, partNumber, suffix, features] =
        Array.from(row.cells, cell => cell.textContent?.trim() ?? '');
    const text = normalizeSearch([
        name, features, orderSeries, orderNumber, orderSeries + orderNumber,
        partSeries, partNumber, suffix, partSeries + partNumber + suffix,
        `${partSeries}/${partNumber}${suffix}`,
    ].join(' '));
    return { row, text };
});

function filterParts(): void {
    const terms = normalizeSearch(query.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const { row, text } of rows) {
        const matches = terms.every(term => text.includes(term));
        row.hidden = !matches;
        if (matches) count++;
    }

    results.textContent = count === 0 ? 'Keine passenden Teile gefunden.'
        : `${count} von ${rows.length} Einträgen`;
}

query.addEventListener('input', filterParts);
window.addEventListener('pageshow', filterParts);
filterParts();
filter.hidden = false;
