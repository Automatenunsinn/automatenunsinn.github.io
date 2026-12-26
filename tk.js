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
    if (typeof document === "undefined") return;
    const input = document.querySelector("#singleRom");
    const button = document.querySelector("#downloadButton");
    const settings = document.querySelector("#nvramSettings");
    if (!input || !button || !settings) return;
    let loadedImage = null;
    let outputName = "";
    let loadVersion = 0;
    const setFileStatus = (message, invalid = false) => {
      input.classList.toggle("is-invalid", invalid);
      if (invalid) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      setElementText("nvramFileStatus", message);
    };
    input.addEventListener("change", () => {
      const version = ++loadVersion;
      loadedImage = null;
      settings.disabled = true;
      button.disabled = true;
      onLoadStart();
      setElementText("statusText", "");
      const file = input.files?.[0];
      if (!file) {
        setFileStatus("");
        return;
      }
      if (!validateSize(file.size)) {
        setFileStatus(`${file.name} hat ${file.size} Bytes. ${sizeError}`, true);
        return;
      }
      setFileStatus(`${file.name} wird gelesen \u2026`);
      const reader = new FileReader();
      reader.onload = () => {
        if (version !== loadVersion) return;
        loadedImage = new Uint8Array(reader.result);
        outputName = file.name.replace(/\.[^.]+$/, "") + suffix + ".bin";
        const storedDate = populateFields(loadedImage);
        settings.disabled = false;
        button.disabled = false;
        const dateHelp = storedDate === null ? " Kein g\xFCltiges Datum gefunden. Bitte die gew\xFCnschten Einstellungen w\xE4hlen." : "";
        setFileStatus(`${file.name} geladen (${file.size} Bytes).${dateHelp}`);
      };
      reader.onerror = () => {
        if (version === loadVersion) setFileStatus(`${file.name} konnte nicht gelesen werden.`, true);
      };
      reader.readAsArrayBuffer(file);
    });
    button.addEventListener("click", () => {
      if (!loadedImage) return;
      try {
        const patched = patch(loadedImage);
        downloadUint8Array(patched, outputName);
        setElementText("statusText", `Download gestartet: ${outputName}`);
      } catch (error) {
        setElementText("statusText", error instanceof Error ? error.message : String(error));
      }
    });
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
        return patchTimekeeper(image, localClock);
      }
      return patchTimekeeper(image, getInputValue("timeInput"));
    },
    suffix: "_tk",
    validateSize: isSupportedImageSize,
    sizeError: "Bitte eine NVRAM-Datei mit 2048, 8192 oder 32768 Bytes ausw\xE4hlen.",
    onLoadStart: () => setInputValue("timeInput", ""),
    populateFields: (image) => {
      const storedDate = readTimekeeper(image);
      setInputValue("timeInput", storedDate ?? "");
      return storedDate;
    }
  });
  if (typeof document !== "undefined") {
    const useDeviceTime = document.querySelector("#currentTimeCheckbox");
    const timeInput = document.querySelector("#timeInput");
    if (useDeviceTime && timeInput) {
      const syncClockMode = () => {
        timeInput.disabled = useDeviceTime.checked;
      };
      useDeviceTime.addEventListener("change", syncClockMode);
      window.addEventListener("pageshow", syncClockMode);
      syncClockMode();
    }
  }
})();
