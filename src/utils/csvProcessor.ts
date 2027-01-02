import Papa from 'papaparse';

export function processCSVSync(csvString: string): Record<string, string>[] {
    return Papa.parse<Record<string, string>>(csvString, {
        delimiter: ';',
        header: true,
        skipEmptyLines: 'greedy',
    }).data;
}
