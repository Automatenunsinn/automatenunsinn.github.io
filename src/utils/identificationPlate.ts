import { bauartDetailsMap } from '../bauartMap.js';
import { lookupGameName, lookupMachineName } from './bauartLookup.js';

/** Synchronize a card/plate pair without changing either plate's end date. */
export function updateIdentificationPlate(
    value: string,
    primaryNumberId: string,
    options: { uppercase?: boolean; expectedManufacturer?: RegExp } = {}
): void {
    const serial = value.trim();
    for (const id of [primaryNumberId, 'atuZlInput']) {
        const input = document.getElementById(id) as HTMLInputElement | null;
        if (input && input.value !== serial) input.value = serial;
    }
    const machinename = lookupMachineName(serial);
    const gamename = lookupGameName(serial);

    const gameinput = document.getElementById('gamename') as HTMLInputElement | null;
    if (gameinput) gameinput.value = options.uppercase ? gamename.toUpperCase() : gamename;

    const atuinput = document.getElementById('atuMachinename') as HTMLInputElement | null;
    if (atuinput) atuinput.value = options.uppercase ? machinename.toUpperCase() : machinename;

    const prefix = serial.slice(0, Number(serial[0]) > 4 ? 3 : 4);
    const details = serial.length >= 4 ? bauartDetailsMap[prefix] : undefined;
    const manufacturer = document.getElementById('plateManufacturer');
    if (manufacturer) {
        manufacturer.textContent = details?.manufacturer || '-';
        manufacturer.classList.toggle('glow-red', !!details?.manufacturer &&
            !!options.expectedManufacturer && !options.expectedManufacturer.test(details.manufacturer));
    }
    const approvalDate = document.getElementById('plateApprovalDate');
    if (approvalDate) approvalDate.textContent = details?.date || '-';
}
