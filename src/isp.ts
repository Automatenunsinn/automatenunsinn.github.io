import { delay } from './utils/async.js';
import Stk500 from 'stk500';
import {
    ATMEGA328P_BOARD,
    BoardConfig,
    SerialPortWrapper,
    fetchHex,
    nanoBootloaderResetDelay,
    syncNanoBootloader,
    uploadFirmware,
    validateImageSize,
    verifyDeviceSignature,
    verifyFirmware
} from './stk500utils.js';
import { setButtonState } from './utils/ui.js';

const BOARDS: Record<string, BoardConfig> = {
    nano: ATMEGA328P_BOARD,
    nanoOldBootloader: { ...ATMEGA328P_BOARD, baudRate: 57600 }
};

async function flash(button: HTMLButtonElement): Promise<void> {
    const hexUrl = button.getAttribute('hex-href');
    const boardKey = button.getAttribute('board');
    const verify = button.hasAttribute('verify');
    const progressSpan = button.querySelector('.upload-progress') as HTMLElement;

    if (!hexUrl || !boardKey || !BOARDS[boardKey]) {
        console.error('Missing configuration for button', button);
        return;
    }

    const config = BOARDS[boardKey];
    const alternateButton = boardKey === 'nano' ? 'Nano (alt)' : 'Nano';
    
    // Disable all flash buttons during flashing
    const allButtons = document.querySelectorAll('button[arduino-uploader]') as NodeListOf<HTMLButtonElement>;
    allButtons.forEach(btn => btn.disabled = true);
    setButtonState(button, 'default');
    const feedback = document.getElementById(button.getAttribute('aria-describedby')!)!;
    feedback.textContent = '';
    feedback.classList.remove('d-block');
    const pairedButtons = button.parentElement!.querySelectorAll('button[arduino-uploader]');
    pairedButtons.forEach(btn => {
        btn.classList.remove('is-invalid');
        btn.removeAttribute('aria-invalid');
    });

    let port: any = null;
    let wrapper: SerialPortWrapper | null = null;

    try {
        if (progressSpan) progressSpan.textContent = ' (Warte auf Port...)';
        port = await (navigator as any).serial.requestPort();
        
        if (progressSpan) progressSpan.textContent = ' (Lade HEX...)';
        const hexData = await fetchHex(hexUrl);
        validateImageSize(config, 'Flash', hexData);

        if (progressSpan) progressSpan.textContent = ' (Öffne Port...)';
        await port.open({ baudRate: config.baudRate });
        
        wrapper = new SerialPortWrapper(port);
        wrapper.startReading();

        if (progressSpan) progressSpan.textContent = ' (Reset...)';
        // Explicitly trigger reset via DTR/RTS
        await port.setSignals({ dataTerminalReady: false, requestToSend: false });
        await delay(250);
        await port.setSignals({ dataTerminalReady: true, requestToSend: true });
        await delay(nanoBootloaderResetDelay(config.baudRate));

        const stk = new Stk500();
        const showProgress = (percent: number) => {
            if (progressSpan) progressSpan.textContent = ` (${Math.round(percent)}%)`;
        };

        const run = (method: string, ...args: any[]) => {
            return new Promise<void>((resolve, reject) => {
                (stk as any)[method](wrapper, ...args, (err: any) => {
                    if (err) return reject(err);
                    resolve();
                });
            });
        };

        // Probe frequently during the short bootloader window after reset.
        if (progressSpan) progressSpan.textContent = ' (Warte auf Bootloader...)';
        try {
            await syncNanoBootloader(stk, wrapper);
        } catch (error) {
            throw new Error(`Keine Antwort vom Nano-Bootloader bei ${config.baudRate} Baud. Prüfen Sie den ausgewählten Port und versuchen Sie „${alternateButton}“. ${(error as Error).message}`);
        }
        showProgress(0);
        await verifyDeviceSignature(wrapper, config.signature);
        await run('setOptions', {}, config.timeout);
        await run('enterProgrammingMode', config.timeout);
        await uploadFirmware(wrapper, stk, hexData, config.pageSize, config.timeout, (_status, pct) =>
            showProgress(verify ? pct / 2 : pct));
        if (verify) {
            showProgress(50);
            await verifyFirmware(wrapper, stk, hexData, config.pageSize, (_status, pct) =>
                showProgress(50 + pct / 2));
        }
        await run('exitProgrammingMode', config.timeout);

        if (progressSpan) {
            progressSpan.textContent = ' (Fertig!)';
            setButtonState(button, 'success');
        }
    } catch (err: any) {
        console.error('Flash error:', err);
        if (progressSpan) {
            progressSpan.textContent = ' (Fehler!)';
            setButtonState(button, 'failure');
        }
        feedback.textContent = 'Fehler beim Flashen: ' + err.message;
        feedback.classList.add('d-block');
        button.classList.add('is-invalid');
        button.setAttribute('aria-invalid', 'true');
    } finally {
        if (wrapper) {
            await wrapper.close();
        }
        allButtons.forEach(btn => btn.disabled = false);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('button[arduino-uploader]');
    buttons.forEach(button => {
        button.addEventListener('click', () => flash(button as HTMLButtonElement));
    });
});
