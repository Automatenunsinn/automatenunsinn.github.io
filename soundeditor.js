"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };

  // scripts/browser-buffer.mjs
  var init_browser_buffer = __esm({
    "scripts/browser-buffer.mjs"() {
      "use strict";
    }
  });

  // src/soundeditor.ts
  init_browser_buffer();

  // src/soundeditor/codecs.ts
  init_browser_buffer();
  var okiSteps = [
    16,
    17,
    19,
    21,
    23,
    25,
    28,
    31,
    34,
    37,
    41,
    45,
    50,
    55,
    60,
    66,
    73,
    80,
    88,
    97,
    107,
    118,
    130,
    143,
    157,
    173,
    190,
    209,
    230,
    253,
    279,
    307,
    337,
    371,
    408,
    449,
    494,
    544,
    598,
    658,
    724,
    796,
    876,
    963,
    1060,
    1166,
    1282,
    1411,
    1552
  ];
  var okiShifts = [-1, -1, -1, -1, 2, 4, 6, 8];
  var ymzScales = [230, 230, 230, 230, 307, 409, 512, 614];
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function pcmInteger(value, scale) {
    return clamp(Math.round(value * scale), -scale, scale - 1);
  }
  function okiDelta(code, step) {
    return (step >> 3) + (code & 1 ? step >> 2 : 0) + (code & 2 ? step >> 1 : 0) + (code & 4 ? step : 0);
  }
  function ymzSignal(signal, step, code) {
    const diff = (code & 8 ? -1 : 1) * ((code & 7) * 2 + 1);
    return clamp(signal + Math.trunc(step * diff / 8), -32768, 32767);
  }
  function okiBlocks(data, start = 0) {
    let end = start;
    let samples = 0;
    while (end < data.length) {
      const count = data[end++] & 127;
      if (!count) break;
      samples += Math.min(count, data.length - end) * 2;
      end += count;
    }
    return { end: Math.min(end, data.length), samples };
  }
  function decodeOki(data) {
    const samples = new Float32Array(data.length * 2);
    let signal = -2;
    let index = 0;
    let written = 0;
    for (let offset = 0; offset < data.length; ) {
      const count = data[offset++] & 127;
      if (!count) break;
      const end = Math.min(offset + count, data.length);
      for (; offset < end; offset++) {
        for (const shift of [4, 0]) {
          const code = data[offset] >> shift & 15;
          const diff = okiDelta(code, okiSteps[index]);
          signal = clamp(signal + (code & 8 ? -diff : diff), -2048, 2047);
          index = clamp(index + okiShifts[code & 7], 0, 48);
          samples[written++] = signal / 2048;
        }
      }
    }
    return samples.subarray(0, written);
  }
  function decode(data, format) {
    if (format === "oki") return decodeOki(data);
    if (format === "pcm8") return Float32Array.from(new Int8Array(data.buffer, data.byteOffset, data.length), (n) => n / 128);
    if (format === "pcm16") {
      const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
      const samples2 = new Float32Array(Math.floor(data.length / 2));
      for (let i = 0; i < samples2.length; i++) samples2[i] = view.getInt16(i * 2, true) / 32768;
      return samples2;
    }
    const samples = new Float32Array(data.length * 2);
    let signal = 0;
    let step = 127;
    for (let i = 0; i < samples.length; i++) {
      const code = data[i >> 1] >> (i & 1 ? 0 : 4) & 15;
      signal = ymzSignal(signal, step, code);
      step = clamp(step * ymzScales[code & 7] >> 8, 127, 24576);
      samples[i] = signal / 32768;
    }
    return samples;
  }
  function encodeOki(samples) {
    const bytes = Math.ceil(samples.length / 2);
    const data = new Uint8Array(bytes + Math.ceil(bytes / 127) + 1);
    let signal = -2;
    let index = 0;
    let offset = 0;
    for (let i = 0; i < bytes; i++) {
      if (i % 127 === 0) data[offset++] = Math.min(127, bytes - i);
      for (const half of [0, 1]) {
        const delta = pcmInteger(samples[i * 2 + half] ?? 0, 2048) - signal;
        const step = okiSteps[index];
        let magnitude = Math.abs(delta);
        let code = delta < 0 ? 8 : 0;
        for (let bit = 4, threshold = step; bit; bit >>= 1, threshold >>= 1) {
          if (magnitude >= threshold) {
            code |= bit;
            magnitude -= threshold;
          }
        }
        const diff = okiDelta(code, step);
        signal = clamp(signal + (code & 8 ? -diff : diff), -2048, 2047);
        index = clamp(index + okiShifts[code & 7], 0, 48);
        data[offset] |= code << (half ? 0 : 4);
      }
      offset++;
    }
    return data;
  }
  function encode(samples, format) {
    if (format === "oki") return encodeOki(samples);
    if (format === "pcm8") return Uint8Array.from(samples, (n) => pcmInteger(n, 128));
    if (format === "pcm16") {
      const data2 = new Uint8Array(samples.length * 2);
      const view = new DataView(data2.buffer);
      samples.forEach((value, i) => view.setInt16(i * 2, pcmInteger(value, 32768), true));
      return data2;
    }
    const data = new Uint8Array(Math.ceil(samples.length / 2));
    let signal = 0;
    let step = 127;
    for (let i = 0; i < data.length * 2; i++) {
      const target = pcmInteger(samples[i] ?? 0, 32768);
      let bestCode = 0;
      let bestSignal = signal;
      let bestError = Infinity;
      for (let code = 0; code < 16; code++) {
        const candidate = ymzSignal(signal, step, code);
        const error = Math.abs(target - candidate);
        if (error < bestError) {
          bestCode = code;
          bestSignal = candidate;
          bestError = error;
        }
      }
      signal = bestSignal;
      step = clamp(step * ymzScales[bestCode & 7] >> 8, 127, 24576);
      data[i >> 1] |= bestCode << (i & 1 ? 0 : 4);
    }
    return data;
  }

  // src/soundeditor/rom.ts
  init_browser_buffer();
  var okiTableSize = 128 * 4;
  var okiAddressMask = 2097151;
  function readOki(data) {
    const samples = [];
    if (data.length <= okiTableSize) return samples;
    for (let command = 0; command < 128; command++) {
      const offset = command * 4;
      const start = (data[offset] << 16 | data[offset + 1] << 8 | data[offset + 2]) & okiAddressMask;
      if (start < okiTableSize || start >= data.length) continue;
      const { end } = okiBlocks(data, start);
      samples.push({ name: `Befehl ${command}`, command, start, end, format: "oki" });
    }
    return samples;
  }
  function readYmz(data) {
    const recordSize = 24;
    if (data.length < recordSize) return;
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const boundary = view.getUint32(8, true);
    if (!boundary || boundary % recordSize || boundary > 256 * recordSize || boundary >= data.length) return;
    const formats = [void 0, "adpcm", "pcm8", "pcm16"];
    const samples = [];
    let previousEnd = boundary;
    for (let offset = 0; offset < boundary; offset += recordSize) {
      const flags = data[offset + 5];
      const format = formats[flags >> 5 & 3];
      const start = view.getUint32(offset + 8, true);
      const end = view.getUint32(offset + 20, true);
      if (!format || start < previousEnd || end < start || start >= data.length || end > data.length || format === "pcm16" && (end - start) % 2) return;
      if (start === end) continue;
      const sample = {
        name: `Sample ${offset / recordSize}`,
        start,
        end,
        format,
        pitch: data[offset + 4] | (format === "adpcm" ? 0 : (flags & 1) << 8)
      };
      if (flags & 16) {
        sample.loop = { start: view.getUint32(offset + 12, true), end: view.getUint32(offset + 16, true) };
      }
      samples.push(sample);
      previousEnd = end;
    }
    return { boundary, samples };
  }
  function rebuild(data, samples, oki) {
    const output = data.slice();
    if (!oki || !samples.some((sample) => sample.replacement)) {
      for (const sample of samples) {
        if (sample.replacement) output.set(sample.replacement, sample.start);
      }
      return output;
    }
    let cursor = okiTableSize;
    let previousEnd = 0;
    let shift = 0;
    const sorted = [...samples].sort((a, b) => a.start - b.start);
    const limit = Math.min(data.length, okiAddressMask + 1);
    function append(bytes) {
      if (cursor + bytes.length > limit) {
        throw new Error("Die Samples \xFCberschreiten die ROM-Kapazit\xE4t. K\xFCrze einen Ersatz und versuche es erneut.");
      }
      output.set(bytes, cursor);
      cursor += bytes.length;
    }
    function writePointer(sample, address) {
      const offset = sample.command * 4;
      output[offset] = data[offset] & 224 | address >> 16;
      output[offset + 1] = address >> 8;
      output[offset + 2] = address;
    }
    for (const sample of sorted) {
      if (sample.replacement) continue;
      if (sample.start >= previousEnd) shift = cursor - sample.start;
      append(data.subarray(Math.max(sample.start, previousEnd), sample.end));
      previousEnd = Math.max(previousEnd, sample.end);
      writePointer(sample, sample.start + shift);
    }
    for (const sample of sorted) {
      if (!sample.replacement) continue;
      writePointer(sample, cursor);
      append(sample.replacement);
    }
    return output;
  }

  // src/utils/ui.ts
  init_browser_buffer();
  function downloadBlob(data, filename2) {
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename2;
    a.click();
    URL.revokeObjectURL(url);
  }
  function downloadUint8Array(data, filename2, type = "application/octet-stream") {
    downloadBlob(new Blob([new Uint8Array(data)], { type }), filename2);
  }

  // src/soundeditor.ts
  function element(id, tag) {
    const node = document.querySelector(`${tag}#${id}`);
    if (!node) throw new Error(`Fehlendes Element: ${id}`);
    return node;
  }
  var chip = element("chip", "select");
  var romFile = element("romFile", "input");
  var romFilename = element("romFilename", "span");
  var drop = element("romDrop", "div");
  var build = element("build", "button");
  var status = element("status", "p");
  var editor = element("editor", "div");
  var okiSettings = element("okiSettings", "div");
  var ymzSettings = element("ymzSettings", "div");
  var okiRate = element("okiRate", "select");
  var clock = element("clock", "input");
  var startInput = element("rangeStart", "input");
  var endInput = element("rangeEnd", "input");
  var encoding = element("encoding", "select");
  var manualRate = element("manualRate", "input");
  var rangeError = element("rangeError", "p");
  var list = element("samples", "select");
  var detail = element("detail", "section");
  var emptySamples = element("emptySamples", "p");
  var sampleName = element("sampleName", "h2");
  var sampleInfo = element("sampleInfo", "p");
  var replaceHelp = element("replaceHelp", "p");
  var replaceStatus = element("replaceStatus", "p");
  var player = element("player", "audio");
  var wave = element("wave", "canvas");
  var audioFile = element("audioFile", "input");
  var restore = element("restore", "button");
  var remove = element("remove", "button");
  var formatNames = {
    oki: "OKI ADPCM",
    adpcm: "YMZ ADPCM",
    pcm8: "8-Bit PCM",
    pcm16: "16-Bit PCM (LE)"
  };
  var number = new Intl.NumberFormat("de-DE");
  var duration = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
  var hex = (value) => `0x${value.toString(16).toUpperCase()}`;
  var rom;
  var filename = "";
  var sessions;
  var autoChip = "ymz";
  var audioUrl;
  var preview;
  var loadRequest = 0;
  var pending = /* @__PURE__ */ new Map();
  function activeChip() {
    if (chip.value === "auto") return autoChip;
    return chip.value === "oki" ? "oki" : "ymz";
  }
  function currentSession() {
    return sessions?.[activeChip()];
  }
  function playableSamples(session) {
    return session?.samples.filter((sample) => sample.format !== "oki" || sample.end - sample.start > 1) ?? [];
  }
  function rateFor(sample) {
    if (sample.format === "oki") return Number(okiRate.value);
    if (sample.pitch === void 0) return sample.rate ?? 22050;
    const mhz = clock.value && clock.validity.valid ? clock.valueAsNumber : Number(clock.defaultValue);
    return Math.max(1, Math.round(mhz * 1e6 * (sample.pitch + 1) / (384 * 256)));
  }
  function makeWav(samples, rate) {
    const length = samples.length * 2;
    const buffer = new ArrayBuffer(44 + length);
    const view = new DataView(buffer);
    const writeTag = (offset, tag) => {
      for (let i = 0; i < tag.length; i++) view.setUint8(offset + i, tag.charCodeAt(i));
    };
    writeTag(0, "RIFF");
    view.setUint32(4, 36 + length, true);
    writeTag(8, "WAVE");
    writeTag(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeTag(36, "data");
    view.setUint32(40, length, true);
    samples.forEach((value, i) => view.setInt16(44 + i * 2, clamp(Math.round(value * 32768), -32768, 32767), true));
    return new Blob([buffer], { type: "audio/wav" });
  }
  function drawWave() {
    if (!preview?.length) return;
    const width = Math.round(wave.clientWidth * window.devicePixelRatio);
    const height = Math.round(wave.clientHeight * window.devicePixelRatio);
    if (!width || !height) return;
    wave.width = width;
    wave.height = height;
    const ctx = wave.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = getComputedStyle(wave).getPropertyValue("--bs-primary");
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
  function renderPreview(message = "") {
    if (audioUrl) {
      player.removeAttribute("src");
      player.load();
      URL.revokeObjectURL(audioUrl);
      audioUrl = void 0;
    }
    preview = void 0;
    audioFile.value = "";
    replaceStatus.textContent = message;
    const sample = currentSession()?.selected;
    detail.hidden = !sample;
    emptySamples.hidden = Boolean(sample);
    emptySamples.textContent = activeChip() === "oki" ? "Keine OKI-M6376-Phrasen gefunden." : "Keine Samples ausgew\xE4hlt. Lege bei Bedarf einen Bereich manuell an.";
    if (!rom || !sample) return;
    const rate = rateFor(sample);
    preview = decode(sample.replacement ?? rom.subarray(sample.start, sample.end), sample.format);
    audioUrl = URL.createObjectURL(makeWav(preview, rate));
    player.src = audioUrl;
    sampleName.textContent = sample.name;
    const loop = sample.loop ? ` \xB7 Schleife ${hex(sample.loop.start)}\u2013${hex(sample.loop.end)}` : "";
    sampleInfo.textContent = `${hex(sample.start)}\u2013${hex(sample.end)} \xB7 ${formatNames[sample.format]} \xB7 ${number.format(rate)} Hz \xB7 ${number.format(preview.length)} Samples${loop}`;
    replaceHelp.textContent = sample.format === "oki" ? "Ersatz wird als OKI ADPCM gespeichert. Beim Export werden die Phrasen neu angeordnet." : `Ersatz wird am urspr\xFCnglichen Offset gespeichert. Verf\xFCgbar sind ${number.format(sample.end - sample.start)} Byte.`;
    restore.disabled = !sample.replacement && !pending.has(sample);
    remove.hidden = sample.rate === void 0;
    drawWave();
  }
  function sampleLabel(sample) {
    const bytes = sample.replacement ?? rom.subarray(sample.start, sample.end);
    const frames = sample.format === "oki" ? okiBlocks(bytes).samples : sample.format === "adpcm" ? bytes.length * 2 : sample.format === "pcm16" ? bytes.length / 2 : bytes.length;
    const seconds = frames / rateFor(sample);
    const length = seconds < 1 ? `${duration.format(seconds * 1e3)} ms` : `${duration.format(seconds)} s`;
    return `${sample.name} \xB7 ${length} \xB7 ${formatNames[sample.format]}`;
  }
  function renderSamples() {
    const session = currentSession();
    const samples = playableSamples(session);
    list.replaceChildren(...samples.map((sample, index) => new Option(sampleLabel(sample), String(index))));
    list.selectedIndex = session?.selected ? samples.indexOf(session.selected) : -1;
    list.disabled = !samples.length;
    renderPreview();
  }
  function updateExport() {
    build.disabled = !rom || pending.size > 0;
  }
  function selectChip() {
    if (!rom) return;
    const oki = activeChip() === "oki";
    const session = currentSession();
    okiSettings.hidden = !oki;
    ymzSettings.hidden = oki;
    editor.hidden = false;
    updateExport();
    rangeError.textContent = "";
    const sampleCount = playableSamples(session).length;
    status.textContent = `${filename} \xB7 ${number.format(rom.length)} Byte \xB7 ${oki ? "OKI M6376" : "YMZ280B"} \xB7 ${number.format(sampleCount)} Samples`;
    startInput.value = hex(session.samples.at(-1)?.end ?? session.boundary);
    endInput.value = hex(rom.length);
    renderSamples();
  }
  async function load(file) {
    const request = ++loadRequest;
    pending.clear();
    sessions = void 0;
    rom = void 0;
    filename = "";
    romFilename.textContent = "Keine ROM geladen";
    romFilename.removeAttribute("title");
    editor.hidden = true;
    status.textContent = "ROM wird geladen \u2026";
    updateExport();
    renderSamples();
    let data;
    try {
      data = new Uint8Array(await file.arrayBuffer());
    } catch {
      if (request === loadRequest) status.textContent = "Die ROM-Datei konnte nicht gelesen werden.";
      return;
    }
    if (request !== loadRequest) return;
    if (!data.length) {
      status.textContent = "Die ROM-Datei ist leer.";
      return;
    }
    const ymz = readYmz(data);
    const oki = readOki(data);
    const firstOki = oki.find((sample) => sample.end - sample.start > 1);
    const looksLikeOki = firstOki && oki.every((sample) => data[sample.command * 4 + 3] === 0);
    autoChip = !ymz && looksLikeOki ? "oki" : "ymz";
    sessions = {
      oki: { samples: oki, boundary: 512, selected: firstOki, nextRange: 1 },
      ymz: { samples: ymz?.samples ?? [], boundary: ymz?.boundary ?? 0, selected: ymz?.samples[0], nextRange: 1 }
    };
    rom = data;
    filename = file.name || "soundrom.bin";
    romFilename.textContent = filename;
    romFilename.title = filename;
    selectChip();
  }
  async function replaceAudio(file, sample) {
    const request = /* @__PURE__ */ Symbol();
    pending.set(sample, request);
    updateExport();
    restore.disabled = false;
    replaceStatus.textContent = "Audiodatei wird verarbeitet \u2026";
    const rate = rateFor(sample);
    let ctx;
    try {
      ctx = new AudioContext();
      const audio = await ctx.decodeAudioData(await file.arrayBuffer());
      if (pending.get(sample) !== request || rateFor(sample) !== rate) return;
      const length = Math.max(1, Math.floor(audio.length * rate / audio.sampleRate));
      const capacity = sample.end - sample.start;
      const limit = sample.format === "adpcm" ? capacity * 2 : sample.format === "pcm16" ? capacity / 2 : capacity;
      if (sample.format !== "oki" && length > limit) {
        throw new Error("Das Ersatzsample ist zu lang f\xFCr diesen Bereich.");
      }
      if (sample.format === "oki" && Math.ceil(length / 2) > (rom?.length ?? 0)) {
        throw new Error("Das Ersatzsample \xFCberschreitet die ROM-Kapazit\xE4t.");
      }
      const pcm = new Float32Array(sample.format === "oki" ? length : limit);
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
        renderPreview(`Ersatz bereit \xB7 ${number.format(sample.replacement.length)} Byte`);
      }
    } catch (error) {
      if (pending.get(sample) === request && currentSession()?.selected === sample) {
        replaceStatus.textContent = error instanceof Error && !(error instanceof DOMException) ? error.message : "Audiodatei konnte nicht gelesen werden.";
      }
    } finally {
      if (pending.get(sample) === request) {
        pending.delete(sample);
        updateExport();
        if (currentSession()?.selected === sample) restore.disabled = !sample.replacement;
      }
      await ctx?.close().catch(() => void 0);
    }
  }
  function parseAddress(input) {
    const value = input.value.trim();
    return /^(?:0x[0-9a-f]+|[0-9]+)$/i.test(value) ? Number(value) : NaN;
  }
  element("rangeForm", "form").onsubmit = (event) => {
    event.preventDefault();
    const session = currentSession();
    if (!rom || !session || activeChip() !== "ymz") return;
    const start = parseAddress(startInput);
    const end = parseAddress(endInput);
    const format = encoding.value === "pcm16" ? "pcm16" : encoding.value === "pcm8" ? "pcm8" : "adpcm";
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < session.boundary || end <= start || end > rom.length) {
      rangeError.textContent = "Der Bereich muss innerhalb der ROM und hinter der Sampletabelle liegen.";
      return;
    }
    if (session.samples.some((sample2) => start < sample2.end && end > sample2.start)) {
      rangeError.textContent = "Samplebereiche d\xFCrfen sich nicht \xFCberschneiden.";
      return;
    }
    if (format === "pcm16" && (end - start) % 2) {
      rangeError.textContent = "16-Bit-PCM ben\xF6tigt eine gerade Anzahl Bytes.";
      return;
    }
    const sample = { name: `Bereich ${session.nextRange++}`, start, end, rate: manualRate.valueAsNumber, format };
    session.samples.push(sample);
    session.selected = sample;
    selectChip();
  };
  element("openRom", "button").onclick = () => romFile.click();
  romFile.onchange = () => {
    const file = romFile.files?.[0];
    if (file) void load(file);
    romFile.value = "";
  };
  drop.ondragover = (event) => {
    event.preventDefault();
    drop.classList.add("border-primary");
  };
  drop.ondragleave = (event) => {
    if (!(event.relatedTarget instanceof Node) || !drop.contains(event.relatedTarget)) drop.classList.remove("border-primary");
  };
  drop.ondrop = (event) => {
    event.preventDefault();
    drop.classList.remove("border-primary");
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
    audioFile.value = "";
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
    if (!session || !sample || sample.rate === void 0) return;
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
      const output = rebuild(rom, session.samples, activeChip() === "oki");
      downloadUint8Array(output, filename.replace(/(\.[^.]+)?$/, "-neu$1"));
      status.textContent = `${number.format(output.length)} Byte exportiert.`;
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "ROM konnte nicht exportiert werden.";
    }
  };
  new ResizeObserver(drawWave).observe(wave);
})();
