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

  // src/tk.ts
  init_browser_buffer();

  // src/utils/binary.ts
  init_browser_buffer();
  function toBcd(value) {
    return Math.floor(value / 10) << 4 | value % 10;
  }

  // src/utils/ui.ts
  init_browser_buffer();
  function downloadBlob(data, filename) {
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  function downloadUint8Array(data, filename, type = "application/octet-stream") {
    downloadBlob(new Blob([new Uint8Array(data)], { type }), filename);
  }
  function getInputValue(id) {
    return document.getElementById(id)?.value?.trim() ?? "";
  }
  function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value;
  }
  function setElementText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }
  function setupNvramEditor({ patch, suffix, validateSize, sizeError, populateFields, onLoadStart }) {
    let loadedImage = null;
    let loadedName = "";
    let loadVersion = 0;
    function loadTkFile() {
      const version = ++loadVersion;
      const input = document.getElementById("singleRom");
      const button = document.getElementById("downloadButton");
      loadedImage = null;
      button.disabled = true;
      onLoadStart?.();
      const file = input.files?.[0];
      if (!file || !validateSize(file.size)) {
        setElementText("statusText", sizeError);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (version !== loadVersion) return;
        loadedImage = new Uint8Array(reader.result);
        loadedName = file.name;
        button.disabled = false;
        const storedDate = populateFields(loadedImage);
        setElementText("statusText", `${file.name} geladen (${file.size} Bytes).${storedDate === null ? " Das gespeicherte Datum ist ung\xFCltig. Bitte ein neues Datum eingeben." : ""}`);
      };
      reader.onerror = () => {
        if (version === loadVersion) setElementText("statusText", "Die Datei konnte nicht gelesen werden.");
      };
      reader.readAsArrayBuffer(file);
    }
    function downloadTk() {
      try {
        if (!loadedImage) throw new Error("Bitte zuerst eine NVRAM-Datei laden.");
        const patched = patch(loadedImage);
        downloadUint8Array(patched, loadedName.replace(/\.[^.]+$/, "") + suffix + ".bin");
        setElementText("statusText", "Die ge\xE4nderte NVRAM-Datei wurde erstellt.");
      } catch (error) {
        setElementText("statusText", error instanceof Error ? error.message : String(error));
      }
    }
    if (typeof window !== "undefined") {
      window.loadTkFile = loadTkFile;
      window.downloadTk = downloadTk;
    }
  }

  // src/utils/date.ts
  init_browser_buffer();
  function parseCompactDate(value) {
    if (!/^\d{8}$/.test(value)) {
      throw new Error("Bitte das Datum als JJJJMMTT eingeben.");
    }
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6));
    const day = Number(value.slice(6, 8));
    const date = new Date(Date.UTC(year, month - 1, day));
    if (year < 1e3 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new Error("Bitte ein g\xFCltiges Datum eingeben.");
    }
    return date;
  }

  // src/tk.ts
  var IMAGE_SIZES = [2048, 8192, 32768];
  function isSupportedImageSize(size) {
    return IMAGE_SIZES.includes(size);
  }
  function clockBase(image) {
    return image.length - 8;
  }
  function readTimekeeper(image) {
    if (!isSupportedImageSize(image.length)) return null;
    const base = clockBase(image);
    const registers = [
      image[base + 7],
      image[base + 6] & 31,
      image[base + 5] & 63,
      image[base + 3] & 63,
      image[base + 2] & 127,
      image[base + 1] & 127
    ];
    if (registers.some((value) => (value & 15) > 9 || value >> 4 > 9)) return null;
    const [year, month, day, hour, minute, second] = registers.map(
      (value) => ((value >> 4) * 10 + (value & 15)).toString().padStart(2, "0")
    );
    const fullYear = parseInt("20" + year, 10);
    try {
      parseCompactDate(fullYear.toString() + month + day);
      if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return null;
      const prefix = parseInt(year, 10) >= 70 ? "19" : "20";
      return `${prefix}${year}-${month}-${day}T${hour}:${minute}:${second}`;
    } catch (_) {
      return null;
    }
  }
  function patchTimekeeper(image, clock) {
    if (!isSupportedImageSize(image.length)) {
      throw new Error("Die NVRAM-Datei muss 2048, 8192 oder 32768 Bytes gro\xDF sein.");
    }
    const result = new Uint8Array(image);
    const base = clockBase(result);
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.000)?)?$/.exec(clock);
    if (!match) throw new Error("Bitte ein g\xFCltiges Timekeeper-Datum mit Uhrzeit eingeben.");
    const date = parseCompactDate(match[1] + match[2] + match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6] || "0");
    if (date.getUTCFullYear() < 1970 || date.getUTCFullYear() > 2069 || hour > 23 || minute > 59 || second > 59) {
      throw new Error("Die Timekeeper-Uhrzeit muss zwischen 1970 und 2069 liegen und g\xFCltig sein.");
    }
    result[base] &= 63;
    const year = date.getUTCFullYear() % 100;
    result.set([
      toBcd(second),
      toBcd(minute),
      toBcd(hour),
      date.getUTCDay() + 1,
      toBcd(date.getUTCDate()),
      toBcd(date.getUTCMonth() + 1),
      toBcd(year)
    ], base + 1);
    return result;
  }
  setupNvramEditor({
    patch: (image) => {
      const currentTime = document.getElementById("currentTimeCheckbox");
      if (currentTime?.checked) {
        const now = /* @__PURE__ */ new Date();
        const localClock = new Date(now.getTime() - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 19);
        setInputValue("timeInput", localClock);
        setElementText("statusText", `Aktuelle Ger\xE4tezeit wird verwendet: ${localClock.replace("T", " ")}.`);
        return patchTimekeeper(image, localClock);
      }
      return patchTimekeeper(image, getInputValue("timeInput"));
    },
    suffix: "_tk",
    validateSize: isSupportedImageSize,
    sizeError: "Bitte eine NVRAM-Datei mit 2048, 8192 oder 32768 Bytes ausw\xE4hlen.",
    populateFields: (image) => {
      const storedDate = readTimekeeper(image);
      setInputValue("timeInput", storedDate ?? "");
      return storedDate;
    }
  });
})();
