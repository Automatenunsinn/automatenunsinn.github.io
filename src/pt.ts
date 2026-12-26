import abCheck from './abCheck.js';
import { clearValidationState, downloadBlob, setValidationState } from './utils/ui.js';

declare global {
    interface Window {
        calcRequestCode: () => void;
        calculateCode: () => void;
        downloadCode: () => void;
    }
}

function clearResult(): void {
    const output = document.getElementById('out') as HTMLInputElement;
    output.value = '';
    output.style.animation = '';
    (document.getElementById('downloadButton') as HTMLInputElement).disabled = true;
}

export function calcRequestCode() {
    clearResult();
    const volSer = document.getElementById('volumeSerial') as HTMLInputElement;
    const reqField = document.getElementById('requestCode') as HTMLInputElement;
    const serial = volSer.value.trim();
    const valid = /^[a-f0-9]{4}-?[a-f0-9]{4}$/i.test(serial);
    setValidationState(volSer, valid);
    clearValidationState(reqField);
    if (!valid) {
        reqField.value = '';
        return;
    }
    let volNum = parseInt(serial.replace('-', ''), 16);
    if(abCheck()) { volNum = volNum + 0x0F9DEE1; };
    const hexCode = (volNum & 0x7FFFFFFF);
    reqField.value = hexCode.toString();
}

export function calculateResponseCode(reqCode: number): number {
    reqCode &= 0x7FFFFFFF;
    reqCode ^= (0x5C621BD2 << (reqCode & 15));
    reqCode &= 0x7FFFFFFF;

    return reqCode;
}

export default function calculateCode() {
    const reqField = document.getElementById('requestCode') as HTMLInputElement;
    const outLabel = document.getElementById('out') as HTMLInputElement;
    const dlbtn = document.getElementById('downloadButton') as HTMLInputElement;

    clearResult();
    try {
        const value = reqField.value.trim();
        if (!/^\d{1,10}$/.test(value)) {
            throw new Error('falscher Abruf Code!');
        }
        const reqCode = Number(value);

        setValidationState(reqField, true);

        const resultCode = calculateResponseCode(reqCode);
        outLabel.value = resultCode.toString();
        outLabel.style.animation = "shine 1s ease-in infinite";
        dlbtn.disabled = false;

    } catch (error: unknown) {
        setValidationState(reqField, false);
    }
}

export function downloadCode() {
    const outLabel = document.getElementById('out') as HTMLInputElement;
    const lvar_8 = outLabel.value;

    const regContent = `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\Software\\Wow6432Node\\adp GmbH\\Power Tool]
"Reg3"="${lvar_8}"`;

    downloadBlob(new Blob([regContent], { type: 'text/plain;charset=utf-8' }), 'PowerTool.reg');
}

function handleUrlParams(): void {
    const urlParams = new URLSearchParams(window.location.search);
    const q = urlParams.get('q');
    if (q) {
        const reqField = document.getElementById('requestCode') as HTMLInputElement;
        if (reqField) {
            reqField.value = q;
            calculateCode();
        }
    }
}

if (typeof window !== 'undefined') {
    window.calcRequestCode = calcRequestCode;
    window.calculateCode = calculateCode;
    window.downloadCode = downloadCode;

    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', handleUrlParams);
    }
}
