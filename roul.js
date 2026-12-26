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

  // src/roul.ts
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
  function setValidationState(el, valid) {
    if (!el) return;
    if (!el.classList.contains("form-control")) {
      el.classList.add("form-control");
    }
    el.classList.remove("is-valid", "is-invalid");
    el.classList.add(valid ? "is-valid" : "is-invalid");
  }
  function clearValidationState(el) {
    if (!el) return;
    el.classList.remove("is-valid", "is-invalid");
  }

  // src/roul.ts
  function calculateRequestCode(volumeSerial) {
    const value = volumeSerial.trim();
    if (!/^[a-f0-9]{4}-?[a-f0-9]{4}$/i.test(value)) {
      throw new Error("Ung\xFCltige Volumeseriennummer");
    }
    const serial = parseInt(value.replace("-", ""), 16);
    return serial + 44298425 & 2147483647;
  }
  function calculateResponseCode(requestCode) {
    let code = requestCode & 2147483647;
    code ^= 3802546651 << (code & 15);
    return code & 2147483647;
  }
  function invalidateResult() {
    const output = document.getElementById("out");
    output.value = "";
    output.style.animation = "";
    document.getElementById("downloadButton").disabled = true;
    clearValidationState(document.getElementById("requestCode"));
  }
  function invalidateRequest() {
    clearValidationState(document.getElementById("volumeSerial"));
    document.getElementById("requestCode").value = "";
    invalidateResult();
  }
  function calcRouletteRequestCode() {
    invalidateRequest();
    const volumeField = document.getElementById("volumeSerial");
    const requestField = document.getElementById("requestCode");
    try {
      requestField.value = calculateRequestCode(volumeField.value).toString();
      setValidationState(volumeField, true);
    } catch {
      setValidationState(volumeField, false);
    }
  }
  function calculateRouletteCode() {
    invalidateResult();
    const requestField = document.getElementById("requestCode");
    const outputField = document.getElementById("out");
    const downloadButton = document.getElementById("downloadButton");
    try {
      const value = requestField.value.trim();
      const requestCode = Number(value);
      if (!/^[0-9]{1,10}$/.test(value) || requestCode > 2147483647) {
        throw new Error("Ung\xFCltiger Abrufcode");
      }
      setValidationState(requestField, true);
      outputField.value = calculateResponseCode(requestCode).toString();
      outputField.style.animation = "shine 1s ease-in infinite";
      downloadButton.disabled = false;
    } catch {
      setValidationState(requestField, false);
      downloadButton.disabled = true;
    }
  }
  function downloadRouletteCode() {
    const outputField = document.getElementById("out");
    if (!outputField.value) return;
    const registryContent = `Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER\\Software\\adp GmbH\\Roulette_akt]
"Reg"="${outputField.value}"`;
    downloadBlob(
      new Blob([registryContent], { type: "text/plain;charset=utf-8" }),
      "Roulette_akt.reg"
    );
  }
  function handleUrlParams() {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      const requestField = document.getElementById("requestCode");
      if (requestField) {
        requestField.value = q;
        calculateRouletteCode();
      }
    }
  }
  if (typeof window !== "undefined") {
    window.calcRouletteRequestCode = calcRouletteRequestCode;
    window.calculateRouletteCode = calculateRouletteCode;
    window.downloadRouletteCode = downloadRouletteCode;
    if (typeof document !== "undefined") {
      document.addEventListener("DOMContentLoaded", () => {
        document.getElementById("volumeSerial")?.addEventListener("input", invalidateRequest);
        document.getElementById("requestCode")?.addEventListener("input", invalidateResult);
        handleUrlParams();
      });
    }
  }
})();
