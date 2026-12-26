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

  // src/sound.ts
  init_browser_buffer();

  // src/utils/serial.ts
  init_browser_buffer();

  // src/utils/assets.ts
  init_browser_buffer();
  async function fetchAsset(url) {
    if (typeof location === "undefined" || location.protocol !== "file:" || /^https?:/i.test(url)) {
      return fetch(url);
    }
    const name = url.replace(/^\.\//, "");
    if (window.offlineFiles?.[name] === void 0) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `offline/${name}.js`;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`${name} konnte nicht geladen werden.`));
        document.head.append(script);
      });
    }
    const data = atob(window.offlineFiles[name]);
    return new Response(Uint8Array.from(data, (char) => char.charCodeAt(0)));
  }

  // src/utils/async.ts
  init_browser_buffer();
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // src/utils/serial.ts
  async function writePort(port2, data, delayMs = 2) {
    if (!port2?.writable) throw new Error("Serial port is not writable");
    const writer = port2.writable.getWriter();
    try {
      if (delayMs === 0) {
        await writer.write(data);
      } else {
        for (const byte of data) {
          await writer.write(new Uint8Array([byte]));
          await delay(delayMs);
        }
      }
    } finally {
      writer.releaseLock();
    }
  }
  async function loadFileFromUrl(url) {
    try {
      const response = await fetchAsset(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      return new Uint8Array(arrayBuffer);
    } catch (error) {
      console.error("Error loading file:", error);
      return null;
    }
  }

  // src/utils/ui.ts
  init_browser_buffer();
  function log(msg) {
    const logArea = document.getElementById("logArea");
    if (logArea) {
      logArea.value += msg + "\n";
      logArea.scrollTop = logArea.scrollHeight;
    }
    console.log(msg);
  }
  function clearLog() {
    const logArea = document.getElementById("logArea");
    if (logArea) {
      logArea.value = "";
    }
  }
  function setStatus(msg) {
    console.log("Status:", msg);
  }
  function updateProgress(value, max) {
    const progress = document.getElementById("progressBar");
    if (progress) {
      if (progress instanceof HTMLProgressElement) {
        if (max !== void 0) {
          progress.max = max;
        } else if (!progress.hasAttribute("max")) {
          progress.max = 100;
        }
        progress.value = value;
      } else {
        let currentMax = parseFloat(progress.getAttribute("aria-valuemax") || "100");
        if (max !== void 0) {
          currentMax = max;
          progress.setAttribute("aria-valuemax", max.toString());
        }
        const percentage = currentMax > 0 ? Math.round(value / currentMax * 100) : 0;
        progress.style.width = `${percentage}%`;
        progress.setAttribute("aria-valuenow", value.toString());
        progress.textContent = `${percentage}%`;
      }
    }
  }
  function updateFileInfo(info) {
    const fileInfoEl = document.getElementById("fileInfo");
    if (fileInfoEl) {
      fileInfoEl.textContent = info;
    }
  }
  function setButtonState(button, state) {
    if (!button) return;
    button.classList.remove("btn-primary", "btn-success", "btn-danger");
    button.classList.add("btn");
    if (state === "success") {
      button.classList.add("btn-success");
    } else if (state === "failure") {
      button.classList.add("btn-danger");
    } else {
      button.classList.add("btn-primary");
    }
  }
  function disableControls(selector) {
    const controls = document.querySelectorAll(
      selector
    );
    const enabled = Array.from(controls).filter((control) => !control.disabled);
    enabled.forEach((control) => {
      control.disabled = true;
    });
    return () => {
      enabled.forEach((control) => {
        control.disabled = false;
      });
    };
  }

  // src/fileMappings.ts
  init_browser_buffer();
  var SOUND_BASE_URL = "https://eu.orbitor.dev/ipfs/bafybeif4esv3ubzumse2imacb5jt3bdaryi77sv46vnbsbg4mte7l5d444";
  var soundFileMappings = [
    "Allfred.bin",
    "Alsuna.bin",
    "Bingo Stand.bin",
    "Bingo.bin",
    "Blue Ball.bin",
    "Brillant.bin",
    "Bungee.bin",
    "Charly.bin",
    "Chilli.bin",
    "Denver.bin",
    "Doro.bin",
    "Dynasty.bin",
    "Euro Cup.bin",
    "Euro Star.bin",
    "Fun City Pro.bin",
    "Fun City.bin",
    "Fun Master.bin",
    "Garant G.bin",
    "Ghost.bin",
    "Gold Cup Led.bin",
    "Gold Pokal.bin",
    "Gold Star.bin",
    "Golden Times.bin",
    "Happy.bin",
    "Impulse 100.bin",
    "Jackpot.bin",
    "Kaiser Magier.bin",
    "Lady Blue.bin",
    "Laser.bin",
    "Maga X.bin",
    "Mega 199.bin",
    "Mega Air.bin",
    "Mega Live.bin",
    "Mega Pan.bin",
    "Mega Sam.bin",
    "Mega Zack.bin",
    "Merkur 5000.bin",
    "Merkur Mistral.bin",
    "Mistral.bin",
    "Next Generation.bin",
    "Players Inn.bin",
    "Prima Vera G.bin",
    "Rainbow.bin",
    "Rondo.bin",
    "Scirocco.bin",
    "Shark.bin",
    "Sonnenf\xFCrst G.bin",
    "Stixx.bin",
    "Stratos.bin",
    "Taifun.bin",
    "Thunder.bin",
    "Tornado.bin",
    "Twist.bin",
    "World Cup.bin",
    "XXL Super.bin",
    "XXL.bin"
  ];

  // src/sound.ts
  var KILL_COMMAND = 5;
  var EXPECTED_SIZE = 2097152;
  var commandBuffer = new Uint8Array([KILL_COMMAND]);
  var fileData = new Uint8Array();
  var stopUpload = false;
  var busy = false;
  var fileLoadId = 0;
  var port = null;
  function populateFileSelect() {
    const select = document.getElementById("fileSelect");
    if (!select) return;
    select.innerHTML = '<option value="">-- Datei ausw\xE4hlen --</option>';
    for (const filename of soundFileMappings) {
      const option = document.createElement("option");
      option.value = filename;
      option.textContent = filename.replace(/\.bin$/i, "");
      select.appendChild(option);
    }
  }
  function updateFlashButton() {
    const button = document.getElementById("flashBtn");
    if (button) button.disabled = busy || !port?.writable || fileData.length !== EXPECTED_SIZE;
  }
  function beginFileLoad() {
    fileData = new Uint8Array();
    updateFileInfo("_");
    updateProgress(0);
    updateFlashButton();
    return ++fileLoadId;
  }
  function validateFileSize(filename, size) {
    if (size === EXPECTED_SIZE) return true;
    log(`Ung\xFCltige Dateigr\xF6\xDFe f\xFCr ${filename}: ${size} Bytes. Erwartet werden ${EXPECTED_SIZE} Bytes (2 MiB).`);
    setStatus("Ung\xFCltige Dateigr\xF6\xDFe");
    return false;
  }
  function setLoadedFile(filename, data) {
    fileData = data;
    log(`Geladen: ${filename} (${data.length} Bytes)`);
    updateFileInfo(filename);
    setStatus("Datei geladen");
    updateFlashButton();
  }
  async function loadFromDropdown() {
    const select = document.getElementById("fileSelect");
    if (!select || !select.value) {
      log("Keine Datei ausgew\xE4hlt!");
      return;
    }
    const filename = select.value;
    const loadId = beginFileLoad();
    log(`Lade ${filename}...`);
    const data = await loadFileFromUrl(`${SOUND_BASE_URL}/${encodeURIComponent(filename)}`);
    if (loadId !== fileLoadId) return;
    if (!data) {
      log("\u274C Fehler beim Laden der Datei!");
      return;
    }
    if (validateFileSize(filename, data.length)) setLoadedFile(filename, data);
  }
  async function loadCustomFile() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".bin";
    input.onchange = async (event) => {
      const file = event.target.files?.[0];
      if (!file || busy) return;
      const loadId = beginFileLoad();
      if (!validateFileSize(file.name, file.size)) return;
      try {
        const arrayBuffer = await file.arrayBuffer();
        if (loadId !== fileLoadId) return;
        setLoadedFile(file.name, new Uint8Array(arrayBuffer));
      } catch (e) {
        if (loadId === fileLoadId) log("Fehler beim Laden der Datei: " + e);
      }
    };
    input.click();
  }
  function beginTransfer() {
    busy = true;
    const restoreControls = disableControls(
      "#fileSelect, #loadFileBtn, #loadCustomFileBtn, #flashBtn, #connectBtn, #killBtn"
    );
    return () => {
      busy = false;
      restoreControls();
      updateFlashButton();
    };
  }
  async function uploadFile() {
    if (busy) return false;
    if (!port || !port.writable) {
      log("Nicht verbunden!");
      return false;
    }
    if (fileData.length !== EXPECTED_SIZE) {
      log("Keine Datei geladen!");
      return false;
    }
    log("Sende Datei...");
    setStatus("Flashe...");
    const finish = beginTransfer();
    const cancelBtn = document.getElementById("cancelBtn");
    if (cancelBtn) cancelBtn.disabled = false;
    try {
      const total = 524288;
      updateProgress(0, total);
      stopUpload = false;
      let num = 0;
      while (num < total) {
        if (stopUpload) {
          log("Abgebrochen! Die Soundkarte ist unvollst\xE4ndig beschrieben.");
          return false;
        }
        const chunk = new Uint8Array([
          fileData[num],
          fileData[num + 524288],
          fileData[num + 1048576],
          fileData[num + 1572864]
        ]);
        await writePort(port, chunk, 0);
        updateProgress(num + 1);
        num++;
      }
      log("Flash fertig!");
      setStatus("Fertig!");
      return true;
    } catch (e) {
      log("Flash Fehler: " + e);
      return false;
    } finally {
      if (cancelBtn) cancelBtn.disabled = true;
      finish();
    }
  }
  async function connect() {
    const connectBtn = document.getElementById("connectBtn");
    try {
      if (port) {
        await port.close();
        port = null;
        if (connectBtn) {
          connectBtn.textContent = "Verbinden";
          setButtonState(connectBtn, "default");
        }
        const killBtn2 = document.getElementById("killBtn");
        if (killBtn2) killBtn2.disabled = true;
        updateFlashButton();
        setStatus("Getrennt");
        return;
      }
      const selected = await navigator.serial.requestPort();
      await selected.open({ baudRate: 57600 });
      port = selected;
      updateFlashButton();
      if (connectBtn) {
        connectBtn.textContent = "Trennen";
        setButtonState(connectBtn, "success");
      }
      setStatus("Verbunden");
      const killBtn = document.getElementById("killBtn");
      if (killBtn) killBtn.disabled = false;
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotFoundError") {
        log("Kein Ger\xE4t ausgew\xE4hlt.");
      } else {
        log(String(error));
      }
      if (connectBtn) setButtonState(connectBtn, "failure");
    }
  }
  async function sendKillCommand() {
    if (busy) return;
    if (!port || !port.writable) {
      log("Nicht verbunden!");
      return;
    }
    const finish = beginTransfer();
    log("Sende Clear...");
    setStatus("Sende Clear...");
    try {
      await writePort(port, commandBuffer, 2);
      log("Clear gesendet.");
      setStatus("Clear gesendet");
    } catch (e) {
      log("Fehler: " + e);
    } finally {
      finish();
    }
  }
  if (typeof window !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      clearLog();
      populateFileSelect();
      document.getElementById("connectBtn")?.addEventListener("click", connect);
      document.getElementById("loadFileBtn")?.addEventListener("click", loadFromDropdown);
      document.getElementById("loadCustomFileBtn")?.addEventListener("click", loadCustomFile);
      document.getElementById("killBtn")?.addEventListener("click", sendKillCommand);
      document.getElementById("flashBtn")?.addEventListener("click", uploadFile);
      document.getElementById("cancelBtn")?.addEventListener("click", () => {
        stopUpload = true;
      });
    });
  }
})();
