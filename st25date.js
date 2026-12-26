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

  // src/st25date.ts
  init_browser_buffer();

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

  // src/st25date.ts
  var IMAGE_SIZE = 8192;
  var MIN_IMAGE_SIZE = 8184;
  var EXPIRY_OFFSET = 8158;
  function encodeExpiryDate(value) {
    const date = parseCompactDate(value);
    const dateInt = date.getUTCDate() * 1e6 + (date.getUTCMonth() + 1) * 1e4 + date.getUTCFullYear();
    const bytes = new Uint8Array(8);
    new DataView(bytes.buffer).setUint32(0, dateInt * 9 - 65, true);
    for (let i = 0; i < 4; i++) bytes[i + 4] = bytes[i] ^ 255;
    return bytes;
  }
  function readExpiryDate(image) {
    if (image.length < MIN_IMAGE_SIZE || image.length > IMAGE_SIZE) return null;
    for (let i = 0; i < 4; i++) {
      if ((image[EXPIRY_OFFSET + i] ^ image[EXPIRY_OFFSET + i + 4]) !== 255) return null;
    }
    const encoded = new DataView(image.buffer, image.byteOffset, image.byteLength).getUint32(EXPIRY_OFFSET, true);
    const dateInt = (encoded + 65) / 9;
    if (!Number.isInteger(dateInt)) return null;
    const ddmmyyyy = dateInt.toString().padStart(8, "0");
    const value = ddmmyyyy.slice(4) + ddmmyyyy.slice(2, 4) + ddmmyyyy.slice(0, 2);
    try {
      parseCompactDate(value);
      return value;
    } catch (_) {
      return null;
    }
  }
  function patchExpiryDate(image, expiry) {
    if (image.length < MIN_IMAGE_SIZE || image.length > IMAGE_SIZE) {
      throw new Error("Die NVRAM-Datei muss 8184 bis 8192 Bytes (0x1FF8-0x2000) gro\xDF sein.");
    }
    const result = new Uint8Array(image);
    result.set(encodeExpiryDate(expiry), EXPIRY_OFFSET);
    return result;
  }
  setupNvramEditor({
    patch: (image) => patchExpiryDate(image, getInputValue("dateInput").replace(/-/g, "")),
    suffix: "_st25",
    validateSize: (size) => size >= MIN_IMAGE_SIZE && size <= IMAGE_SIZE,
    sizeError: "Bitte eine NVRAM-Datei mit 8184 bis 8192 Bytes (0x1FF8-0x2000) ausw\xE4hlen.",
    onLoadStart: () => {
      setInputValue("gameName", "");
      setInputValue("dateInput", "");
    },
    populateFields: (image) => {
      const nameBytes = image.subarray(7968, 7984);
      const nameEnd = nameBytes.findIndex((byte) => byte === 0 || byte === 255);
      const gameName = String.fromCharCode(...nameBytes.subarray(0, nameEnd < 0 ? nameBytes.length : nameEnd)).trim();
      setInputValue("gameName", gameName);
      const storedDate = readExpiryDate(image);
      setInputValue("dateInput", storedDate ? `${storedDate.slice(0, 4)}-${storedDate.slice(4, 6)}-${storedDate.slice(6, 8)}` : "");
      return storedDate;
    }
  });
})();
