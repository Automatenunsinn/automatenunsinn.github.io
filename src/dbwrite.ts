import { watchConnection } from './utils/serialConnection.js';
import { resolveConfig } from './dbwrite/firmware.js';
import { DeviceReplies, sendImage } from './dbwrite/protocol.js';
import { bytesToHex, toBcd } from './utils/binary.js';
import { delay } from './utils/async.js';
import { dumpXcInfo, XcInfo } from './xcfunctions.js';
import { BASE_URL, deviceConfig, fileMappings } from './fileMappings.js';
import { SerialPort } from './types/webserial.js';
import { writePort, readLoop, loadFileFromUrl } from './utils/serial.js';
import { disableControls, log, clearLog, setStatus, updateProgress, updateFileInfo, setButtonState } from './utils/ui.js';

// Flash file types
interface FileMappingEntry {
    name?: string;
    bin: string;
    subdir?: string;
    config?: string;
    loader?: string;
}

// Constants
const KILL_COMMAND_HEX = "7c6b696c6cfdc4551b53594e4353594e4357414954474f0a";

// Response codes from device
const DEVICE_RESPONSES: Record<number, string> = {
    0x31: "Loader-Status 0x31",
    0x32: "Warte auf weitere Daten.",
    0x33: "Datei OK, wird gestartet.",
    0x34: "Initialisierung der Daten abgeschlossen."
};

// DB Type Groups (Group B = fast DB, Group A = slow DB)
export const DB_GROUP_A = new Set([0x31415902, 0x31415926, 0x61647002, 0x61647003]);
export const DB_GROUP_B = new Set([0x61640302, 0x61640403, 0x61640404, 0x61640504, 0x61640604]);

// State variables
let commandBuffer: Uint8Array = convertHexStringToByteArray(KILL_COMMAND_HEX);
let loaderData: Uint8Array = new Uint8Array();
let xcData: Uint8Array = new Uint8Array();
let factoryData: Uint8Array = new Uint8Array();
let initData: Uint8Array = new Uint8Array();
type ImageName = 'Factory Reset' | 'Init' | 'XC';
const fastImage: Record<ImageName, boolean> = { 'Factory Reset': false, Init: false, XC: false };
let factoryDownloadFailed = false;

// Serial port
let port: SerialPort | null = null;
let serialReadLoop: ReturnType<typeof readLoop> | undefined;
let connection: ReturnType<typeof watchConnection> | undefined;
let busy = false;

const replies = new DeviceReplies();
let unconfirmed = false;

async function waitForStepResponse(description: string, timeoutMs = 15000): Promise<void> {
    if (await replies.wait(timeoutMs)) {
        const message = description === 'Zeit' ? 'Zeit bestätigt.' : description + ': bestätigt.';
        log(message);
        setStatus(message);
    } else {
        unconfirmed = true;
        const code = replies.lastResponse;
        if (code === undefined) {
            log(`${description}: keine Antwort nach ${timeoutMs / 1000} Sekunden. Fortsetzung ohne Bestätigung.`);
        } else if (code === 0x32) {
            log(description + ': Loader wartet auf weitere Daten. Bestätigung unvollständig.');
        } else {
            log(description + ': Status 0x' + code.toString(16).padStart(2, '0') + ' empfangen. Bestätigung unvollständig.');
        }
        setStatus(description + ' gesendet (ohne Bestätigung)');
    }
    // Allow the loader to settle after its last reply. Silence already
    // provides a longer pause during blind flashing.
    if (replies.lastResponse !== undefined) await delay(1000);
}

function resetConnection(): void {
    replies.reset();
    connection?.stop();
    connection = undefined;
    serialReadLoop = undefined;
    port = null;
    const button = document.querySelector<HTMLButtonElement>('#connectBtn');
    if (button) {
        button.textContent = 'Verbinden';
        setButtonState(button, 'default');
    }
    disableControls('#killBtn, #setTimeBtn, #uploadXcBtn');
    setStatus('Getrennt...');
}

async function clearSignals(device: SerialPort): Promise<void> {
    try {
        await device.setSignals?.({ dataTerminalReady: false, requestToSend: false });
    } catch { /* Optional on some USB UARTs. */ }
}

async function changeBaudRate(baudRate: number): Promise<void> {
    if (!port || !connection) throw new Error('Nicht verbunden');
    const device = port;
    try {
        await clearSignals(device);
        await serialReadLoop?.stop();
        await connection.reopen(baudRate);
        serialReadLoop = readLoop(device, handleIncoming);
        await clearSignals(device);
        await delay(150);
    } catch (error) {
        resetConnection();
        throw error;
    }
}

function convertHexStringToByteArray(hexString: string): Uint8Array {
    if (hexString.length % 2 !== 0) {
        throw new Error(`Der Binärschlüssel muss gerade sein: ${hexString}`);
    }
    const bytes = new Uint8Array(hexString.length / 2);
    for (let i = 0; i < hexString.length; i += 2) {
        bytes[i / 2] = parseInt(hexString.substring(i, i + 2), 16);
    }
    return bytes;
}

function validateXc(data: Uint8Array): XcInfo {
    const info = dumpXcInfo(data);
    if (!info) throw new Error('Datei zu klein für XC-Format!');
    if (!info.lengthValid) throw new Error('Ungültige Längenangabe im XC-Header.');
    if (data.length !== info.expectedSize) {
        throw new Error(`XC-Größe falsch: ${data.length} Bytes, erwartet ${info.expectedSize} Bytes.`);
    }
    return info;
}

function logXcInfo(info: XcInfo): void {
    log('');
    log('=== XC-Datei Info ===');
    log(`Name: ${info.name}`);
    log(`Copyright: ${info.copyright}`);
    log(`Version: ${info.version}`);
    log(`Datum: ${info.date}`);
    log(`Spielart: ${info.gameType}`);
    log(`Größe: ${info.size} Bytes`);
    log(`Erwartete Größe: ${info.expectedSize} Bytes`);
    log(`Größenprüfung: ${info.size === info.expectedSize ? 'OK' : 'FEHLER'}`);
    log(`Hersteller: ${info.manufacturer}`);
    log(`DB-Typ: 0x${info.dbtype.toString(16).toUpperCase().padStart(8, '0')}`);
    log(`MD5: ${info.md5}`);
    log(`CRC32: ${info.crc32}`);

    const config = resolveConfig(info.dbtype, getSelectedSize());
    log(config ? `Geeignete Konfiguration: ${config}` : 'DB-Typ unbekannt. Gewählte Konfiguration bleibt erhalten.');
}

// Get currently selected size
function getSelectedSize(): string {
    const checkedRadio = document.querySelector('input[name="size"]:checked') as HTMLInputElement | null;
    return checkedRadio?.value || '31415900';
}

// Populate file select dropdown based on selected size
function populateFileSelect(): void {
    const datalist = document.getElementById('fileList') as HTMLDataListElement | null;
    if (!datalist || !fileMappings) return;

    const selectedSize = getSelectedSize();
    const config = deviceConfig[selectedSize];

    datalist.innerHTML = '';

    if (!config) return;

    // Store file entries for lookup
    const fileEntries: Map<string, FileMappingEntry> = new Map();

    // Loader type is determined by the selected module size
    const loaderType = selectedSize;

    // Get compatible files for this device type
    for (const category of config.compatibleFiles) {
        const files = fileMappings[category];
        if (!files || files.length === 0) continue;

        for (const file of files) {
            const option = document.createElement('option');
            const entry: FileMappingEntry = {
                bin: file,
                loader: loaderType,
                subdir: category
            };
            option.value = file.replace('.bin', '');

            // Store the entry for lookup by display name
            fileEntries.set(option.value, entry);
            datalist.appendChild(option);
        }
    }

    // Store the file entries map on the window object for lookup
    (window as any).fileEntries = fileEntries;
}

function setFactory(data: Uint8Array, description: string): void {
    fastImage['Factory Reset'] = DB_GROUP_B.has(validateXc(data).dbtype);
    factoryData = data;
    factoryDownloadFailed = false;
    const label = document.getElementById('factoryInfo');
    if (label) label.textContent = description;
    const button = document.querySelector<HTMLButtonElement>('#uploadFactoryBtn');
    if (button) button.disabled = false;
    log(`Factory Reset geladen: ${data.length} Bytes`);
}

async function loadFactoryResetFile(): Promise<void> {
    updateProgress(0);
    const config = deviceConfig[getSelectedSize()];
    if (!config?.factoryFile) {
        log('Kein Factory Reset für diese Größe verfügbar!');
        return;
    }
    try {
        const data = await loadFileFromUrl(`${BASE_URL}/factory/${config.factoryFile}`);
        if (!data) throw new Error('Factory Reset konnte nicht geladen werden.');
        setFactory(data, `Automatisch basierend auf Größe: ${config.displayName}`);
        updateFullFlashButton();
        setStatus('Factory Reset geladen');
    } catch (e) {
        clearFirmware();
        log('Fehler: ' + e);
    }
}

function setInit(data?: Uint8Array, fileName?: string): void {
    fastImage.Init = !!data && DB_GROUP_B.has(validateXc(data).dbtype);
    initData = data ?? new Uint8Array();
    const label = document.getElementById('initInfo');
    if (label) label.textContent = data
        ? `${fileName} (${data.length} Bytes) – nach Factory Reset, vor XC`
        : 'Keine Datei ausgewählt. Init wird übersprungen.';
    const upload = document.querySelector<HTMLButtonElement>('#uploadInitBtn');
    if (upload) upload.disabled = !data;
    const clear = document.querySelector<HTMLButtonElement>('#clearInitBtn');
    if (clear) clear.disabled = !data;
}

// Handle incoming data
function handleIncoming(data: Uint8Array): void {
    if (new URLSearchParams(location.search).has('debug')) {
        console.debug('RX: ' + bytesToHex(data, ' ').toUpperCase());
    }
    replies.feed(data, code => {
        if (code in DEVICE_RESPONSES) {
            const msg = "Datenbank meldet: " + DEVICE_RESPONSES[code];
            log(msg);
            setStatus(msg);
        } else {
            setStatus(`1B ${code.toString(16).padStart(2, '0').toUpperCase()}`);
        }
    });
}

function clearFirmware(): void {
    initializeYearInput();
    loaderData = new Uint8Array();
    factoryData = new Uint8Array();
    setInit();
    factoryDownloadFailed = false;
    xcData = new Uint8Array();
    disableControls('#uploadLoaderBtn, #uploadFactoryBtn, #uploadXcBtn, #fullFlashBtn, #setTimeBtn');
    updateProgress(0);
    updateFileInfo('_');
    for (const id of ['loaderInfo', 'factoryInfo']) {
        const label = document.getElementById(id);
        if (label) label.textContent = 'Automatisch basierend auf Größe';
    }
    setStatus('Keine Dateien geladen');
}

async function loadSelectedFile(): Promise<void> {
    clearFirmware();
    const name = document.querySelector<HTMLInputElement>('#fileSelect')?.value.trim();
    const entries: Map<string, FileMappingEntry> = (window as any).fileEntries;
    const entry = name && entries?.get(name);
    const size = getSelectedSize();
    const config = deviceConfig[size];
    if (!entry || !config || entry.loader !== size) {
        log('Datei nicht in der Liste gefunden: ' + name);
        return;
    }

    try {
        const loader = await loadFileFromUrl(`${BASE_URL}/loader/${config.loaderFile}`);
        if (!loader?.length) throw new Error('Loader konnte nicht geladen werden.');
        const factory = config.factoryFile
            ? await loadFileFromUrl(`${BASE_URL}/factory/${config.factoryFile}`)
            : new Uint8Array();
        if (!factory || (config.factoryFile && !factory.length)) {
            throw new Error('Factory Reset konnte nicht geladen werden.');
        }
        const xc = await loadFileFromUrl(`${BASE_URL}/xc/${entry.subdir}/${entry.bin}`);
        if (!xc) throw new Error('XC-Datei fehlt.');
        const info = validateXc(xc);
        logXcInfo(info);
        initializeYearInput(info);

        loaderData = loader;
        if (factory.length) setFactory(factory, `Automatisch basierend auf Größe: ${config.displayName}`);
        xcData = xc;
        fastImage.XC = DB_GROUP_B.has(info.dbtype);
        updateFileInfo(`Loader: ${size} | Datei: ${entry.bin}`);
        setStatus('Dateien geladen');
        for (const id of ['uploadLoaderBtn', 'fullFlashBtn']) {
            const button = document.getElementById(id) as HTMLButtonElement | null;
            if (button) button.disabled = false;
        }
    } catch (error) {
        clearFirmware();
        log('Fehler: ' + error);
    }
}

// Reusable function to load a custom file from user's computer
async function loadCustomFile(accept: string, onLoad: (file: File, data: Uint8Array) => void | Promise<void>): Promise<void> {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;

    // Use onchange event listener that fires after the file selection completes
    input.addEventListener('change', async (event: Event) => {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) return;

        await runExclusive(async () => {
            try {
                const data = new Uint8Array(await file.arrayBuffer());
                if (!data.length) throw new Error('Leere Datei');
                await onLoad(file, data);
            } catch (e) {
                clearFirmware();
                log('Fehler beim Laden der Datei: ' + e);
            }
        });
    });

    input.click();
}

// Load custom factory reset file from user's computer
async function loadCustomFactoryFile(): Promise<void> {
    // Set progress bar to idle state
    updateProgress(0);
    
    await loadCustomFile('.xc,.Xc,.XC,.bin', (file, data) => {
        log(`Lade Factory Reset Datei: ${file.name}`);
        setFactory(data, `Eigene Datei: ${file.name} (${data.length} Bytes)`);
        updateFullFlashButton();
        setStatus('Factory Reset geladen');
    });
}

async function loadCustomInitFile(): Promise<void> {
    await loadCustomFile('.xc,.Xc,.XC,.bin', (file, data) => {
        setInit(data, file.name);
        updateProgress(0);
        log(`Init geladen: ${file.name} (${data.length} Bytes)`);
        setStatus('Init geladen');
    });
}

async function uploadImage(data: Uint8Array, name: ImageName, preambleDelay: number,
    progressOffset: number, totalMax?: number): Promise<boolean> {
    if (!port?.writable || !data.length) {
        log(!port?.writable ? 'Nicht verbunden...!' : `Keine Datei für ${name} geladen!`);
        return false;
    }
    try {
        log(`Uploade ${name}...`);
        setStatus(`Uploade ${name}...`);
        updateProgress(progressOffset, totalMax ?? data.length);
        const header = new Uint8Array(24);
        header.set(commandBuffer.slice(8, 24));
        if (name !== 'XC') replies.begin(0x33, 0x32);
        else replies.begin(0x33);
        await sendImage(port, header, data, preambleDelay,
            sent => updateProgress(progressOffset + sent), fastImage[name] ? changeBaudRate : undefined);
        log(`${name} gesendet.`);
        await waitForStepResponse(name);
        return true;
    } catch (error) {
        log(`${name} Upload Fehler: ${error}`);
        return false;
    }
}

function uploadFactory(offset = 0, max?: number): Promise<boolean> {
    return uploadImage(factoryData, 'Factory Reset', 100, offset, max);
}

function uploadInit(offset = 0, max?: number): Promise<boolean> {
    return uploadImage(initData, 'Init', 100, offset, max);
}

function uploadXc(offset = 0, max?: number): Promise<boolean> {
    return uploadImage(xcData, 'XC', 20, offset, max);
}

async function uploadLoader(progressOffset: number = 0, totalMax?: number): Promise<boolean> {
    if (!port || !port.writable) {
        log('Nicht verbunden...!');
        return false;
    }

    if (loaderData.length === 0) {
        log('Kein Loader geladen!');
        return false;
    }

    log('Uploade Loader...');
    setStatus('Uploade Loader...');

    try {
        // main_task sends ESC 2 on startup, before reading any command.
        replies.begin(0x32);
        const total = loaderData.length;
        updateProgress(progressOffset, totalMax ?? total);

        for (let i = 0; i < total; i += 64) {
            const block = loaderData.subarray(i, i + 64);
            await writePort(port, block, 0);
            updateProgress(progressOffset + i + block.length);
        }

        log('Loader Upload fertig...!');
        setStatus('Warte auf Loader...');
        await waitForStepResponse('Loader-Start');
        replies.reset();

        // Enable time button after loader upload
        const setTimeBtn = document.getElementById('setTimeBtn') as HTMLButtonElement | null;
        if (setTimeBtn) setTimeBtn.disabled = false;

        return true;
    } catch (e) {
        log('Loader Upload Fehler: ' + e);
        return false;
    }
}

// Get the selected date from DOM (year from number input, current date/time otherwise)
function getSelectedDate(): Date {
    const yearInput = document.getElementById('yearSelect') as HTMLInputElement | null;
    const selectedYear = yearInput ? parseInt(yearInput.value, 10) : new Date().getFullYear();

    const now = new Date();
    // Use selected year but keep current month, day, and time
    return new Date(selectedYear, now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds());
}

// Enable UI elements after time is set
function enableUiAfterTimeSet(): void {
    const uploadXcBtn = document.getElementById('uploadXcBtn') as HTMLButtonElement | null;
    if (uploadXcBtn) uploadXcBtn.disabled = false;
}

// Set time on device
async function setTime(date: Date): Promise<boolean> {
    if (!port || !port.writable) {
        log('Nicht verbunden...!');
        return false;
    }

    log('Setze Zeit...');
    setStatus('Setze Zeit...');

    try {
        const weekday = (date.getDay() + 6) % 7 + 1;
        const header2 = (date.getTimezoneOffset() > 0) ? 1 : 0;

        const yyyy = date.getFullYear() % 100;

        const numArray = new Uint8Array(24);
        numArray.set(commandBuffer.slice(8, 24), 0);
        numArray[16] = toBcd(date.getHours()) & 0xFF;
        numArray[17] = toBcd(date.getMinutes()) & 0xFF;
        numArray[18] = header2;
        numArray[19] = toBcd(date.getDate()) & 0xFF;
        numArray[20] = toBcd(date.getMonth() + 1) & 0xFF;
        numArray[21] = toBcd(yyyy) & 0xFF;
        numArray[22] = weekday;

        let s = 0;
        for (let i = 16; i < numArray.length - 1; i++) {
            s = (s + numArray[i]) & 0xFF;
        }
        numArray[23] = s;

        replies.begin(0x31, 0x32);
        await writePort(port, numArray, 2);
        log(`Zeit gesendet: ${date.toLocaleDateString('de-DE')} ${date.toLocaleTimeString('de-DE')}`);
        if (replies.lastResponse === undefined) setStatus('Zeit gesendet, warte bis zu 5 Sekunden...');
        await waitForStepResponse('Zeit', 5000);
        return true;
    } catch (e) {
        log('Fehler beim Setzen der Zeit: ' + e);
        return false;
    }
}

// Set time from DOM (wrapper that gets date from UI and calls setTime)
async function setTimeFromDOM(): Promise<boolean> {
    const date = getSelectedDate();
    const result = await setTime(date);
    if (result) {
        enableUiAfterTimeSet();
    }
    return result;
}

async function runExclusive(transfer: () => Promise<unknown>): Promise<void> {
    if (busy) return;
    busy = true;
    unconfirmed = false;
    const restoreKill = transfer === connect ? () => {} : disableControls('#killBtn');
    const restoreFileControls = disableControls(
        '#connectBtn, #fileSelect, #sizeSelector input, #loadFileBtn, #loadCustomXcBtn, ' +
        '#loadCustomLoaderBtn, #resetLoaderBtn, #resetFactoryBtn, #loadCustomFactoryBtn, ' +
        '#loadCustomInitBtn, #clearInitBtn'
    );
    try {
        await transfer();
    } finally {
        replies.reset();
        busy = false;
        restoreFileControls();
        if (!initData.length) disableControls('#clearInitBtn');
        if (port) restoreKill();
    }
}

function updateFullFlashButton(): void {
    const button = document.querySelector<HTMLButtonElement>('#fullFlashBtn');
    if (button) button.disabled = !loaderData.length || !xcData.length || factoryDownloadFailed;
}

// Full flash workflow: loader -> time -> [factory reset] -> [init] -> xc
async function fullFlash(): Promise<void> {
    if (!port || !port.writable) {
        log('Nicht verbunden...!');
        return;
    }

    if (factoryDownloadFailed) {
        log('Factory Reset konnte nicht geladen werden.');
        return;
    }
    if (loaderData.length === 0 || xcData.length === 0) {
        log('Keine Dateien geladen!');
        return;
    }

    log('Starte kompletten Flash-Vorgang...');

    // Calculate total size for progress bar
    const totalSize = loaderData.length + factoryData.length + initData.length + xcData.length;
    let currentOffset = 0;

    // Step 1: Upload loader
    const loaderOk = await uploadLoader(currentOffset, totalSize);
    if (!loaderOk) {
        log('Flash-Vorgang abgebrochen: Loader fehlgeschlagen');
        return;
    }
    currentOffset += loaderData.length;

    // Step 2: Set time
    const timeOk = await setTime(getSelectedDate());
    if (!timeOk) {
        log('Flash-Vorgang abgebrochen: Zeit setzen fehlgeschlagen');
        return;
    }

    enableUiAfterTimeSet();

    // Step 3: Upload factory reset if selected
    if (factoryData.length > 0) {
        log('Uploade Factory Reset vor XC-Datei...');
        const factoryOk = await uploadFactory(currentOffset, totalSize);
        if (!factoryOk) {
            log('Flash-Vorgang abgebrochen: Factory Reset fehlgeschlagen');
            return;
        }
        currentOffset += factoryData.length;
    }

    // Step 4: Optional Init image
    if (initData.length) {
        if (!await uploadInit(currentOffset, totalSize)) {
            log('Flash-Vorgang abgebrochen: Init fehlgeschlagen');
            return;
        }
        currentOffset += initData.length;
    }

    // Step 5: Upload XC file
    const xcOk = await uploadXc(currentOffset, totalSize);
    if (!xcOk) {
        log('Flash-Vorgang abgebrochen: XC Upload fehlgeschlagen');
        return;
    }

    const result = unconfirmed ? 'Flash-Vorgang gesendet, Bestätigung unvollständig.' : 'Kompletter Flash-Vorgang abgeschlossen!';
    log(result);
    setStatus(result);
}

// Connect to serial port
async function connect(): Promise<void> {
    const connectBtn = document.getElementById('connectBtn') as HTMLButtonElement | null;

    try {
        if (port) {
            try {
                await serialReadLoop?.stop();
                await port.close();
            } finally {
                resetConnection();
            }
            return;
        }

        const selectedPort = await navigator.serial.requestPort();
        await selectedPort.open({ baudRate: 57600 });
        port = selectedPort;
        connection = watchConnection(port);

        serialReadLoop = readLoop(port, handleIncoming);

        if (connectBtn) {
            connectBtn.textContent = 'Trennen';
            setButtonState(connectBtn, 'success');
        }
        setStatus('Verbunden');

        // Enable kill button when connected
        const killBtn = document.getElementById('killBtn') as HTMLButtonElement | null;
        if (killBtn) killBtn.disabled = false;
    } catch (error) {
        if (error instanceof DOMException && error.name === 'NotFoundError') {
            log('Kein Gerät ausgewählt.');
        } else {
            log(String(error));
        }
        if (connectBtn) setButtonState(connectBtn, 'failure');
    }
}

function selectModule(id: string): void {
    clearFirmware();
    const radio = document.querySelector<HTMLInputElement>('#size' + id);
    if (radio) radio.checked = true;
    const input = document.querySelector<HTMLInputElement>('#fileSelect');
    if (input) input.value = '';
    populateFileSelect();
    const db = document.getElementById('db');
    db?.classList.remove(...Object.keys(deviceConfig).map(key => 'db-' + key));
    db?.classList.add('db-' + id);
}

async function loadCustomXcFile(): Promise<void> {
    await loadCustomFile('.xc,.Xc,.XC,.bin', async (file, data) => {
        const info = validateXc(data);
        const selected = getSelectedSize();
        const id = resolveConfig(info.dbtype, selected);
        if (id && id !== selected) selectModule(id);

        disableControls('#fullFlashBtn, #uploadXcBtn');
        updateProgress(0);
        log(`Lade Datei: ${file.name}`);
        logXcInfo(info);
        initializeYearInput(info);
        xcData = data;
        fastImage.XC = DB_GROUP_B.has(info.dbtype);
        updateFileInfo(`Eigene Datei: ${file.name}`);
        setStatus('XC-Datei geladen');

        // Missing metadata must still allow manually supplied files offline.
        if (id) {
            const config = deviceConfig[id];
            if (!loaderData.length) {
                const loader = await loadFileFromUrl(`${BASE_URL}/loader/${config.loaderFile}`);
                if (loader?.length) {
                    loaderData = loader;
                    const label = document.getElementById('loaderInfo');
                    if (label) label.textContent = `Automatisch basierend auf XC-Datei: ${config.displayName}`;
                    log(`Loader geladen: ${loader.length} Bytes`);
                } else {
                    log('Loader konnte nicht geladen werden. Bitte eigenen Loader auswählen.');
                }
            }
            if (!factoryData.length && config.factoryFile) {
                const factory = await loadFileFromUrl(`${BASE_URL}/factory/${config.factoryFile}`);
                if (factory?.length) {
                    setFactory(factory, `Automatisch basierend auf XC-Datei: ${config.displayName}`);
                } else {
                    factoryDownloadFailed = true;
                    log('Factory Reset fehlt. Bitte eigene Datei auswählen oder die Schritte einzeln ausführen.');
                }
            }
        }
        const button = document.querySelector<HTMLButtonElement>('#uploadLoaderBtn');
        if (button) button.disabled = !loaderData.length;
        updateFullFlashButton();
    });
}

// Load custom loader from user's computer
async function loadCustomLoaderFile(): Promise<void> {
    // Set progress bar to idle state
    updateProgress(0);
    
    await loadCustomFile('.xc,.Xc,.XC,.bin', (file, data) => {
        log(`Lade Loader: ${file.name}`);
        loaderData = data;

        log(`Loader geladen: ${loaderData.length} Bytes`);
        setStatus('Loader geladen');

        const loaderInfo = document.getElementById('loaderInfo') as HTMLElement | null;
        if (loaderInfo) {
            loaderInfo.textContent = `Eigener Loader: ${file.name} (${loaderData.length} Bytes)`;
        }

        updateFullFlashButton();
        // Enable upload button
        const uploadLoaderBtn = document.getElementById('uploadLoaderBtn') as HTMLButtonElement | null;
        if (uploadLoaderBtn) uploadLoaderBtn.disabled = false;
    });
}

// Reset loader to default based on size selection
function resetLoader(): void {
    disableControls('#uploadLoaderBtn, #fullFlashBtn, #setTimeBtn, #uploadXcBtn');
    loaderData = new Uint8Array();

    const loaderInfo = document.getElementById('loaderInfo') as HTMLElement | null;
    if (loaderInfo) {
        loaderInfo.textContent = 'Automatisch basierend auf Größe';
    }

    log('Loader zurückgesetzt.');
    setStatus('Loader zurückgesetzt');
}

// Send kill command to erase database
async function sendKillCommand(): Promise<void> {
    if (!port || !port.writable) {
        log('Nicht verbunden...!');
        return;
    }

    log('Sende Kill-Befehl...');
    setStatus('Sende Kill-Befehl...');

    commandBuffer = convertHexStringToByteArray(KILL_COMMAND_HEX);

    try {
        await writePort(port, commandBuffer, 2);
        log('Kill-Befehl gesendet.');
        setStatus('Kill-Befehl gesendet');
    } catch (e) {
        log('Fehler beim Senden des Kill-Befehls: ' + e);
    }
}

// Populate size selector from deviceConfig
function populateSizeSelector(): void {
    const sizeSelector = document.getElementById('sizeSelector') as HTMLDivElement | null;
    if (!sizeSelector) return;

    sizeSelector.innerHTML = '';

    Object.entries(deviceConfig).forEach(([deviceId, config]) => {
        const label = document.createElement('label');
        label.classList = 'btn btn-outline-light';
        label.htmlFor = `size${deviceId}`;
        const radio = document.createElement('input');
        radio.id = `size${deviceId}`;
        radio.type = 'radio';
        radio.classList = 'btn-check';
        radio.name = 'size';
        radio.value = deviceId;
        if (deviceId === '31415900') {
            radio.checked = true;
        }

        label.appendChild(document.createTextNode(config.displayName));
        sizeSelector.appendChild(radio);
        sizeSelector.appendChild(label);
    });
}

function initializeYearInput(info?: XcInfo): void {
    const input = document.querySelector<HTMLInputElement>('#yearSelect');
    if (!input) return;

    const headerYear = info?.date.slice(0, 4);
    const copyrightYears = info?.copyright.match(/(?<![0-9])(?:19|20)[0-9]{2}(?![0-9])/g) ?? [];
    const year = [headerYear, ...copyrightYears].find(value =>
        Number(value) >= Number(input.min) && Number(value) <= Number(input.max)
    );
    input.value = year ?? String(new Date().getFullYear());
}

// Initialize event listeners
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        // Clear log area
        clearLog();

        // Populate size selector from deviceConfig
        populateSizeSelector();

        // Initialize year input
        initializeYearInput();

        // Populate file selects from imported mappings
        populateFileSelect();

        // Connect button
        document.getElementById('connectBtn')?.addEventListener('click', () => runExclusive(connect));

        // File selection
        document.getElementById('loadFileBtn')?.addEventListener('click', () => runExclusive(loadSelectedFile));

        // Custom XC file button
        document.getElementById('loadCustomXcBtn')?.addEventListener('click', loadCustomXcFile);

        // Custom loader buttons
        document.getElementById('loadCustomLoaderBtn')?.addEventListener('click', loadCustomLoaderFile);
        document.getElementById('resetLoaderBtn')?.addEventListener('click', resetLoader);

        // Factory reset buttons
        document.getElementById('resetFactoryBtn')?.addEventListener('click', () => runExclusive(loadFactoryResetFile));
        document.getElementById('loadCustomFactoryBtn')?.addEventListener('click', loadCustomFactoryFile);
        document.getElementById('loadCustomInitBtn')?.addEventListener('click', loadCustomInitFile);
        document.getElementById('clearInitBtn')?.addEventListener('click', () => {
            if (busy) return;
            setInit();
            updateProgress(0);
            setStatus('Init entfernt');
        });
        document.getElementById('uploadInitBtn')?.addEventListener('click', () => runExclusive(uploadInit));
        document.getElementById('uploadFactoryBtn')?.addEventListener('click', () => runExclusive(uploadFactory));

        // Action buttons
        document.getElementById('uploadLoaderBtn')?.addEventListener('click', () => runExclusive(uploadLoader));
        document.getElementById('setTimeBtn')?.addEventListener('click', () => runExclusive(setTimeFromDOM));
        document.getElementById('uploadXcBtn')?.addEventListener('click', () => runExclusive(uploadXc));
        document.getElementById('fullFlashBtn')?.addEventListener('click', () => runExclusive(fullFlash));
        document.getElementById('killBtn')?.addEventListener('click', () => runExclusive(sendKillCommand));

        // Size radio buttons - update file dropdown when size changes
        const sizeSelector = document.getElementById('sizeSelector');
        if (sizeSelector) {
            sizeSelector.addEventListener('change', (e) => {
                if (e.target && (e.target as HTMLInputElement).name === 'size') {
                    const selectedSize = (e.target as HTMLInputElement).value;
                    selectModule(selectedSize);
                }
            });
        }
    });
}

export { };
