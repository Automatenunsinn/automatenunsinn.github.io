/** @jest-environment jsdom */
import { renderTeileTable } from '../src/utils/teileTable';

test('parts sort numerically in both directions while filtered', async () => {
    document.body.innerHTML = '<div id="parts-filter"><input id="parts-query"><span id="parts-results"></span></div>'
        + renderTeileTable('Name;Nr\nGehäuse;10\nGehäuse;2\nTür;1');
    await import('../src/teileliste');
    const query = document.querySelector<HTMLInputElement>('input')!;
    query.value = 'gehause';
    query.dispatchEvent(new Event('input'));
    const numbers = () => Array.from(document.querySelectorAll('tbody tr:not([hidden]) td:last-child'), td => td.textContent);
    const button = document.querySelector<HTMLButtonElement>('th:last-child button')!;
    button.click();
    expect(numbers()).toEqual(['2', '10']);
    button.click();
    expect(numbers()).toEqual(['10', '2']);
    expect(button.parentElement?.getAttribute('aria-sort')).toBe('descending');
});
