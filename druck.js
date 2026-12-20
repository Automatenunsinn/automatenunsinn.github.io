import { buildAdpTime, sendAdpService } from './utils/adpWhite.js';
import { transferRamset } from './utils/ramset.js';
import abCheck from './abCheck.js';
import { assembleChunks, readLoop } from './utils/serial.js';
import { downloadBlob, setButtonState } from './utils/ui.js';
import { buildVdaiBooking, buildVdaiCode, formatSerialTraffic, formatVdaiComputerReadout, formatVdaiPrintout, receiveAdpAccounting, receiveVdaiComputerReadout, receiveVdaiPrintout } from './utils/vdai.js';
import { buildAdpSusCommand } from './utils/adpSus.js';
let port = null;
let connectionAbort = null;
let activeRead = null;
let closing = null;
let serviceReader = null;
let logBuffer = [];
let computerSession = null;
const accountingBtn = document.getElementById('adpAccountingBtn');
const accountingCode = document.getElementById('adpAccountingCode');
const encoder = new TextEncoder();
const logArea = document.getElementById('logArea');
const sendCommandField = document.getElementById('sendCommandField');
function lockDeviceSelection(locked) {
    document.querySelectorAll('input[name="size"]:not([data-untested])').forEach(r => r.disabled = locked);
}
function selectedDevice() {
    return document.querySelector('input[name="size"]:checked').value;
}
function enableCommands(mode) {
    const allowed = abCheck();
    for (const [id, device] of Object.entries({
        sendBtn: 'vdai', einsatBtn: 'adp', bergBtn: 'berg', adpaltOptions: 'adpalt',
        adpAccountingBtn: 'adpalt', adpsusOptions: 'adpsus'
    })) {
        document.getElementById(id).disabled = !allowed || mode !== device;
    }
}
let replyController;
let hideRawReply = false;
let passiveChunks = [];
let lastReceivedLine = -1;
// Only the connection reads the physical port. Commands subscribe for the
// duration of their transaction so idle traffic never becomes a stale reply.
async function withReply(operation, privateReply = false) {
    const input = new ReadableStream({
        start(controller) { replyController = controller; },
        cancel() { replyController = undefined; }
    });
    hideRawReply = privateReply;
    try {
        return await operation(input);
    }
    finally {
        replyController = undefined;
        hideRawReply = false;
    }
}
function receiveData(mode, chunk) {
    replyController?.enqueue(chunk);
    // Accounting and RAMSET can include the Kassiercode. Let their handlers log safe output.
    if (hideRawReply)
        return;
    if (!replyController && ['adpalt', 'bally', 'berg'].includes(mode))
        passiveChunks.push(chunk);
    const text = formatSerialTraffic(chunk);
    if (lastReceivedLine !== logBuffer.length - 1 || lastReceivedLine < 0) {
        log('Empfangen: ' + text);
        lastReceivedLine = logBuffer.length - 1;
    }
    else {
        logBuffer[lastReceivedLine] += text;
        renderLog();
    }
}
function log(text) {
    const line = `[${new Date().toISOString().substring(11, 19)}] ${text}`;
    logBuffer.push(line);
    renderLog();
}
function renderLog() {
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
    enableCommands('');
    accountingCode.value = accountingCode.defaultValue;
    connectionAbort?.abort();
    setComputerControls(false);
    closing = (async () => {
        try {
            // The read owns the stream locks; let its cancellation release them first.
            await activeRead?.catch(() => { });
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
            const connectBtn = document.getElementById('connectBtn');
            connectBtn.disabled = false;
            setButtonState(connectBtn, 'default');
            lockDeviceSelection(false);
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
    const computerReadout = document.getElementById('vdaiProtocol').value === 'computer';
    document.getElementById('vdaiOptions').style.display = selected === 'vdai' ? 'block' : 'none';
    document.getElementById('vdaiComputerOptions').hidden = !computerReadout;
    document.getElementById('vdaiPrinterOptions').hidden = computerReadout;
    document.getElementById('adpaltOptions').style.display = selected === 'adpalt' ? 'block' : 'none';
    document.getElementById('adpsusOptions').style.display = selected === 'adpsus' ? 'block' : 'none';
    document.getElementById('adp91Options').hidden = selected !== 'adp';
    document.getElementById('bergOptions').hidden = selected !== 'berg';
    document.getElementById('sendBtn').hidden = selected !== 'vdai';
    document.getElementById('sendBtn').textContent = selected === 'vdai' && computerReadout ? 'Messung starten' : 'Auslesen';
    const mode = document.getElementById('vdaiComputerConfig').value;
    document.getElementById('vdaiBookingControls').hidden = !['1', '2'].includes(mode);
    document.getElementById('vdaiReplyControls').hidden = mode !== '3';
    document.getElementById('vdaiModeHelp').textContent = {
        '1': 'A: Testbuchungen an die interne Kontrolleinrichtung senden, ohne deren Speicher zu löschen.',
        '2': 'A: Die Speicher der Kontrolleinrichtung werden beim Einstieg und beim Verlassen gelöscht.',
        '3': 'B: Die Spielsteuerung arbeitet mit dem Messcomputer als externer Kontrolleinrichtung. Anfragen manuell genehmigen oder ablehnen.',
        '4': 'C: Buchungsanfragen, KE-Antworten und Geldspeicherstände fortlaufend beobachten.'
    }[mode] ?? '';
    updateBookingKind();
}
function lockComputerSettings(locked) {
    for (const id of ['vdaiProtocol', 'vdaiComputerConfig', 'vdaiComputerBaud']) {
        document.getElementById(id).disabled = locked;
    }
}
function setComputerControls(ready) {
    document.getElementById('vdaiBookingControls').disabled = !ready;
    document.getElementById('vdaiReplyControls').disabled = true;
    document.getElementById('vdaiComputerStop').disabled = !ready;
    document.getElementById('vdaiBookingSend').disabled = !ready;
    if (!ready)
        computerSession = null;
}
function updateBookingKind() {
    const win = document.getElementById('vdaiBookingKind').value === 'win';
    document.getElementById('vdaiBookingAmount').max = win ? '2999' : '299';
    const paused = document.getElementById('vdaiBookingPaused');
    paused.disabled = win;
    if (win)
        paused.checked = false;
}
async function sendComputerBooking() {
    if (!computerSession)
        return;
    try {
        const timeField = document.getElementById('vdaiBookingTime');
        const amountField = document.getElementById('vdaiBookingAmount');
        if (!timeField.reportValidity() || !amountField.reportValidity())
            return;
        const input = timeField.value;
        const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d)0{0,2})?)?$/.exec(input);
        if (!match)
            throw new Error('Bitte einen Prüfzeitpunkt eingeben.');
        const timestamp = match[1].slice(-2) + match[2] + match[3] + match[4] + match[5] + (match[6] ?? '00') + (match[7] ?? '0');
        const record = buildVdaiBooking(document.getElementById('vdaiBookingKind').value, Number(amountField.value), timestamp, document.getElementById('vdaiBookingPaused').checked);
        await computerSession.sendBooking(record);
        log('Buchungsanfrage gesendet: ' + record);
    }
    catch (error) {
        log(String(error));
    }
}
async function replyComputerBooking(allow) {
    try {
        if (!computerSession)
            return;
        await computerSession.reply(allow);
        log(allow ? 'Buchung genehmigt.' : 'Buchung abgelehnt.');
    }
    catch (error) {
        log(String(error));
    }
}
const baudRateMap = {
    adpalt: 4800, adp: 4800, adpsus: 9600, bally: 110, berg: 110, vdai: 9600
};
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
    if (selected === 'vdai' && document.getElementById('vdaiProtocol').value === 'computer') {
        return Number(document.getElementById('vdaiComputerBaud').value);
    }
    return baudRateMap[selected] || 9600;
}
function selectedVdaiComputerReadout() {
    return document.querySelector('input[name="size"]:checked')?.value === 'vdai'
        && document.getElementById('vdaiProtocol').value === 'computer';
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
async function runEinsatProtocol(input, signal) {
    if (!port?.writable || !port?.readable)
        return;
    const writer = port.writable.getWriter();
    const reader = input.getReader();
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
async function runRamset(action) {
    if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck() || selectedDevice() !== 'adpalt')
        return;
    const address = document.getElementById('ramsetAddress').value.trim().toUpperCase();
    const dataField = document.getElementById('ramsetData');
    const data = dataField.value.trim().toUpperCase();
    const index = Number.parseInt(address, 16);
    if ((action === 'read' || action === 'write') && (!/^[0-9A-F]{2}$/.test(address) || index > 0x28)) {
        log('RAMSET: Der Index muss zwischen 00 und 28 liegen.');
        return;
    }
    if (action === 'write') {
        if (!/^(?:[0-9A-F]{2}){1,15}$/.test(data)) {
            log('RAMSET: Bitte 1 bis 15 Bytes als Hex-Paare eingeben.');
            return;
        }
        if (!window.confirm(`RAM-Datensatz ${address} überschreiben? Das kann Einstellungen und Zähler verändern.`))
            return;
    }
    const options = document.getElementById('adpaltOptions');
    const signal = connectionAbort.signal;
    options.disabled = true;
    log('GIRADA gestartet. Alle 41 Datensätze werden übertragen.');
    const operation = withReply(input => transferRamset(input, writeSerial, signal, action === 'write' ? { index, data } : undefined, record => log(record.startsWith('RAMSET0D') ? 'RAMSET0D (ausgeblendet)' : record)), true).then(records => {
        if (action === 'dump') {
            downloadBlob(new Blob([records.join('\r\n') + '\r\n'], { type: 'text/plain' }), 'ramset.txt');
            log('RAMSET-Dump gespeichert (41 Datensätze).');
        }
        else if (action === 'display') {
            log('GIRADA abgeschlossen (41 Datensätze).');
        }
        else {
            dataField.value = records[index].slice(8);
            log('RAMSET ' + address + (action === 'write' ? ' geschrieben und geprüft.' : ' gelesen.'));
        }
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
        options.disabled = !port || !!closing;
    }
}
async function syncTime() {
    const timeInput = document.getElementById('adpaltTime');
    if (!timeInput.value)
        return;
    await sendCommand(buildAdpTime(new Date(timeInput.value)));
}
async function sendCommand(cmd) {
    if (!port?.writable || !connectionAbort || activeRead || closing || !abCheck() || selectedDevice() !== 'adpalt')
        return;
    const signal = connectionAbort.signal;
    const options = document.getElementById('adpaltOptions');
    options.disabled = true;
    log(`Sende Befehl: ${cmd}`);
    const operation = withReply(input => sendAdpService(input, writeSerial, signal, cmd, () => log('MILLIONENSPIEL gestartet. Warte auf Testberichte.')));
    activeRead = operation;
    try {
        await operation;
        log(cmd === 'MILLIONENSPIEL' ? 'Testbericht abgeschlossen.' : 'Zeitbefehl bestätigt.');
    }
    catch (e) {
        if (!signal.aborted)
            log(`Fehler beim Senden: ${e}`);
    }
    finally {
        if (activeRead === operation)
            activeRead = null;
        options.disabled = !port || !!closing;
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
    document.getElementsByName('size').forEach(el => el.addEventListener('change', async () => {
        updateVisibility();
        if (!port || closing)
            return;
        const connectedPort = port;
        lockDeviceSelection(true);
        await disconnectPort();
        if (!port)
            await connect(connectedPort);
        else
            lockDeviceSelection(false);
    }));
    document.getElementById('vdaiProtocol').addEventListener('change', updateVisibility);
    document.getElementById('vdaiComputerConfig').addEventListener('change', updateVisibility);
    document.getElementById('vdaiBookingKind').addEventListener('change', updateBookingKind);
    document.getElementById('vdaiBookingSend').addEventListener('click', () => { void sendComputerBooking(); });
    document.getElementById('vdaiReplyYes').addEventListener('click', () => { void replyComputerBooking(true); });
    document.getElementById('vdaiReplyNo').addEventListener('click', () => { void replyComputerBooking(false); });
    document.getElementById('vdaiComputerStop').addEventListener('click', () => { void disconnectPort(); });
    document.getElementById('adpaltTimeBtn').addEventListener('click', syncTime);
    document.getElementById('ramsetDumpBtn').addEventListener('click', () => { void runRamset('dump'); });
    document.getElementById('ramsetReadBtn').addEventListener('click', () => { void runRamset('read'); });
    document.getElementById('ramsetWriteBtn').addEventListener('click', () => { void runRamset('write'); });
    document.getElementById('giradaBtn').addEventListener('click', () => { void runRamset('display'); });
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
    document.getElementById('connectBtn').addEventListener('click', () => { void connect(); });
    async function connect(existing) {
        if (document.querySelector('input[name="size"][data-untested]:checked'))
            return;
        const connectBtn = document.getElementById('connectBtn');
        lockDeviceSelection(true);
        enableCommands('');
        lockComputerSettings(true);
        connectBtn.disabled = true;
        try {
            if (!existing)
                log('Serieller Port anfordern...');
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
                if (replyController)
                    replyController.close();
                else
                    void disconnectPort();
            });
            enableCommands(mode);
            lockDeviceSelection(false);
            connectBtn.disabled = true;
            document.getElementById('disconnectBtn').disabled = false;
            setButtonState(connectBtn, 'success');
            log('Verbindung hergestellt.');
        }
        catch (error) {
            port = null;
            lockComputerSettings(false);
            connectBtn.disabled = false;
            log(`Fehler: ${error}`);
            setButtonState(connectBtn, 'failure');
            lockDeviceSelection(false);
        }
    }
    accountingBtn.addEventListener('click', () => { void startRead('adpalt'); });
    document.getElementById('einsatBtn').addEventListener('click', () => { void startRead('adp'); });
    document.getElementById('bergBtn').addEventListener('click', () => { void startRead('berg'); });
    document.getElementById('sendBtn').addEventListener('click', () => { void startRead('vdai'); });
    async function startRead(mode) {
        if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck() || mode !== selectedDevice())
            return;
        const signal = connectionAbort.signal;
        const accounting = mode === 'adpalt';
        if (accounting) {
            if (accountingBtn.disabled || !abCheck())
                return;
            if (!/^[\x20-\x7e]{6}$/.test(accountingCode.value)) {
                log('Der Kassiercode muss aus sechs ASCII-Zeichen bestehen.');
                accountingCode.focus();
                return;
            }
            if (!window.confirm('Kassenausdruck starten? Dabei können Abrechnungszähler zurückgesetzt werden.'))
                return;
        }
        enableCommands('');
        const sendBtn = document.getElementById('sendBtn');
        setButtonState(sendBtn, 'default');
        try {
            if (accounting) {
                log('Kassenausdruck wird angefordert...');
                const writable = port.writable;
                activeRead = withReply(readable => receiveAdpAccounting({ readable, writable }, accountingCode.value, signal), true).then(data => {
                    logReceivedData(data, 'Kassenausdruck');
                    downloadResult(data);
                });
                accountingCode.value = accountingCode.defaultValue;
            }
            else if (mode === 'adp') {
                activeRead = withReply(input => runEinsatProtocol(input, signal));
            }
            else if (mode === 'vdai') {
                activeRead = withReply(input => selectedVdaiComputerReadout()
                    ? readComputerOutput(input, signal)
                    : readPrintOutput(input, signal));
            }
            else {
                activeRead = withReply(input => readBergmannOutput(input, signal));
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
    }
}
async function readPrintOutput(input, signal) {
    if (!port)
        return;
    const chunks = [];
    let totalLength = 0;
    let complete = false;
    try {
        await receiveVdaiPrintout({ readable: input, writable: port.writable }, sendCommandField.value, chunk => {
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
async function readComputerOutput(input, signal) {
    if (!port)
        return;
    const chunks = [];
    let totalLength = 0;
    let complete = false;
    const configuration = document.getElementById('vdaiComputerConfig').value;
    document.getElementById('vdaiComputerStop').disabled = false;
    const traffic = document.getElementById('vdaiComputerTraffic');
    traffic.textContent = '';
    try {
        await receiveVdaiComputerReadout({ readable: input, writable: port.writable }, configuration, chunk => {
            traffic.textContent = (traffic.textContent + formatVdaiComputerReadout(chunk) + '\n').slice(-20000);
            traffic.scrollTop = traffic.scrollHeight;
        }, text => {
            log(text);
            document.getElementById('vdaiComputerStatus').textContent = text;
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
                document.getElementById('vdaiBookingSend').disabled = waiting;
            },
            onBooking: record => {
                document.getElementById('vdaiPendingBooking').textContent = record ?? 'Keine offene Anfrage.';
                document.getElementById('vdaiReplyControls').disabled = !record;
            }
        });
        complete = true;
    }
    finally {
        setComputerControls(false);
        if (complete)
            document.getElementById('vdaiComputerStatus').textContent = 'Messung beendet.';
        if (totalLength) {
            const fullData = assembleChunks(chunks, totalLength);
            log(`--- ${complete ? 'VDAI-Messrechner-Ausgabe' : 'Unvollständige VDAI-Messrechner-Ausgabe'} ---`);
            log(formatVdaiComputerReadout(fullData));
            log(`--- Ende ---`);
            log(`Insgesamt ${fullData.length} Bytes empfangen.`);
            downloadBlob(new Blob([fullData.buffer], { type: 'application/octet-stream' }), `messcomputer_${new Date().toISOString().substring(0, 10)}.bin`);
        }
    }
}
function selectedLegacyPrinter() {
    return !!document.querySelector('input[name="size"]:checked[value="bally"], input[name="size"]:checked[value="berg"]');
}
async function readBergmannOutput(input, signal) {
    if (!port?.readable)
        return;
    const reader = input.getReader();
    const cancelRead = () => { void reader.cancel().catch(() => { }); };
    signal.addEventListener('abort', cancelRead, { once: true });
    const chunks = [];
    let totalLength = 0;
    log('Warte auf Druckerausgabe...');
    try {
        await port.setSignals?.({ dataTerminalReady: false });
        signal.throwIfAborted();
        await port.setSignals?.({ dataTerminalReady: true });
        signal.throwIfAborted();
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
            await port.setSignals?.({ dataTerminalReady: false });
        }
    }
}
function downloadResult(data) {
    if (data.length < 8)
        return;
    downloadBlob(new Blob([data.buffer], { type: 'text/plain; charset=iso-8859-1' }), `vdai_${new Date().toISOString().substring(0, 10)}.txt`);
}
if (typeof window !== 'undefined') {
    enableCommands('');
    updateVdaiCode();
    updateVisibility();
    setupEventListeners();
}
