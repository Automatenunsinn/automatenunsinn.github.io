export {};
function normalizeSearch(value: string): string {
    return value.toLocaleLowerCase('de').replaceAll('ß', 'ss')
        .normalize('NFD').replace(/\p{M}/gu, '');
}

const filter = document.querySelector<HTMLElement>('#parts-filter')!;
const query = document.querySelector<HTMLInputElement>('#parts-query')!;
const results = document.querySelector<HTMLElement>('#parts-results')!;
const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('#csv-table tbody tr'), row => {
    const values = Array.from(row.cells, cell => cell.textContent?.trim() ?? '');
    const identifiers = values.slice(1, 3).map(value => value.replaceAll('/', ''));
    const text = normalizeSearch([...values, ...identifiers].join(' '));
    return { row, text, values };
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

const collator = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
const table = document.querySelector<HTMLTableElement>('#csv-table')!;
const headers = table.querySelectorAll('thead th');
headers.forEach((header, column) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-link p-0 text-reset fw-bold';
    button.textContent = header.textContent;
    header.replaceChildren(button);
    header.addEventListener('click', () => {
        const descending = header.getAttribute('aria-sort') === 'ascending';
        headers.forEach(cell => cell.removeAttribute('aria-sort'));
        header.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
        rows.sort((a, b) => collator.compare(a.values[column], b.values[column]) * (descending ? -1 : 1));
        table.tBodies[0].append(...rows.map(({ row }) => row));
    });
});
