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

  // src/pt.ts
  init_browser_buffer();

  // src/abCheck.ts
  init_browser_buffer();
  function abCheck() {
    if (typeof window !== "undefined") {
      if (window.location.hostname.includes("astl")) {
        return false;
      }
    }
    return true;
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

  // src/pt.ts
  function clearResult() {
    const output = document.getElementById("out");
    output.value = "";
    output.style.animation = "";
    document.getElementById("downloadButton").disabled = true;
  }
  function calcRequestCode() {
    clearResult();
    const volSer = document.getElementById("volumeSerial");
    const reqField = document.getElementById("requestCode");
    const serial = volSer.value.trim();
    const valid = abCheck() && /^[a-f0-9]{4}-?[a-f0-9]{4}$/i.test(serial);
    setValidationState(volSer, valid);
    clearValidationState(reqField);
    if (!valid) {
      reqField.value = "";
      return;
    }
    const volNum = parseInt(serial.replace("-", ""), 16) + 16375521;
    const hexCode = volNum & 2147483647;
    reqField.value = hexCode.toString();
  }
  function calculateResponseCode(reqCode) {
    reqCode &= 2147483647;
    reqCode ^= 1549933522 << (reqCode & 15);
    reqCode &= 2147483647;
    return reqCode;
  }
  function calculateCode() {
    const reqField = document.getElementById("requestCode");
    const outLabel = document.getElementById("out");
    const dlbtn = document.getElementById("downloadButton");
    clearResult();
    try {
      const value = reqField.value.trim();
      if (!/^\d{1,10}$/.test(value)) {
        throw new Error("falscher Abruf Code!");
      }
      const reqCode = Number(value);
      setValidationState(reqField, true);
      const resultCode = calculateResponseCode(reqCode);
      outLabel.value = resultCode.toString();
      outLabel.style.animation = "shine 1s ease-in infinite";
      dlbtn.disabled = false;
    } catch (error) {
      setValidationState(reqField, false);
    }
  }
  function downloadCode() {
    const outLabel = document.getElementById("out");
    const lvar_8 = outLabel.value;
    const regContent = `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\Software\\Wow6432Node\\adp GmbH\\Power Tool]
"Reg3"="${lvar_8}"`;
    downloadBlob(new Blob([regContent], { type: "text/plain;charset=utf-8" }), "PowerTool.reg");
  }
  function handleUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const q = urlParams.get("q");
    if (q) {
      const reqField = document.getElementById("requestCode");
      if (reqField) {
        reqField.value = q;
        calculateCode();
      }
    }
  }
  if (typeof window !== "undefined") {
    window.calcRequestCode = calcRequestCode;
    window.calculateCode = calculateCode;
    window.downloadCode = downloadCode;
    if (typeof document !== "undefined") {
      document.addEventListener("DOMContentLoaded", handleUrlParams);
    }
  }
})();
