import { readFileSync } from 'node:fs';

export const button = (id: string) => document.getElementById(id) as HTMLButtonElement;
export const input = (id: string) => document.getElementById(id) as HTMLInputElement;
export const settle = () => new Promise(resolve => setTimeout(resolve, 0));

export function openPage(name: string) {
    document.body.innerHTML = readFileSync('src/pages/' + name + '.html', 'utf8');
    require('../src/' + name);
    document.dispatchEvent(new Event('DOMContentLoaded'));
}
