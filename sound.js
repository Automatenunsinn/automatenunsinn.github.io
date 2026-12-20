import { writePort, loadFileFromUrl } from './utils/serial.js';
import { disableControls, log, clearLog, setStatus, updateProgress, updateFileInfo, setButtonState } from './utils/ui.js';
import { SOUND_BASE_URL, soundFileMappings } from './fileMappings.js';
const KILL_COMMAND = 0x05;
const EXPECTED_SIZE = 0x200000;
let commandBuffer = new Uint8Array([KILL_COMMAND]);
let fileData = new Uint8Array();
let stopUpload = false;
let busy = false;
let fileLoadId = 0;
let port = null;
function populateFileSelect() {
    const select = document.getElementById('fileSelect');
    if (!select)
        return;
    select.innerHTML = '<option value="">-- Datei auswählen --</option>';
    for (const filename of soundFileMappings) {
        const option = document.createElement('option');
        option.value = filename;
        option.textContent = filename.replace(/\.bin$/i, '');
        select.appendChild(option);
    }
}
function updateFlashButton() {
    const button = document.getElementById('flashBtn');
    if (button)
        button.disabled = busy || !port?.writable || fileData.length !== EXPECTED_SIZE;
}
function beginFileLoad() {
    fileData = new Uint8Array();
    updateFileInfo('_');
    updateProgress(0);
    updateFlashButton();
    return ++fileLoadId;
}
function validateFileSize(filename, size) {
    if (size === EXPECTED_SIZE)
        return true;
    log(`Ungültige Dateigröße für ${filename}: ${size} Bytes. Erwartet werden ${EXPECTED_SIZE} Bytes (2 MiB).`);
    setStatus('Ungültige Dateigröße');
    return false;
}
function setLoadedFile(filename, data) {
    fileData = data;
    log(`Geladen: ${filename} (${data.length} Bytes)`);
    updateFileInfo(filename);
    setStatus('Datei geladen');
    updateFlashButton();
}
async function loadFromDropdown() {
    const select = document.getElementById('fileSelect');
    if (!select || !select.value) {
        log('Keine Datei ausgewählt!');
        return;
    }
    const filename = select.value;
    const loadId = beginFileLoad();
    log(`Lade ${filename}...`);
    const data = await loadFileFromUrl(`${SOUND_BASE_URL}/${encodeURIComponent(filename)}`);
    if (loadId !== fileLoadId)
        return;
    if (!data) {
        log('❌ Fehler beim Laden der Datei!');
        return;
    }
    if (validateFileSize(filename, data.length))
        setLoadedFile(filename, data);
}
async function loadCustomFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.bin';
    input.onchange = async (event) => {
        const file = event.target.files?.[0];
        if (!file || busy)
            return;
        const loadId = beginFileLoad();
        if (!validateFileSize(file.name, file.size))
            return;
        try {
            const arrayBuffer = await file.arrayBuffer();
            if (loadId !== fileLoadId)
                return;
            setLoadedFile(file.name, new Uint8Array(arrayBuffer));
        }
        catch (e) {
            if (loadId === fileLoadId)
                log('Fehler beim Laden der Datei: ' + e);
        }
    };
    input.click();
}
function beginTransfer() {
    busy = true;
    const restoreControls = disableControls('#fileSelect, #loadFileBtn, #loadCustomFileBtn, #flashBtn, #connectBtn, #killBtn');
    return () => {
        busy = false;
        restoreControls();
        updateFlashButton();
    };
}
async function uploadFile() {
    if (busy)
        return false;
    if (!port || !port.writable) {
        log('Nicht verbunden!');
        return false;
    }
    if (fileData.length !== EXPECTED_SIZE) {
        log('Keine Datei geladen!');
        return false;
    }
    log('Sende Datei...');
    setStatus('Flashe...');
    const finish = beginTransfer();
    try {
        const total = 0x80000;
        updateProgress(0, total);
        stopUpload = false;
        let num = 0;
        while (num < total) {
            if (stopUpload) {
                log('Abgebrochen!');
                return false;
            }
            const chunk = new Uint8Array([
                fileData[num],
                fileData[num + 0x80000],
                fileData[num + 0x100000],
                fileData[num + 0x180000]
            ]);
            await writePort(port, chunk, 0);
            updateProgress(num + 1);
            num++;
        }
        log('Flash fertig!');
        setStatus('Fertig!');
        return true;
    }
    catch (e) {
        log('Flash Fehler: ' + e);
        return false;
    }
    finally {
        finish();
    }
}
async function connect() {
    const connectBtn = document.getElementById('connectBtn');
    try {
        if (port) {
            await port.close();
            port = null;
            if (connectBtn) {
                connectBtn.textContent = 'Verbinden';
                setButtonState(connectBtn, 'default');
            }
            const killBtn = document.getElementById('killBtn');
            if (killBtn)
                killBtn.disabled = true;
            updateFlashButton();
            setStatus('Getrennt');
            return;
        }
        const selected = await navigator.serial.requestPort();
        await selected.open({ baudRate: 57600 });
        port = selected;
        updateFlashButton();
        if (connectBtn) {
            connectBtn.textContent = 'Trennen';
            setButtonState(connectBtn, 'success');
        }
        setStatus('Verbunden');
        const killBtn = document.getElementById('killBtn');
        if (killBtn)
            killBtn.disabled = false;
    }
    catch (error) {
        if (error instanceof DOMException && error.name === 'NotFoundError') {
            log('Kein Gerät ausgewählt.');
        }
        else {
            log(String(error));
        }
        if (connectBtn)
            setButtonState(connectBtn, 'failure');
    }
}
async function sendKillCommand() {
    if (busy)
        return;
    if (!port || !port.writable) {
        log('Nicht verbunden!');
        return;
    }
    const finish = beginTransfer();
    log('Sende Clear...');
    setStatus('Sende Clear...');
    try {
        await writePort(port, commandBuffer, 2);
        log('Clear gesendet.');
        setStatus('Clear gesendet');
    }
    catch (e) {
        log('Fehler: ' + e);
    }
    finally {
        finish();
    }
}
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        clearLog();
        populateFileSelect();
        document.getElementById('connectBtn')?.addEventListener('click', connect);
        document.getElementById('loadFileBtn')?.addEventListener('click', loadFromDropdown);
        document.getElementById('loadCustomFileBtn')?.addEventListener('click', loadCustomFile);
        document.getElementById('killBtn')?.addEventListener('click', sendKillCommand);
        document.getElementById('flashBtn')?.addEventListener('click', uploadFile);
    });
}
