import JsBarcode from 'jsbarcode';
import { loadBauartMap } from './bauartMap.js';
import { updateIdentificationPlate } from './utils/identificationPlate.js';

function input(id: string) {
    return document.getElementById(id) as HTMLInputElement;
}

const numbers = Array.from(document.querySelectorAll<HTMLInputElement>('input[type="tel"]'));
const bars = document.getElementById('bars')!;
const systemDate = document.getElementById('systemDate')!;
const deviceTime = document.getElementById('deviceTime')!;
const dateFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short' });
const timeFormat = new Intl.DateTimeFormat('de-DE', { timeStyle: 'long' });

function updateClock() {
    const now = new Date();
    systemDate.textContent = dateFormat.format(now);
    deviceTime.textContent = timeFormat.format(now);
}

updateClock();
setInterval(updateClock, 1000);

function update(source: HTMLInputElement) {
    const number = source.value.replace(/\D/g, '');
    for (const field of numbers) {
        if (field.value !== number) field.value = number;
    }
    updateIdentificationPlate(number, 'serialInput');
    input('ballyName').value = input('atuMachinename').value;

    document.getElementById('magieNumber')!.textContent = number.replace(/^(\d{4})(\d+)/, '$1 $2');

    if (number.length === 9) {
        JsBarcode(bars, number, { format: 'CODE128', displayValue: false, margin: 0, width: 2, height: 42 });
    } else {
        bars.replaceChildren();
    }

}

for (const field of numbers) {
    field.addEventListener('input', () => update(field));
}
update(input('serialInput'));
void loadBauartMap().then(() => update(input('serialInput')));
