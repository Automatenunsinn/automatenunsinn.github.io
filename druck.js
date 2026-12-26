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

  // src/druck.ts
  init_browser_buffer();

  // src/utils/adpWhite.ts
  init_browser_buffer();
  async function wakeAdp(reader, send, signal) {
    let ready;
    for (let attempt = 0; attempt < 100; attempt++) {
      signal.throwIfAborted();
      await send("\r");
      const response = await Promise.race([
        ready ??= reader.read(),
        new Promise((resolve) => setTimeout(() => resolve(null), 200))
      ]);
      signal.throwIfAborted();
      if (!response) continue;
      if (response.done || !response.value.length || !response.value.every((b) => (b & 127) === 13)) {
        throw new Error("Unerwartete Antwort beim Verbindungsaufbau.");
      }
      return;
    }
    throw new Error("Der Automat antwortet nicht.");
  }
  function buildAdpTime(date) {
    const fields = [
      date.getHours(),
      date.getMinutes(),
      date.getDate(),
      date.getMonth() + 1,
      date.getFullYear() % 100,
      date.getDay() + 1,
      date.getSeconds()
    ];
    return "**ZEIT*:" + fields.map((n) => String(n).padStart(2, "0")).join("");
  }
  async function sendAdpService(input, send, signal, command, onHeader) {
    signal.throwIfAborted();
    const reader = input.getReader();
    const cancel = () => {
      void reader.cancel().catch(() => {
      });
    };
    signal.addEventListener("abort", cancel, { once: true });
    const request = command + "\r";
    let echoed = 0;
    let packet = "";
    let started = false;
    let timer;
    try {
      await wakeAdp(reader, send, signal);
      signal.throwIfAborted();
      await send(request);
      while (true) {
        if (!started || packet) timer = setTimeout(cancel, 5e3);
        const { value, done } = await reader.read();
        clearTimeout(timer);
        signal.throwIfAborted();
        if (done) throw new Error("Verbindung unterbrochen oder Zeitlimit erreicht.");
        for (const raw of value) {
          signal.throwIfAborted();
          const char = String.fromCharCode(raw & 127);
          if (echoed < request.length) {
            if (!echoed && char === "\r") continue;
            if (char !== request[echoed++]) throw new Error("Unerwartetes Befehlsecho.");
            if (echoed === request.length && command !== "MILLIONENSPIEL") return;
            continue;
          }
          if (!packet && char !== "") throw new Error("Unerwarteter Beginn des Testberichts.");
          await send("@");
          packet += char;
          if (packet.endsWith("\r")) {
            if (!started) onHeader();
            started = true;
            if (packet.includes("ZUSAMMENFASSUNG")) return;
            packet = "";
          }
        }
      }
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      reader.releaseLock();
    }
  }

  // src/utils/ramset.ts
  init_browser_buffer();
  async function transferRamset(input, send, signal, write, onRecord) {
    if (write && (!Number.isInteger(write.index) || write.index < 0 || write.index > 40 || !/^(?:[0-9A-F]{2}){1,15}$/.test(write.data))) {
      throw new Error("Ung\xFCltiger RAMSET-Schreibauftrag.");
    }
    signal.throwIfAborted();
    const reader = input.getReader();
    const cancel = () => {
      void reader.cancel().catch(() => {
      });
    };
    signal.addEventListener("abort", cancel, { once: true });
    let chunk = new Uint8Array();
    let offset = 0;
    async function frame(echo) {
      let line = "";
      while (line.length <= 38) {
        signal.throwIfAborted();
        if (offset === chunk.length) {
          const timer = setTimeout(cancel, 5e3);
          try {
            const result = await reader.read();
            signal.throwIfAborted();
            if (result.done) throw new Error("RAMSET: Verbindung unterbrochen oder Zeitlimit erreicht.");
            chunk = result.value;
            offset = 0;
            continue;
          } finally {
            clearTimeout(timer);
          }
        }
        const char = String.fromCharCode(chunk[offset++] & 127);
        if (!line && (char === "\r" || char === "\n")) continue;
        if (echo) await send(char);
        if (char === "\r") return line;
        line += char;
      }
      throw new Error("RAMSET-Datensatz zu lang.");
    }
    async function command(text) {
      signal.throwIfAborted();
      await send(text + "\r");
      if (await frame(false) !== text) throw new Error("Unerwartetes RAMSET-Befehlsecho.");
    }
    async function readAll() {
      await command("GIRADA");
      const records = [];
      for (let i = 0; i <= 40; i++) {
        const index = i.toString(16).toUpperCase().padStart(2, "0");
        const record = await frame(true);
        if (!record.startsWith("RAMSET" + index) || !/^(?:[0-9A-F]{2}){1,15}$/.test(record.slice(8))) {
          throw new Error("Unerwarteter RAMSET-Datensatz f\xFCr Index " + index);
        }
        records.push(record);
        onRecord?.(record);
        await new Promise((resolve) => setTimeout(resolve, 25));
        await command("RSOK");
      }
      return records;
    }
    try {
      await wakeAdp(reader, send, signal);
      const records = await readAll();
      if (!write) return records;
      const previous = records[write.index];
      if (previous.length !== write.data.length + 8) {
        throw new Error("Erwartete Datenl\xE4nge in Bytes: " + (previous.length - 8) / 2);
      }
      const updated = previous.slice(0, 8) + write.data;
      await command(updated);
      if (await frame(true) !== "RSOK") throw new Error("RAMSET-Schreibauftrag nicht best\xE4tigt.");
      const verified = await readAll();
      if (verified[write.index] !== updated) throw new Error("RAMSET-R\xFCcklesepr\xFCfung fehlgeschlagen.");
      return verified;
    } finally {
      signal.removeEventListener("abort", cancel);
      reader.releaseLock();
    }
  }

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

  // src/utils/serial.ts
  init_browser_buffer();

  // src/utils/assets.ts
  init_browser_buffer();

  // src/utils/async.ts
  init_browser_buffer();

  // src/utils/serial.ts
  function assembleChunks(chunks, totalLength) {
    const fullData = new Uint8Array(totalLength);
    let offset = 0;
    for (const c of chunks) {
      fullData.set(c, offset);
      offset += c.length;
    }
    return fullData;
  }
  function readLoop(port2, onData, onError, onEnd) {
    let reader = null;
    let stopping;
    let stopped = false;
    const doRead = async () => {
      while (!stopped && port2.readable) {
        const readable = port2.readable;
        reader = readable.getReader();
        try {
          while (!stopped) {
            const { value, done } = await reader.read();
            if (stopped) return;
            if (done) {
              onEnd?.();
              return;
            }
            if (value) onData(value);
          }
        } catch (error) {
          if (!stopped) onError?.(error);
          if (port2.readable === readable) return;
        } finally {
          reader.releaseLock();
          reader = null;
        }
      }
    };
    const reading = doRead();
    return {
      stop() {
        if (!stopping) {
          stopped = true;
          const cancellation = reader?.cancel().catch(() => {
          });
          stopping = Promise.all([cancellation, reading]).then(() => {
          });
        }
        return stopping;
      }
    };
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

  // src/utils/vdai.ts
  init_browser_buffer();
  function buildVdaiCode(options) {
    return "S01010101" + (options.deleteData ? "L" : "l") + (options.accounting || " ") + (options.statistics ? "S" : " ") + (options.lastCollections ? "L" : " ") + (options.copy ? "K" : " ") + (options.checksum ? "C" : " ") + "  ";
  }
  function formatVdaiPrintout(data) {
    const text = [];
    for (let i = 0; i < data.length; i++) {
      if (data[i] === 27) {
        if (data[i + 1] === 75 || data[i + 1] === 102) i += 2;
        else if (data[i + 1] === 67) i += 5;
        else i++;
      } else if (data[i] === 10 || data[i] === 13 || data[i] === 9 || data[i] >= 32 && data[i] !== 127) {
        text.push(data[i]);
      }
    }
    return new TextDecoder("iso-8859-1").decode(new Uint8Array(text)).replace(/\r\n?/g, "\n").trimEnd();
  }
  function formatVdaiComputerReadout(data) {
    return formatSerialTraffic(data).trimEnd();
  }
  function formatSerialTraffic(data) {
    return Array.from(data, (byte) => {
      if (byte === 27) return "[ESC]";
      if (byte === 3) return "[ETX]\n";
      if (byte === 10 || byte === 13 || byte >= 32 && byte <= 126) return String.fromCharCode(byte);
      return "[0x" + byte.toString(16).toUpperCase().padStart(2, "0") + "]";
    }).join("").replace(/\r\n?/g, "\n");
  }
  function isBooking(record) {
    return /^(?:[0-2][0-9]{2}[0-9]{13}[01]0|[A-C][A-J]{3}[0-9]{13}00)$/.test(record);
  }
  function buildVdaiBooking(kind, cents, timestamp, paused) {
    if (!Number.isInteger(cents) || cents < 0 || !/^\d{13}$/.test(timestamp)) {
      throw new Error("Ung\xFCltiger Betrag oder Zeitstempel.");
    }
    let amount;
    if (kind === "stake" && cents <= 299) amount = cents.toString().padStart(3, "0");
    else if (kind === "win" && cents <= 2999 && !paused) {
      amount = cents.toString().padStart(4, "0").replace(/\d/g, (digit) => String.fromCharCode(65 + Number(digit)));
    } else throw new Error("Einsatz: 0\u2013299 Cent; Gewinn: 0\u20132999 Cent, Zustand aktiv.");
    return amount + timestamp + (paused ? "1" : "0") + "0";
  }
  function validateIdentification(line) {
    const text = new TextDecoder().decode(line);
    const data = text.slice(2);
    const count = Number(data.slice(61, 65));
    if (!text.startsWith("\x1BP") || data.length < 66 || !/^[\x20-\x7e]{3}\/[A-Z][A-Z0-9 -]{29}\/[\x20-\x7a]{6}\d{6}[\x20-\x7a]{6}\d{6}[1-4][0-9]\d{4}\x03/.test(data) || data.split("").length !== count + 2 || !data.endsWith("") || data.slice(66).split("").slice(0, -1).some((row) => !/^[\x20-\x7a]{7,8}$/.test(row))) {
      throw new Error("Ung\xFCltige Ger\xE4tekenndaten (Tabelle 8).");
    }
  }
  async function receiveVdaiComputerReadout(port2, configuration, onData, onStatus, timeoutMs = 5e3, signal, events = {}) {
    signal?.throwIfAborted();
    if (!/^[1-4]$/.test(configuration)) throw new Error("Ung\xFCltige VDAI-Pr\xFCfkonfiguration.");
    if (!port2.readable || !port2.writable) throw new Error("Keine serielle Verbindung.");
    const reader = port2.readable.getReader();
    const writer = port2.writable.getWriter();
    const cancelRead = () => {
      void reader.cancel().catch(() => {
      });
    };
    signal?.addEventListener("abort", cancelRead, { once: true });
    const encoder2 = new TextEncoder();
    let pending = new Uint8Array();
    let started = false;
    let ready = false;
    let booking = null;
    let awaitingAnswer = false;
    let stage = "Ger\xE4tekenndaten";
    let receivedTail = new Uint8Array();
    function protocolError(message) {
      const hex = Array.from(receivedTail, (byte) => byte.toString(16).toUpperCase().padStart(2, "0")).join(" ");
      return new Error(`${message} Phase: ${stage}. RX (Hex, letzte 64 Bytes): ${hex || "keine"}`);
    }
    let writes = Promise.resolve();
    function write(text) {
      const operation = writes.then(() => writer.write(encoder2.encode(text)));
      writes = operation.catch(() => {
      });
      return operation;
    }
    async function read(timed) {
      signal?.throwIfAborted();
      let timer;
      try {
        const result = await Promise.race([
          reader.read(),
          new Promise((_, reject) => {
            if (timed) timer = setTimeout(() => reject(new Error("Zeit\xFCberschreitung beim Messstart.")), timeoutMs);
          })
        ]);
        if (signal?.aborted) return new Uint8Array();
        if (result.done) throw new Error("Die Verbindung wurde w\xE4hrend der Messung geschlossen.");
        receivedTail = new Uint8Array([...receivedTail, ...result.value].slice(-64));
        events.onReceive?.(result.value);
        return result.value;
      } finally {
        clearTimeout(timer);
      }
    }
    async function frame(timed, identification = false) {
      const bytes = [];
      while (!signal?.aborted) {
        if (!pending.length) pending = await read(timed);
        while (pending.length) {
          const byte = pending[0];
          pending = pending.subarray(1);
          const printerReply = stage === "Ger\xE4tekenndaten" && (bytes[0] === 17 || bytes[0] === 27 && bytes[1] === 83);
          if (!printerReply && !(stage === "Ger\xE4tekenndaten" && bytes.length === 0 && byte === 17) && byte !== 27 && byte !== 3 && byte !== 10 && (byte < 32 || byte > 126)) {
            throw protocolError(`Ung\xFCltiges Zeichen 0x${byte.toString(16).toUpperCase().padStart(2, "0")} im Messprotokoll.`);
          }
          bytes.push(byte);
          const control = bytes[0] === 27 || bytes[0] === 17;
          if (control && byte === 10 || !control && byte === 3) {
            if (printerReply) {
              onData(new Uint8Array(bytes));
              throw protocolError("VDAI-Druckerantwort statt PTB-Ger\xE4tekenndaten empfangen. F\xFCr Ausdrucke \u201EVDAI-Drucker\u201C w\xE4hlen. F\xFCr den Messcomputer ist ein freigeschalteter PTB-Pr\xFCfzugang nach Technischer Richtlinie 4.1 erforderlich; dieser muss vom Ger\xE4t unterst\xFCtzt werden.");
            }
            return new Uint8Array(bytes);
          }
          if (bytes.length > (identification ? 1e5 : 128)) throw new Error("Datensatz zu lang.");
        }
      }
      return new Uint8Array();
    }
    const session = {
      async sendBooking(record) {
        if (!ready || signal?.aborted || !["1", "2"].includes(configuration) || awaitingAnswer || !isBooking(record)) {
          throw new Error("Keine g\xFCltige Buchungsanfrage m\xF6glich.");
        }
        awaitingAnswer = true;
        events.onAwaitingAnswer?.(true);
        await write(record + "");
      },
      async reply(allow) {
        if (!ready || signal?.aborted || configuration !== "3" || !booking) throw new Error("Keine offene Buchungsanfrage.");
        const request = booking;
        const stake = /^[0-2]/.test(request);
        const amountLength = stake ? 3 : 4;
        const time = request.slice(amountLength + 6, amountLength + 12);
        const paused = stake && request[16] === "1";
        const reply = allow ? (paused ? "y" : "Y") + request.slice(0, amountLength + 6) + time : (paused ? "n" : "N") + time;
        booking = null;
        events.onBooking?.(null);
        await write(reply + "");
      }
    };
    try {
      onStatus("Warte auf Ger\xE4tekenndaten...");
      started = true;
      await write("\n");
      const identification = await frame(true, true);
      if (signal?.aborted) return;
      validateIdentification(identification.subarray(0, -1));
      onData(identification);
      stage = "Pr\xFCfkonfiguration";
      onStatus("Warte auf Best\xE4tigung der Pr\xFCfkonfiguration...");
      await write("\x1BM" + configuration + "\n");
      let confirmation = await frame(true, true);
      if (confirmation[0] === 27 && confirmation[1] === 80) {
        validateIdentification(confirmation.subarray(0, -1));
        onData(confirmation);
        confirmation = await frame(true);
      }
      if (signal?.aborted) return;
      if (new TextDecoder().decode(confirmation) !== "\x1BM" + configuration + "\n") {
        throw new Error("Der Automat hat die Pr\xFCfkonfiguration nicht best\xE4tigt.");
      }
      stage = "Empfangsbereitschaft";
      onStatus("Warte auf Empfangsbereitschaft...");
      await write("\n");
      const initial = await frame(true);
      if (signal?.aborted) return;
      const expected = ["1", "2"].includes(configuration) ? "\x1BE\n" : "\x1BD\n";
      if (new TextDecoder().decode(initial) !== expected) throw new Error("Ung\xFCltige Bereitschaftsmeldung.");
      onData(initial);
      ready = true;
      stage = "Spieldatens\xE4tze";
      onStatus("Messung aktiv. Zum Beenden \u201EMessung stoppen\u201C w\xE4hlen.");
      events.onReady?.(session);
      while (!signal?.aborted) {
        const record = await frame(false);
        if (signal?.aborted) break;
        const text = new TextDecoder().decode(record);
        onData(record);
        if (text.startsWith("\x1B")) throw new Error("Fehlerhafte Steuersequenz w\xE4hrend der Messung.");
        const body = text.slice(0, -1);
        const isAnswer = /^(?:[Yy](?:[0-2][0-9]{2}|[A-C][A-J]{3})[0-9]{12}|[Nn][0-9]{6})$/.test(body);
        const isBalance = /^[P-T][0-9]{12}$/.test(body);
        if (!isBooking(body) && !isAnswer && !isBalance) throw new Error("Ung\xFCltiger Spieldatensatz.");
        if (["1", "2"].includes(configuration)) {
          if (!isAnswer || !awaitingAnswer) throw new Error("Unerwartete KE-Antwort.");
          awaitingAnswer = false;
          events.onAwaitingAnswer?.(false);
          onStatus("KE-Antwort empfangen. N\xE4chste Buchungsanfrage m\xF6glich.");
        } else if (configuration === "3") {
          if (isAnswer) throw new Error("Unerwartete Antwort einer internen KE in Modus B.");
          if (isBooking(body)) {
            if (booking) throw new Error("Weitere Buchungsanfrage vor KE-Antwort.");
            booking = body;
            events.onBooking?.(body);
          }
        }
      }
    } catch (error) {
      if (!signal?.aborted) onStatus("Messprotokoll: " + String(error));
      throw error;
    } finally {
      ready = false;
      events.onBooking?.(null);
      signal?.removeEventListener("abort", cancelRead);
      try {
        if (started) await write("\n");
      } finally {
        try {
          await reader.cancel();
        } finally {
          reader.releaseLock();
          writer.releaseLock();
        }
      }
    }
  }
  async function receiveVdaiPrintout(port2, code, onData, onStatus, timeoutMs = 5e3, signal) {
    signal?.throwIfAborted();
    if (!/^S[0-9]{8}[lL][ eEgG][ S][ L][ K][ C] {2}$/.test(code)) {
      throw new Error("Ung\xFCltiger VDAI-Befehl. Bitte die Druckoptionen erneut ausw\xE4hlen.");
    }
    if (!port2.readable || !port2.writable) throw new Error("Keine serielle Verbindung.");
    const reader = port2.readable.getReader();
    const writer = port2.writable.getWriter();
    const cancelRead = () => {
      void reader.cancel().catch(() => {
      });
    };
    signal?.addEventListener("abort", cancelRead, { once: true });
    let pendingRead;
    function nextChunk() {
      return pendingRead ??= reader.read();
    }
    async function read() {
      signal?.throwIfAborted();
      let timer;
      try {
        const result = await Promise.race([
          nextChunk(),
          new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error(
              "Zeit\xFCberschreitung: Der Automat hat die \xDCbertragung nicht abgeschlossen."
            )), timeoutMs);
          })
        ]);
        signal?.throwIfAborted();
        pendingRead = void 0;
        if (result.done) throw new Error("Die Verbindung wurde vor dem \xDCbertragungsende geschlossen.");
        return result.value;
      } finally {
        clearTimeout(timer);
      }
    }
    try {
      onStatus("Warte auf Antwort des Automaten...");
      await writer.write(new Uint8Array([5]));
      const greeting = [];
      const delay2 = new Promise((resolve) => setTimeout(() => resolve(null), 100));
      while (greeting.length < 5) {
        const result = await Promise.race([nextChunk(), delay2]);
        signal?.throwIfAborted();
        if (!result) break;
        pendingRead = void 0;
        if (result.done) throw new Error("Die Verbindung wurde vor dem Druckbefehl geschlossen.");
        for (const byte of result.value) greeting.push(byte);
      }
      await delay2;
      signal?.throwIfAborted();
      const command = new TextEncoder().encode(`\x1B${code}
`);
      const st25 = [17, 27, 83, 14, 1].every((byte, i) => greeting[i] === byte);
      if (st25) {
        await writer.write(command.subarray(0, -1));
        await new Promise((resolve) => setTimeout(resolve, 30));
        signal?.throwIfAborted();
        await writer.write(command.subarray(-1));
      } else {
        await writer.write(command);
      }
      onStatus("Druckerausgabe wird empfangen...");
      let bytesReceived = 0;
      let chunk = new Uint8Array(greeting);
      let printoutStarted = false;
      while (true) {
        if (!printoutStarted) {
          const sectionStart = chunk.findIndex((byte, index) => byte === 27 && chunk[index + 1] === 75);
          if (sectionStart < 0) {
            if (st25) {
              const error = chunk.findIndex((byte, i) => byte === 27 && chunk[i + 1] === 102);
              if (error >= 0 && chunk[error + 2] === 49) throw new Error("ST25: Druckerschl\xFCssel abgelehnt (f1).");
              if (error >= 0 && chunk[error + 2] === 50) throw new Error("ST25: Druckauftrag abgelehnt (f2).");
            }
            chunk = chunk.subarray(-2);
            chunk = new Uint8Array([...chunk, ...await read()]);
            continue;
          }
          chunk = chunk.subarray(sectionStart);
          printoutStarted = true;
        }
        const end = chunk.indexOf(22);
        const data = end >= 0 ? chunk.subarray(0, end + 1) : chunk;
        if (data.length) {
          onData(data);
          bytesReceived += data.length;
        }
        if (end >= 0) {
          signal?.throwIfAborted();
          if (bytesReceived < 8) throw new Error("Der Automat hat keinen Ausdruck gesendet.");
          await writer.write(new Uint8Array([22]));
          onStatus("\xDCbertragung abgeschlossen und best\xE4tigt.");
          return;
        }
        chunk = await read();
      }
    } finally {
      signal?.removeEventListener("abort", cancelRead);
      try {
        await reader.cancel();
      } catch {
      } finally {
        reader.releaseLock();
        writer.releaseLock();
      }
    }
  }
  async function receiveAdpAccounting(port2, code, signal, timeoutMs = 5e3) {
    if (!/^[\x20-\x7e]{6}$/.test(code)) throw new Error("Der Kassiercode muss aus sechs ASCII-Zeichen bestehen.");
    if (!port2.readable || !port2.writable) throw new Error("Keine serielle Verbindung.");
    signal.throwIfAborted();
    const reader = port2.readable.getReader();
    const writer = port2.writable.getWriter();
    const cancel = () => {
      void reader.cancel().catch(() => {
      });
    };
    signal.addEventListener("abort", cancel, { once: true });
    const command = new TextEncoder().encode(code + "\r");
    const ack = Uint8Array.of(64);
    const report = [];
    let echoed = 0;
    let timer;
    try {
      await writer.write(Uint8Array.of(13));
      await new Promise((resolve) => setTimeout(resolve, 500));
      signal.throwIfAborted();
      await writer.write(command);
      while (true) {
        timer = setTimeout(cancel, timeoutMs);
        const { value, done } = await reader.read();
        clearTimeout(timer);
        signal.throwIfAborted();
        if (done) throw new Error("Kassenausdruck abgebrochen oder Zeitlimit erreicht.");
        for (const byte of value) {
          signal.throwIfAborted();
          if (echoed < command.length) {
            if (byte !== command[echoed++]) throw new Error("Unerwartetes Echo des Kassiercodes.");
            continue;
          }
          if (!report.length && byte !== 17) throw new Error("Ung\xFCltiger Beginn des Kassenausdrucks.");
          report.push(byte);
          await writer.write(ack);
          if (byte === 13 && report.at(-2) === 5) return Uint8Array.from(report);
        }
      }
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      reader.releaseLock();
      writer.releaseLock();
    }
  }

  // src/utils/adpSus.ts
  init_browser_buffer();
  var adpSusCommands = ["MILLIO", "RAMINI", "SECUR ", "CHIMIL", "ZUL_NR", "GRAFIK", "GRAEIN", "GRAAUS"];
  function buildAdpSusCommand(command) {
    if (!adpSusCommands.includes(command)) throw new Error("Unbekannter ADP-SuS-Befehl.");
    return new TextEncoder().encode("\x1BX" + command + "\n");
  }

  // src/druck.ts
  var port = null;
  var connectionAbort = null;
  var activeRead = null;
  var closing = null;
  var serviceReader = null;
  var logBuffer = [];
  var computerSession = null;
  var accountingBtn = document.getElementById("adpAccountingBtn");
  var accountingCode = document.getElementById("adpAccountingCode");
  var encoder = new TextEncoder();
  var logArea = document.getElementById("logArea");
  var sendCommandField = document.getElementById("sendCommandField");
  function lockDeviceSelection(locked) {
    document.querySelectorAll('input[name="size"]:not([data-untested])').forEach((r) => r.disabled = locked);
  }
  function selectedDevice() {
    return document.querySelector('input[name="size"]:checked').value;
  }
  function enableCommands(mode) {
    const allowed = abCheck();
    for (const [id, device] of Object.entries({
      sendBtn: "vdai",
      einsatBtn: "adp",
      bergBtn: "berg",
      adpaltOptions: "adpalt",
      adpAccountingBtn: "adpalt",
      adpsusOptions: "adpsus"
    })) {
      document.getElementById(id).disabled = !allowed || mode !== device;
    }
  }
  var replyController;
  var hideRawReply = false;
  var passiveChunks = [];
  var lastReceivedLine = -1;
  async function withReply(operation, privateReply = false) {
    const input = new ReadableStream({
      start(controller) {
        replyController = controller;
      },
      cancel() {
        replyController = void 0;
      }
    });
    hideRawReply = privateReply;
    try {
      return await operation(input);
    } finally {
      replyController = void 0;
      hideRawReply = false;
    }
  }
  function receiveData(mode, chunk) {
    replyController?.enqueue(chunk);
    if (hideRawReply) return;
    if (!replyController && ["adpalt", "bally", "berg"].includes(mode)) passiveChunks.push(chunk);
    const text = formatSerialTraffic(chunk);
    if (lastReceivedLine !== logBuffer.length - 1 || lastReceivedLine < 0) {
      log("Empfangen: " + text);
      lastReceivedLine = logBuffer.length - 1;
    } else {
      logBuffer[lastReceivedLine] += text;
      renderLog();
    }
  }
  function log(text) {
    const line = `[${(/* @__PURE__ */ new Date()).toISOString().substring(11, 19)}] ${text}`;
    logBuffer.push(line);
    renderLog();
  }
  function renderLog() {
    logArea.value = logBuffer.join("\n");
    logArea.scrollTop = logArea.scrollHeight;
  }
  function disconnectPort() {
    if (closing) return closing;
    const connectedPort = port;
    if (!connectedPort) return Promise.resolve();
    const disconnectBtn = document.getElementById("disconnectBtn");
    disconnectBtn.disabled = true;
    enableCommands("");
    accountingCode.value = accountingCode.defaultValue;
    connectionAbort?.abort();
    setComputerControls(false);
    closing = (async () => {
      try {
        await activeRead?.catch(() => {
        });
        await serviceReader?.stop();
        serviceReader = null;
        if (passiveChunks.length) {
          downloadResult(assembleChunks(passiveChunks, passiveChunks.reduce((n, chunk) => n + chunk.length, 0)));
          passiveChunks = [];
        }
        await connectedPort.close();
        port = null;
        connectionAbort = null;
        log("Verbindung geschlossen.");
        lockComputerSettings(false);
        const connectBtn = document.getElementById("connectBtn");
        connectBtn.disabled = false;
        setButtonState(connectBtn, "default");
        lockDeviceSelection(false);
      } catch (error) {
        log(`Fehler beim Schlie\xDFen des Ports: ${error}`);
        disconnectBtn.disabled = false;
      } finally {
        closing = null;
      }
    })();
    return closing;
  }
  function updateVdaiCode() {
    sendCommandField.value = buildVdaiCode({
      deleteData: document.getElementById("vdaiDelete").checked,
      accounting: document.querySelector('input[name="eg"]:checked')?.value ?? "",
      statistics: document.getElementById("vdaiStat").checked,
      lastCollections: document.getElementById("vdaiLast20").checked,
      copy: document.getElementById("vdaiCopy").checked,
      checksum: document.getElementById("vdaiCheck").checked
    });
  }
  function updateVisibility() {
    const selected = document.querySelector('input[name="size"]:checked')?.value;
    const computerReadout = document.getElementById("vdaiProtocol").value === "computer";
    document.getElementById("vdaiOptions").style.display = selected === "vdai" ? "block" : "none";
    document.getElementById("vdaiComputerOptions").hidden = !computerReadout;
    document.getElementById("vdaiPrinterOptions").hidden = computerReadout;
    document.getElementById("adpaltOptions").style.display = selected === "adpalt" ? "block" : "none";
    document.getElementById("adpsusOptions").style.display = selected === "adpsus" ? "block" : "none";
    document.getElementById("adp91Options").hidden = selected !== "adp";
    document.getElementById("bergOptions").hidden = selected !== "berg";
    document.getElementById("sendBtn").hidden = selected !== "vdai";
    document.getElementById("sendBtn").textContent = selected === "vdai" && computerReadout ? "Messung starten" : "Auslesen";
    const mode = document.getElementById("vdaiComputerConfig").value;
    document.getElementById("vdaiBookingControls").hidden = !["1", "2"].includes(mode);
    document.getElementById("vdaiReplyControls").hidden = mode !== "3";
    document.getElementById("vdaiModeHelp").textContent = {
      "1": "A: Testbuchungen an die interne Kontrolleinrichtung senden, ohne deren Speicher zu l\xF6schen.",
      "2": "A: Die Speicher der Kontrolleinrichtung werden beim Einstieg und beim Verlassen gel\xF6scht.",
      "3": "B: Die Spielsteuerung arbeitet mit dem Messcomputer als externer Kontrolleinrichtung. Anfragen manuell genehmigen oder ablehnen.",
      "4": "C: Buchungsanfragen, KE-Antworten und Geldspeicherst\xE4nde fortlaufend beobachten."
    }[mode] ?? "";
    updateBookingKind();
  }
  function lockComputerSettings(locked) {
    for (const id of ["vdaiProtocol", "vdaiComputerConfig", "vdaiComputerBaud"]) {
      document.getElementById(id).disabled = locked;
    }
  }
  function setComputerControls(ready) {
    document.getElementById("vdaiBookingControls").disabled = !ready;
    document.getElementById("vdaiReplyControls").disabled = true;
    document.getElementById("vdaiComputerStop").disabled = !ready;
    document.getElementById("vdaiBookingSend").disabled = !ready;
    if (!ready) computerSession = null;
  }
  function updateBookingKind() {
    const win = document.getElementById("vdaiBookingKind").value === "win";
    document.getElementById("vdaiBookingAmount").max = win ? "2999" : "299";
    const paused = document.getElementById("vdaiBookingPaused");
    paused.disabled = win;
    if (win) paused.checked = false;
  }
  async function sendComputerBooking() {
    if (!computerSession) return;
    try {
      const timeField = document.getElementById("vdaiBookingTime");
      const amountField = document.getElementById("vdaiBookingAmount");
      if (!timeField.reportValidity() || !amountField.reportValidity()) return;
      const input = timeField.value;
      const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d)0{0,2})?)?$/.exec(input);
      if (!match) throw new Error("Bitte einen Pr\xFCfzeitpunkt eingeben.");
      const timestamp = match[1].slice(-2) + match[2] + match[3] + match[4] + match[5] + (match[6] ?? "00") + (match[7] ?? "0");
      const record = buildVdaiBooking(
        document.getElementById("vdaiBookingKind").value,
        Number(amountField.value),
        timestamp,
        document.getElementById("vdaiBookingPaused").checked
      );
      await computerSession.sendBooking(record);
      log("Buchungsanfrage gesendet: " + record);
    } catch (error) {
      log(String(error));
    }
  }
  async function replyComputerBooking(allow) {
    try {
      if (!computerSession) return;
      await computerSession.reply(allow);
      log(allow ? "Buchung genehmigt." : "Buchung abgelehnt.");
    } catch (error) {
      log(String(error));
    }
  }
  var baudRateMap = {
    adpalt: 4800,
    adp: 4800,
    adpsus: 9600,
    bally: 110,
    berg: 110,
    vdai: 9600
  };
  async function sendSusCommand(command) {
    if (!port?.writable || closing || activeRead || !abCheck() || !document.querySelector('input[name="size"][value="adpsus"]:checked')) return;
    const fieldset = document.getElementById("adpsusOptions");
    fieldset.disabled = true;
    const operation = writeSerial(buildAdpSusCommand(command));
    activeRead = operation;
    try {
      await operation;
      log(`${command} gesendet.`);
    } catch (error) {
      log(`Fehler beim Senden: ${error}`);
    } finally {
      if (activeRead === operation) activeRead = null;
      fieldset.disabled = !port || !!closing || !!connectionAbort?.signal.aborted;
    }
  }
  function getSelectedBaudRate() {
    const selected = document.querySelector('input[name="size"]:checked')?.value;
    if (selected === "vdai" && document.getElementById("vdaiProtocol").value === "computer") {
      return Number(document.getElementById("vdaiComputerBaud").value);
    }
    return baudRateMap[selected] || 9600;
  }
  function selectedVdaiComputerReadout() {
    return document.querySelector('input[name="size"]:checked')?.value === "vdai" && document.getElementById("vdaiProtocol").value === "computer";
  }
  function writeSerial(data) {
    if (!port?.writable) return Promise.resolve();
    const writer = port.writable.getWriter();
    return writer.write(typeof data === "string" ? encoder.encode(data) : data).finally(() => writer.releaseLock());
  }
  function logReceivedData(data, label = "Ausgabe") {
    log(`--- ${label} ---`);
    log(formatVdaiPrintout(data));
    log(`--- Ende ---`);
    log(`Insgesamt ${data.length} Bytes empfangen.`);
  }
  async function runEinsatProtocol(input, signal) {
    if (!port?.writable || !port?.readable) return;
    const writer = port.writable.getWriter();
    const reader = input.getReader();
    const cancelRead = () => {
      void reader.cancel().catch(() => {
      });
    };
    signal.addEventListener("abort", cancelRead, { once: true });
    const chunks = [];
    let totalLength = 0;
    try {
      log("Sende Initialisierung...");
      await writer.write(encoder.encode("OKOKEINSAT"));
      log("Warte auf Handshake...");
      const { value: handshake } = await reader.read();
      signal.throwIfAborted();
      log(`Handshake erhalten: 0x${handshake[0].toString(16)}`);
      log("Sende Handshake-Best\xE4tigung...");
      await writer.write(encoder.encode("@"));
      log("Lese Daten...");
      while (true) {
        const { value: chunk, done } = await reader.read();
        signal.throwIfAborted();
        if (done) break;
        chunks.push(chunk);
        totalLength += chunk.length;
        for (let i = 0; i < chunk.length; i++) await writer.write(encoder.encode("@"));
      }
    } finally {
      signal.removeEventListener("abort", cancelRead);
      writer.releaseLock();
      reader.releaseLock();
      downloadResult(assembleChunks(chunks, totalLength));
    }
  }
  async function runRamset(action) {
    if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck() || selectedDevice() !== "adpalt") return;
    const address = document.getElementById("ramsetAddress").value.trim().toUpperCase();
    const dataField = document.getElementById("ramsetData");
    const data = dataField.value.trim().toUpperCase();
    const index = Number.parseInt(address, 16);
    if ((action === "read" || action === "write") && (!/^[0-9A-F]{2}$/.test(address) || index > 40)) {
      log("RAMSET: Der Index muss zwischen 00 und 28 liegen.");
      return;
    }
    if (action === "write") {
      if (!/^(?:[0-9A-F]{2}){1,15}$/.test(data)) {
        log("RAMSET: Bitte 1 bis 15 Bytes als Hex-Paare eingeben.");
        return;
      }
      if (!window.confirm(`RAM-Datensatz ${address} \xFCberschreiben? Das kann Einstellungen und Z\xE4hler ver\xE4ndern.`)) return;
    }
    const options = document.getElementById("adpaltOptions");
    const signal = connectionAbort.signal;
    options.disabled = true;
    log("GIRADA gestartet. Alle 41 Datens\xE4tze werden \xFCbertragen.");
    const operation = withReply((input) => transferRamset(
      input,
      writeSerial,
      signal,
      action === "write" ? { index, data } : void 0,
      (record) => log(record.startsWith("RAMSET0D") ? "RAMSET0D (ausgeblendet)" : record)
    ), true).then((records) => {
      if (action === "dump") {
        downloadBlob(new Blob([records.join("\r\n") + "\r\n"], { type: "text/plain" }), "ramset.txt");
        log("RAMSET-Dump gespeichert (41 Datens\xE4tze).");
      } else if (action === "display") {
        log("GIRADA abgeschlossen (41 Datens\xE4tze).");
      } else {
        dataField.value = records[index].slice(8);
        log("RAMSET " + address + (action === "write" ? " geschrieben und gepr\xFCft." : " gelesen."));
      }
    });
    activeRead = operation;
    try {
      await operation;
    } catch (error) {
      if (!signal.aborted) {
        log(String(error));
        activeRead = null;
        await disconnectPort();
      }
    } finally {
      if (activeRead === operation) activeRead = null;
      options.disabled = !port || !!closing;
    }
  }
  async function syncTime() {
    const timeInput = document.getElementById("adpaltTime");
    if (!timeInput.value) return;
    await sendCommand(buildAdpTime(new Date(timeInput.value)));
  }
  async function sendCommand(cmd) {
    if (!port?.writable || !connectionAbort || activeRead || closing || !abCheck() || selectedDevice() !== "adpalt") return;
    const signal = connectionAbort.signal;
    const options = document.getElementById("adpaltOptions");
    options.disabled = true;
    log(`Sende Befehl: ${cmd}`);
    const operation = withReply((input) => sendAdpService(
      input,
      writeSerial,
      signal,
      cmd,
      () => log("MILLIONENSPIEL gestartet. Warte auf Testberichte.")
    ));
    activeRead = operation;
    try {
      await operation;
      log(cmd === "MILLIONENSPIEL" ? "Testbericht abgeschlossen." : "Zeitbefehl best\xE4tigt.");
    } catch (e) {
      if (!signal.aborted) log(`Fehler beim Senden: ${e}`);
    } finally {
      if (activeRead === operation) activeRead = null;
      options.disabled = !port || !!closing;
    }
  }
  function setupEventListeners() {
    const inputIds = ["vdaiDelete", "vdaiStat", "vdaiLast20", "vdaiCopy", "vdaiCheck"];
    inputIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", updateVdaiCode);
      else console.warn(`Element ${id} not found.`);
    });
    document.querySelectorAll('input[name="eg"]').forEach((el) => {
      el.addEventListener("change", () => {
        updateVdaiCode();
      });
    });
    document.getElementsByName("size").forEach((el) => el.addEventListener("change", async () => {
      updateVisibility();
      if (!port || closing) return;
      const connectedPort = port;
      lockDeviceSelection(true);
      await disconnectPort();
      if (!port) await connect(connectedPort);
      else lockDeviceSelection(false);
    }));
    document.getElementById("vdaiProtocol").addEventListener("change", updateVisibility);
    document.getElementById("vdaiComputerConfig").addEventListener("change", updateVisibility);
    document.getElementById("vdaiBookingKind").addEventListener("change", updateBookingKind);
    document.getElementById("vdaiBookingSend").addEventListener("click", () => {
      void sendComputerBooking();
    });
    document.getElementById("vdaiReplyYes").addEventListener("click", () => {
      void replyComputerBooking(true);
    });
    document.getElementById("vdaiReplyNo").addEventListener("click", () => {
      void replyComputerBooking(false);
    });
    document.getElementById("vdaiComputerStop").addEventListener("click", () => {
      void disconnectPort();
    });
    document.getElementById("adpaltTimeBtn").addEventListener("click", syncTime);
    document.getElementById("ramsetDumpBtn").addEventListener("click", () => {
      void runRamset("dump");
    });
    document.getElementById("ramsetReadBtn").addEventListener("click", () => {
      void runRamset("read");
    });
    document.getElementById("ramsetWriteBtn").addEventListener("click", () => {
      void runRamset("write");
    });
    document.getElementById("giradaBtn").addEventListener("click", () => {
      void runRamset("display");
    });
    document.getElementById("milBtn").addEventListener("click", () => sendCommand("MILLIONENSPIEL"));
    document.getElementById("disconnectBtn").addEventListener("click", () => {
      void disconnectPort();
    });
    document.getElementById("susMillioBtn").addEventListener("click", () => {
      void sendSusCommand("MILLIO");
    });
    document.getElementById("susRaminiBtn").addEventListener("click", () => {
      void sendSusCommand("RAMINI");
    });
    document.getElementById("susSecurBtn").addEventListener("click", () => {
      void sendSusCommand("SECUR ");
    });
    document.getElementById("susChimilBtn").addEventListener("click", () => {
      void sendSusCommand("CHIMIL");
    });
    document.getElementById("susZulNrBtn").addEventListener("click", () => {
      void sendSusCommand("ZUL_NR");
    });
    document.getElementById("susGrafikBtn").addEventListener("click", () => {
      void sendSusCommand("GRAFIK");
    });
    document.getElementById("susGraeinBtn").addEventListener("click", () => {
      void sendSusCommand("GRAEIN");
    });
    document.getElementById("susGraausBtn").addEventListener("click", () => {
      void sendSusCommand("GRAAUS");
    });
    document.getElementById("connectBtn").addEventListener("click", () => {
      void connect();
    });
    async function connect(existing) {
      if (document.querySelector('input[name="size"][data-untested]:checked')) return;
      const connectBtn = document.getElementById("connectBtn");
      lockDeviceSelection(true);
      enableCommands("");
      lockComputerSettings(true);
      connectBtn.disabled = true;
      try {
        if (!existing) log("Serieller Port anfordern...");
        port = existing ?? await navigator.serial.requestPort();
        const mode = selectedDevice();
        updateVisibility();
        const baudRate = getSelectedBaudRate();
        log(`Port \xF6ffnen (${baudRate} baud)...`);
        const computerReadout = selectedVdaiComputerReadout();
        await port.open({
          baudRate,
          dataBits: computerReadout || selectedLegacyPrinter() ? 7 : 8,
          stopBits: 1,
          parity: computerReadout ? "even" : "none"
        });
        connectionAbort = new AbortController();
        serviceReader = readLoop(port, (chunk) => receiveData(mode, chunk), (error) => {
          replyController?.error(error);
          replyController = void 0;
          log(`Fehler beim Empfang: ${error}`);
        }, () => {
          if (replyController) replyController.close();
          else void disconnectPort();
        });
        enableCommands(mode);
        lockDeviceSelection(false);
        connectBtn.disabled = true;
        document.getElementById("disconnectBtn").disabled = false;
        setButtonState(connectBtn, "success");
        log("Verbindung hergestellt.");
      } catch (error) {
        port = null;
        lockComputerSettings(false);
        connectBtn.disabled = false;
        log(`Fehler: ${error}`);
        setButtonState(connectBtn, "failure");
        lockDeviceSelection(false);
      }
    }
    accountingBtn.addEventListener("click", () => {
      void startRead("adpalt");
    });
    document.getElementById("einsatBtn").addEventListener("click", () => {
      void startRead("adp");
    });
    document.getElementById("bergBtn").addEventListener("click", () => {
      void startRead("berg");
    });
    document.getElementById("sendBtn").addEventListener("click", () => {
      void startRead("vdai");
    });
    async function startRead(mode) {
      if (!port?.writable || !connectionAbort || closing || activeRead || !abCheck() || mode !== selectedDevice()) return;
      const signal = connectionAbort.signal;
      const accounting = mode === "adpalt";
      if (accounting) {
        if (accountingBtn.disabled || !abCheck()) return;
        if (!/^[\x20-\x7e]{6}$/.test(accountingCode.value)) {
          log("Der Kassiercode muss aus sechs ASCII-Zeichen bestehen.");
          accountingCode.focus();
          return;
        }
        if (!window.confirm("Kassenausdruck starten? Dabei k\xF6nnen Abrechnungsz\xE4hler zur\xFCckgesetzt werden.")) return;
      }
      enableCommands("");
      const sendBtn = document.getElementById("sendBtn");
      setButtonState(sendBtn, "default");
      try {
        if (accounting) {
          log("Kassenausdruck wird angefordert...");
          const writable = port.writable;
          activeRead = withReply((readable) => receiveAdpAccounting(
            { readable, writable },
            accountingCode.value,
            signal
          ), true).then((data) => {
            logReceivedData(data, "Kassenausdruck");
            downloadResult(data);
          });
          accountingCode.value = accountingCode.defaultValue;
        } else if (mode === "adp") {
          activeRead = withReply((input) => runEinsatProtocol(input, signal));
        } else if (mode === "vdai") {
          activeRead = withReply((input) => selectedVdaiComputerReadout() ? readComputerOutput(input, signal) : readPrintOutput(input, signal));
        } else {
          activeRead = withReply((input) => readBergmannOutput(input, signal));
        }
        await activeRead;
        setButtonState(sendBtn, "success");
      } catch (error) {
        if (signal.aborted) {
          log("Auslesen abgebrochen.");
          setButtonState(sendBtn, "default");
        } else {
          log(`Fehler beim Auslesen: ${error}`);
          setButtonState(sendBtn, "failure");
        }
      } finally {
        await disconnectPort();
        activeRead = null;
      }
    }
  }
  async function readPrintOutput(input, signal) {
    if (!port) return;
    const chunks = [];
    let totalLength = 0;
    let complete = false;
    try {
      await receiveVdaiPrintout({ readable: input, writable: port.writable }, sendCommandField.value, (chunk) => {
        chunks.push(chunk);
        totalLength += chunk.length;
      }, log, 5e3, signal);
      complete = true;
    } finally {
      if (totalLength) {
        const fullData = assembleChunks(chunks, totalLength);
        logReceivedData(fullData, complete ? "Ausdruck" : "Unvollst\xE4ndiger Ausdruck");
        downloadResult(fullData);
      }
    }
  }
  async function readComputerOutput(input, signal) {
    if (!port) return;
    const chunks = [];
    let totalLength = 0;
    let complete = false;
    const configuration = document.getElementById("vdaiComputerConfig").value;
    document.getElementById("vdaiComputerStop").disabled = false;
    const traffic = document.getElementById("vdaiComputerTraffic");
    traffic.textContent = "";
    try {
      await receiveVdaiComputerReadout({ readable: input, writable: port.writable }, configuration, (chunk) => {
        traffic.textContent = (traffic.textContent + formatVdaiComputerReadout(chunk) + "\n").slice(-2e4);
        traffic.scrollTop = traffic.scrollHeight;
      }, (text) => {
        log(text);
        document.getElementById("vdaiComputerStatus").textContent = text;
      }, 5e3, signal, {
        onReceive: (chunk) => {
          chunks.push(chunk);
          totalLength += chunk.length;
        },
        onReady: (session) => {
          computerSession = session;
          setComputerControls(true);
        },
        onAwaitingAnswer: (waiting) => {
          document.getElementById("vdaiBookingSend").disabled = waiting;
        },
        onBooking: (record) => {
          document.getElementById("vdaiPendingBooking").textContent = record ?? "Keine offene Anfrage.";
          document.getElementById("vdaiReplyControls").disabled = !record;
        }
      });
      complete = true;
    } finally {
      setComputerControls(false);
      if (complete) document.getElementById("vdaiComputerStatus").textContent = "Messung beendet.";
      if (totalLength) {
        const fullData = assembleChunks(chunks, totalLength);
        log(`--- ${complete ? "VDAI-Messrechner-Ausgabe" : "Unvollst\xE4ndige VDAI-Messrechner-Ausgabe"} ---`);
        log(formatVdaiComputerReadout(fullData));
        log(`--- Ende ---`);
        log(`Insgesamt ${fullData.length} Bytes empfangen.`);
        downloadBlob(
          new Blob([fullData.buffer], { type: "application/octet-stream" }),
          `messcomputer_${(/* @__PURE__ */ new Date()).toISOString().substring(0, 10)}.bin`
        );
      }
    }
  }
  function selectedLegacyPrinter() {
    return !!document.querySelector('input[name="size"]:checked[value="bally"], input[name="size"]:checked[value="berg"]');
  }
  async function readBergmannOutput(input, signal) {
    if (!port?.readable) return;
    const reader = input.getReader();
    const cancelRead = () => {
      void reader.cancel().catch(() => {
      });
    };
    signal.addEventListener("abort", cancelRead, { once: true });
    const chunks = [];
    let totalLength = 0;
    log("Warte auf Druckerausgabe...");
    try {
      await port.setSignals?.({ dataTerminalReady: false });
      signal.throwIfAborted();
      await port.setSignals?.({ dataTerminalReady: true });
      signal.throwIfAborted();
      while (true) {
        let timer;
        try {
          const result = await Promise.race([
            reader.read(),
            new Promise((resolve) => {
              timer = setTimeout(() => resolve(null), 5e3);
            })
          ]);
          signal.throwIfAborted();
          if (!result || result.done) break;
          chunks.push(result.value);
          totalLength += result.value.length;
        } finally {
          clearTimeout(timer);
        }
      }
      if (!totalLength) throw new Error("Keine Druckerausgabe empfangen.");
      const data = assembleChunks(chunks, totalLength);
      logReceivedData(data);
      downloadResult(data);
    } finally {
      signal.removeEventListener("abort", cancelRead);
      try {
        await reader.cancel();
      } finally {
        reader.releaseLock();
        await port.setSignals?.({ dataTerminalReady: false });
      }
    }
  }
  function downloadResult(data) {
    if (data.length < 8) return;
    downloadBlob(new Blob([data.buffer], { type: "text/plain; charset=iso-8859-1" }), `vdai_${(/* @__PURE__ */ new Date()).toISOString().substring(0, 10)}.txt`);
  }
  if (typeof window !== "undefined") {
    enableCommands("");
    updateVdaiCode();
    updateVisibility();
    setupEventListeners();
  }
})();
