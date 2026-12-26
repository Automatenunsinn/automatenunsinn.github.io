export {};

const search = document.querySelector<HTMLElement>('#reference-search')!;
const query = document.querySelector<HTMLInputElement>('#reference-query')!;
const results = document.querySelector<HTMLElement>('#reference-results')!;

function normalize(value: string): string {
    return value.toLocaleLowerCase('de').replaceAll('ß', 'ss')
        .normalize('NFD').replace(/\p{M}/gu, '').trim();
}

const tables = Array.from(document.querySelectorAll<HTMLElement>('[data-reference-table]'), container => ({
    container,
    rows: Array.from(container.querySelectorAll<HTMLTableRowElement>('tbody tr'), row => ({
        row,
        code: normalize(row.cells[0].textContent ?? '').replace(/\s+/g, ''),
        text: normalize(Array.from(row.cells, cell => cell.textContent?.trim()).join(' ')),
    })),
}));

function filterEntries(): void {
    const value = normalize(query.value);
    const compact = value.replace(/\s+/g, '');
    const terms = value.split(/\s+/).filter(Boolean);
    const numericCode = /^\d+$/.test(compact);
    let count = 0;

    for (const { container, rows } of tables) {
        let tableCount = 0;
        for (const { row, code, text } of rows) {
            const matches = code === compact || (!numericCode && terms.every(term => text.includes(term)));
            row.hidden = !matches;
            if (matches) tableCount++;
        }
        container.hidden = tableCount === 0;
        count += tableCount;
    }

    results.textContent = terms.length === 0 ? '' : count === 0 ? 'Keine passenden Einträge gefunden.'
        : count === 1 ? '1 Eintrag gefunden.' : `${count} Einträge gefunden.`;
}

query.addEventListener('input', filterEntries);
window.addEventListener('pageshow', filterEntries);
filterEntries();
search.hidden = false;
