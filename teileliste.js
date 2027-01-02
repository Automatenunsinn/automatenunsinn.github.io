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

  // src/teileliste.ts
  init_browser_buffer();
  function normalizeSearch(value) {
    return value.toLocaleLowerCase("de").replaceAll("\xDF", "ss").normalize("NFD").replace(/\p{M}/gu, "");
  }
  var filter = document.querySelector("#parts-filter");
  var query = document.querySelector("#parts-query");
  var results = document.querySelector("#parts-results");
  var rows = Array.from(document.querySelectorAll("#csv-table tbody tr"), (row) => {
    const values = Array.from(row.cells, (cell) => cell.textContent?.trim() ?? "");
    const identifiers = values.slice(1, 3).map((value) => value.replaceAll("/", ""));
    const text = normalizeSearch([...values, ...identifiers].join(" "));
    return { row, text, values };
  });
  function filterParts() {
    const terms = normalizeSearch(query.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const { row, text } of rows) {
      const matches = terms.every((term) => text.includes(term));
      row.hidden = !matches;
      if (matches) count++;
    }
    results.textContent = count === 0 ? "Keine passenden Teile gefunden." : `${count} von ${rows.length} Eintr\xE4gen`;
  }
  query.addEventListener("input", filterParts);
  window.addEventListener("pageshow", filterParts);
  filterParts();
  filter.hidden = false;
  var collator = new Intl.Collator("de", { numeric: true, sensitivity: "base" });
  var table = document.querySelector("#csv-table");
  var headers = table.querySelectorAll("thead th");
  headers.forEach((header, column) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-link p-0 text-reset fw-bold";
    button.textContent = header.textContent;
    header.replaceChildren(button);
    header.addEventListener("click", () => {
      const descending = header.getAttribute("aria-sort") === "ascending";
      headers.forEach((cell) => cell.removeAttribute("aria-sort"));
      header.setAttribute("aria-sort", descending ? "descending" : "ascending");
      rows.sort((a, b) => collator.compare(a.values[column], b.values[column]) * (descending ? -1 : 1));
      table.tBodies[0].append(...rows.map(({ row }) => row));
    });
  });
})();
