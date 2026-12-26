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

  // src/referenceSearch.ts
  init_browser_buffer();
  var search = document.querySelector("#reference-search");
  var query = document.querySelector("#reference-query");
  var results = document.querySelector("#reference-results");
  function normalize(value) {
    return value.toLocaleLowerCase("de").replaceAll("\xDF", "ss").normalize("NFD").replace(/\p{M}/gu, "").trim();
  }
  var tables = Array.from(document.querySelectorAll("[data-reference-table]"), (container) => ({
    container,
    rows: Array.from(container.querySelectorAll("tbody tr"), (row) => ({
      row,
      code: normalize(row.cells[0].textContent ?? "").replace(/\s+/g, ""),
      text: normalize(Array.from(row.cells, (cell) => cell.textContent?.trim()).join(" "))
    }))
  }));
  function filterEntries() {
    const value = normalize(query.value);
    const compact = value.replace(/\s+/g, "");
    const terms = value.split(/\s+/).filter(Boolean);
    const numericCode = /^\d+$/.test(compact);
    let count = 0;
    for (const { container, rows } of tables) {
      let tableCount = 0;
      for (const { row, code, text } of rows) {
        const matches = code === compact || !numericCode && terms.every((term) => text.includes(term));
        row.hidden = !matches;
        if (matches) tableCount++;
      }
      container.hidden = tableCount === 0;
      count += tableCount;
    }
    results.textContent = terms.length === 0 ? "" : count === 0 ? "Keine passenden Eintr\xE4ge gefunden." : count === 1 ? "1 Eintrag gefunden." : `${count} Eintr\xE4ge gefunden.`;
  }
  query.addEventListener("input", filterEntries);
  window.addEventListener("pageshow", filterEntries);
  filterEntries();
  search.hidden = false;
})();
