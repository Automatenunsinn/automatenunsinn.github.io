import abCheck from './abCheck.js';
import { SerialPort } from './types/webserial.js';
import { assembleChunks, readLoop } from './utils/serial.js';
import { downloadBlob, setButtonState } from './utils/ui.js';
import {
    buildVdaiBooking, buildVdaiCode, formatSerialTraffic, formatVdaiComputerReadout, formatVdaiPrintout, VdaiComputerSession,
    receiveAdpAccounting, receiveVdaiComputerReadout, receiveVdaiPrintout
} from './utils/vdai.js';
import { AdpSusCommand, buildAdpSusCommand } from './utils/adpSus.js';

let port: SerialPort | null = null;
let connectionAbort: AbortController | null = null;
let activeRead: Promise<void> | null = null;
let closing: Promise<void> | null = null;
let serviceReader: ReturnType<typeof readLoop> | null = null;
let logBuffer: string[] = [];
let computerSession: VdaiComputerSession | null = null;

const accountingBtn = document.getElementById('adpAccountingBtn') as HTMLButtonElement;
const accountingCode = document.getElementById('adpAccountingCode') as HTMLInputElement;
const encoder = new TextEncoder();
const logArea = document.getElementById('logArea') as HTMLTextAreaElement;
const sendCommandField = document.getElementById('sendCommandField') as HTMLInputElement;

function lockDeviceSelection(locked: boolean): void {
    document.querySelectorAll<HTMLInputElement>('input[name="size"]:not([data-untested])').forEach(r => r.disabled = locked);
}

function selectedDevice(): string {
    return document.querySelector<HTMLInputElement>('input[name="size"]:checked')!.value;
}

function enableCommands(mode: string): void {
    const allowed = abCheck();
    for (const [id, device] of Object.entries({
        sendBtn: 'vdai', einsatBtn: 'adp', bergBtn: 'berg', adpaltOptions: 'adpalt',
        adpAccountingBtn: 'adpalt', adpsusOptions: 'adpsus'
    })) {
        (document.getElementById(id) as HTMLButtonElement | HTMLFieldSetElement).disabled = !allowed || mode !== device;
    }
}

let replyController: ReadableStreamDefaultController<Uint8Array> | undefined;
let hideAccountingEcho = false;
let passiveChunks: Uint8Array[] = [];
let lastReceivedLine = -1;

// Only the connection reads the physical port. Commands subscribe for the
// duration of their transaction so idle traffic never becomes a stale reply.
async function withReply<T>(
    operation: (input: ReadableStream<Uint8Array>) => Promise<T>, accounting = false
): Promise<T> {
    const input = new ReadableStream<Uint8Array>({
        start(controller) { replyController = controller; },
        cancel() { replyController = undefined; }
    });
    hideAccountingEcho = accounting;
    try {
        return await operation(input);
    } finally {
        replyController = undefined;
        hideAccountingEcho = false;
    }
}

function receiveData(mode: string, chunk: Uint8Array): void {
    replyController?.enqueue(chunk);
    // The accounting reader removes the secret echo before displaying the report.
    if (hideAccountingEcho) return;
    if (!replyController && ['adpalt', 'bally', 'berg'].includes(mode)) passiveChunks.push(chunk);
    const text = formatSerialTraffic(chunk);
    if (lastReceivedLine !== logBuffer.length - 1 || lastReceivedLine < 0) {
        log('Empfangen: ' + text);
        lastReceivedLine = logBuffer.length - 1;
    } else {
        logBuffer[lastReceivedLine] += text;
        renderLog();
    }
}

function log(text: string): void {
    const line = `[${new Date().toISOString().substring(11, 19)}] ${text}`;
    logBuffer.push(line);
    renderLog();
}

function renderLog(): void {
    logArea.value = logBuffer.join('\n');
    logArea.scrollTop = logArea.scrollHeight;
}

function disconnectPort(): Promise<void> {
    if (closing) return closing;
    const connectedPort = port;
    if (!connectedPort) return Promise.resolve();
    const disconnectBtn = document.getElementById('disconnectBtn') as HTMLButtonElement;
    disconnectBtn.disabled = true;
    enableCommands('');
    accountingCode.value = accountingCode.defaultValue;
    connectionAbort?.abort();
    setComputerControls(false);
    closing = (async () => {
        try {
            // The read owns the stream locks; let its cancellation release them first.
            await activeRead?.catch(() => {});
            await serviceReader?.stop();
            serviceReader = null;
            if (passiveChunks.length) {
                downloadResult(assembleChunks(passiveChunks, passiveChunks.reduce((n, chunk) => n + chunk.length, 0)));
                passiveChunks = [];
            }

            await connectedPort.close();
            port = null;
            connectionAbort = null;
            log('Verbindung geschlossen.');
            lockComputerSettings(false);
            const connectBtn = document.getElementById('connectBtn') as HTMLButtonElement;
            connectBtn.disabled = false;
            setButtonState(connectBtn, 'default');
            lockDeviceSelection(false);
        } catch (error) {
            log(`Fehler beim Schließen des Ports: ${error}`);
            disconnectBtn.disabled = false;
        } finally {
            closing = null;
        }
    })();
    return closing;
}

function updateVdaiCode(): void {
    sendCommandField.value = buildVdaiCode({
        deleteData: (document.getElementById('vdaiDelete') as HTMLInputElement).checked,
        accounting: (document.querySelector('input[name="eg"]:checked') as HTMLInputElement)?.value ?? '',
        statistics: (document.getElementById('vdaiStat') as HTMLInputElement).checked,
        lastCollections: (document.getElementById('vdaiLast20') as HTMLInputElement).checked,
        copy: (document.getElementById('vdaiCopy') as HTMLInputElement).checked,
        checksum: (document.getElementById('vdaiCheck') as HTMLInputElement).checked
    });
}

function updateVisibility(): void {
    const selected = (document.querySelector('input[name="size"]:checked') as HTMLInputElement)?.value;
    const computerReadout = (document.getElementById('vdaiProtocol') as HTMLSelectElement).value === 'computer';
    (document.getElementById('vdaiOptions') as HTMLFieldSetElement).style.display = selected === 'vdai' ? 'block' : 'none';
    (document.getElementById('vdaiComputerOptions') as HTMLDivElement).hidden = !computerReadout;
    (document.getElementById('vdaiPrinterOptions') as HTMLDivElement).hidden = computerReadout;
    (document.getElementById('adpaltOptions') as HTMLFieldSetElement).style.display = selected === 'adpalt' ? 'block' : 'none';
    (document.getElementById('adpsusOptions') as HTMLFieldSetElement).style.display = selected === 'adpsus' ? 'block' : 'none';
    document.getElementById('adp91Options')!.hidden = selected !== 'adp';
    document.getElementById('bergOptions')!.hidden = selected !== 'berg';
    document.getElementById('sendBtn')!.hidden = selected !== 'vdai';
    (document.getElementById('sendBtn') as HTMLButtonElement).textContent = selected === 'vdai' && computerReadout ? 'Messung starten' : 'Auslesen';
    const mode = (document.getElementById('vdaiComputerConfig') as HTMLSelectElement).value;
    (document.getElementById('vdaiBookingControls') as HTMLFieldSetElement).hidden = !['1', '2'].includes(mode);
    (document.getElementById('vdaiReplyControls') as HTMLFieldSetElement).hidden = mode !== '3';
    document.getElementById('vdaiModeHelp')!.textContent = {
        '1': 'A: Testbuchungen an die interne Kontrolleinrichtung senden, ohne deren Speicher zu löschen.',
        '2': 'A: Die Speicher der Kontrolleinrichtung werden beim Einstieg und beim Verlassen gelöscht.',
        '3': 'B: Die Spielsteuerung arbeitet mit dem Messcomputer als externer Kontrolleinrichtung. Anfragen manuell genehmigen oder ablehnen.',
        '4': 'C: Buchungsanfragen, KE-Antworten und Geldspeicherstände fortlaufend beobachten.'
    }[mode] ?? '';
    updateBookingKind();
}

function lockComputerSettings(locked: boolean): void {
    for (const id of ['vdaiProtocol', 'vdaiComputerConfig', 'vdaiComputerBaud']) {
        (document.getElementById(id) as HTMLSelectElement).disabled = locked;
    }
}

function setComputerControls(ready: boolean): void {
    (document.getElementById('vdaiBookingControls') as HTMLFieldSetElement).disabled = !ready;
    (document.getElementById('vdaiReplyControls') as HTMLFieldSetElement).disabled = true;
    (document.getElementById('vdaiComputerStop') as HTMLButtonElement).disabled = !ready;
    (document.getElementById('vdaiBookingSend') as HTMLButtonElement).disabled = !ready;
    if (!ready) computerSession = null;
}

function updateBookingKind(): void {
    const win = (document.getElementById('vdaiBookingKind') as HTMLSelectElement).value === 'win';
    (document.getElementById('vdaiBookingAmount') as HTMLInputElement).max = win ? '2999' : '299';
    const paused = document.getElementById('vdaiBookingPaused') as HTMLInputElement;
    paused.disabled = win;
    if (win) paused.checked = false;
}

async function sendComputerBooking(): Promise<void> {
    if (!computerSession) return;
    try {
        const timeField = document.getElementById('vdaiBookingTime') as HTMLInputElement;
        const amountField = document.getElementById('vdaiBookingAmount') as HTMLInputElement;
        if (!timeField.reportValidity() || !amountField.reportValidity()) return;
        const input = timeField.value;
        const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d)0{0,2})?)?$/.exec(input);
        if (!match) throw new Error('Bitte einen Prüfzeitpunkt eingeben.');
        const timestamp = match[1].slice(-2) + match[2] + match[3] + match[4] + match[5] + (match[6] ?? '00') + (match[7] ?? '0');
        const record = buildVdaiBooking(
            (document.getElementById('vdaiBookingKind') as HTMLSelectElement).value,
            Number(amountField.value), timestamp,
            (document.getElementById('vdaiBookingPaused') as HTMLInputElement).checked
        );
        await computerSession.sendBooking(record);
        log('Buchungsanfrage gesendet: ' + record);
    } catch (error) { log(String(error)); }
}

async function replyComputerBooking(allow: boolean): Promise<void> {
    try {
        if (!computerSession) return;
        await computerSession.reply(allow);
        log(allow ? 'Buchung genehmigt.' : 'Buchung abgelehnt.');
    } catch (error) { log(String(error)); }
}

const baudRateMap: Record<string, number> = {
    adpalt: 4800, adp: 4800, adpsus: 9600, bally: 110, berg: 110, vdai: 9600
};

async function sendSusCommand(command: AdpSusCommand): Promise<void> {
    if (!port?.writable || closing || activeRead || !abCheck()
        || !document.querySelector('input[name="size"][value="adpsus"]:checked')) return;
    const fieldset = document.getElementById('adpsusOptions') as HTMLFieldSetElement;
    fieldset.disabled = true;
    const operation = writeSerial(buildAdpSusCommand(command));
    activeRead = operation;
    try {
        await operation;
        log(`${command} gesendet.`);
    } catch (error) {
        log(`Fehler beim Senden: ${error}`);
    } finally {
        if (activeRead === operation) activeRead = null;
        fieldset.disabled = !port || !!closing || !!connectionAbort?.signal.aborted;
    }
}

function getSelectedBaudRate(): number {
    const selected = (document.querySelector('input[name="size"]:checked') as HTMLInputElement)?.value;
    if (selected === 'vdai' && (document.getElementById('vdaiProtocol') as HTMLSelectElement).value === 'computer') {
        return Number((document.getElementById('vdaiComputerBaud') as HTMLSelectElement).value);
    }
    return baudRateMap[selected] || 9600;
}

function selectedVdaiComputerReadout(): boolean {
    return (document.querySelector('input[name="size"]:checked') as HTMLInputElement)?.value === 'vdai'
        && (document.getElementById('vdaiProtocol') as HTMLSelectElement).value === 'computer';
}

function writeSerial(data: Uint8Array | string): Promise<void> {
    if (!port?.writable) return Promise.resolve();
    const writer = port.writable.getWriter();
    return writer.write(typeof data === 'string' ? encoder.encode(data) : data)
        .finally(() => writer.releaseLock());
}

function logReceivedData(data: Uint8Array, label: string = 'Ausgabe'): void {
    log(`--- ${label} ---`);
    log(formatVdaiPrintout(data));
    log(`--- Ende ---`);
    log(`Insgesamt ${data.length} Bytes empfangen.`);
}

async function runEinsatProtocol(input: ReadableStream<Uint8Array>, signal: AbortSignal): Promise<void> {
    if (!port?.writable || !port?.readable) return;
    const writer = port.writable.getWriter();
    const reader = input.getReader();
    const cancelRead = (): void => { void reader.cancel().catch(() => {}); };
    signal.addEventListener('abort', cancelRead, { once: true });
    const chunks: Uint8Array[] = [];
    let totalLength = 0;

    try {
        log('Sende Initialisierung...');
        await writer.write(encoder.encode('OKOKEINSAT'));

        log('Warte auf Handshake...');
        const { value: handshake } = await reader.read();
        signal.throwIfAborted();
        log(`Handshake erhalten: 0x${handshake![0].toString(16)}`);

        log('Sende Handshake-Bestätigung...');
        await writer.write(encoder.encode('@'));

        log('Lese Daten...');
        while (true) {
            const { value: chunk, done } = await reader.read();
            signal.throwIfAborted();
            if (done) break;
            chunks.push(chunk);
            totalLength += chunk.length;
            for (let i = 0; i < chunk.length; i++) await writer.write(encoder.encode('@'));
        }
    } finally {
        signal.removeEventListener('abort', cancelRead);
        writer.releaseLock();
        reader.releaseLock();
        downloadResult(assembleChunks(chunks, totalLength));
    }
}

async function receiveRamsetDump(input: ReadableStream<Uint8Array>, signal: AbortSignal): Promise<string[]> {
    const reader = input.getReader();
    const cancel = (): void => { void reader.cancel().catch(() => {}); };
    signal.addEventListener('abort', cancel, { once: true });
    const records: string[] = [];
    let frame = '';
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
        await writeSerial('SERINI\r');
        while (records.length < 0x29) {
            timeout = setTimeout(cancel, 5000);
            const { value, done } = await reader.read();
            clearTimeout(timeout);
            signal.throwIfAborted();
            if (done) throw new Error('RAMSET: Verbindung unterbrochen oder Zeitlimit erreicht.');
            for (const raw of value) {
                const byte = raw & 0x7f;
                if (byte === 0x0a && frame === '') continue;
                if (byte !== 0x0d) {
                    frame += String.fromCharCode(byte);
                    if (frame.length > 520) throw new Error('RAMSET-Datensatz zu lang.');
                    continue;
                }
                const index = records.length.toString(16).toUpperCase().padStart(2, '0');
                if (!/^RAMSET[0-9A-F]{4}(?:[0-9A-F]{2})*$/.test(frame) || frame.slice(-2) !== index) {
                    throw new Error('Unerwarteter RAMSET-Datensatz für Index ' + index);
                }
                signal.throwIfAborted();
                await writeSerial('RSOK\r');
                records.push(frame);
                frame = '';
                if (records.length === 0x29) break;
            }
        }
        return records;
    } finally {
        clearTimeout(timeout);
        signal.removeEventListener('abort', cancel);
        reader.releaseLock();
    }
}

async function startRamsetDump(): Promise<void> {
    if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck()
        || !document.querySelector('input[name="size"]:checked[value="adpalt"]')) return;
    const options = document.getElementById('adpaltOptions') as HTMLFieldSetElement;
    const signal = connectionAbort.signal;
    options.disabled = true;
    log('RAMSET-Dump gestartet.');
    const operation = withReply(input => receiveRamsetDump(input, signal)).then(records => {
        downloadBlob(new Blob([records.join('\r\n') + '\r\n'], { type: 'text/plain' }), 'ramset.txt');
        log('RAMSET-Dump gespeichert (41 Datensätze).');
    });
    activeRead = operation;
    try {
        await operation;
    } catch (error) {
        if (!signal.aborted) {
            log(String(error));
            activeRead = null;
            await disconnectPort();
        }
    } finally {
        if (activeRead === operation) activeRead = null;
        options.disabled = false;
    }
}

async function transactRamset(input: ReadableStream<Uint8Array>, command: string, index: string, expectedData?: string): Promise<string> {
    if (!port?.readable || !connectionAbort) throw new Error('Keine serielle Verbindung.');
    const reader = input.getReader();
    const cancel = (): void => { void reader.cancel().catch(() => {}); };
    const signal = connectionAbort.signal;
    signal.addEventListener('abort', cancel, { once: true });
    let frame = '';
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
        await writeSerial(command + '\r');
        while (true) {
            timeout = setTimeout(cancel, 5000);
            const { value, done } = await reader.read();
            clearTimeout(timeout);
            signal.throwIfAborted();
            if (done) throw new Error('RAMSET-Antwort abgebrochen oder Zeitlimit erreicht.');
            for (const raw of value) {
                const byte = raw & 0x7f;
                if (byte === 0x0a && frame.length === 0) continue;
                if (byte !== 0x0d) {
                    frame += String.fromCharCode(byte);
                    if (frame.length > 520) throw new Error('RAMSET-Antwort zu lang.');
                    continue;
                }
                const response = /^RAMSET([0-9A-F]{4})([0-9A-F]{2,512})$/.exec(frame);
                if (!response || response[1].slice(-2) !== index) throw new Error('Unerwartete RAMSET-Antwort: ' + frame);
                if (expectedData !== undefined && response[2] !== expectedData) {
                    throw new Error('Rückleseprüfung fehlgeschlagen. Gerät meldet ' + response[2]);
                }
                return response[2];
            }
        }
    } finally {
        clearTimeout(timeout);
        signal.removeEventListener('abort', cancel);
        reader.releaseLock();
    }
}

async function runRamsetRecord(write: boolean): Promise<void> {
    if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck()
        || !document.querySelector('input[name="size"]:checked[value="adpalt"]')) return;
    const address = (document.getElementById('ramsetAddress') as HTMLInputElement).value.trim().toUpperCase();
    const dataField = document.getElementById('ramsetData') as HTMLInputElement;
    const data = dataField.value.trim().toUpperCase();
    const recordIndex = Number.parseInt(address, 16);
    if (!/^[0-9A-F]{2}$/.test(address) || recordIndex > 0x28
        || (write && (!/^(?:[0-9A-F]{2})+$/.test(data)))) {
        log('RAMSET: Index muss 00-28 sein. Schreibdaten müssen aus Bytepaaren in Hex bestehen.');
        return;
    }
    const options = document.getElementById('adpaltOptions') as HTMLFieldSetElement;
    const signal = connectionAbort.signal;
    options.disabled = true;
    const command = write ? 'RAMSET' + address + data : 'RAMSET' + address;
    const operation = withReply(input => transactRamset(input, command, address, write ? data : undefined)).then(result => {
        dataField.value = result;
        log('RAMSET ' + address + ': ' + result + (write ? ' geschrieben und geprüft.' : ' gelesen.'));
    });
    activeRead = operation;
    try {
        await operation;
    } catch (error) {
        if (!signal.aborted) {
            log(String(error));
            activeRead = null;
            await disconnectPort();
        }
    } finally {
        if (activeRead === operation) activeRead = null;
        options.disabled = false;
    }
}

async function syncTime(): Promise<void> {
    const timeInput = document.getElementById('adpaltTime') as HTMLInputElement;
    if (!timeInput.value) return;

    const d = new Date(timeInput.value);
    const timeString = `**ZEIT*:${d.getHours().toString().padStart(2,'0')}${d.getMinutes().toString().padStart(2,'0')}${d.getDate().toString().padStart(2,'0')}${(d.getMonth()+1).toString().padStart(2,'0')}${(d.getFullYear()%100).toString().padStart(2,'0')}0000`;
    await sendCommand(timeString);
}

async function sendCommand(cmd: string): Promise<void> {
    if (!port?.writable || activeRead || closing || !abCheck() || selectedDevice() !== 'adpalt') return;
    log(`Sende Befehl: ${cmd}`);
    const operation = writeSerial(cmd + '\r');
    activeRead = operation;
    try {
        await operation;
        log('Befehl gesendet.');
    } catch (e) {
        log(`Fehler beim Senden: ${e}`);
    } finally {
        if (activeRead === operation) activeRead = null;
    }
}

function setupEventListeners(): void {
    const inputIds = ['vdaiDelete', 'vdaiStat', 'vdaiLast20', 'vdaiCopy', 'vdaiCheck'];
    inputIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', updateVdaiCode);
        else console.warn(`Element ${id} not found.`);
    });

    document.querySelectorAll('input[name="eg"]').forEach(el => {
        el.addEventListener('change', () => { updateVdaiCode(); });
    });

    document.getElementsByName('size').forEach(el => el.addEventListener('change', async () => {
        updateVisibility();
        if (!port || closing) return;
        const connectedPort = port;
        lockDeviceSelection(true);
        await disconnectPort();
        if (!port) await connect(connectedPort);
        else lockDeviceSelection(false);
    }));
    document.getElementById('vdaiProtocol')!.addEventListener('change', updateVisibility);
    document.getElementById('vdaiComputerConfig')!.addEventListener('change', updateVisibility);
    document.getElementById('vdaiBookingKind')!.addEventListener('change', updateBookingKind);
    document.getElementById('vdaiBookingSend')!.addEventListener('click', () => { void sendComputerBooking(); });
    document.getElementById('vdaiReplyYes')!.addEventListener('click', () => { void replyComputerBooking(true); });
    document.getElementById('vdaiReplyNo')!.addEventListener('click', () => { void replyComputerBooking(false); });
    document.getElementById('vdaiComputerStop')!.addEventListener('click', () => { void disconnectPort(); });

    document.getElementById('adpaltTimeBtn')!.addEventListener('click', syncTime);
    document.getElementById('ramsetDumpBtn')!.addEventListener('click', startRamsetDump);
    document.getElementById('ramsetReadBtn')!.addEventListener('click', () => { void runRamsetRecord(false); });
    document.getElementById('ramsetWriteBtn')!.addEventListener('click', () => { void runRamsetRecord(true); });
    document.getElementById('giradaBtn')!.addEventListener('click', () => sendCommand('GIRADA'));
    document.getElementById('milBtn')!.addEventListener('click', () => sendCommand('MILLIONENSPIEL'));
    document.getElementById('disconnectBtn')!.addEventListener('click', () => { void disconnectPort(); });
    document.getElementById('susMillioBtn')!.addEventListener('click', () => { void sendSusCommand('MILLIO'); });
    document.getElementById('susRaminiBtn')!.addEventListener('click', () => { void sendSusCommand('RAMINI'); });
    document.getElementById('susSecurBtn')!.addEventListener('click', () => { void sendSusCommand('SECUR '); });
    document.getElementById('susChimilBtn')!.addEventListener('click', () => { void sendSusCommand('CHIMIL'); });
    document.getElementById('susZulNrBtn')!.addEventListener('click', () => { void sendSusCommand('ZUL_NR'); });
    document.getElementById('susGrafikBtn')!.addEventListener('click', () => { void sendSusCommand('GRAFIK'); });
    document.getElementById('susGraeinBtn')!.addEventListener('click', () => { void sendSusCommand('GRAEIN'); });
    document.getElementById('susGraausBtn')!.addEventListener('click', () => { void sendSusCommand('GRAAUS'); });

    document.getElementById('connectBtn')!.addEventListener('click', () => { void connect(); });

    async function connect(existing?: SerialPort): Promise<void> {
        if (document.querySelector('input[name="size"][data-untested]:checked')) return;
        const connectBtn = document.getElementById('connectBtn') as HTMLButtonElement;
        lockDeviceSelection(true);
        enableCommands('');
        lockComputerSettings(true);
        connectBtn.disabled = true;
        try {
            if (!existing) log('Serieller Port anfordern...');
            port = existing ?? await navigator.serial.requestPort();
            const mode = selectedDevice();
            updateVisibility();
            const baudRate = getSelectedBaudRate();
            log(`Port öffnen (${baudRate} baud)...`);
            const computerReadout = selectedVdaiComputerReadout();
            await port.open({
                baudRate,
                dataBits: computerReadout || selectedLegacyPrinter() ? 7 : 8,
                stopBits: 1,
                parity: computerReadout ? 'even' : 'none'
            });
            connectionAbort = new AbortController();
            serviceReader = readLoop(port, chunk => receiveData(mode, chunk), error => {
                replyController?.error(error);
                replyController = undefined;
                log(`Fehler beim Empfang: ${error}`);
            }, () => {
                if (replyController) replyController.close();
                else void disconnectPort();
            });
            enableCommands(mode);
            lockDeviceSelection(false);
            connectBtn.disabled = true;
            (document.getElementById('disconnectBtn') as HTMLButtonElement).disabled = false;
            setButtonState(connectBtn, 'success');
            log('Verbindung hergestellt.');
        } catch (error) {
            port = null;
            lockComputerSettings(false);
            connectBtn.disabled = false;
            log(`Fehler: ${error}`);
            setButtonState(connectBtn, 'failure');
            lockDeviceSelection(false);
        }
    }

    accountingBtn.addEventListener('click', () => { void startRead('adpalt'); });
    document.getElementById('einsatBtn')!.addEventListener('click', () => { void startRead('adp'); });
    document.getElementById('bergBtn')!.addEventListener('click', () => { void startRead('berg'); });
    document.getElementById('sendBtn')!.addEventListener('click', () => { void startRead('vdai'); });

    async function startRead(mode: string): Promise<void> {
        if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck() || mode !== selectedDevice()) return;
        const signal = connectionAbort.signal;
        const accounting = mode === 'adpalt';
        if (accounting) {
            if (accountingBtn.disabled || !abCheck()) return;
            if (!/^[\x20-\x7e]{6}$/.test(accountingCode.value)) {
                log('Der Kassiercode muss aus sechs ASCII-Zeichen bestehen.');
                accountingCode.focus();
                return;
            }
            if (!window.confirm('Kassenausdruck starten? Dabei können Abrechnungszähler zurückgesetzt werden.')) return;
        }
        enableCommands('');
        const sendBtn = document.getElementById('sendBtn') as HTMLButtonElement;
        setButtonState(sendBtn, 'default');
        try {
            if (accounting) {
                log('Kassenausdruck wird angefordert...');
                const writable = port.writable;
                activeRead = withReply(readable => receiveAdpAccounting(
                    { readable, writable }, accountingCode.value, signal
                ), true).then(data => {
                    logReceivedData(data, 'Kassenausdruck');
                    downloadResult(data);
                });
                accountingCode.value = accountingCode.defaultValue;
            } else if (mode === 'adp') {
                activeRead = withReply(input => runEinsatProtocol(input, signal));
            } else if (mode === 'vdai') {
                activeRead = withReply(input => selectedVdaiComputerReadout()
                    ? readComputerOutput(input, signal)
                    : readPrintOutput(input, signal));
            } else {
                activeRead = withReply(input => readBergmannOutput(input, signal));
            }
            await activeRead;
            setButtonState(sendBtn, 'success');
        } catch (error) {
            if (signal.aborted) {
                log('Auslesen abgebrochen.');
                setButtonState(sendBtn, 'default');
            } else {
                log(`Fehler beim Auslesen: ${error}`);
                setButtonState(sendBtn, 'failure');
            }
        } finally {
            await disconnectPort();
            activeRead = null;
        }
    }
}

async function readPrintOutput(input: ReadableStream<Uint8Array>, signal: AbortSignal): Promise<void> {
    if (!port) return;
    const chunks: Uint8Array[] = [];
    let totalLength = 0;
    let complete = false;
    try {
        await receiveVdaiPrintout({ readable: input, writable: port.writable }, sendCommandField.value, chunk => {
            chunks.push(chunk);
            totalLength += chunk.length;
        }, log, 5000, signal);
        complete = true;
    } finally {
        if (totalLength) {
            const fullData = assembleChunks(chunks, totalLength);
            logReceivedData(fullData, complete ? 'Ausdruck' : 'Unvollständiger Ausdruck');
            downloadResult(fullData);
        }
    }
}

async function readComputerOutput(input: ReadableStream<Uint8Array>, signal: AbortSignal): Promise<void> {
    if (!port) return;
    const chunks: Uint8Array[] = [];
    let totalLength = 0;
    let complete = false;
    const configuration = (document.getElementById('vdaiComputerConfig') as HTMLSelectElement).value;
    (document.getElementById('vdaiComputerStop') as HTMLButtonElement).disabled = false;
    const traffic = document.getElementById('vdaiComputerTraffic')!;
    traffic.textContent = '';
    try {
        await receiveVdaiComputerReadout({ readable: input, writable: port.writable }, configuration, chunk => {
            traffic.textContent = (traffic.textContent + formatVdaiComputerReadout(chunk) + '\n').slice(-20000);
            traffic.scrollTop = traffic.scrollHeight;
        }, text => {
            log(text);
            document.getElementById('vdaiComputerStatus')!.textContent = text;
        }, 5000, signal, {
            onReceive: chunk => {
                chunks.push(chunk);
                totalLength += chunk.length;
            },
            onReady: session => {
                computerSession = session;
                setComputerControls(true);
            },
            onAwaitingAnswer: waiting => {
                (document.getElementById('vdaiBookingSend') as HTMLButtonElement).disabled = waiting;
            },
            onBooking: record => {
                document.getElementById('vdaiPendingBooking')!.textContent = record ?? 'Keine offene Anfrage.';
                (document.getElementById('vdaiReplyControls') as HTMLFieldSetElement).disabled = !record;
            }
        });
        complete = true;
    } finally {
        setComputerControls(false);
        if (complete) document.getElementById('vdaiComputerStatus')!.textContent = 'Messung beendet.';
        if (totalLength) {
            const fullData = assembleChunks(chunks, totalLength);
            log(`--- ${complete ? 'VDAI-Messrechner-Ausgabe' : 'Unvollständige VDAI-Messrechner-Ausgabe'} ---`);
            log(formatVdaiComputerReadout(fullData));
            log(`--- Ende ---`);
            log(`Insgesamt ${fullData.length} Bytes empfangen.`);
            downloadBlob(new Blob([fullData.buffer as ArrayBuffer], { type: 'application/octet-stream' }),
                `messcomputer_${new Date().toISOString().substring(0, 10)}.bin`);
        }
    }
}

function selectedLegacyPrinter(): boolean {
    return !!document.querySelector('input[name="size"]:checked[value="bally"], input[name="size"]:checked[value="berg"]');
}

async function readBergmannOutput(input: ReadableStream<Uint8Array>, signal: AbortSignal): Promise<void> {
    if (!port?.readable) return;
    const reader = input.getReader();
    const cancelRead = (): void => { void reader.cancel().catch(() => {}); };
    signal.addEventListener('abort', cancelRead, { once: true });
    const chunks: Uint8Array[] = [];
    let totalLength = 0;
    log('Warte auf Druckerausgabe...');
    try {
        await port.setSignals?.({ dataTerminalReady: false });
        signal.throwIfAborted();
        await port.setSignals?.({ dataTerminalReady: true });
        signal.throwIfAborted();
        while (true) {
            let timer: ReturnType<typeof setTimeout> | undefined;
            try {
                const result = await Promise.race([
                    reader.read(),
                    new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), 5000); })
                ]);
                signal.throwIfAborted();
                if (!result || result.done) break;
                chunks.push(result.value);
                totalLength += result.value.length;
            } finally {
                clearTimeout(timer);
            }
        }
        if (!totalLength) throw new Error('Keine Druckerausgabe empfangen.');
        const data = assembleChunks(chunks, totalLength);
        logReceivedData(data);
        downloadResult(data);
    } finally {
        signal.removeEventListener('abort', cancelRead);
        try {
            await reader.cancel();
        } finally {
            reader.releaseLock();
            await port.setSignals?.({ dataTerminalReady: false });
        }
    }
}

function downloadResult(data: Uint8Array): void {
    if (data.length < 8) return;
    downloadBlob(new Blob([data.buffer as ArrayBuffer], { type: 'text/plain; charset=iso-8859-1' }), `vdai_${new Date().toISOString().substring(0, 10)}.txt`);
}

if (typeof window !== 'undefined') {
    enableCommands('');
    updateVdaiCode();
    updateVisibility();
    setupEventListeners();
}
