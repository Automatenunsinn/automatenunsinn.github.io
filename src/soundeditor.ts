import { clamp, decode, encode, okiBlocks, type Format } from './soundeditor/codecs.js';
import { readOki, readYmz, rebuild, type Sample } from './soundeditor/rom.js';
import { downloadUint8Array } from './utils/ui.js';

function element<K extends keyof HTMLElementTagNameMap>(id: string, tag: K): HTMLElementTagNameMap[K] {
    const node = document.querySelector<HTMLElementTagNameMap[K]>(`${tag}#${id}`);
    if (!node) throw new Error(`Fehlendes Element: ${id}`);
    return node;
}

const chip = element('chip', 'select');
const romFile = element('romFile', 'input');
const romFilename = element('romFilename', 'span');
const drop = element('romDrop', 'div');
const build = element('build', 'button');
const status = element('status', 'p');
const editor = element('editor', 'div');
const okiSettings = element('okiSettings', 'div');
const ymzSettings = element('ymzSettings', 'div');
const okiRate = element('okiRate', 'select');
const clock = element('clock', 'input');
const startInput = element('rangeStart', 'input');
const endInput = element('rangeEnd', 'input');
const encoding = element('encoding', 'select');
const manualRate = element('manualRate', 'input');
const rangeError = element('rangeError', 'p');
const list = element('samples', 'select');
const detail = element('detail', 'section');
const emptySamples = element('emptySamples', 'p');
const sampleName = element('sampleName', 'h2');
const sampleInfo = element('sampleInfo', 'p');
const replaceHelp = element('replaceHelp', 'p');
const replaceStatus = element('replaceStatus', 'p');
const player = element('player', 'audio');
const wave = element('wave', 'canvas');
const audioFile = element('audioFile', 'input');
const restore = element('restore', 'button');
const remove = element('remove', 'button');

const formatNames: Record<Format, string> = {
    oki: 'OKI ADPCM', adpcm: 'YMZ ADPCM', pcm8: '8-Bit PCM', pcm16: '16-Bit PCM (LE)'
};
const number = new Intl.NumberFormat('de-DE');
const duration = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const hex = (value: number) => `0x${value.toString(16).toUpperCase()}`;

interface Session {
    samples: Sample[];
    boundary: number;
    selected?: Sample;
    nextRange: number;
}

let rom: Uint8Array | undefined;
let filename = '';
let sessions: { oki: Session; ymz: Session } | undefined;
let autoChip: 'oki' | 'ymz' = 'ymz';
let audioUrl: string | undefined;
let preview: Float32Array | undefined;
let loadRequest = 0;
const pending = new Map<Sample, symbol>();

function activeChip(): 'oki' | 'ymz' {
    if (chip.value === 'auto') return autoChip;
    return chip.value === 'oki' ? 'oki' : 'ymz';
}

function currentSession(): Session | undefined {
    return sessions?.[activeChip()];
}

function playableSamples(session: Session | undefined): Sample[] {
    return session?.samples.filter(sample => sample.format !== 'oki' || sample.end - sample.start > 1) ?? [];
}

function rateFor(sample: Sample): number {
    if (sample.format === 'oki') return Number(okiRate.value);
    if (sample.pitch === undefined) return sample.rate ?? 22050;
    const mhz = clock.value && clock.validity.valid ? clock.valueAsNumber : Number(clock.defaultValue);
    return Math.max(1, Math.round(mhz * 1e6 * (sample.pitch + 1) / (384 * 256)));
}

function makeWav(samples: Float32Array, rate: number): Blob {
    const length = samples.length * 2;
    const buffer = new ArrayBuffer(44 + length);
    const view = new DataView(buffer);
    const writeTag = (offset: number, tag: string) => {
        for (let i = 0; i < tag.length; i++) view.setUint8(offset + i, tag.charCodeAt(i));
    };
    writeTag(0, 'RIFF');
    view.setUint32(4, 36 + length, true);
    writeTag(8, 'WAVE');
    writeTag(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeTag(36, 'data');
    view.setUint32(40, length, true);
    samples.forEach((value, i) => view.setInt16(44 + i * 2, clamp(Math.round(value * 32768), -32768, 32767), true));
    return new Blob([buffer], { type: 'audio/wav' });
}

function drawWave(): void {
    if (!preview?.length) return;
    const width = Math.round(wave.clientWidth * window.devicePixelRatio);
    const height = Math.round(wave.clientHeight * window.devicePixelRatio);
    if (!width || !height) return;
    wave.width = width;
    wave.height = height;
    const ctx = wave.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = getComputedStyle(wave).getPropertyValue('--bs-primary');
    ctx.beginPath();
    const mid = height / 2;
    for (let x = 0; x < width; x++) {
        const first = Math.floor(x * preview.length / width);
        const end = Math.max(first + 1, Math.floor((x + 1) * preview.length / width));
        let min = preview[first];
        let max = min;
        for (let i = first + 1; i < end; i++) {
            min = Math.min(min, preview[i]);
            max = Math.max(max, preview[i]);
        }
        ctx.moveTo(x + 0.5, mid - max * mid * 0.92);
        ctx.lineTo(x + 0.5, Math.max(mid - min * mid * 0.92, mid - max * mid * 0.92 + 1));
    }
    ctx.stroke();
}

function renderPreview(message = ''): void {
    if (audioUrl) {
        player.removeAttribute('src');
        player.load();
        URL.revokeObjectURL(audioUrl);
        audioUrl = undefined;
    }
    preview = undefined;
    audioFile.value = '';
    replaceStatus.textContent = message;
    const sample = currentSession()?.selected;
    detail.hidden = !sample;
    emptySamples.hidden = Boolean(sample);
    emptySamples.textContent = activeChip() === 'oki'
        ? 'Keine OKI-M6376-Phrasen gefunden.'
        : 'Keine Samples ausgewählt. Lege bei Bedarf einen Bereich manuell an.';
    if (!rom || !sample) return;

    const rate = rateFor(sample);
    preview = decode(sample.replacement ?? rom.subarray(sample.start, sample.end), sample.format);
    audioUrl = URL.createObjectURL(makeWav(preview, rate));
    player.src = audioUrl;
    sampleName.textContent = sample.name;
    const loop = sample.loop ? ` · Schleife ${hex(sample.loop.start)}–${hex(sample.loop.end)}` : '';
    sampleInfo.textContent = `${hex(sample.start)}–${hex(sample.end)} · ${formatNames[sample.format]} · ${number.format(rate)} Hz · ${number.format(preview.length)} Samples${loop}`;
    replaceHelp.textContent = sample.format === 'oki'
        ? 'Ersatz wird als OKI ADPCM gespeichert. Beim Export werden die Phrasen neu angeordnet.'
        : `Ersatz wird am ursprünglichen Offset gespeichert. Verfügbar sind ${number.format(sample.end - sample.start)} Byte.`;
    restore.disabled = !sample.replacement && !pending.has(sample);
    remove.hidden = sample.rate === undefined;
    drawWave();
}

function sampleLabel(sample: Sample): string {
    const bytes = sample.replacement ?? rom!.subarray(sample.start, sample.end);
    const frames = sample.format === 'oki' ? okiBlocks(bytes).samples
        : sample.format === 'adpcm' ? bytes.length * 2
        : sample.format === 'pcm16' ? bytes.length / 2 : bytes.length;
    const seconds = frames / rateFor(sample);
    const length = seconds < 1 ? `${duration.format(seconds * 1000)} ms` : `${duration.format(seconds)} s`;
    return `${sample.name} · ${length} · ${formatNames[sample.format]}`;
}

function renderSamples(): void {
    const session = currentSession();
    const samples = playableSamples(session);
    list.replaceChildren(...samples.map((sample, index) => new Option(sampleLabel(sample), String(index))));
    list.selectedIndex = session?.selected ? samples.indexOf(session.selected) : -1;
    list.disabled = !samples.length;
    renderPreview();
}

function updateExport(): void {
    build.disabled = !rom || pending.size > 0;
}

function selectChip(): void {
    if (!rom) return;
    const oki = activeChip() === 'oki';
    const session = currentSession()!;
    okiSettings.hidden = !oki;
    ymzSettings.hidden = oki;
    editor.hidden = false;
    updateExport();
    rangeError.textContent = '';
    const sampleCount = playableSamples(session).length;
    status.textContent = `${filename} · ${number.format(rom.length)} Byte · ${oki ? 'OKI M6376' : 'YMZ280B'} · ${number.format(sampleCount)} Samples`;
    startInput.value = hex(session.samples.at(-1)?.end ?? session.boundary);
    endInput.value = hex(rom.length);
    renderSamples();
}

async function load(file: File): Promise<void> {
    const request = ++loadRequest;
    pending.clear();
    sessions = undefined;
    rom = undefined;
    filename = '';
    romFilename.textContent = 'Keine ROM geladen';
    romFilename.removeAttribute('title');
    editor.hidden = true;
    status.textContent = 'ROM wird geladen …';
    updateExport();
    renderSamples();
    let data: Uint8Array;
    try {
        data = new Uint8Array(await file.arrayBuffer());
    } catch {
        if (request === loadRequest) status.textContent = 'Die ROM-Datei konnte nicht gelesen werden.';
        return;
    }
    if (request !== loadRequest) return;
    if (!data.length) {
        status.textContent = 'Die ROM-Datei ist leer.';
        return;
    }

    const ymz = readYmz(data);
    const oki = readOki(data);
    const firstOki = oki.find(sample => sample.end - sample.start > 1);
    // M6376 command records in the supported dumps have a zero fourth byte.
    const looksLikeOki = firstOki && oki.every(sample => data[sample.command! * 4 + 3] === 0);
    autoChip = !ymz && looksLikeOki ? 'oki' : 'ymz';
    sessions = {
        oki: { samples: oki, boundary: 512, selected: firstOki, nextRange: 1 },
        ymz: { samples: ymz?.samples ?? [], boundary: ymz?.boundary ?? 0, selected: ymz?.samples[0], nextRange: 1 }
    };
    rom = data;
    filename = file.name || 'soundrom.bin';
    romFilename.textContent = filename;
    romFilename.title = filename;
    selectChip();
}

async function replaceAudio(file: File, sample: Sample): Promise<void> {
    const request = Symbol();
    pending.set(sample, request);
    updateExport();
    restore.disabled = false;
    replaceStatus.textContent = 'Audiodatei wird verarbeitet …';
    const rate = rateFor(sample);
    let ctx: AudioContext | undefined;
    try {
        ctx = new AudioContext();
        const audio = await ctx.decodeAudioData(await file.arrayBuffer());
        if (pending.get(sample) !== request || rateFor(sample) !== rate) return;
        const length = Math.max(1, Math.floor(audio.length * rate / audio.sampleRate));
        const capacity = sample.end - sample.start;
        const limit = sample.format === 'adpcm' ? capacity * 2
            : sample.format === 'pcm16' ? capacity / 2 : capacity;
        if (sample.format !== 'oki' && length > limit) {
            throw new Error('Das Ersatzsample ist zu lang für diesen Bereich.');
        }
        if (sample.format === 'oki' && Math.ceil(length / 2) > (rom?.length ?? 0)) {
            throw new Error('Das Ersatzsample überschreitet die ROM-Kapazität.');
        }
        const pcm = new Float32Array(sample.format === 'oki' ? length : limit);
        for (let ch = 0; ch < audio.numberOfChannels; ch++) {
            const channel = audio.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                const index = Math.min(audio.length - 1, Math.floor(i * audio.sampleRate / rate));
                pcm[i] += channel[index] / audio.numberOfChannels;
            }
        }
        sample.replacement = encode(pcm, sample.format);
        const session = currentSession();
        const option = list.options[playableSamples(session).indexOf(sample)];
        if (option) option.text = sampleLabel(sample);
        if (session?.selected === sample) {
            renderPreview(`Ersatz bereit · ${number.format(sample.replacement.length)} Byte`);
        }
    } catch (error) {
        if (pending.get(sample) === request && currentSession()?.selected === sample) {
            replaceStatus.textContent = error instanceof Error && !(error instanceof DOMException)
                ? error.message : 'Audiodatei konnte nicht gelesen werden.';
        }
    } finally {
        if (pending.get(sample) === request) {
            pending.delete(sample);
            updateExport();
            if (currentSession()?.selected === sample) restore.disabled = !sample.replacement;
        }
        await ctx?.close().catch(() => undefined);
    }
}

function parseAddress(input: HTMLInputElement): number {
    const value = input.value.trim();
    return /^(?:0x[0-9a-f]+|[0-9]+)$/i.test(value) ? Number(value) : NaN;
}

element('rangeForm', 'form').onsubmit = event => {
    event.preventDefault();
    const session = currentSession();
    if (!rom || !session || activeChip() !== 'ymz') return;
    const start = parseAddress(startInput);
    const end = parseAddress(endInput);
    const format = encoding.value === 'pcm16' ? 'pcm16' : encoding.value === 'pcm8' ? 'pcm8' : 'adpcm';
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < session.boundary || end <= start || end > rom.length) {
        rangeError.textContent = 'Der Bereich muss innerhalb der ROM und hinter der Sampletabelle liegen.';
        return;
    }
    if (session.samples.some(sample => start < sample.end && end > sample.start)) {
        rangeError.textContent = 'Samplebereiche dürfen sich nicht überschneiden.';
        return;
    }
    if (format === 'pcm16' && (end - start) % 2) {
        rangeError.textContent = '16-Bit-PCM benötigt eine gerade Anzahl Bytes.';
        return;
    }
    const sample: Sample = { name: `Bereich ${session.nextRange++}`, start, end, rate: manualRate.valueAsNumber, format };
    session.samples.push(sample);
    session.selected = sample;
    selectChip();
};

element('openRom', 'button').onclick = () => romFile.click();
romFile.onchange = () => {
    const file = romFile.files?.[0];
    if (file) void load(file);
    romFile.value = '';
};
drop.ondragover = event => {
    event.preventDefault();
    drop.classList.add('border-primary');
};
drop.ondragleave = event => {
    if (!(event.relatedTarget instanceof Node) || !drop.contains(event.relatedTarget)) drop.classList.remove('border-primary');
};
drop.ondrop = event => {
    event.preventDefault();
    drop.classList.remove('border-primary');
    const file = event.dataTransfer?.files[0];
    if (file) void load(file);
};
chip.onchange = selectChip;
okiRate.onchange = clock.onchange = renderSamples;
list.onchange = () => {
    const session = currentSession();
    if (!session) return;
    session.selected = playableSamples(session)[list.selectedIndex];
    renderPreview();
};
audioFile.onchange = () => {
    const file = audioFile.files?.[0];
    const sample = currentSession()?.selected;
    if (file && sample) void replaceAudio(file, sample);
    audioFile.value = '';
};
restore.onclick = () => {
    const sample = currentSession()?.selected;
    if (!sample) return;
    pending.delete(sample);
    updateExport();
    delete sample.replacement;
    renderSamples();
};
remove.onclick = () => {
    const session = currentSession();
    const sample = session?.selected;
    if (!session || !sample || sample.rate === undefined) return;
    pending.delete(sample);
    updateExport();
    const index = session.samples.indexOf(sample);
    session.samples.splice(index, 1);
    session.selected = session.samples[Math.min(index, session.samples.length - 1)];
    selectChip();
};
build.onclick = () => {
    const session = currentSession();
    if (!rom || !session || pending.size) return;
    try {
        const output = rebuild(rom, session.samples, activeChip() === 'oki');
        downloadUint8Array(output, filename.replace(/(\.[^.]+)?$/, '-neu$1'));
        status.textContent = `${number.format(output.length)} Byte exportiert.`;
    } catch (error) {
        status.textContent = error instanceof Error ? error.message : 'ROM konnte nicht exportiert werden.';
    }
};

new ResizeObserver(drawWave).observe(wave);
