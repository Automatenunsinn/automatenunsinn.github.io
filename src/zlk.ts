import { DEFAULT_ZLK_END_DATE, encodeZlkDate } from './utils/zlkDate.js';
import { updateIdentificationPlate } from './utils/identificationPlate.js';
import { bytesToHex } from './utils/binary.js';
import { delay } from './utils/async.js';
import Stk500 from 'stk500';
import buffer from 'buffer';
import {
  AT90S1200_BOARD,
  ATMEGA48P_BOARD,
  BoardConfig,
  SerialPortWrapper,
  buildStkOptions,
  eraseChip,
  fetchHex,
  findBoardBySignature,
  readDeviceSignature,
  resetFusesToFactoryDefaults,
  uploadEeprom,
  uploadFirmware,
  verifyDeviceSignature,
  verifyEeprom,
  verifyFirmware
} from './stk500utils.js';
import { patchEEPROM } from './eeprom.js';
import { requireSupportedHost } from './abCheck.js';
import { loadBauartMap, bauartZlkMap } from './bauartMap.js';
import { lookupGameName, lookupMachineName } from './utils/bauartLookup.js';
import { clearValidationState, disableControls, setValidationState, downloadUint8Array } from './utils/ui.js';
import { loadFileFromUrl } from './utils/serial.js';

const { Buffer } = buffer;

/** V1 base firmware, shipped next to the other files in the hex folder. */
const V1_FIRMWARE_URL = './hex/firmware_v1.bin';

/** V1 firmwares are 1 KB, some dumps carry a small trailer. */
const FIRMWARE_MIN_SIZE = 1024;
const FIRMWARE_MAX_SIZE = 1088;
const EEPROM_SIZE = 0x100;

/** Default card date written into the V2 EEPROM (12/85). */
export const dateInfo = encodeZlkDate(DEFAULT_ZLK_END_DATE);

function selectedEndDate(): string {
  return (document.getElementById('dateInput') as HTMLInputElement | null)?.value ?? DEFAULT_ZLK_END_DATE;
}

function validateEndDate(): boolean {
  const input = document.getElementById('dateInput') as HTMLInputElement | null;
  if (input) clearValidationState(input);
  try {
    encodeZlkDate(selectedEndDate());
    return true;
  } catch (error) {
    if (input) setValidationState(input, false);
    const status = document.getElementById('statusText');
    if (status) status.textContent = (error as Error).message;
    return false;
  }
}

function readMachineBytes(): Uint8Array | undefined {
  const input = document.getElementById('machinebyte') as HTMLInputElement | null;
  const value = input?.value ?? '';
  clearValidationState(input);

  if (/^[0-9a-f]{4}$/i.test(value)) {
    return Uint8Array.from(Buffer.from(value, 'hex'));
  }

  setValidationState(input, false);
  const status = document.getElementById('statusText');
  if (status) status.textContent = 'Der Maschinen-Code muss aus zwei Hex-Bytes bestehen (z. B. 0287).';
  return undefined;
}

type CardType = 'v1' | 'v2';

const cardBoards: Record<CardType, BoardConfig> = {
  v1: AT90S1200_BOARD,
  v2: ATMEGA48P_BOARD
};

function currentCardType(): CardType {
  const select = <HTMLSelectElement>document.getElementById('cardTypeSelect');
  return select && select.value === 'v1' ? 'v1' : 'v2';
}

function setCardType(type: CardType): void {
  const select = <HTMLSelectElement>document.getElementById('cardTypeSelect');
  if (select) select.value = type;
  applyCardType();
}

function machineGeneration(option: HTMLOptionElement): string | undefined {
  return option.closest('optgroup')?.dataset.generation;
}

function applyGeneration(preferred?: HTMLOptionElement): void {
  const generation = document.querySelector<HTMLSelectElement>('#machinetype');
  const machines = document.querySelector<HTMLSelectElement>('#machineSelect');
  if (!generation || !machines) return;

  const isV1 = currentCardType() === 'v1';
  const previous = preferred ?? machines.selectedOptions[0];
  const requested = preferred ? machineGeneration(preferred) : generation.value;
  const list = !isV1 && requested === '3' ? '3' : '2';
  const firstGeneration = generation.querySelector<HTMLOptionElement>('option[value="1"]');
  if (firstGeneration) firstGeneration.hidden = !isV1;
  generation.value = isV1 ? '1' : list;
  generation.disabled = isV1;

  let first = -1;
  for (const group of machines.querySelectorAll('optgroup')) {
    group.hidden = group.disabled = group.dataset.generation !== list;
    if (!group.disabled) first = group.querySelector('option')?.index ?? -1;
  }
  machines.selectedIndex = previous && machineGeneration(previous) === list ? previous.index : first;
  updateMachineInfo();
}

export function updateMachineInfo(): void {
  const option = document.querySelector<HTMLSelectElement>('#machineSelect')?.selectedOptions[0];
  const machineByteInput = document.querySelector<HTMLInputElement>('#machinebyte');
  if (machineByteInput) machineByteInput.value = option?.dataset.code?.slice(2) ?? '';
}

export function autoSelectMachine(): void {
  const serialInput = <HTMLInputElement>document.getElementById('serialInput');
  const machineSelect = <HTMLSelectElement>document.getElementById('machineSelect');
  if (!serialInput) return;

  const serial = serialInput.value.trim();
  const gameName = lookupGameName(serial).toUpperCase();
  const machineName = lookupMachineName(serial).toUpperCase();
  updateIdentificationPlate(serialInput.value, 'serialInput', { uppercase: true });
  if (!machineSelect || (!gameName && !machineName)) return;

  const prefix = serial.slice(0, Number(serial[0]) > 4 ? 3 : 4);
  const id = bauartZlkMap[prefix];
  const isV1 = currentCardType() === 'v1';
  const options = Array.from(machineSelect.options).filter(option =>
    (!isV1 || machineGeneration(option) === '2') && (!id || option.dataset.code?.slice(2) === id)
  );
  const match = options.find(option => option.value.toUpperCase() === gameName)
    ?? options.find(option => option.value.toUpperCase() === machineName)
    ?? (id ? options[0] : undefined);
  if (match) applyGeneration(match);
}

export function applyCardType(): void {
  const cardType = currentCardType();
  const partNumber = document.getElementById('partNumber');
  const statusText = document.getElementById('statusText');

  if (partNumber) partNumber.textContent = cardType === 'v1' ? '3240/000201' : '3240/003001';
  if (statusText) statusText.textContent = '';

  applyGeneration();
  autoSelectMachine();
}

/** Patch machine code, registration number and date into a V1 firmware image. */
export function patchV1Firmware(buffer: Uint8Array, serial: string, machineBytes: Uint8Array, endDate = DEFAULT_ZLK_END_DATE): Uint8Array {
  // The machine code is the PTB number, e.g. "0287" for an ADP 1002.
  const caseId = bytesToHex(machineBytes).padStart(4, '0').slice(0, 4);
  const [first, second, third, fourth] = Array.from(caseId, digit => parseInt(digit, 16));

  const newBuffer = new Uint8Array(buffer);

  // Machine code (case ID) at offset 534.
  newBuffer[534] = 0x90 + second;
  newBuffer[535] = 0xE0 + first;
  newBuffer[536] = 0xA0 + fourth;
  newBuffer[537] = 0xE0 + third;

  // Registration number at offset 556.
  newBuffer[556] = 0x90 + (serial.charCodeAt(0) - 48 & 0x0F);
  newBuffer[557] = 0xE0;
  newBuffer[558] = 0xA0 + (serial.charCodeAt(2) - 48 & 0x0F);
  newBuffer[559] = 0xE0 + (serial.charCodeAt(1) - 48 & 0x0F);
  newBuffer[560] = 0xB0 + (serial.charCodeAt(4) - 48 & 0x0F);
  newBuffer[561] = 0xE0 + (serial.charCodeAt(3) - 48 & 0x0F);
  newBuffer[562] = 0xC0 + (serial.charCodeAt(6) - 48 & 0x0F);
  newBuffer[563] = 0xE0 + (serial.charCodeAt(5) - 48 & 0x0F);
  newBuffer[564] = 0xD0 + (serial.charCodeAt(8) - 48 & 0x0F);
  newBuffer[565] = 0xE0 + (serial.charCodeAt(7) - 48 & 0x0F);

  // DATE_0 / DATE_1 are packed BCD month/year in AVR LDI instructions.
  const [month, year] = encodeZlkDate(endDate);
  newBuffer[566] = 0xE0 | (month & 0x0F);
  newBuffer[567] = 0xE0 | (month >> 4);
  newBuffer[568] = 0xF0 | (year & 0x0F);
  newBuffer[569] = 0xE0 | (year >> 4);

  return newBuffer;
}

type V1FirmwareResult = { ok: true; firmware: Uint8Array } | { ok: false; message: string };

/** Load the V1 base firmware from the hex folder and patch it with the given data. */
async function loadV1Firmware(serial: string, machineBytes: Uint8Array): Promise<V1FirmwareResult> {
  const buffer = await loadFileFromUrl(V1_FIRMWARE_URL);
  if (!buffer) {
    return { ok: false, message: `Die Basis-Firmware ${V1_FIRMWARE_URL} konnte nicht geladen werden.` };
  }

  if (buffer.length < FIRMWARE_MIN_SIZE || buffer.length > FIRMWARE_MAX_SIZE) {
    return { ok: false, message: 'Die Basis-Firmware hat die falsche Größe. Das ist wahrscheinlich keine V1-Firmware.' };
  }
  if (buffer[0] !== 0x8C || buffer[1] !== 0xC0 ||
    buffer[buffer.length - 2] !== 0xA5 || buffer[buffer.length - 1] !== 0xCE) {
    return { ok: false, message: 'Ungültige Basis-Firmware. Die Datei muss mit 8C C0 beginnen und mit A5 CE enden.' };
  }

  return { ok: true, firmware: patchV1Firmware(buffer, serial, machineBytes, selectedEndDate()) };
}

function generatePatchData(serial: string, machineBytes: Uint8Array, endDate: string): { patch1: Uint8Array; patch2: Uint8Array } {
  const hexBytes = Uint8Array.from(Buffer.from('0' + serial, 'hex')); // 5 bytes

  return {
    patch1: new Uint8Array([...hexBytes, ...encodeZlkDate(endDate), ...machineBytes]),
    patch2: new TextEncoder().encode(serial)
  };
}

/** Build the 256 byte EEPROM image of a V2 card. */
export function buildV2Eeprom(serial: string, machineBytes: Uint8Array, endDate = DEFAULT_ZLK_END_DATE): Uint8Array {
  requireSupportedHost();
  const eeprom = new Uint8Array(EEPROM_SIZE).fill(0xFF);
  eeprom.fill(0x00, 0, 0x4E);

  const { patch1, patch2 } = generatePatchData(serial, machineBytes, endDate);
  let patched = patchEEPROM({ file: eeprom.buffer as ArrayBuffer, startOffset: 0x40, newData: patch1 });
  patched = patchEEPROM({ file: patched.buffer as ArrayBuffer, startOffset: 0x28, newData: patch2 });
  return patched;
}

function syncStk(stk: any, wrapper: SerialPortWrapper): Promise<void> {
  return new Promise<void>((res, rej) => stk.sync(wrapper, 3, 2000, (err: any) => err ? rej(err) : res()));
}

function setStkOptions(stk: any, wrapper: SerialPortWrapper, board: BoardConfig): Promise<void> {
  return new Promise<void>((res, rej) => stk.setOptions(wrapper, buildStkOptions(board), 2000, (err: any) => err ? rej(err) : res()));
}

function enterProgrammingMode(stk: any, wrapper: SerialPortWrapper): Promise<void> {
  return new Promise<void>((res, rej) => stk.enterProgrammingMode(wrapper, 2000, (err: any) => err ? rej(err) : res()));
}

function exitProgrammingMode(stk: any, wrapper: SerialPortWrapper): Promise<void> {
  return new Promise<void>((res, rej) => stk.exitProgrammingMode(wrapper, 2000, (err: any) => err ? rej(err) : res()));
}

function readStatusText(): HTMLDivElement {
  return <HTMLDivElement>document.getElementById('statusText');
}

function readProgressBar(): HTMLProgressElement {
  return <HTMLProgressElement>document.getElementById('progressBar');
}

/** Program a patched V1 firmware into the AT90S1200 of a V1 card. */
async function flashV1(wrapper: SerialPortWrapper, stk: any, firmware: Uint8Array): Promise<void> {
  const board = AT90S1200_BOARD;
  const statusText = readStatusText();
  const progressBar = readProgressBar();
  // A dump can carry a trailer, the AT90S1200 flash only holds 1 KB.
  const data = Buffer.from(firmware.slice(0, board.flashSize));

  if (statusText) statusText.textContent = 'Lösche Speicher...';
  await eraseChip(wrapper);
  if (progressBar) progressBar.value = 10;

  // The chip erase leaves programming mode.
  await exitProgrammingMode(stk, wrapper);
  await delay(100);
  await enterProgrammingMode(stk, wrapper);
  await verifyDeviceSignature(wrapper, board.signature);

  await uploadFirmware(wrapper, stk, data, board.pageSize, board.timeout, (status: string, pct: number) => {
    if (statusText) statusText.textContent = status;
    if (progressBar) progressBar.value = 10 + Math.floor((pct / 100) * 70);
  });

  if (statusText) statusText.textContent = 'Firmware verifizieren...';
  await verifyFirmware(wrapper, stk, data, board.pageSize, (status: string, pct: number) => {
    if (statusText) statusText.textContent = status;
    if (progressBar) progressBar.value = 80 + Math.floor((pct / 100) * 20);
  });

  await exitProgrammingMode(stk, wrapper);
}

/** Program firmware and EEPROM of a V2 card. */
async function flashV2(wrapper: SerialPortWrapper, stk: any, board: BoardConfig, serial: string, isV3: boolean, machineBytes: Uint8Array): Promise<void> {
  const statusText = readStatusText();
  const progressBar = readProgressBar();
  const eeprom = Buffer.from(buildV2Eeprom(serial, machineBytes, selectedEndDate()));

  // Load the firmware first: a failed download must not leave an erased card.
  if (statusText) statusText.textContent = 'Firmware laden...';
  const firmwareData = await fetchHex(`./hex/firmware_${isV3 ? 'v3' : 'v2'}.bin`);
  if (!firmwareData.length || firmwareData.length > board.flashSize) {
    throw new Error('Die Firmware hat die falsche Größe.');
  }

  if (statusText) statusText.textContent = 'Setze Fuses zurück...';
  await resetFusesToFactoryDefaults(wrapper);
  if (progressBar) progressBar.value = 8;

  // Fuse writes take effect after reset. Re-enter ISP before chip erase so the
  // factory HFUSE (EESAVE=1) makes erase clear the EEPROM as well.
  await exitProgrammingMode(stk, wrapper);
  await delay(100);
  await enterProgrammingMode(stk, wrapper);
  await verifyDeviceSignature(wrapper, board.signature);

  if (statusText) statusText.textContent = 'Lösche Speicher...';
  await eraseChip(wrapper);
  if (progressBar) progressBar.value = 10;

  // Leave/re-enter once more after erase before programming.
  await exitProgrammingMode(stk, wrapper);
  await delay(100);
  await enterProgrammingMode(stk, wrapper);
  await verifyDeviceSignature(wrapper, board.signature);

  if (statusText) statusText.textContent = 'Flashing firmware...';
  await uploadFirmware(wrapper, stk, firmwareData, board.pageSize, board.timeout, (status: string, pct: number) => {
    if (statusText) statusText.textContent = status;
    if (progressBar) progressBar.value = 10 + Math.floor((pct / 100) * 45);
  });

  if (statusText) statusText.textContent = 'Firmware verifizieren...';
  await verifyFirmware(wrapper, stk, firmwareData, board.pageSize, (status: string, pct: number) => {
    if (statusText) statusText.textContent = status;
    if (progressBar) progressBar.value = 55 + Math.floor((pct / 100) * 15);
  });

  if (statusText) statusText.textContent = 'Flashing EEPROM...';
  // The factory fuses set above make the chip erase clear the EEPROM too.
  await uploadEeprom(wrapper, stk, eeprom, (status: string, pct: number) => {
    if (statusText) statusText.textContent = status;
    if (progressBar) progressBar.value = pct;
  }, true);

  await verifyEeprom(wrapper, stk, eeprom, (status: string, pct: number) => {
    if (statusText) statusText.textContent = status;
    if (progressBar) progressBar.value = pct;
  });

  await exitProgrammingMode(stk, wrapper);
}

/** Generate the file for the selected card type and download it. */
export async function patchCode(): Promise<void> {
  const serialInput = <HTMLInputElement>document.getElementById('serialInput');
  const statusText = <HTMLDivElement>document.getElementById('statusText');

  if (statusText) statusText.textContent = '';
  clearValidationState(serialInput);

  const serial = serialInput ? serialInput.value.trim() : '';
  if (!/^\d{9}$/.test(serial)) {
    if (statusText) statusText.textContent = 'Die Zulassungsnummer muss genau 9 Ziffern lang sein.';
    setValidationState(serialInput, false);
    return;
  }

  if (!validateEndDate()) return;

  const cardType = currentCardType();
  const machineBytes = readMachineBytes();
  if (!machineBytes) return;

  if (cardType === 'v1') {
    if (statusText) statusText.textContent = 'Basis-Firmware laden...';
    const result = await loadV1Firmware(serial, machineBytes);
    if (!result.ok) {
      if (statusText) statusText.textContent = result.message;
      return;
    }
    downloadUint8Array(result.firmware, `zlk_v1_${serial}.bin`);
    if (statusText) statusText.textContent = `ZLK V1 Firmware für ${serial} erstellt.`;
    return;
  }

  try {
    downloadUint8Array(buildV2Eeprom(serial, machineBytes, selectedEndDate()), 'eeprom.bin');
  } catch (error) {
    if (statusText) statusText.textContent = (error as Error).message;
    return;
  }
  if (statusText) statusText.textContent = `ZLK V2 EEPROM für ${serial} erstellt.`;
}

let flashing = false;

/**
 * Read the signature of the connected MCU and flash the selected machine. If
 * the card is of the other type, nothing is written: the form switches to the
 * detected type so the user can check the machine before starting again.
 */
export async function flashCard(): Promise<void> {
  if (flashing) return;
  const serialInput = <HTMLInputElement>document.getElementById('serialInput');
  const machineSelect = <HTMLSelectElement>document.getElementById('machineSelect');
  const statusText = <HTMLDivElement>document.getElementById('statusText');
  const progressBar = <HTMLProgressElement>document.getElementById('progressBar');

  if (statusText) statusText.textContent = '';
  clearValidationState(serialInput);
  clearValidationState(machineSelect);

  const serial = serialInput ? serialInput.value.trim() : '';
  if (!/^\d{9}$/.test(serial)) {
    if (statusText) statusText.textContent = 'Die Zulassungsnummer muss genau 9 Ziffern lang sein.';
    setValidationState(serialInput, false);
    return;
  }

  if (!validateEndDate()) return;

  const selectedType = currentCardType();
  const machine = machineSelect?.selectedOptions[0];
  if (!machine?.dataset.code) {
    if (statusText) statusText.textContent = 'Bitte wählen Sie eine Maschine aus.';
    setValidationState(machineSelect, false);
    return;
  }

  const machineBytes = readMachineBytes();
  if (!machineBytes) return;

  let wrapper: SerialPortWrapper | null = null;
  let mismatch: CardType | undefined;
  flashing = true;
  const restoreControls = disableControls('main input, main select, main button');

  try {
    if (progressBar) {
      progressBar.style.display = 'block';
      progressBar.value = 0;
    }
    if (statusText) statusText.textContent = 'Verbinde...';

    const port = await (navigator as any).serial.requestPort();
    await port.open({ baudRate: cardBoards[selectedType].baudRate });
    wrapper = new SerialPortWrapper(port);
    wrapper.startReading();

    const stk = new Stk500();
    stk.log = () => {};

    await syncStk(stk, wrapper);
    // The programmer is set up for an ATmega48 first, the signature read from
    // the MCU decides afterwards which card is really connected.
    await setStkOptions(stk, wrapper, ATMEGA48P_BOARD);
    await enterProgrammingMode(stk, wrapper);

    const signature = await readDeviceSignature(wrapper);
    const board = findBoardBySignature(signature);
    if (!board) {
      throw new Error(`Unbekannter Mikrocontroller (Signatur ${signature.toString('hex').toUpperCase()}).`);
    }

    const cardType: CardType = board.signature.equals(AT90S1200_BOARD.signature) ? 'v1' : 'v2';
    if (progressBar) progressBar.value = 5;

    if (cardType !== selectedType) {
      // The machine was chosen for the other card type, so it must not be written.
      mismatch = cardType;
      await exitProgrammingMode(stk, wrapper);
      return;
    }

    if (!board.signature.equals(ATMEGA48P_BOARD.signature)) {
      // Configure the programmer for the detected device before touching it.
      await exitProgrammingMode(stk, wrapper);
      await delay(100);
      await setStkOptions(stk, wrapper, board);
      await enterProgrammingMode(stk, wrapper);
      await verifyDeviceSignature(wrapper, board.signature);
    }

    if (statusText) {
      statusText.textContent = `${board.name} erkannt: ZLK ${cardType === 'v1' ? 'V1' : 'V2'} wird geschrieben...`;
    }

    const isV3 = machineGeneration(machine) === '3';
    if (cardType === 'v1' && isV3) {
      throw new Error(`Den Automaten "${machine.value}" gibt es für eine ZLK V1 nicht.`);
    }

    if (cardType === 'v1') {
      if (statusText) statusText.textContent = 'Basis-Firmware laden...';
      const result = await loadV1Firmware(serial, machineBytes);
      if (!result.ok) throw new Error(result.message);
      await flashV1(wrapper, stk, result.firmware);
    } else {
      await flashV2(wrapper, stk, board, serial, isV3, machineBytes);
    }

    if (progressBar) progressBar.value = 100;
    if (statusText) statusText.textContent = `Erfolgreich geflasht! (${board.name})`;
  } catch (err: any) {
    if (statusText) statusText.textContent = 'Fehler: ' + err.message;
    if (progressBar) progressBar.style.display = 'none';
  } finally {
    try {
      if (wrapper) await wrapper.close();
    } finally {
      flashing = false;
      restoreControls();
    }
    if (mismatch) {
      // Only now, as this also decides which controls stay disabled.
      setCardType(mismatch);
      if (statusText) {
        statusText.textContent = `Es ist eine ZLK ${mismatch.toUpperCase()} angeschlossen. Es wurde nichts geschrieben. `
          + 'Der Kartentyp wurde umgestellt: Bitte den Automaten prüfen und erneut starten.';
      }
      if (progressBar) progressBar.style.display = 'none';
    }
    setTimeout(() => {
      const bar = readProgressBar();
      if (bar) bar.style.display = 'none';
    }, 2000);
  }
}

function handleUrlParams(): void {
  const urlParams = new URLSearchParams(window.location.search);
  const q = urlParams.get('q');
  if (!q) return;

  const serialInput = <HTMLInputElement>document.getElementById('serialInput');
  if (serialInput) serialInput.value = q;
}

declare global {
  interface Window {
    patchCode: () => Promise<void>;
    flashCard: () => Promise<void>;
    updateCardType: () => void;
  }
}

if (typeof window !== 'undefined') {
  window.patchCode = patchCode;
  window.flashCard = flashCard;
  window.updateCardType = applyCardType;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', async () => {
      await loadBauartMap();
      applyCardType();
      handleUrlParams();
      autoSelectMachine();

      const serialInput = <HTMLInputElement>document.getElementById('serialInput');
      if (serialInput) serialInput.addEventListener('input', autoSelectMachine);
      const atuInput = document.getElementById('atuZlInput') as HTMLInputElement | null;
      atuInput?.addEventListener('input', () => {
        if (serialInput) serialInput.value = atuInput.value;
        autoSelectMachine();
      });

      const machineByteInput = document.getElementById('machinebyte') as HTMLInputElement | null;
      machineByteInput?.addEventListener('input', () => {
        machineByteInput.value = machineByteInput.value.replace(/[^0-9a-f]/gi, '');
      });

      const machineSelect = <HTMLSelectElement>document.getElementById('machineSelect');
      if (machineSelect) machineSelect.addEventListener('change', updateMachineInfo);
      document.getElementById('machinetype')?.addEventListener('change', () => applyGeneration());
    });
  }
}
