// ADP adaptation of bpatcher's load/patch/download workflow.
import { mergeAdpRoms, splitAdpRom, patchAdpRom } from './apatcherCore';
import { downloadBlob } from './utils/ui';

let source: Uint8Array | null = null;
let patched: Uint8Array | null = null;
let busy = false;
let names = ['disc4000.u2', 'disc4000.u6'];
const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function refresh(): void {
    el<HTMLButtonElement>('patchButton').disabled = busy || !source;
    el<HTMLButtonElement>('downloadButton').disabled = busy || !patched;
    ['u2Rom', 'u6Rom', 'loadButton', 'autoInit', 'skipFAE', 'skipFAA', 'checksum'].forEach(
        (id) => ((el(id) as HTMLInputElement).disabled = busy)
    );
}

function log(message: string): void {
    el('patchLog').textContent = message;
}

function readFile(file: File): Promise<Uint8Array> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
        reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
        reader.readAsArrayBuffer(file);
    });
}

function init(): void {
    if (!document.getElementById('u2Rom')) return;
    ['u2Rom', 'u6Rom'].forEach((id) =>
        el(id).addEventListener('change', () => {
            source = null;
            patched = null;
            log('Beide EPROMs neu laden.');
            refresh();
        })
    );
    ['autoInit', 'skipFAE', 'skipFAA', 'checksum'].forEach((id) =>
        el(id).addEventListener('change', () => {
            patched = null;
            refresh();
        })
    );
    el('loadButton').addEventListener('click', async () => {
        busy = true;
        source = null;
        patched = null;
        refresh();
        try {
            const files = ['u2Rom', 'u6Rom'].map((id) => el<HTMLInputElement>(id).files?.[0]);
            if (!files[0] || !files[1]) throw new Error('Bitte U2 und U6 auswählen.');
            const pair = await Promise.all(files.map((f) => readFile(f!)));
            const candidate = mergeAdpRoms(pair[0], pair[1]);
            patchAdpRom(candidate, { autoInit: false, skipFAE: false, skipFAA: false, checksum: 'preserve' });
            source = candidate;
            names = files.map((f) => f!.name);
            log('ADP-Muster erkannt. U2/U6, Kontrollfluss und Original-Prüfsumme geprüft.');
        } catch (e) {
            log(String(e));
        } finally {
            busy = false;
            refresh();
        }
    });
    el('patchButton').addEventListener('click', () => {
        patched = null;
        try {
            if (!source) return;
            const result = patchAdpRom(source, {
                autoInit: el<HTMLInputElement>('autoInit').checked,
                skipFAE: el<HTMLInputElement>('skipFAE').checked,
                skipFAA: el<HTMLInputElement>('skipFAA').checked,
                checksum: el<HTMLInputElement>('checksum').checked ? 'preserve' : 'none'
            });
            patched = result.rom;
            log(result.changes.join('\n') || 'Keine Änderungen ausgewählt.');
        } catch (e) {
            log(String(e));
        }
        refresh();
    });
    el('downloadButton').addEventListener('click', () => {
        if (!patched) return;
        splitAdpRom(patched).forEach((data, lane) => {
            downloadBlob(
                new Blob([data.buffer]),
                names[lane].replace(/\.[^.]+$/, '') + '_patched.' + (lane ? 'u6' : 'u2')
            );
        });
    });
    refresh();
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
}
