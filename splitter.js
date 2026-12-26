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

  // src/splitter.ts
  init_browser_buffer();

  // src/utils/binary.ts
  init_browser_buffer();
  function swappedCopy(source) {
    const result = new Uint8Array(source);
    for (let i = 0; i < result.length - 1; i += 2) {
      const byte = result[i];
      result[i] = result[i + 1];
      result[i + 1] = byte;
    }
    return result;
  }
  function interleaveBytes(first, second) {
    if (first.length !== second.length) throw new RangeError("Die ROM-Dateien m\xFCssen gleich gro\xDF sein.");
    const length = first.length;
    const result = new Uint8Array(length * 2);
    for (let i = 0; i < length; i++) {
      result[i * 2] = first[i];
      result[i * 2 + 1] = second[i];
    }
    return result;
  }
  function deinterleaveBytes(data) {
    const length = Math.floor(data.length / 2);
    const first = new Uint8Array(length);
    const second = new Uint8Array(length);
    for (let i = 0; i < length; i++) {
      first[i] = data[i * 2];
      second[i] = data[i * 2 + 1];
    }
    return [first, second];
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

  // src/splitter.ts
  function outputFilename(filename, change) {
    const extensionIndex = filename.lastIndexOf(".");
    const hasExtension = extensionIndex > 0;
    const name = hasExtension ? filename.slice(0, extensionIndex) : filename;
    const extension = hasExtension ? filename.slice(extensionIndex) : ".bin";
    return `${name}_${change}${extension}`;
  }
  function swapBytes(data) {
    if (data.length % 2 !== 0) {
      throw new Error("Die Dateigr\xF6\xDFe muss gerade sein.");
    }
    return swappedCopy(data);
  }
  function setFileError(id, message) {
    const field = document.getElementById(id);
    const feedbackId = id + "Feedback";
    const feedback = document.getElementById(feedbackId);
    field.classList.toggle("is-invalid", Boolean(message));
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    feedback.textContent = message;
  }
  async function mergeROMs() {
    setFileError("highRom", "");
    setFileError("lowRom", "");
    const highFile = document.getElementById("highRom").files?.[0];
    const lowFile = document.getElementById("lowRom").files?.[0];
    if (!highFile || !lowFile) {
      if (!highFile) setFileError("highRom", "Bitte eine Odd ROM-Datei ausw\xE4hlen.");
      if (!lowFile) setFileError("lowRom", "Bitte eine Even ROM-Datei ausw\xE4hlen.");
      document.getElementById(highFile ? "lowRom" : "highRom")?.focus();
      return;
    }
    const [highBuf, lowBuf] = await Promise.all([highFile.arrayBuffer(), lowFile.arrayBuffer()]);
    const high = new Uint8Array(highBuf);
    const low = new Uint8Array(lowBuf);
    if (high.length !== low.length) {
      setFileError("highRom", "Die Dateien m\xFCssen die gleiche Gr\xF6\xDFe haben.");
      setFileError("lowRom", "Die Dateien m\xFCssen die gleiche Gr\xF6\xDFe haben.");
      document.getElementById("highRom")?.focus();
      return;
    }
    const merged = interleaveBytes(high, low);
    downloadBlob(new Blob([merged.slice().buffer], { type: "application/octet-stream" }), outputFilename(highFile.name, "merged_16bit"));
  }
  async function splitROM() {
    setFileError("fullRom", "");
    const fullFile = document.getElementById("fullRom").files?.[0];
    if (!fullFile) {
      setFileError("fullRom", "Bitte eine 16-bit ROM Datei ausw\xE4hlen.");
      document.getElementById("fullRom")?.focus();
      return;
    }
    const buf = await fullFile.arrayBuffer();
    const full = new Uint8Array(buf);
    if (full.length % 2 !== 0) {
      setFileError("fullRom", "Die Dateigr\xF6\xDFe muss gerade sein.");
      document.getElementById("fullRom")?.focus();
      return;
    }
    const [high, low] = deinterleaveBytes(full);
    downloadBlob(new Blob([high.slice().buffer], { type: "application/octet-stream" }), outputFilename(fullFile.name, "odd"));
    downloadBlob(new Blob([low.slice().buffer], { type: "application/octet-stream" }), outputFilename(fullFile.name, "even"));
  }
  async function byteSwapROM() {
    setFileError("byteswapRom", "");
    const input = document.getElementById("byteswapRom").files?.[0];
    if (!input) {
      setFileError("byteswapRom", "Bitte eine ROM-Datei ausw\xE4hlen.");
      document.getElementById("byteswapRom")?.focus();
      return;
    }
    const data = new Uint8Array(await input.arrayBuffer());
    if (data.length % 2 !== 0) {
      setFileError("byteswapRom", "Die Dateigr\xF6\xDFe muss gerade sein.");
      document.getElementById("byteswapRom")?.focus();
      return;
    }
    const swapped = swapBytes(data);
    downloadBlob(
      new Blob([swapped.slice().buffer], { type: "application/octet-stream" }),
      outputFilename(input.name, "byteswapped")
    );
  }
  if (typeof document !== "undefined") {
    document.addEventListener("change", (event) => {
      const field = event.target;
      if (["highRom", "lowRom"].includes(field.id)) {
        setFileError("highRom", "");
        setFileError("lowRom", "");
      } else if (["fullRom", "byteswapRom"].includes(field.id)) {
        setFileError(field.id, "");
      }
    });
  }
  if (typeof window !== "undefined") {
    window.mergeROMs = mergeROMs;
    window.splitROM = splitROM;
    window.byteSwapROM = byteSwapROM;
  }
})();
