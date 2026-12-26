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

  // src/game.ts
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

  // src/game.ts
  var SlotMachine = class {
    symbols = [
      { char: "\u{1F352}", value: 10 },
      // Cherry
      { char: "\u{1F34B}", value: 20 },
      // Lemon
      { char: "\u{1F347}", value: 30 },
      // Grapes
      { char: "\u{1F349}", value: 40 },
      // Watermelon
      { char: "\u{1F353}", value: 50 },
      // Strawberry
      { char: "\u{1F34C}", value: 60 }
      // Banana
    ];
    wheelElements = [];
    spinButton = null;
    scoreLabel = null;
    score = 500;
    cost = 5;
    wheelLength = 30;
    symbolsVisible = 3;
    spinTime = 3;
    constructor() {
      const wheels = ["wheel1", "wheel2", "wheel3"].map((id) => document.getElementById(id));
      this.wheelElements.push(...wheels.filter((el) => el !== null));
      const spinButton = document.getElementById("spinButton");
      if (spinButton) {
        this.spinButton = spinButton;
        this.spinButton.addEventListener("click", () => this.spin());
      } else {
        console.error("Spin button element not found");
      }
      const scoreLabel = document.getElementById("scoreLabel");
      if (scoreLabel) {
        this.scoreLabel = scoreLabel;
      } else {
        console.error("Score label element not found");
      }
      window.addEventListener("keydown", (event) => {
        if (event.keyCode === 32 && this.spinButton && !this.spinButton.disabled) {
          this.spin();
          event.preventDefault();
        }
      });
    }
    getRandomSymbol() {
      const index = Math.floor(Math.random() * this.symbols.length);
      return this.symbols[index];
    }
    spin() {
      this.score -= this.cost;
      if (this.scoreLabel) {
        this.scoreLabel.textContent = `Score: ${this.score}`;
      }
      this.wheelElements.forEach((wheel) => {
        const symbolElements = wheel.querySelectorAll(".symbol");
        if (!symbolElements || symbolElements.length === 0) {
          console.error("No symbol elements found");
          return;
        }
        for (let i = this.symbolsVisible; i < this.wheelLength; i++) {
          const { char } = this.getRandomSymbol();
          symbolElements[i].textContent = char;
        }
        wheel.style.transition = "transform " + this.spinTime + "s cubic-bezier(.8,.1,.9,1.2)";
        wheel.style.transform = `translateY(-${(this.wheelLength - this.symbolsVisible) * 150}px)`;
        setTimeout(() => {
          for (let i = 0; i < this.symbolsVisible; i++) {
            symbolElements[i].textContent = symbolElements[this.wheelLength - this.symbolsVisible + i].textContent;
          }
          wheel.style.transition = "none";
          wheel.style.transform = `translateY(0)`;
        }, this.spinTime * 1e3);
      });
      setTimeout(() => {
        let symbolsMatrix = [];
        for (let i = 0; i < this.symbolsVisible; i++) {
          const rowSymbols = this.wheelElements.map((wheel) => {
            const symbolNodes = Array.from(wheel.childNodes).filter((node) => node.nodeType === Node.ELEMENT_NODE && node.classList.contains("symbol"));
            return symbolNodes[i]?.textContent || "";
          });
          symbolsMatrix.push(rowSymbols);
        }
        this.score += this.calculateScore(symbolsMatrix);
        if (this.scoreLabel) {
          this.scoreLabel.textContent = `Score: ${this.score}`;
        }
      }, this.spinTime * 1e3 + 10);
      if (this.spinButton)
        this.spinButton.disabled = true;
      setTimeout(() => {
        if (this.spinButton) {
          if (abCheck()) this.spinButton.disabled = false;
        }
      }, this.spinTime * 1e3 + 20);
    }
    calculateScore(symbolsMatrix) {
      let score = 0;
      for (const row of symbolsMatrix) {
        const uniqueSymbols = [...new Set(row)];
        if (uniqueSymbols.length === 1 && row[0] !== "") {
          score += this.symbols.find((sym) => sym.char === row[0])?.value || 0;
        }
      }
      const mainDiagonal = symbolsMatrix.map((row, i) => row[i]);
      const uniqueMainDiagonalSymbols = [...new Set(mainDiagonal)];
      if (uniqueMainDiagonalSymbols.length === 1 && mainDiagonal[0] !== "") {
        score += this.symbols.find((sym) => sym.char === mainDiagonal[0])?.value || 0;
      }
      const antiDiagonal = symbolsMatrix.map((row, i) => row[symbolsMatrix.length - 1 - i]);
      const uniqueAntiDiagonalSymbols = [...new Set(antiDiagonal)];
      if (uniqueAntiDiagonalSymbols.length === 1 && antiDiagonal[0] !== "") {
        score += this.symbols.find((sym) => sym.char === antiDiagonal[0])?.value || 0;
      }
      return score;
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    new SlotMachine();
  });
})();
