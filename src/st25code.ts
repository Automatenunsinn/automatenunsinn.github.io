import { loadBauartMap } from './bauartMap.js';
import { lookupBauartApprovalDate, lookupBauartTrVersion } from './utils/bauartLookup.js';
import { updateIdentificationPlate } from './utils/identificationPlate.js';
import { setValidationState } from './utils/ui.js';

const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leapYears = [92, 96, 0, 4, 8, 12, 16, 20, 24, 28];

function isStartMonth(value: string): boolean {
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= '0001-01' && value <= '9995-12';
}

type NsmCodeParameters = {
    durationYears: number;
    baseYear: number;
};

function getCodeParameters(trVersion: string): NsmCodeParameters {
    if (/^TR\s*(?:3\.2|4\.)/i.test(trVersion)) {
        return { durationYears: 2, baseYear: 2004 };
    }
    return { durationYears: 4, baseYear: 1997 };
}

// Alpha and Xeno ROMs, service menu 173.
export function generateNsmCode(registration: string, startMonth: string, trVersion = ''): string {
    if (!/^\d{9}$/.test(registration)) {
        throw new RangeError('Die Zulassungsnummer muss neun Ziffern enthalten.');
    }
    if (!isStartMonth(startMonth)) {
        throw new RangeError('Bitte Monat und Jahr des Zulassungsbeginns eingeben.');
    }
    const [year, month] = startMonth.split('-').map(Number);
    const { durationYears, baseYear } = getCodeParameters(trVersion);

    // The firmware uses the last day of the month before the anniversary.
    const expiryMonth = month === 1 ? 12 : month - 1;
    const expiryYear = year + (month === 1 ? durationYears - 1 : durationYears);
    const expiryDay = expiryMonth === 2 && leapYears.includes(expiryYear % 100)
        ? 29
        : daysInMonth[expiryMonth - 1];

    const number = Number(registration);
    const multiplier = 4 * Math.floor(number / 100_000) + 1;
    const increment = 2 * Math.floor((number % 10_000_000) / 10_000) + 1;
    const dateSeed = (365 * (expiryYear - baseYear) + 30 * (expiryMonth - 1) + expiryDay) & 0xffff;
    let code = (number % 10_000) * 10_000 + dateSeed;
    for (let round = 0; round < 50; round++) {
        code = (Math.imul(code, multiplier) + increment) & 0x07ff_ffff;
    }
    return (code % 100_000_000).toString().padStart(8, '0');
}

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', async () => {
        const form = document.querySelector<HTMLFormElement>('#nsmcode-form');
        if (!form) return;

        const registration = form.querySelector<HTMLInputElement>('#zlNr')!;
        const lcdEntry = form.querySelector<HTMLElement>('.lcd-block-cursor')!;
        const plateRegistration = form.querySelector<HTMLInputElement>('#atuZlInput')!;
        const startMonth = form.querySelector<HTMLInputElement>('#date')!;
        const output = form.querySelector<HTMLInputElement>('#out')!;
        const updateLcdCursor = () => {
            lcdEntry.style.setProperty('--lcd-cursor-column', String(registration.selectionEnd ?? 0));
        };
        registration.addEventListener('focus', updateLcdCursor);
        registration.addEventListener('selectionchange', updateLcdCursor);
        registration.addEventListener('input', updateLcdCursor);
        let startMonthEdited = false;
        const updateMachineDetails = (source = registration) => {
            updateIdentificationPlate(source.value, registration.id, { expectedManufacturer: /NSM/i });
            if (startMonthEdited) return;

            const approvalDate = lookupBauartApprovalDate(registration.value);
            const [day, month, year] = approvalDate.split('.');
            const defaultMonth = year ? `${year}-${month}` : `${approvalDate}-01`;
            startMonth.value = isStartMonth(defaultMonth) ? `${defaultMonth}-${year ? day : '01'}` : '';
        };
        const updateCode = () => {
            setValidationState(registration, registration.validity.valid);
            const month = startMonth.value.slice(0, -3);
            const validMonth = startMonth.validity.valid && isStartMonth(month);
            setValidationState(startMonth, validMonth);
            output.value = registration.validity.valid && validMonth
                ? generateNsmCode(registration.value, month, lookupBauartTrVersion(registration.value))
                : '';
        };

        form.addEventListener('submit', event => {
            event.preventDefault();
            updateCode();
        });
        registration.addEventListener('input', () => updateMachineDetails(registration));
        plateRegistration.addEventListener('input', () => updateMachineDetails(plateRegistration));
        startMonth.addEventListener('input', () => {
            startMonthEdited = startMonth.value !== '';
            if (!startMonthEdited) return;
            startMonth.classList.remove('is-valid', 'is-invalid');
        });
        form.addEventListener('input', () => {
            output.value = '';
        });
        registration.value = new URLSearchParams(window.location.search).get('q') ?? '';
        await loadBauartMap();
        updateMachineDetails();
    });
}
