import { readFileSync } from 'node:fs';
import Papa from 'papaparse';

export function renderZlkPage(): string {
    const { Environment, FileSystemLoader } = require('nunjucks');
    const environment = new Environment(new FileSystemLoader('src/_includes'));
    const template = readFileSync('src/pages/zlk.html', 'utf8');
    const readMachines = (generation: number) => Papa.parse<string[]>(
        readFileSync(`src/zlk-v${generation}.csv`, 'utf8'),
        { delimiter: ';', skipEmptyLines: true }
    ).data;

    return environment.renderString(template.replace('{% include "head.njk" %}', ''), {
        zlkV2Machines: readMachines(2),
        zlkV3Machines: readMachines(3)
    });
}
