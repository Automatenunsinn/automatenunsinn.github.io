import { input } from './pageDom';

function editNumber(primary: HTMLInputElement, source: HTMLInputElement, number: string) {
    source.value = number;
    source.dispatchEvent(new Event('input'));
    expect(primary.value).toBe(number);
    expect(input('atuZlInput').value).toBe(number);
}

export function checkPlate(
    primary: HTMLInputElement, source: HTMLInputElement,
    number = '295512345', model = 'BW3190', approvalDate = '05.08.2014'
) {
    editNumber(primary, source, number);
    expect(input('gamename').value).toBe(model);
    expect(input('atuMachinename').value).toBe(model);
    expect(document.getElementById('plateManufacturer')?.textContent).toContain('Bally Wulff');
    expect(document.getElementById('plateApprovalDate')?.textContent).toBe(approvalDate);
}

export function clearPlate(primary: HTMLInputElement, source: HTMLInputElement) {
    editNumber(primary, source, '');
    expect(input('gamename').value).toBe('');
    expect(input('atuMachinename').value).toBe('');
    expect(document.getElementById('plateManufacturer')?.textContent).toBe('-');
    expect(document.getElementById('plateApprovalDate')?.textContent).toBe('-');
}
