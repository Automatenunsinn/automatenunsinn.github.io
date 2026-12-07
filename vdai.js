import abCheck from './abCheck.js';
import { assembleChunks, readLoop } from './utils/serial.js';
import { downloadBlob, setButtonState } from './utils/ui.js';
import { buildVdaiCode, formatVdaiPrintout, receiveVdaiPrintout } from './utils/vdai.js';
import { buildAdpSusCommand } from './utils/adpSus.js';
let port = null;
let connectionAbort = null;
let activeRead = null;
let closing = null;
let serviceReader = null;
let serviceChunks = [];
let serviceTimer;
let logBuffer = [];
const encoder = new TextEncoder();
const logArea = document.getElementById('logArea');
const sendCommandField = document.getElementById('sendCommandField');
function lockDeviceSelection() {
    document.getElementsByName('size').forEach(r => r.disabled = true);
}
function log(text) {
    const line = `[${new Date().toISOString().substring(11, 19)}] ${text}`;
    logBuffer.push(line);
    logArea.value = logBuffer.join('\n');
    logArea.scrollTop = logArea.scrollHeight;
}
function disconnectPort() {
    if (closing)
        return closing;
    const connectedPort = port;
    if (!connectedPort)
        return Promise.resolve();
    const disconnectBtn = document.getElementById('disconnectBtn');
    disconnectBtn.disabled = true;
    document.getElementById('adpsusOptions').disabled = true;
    document.getElementById('sendBtn').disabled = true;
    connectionAbort?.abort();
    closing = (async () => {
        try {
            // The read owns the stream locks; let its cancellation release them first.
            await activeRead?.catch(() => { });
            await serviceReader?.stop();
            serviceReader = null;
            flushServiceOutput();
            await connectedPort.close();
            port = null;
            connectionAbort = null;
            log('Verbindung geschlossen.');
            const connectBtn = document.getElementById('connectBtn');
            connectBtn.disabled = false;
            setButtonState(connectBtn, 'default');
            document.getElementsByName('size').forEach(r => r.disabled = false);
        }
        catch (error) {
            log(`Fehler beim Schließen des Ports: ${error}`);
            disconnectBtn.disabled = false;
        }
        finally {
            closing = null;
        }
    })();
    return closing;
}
function updateVdaiCode() {
    sendCommandField.value = buildVdaiCode({
        deleteData: document.getElementById('vdaiDelete').checked,
        accounting: document.querySelector('input[name="eg"]:checked')?.value ?? '',
        statistics: document.getElementById('vdaiStat').checked,
        lastCollections: document.getElementById('vdaiLast20').checked,
        copy: document.getElementById('vdaiCopy').checked,
        checksum: document.getElementById('vdaiCheck').checked
    });
}
function updateVisibility() {
    const selected = document.querySelector('input[name="size"]:checked')?.value;
    document.getElementById('vdaiOptions').style.display = selected === 'vdai' ? 'block' : 'none';
    document.getElementById('adpaltOptions').style.display = selected === 'adpalt' ? 'block' : 'none';
    document.getElementById('adpsusOptions').style.display = selected === 'adpsus' ? 'block' : 'none';
    document.getElementById('sendBtn').hidden = selected === 'adpsus';
}
const baudRateMap = {
    adpalt: 4800, adp: 4800, adpsus: 9600, bally: 110, berg: 110, vdai: 9600
};
function flushServiceOutput() {
    clearTimeout(serviceTimer);
    if (!serviceChunks.length)
        return;
    const data = assembleChunks(serviceChunks, serviceChunks.reduce((sum, chunk) => sum + chunk.length, 0));
    serviceChunks = [];
    logReceivedData(data, 'Service-Ausgabe');
}
async function sendSusCommand(command) {
    if (!port?.writable || closing || activeRead || !abCheck()
        || !document.querySelector('input[name="size"][value="adpsus"]:checked'))
        return;
    const fieldset = document.getElementById('adpsusOptions');
    fieldset.disabled = true;
    const operation = writeSerial(buildAdpSusCommand(command));
    activeRead = operation;
    try {
        await operation;
        log(`${command} gesendet.`);
    }
    catch (error) {
        log(`Fehler beim Senden: ${error}`);
    }
    finally {
        if (activeRead === operation)
            activeRead = null;
        fieldset.disabled = !port || !!closing || !!connectionAbort?.signal.aborted;
    }
}
function getSelectedBaudRate() {
    const selected = document.querySelector('input[name="size"]:checked')?.value;
    return baudRateMap[selected] || 9600;
}
function writeSerial(data) {
    if (!port?.writable)
        return Promise.resolve();
    const writer = port.writable.getWriter();
    return writer.write(typeof data === 'string' ? encoder.encode(data) : data)
        .finally(() => writer.releaseLock());
}
function logReceivedData(data, label = 'Ausgabe') {
    log(`--- ${label} ---`);
    log(formatVdaiPrintout(data));
    log(`--- Ende ---`);
    log(`Insgesamt ${data.length} Bytes empfangen.`);
}
async function runEinsatProtocol(signal) {
    if (!port?.writable || !port?.readable)
        return;
    const writer = port.writable.getWriter();
    const reader = port.readable.getReader();
    const cancelRead = () => { void reader.cancel().catch(() => { }); };
    signal.addEventListener('abort', cancelRead, { once: true });
    const chunks = [];
    let totalLength = 0;
    try {
        log('Sende Initialisierung...');
        await writer.write(encoder.encode('OKOKEINSAT'));
        log('Warte auf Handshake...');
        const { value: handshake } = await reader.read();
        signal.throwIfAborted();
        log(`Handshake erhalten: 0x${handshake[0].toString(16)}`);
        log('Sende Handshake-Bestätigung...');
        await writer.write(encoder.encode('@'));
        log('Lese Daten...');
        while (true) {
            const { value: chunk, done } = await reader.read();
            signal.throwIfAborted();
            if (done)
                break;
            chunks.push(chunk);
            totalLength += chunk.length;
            for (let i = 0; i < chunk.length; i++)
                await writer.write(encoder.encode('@'));
        }
    }
    finally {
        signal.removeEventListener('abort', cancelRead);
        writer.releaseLock();
        reader.releaseLock();
        downloadResult(assembleChunks(chunks, totalLength));
    }
}
async function receiveRamsetDump(connectedPort, signal) {
    if (!connectedPort.readable)
        throw new Error('Serieller Eingang nicht verfügbar.');
    const reader = connectedPort.readable.getReader();
    const cancel = () => { void reader.cancel().catch(() => { }); };
    signal.addEventListener('abort', cancel, { once: true });
    const records = [];
    let frame = '';
    let timeout;
    try {
        await writeSerial('SERINI\r');
        while (records.length < 0x29) {
            timeout = setTimeout(cancel, 5000);
            const { value, done } = await reader.read();
            clearTimeout(timeout);
            signal.throwIfAborted();
            if (done)
                throw new Error('RAMSET: Verbindung unterbrochen oder Zeitlimit erreicht.');
            for (const raw of value) {
                const byte = raw & 0x7f;
                if (byte === 0x0a && frame === '')
                    continue;
                if (byte !== 0x0d) {
                    frame += String.fromCharCode(byte);
                    if (frame.length > 520)
                        throw new Error('RAMSET-Datensatz zu lang.');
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
                if (records.length === 0x29)
                    break;
            }
        }
        return records;
    }
    finally {
        clearTimeout(timeout);
        signal.removeEventListener('abort', cancel);
        reader.releaseLock();
    }
}
async function startRamsetDump() {
    if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck()
        || !document.querySelector('input[name="size"]:checked[value="adpalt"]'))
        return;
    const options = document.getElementById('adpaltOptions');
    const signal = connectionAbort.signal;
    options.disabled = true;
    log('RAMSET-Dump gestartet.');
    const operation = receiveRamsetDump(port, signal).then(records => {
        downloadBlob(new Blob([records.join('\r\n') + '\r\n'], { type: 'text/plain' }), 'ramset.txt');
        log('RAMSET-Dump gespeichert (41 Datensätze).');
    });
    activeRead = operation;
    try {
        await operation;
    }
    catch (error) {
        if (!signal.aborted) {
            log(String(error));
            activeRead = null;
            await disconnectPort();
        }
    }
    finally {
        if (activeRead === operation)
            activeRead = null;
        options.disabled = false;
    }
}
async function transactRamset(command, index, expectedData) {
    if (!port?.readable || !connectionAbort)
        throw new Error('Keine serielle Verbindung.');
    const reader = port.readable.getReader();
    const cancel = () => { void reader.cancel().catch(() => { }); };
    const signal = connectionAbort.signal;
    signal.addEventListener('abort', cancel, { once: true });
    let frame = '';
    let timeout;
    try {
        await writeSerial(command + '\r');
        while (true) {
            timeout = setTimeout(cancel, 5000);
            const { value, done } = await reader.read();
            clearTimeout(timeout);
            signal.throwIfAborted();
            if (done)
                throw new Error('RAMSET-Antwort abgebrochen oder Zeitlimit erreicht.');
            for (const raw of value) {
                const byte = raw & 0x7f;
                if (byte === 0x0a && frame.length === 0)
                    continue;
                if (byte !== 0x0d) {
                    frame += String.fromCharCode(byte);
                    if (frame.length > 520)
                        throw new Error('RAMSET-Antwort zu lang.');
                    continue;
                }
                const response = /^RAMSET([0-9A-F]{4})([0-9A-F]{2,512})$/.exec(frame);
                if (!response || response[1].slice(-2) !== index)
                    throw new Error('Unerwartete RAMSET-Antwort: ' + frame);
                if (expectedData !== undefined && response[2] !== expectedData) {
                    throw new Error('Rückleseprüfung fehlgeschlagen. Gerät meldet ' + response[2]);
                }
                return response[2];
            }
        }
    }
    finally {
        clearTimeout(timeout);
        signal.removeEventListener('abort', cancel);
        reader.releaseLock();
    }
}
async function runRamsetRecord(write) {
    if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck()
        || !document.querySelector('input[name="size"]:checked[value="adpalt"]'))
        return;
    const address = document.getElementById('ramsetAddress').value.trim().toUpperCase();
    const dataField = document.getElementById('ramsetData');
    const data = dataField.value.trim().toUpperCase();
    const recordIndex = Number.parseInt(address, 16);
    if (!/^[0-9A-F]{2}$/.test(address) || recordIndex > 0x28
        || (write && (!/^(?:[0-9A-F]{2})+$/.test(data)))) {
        log('RAMSET: Index muss 00–28 sein. Schreibdaten müssen aus Bytepaaren in Hex bestehen.');
        return;
    }
    const options = document.getElementById('adpaltOptions');
    const signal = connectionAbort.signal;
    options.disabled = true;
    const command = write ? 'RAMSET' + address + data : 'RAMSET' + address;
    const operation = transactRamset(command, address, write ? data : undefined).then(result => {
        dataField.value = result;
        log('RAMSET ' + address + ': ' + result + (write ? ' geschrieben und geprüft.' : ' gelesen.'));
    });
    activeRead = operation;
    try {
        await operation;
    }
    catch (error) {
        if (!signal.aborted) {
            log(String(error));
            activeRead = null;
            await disconnectPort();
        }
    }
    finally {
        if (activeRead === operation)
            activeRead = null;
        options.disabled = false;
    }
}
async function syncTime() {
    const timeInput = document.getElementById('adpaltTime');
    if (!port?.writable || !timeInput.value)
        return;
    const d = new Date(timeInput.value);
    const timeString = `**ZEIT*:${d.getHours().toString().padStart(2, '0')}${d.getMinutes().toString().padStart(2, '0')}${d.getDate().toString().padStart(2, '0')}${(d.getMonth() + 1).toString().padStart(2, '0')}${(d.getFullYear() % 100).toString().padStart(2, '0')}0000\r`;
    log(`Sende Zeit: ${timeString}`);
    try {
        await writeSerial(timeString);
        log('Zeit gesendet.');
    }
    catch (e) {
        log(`Fehler beim Senden der Zeit: ${e}`);
    }
}
async function sendCommand(cmd) {
    try {
        log(`Sende Befehl: ${cmd}`);
        await writeSerial(cmd + '\r');
        log('Befehl gesendet.');
    }
    catch (e) {
        log(`Fehler beim Senden: ${e}`);
    }
}
function setupEventListeners() {
    const inputIds = ['vdaiDelete', 'vdaiStat', 'vdaiLast20', 'vdaiCopy', 'vdaiCheck'];
    inputIds.forEach(id => {
        const el = document.getElementById(id);
        if (el)
            el.addEventListener('change', updateVdaiCode);
        else
            console.warn(`Element ${id} not found.`);
    });
    document.querySelectorAll('input[name="eg"]').forEach(el => {
        el.addEventListener('change', () => { updateVdaiCode(); });
    });
    document.getElementsByName('size').forEach(el => el.addEventListener('change', updateVisibility));
    document.getElementById('adpaltTimeBtn').addEventListener('click', syncTime);
    document.getElementById('ramsetDumpBtn').addEventListener('click', startRamsetDump);
    document.getElementById('ramsetReadBtn').addEventListener('click', () => { void runRamsetRecord(false); });
    document.getElementById('ramsetWriteBtn').addEventListener('click', () => { void runRamsetRecord(true); });
    document.getElementById('giradaBtn').addEventListener('click', () => sendCommand('GIRADA'));
    document.getElementById('milBtn').addEventListener('click', () => sendCommand('MILLIONENSPIEL'));
    document.getElementById('disconnectBtn').addEventListener('click', () => { void disconnectPort(); });
    document.getElementById('susMillioBtn').addEventListener('click', () => { void sendSusCommand('MILLIO'); });
    document.getElementById('susRaminiBtn').addEventListener('click', () => { void sendSusCommand('RAMINI'); });
    document.getElementById('susSecurBtn').addEventListener('click', () => { void sendSusCommand('SECUR '); });
    document.getElementById('susChimilBtn').addEventListener('click', () => { void sendSusCommand('CHIMIL'); });
    document.getElementById('susZulNrBtn').addEventListener('click', () => { void sendSusCommand('ZUL_NR'); });
    document.getElementById('susGrafikBtn').addEventListener('click', () => { void sendSusCommand('GRAFIK'); });
    document.getElementById('susGraeinBtn').addEventListener('click', () => { void sendSusCommand('GRAEIN'); });
    document.getElementById('susGraausBtn').addEventListener('click', () => { void sendSusCommand('GRAAUS'); });
    document.getElementById('connectBtn').addEventListener('click', async () => {
        const connectBtn = document.getElementById('connectBtn');
        const sendBtn = document.getElementById('sendBtn');
        lockDeviceSelection();
        connectBtn.disabled = true;
        try {
            log('Serieller Port anfordern...');
            port = await navigator.serial.requestPort();
            const baudRate = getSelectedBaudRate();
            log(`Port öffnen (${baudRate} baud)...`);
            await port.open({ baudRate, dataBits: selectedLegacyPrinter() ? 7 : 8, stopBits: 1, parity: 'none' });
            connectionAbort = new AbortController();
            if (document.querySelector('input[name="size"][value="adpsus"]:checked')) {
                serviceReader = readLoop(port, chunk => {
                    serviceChunks.push(chunk);
                    clearTimeout(serviceTimer);
                    serviceTimer = setTimeout(flushServiceOutput, 200);
                }, error => log(`Fehler beim Empfang: ${error}`));
                document.getElementById('adpsusOptions').disabled = !abCheck();
            }
            connectBtn.disabled = true;
            document.getElementById('disconnectBtn').disabled = false;
            setButtonState(connectBtn, 'success');
            log('Verbindung hergestellt.');
            sendBtn.disabled = !abCheck();
        }
        catch (error) {
            port = null;
            connectBtn.disabled = false;
            log(`Fehler: ${error}`);
            setButtonState(connectBtn, 'failure');
            document.getElementsByName('size').forEach(r => r.disabled = false);
        }
    });
    document.getElementById('sendBtn').addEventListener('click', async () => {
        if (!port?.writable || !connectionAbort || closing || activeRead)
            return;
        const signal = connectionAbort.signal;
        const sendBtn = document.getElementById('sendBtn');
        sendBtn.disabled = true;
        setButtonState(sendBtn, 'default');
        try {
            const selected = document.querySelector('input[name="size"]:checked')?.value;
            if (selected === 'adp') {
                activeRead = runEinsatProtocol(signal);
            }
            else if (selected === 'vdai') {
                activeRead = readPrintOutput(signal);
            }
            else {
                activeRead = readLegacyPrintOutput(signal);
            }
            await activeRead;
            setButtonState(sendBtn, 'success');
        }
        catch (error) {
            if (signal.aborted) {
                log('Auslesen abgebrochen.');
                setButtonState(sendBtn, 'default');
            }
            else {
                log(`Fehler beim Auslesen: ${error}`);
                setButtonState(sendBtn, 'failure');
            }
        }
        finally {
            await disconnectPort();
            activeRead = null;
        }
    });
}
async function readPrintOutput(signal) {
    if (!port)
        return;
    const chunks = [];
    let totalLength = 0;
    let complete = false;
    try {
        await receiveVdaiPrintout(port, sendCommandField.value, chunk => {
            chunks.push(chunk);
            totalLength += chunk.length;
        }, log, 5000, signal);
        complete = true;
    }
    finally {
        if (totalLength) {
            const fullData = assembleChunks(chunks, totalLength);
            logReceivedData(fullData, complete ? 'Ausdruck' : 'Unvollständiger Ausdruck');
            downloadResult(fullData);
        }
    }
}
function selectedLegacyPrinter() {
    return !!document.querySelector('input[name="size"]:checked[value="bally"], input[name="size"]:checked[value="berg"]');
}
async function readLegacyPrintOutput(signal) {
    if (!port?.readable)
        return;
    const reader = port.readable.getReader();
    const cancelRead = () => { void reader.cancel().catch(() => { }); };
    signal.addEventListener('abort', cancelRead, { once: true });
    const chunks = [];
    let totalLength = 0;
    log('Ausdruck am Automaten starten. Warte auf Druckerausgabe...');
    try {
        while (true) {
            let timer;
            try {
                const result = await Promise.race([
                    reader.read(),
                    new Promise(resolve => { timer = setTimeout(() => resolve(null), 5000); })
                ]);
                signal.throwIfAborted();
                if (!result || result.done)
                    break;
                chunks.push(result.value);
                totalLength += result.value.length;
            }
            finally {
                clearTimeout(timer);
            }
        }
        if (!totalLength)
            throw new Error('Keine Druckerausgabe empfangen.');
        const data = assembleChunks(chunks, totalLength);
        logReceivedData(data);
        downloadResult(data);
    }
    finally {
        signal.removeEventListener('abort', cancelRead);
        try {
            await reader.cancel();
        }
        finally {
            reader.releaseLock();
        }
    }
}
function downloadResult(data) {
    if (data.length < 8)
        return;
    downloadBlob(new Blob([data.buffer], { type: 'text/plain; charset=iso-8859-1' }), `vdai_${new Date().toISOString().substring(0, 10)}.txt`);
}
if (typeof window !== 'undefined') {
    updateVdaiCode();
    updateVisibility();
    setupEventListeners();
}
