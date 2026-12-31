"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // scripts/browser-buffer.mjs
  var init_browser_buffer = __esm({
    "scripts/browser-buffer.mjs"() {
      "use strict";
    }
  });

  // node_modules/jsbarcode/bin/barcodes/Barcode.js
  var require_Barcode = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/Barcode.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      var Barcode = function Barcode2(data, options) {
        _classCallCheck(this, Barcode2);
        this.data = data;
        this.text = options.text || data;
        this.options = options;
      };
      exports.default = Barcode;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE39/index.js
  var require_CODE39 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE39/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.CODE39 = void 0;
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE39 = (function(_Barcode) {
        _inherits(CODE392, _Barcode);
        function CODE392(data, options) {
          _classCallCheck(this, CODE392);
          data = data.toUpperCase();
          if (options.mod43) {
            data += getCharacter(mod43checksum(data));
          }
          return _possibleConstructorReturn(this, (CODE392.__proto__ || Object.getPrototypeOf(CODE392)).call(this, data, options));
        }
        _createClass(CODE392, [{
          key: "encode",
          value: function encode() {
            var result = getEncoding("*");
            for (var i = 0; i < this.data.length; i++) {
              result += getEncoding(this.data[i]) + "0";
            }
            result += getEncoding("*");
            return {
              data: result,
              text: this.text
            };
          }
        }, {
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9A-Z\-\.\ \$\/\+\%]+$/) !== -1;
          }
        }]);
        return CODE392;
      })(_Barcode3.default);
      var characters = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "-", ".", " ", "$", "/", "+", "%", "*"];
      var encodings = [20957, 29783, 23639, 30485, 20951, 29813, 23669, 20855, 29789, 23645, 29975, 23831, 30533, 22295, 30149, 24005, 21623, 29981, 23837, 22301, 30023, 23879, 30545, 22343, 30161, 24017, 21959, 30065, 23921, 22385, 29015, 18263, 29141, 17879, 29045, 18293, 17783, 29021, 18269, 17477, 17489, 17681, 20753, 35770];
      function getEncoding(character) {
        return getBinary(characterValue(character));
      }
      function getBinary(characterValue2) {
        return encodings[characterValue2].toString(2);
      }
      function getCharacter(characterValue2) {
        return characters[characterValue2];
      }
      function characterValue(character) {
        return characters.indexOf(character);
      }
      function mod43checksum(data) {
        var checksum = 0;
        for (var i = 0; i < data.length; i++) {
          checksum += characterValue(data[i]);
        }
        checksum = checksum % 43;
        return checksum;
      }
      exports.CODE39 = CODE39;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/constants.js
  var require_constants = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/constants.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _SET_BY_CODE;
      function _defineProperty(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      var SET_A = exports.SET_A = 0;
      var SET_B = exports.SET_B = 1;
      var SET_C = exports.SET_C = 2;
      var SHIFT = exports.SHIFT = 98;
      var START_A = exports.START_A = 103;
      var START_B = exports.START_B = 104;
      var START_C = exports.START_C = 105;
      var MODULO = exports.MODULO = 103;
      var STOP = exports.STOP = 106;
      var FNC1 = exports.FNC1 = 207;
      var SET_BY_CODE = exports.SET_BY_CODE = (_SET_BY_CODE = {}, _defineProperty(_SET_BY_CODE, START_A, SET_A), _defineProperty(_SET_BY_CODE, START_B, SET_B), _defineProperty(_SET_BY_CODE, START_C, SET_C), _SET_BY_CODE);
      var SWAP = exports.SWAP = {
        101: SET_A,
        100: SET_B,
        99: SET_C
      };
      var A_START_CHAR = exports.A_START_CHAR = String.fromCharCode(208);
      var B_START_CHAR = exports.B_START_CHAR = String.fromCharCode(209);
      var C_START_CHAR = exports.C_START_CHAR = String.fromCharCode(210);
      var A_CHARS = exports.A_CHARS = "[\0-_\xC8-\xCF]";
      var B_CHARS = exports.B_CHARS = "[ -\x7F\xC8-\xCF]";
      var C_CHARS = exports.C_CHARS = "(\xCF*[0-9]{2}\xCF*)";
      var BARS = exports.BARS = [11011001100, 11001101100, 11001100110, 10010011e3, 10010001100, 10001001100, 10011001e3, 10011000100, 10001100100, 11001001e3, 11001000100, 11000100100, 10110011100, 10011011100, 10011001110, 10111001100, 10011101100, 10011100110, 11001110010, 11001011100, 11001001110, 11011100100, 11001110100, 11101101110, 11101001100, 11100101100, 11100100110, 11101100100, 11100110100, 11100110010, 11011011e3, 11011000110, 11000110110, 10100011e3, 10001011e3, 10001000110, 10110001e3, 10001101e3, 10001100010, 11010001e3, 11000101e3, 11000100010, 10110111e3, 10110001110, 10001101110, 10111011e3, 10111000110, 10001110110, 11101110110, 11010001110, 11000101110, 11011101e3, 11011100010, 11011101110, 11101011e3, 11101000110, 11100010110, 11101101e3, 11101100010, 11100011010, 11101111010, 11001000010, 11110001010, 1010011e4, 10100001100, 1001011e4, 10010000110, 10000101100, 10000100110, 1011001e4, 10110000100, 1001101e4, 10011000010, 10000110100, 10000110010, 11000010010, 1100101e4, 11110111010, 11000010100, 10001111010, 10100111100, 10010111100, 10010011110, 10111100100, 10011110100, 10011110010, 11110100100, 11110010100, 11110010010, 11011011110, 11011110110, 11110110110, 10101111e3, 10100011110, 10001011110, 10111101e3, 10111100010, 11110101e3, 11110100010, 10111011110, 10111101110, 11101011110, 11110101110, 11010000100, 1101001e4, 11010011100, 1100011101011];
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/CODE128.js
  var require_CODE128 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/CODE128.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      var _constants = require_constants();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE128 = (function(_Barcode) {
        _inherits(CODE1282, _Barcode);
        function CODE1282(data, options) {
          _classCallCheck(this, CODE1282);
          var _this = _possibleConstructorReturn(this, (CODE1282.__proto__ || Object.getPrototypeOf(CODE1282)).call(this, data.substring(1), options));
          _this.bytes = data.split("").map(function(char) {
            return char.charCodeAt(0);
          });
          return _this;
        }
        _createClass(CODE1282, [{
          key: "valid",
          value: function valid() {
            return /^[\x00-\x7F\xC8-\xD3]+$/.test(this.data);
          }
          // The public encoding function
        }, {
          key: "encode",
          value: function encode() {
            var bytes = this.bytes;
            var startIndex = bytes.shift() - 105;
            var startSet = _constants.SET_BY_CODE[startIndex];
            if (startSet === void 0) {
              throw new RangeError("The encoding does not start with a start character.");
            }
            if (this.shouldEncodeAsEan128() === true) {
              bytes.unshift(_constants.FNC1);
            }
            var encodingResult = CODE1282.next(bytes, 1, startSet);
            return {
              text: this.text === this.data ? this.text.replace(/[^\x20-\x7E]/g, "") : this.text,
              data: (
                // Add the start bits
                CODE1282.getBar(startIndex) + // Add the encoded bits
                encodingResult.result + // Add the checksum
                CODE1282.getBar((encodingResult.checksum + startIndex) % _constants.MODULO) + // Add the end bits
                CODE1282.getBar(_constants.STOP)
              )
            };
          }
          // GS1-128/EAN-128
        }, {
          key: "shouldEncodeAsEan128",
          value: function shouldEncodeAsEan128() {
            var isEAN128 = this.options.ean128 || false;
            if (typeof isEAN128 === "string") {
              isEAN128 = isEAN128.toLowerCase() === "true";
            }
            return isEAN128;
          }
          // Get a bar symbol by index
        }], [{
          key: "getBar",
          value: function getBar(index) {
            return _constants.BARS[index] ? _constants.BARS[index].toString() : "";
          }
          // Correct an index by a set and shift it from the bytes array
        }, {
          key: "correctIndex",
          value: function correctIndex(bytes, set) {
            if (set === _constants.SET_A) {
              var charCode = bytes.shift();
              return charCode < 32 ? charCode + 64 : charCode - 32;
            } else if (set === _constants.SET_B) {
              return bytes.shift() - 32;
            } else {
              return (bytes.shift() - 48) * 10 + bytes.shift() - 48;
            }
          }
        }, {
          key: "next",
          value: function next(bytes, pos, set) {
            if (!bytes.length) {
              return { result: "", checksum: 0 };
            }
            var nextCode = void 0, index = void 0;
            if (bytes[0] >= 200) {
              index = bytes.shift() - 105;
              var nextSet = _constants.SWAP[index];
              if (nextSet !== void 0) {
                nextCode = CODE1282.next(bytes, pos + 1, nextSet);
              } else {
                if ((set === _constants.SET_A || set === _constants.SET_B) && index === _constants.SHIFT) {
                  bytes[0] = set === _constants.SET_A ? bytes[0] > 95 ? bytes[0] - 96 : bytes[0] : bytes[0] < 32 ? bytes[0] + 96 : bytes[0];
                }
                nextCode = CODE1282.next(bytes, pos + 1, set);
              }
            } else {
              index = CODE1282.correctIndex(bytes, set);
              nextCode = CODE1282.next(bytes, pos + 1, set);
            }
            var enc = CODE1282.getBar(index);
            var weight = index * pos;
            return {
              result: enc + nextCode.result,
              checksum: weight + nextCode.checksum
            };
          }
        }]);
        return CODE1282;
      })(_Barcode3.default);
      exports.default = CODE128;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/auto.js
  var require_auto = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/auto.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _constants = require_constants();
      var matchSetALength = function matchSetALength2(string) {
        return string.match(new RegExp("^" + _constants.A_CHARS + "*"))[0].length;
      };
      var matchSetBLength = function matchSetBLength2(string) {
        return string.match(new RegExp("^" + _constants.B_CHARS + "*"))[0].length;
      };
      var matchSetC = function matchSetC2(string) {
        return string.match(new RegExp("^" + _constants.C_CHARS + "*"))[0];
      };
      function autoSelectFromAB(string, isA) {
        var ranges = isA ? _constants.A_CHARS : _constants.B_CHARS;
        var untilC = string.match(new RegExp("^(" + ranges + "+?)(([0-9]{2}){2,})([^0-9]|$)"));
        if (untilC) {
          return untilC[1] + String.fromCharCode(204) + autoSelectFromC(string.substring(untilC[1].length));
        }
        var chars = string.match(new RegExp("^" + ranges + "+"))[0];
        if (chars.length === string.length) {
          return string;
        }
        return chars + String.fromCharCode(isA ? 205 : 206) + autoSelectFromAB(string.substring(chars.length), !isA);
      }
      function autoSelectFromC(string) {
        var cMatch = matchSetC(string);
        var length = cMatch.length;
        if (length === string.length) {
          return string;
        }
        string = string.substring(length);
        var isA = matchSetALength(string) >= matchSetBLength(string);
        return cMatch + String.fromCharCode(isA ? 206 : 205) + autoSelectFromAB(string, isA);
      }
      exports.default = function(string) {
        var newString = void 0;
        var cLength = matchSetC(string).length;
        if (cLength >= 2) {
          newString = _constants.C_START_CHAR + autoSelectFromC(string);
        } else {
          var isA = matchSetALength(string) > matchSetBLength(string);
          newString = (isA ? _constants.A_START_CHAR : _constants.B_START_CHAR) + autoSelectFromAB(string, isA);
        }
        return newString.replace(
          /[\xCD\xCE]([^])[\xCD\xCE]/,
          // Any sequence between 205 and 206 characters
          function(match, char) {
            return String.fromCharCode(203) + char;
          }
        );
      };
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/CODE128_AUTO.js
  var require_CODE128_AUTO = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/CODE128_AUTO.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _CODE2 = require_CODE128();
      var _CODE3 = _interopRequireDefault(_CODE2);
      var _auto = require_auto();
      var _auto2 = _interopRequireDefault(_auto);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE128AUTO = (function(_CODE) {
        _inherits(CODE128AUTO2, _CODE);
        function CODE128AUTO2(data, options) {
          _classCallCheck(this, CODE128AUTO2);
          if (/^[\x00-\x7F\xC8-\xD3]+$/.test(data)) {
            var _this = _possibleConstructorReturn(this, (CODE128AUTO2.__proto__ || Object.getPrototypeOf(CODE128AUTO2)).call(this, (0, _auto2.default)(data), options));
          } else {
            var _this = _possibleConstructorReturn(this, (CODE128AUTO2.__proto__ || Object.getPrototypeOf(CODE128AUTO2)).call(this, data, options));
          }
          return _possibleConstructorReturn(_this);
        }
        return CODE128AUTO2;
      })(_CODE3.default);
      exports.default = CODE128AUTO;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/CODE128A.js
  var require_CODE128A = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/CODE128A.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _CODE2 = require_CODE128();
      var _CODE3 = _interopRequireDefault(_CODE2);
      var _constants = require_constants();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE128A = (function(_CODE) {
        _inherits(CODE128A2, _CODE);
        function CODE128A2(string, options) {
          _classCallCheck(this, CODE128A2);
          return _possibleConstructorReturn(this, (CODE128A2.__proto__ || Object.getPrototypeOf(CODE128A2)).call(this, _constants.A_START_CHAR + string, options));
        }
        _createClass(CODE128A2, [{
          key: "valid",
          value: function valid() {
            return new RegExp("^" + _constants.A_CHARS + "+$").test(this.data);
          }
        }]);
        return CODE128A2;
      })(_CODE3.default);
      exports.default = CODE128A;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/CODE128B.js
  var require_CODE128B = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/CODE128B.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _CODE2 = require_CODE128();
      var _CODE3 = _interopRequireDefault(_CODE2);
      var _constants = require_constants();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE128B = (function(_CODE) {
        _inherits(CODE128B2, _CODE);
        function CODE128B2(string, options) {
          _classCallCheck(this, CODE128B2);
          return _possibleConstructorReturn(this, (CODE128B2.__proto__ || Object.getPrototypeOf(CODE128B2)).call(this, _constants.B_START_CHAR + string, options));
        }
        _createClass(CODE128B2, [{
          key: "valid",
          value: function valid() {
            return new RegExp("^" + _constants.B_CHARS + "+$").test(this.data);
          }
        }]);
        return CODE128B2;
      })(_CODE3.default);
      exports.default = CODE128B;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/CODE128C.js
  var require_CODE128C = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/CODE128C.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _CODE2 = require_CODE128();
      var _CODE3 = _interopRequireDefault(_CODE2);
      var _constants = require_constants();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE128C = (function(_CODE) {
        _inherits(CODE128C2, _CODE);
        function CODE128C2(string, options) {
          _classCallCheck(this, CODE128C2);
          return _possibleConstructorReturn(this, (CODE128C2.__proto__ || Object.getPrototypeOf(CODE128C2)).call(this, _constants.C_START_CHAR + string, options));
        }
        _createClass(CODE128C2, [{
          key: "valid",
          value: function valid() {
            return new RegExp("^" + _constants.C_CHARS + "+$").test(this.data);
          }
        }]);
        return CODE128C2;
      })(_CODE3.default);
      exports.default = CODE128C;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE128/index.js
  var require_CODE1282 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE128/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.CODE128C = exports.CODE128B = exports.CODE128A = exports.CODE128 = void 0;
      var _CODE128_AUTO = require_CODE128_AUTO();
      var _CODE128_AUTO2 = _interopRequireDefault(_CODE128_AUTO);
      var _CODE128A = require_CODE128A();
      var _CODE128A2 = _interopRequireDefault(_CODE128A);
      var _CODE128B = require_CODE128B();
      var _CODE128B2 = _interopRequireDefault(_CODE128B);
      var _CODE128C = require_CODE128C();
      var _CODE128C2 = _interopRequireDefault(_CODE128C);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      exports.CODE128 = _CODE128_AUTO2.default;
      exports.CODE128A = _CODE128A2.default;
      exports.CODE128B = _CODE128B2.default;
      exports.CODE128C = _CODE128C2.default;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/constants.js
  var require_constants2 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/constants.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var SIDE_BIN = exports.SIDE_BIN = "101";
      var MIDDLE_BIN = exports.MIDDLE_BIN = "01010";
      var BINARIES = exports.BINARIES = {
        "L": [
          // The L (left) type of encoding
          "0001101",
          "0011001",
          "0010011",
          "0111101",
          "0100011",
          "0110001",
          "0101111",
          "0111011",
          "0110111",
          "0001011"
        ],
        "G": [
          // The G type of encoding
          "0100111",
          "0110011",
          "0011011",
          "0100001",
          "0011101",
          "0111001",
          "0000101",
          "0010001",
          "0001001",
          "0010111"
        ],
        "R": [
          // The R (right) type of encoding
          "1110010",
          "1100110",
          "1101100",
          "1000010",
          "1011100",
          "1001110",
          "1010000",
          "1000100",
          "1001000",
          "1110100"
        ],
        "O": [
          // The O (odd) encoding for UPC-E
          "0001101",
          "0011001",
          "0010011",
          "0111101",
          "0100011",
          "0110001",
          "0101111",
          "0111011",
          "0110111",
          "0001011"
        ],
        "E": [
          // The E (even) encoding for UPC-E
          "0100111",
          "0110011",
          "0011011",
          "0100001",
          "0011101",
          "0111001",
          "0000101",
          "0010001",
          "0001001",
          "0010111"
        ]
      };
      var EAN2_STRUCTURE = exports.EAN2_STRUCTURE = ["LL", "LG", "GL", "GG"];
      var EAN5_STRUCTURE = exports.EAN5_STRUCTURE = ["GGLLL", "GLGLL", "GLLGL", "GLLLG", "LGGLL", "LLGGL", "LLLGG", "LGLGL", "LGLLG", "LLGLG"];
      var EAN13_STRUCTURE = exports.EAN13_STRUCTURE = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/encoder.js
  var require_encoder = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/encoder.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _constants = require_constants2();
      var encode = function encode2(data, structure, separator) {
        var encoded = data.split("").map(function(val, idx) {
          return _constants.BINARIES[structure[idx]];
        }).map(function(val, idx) {
          return val ? val[data[idx]] : "";
        });
        if (separator) {
          var last = data.length - 1;
          encoded = encoded.map(function(val, idx) {
            return idx < last ? val + separator : val;
          });
        }
        return encoded.join("");
      };
      exports.default = encode;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN.js
  var require_EAN = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _constants = require_constants2();
      var _encoder = require_encoder();
      var _encoder2 = _interopRequireDefault(_encoder);
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var EAN = (function(_Barcode) {
        _inherits(EAN2, _Barcode);
        function EAN2(data, options) {
          _classCallCheck(this, EAN2);
          var _this = _possibleConstructorReturn(this, (EAN2.__proto__ || Object.getPrototypeOf(EAN2)).call(this, data, options));
          _this.fontSize = !options.flat && options.fontSize > options.width * 10 ? options.width * 10 : options.fontSize;
          _this.guardHeight = options.height + _this.fontSize / 2 + options.textMargin;
          return _this;
        }
        _createClass(EAN2, [{
          key: "encode",
          value: function encode() {
            return this.options.flat ? this.encodeFlat() : this.encodeGuarded();
          }
        }, {
          key: "leftText",
          value: function leftText(from, to) {
            return this.text.substr(from, to);
          }
        }, {
          key: "leftEncode",
          value: function leftEncode(data, structure) {
            return (0, _encoder2.default)(data, structure);
          }
        }, {
          key: "rightText",
          value: function rightText(from, to) {
            return this.text.substr(from, to);
          }
        }, {
          key: "rightEncode",
          value: function rightEncode(data, structure) {
            return (0, _encoder2.default)(data, structure);
          }
        }, {
          key: "encodeGuarded",
          value: function encodeGuarded() {
            var textOptions = { fontSize: this.fontSize };
            var guardOptions = { height: this.guardHeight };
            return [{ data: _constants.SIDE_BIN, options: guardOptions }, { data: this.leftEncode(), text: this.leftText(), options: textOptions }, { data: _constants.MIDDLE_BIN, options: guardOptions }, { data: this.rightEncode(), text: this.rightText(), options: textOptions }, { data: _constants.SIDE_BIN, options: guardOptions }];
          }
        }, {
          key: "encodeFlat",
          value: function encodeFlat() {
            var data = [_constants.SIDE_BIN, this.leftEncode(), _constants.MIDDLE_BIN, this.rightEncode(), _constants.SIDE_BIN];
            return {
              data: data.join(""),
              text: this.text
            };
          }
        }]);
        return EAN2;
      })(_Barcode3.default);
      exports.default = EAN;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN13.js
  var require_EAN13 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN13.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _get = function get(object, property, receiver) {
        if (object === null) object = Function.prototype;
        var desc = Object.getOwnPropertyDescriptor(object, property);
        if (desc === void 0) {
          var parent = Object.getPrototypeOf(object);
          if (parent === null) {
            return void 0;
          } else {
            return get(parent, property, receiver);
          }
        } else if ("value" in desc) {
          return desc.value;
        } else {
          var getter = desc.get;
          if (getter === void 0) {
            return void 0;
          }
          return getter.call(receiver);
        }
      };
      var _constants = require_constants2();
      var _EAN2 = require_EAN();
      var _EAN3 = _interopRequireDefault(_EAN2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var checksum = function checksum2(number) {
        var res = number.substr(0, 12).split("").map(function(n) {
          return +n;
        }).reduce(function(sum, a, idx) {
          return idx % 2 ? sum + a * 3 : sum + a;
        }, 0);
        return (10 - res % 10) % 10;
      };
      var EAN13 = (function(_EAN) {
        _inherits(EAN132, _EAN);
        function EAN132(data, options) {
          _classCallCheck(this, EAN132);
          if (data.search(/^[0-9]{12}$/) !== -1) {
            data += checksum(data);
          }
          var _this = _possibleConstructorReturn(this, (EAN132.__proto__ || Object.getPrototypeOf(EAN132)).call(this, data, options));
          _this.lastChar = options.lastChar;
          return _this;
        }
        _createClass(EAN132, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9]{13}$/) !== -1 && +this.data[12] === checksum(this.data);
          }
        }, {
          key: "leftText",
          value: function leftText() {
            return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "leftText", this).call(this, 1, 6);
          }
        }, {
          key: "leftEncode",
          value: function leftEncode() {
            var data = this.data.substr(1, 6);
            var structure = _constants.EAN13_STRUCTURE[this.data[0]];
            return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "leftEncode", this).call(this, data, structure);
          }
        }, {
          key: "rightText",
          value: function rightText() {
            return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "rightText", this).call(this, 7, 6);
          }
        }, {
          key: "rightEncode",
          value: function rightEncode() {
            var data = this.data.substr(7, 6);
            return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "rightEncode", this).call(this, data, "RRRRRR");
          }
          // The "standard" way of printing EAN13 barcodes with guard bars
        }, {
          key: "encodeGuarded",
          value: function encodeGuarded() {
            var data = _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "encodeGuarded", this).call(this);
            if (this.options.displayValue) {
              data.unshift({
                data: "000000000000",
                text: this.text.substr(0, 1),
                options: { textAlign: "left", fontSize: this.fontSize }
              });
              if (this.options.lastChar) {
                data.push({
                  data: "00"
                });
                data.push({
                  data: "00000",
                  text: this.options.lastChar,
                  options: { fontSize: this.fontSize }
                });
              }
            }
            return data;
          }
        }]);
        return EAN132;
      })(_EAN3.default);
      exports.default = EAN13;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN8.js
  var require_EAN8 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN8.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _get = function get(object, property, receiver) {
        if (object === null) object = Function.prototype;
        var desc = Object.getOwnPropertyDescriptor(object, property);
        if (desc === void 0) {
          var parent = Object.getPrototypeOf(object);
          if (parent === null) {
            return void 0;
          } else {
            return get(parent, property, receiver);
          }
        } else if ("value" in desc) {
          return desc.value;
        } else {
          var getter = desc.get;
          if (getter === void 0) {
            return void 0;
          }
          return getter.call(receiver);
        }
      };
      var _EAN2 = require_EAN();
      var _EAN3 = _interopRequireDefault(_EAN2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var checksum = function checksum2(number) {
        var res = number.substr(0, 7).split("").map(function(n) {
          return +n;
        }).reduce(function(sum, a, idx) {
          return idx % 2 ? sum + a : sum + a * 3;
        }, 0);
        return (10 - res % 10) % 10;
      };
      var EAN8 = (function(_EAN) {
        _inherits(EAN82, _EAN);
        function EAN82(data, options) {
          _classCallCheck(this, EAN82);
          if (data.search(/^[0-9]{7}$/) !== -1) {
            data += checksum(data);
          }
          return _possibleConstructorReturn(this, (EAN82.__proto__ || Object.getPrototypeOf(EAN82)).call(this, data, options));
        }
        _createClass(EAN82, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9]{8}$/) !== -1 && +this.data[7] === checksum(this.data);
          }
        }, {
          key: "leftText",
          value: function leftText() {
            return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "leftText", this).call(this, 0, 4);
          }
        }, {
          key: "leftEncode",
          value: function leftEncode() {
            var data = this.data.substr(0, 4);
            return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "leftEncode", this).call(this, data, "LLLL");
          }
        }, {
          key: "rightText",
          value: function rightText() {
            return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "rightText", this).call(this, 4, 4);
          }
        }, {
          key: "rightEncode",
          value: function rightEncode() {
            var data = this.data.substr(4, 4);
            return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "rightEncode", this).call(this, data, "RRRR");
          }
        }]);
        return EAN82;
      })(_EAN3.default);
      exports.default = EAN8;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN5.js
  var require_EAN5 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN5.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _constants = require_constants2();
      var _encoder = require_encoder();
      var _encoder2 = _interopRequireDefault(_encoder);
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var checksum = function checksum2(data) {
        var result = data.split("").map(function(n) {
          return +n;
        }).reduce(function(sum, a, idx) {
          return idx % 2 ? sum + a * 9 : sum + a * 3;
        }, 0);
        return result % 10;
      };
      var EAN5 = (function(_Barcode) {
        _inherits(EAN52, _Barcode);
        function EAN52(data, options) {
          _classCallCheck(this, EAN52);
          return _possibleConstructorReturn(this, (EAN52.__proto__ || Object.getPrototypeOf(EAN52)).call(this, data, options));
        }
        _createClass(EAN52, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9]{5}$/) !== -1;
          }
        }, {
          key: "encode",
          value: function encode() {
            var structure = _constants.EAN5_STRUCTURE[checksum(this.data)];
            return {
              data: "1011" + (0, _encoder2.default)(this.data, structure, "01"),
              text: this.text
            };
          }
        }]);
        return EAN52;
      })(_Barcode3.default);
      exports.default = EAN5;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN2.js
  var require_EAN2 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN2.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _constants = require_constants2();
      var _encoder = require_encoder();
      var _encoder2 = _interopRequireDefault(_encoder);
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var EAN2 = (function(_Barcode) {
        _inherits(EAN22, _Barcode);
        function EAN22(data, options) {
          _classCallCheck(this, EAN22);
          return _possibleConstructorReturn(this, (EAN22.__proto__ || Object.getPrototypeOf(EAN22)).call(this, data, options));
        }
        _createClass(EAN22, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9]{2}$/) !== -1;
          }
        }, {
          key: "encode",
          value: function encode() {
            var structure = _constants.EAN2_STRUCTURE[parseInt(this.data) % 4];
            return {
              // Start bits + Encode the two digits with 01 in between
              data: "1011" + (0, _encoder2.default)(this.data, structure, "01"),
              text: this.text
            };
          }
        }]);
        return EAN22;
      })(_Barcode3.default);
      exports.default = EAN2;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPC.js
  var require_UPC = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPC.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      exports.checksum = checksum;
      var _encoder = require_encoder();
      var _encoder2 = _interopRequireDefault(_encoder);
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var UPC = (function(_Barcode) {
        _inherits(UPC2, _Barcode);
        function UPC2(data, options) {
          _classCallCheck(this, UPC2);
          if (data.search(/^[0-9]{11}$/) !== -1) {
            data += checksum(data);
          }
          var _this = _possibleConstructorReturn(this, (UPC2.__proto__ || Object.getPrototypeOf(UPC2)).call(this, data, options));
          _this.displayValue = options.displayValue;
          if (options.fontSize > options.width * 10) {
            _this.fontSize = options.width * 10;
          } else {
            _this.fontSize = options.fontSize;
          }
          _this.guardHeight = options.height + _this.fontSize / 2 + options.textMargin;
          return _this;
        }
        _createClass(UPC2, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9]{12}$/) !== -1 && this.data[11] == checksum(this.data);
          }
        }, {
          key: "encode",
          value: function encode() {
            if (this.options.flat) {
              return this.flatEncoding();
            } else {
              return this.guardedEncoding();
            }
          }
        }, {
          key: "flatEncoding",
          value: function flatEncoding() {
            var result = "";
            result += "101";
            result += (0, _encoder2.default)(this.data.substr(0, 6), "LLLLLL");
            result += "01010";
            result += (0, _encoder2.default)(this.data.substr(6, 6), "RRRRRR");
            result += "101";
            return {
              data: result,
              text: this.text
            };
          }
        }, {
          key: "guardedEncoding",
          value: function guardedEncoding() {
            var result = [];
            if (this.displayValue) {
              result.push({
                data: "00000000",
                text: this.text.substr(0, 1),
                options: { textAlign: "left", fontSize: this.fontSize }
              });
            }
            result.push({
              data: "101" + (0, _encoder2.default)(this.data[0], "L"),
              options: { height: this.guardHeight }
            });
            result.push({
              data: (0, _encoder2.default)(this.data.substr(1, 5), "LLLLL"),
              text: this.text.substr(1, 5),
              options: { fontSize: this.fontSize }
            });
            result.push({
              data: "01010",
              options: { height: this.guardHeight }
            });
            result.push({
              data: (0, _encoder2.default)(this.data.substr(6, 5), "RRRRR"),
              text: this.text.substr(6, 5),
              options: { fontSize: this.fontSize }
            });
            result.push({
              data: (0, _encoder2.default)(this.data[11], "R") + "101",
              options: { height: this.guardHeight }
            });
            if (this.displayValue) {
              result.push({
                data: "00000000",
                text: this.text.substr(11, 1),
                options: { textAlign: "right", fontSize: this.fontSize }
              });
            }
            return result;
          }
        }]);
        return UPC2;
      })(_Barcode3.default);
      function checksum(number) {
        var result = 0;
        var i;
        for (i = 1; i < 11; i += 2) {
          result += parseInt(number[i]);
        }
        for (i = 0; i < 11; i += 2) {
          result += parseInt(number[i]) * 3;
        }
        return (10 - result % 10) % 10;
      }
      exports.default = UPC;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPCE.js
  var require_UPCE = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPCE.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _encoder = require_encoder();
      var _encoder2 = _interopRequireDefault(_encoder);
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      var _UPC = require_UPC();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var EXPANSIONS = ["XX00000XXX", "XX10000XXX", "XX20000XXX", "XXX00000XX", "XXXX00000X", "XXXXX00005", "XXXXX00006", "XXXXX00007", "XXXXX00008", "XXXXX00009"];
      var PARITIES = [["EEEOOO", "OOOEEE"], ["EEOEOO", "OOEOEE"], ["EEOOEO", "OOEEOE"], ["EEOOOE", "OOEEEO"], ["EOEEOO", "OEOOEE"], ["EOOEEO", "OEEOOE"], ["EOOOEE", "OEEEOO"], ["EOEOEO", "OEOEOE"], ["EOEOOE", "OEOEEO"], ["EOOEOE", "OEEOEO"]];
      var UPCE = (function(_Barcode) {
        _inherits(UPCE2, _Barcode);
        function UPCE2(data, options) {
          _classCallCheck(this, UPCE2);
          var _this = _possibleConstructorReturn(this, (UPCE2.__proto__ || Object.getPrototypeOf(UPCE2)).call(this, data, options));
          _this.isValid = false;
          if (data.search(/^[0-9]{6}$/) !== -1) {
            _this.middleDigits = data;
            _this.upcA = expandToUPCA(data, "0");
            _this.text = options.text || "" + _this.upcA[0] + data + _this.upcA[_this.upcA.length - 1];
            _this.isValid = true;
          } else if (data.search(/^[01][0-9]{7}$/) !== -1) {
            _this.middleDigits = data.substring(1, data.length - 1);
            _this.upcA = expandToUPCA(_this.middleDigits, data[0]);
            if (_this.upcA[_this.upcA.length - 1] === data[data.length - 1]) {
              _this.isValid = true;
            } else {
              return _possibleConstructorReturn(_this);
            }
          } else {
            return _possibleConstructorReturn(_this);
          }
          _this.displayValue = options.displayValue;
          if (options.fontSize > options.width * 10) {
            _this.fontSize = options.width * 10;
          } else {
            _this.fontSize = options.fontSize;
          }
          _this.guardHeight = options.height + _this.fontSize / 2 + options.textMargin;
          return _this;
        }
        _createClass(UPCE2, [{
          key: "valid",
          value: function valid() {
            return this.isValid;
          }
        }, {
          key: "encode",
          value: function encode() {
            if (this.options.flat) {
              return this.flatEncoding();
            } else {
              return this.guardedEncoding();
            }
          }
        }, {
          key: "flatEncoding",
          value: function flatEncoding() {
            var result = "";
            result += "101";
            result += this.encodeMiddleDigits();
            result += "010101";
            return {
              data: result,
              text: this.text
            };
          }
        }, {
          key: "guardedEncoding",
          value: function guardedEncoding() {
            var result = [];
            if (this.displayValue) {
              result.push({
                data: "00000000",
                text: this.text[0],
                options: { textAlign: "left", fontSize: this.fontSize }
              });
            }
            result.push({
              data: "101",
              options: { height: this.guardHeight }
            });
            result.push({
              data: this.encodeMiddleDigits(),
              text: this.text.substring(1, 7),
              options: { fontSize: this.fontSize }
            });
            result.push({
              data: "010101",
              options: { height: this.guardHeight }
            });
            if (this.displayValue) {
              result.push({
                data: "00000000",
                text: this.text[7],
                options: { textAlign: "right", fontSize: this.fontSize }
              });
            }
            return result;
          }
        }, {
          key: "encodeMiddleDigits",
          value: function encodeMiddleDigits() {
            var numberSystem = this.upcA[0];
            var checkDigit = this.upcA[this.upcA.length - 1];
            var parity = PARITIES[parseInt(checkDigit)][parseInt(numberSystem)];
            return (0, _encoder2.default)(this.middleDigits, parity);
          }
        }]);
        return UPCE2;
      })(_Barcode3.default);
      function expandToUPCA(middleDigits, numberSystem) {
        var lastUpcE = parseInt(middleDigits[middleDigits.length - 1]);
        var expansion = EXPANSIONS[lastUpcE];
        var result = "";
        var digitIndex = 0;
        for (var i = 0; i < expansion.length; i++) {
          var c = expansion[i];
          if (c === "X") {
            result += middleDigits[digitIndex++];
          } else {
            result += c;
          }
        }
        result = "" + numberSystem + result;
        return "" + result + (0, _UPC.checksum)(result);
      }
      exports.default = UPCE;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/EAN_UPC/index.js
  var require_EAN_UPC = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/EAN_UPC/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.UPCE = exports.UPC = exports.EAN2 = exports.EAN5 = exports.EAN8 = exports.EAN13 = void 0;
      var _EAN = require_EAN13();
      var _EAN2 = _interopRequireDefault(_EAN);
      var _EAN3 = require_EAN8();
      var _EAN4 = _interopRequireDefault(_EAN3);
      var _EAN5 = require_EAN5();
      var _EAN6 = _interopRequireDefault(_EAN5);
      var _EAN7 = require_EAN2();
      var _EAN8 = _interopRequireDefault(_EAN7);
      var _UPC = require_UPC();
      var _UPC2 = _interopRequireDefault(_UPC);
      var _UPCE = require_UPCE();
      var _UPCE2 = _interopRequireDefault(_UPCE);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      exports.EAN13 = _EAN2.default;
      exports.EAN8 = _EAN4.default;
      exports.EAN5 = _EAN6.default;
      exports.EAN2 = _EAN8.default;
      exports.UPC = _UPC2.default;
      exports.UPCE = _UPCE2.default;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/ITF/constants.js
  var require_constants3 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/ITF/constants.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var START_BIN = exports.START_BIN = "1010";
      var END_BIN = exports.END_BIN = "11101";
      var BINARIES = exports.BINARIES = ["00110", "10001", "01001", "11000", "00101", "10100", "01100", "00011", "10010", "01010"];
    }
  });

  // node_modules/jsbarcode/bin/barcodes/ITF/ITF.js
  var require_ITF = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/ITF/ITF.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _constants = require_constants3();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var ITF = (function(_Barcode) {
        _inherits(ITF2, _Barcode);
        function ITF2() {
          _classCallCheck(this, ITF2);
          return _possibleConstructorReturn(this, (ITF2.__proto__ || Object.getPrototypeOf(ITF2)).apply(this, arguments));
        }
        _createClass(ITF2, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^([0-9]{2})+$/) !== -1;
          }
        }, {
          key: "encode",
          value: function encode() {
            var _this2 = this;
            var encoded = this.data.match(/.{2}/g).map(function(pair) {
              return _this2.encodePair(pair);
            }).join("");
            return {
              data: _constants.START_BIN + encoded + _constants.END_BIN,
              text: this.text
            };
          }
          // Calculate the data of a number pair
        }, {
          key: "encodePair",
          value: function encodePair(pair) {
            var second = _constants.BINARIES[pair[1]];
            return _constants.BINARIES[pair[0]].split("").map(function(first, idx) {
              return (first === "1" ? "111" : "1") + (second[idx] === "1" ? "000" : "0");
            }).join("");
          }
        }]);
        return ITF2;
      })(_Barcode3.default);
      exports.default = ITF;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/ITF/ITF14.js
  var require_ITF14 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/ITF/ITF14.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _ITF2 = require_ITF();
      var _ITF3 = _interopRequireDefault(_ITF2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var checksum = function checksum2(data) {
        var res = data.substr(0, 13).split("").map(function(num) {
          return parseInt(num, 10);
        }).reduce(function(sum, n, idx) {
          return sum + n * (3 - idx % 2 * 2);
        }, 0);
        return Math.ceil(res / 10) * 10 - res;
      };
      var ITF14 = (function(_ITF) {
        _inherits(ITF142, _ITF);
        function ITF142(data, options) {
          _classCallCheck(this, ITF142);
          if (data.search(/^[0-9]{13}$/) !== -1) {
            data += checksum(data);
          }
          return _possibleConstructorReturn(this, (ITF142.__proto__ || Object.getPrototypeOf(ITF142)).call(this, data, options));
        }
        _createClass(ITF142, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9]{14}$/) !== -1 && +this.data[13] === checksum(this.data);
          }
        }]);
        return ITF142;
      })(_ITF3.default);
      exports.default = ITF14;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/ITF/index.js
  var require_ITF2 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/ITF/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.ITF14 = exports.ITF = void 0;
      var _ITF = require_ITF();
      var _ITF2 = _interopRequireDefault(_ITF);
      var _ITF3 = require_ITF14();
      var _ITF4 = _interopRequireDefault(_ITF3);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      exports.ITF = _ITF2.default;
      exports.ITF14 = _ITF4.default;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/MSI/MSI.js
  var require_MSI = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/MSI/MSI.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var MSI = (function(_Barcode) {
        _inherits(MSI2, _Barcode);
        function MSI2(data, options) {
          _classCallCheck(this, MSI2);
          return _possibleConstructorReturn(this, (MSI2.__proto__ || Object.getPrototypeOf(MSI2)).call(this, data, options));
        }
        _createClass(MSI2, [{
          key: "encode",
          value: function encode() {
            var ret = "110";
            for (var i = 0; i < this.data.length; i++) {
              var digit = parseInt(this.data[i]);
              var bin = digit.toString(2);
              bin = addZeroes(bin, 4 - bin.length);
              for (var b = 0; b < bin.length; b++) {
                ret += bin[b] == "0" ? "100" : "110";
              }
            }
            ret += "1001";
            return {
              data: ret,
              text: this.text
            };
          }
        }, {
          key: "valid",
          value: function valid() {
            return this.data.search(/^[0-9]+$/) !== -1;
          }
        }]);
        return MSI2;
      })(_Barcode3.default);
      function addZeroes(number, n) {
        for (var i = 0; i < n; i++) {
          number = "0" + number;
        }
        return number;
      }
      exports.default = MSI;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/MSI/checksums.js
  var require_checksums = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/MSI/checksums.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.mod10 = mod10;
      exports.mod11 = mod11;
      function mod10(number) {
        var sum = 0;
        for (var i = 0; i < number.length; i++) {
          var n = parseInt(number[i]);
          if ((i + number.length) % 2 === 0) {
            sum += n;
          } else {
            sum += n * 2 % 10 + Math.floor(n * 2 / 10);
          }
        }
        return (10 - sum % 10) % 10;
      }
      function mod11(number) {
        var sum = 0;
        var weights = [2, 3, 4, 5, 6, 7];
        for (var i = 0; i < number.length; i++) {
          var n = parseInt(number[number.length - 1 - i]);
          sum += weights[i % weights.length] * n;
        }
        return (11 - sum % 11) % 11;
      }
    }
  });

  // node_modules/jsbarcode/bin/barcodes/MSI/MSI10.js
  var require_MSI10 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/MSI/MSI10.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _MSI2 = require_MSI();
      var _MSI3 = _interopRequireDefault(_MSI2);
      var _checksums = require_checksums();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var MSI10 = (function(_MSI) {
        _inherits(MSI102, _MSI);
        function MSI102(data, options) {
          _classCallCheck(this, MSI102);
          return _possibleConstructorReturn(this, (MSI102.__proto__ || Object.getPrototypeOf(MSI102)).call(this, data + (0, _checksums.mod10)(data), options));
        }
        return MSI102;
      })(_MSI3.default);
      exports.default = MSI10;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/MSI/MSI11.js
  var require_MSI11 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/MSI/MSI11.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _MSI2 = require_MSI();
      var _MSI3 = _interopRequireDefault(_MSI2);
      var _checksums = require_checksums();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var MSI11 = (function(_MSI) {
        _inherits(MSI112, _MSI);
        function MSI112(data, options) {
          _classCallCheck(this, MSI112);
          return _possibleConstructorReturn(this, (MSI112.__proto__ || Object.getPrototypeOf(MSI112)).call(this, data + (0, _checksums.mod11)(data), options));
        }
        return MSI112;
      })(_MSI3.default);
      exports.default = MSI11;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/MSI/MSI1010.js
  var require_MSI1010 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/MSI/MSI1010.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _MSI2 = require_MSI();
      var _MSI3 = _interopRequireDefault(_MSI2);
      var _checksums = require_checksums();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var MSI1010 = (function(_MSI) {
        _inherits(MSI10102, _MSI);
        function MSI10102(data, options) {
          _classCallCheck(this, MSI10102);
          data += (0, _checksums.mod10)(data);
          data += (0, _checksums.mod10)(data);
          return _possibleConstructorReturn(this, (MSI10102.__proto__ || Object.getPrototypeOf(MSI10102)).call(this, data, options));
        }
        return MSI10102;
      })(_MSI3.default);
      exports.default = MSI1010;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/MSI/MSI1110.js
  var require_MSI1110 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/MSI/MSI1110.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _MSI2 = require_MSI();
      var _MSI3 = _interopRequireDefault(_MSI2);
      var _checksums = require_checksums();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var MSI1110 = (function(_MSI) {
        _inherits(MSI11102, _MSI);
        function MSI11102(data, options) {
          _classCallCheck(this, MSI11102);
          data += (0, _checksums.mod11)(data);
          data += (0, _checksums.mod10)(data);
          return _possibleConstructorReturn(this, (MSI11102.__proto__ || Object.getPrototypeOf(MSI11102)).call(this, data, options));
        }
        return MSI11102;
      })(_MSI3.default);
      exports.default = MSI1110;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/MSI/index.js
  var require_MSI2 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/MSI/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.MSI1110 = exports.MSI1010 = exports.MSI11 = exports.MSI10 = exports.MSI = void 0;
      var _MSI = require_MSI();
      var _MSI2 = _interopRequireDefault(_MSI);
      var _MSI3 = require_MSI10();
      var _MSI4 = _interopRequireDefault(_MSI3);
      var _MSI5 = require_MSI11();
      var _MSI6 = _interopRequireDefault(_MSI5);
      var _MSI7 = require_MSI1010();
      var _MSI8 = _interopRequireDefault(_MSI7);
      var _MSI9 = require_MSI1110();
      var _MSI10 = _interopRequireDefault(_MSI9);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      exports.MSI = _MSI2.default;
      exports.MSI10 = _MSI4.default;
      exports.MSI11 = _MSI6.default;
      exports.MSI1010 = _MSI8.default;
      exports.MSI1110 = _MSI10.default;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/pharmacode/index.js
  var require_pharmacode = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/pharmacode/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.pharmacode = void 0;
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var pharmacode = (function(_Barcode) {
        _inherits(pharmacode2, _Barcode);
        function pharmacode2(data, options) {
          _classCallCheck(this, pharmacode2);
          var _this = _possibleConstructorReturn(this, (pharmacode2.__proto__ || Object.getPrototypeOf(pharmacode2)).call(this, data, options));
          _this.number = parseInt(data, 10);
          return _this;
        }
        _createClass(pharmacode2, [{
          key: "encode",
          value: function encode() {
            var z = this.number;
            var result = "";
            while (!isNaN(z) && z != 0) {
              if (z % 2 === 0) {
                result = "11100" + result;
                z = (z - 2) / 2;
              } else {
                result = "100" + result;
                z = (z - 1) / 2;
              }
            }
            result = result.slice(0, -2);
            return {
              data: result,
              text: this.text
            };
          }
        }, {
          key: "valid",
          value: function valid() {
            return this.number >= 3 && this.number <= 131070;
          }
        }]);
        return pharmacode2;
      })(_Barcode3.default);
      exports.pharmacode = pharmacode;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/codabar/index.js
  var require_codabar = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/codabar/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.codabar = void 0;
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var codabar = (function(_Barcode) {
        _inherits(codabar2, _Barcode);
        function codabar2(data, options) {
          _classCallCheck(this, codabar2);
          if (data.search(/^[0-9\-\$\:\.\+\/]+$/) === 0) {
            data = "A" + data + "A";
          }
          var _this = _possibleConstructorReturn(this, (codabar2.__proto__ || Object.getPrototypeOf(codabar2)).call(this, data.toUpperCase(), options));
          _this.text = _this.options.text || _this.text.replace(/[A-D]/g, "");
          return _this;
        }
        _createClass(codabar2, [{
          key: "valid",
          value: function valid() {
            return this.data.search(/^[A-D][0-9\-\$\:\.\+\/]+[A-D]$/) !== -1;
          }
        }, {
          key: "encode",
          value: function encode() {
            var result = [];
            var encodings = this.getEncodings();
            for (var i = 0; i < this.data.length; i++) {
              result.push(encodings[this.data.charAt(i)]);
              if (i !== this.data.length - 1) {
                result.push("0");
              }
            }
            return {
              text: this.text,
              data: result.join("")
            };
          }
        }, {
          key: "getEncodings",
          value: function getEncodings() {
            return {
              "0": "101010011",
              "1": "101011001",
              "2": "101001011",
              "3": "110010101",
              "4": "101101001",
              "5": "110101001",
              "6": "100101011",
              "7": "100101101",
              "8": "100110101",
              "9": "110100101",
              "-": "101001101",
              "$": "101100101",
              ":": "1101011011",
              "/": "1101101011",
              ".": "1101101101",
              "+": "1011011011",
              "A": "1011001001",
              "B": "1001001011",
              "C": "1010010011",
              "D": "1010011001"
            };
          }
        }]);
        return codabar2;
      })(_Barcode3.default);
      exports.codabar = codabar;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE93/constants.js
  var require_constants4 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE93/constants.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var SYMBOLS = exports.SYMBOLS = [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
        "-",
        ".",
        " ",
        "$",
        "/",
        "+",
        "%",
        // Only used for csum and multi-symbols character encodings
        "($)",
        "(%)",
        "(/)",
        "(+)",
        // Start/Stop
        "\xFF"
      ];
      var BINARIES = exports.BINARIES = ["100010100", "101001000", "101000100", "101000010", "100101000", "100100100", "100100010", "101010000", "100010010", "100001010", "110101000", "110100100", "110100010", "110010100", "110010010", "110001010", "101101000", "101100100", "101100010", "100110100", "100011010", "101011000", "101001100", "101000110", "100101100", "100010110", "110110100", "110110010", "110101100", "110100110", "110010110", "110011010", "101101100", "101100110", "100110110", "100111010", "100101110", "111010100", "111010010", "111001010", "101101110", "101110110", "110101110", "100100110", "111011010", "111010110", "100110010", "101011110"];
      var MULTI_SYMBOLS = exports.MULTI_SYMBOLS = {
        "\0": ["(%)", "U"],
        "": ["($)", "A"],
        "": ["($)", "B"],
        "": ["($)", "C"],
        "": ["($)", "D"],
        "": ["($)", "E"],
        "": ["($)", "F"],
        "\x07": ["($)", "G"],
        "\b": ["($)", "H"],
        "	": ["($)", "I"],
        "\n": ["($)", "J"],
        "\v": ["($)", "K"],
        "\f": ["($)", "L"],
        "\r": ["($)", "M"],
        "": ["($)", "N"],
        "": ["($)", "O"],
        "": ["($)", "P"],
        "": ["($)", "Q"],
        "": ["($)", "R"],
        "": ["($)", "S"],
        "": ["($)", "T"],
        "": ["($)", "U"],
        "": ["($)", "V"],
        "": ["($)", "W"],
        "": ["($)", "X"],
        "": ["($)", "Y"],
        "": ["($)", "Z"],
        "\x1B": ["(%)", "A"],
        "": ["(%)", "B"],
        "": ["(%)", "C"],
        "": ["(%)", "D"],
        "": ["(%)", "E"],
        "!": ["(/)", "A"],
        '"': ["(/)", "B"],
        "#": ["(/)", "C"],
        "&": ["(/)", "F"],
        "'": ["(/)", "G"],
        "(": ["(/)", "H"],
        ")": ["(/)", "I"],
        "*": ["(/)", "J"],
        ",": ["(/)", "L"],
        ":": ["(/)", "Z"],
        ";": ["(%)", "F"],
        "<": ["(%)", "G"],
        "=": ["(%)", "H"],
        ">": ["(%)", "I"],
        "?": ["(%)", "J"],
        "@": ["(%)", "V"],
        "[": ["(%)", "K"],
        "\\": ["(%)", "L"],
        "]": ["(%)", "M"],
        "^": ["(%)", "N"],
        "_": ["(%)", "O"],
        "`": ["(%)", "W"],
        "a": ["(+)", "A"],
        "b": ["(+)", "B"],
        "c": ["(+)", "C"],
        "d": ["(+)", "D"],
        "e": ["(+)", "E"],
        "f": ["(+)", "F"],
        "g": ["(+)", "G"],
        "h": ["(+)", "H"],
        "i": ["(+)", "I"],
        "j": ["(+)", "J"],
        "k": ["(+)", "K"],
        "l": ["(+)", "L"],
        "m": ["(+)", "M"],
        "n": ["(+)", "N"],
        "o": ["(+)", "O"],
        "p": ["(+)", "P"],
        "q": ["(+)", "Q"],
        "r": ["(+)", "R"],
        "s": ["(+)", "S"],
        "t": ["(+)", "T"],
        "u": ["(+)", "U"],
        "v": ["(+)", "V"],
        "w": ["(+)", "W"],
        "x": ["(+)", "X"],
        "y": ["(+)", "Y"],
        "z": ["(+)", "Z"],
        "{": ["(%)", "P"],
        "|": ["(%)", "Q"],
        "}": ["(%)", "R"],
        "~": ["(%)", "S"],
        "\x7F": ["(%)", "T"]
      };
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE93/CODE93.js
  var require_CODE93 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE93/CODE93.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _constants = require_constants4();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE93 = (function(_Barcode) {
        _inherits(CODE932, _Barcode);
        function CODE932(data, options) {
          _classCallCheck(this, CODE932);
          return _possibleConstructorReturn(this, (CODE932.__proto__ || Object.getPrototypeOf(CODE932)).call(this, data, options));
        }
        _createClass(CODE932, [{
          key: "valid",
          value: function valid() {
            return /^[0-9A-Z\-. $/+%]+$/.test(this.data);
          }
        }, {
          key: "encode",
          value: function encode() {
            var symbols = this.data.split("").flatMap(function(c) {
              return _constants.MULTI_SYMBOLS[c] || c;
            });
            var encoded = symbols.map(function(s) {
              return CODE932.getEncoding(s);
            }).join("");
            var csumC = CODE932.checksum(symbols, 20);
            var csumK = CODE932.checksum(symbols.concat(csumC), 15);
            return {
              text: this.text,
              data: (
                // Add the start bits
                CODE932.getEncoding("\xFF") + // Add the encoded bits
                encoded + // Add the checksum
                CODE932.getEncoding(csumC) + CODE932.getEncoding(csumK) + // Add the stop bits
                CODE932.getEncoding("\xFF") + // Add the termination bit
                "1"
              )
            };
          }
          // Get the binary encoding of a symbol
        }], [{
          key: "getEncoding",
          value: function getEncoding(symbol) {
            return _constants.BINARIES[CODE932.symbolValue(symbol)];
          }
          // Get the symbol for a symbol value
        }, {
          key: "getSymbol",
          value: function getSymbol(symbolValue) {
            return _constants.SYMBOLS[symbolValue];
          }
          // Get the symbol value of a symbol
        }, {
          key: "symbolValue",
          value: function symbolValue(symbol) {
            return _constants.SYMBOLS.indexOf(symbol);
          }
          // Calculate a checksum symbol
        }, {
          key: "checksum",
          value: function checksum(symbols, maxWeight) {
            var csum = symbols.slice().reverse().reduce(function(sum, symbol, idx) {
              var weight = idx % maxWeight + 1;
              return sum + CODE932.symbolValue(symbol) * weight;
            }, 0);
            return CODE932.getSymbol(csum % 47);
          }
        }]);
        return CODE932;
      })(_Barcode3.default);
      exports.default = CODE93;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE93/CODE93FullASCII.js
  var require_CODE93FullASCII = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE93/CODE93FullASCII.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _CODE2 = require_CODE93();
      var _CODE3 = _interopRequireDefault(_CODE2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var CODE93FullASCII = (function(_CODE) {
        _inherits(CODE93FullASCII2, _CODE);
        function CODE93FullASCII2(data, options) {
          _classCallCheck(this, CODE93FullASCII2);
          return _possibleConstructorReturn(this, (CODE93FullASCII2.__proto__ || Object.getPrototypeOf(CODE93FullASCII2)).call(this, data, options));
        }
        _createClass(CODE93FullASCII2, [{
          key: "valid",
          value: function valid() {
            return /^[\x00-\x7f]+$/.test(this.data);
          }
        }]);
        return CODE93FullASCII2;
      })(_CODE3.default);
      exports.default = CODE93FullASCII;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/CODE93/index.js
  var require_CODE932 = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/CODE93/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.CODE93FullASCII = exports.CODE93 = void 0;
      var _CODE = require_CODE93();
      var _CODE2 = _interopRequireDefault(_CODE);
      var _CODE93FullASCII = require_CODE93FullASCII();
      var _CODE93FullASCII2 = _interopRequireDefault(_CODE93FullASCII);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      exports.CODE93 = _CODE2.default;
      exports.CODE93FullASCII = _CODE93FullASCII2.default;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/GenericBarcode/index.js
  var require_GenericBarcode = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/GenericBarcode/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.GenericBarcode = void 0;
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _Barcode2 = require_Barcode();
      var _Barcode3 = _interopRequireDefault(_Barcode2);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var GenericBarcode = (function(_Barcode) {
        _inherits(GenericBarcode2, _Barcode);
        function GenericBarcode2(data, options) {
          _classCallCheck(this, GenericBarcode2);
          return _possibleConstructorReturn(this, (GenericBarcode2.__proto__ || Object.getPrototypeOf(GenericBarcode2)).call(this, data, options));
        }
        _createClass(GenericBarcode2, [{
          key: "encode",
          value: function encode() {
            return {
              data: "10101010101010101010101010101010101010101",
              text: this.text
            };
          }
          // Resturn true/false if the string provided is valid for this encoder
        }, {
          key: "valid",
          value: function valid() {
            return true;
          }
        }]);
        return GenericBarcode2;
      })(_Barcode3.default);
      exports.GenericBarcode = GenericBarcode;
    }
  });

  // node_modules/jsbarcode/bin/barcodes/index.js
  var require_barcodes = __commonJS({
    "node_modules/jsbarcode/bin/barcodes/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _CODE = require_CODE39();
      var _CODE2 = require_CODE1282();
      var _EAN_UPC = require_EAN_UPC();
      var _ITF = require_ITF2();
      var _MSI = require_MSI2();
      var _pharmacode = require_pharmacode();
      var _codabar = require_codabar();
      var _CODE3 = require_CODE932();
      var _GenericBarcode = require_GenericBarcode();
      exports.default = {
        CODE39: _CODE.CODE39,
        CODE128: _CODE2.CODE128,
        CODE128A: _CODE2.CODE128A,
        CODE128B: _CODE2.CODE128B,
        CODE128C: _CODE2.CODE128C,
        EAN13: _EAN_UPC.EAN13,
        EAN8: _EAN_UPC.EAN8,
        EAN5: _EAN_UPC.EAN5,
        EAN2: _EAN_UPC.EAN2,
        UPC: _EAN_UPC.UPC,
        UPCE: _EAN_UPC.UPCE,
        ITF14: _ITF.ITF14,
        ITF: _ITF.ITF,
        MSI: _MSI.MSI,
        MSI10: _MSI.MSI10,
        MSI11: _MSI.MSI11,
        MSI1010: _MSI.MSI1010,
        MSI1110: _MSI.MSI1110,
        pharmacode: _pharmacode.pharmacode,
        codabar: _codabar.codabar,
        CODE93: _CODE3.CODE93,
        CODE93FullASCII: _CODE3.CODE93FullASCII,
        GenericBarcode: _GenericBarcode.GenericBarcode
      };
    }
  });

  // node_modules/jsbarcode/bin/help/merge.js
  var require_merge = __commonJS({
    "node_modules/jsbarcode/bin/help/merge.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _extends = Object.assign || function(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i];
          for (var key in source) {
            if (Object.prototype.hasOwnProperty.call(source, key)) {
              target[key] = source[key];
            }
          }
        }
        return target;
      };
      exports.default = function(old, replaceObj) {
        return _extends({}, old, replaceObj);
      };
    }
  });

  // node_modules/jsbarcode/bin/help/linearizeEncodings.js
  var require_linearizeEncodings = __commonJS({
    "node_modules/jsbarcode/bin/help/linearizeEncodings.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.default = linearizeEncodings;
      function linearizeEncodings(encodings) {
        var linearEncodings = [];
        function nextLevel(encoded) {
          if (Array.isArray(encoded)) {
            for (var i = 0; i < encoded.length; i++) {
              nextLevel(encoded[i]);
            }
          } else {
            encoded.text = encoded.text || "";
            encoded.data = encoded.data || "";
            linearEncodings.push(encoded);
          }
        }
        nextLevel(encodings);
        return linearEncodings;
      }
    }
  });

  // node_modules/jsbarcode/bin/help/fixOptions.js
  var require_fixOptions = __commonJS({
    "node_modules/jsbarcode/bin/help/fixOptions.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.default = fixOptions;
      function fixOptions(options) {
        options.marginTop = options.marginTop || options.margin;
        options.marginBottom = options.marginBottom || options.margin;
        options.marginRight = options.marginRight || options.margin;
        options.marginLeft = options.marginLeft || options.margin;
        return options;
      }
    }
  });

  // node_modules/jsbarcode/bin/help/optionsFromStrings.js
  var require_optionsFromStrings = __commonJS({
    "node_modules/jsbarcode/bin/help/optionsFromStrings.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.default = optionsFromStrings;
      function optionsFromStrings(options) {
        var intOptions = ["width", "height", "textMargin", "fontSize", "margin", "marginTop", "marginBottom", "marginLeft", "marginRight"];
        for (var intOption in intOptions) {
          if (intOptions.hasOwnProperty(intOption)) {
            intOption = intOptions[intOption];
            if (typeof options[intOption] === "string") {
              options[intOption] = parseInt(options[intOption], 10);
            }
          }
        }
        if (typeof options["displayValue"] === "string") {
          options["displayValue"] = options["displayValue"] != "false";
        }
        return options;
      }
    }
  });

  // node_modules/jsbarcode/bin/options/defaults.js
  var require_defaults = __commonJS({
    "node_modules/jsbarcode/bin/options/defaults.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var defaults = {
        width: 2,
        height: 100,
        format: "auto",
        displayValue: true,
        fontOptions: "",
        font: "monospace",
        text: void 0,
        textAlign: "center",
        textPosition: "bottom",
        textMargin: 2,
        fontSize: 20,
        background: "#ffffff",
        lineColor: "#000000",
        margin: 10,
        marginTop: void 0,
        marginBottom: void 0,
        marginLeft: void 0,
        marginRight: void 0,
        valid: function valid() {
        }
      };
      exports.default = defaults;
    }
  });

  // node_modules/jsbarcode/bin/help/getOptionsFromElement.js
  var require_getOptionsFromElement = __commonJS({
    "node_modules/jsbarcode/bin/help/getOptionsFromElement.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _optionsFromStrings = require_optionsFromStrings();
      var _optionsFromStrings2 = _interopRequireDefault(_optionsFromStrings);
      var _defaults = require_defaults();
      var _defaults2 = _interopRequireDefault(_defaults);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function getOptionsFromElement(element) {
        var options = {};
        for (var property in _defaults2.default) {
          if (_defaults2.default.hasOwnProperty(property)) {
            if (element.hasAttribute("jsbarcode-" + property.toLowerCase())) {
              options[property] = element.getAttribute("jsbarcode-" + property.toLowerCase());
            }
            if (element.hasAttribute("data-" + property.toLowerCase())) {
              options[property] = element.getAttribute("data-" + property.toLowerCase());
            }
          }
        }
        options["value"] = element.getAttribute("jsbarcode-value") || element.getAttribute("data-value");
        options = (0, _optionsFromStrings2.default)(options);
        return options;
      }
      exports.default = getOptionsFromElement;
    }
  });

  // node_modules/jsbarcode/bin/renderers/shared.js
  var require_shared = __commonJS({
    "node_modules/jsbarcode/bin/renderers/shared.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      exports.getTotalWidthOfEncodings = exports.calculateEncodingAttributes = exports.getBarcodePadding = exports.getEncodingHeight = exports.getMaximumHeightOfEncodings = void 0;
      var _merge = require_merge();
      var _merge2 = _interopRequireDefault(_merge);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function getEncodingHeight(encoding, options) {
        return options.height + (options.displayValue && encoding.text.length > 0 ? options.fontSize + options.textMargin : 0) + options.marginTop + options.marginBottom;
      }
      function getBarcodePadding(textWidth, barcodeWidth, options) {
        if (options.displayValue && barcodeWidth < textWidth) {
          if (options.textAlign == "center") {
            return Math.floor((textWidth - barcodeWidth) / 2);
          } else if (options.textAlign == "left") {
            return 0;
          } else if (options.textAlign == "right") {
            return Math.floor(textWidth - barcodeWidth);
          }
        }
        return 0;
      }
      function calculateEncodingAttributes(encodings, barcodeOptions, context) {
        for (var i = 0; i < encodings.length; i++) {
          var encoding = encodings[i];
          var options = (0, _merge2.default)(barcodeOptions, encoding.options);
          var textWidth;
          if (options.displayValue) {
            textWidth = messureText(encoding.text, options, context);
          } else {
            textWidth = 0;
          }
          var barcodeWidth = encoding.data.length * options.width;
          encoding.width = Math.ceil(Math.max(textWidth, barcodeWidth));
          encoding.height = getEncodingHeight(encoding, options);
          encoding.barcodePadding = getBarcodePadding(textWidth, barcodeWidth, options);
        }
      }
      function getTotalWidthOfEncodings(encodings) {
        var totalWidth = 0;
        for (var i = 0; i < encodings.length; i++) {
          totalWidth += encodings[i].width;
        }
        return totalWidth;
      }
      function getMaximumHeightOfEncodings(encodings) {
        var maxHeight = 0;
        for (var i = 0; i < encodings.length; i++) {
          if (encodings[i].height > maxHeight) {
            maxHeight = encodings[i].height;
          }
        }
        return maxHeight;
      }
      function messureText(string, options, context) {
        var ctx;
        if (context) {
          ctx = context;
        } else if (typeof document !== "undefined") {
          ctx = document.createElement("canvas").getContext("2d");
        } else {
          return 0;
        }
        ctx.font = options.fontOptions + " " + options.fontSize + "px " + options.font;
        var measureTextResult = ctx.measureText(string);
        if (!measureTextResult) {
          return 0;
        }
        var size = measureTextResult.width;
        return size;
      }
      exports.getMaximumHeightOfEncodings = getMaximumHeightOfEncodings;
      exports.getEncodingHeight = getEncodingHeight;
      exports.getBarcodePadding = getBarcodePadding;
      exports.calculateEncodingAttributes = calculateEncodingAttributes;
      exports.getTotalWidthOfEncodings = getTotalWidthOfEncodings;
    }
  });

  // node_modules/jsbarcode/bin/renderers/canvas.js
  var require_canvas = __commonJS({
    "node_modules/jsbarcode/bin/renderers/canvas.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _merge = require_merge();
      var _merge2 = _interopRequireDefault(_merge);
      var _shared = require_shared();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      var CanvasRenderer = (function() {
        function CanvasRenderer2(canvas, encodings, options) {
          _classCallCheck(this, CanvasRenderer2);
          this.canvas = canvas;
          this.encodings = encodings;
          this.options = options;
        }
        _createClass(CanvasRenderer2, [{
          key: "render",
          value: function render() {
            if (!this.canvas.getContext) {
              throw new Error("The browser does not support canvas.");
            }
            this.prepareCanvas();
            for (var i = 0; i < this.encodings.length; i++) {
              var encodingOptions = (0, _merge2.default)(this.options, this.encodings[i].options);
              this.drawCanvasBarcode(encodingOptions, this.encodings[i]);
              this.drawCanvasText(encodingOptions, this.encodings[i]);
              this.moveCanvasDrawing(this.encodings[i]);
            }
            this.restoreCanvas();
          }
        }, {
          key: "prepareCanvas",
          value: function prepareCanvas() {
            var ctx = this.canvas.getContext("2d");
            ctx.save();
            (0, _shared.calculateEncodingAttributes)(this.encodings, this.options, ctx);
            var totalWidth = (0, _shared.getTotalWidthOfEncodings)(this.encodings);
            var maxHeight = (0, _shared.getMaximumHeightOfEncodings)(this.encodings);
            this.canvas.width = totalWidth + this.options.marginLeft + this.options.marginRight;
            this.canvas.height = maxHeight;
            ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            if (this.options.background) {
              ctx.fillStyle = this.options.background;
              ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            }
            ctx.translate(this.options.marginLeft, 0);
          }
        }, {
          key: "drawCanvasBarcode",
          value: function drawCanvasBarcode(options, encoding) {
            var ctx = this.canvas.getContext("2d");
            var binary = encoding.data;
            var yFrom;
            if (options.textPosition == "top") {
              yFrom = options.marginTop + options.fontSize + options.textMargin;
            } else {
              yFrom = options.marginTop;
            }
            ctx.fillStyle = options.lineColor;
            for (var b = 0; b < binary.length; b++) {
              var x = b * options.width + encoding.barcodePadding;
              if (binary[b] === "1") {
                ctx.fillRect(x, yFrom, options.width, options.height);
              } else if (binary[b]) {
                ctx.fillRect(x, yFrom, options.width, options.height * binary[b]);
              }
            }
          }
        }, {
          key: "drawCanvasText",
          value: function drawCanvasText(options, encoding) {
            var ctx = this.canvas.getContext("2d");
            var font = options.fontOptions + " " + options.fontSize + "px " + options.font;
            if (options.displayValue) {
              var x, y;
              if (options.textPosition == "top") {
                y = options.marginTop + options.fontSize - options.textMargin;
              } else {
                y = options.height + options.textMargin + options.marginTop + options.fontSize;
              }
              ctx.font = font;
              if (options.textAlign == "left" || encoding.barcodePadding > 0) {
                x = 0;
                ctx.textAlign = "left";
              } else if (options.textAlign == "right") {
                x = encoding.width - 1;
                ctx.textAlign = "right";
              } else {
                x = encoding.width / 2;
                ctx.textAlign = "center";
              }
              ctx.fillText(encoding.text, x, y);
            }
          }
        }, {
          key: "moveCanvasDrawing",
          value: function moveCanvasDrawing(encoding) {
            var ctx = this.canvas.getContext("2d");
            ctx.translate(encoding.width, 0);
          }
        }, {
          key: "restoreCanvas",
          value: function restoreCanvas() {
            var ctx = this.canvas.getContext("2d");
            ctx.restore();
          }
        }]);
        return CanvasRenderer2;
      })();
      exports.default = CanvasRenderer;
    }
  });

  // node_modules/jsbarcode/bin/renderers/svg.js
  var require_svg = __commonJS({
    "node_modules/jsbarcode/bin/renderers/svg.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var _merge = require_merge();
      var _merge2 = _interopRequireDefault(_merge);
      var _shared = require_shared();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      var svgns = "http://www.w3.org/2000/svg";
      var SVGRenderer = (function() {
        function SVGRenderer2(svg, encodings, options) {
          _classCallCheck(this, SVGRenderer2);
          this.svg = svg;
          this.encodings = encodings;
          this.options = options;
          this.document = options.xmlDocument || document;
        }
        _createClass(SVGRenderer2, [{
          key: "render",
          value: function render() {
            var currentX = this.options.marginLeft;
            this.prepareSVG();
            for (var i = 0; i < this.encodings.length; i++) {
              var encoding = this.encodings[i];
              var encodingOptions = (0, _merge2.default)(this.options, encoding.options);
              var group = this.createGroup(currentX, encodingOptions.marginTop, this.svg);
              this.setGroupOptions(group, encodingOptions);
              this.drawSvgBarcode(group, encodingOptions, encoding);
              this.drawSVGText(group, encodingOptions, encoding);
              currentX += encoding.width;
            }
          }
        }, {
          key: "prepareSVG",
          value: function prepareSVG() {
            while (this.svg.firstChild) {
              this.svg.removeChild(this.svg.firstChild);
            }
            (0, _shared.calculateEncodingAttributes)(this.encodings, this.options);
            var totalWidth = (0, _shared.getTotalWidthOfEncodings)(this.encodings);
            var maxHeight = (0, _shared.getMaximumHeightOfEncodings)(this.encodings);
            var width = totalWidth + this.options.marginLeft + this.options.marginRight;
            this.setSvgAttributes(width, maxHeight);
            if (this.options.background) {
              this.drawRect(0, 0, width, maxHeight, this.svg).setAttribute("fill", this.options.background);
            }
          }
        }, {
          key: "drawSvgBarcode",
          value: function drawSvgBarcode(parent, options, encoding) {
            var binary = encoding.data;
            var yFrom;
            if (options.textPosition == "top") {
              yFrom = options.fontSize + options.textMargin;
            } else {
              yFrom = 0;
            }
            var barWidth = 0;
            var x = 0;
            for (var b = 0; b < binary.length; b++) {
              x = b * options.width + encoding.barcodePadding;
              if (binary[b] === "1") {
                barWidth++;
              } else if (barWidth > 0) {
                this.drawRect(x - options.width * barWidth, yFrom, options.width * barWidth, options.height, parent);
                barWidth = 0;
              }
            }
            if (barWidth > 0) {
              this.drawRect(x - options.width * (barWidth - 1), yFrom, options.width * barWidth, options.height, parent);
            }
          }
        }, {
          key: "drawSVGText",
          value: function drawSVGText(parent, options, encoding) {
            var textElem = this.document.createElementNS(svgns, "text");
            if (options.displayValue) {
              var x, y;
              textElem.setAttribute("font-family", options.font);
              textElem.setAttribute("font-size", options.fontSize);
              if (options.fontOptions.includes("bold")) {
                textElem.setAttribute("font-weight", "bold");
              }
              if (options.fontOptions.includes("italic")) {
                textElem.setAttribute("font-style", "italic");
              }
              if (options.textPosition == "top") {
                y = options.fontSize - options.textMargin;
              } else {
                y = options.height + options.textMargin + options.fontSize;
              }
              if (options.textAlign == "left" || encoding.barcodePadding > 0) {
                x = 0;
                textElem.setAttribute("text-anchor", "start");
              } else if (options.textAlign == "right") {
                x = encoding.width - 1;
                textElem.setAttribute("text-anchor", "end");
              } else {
                x = encoding.width / 2;
                textElem.setAttribute("text-anchor", "middle");
              }
              textElem.setAttribute("x", x);
              textElem.setAttribute("y", y);
              textElem.appendChild(this.document.createTextNode(encoding.text));
              parent.appendChild(textElem);
            }
          }
        }, {
          key: "setSvgAttributes",
          value: function setSvgAttributes(width, height) {
            var svg = this.svg;
            svg.setAttribute("width", width + "px");
            svg.setAttribute("height", height + "px");
            svg.setAttribute("x", "0px");
            svg.setAttribute("y", "0px");
            svg.setAttribute("viewBox", "0 0 " + width + " " + height);
            svg.setAttribute("xmlns", svgns);
            svg.setAttribute("version", "1.1");
          }
        }, {
          key: "createGroup",
          value: function createGroup(x, y, parent) {
            var group = this.document.createElementNS(svgns, "g");
            group.setAttribute("transform", "translate(" + x + ", " + y + ")");
            parent.appendChild(group);
            return group;
          }
        }, {
          key: "setGroupOptions",
          value: function setGroupOptions(group, options) {
            group.setAttribute("fill", options.lineColor);
          }
        }, {
          key: "drawRect",
          value: function drawRect(x, y, width, height, parent) {
            var rect = this.document.createElementNS(svgns, "rect");
            rect.setAttribute("x", x);
            rect.setAttribute("y", y);
            rect.setAttribute("width", width);
            rect.setAttribute("height", height);
            parent.appendChild(rect);
            return rect;
          }
        }]);
        return SVGRenderer2;
      })();
      exports.default = SVGRenderer;
    }
  });

  // node_modules/jsbarcode/bin/renderers/object.js
  var require_object = __commonJS({
    "node_modules/jsbarcode/bin/renderers/object.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      var ObjectRenderer = (function() {
        function ObjectRenderer2(object, encodings, options) {
          _classCallCheck(this, ObjectRenderer2);
          this.object = object;
          this.encodings = encodings;
          this.options = options;
        }
        _createClass(ObjectRenderer2, [{
          key: "render",
          value: function render() {
            this.object.encodings = this.encodings;
          }
        }]);
        return ObjectRenderer2;
      })();
      exports.default = ObjectRenderer;
    }
  });

  // node_modules/jsbarcode/bin/renderers/index.js
  var require_renderers = __commonJS({
    "node_modules/jsbarcode/bin/renderers/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _canvas = require_canvas();
      var _canvas2 = _interopRequireDefault(_canvas);
      var _svg = require_svg();
      var _svg2 = _interopRequireDefault(_svg);
      var _object = require_object();
      var _object2 = _interopRequireDefault(_object);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      exports.default = { CanvasRenderer: _canvas2.default, SVGRenderer: _svg2.default, ObjectRenderer: _object2.default };
    }
  });

  // node_modules/jsbarcode/bin/exceptions/exceptions.js
  var require_exceptions = __commonJS({
    "node_modules/jsbarcode/bin/exceptions/exceptions.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      function _possibleConstructorReturn(self2, call) {
        if (!self2) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self2;
      }
      function _inherits(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      }
      var InvalidInputException = (function(_Error) {
        _inherits(InvalidInputException2, _Error);
        function InvalidInputException2(symbology, input2) {
          _classCallCheck(this, InvalidInputException2);
          var _this = _possibleConstructorReturn(this, (InvalidInputException2.__proto__ || Object.getPrototypeOf(InvalidInputException2)).call(this));
          _this.name = "InvalidInputException";
          _this.symbology = symbology;
          _this.input = input2;
          _this.message = '"' + _this.input + '" is not a valid input for ' + _this.symbology;
          return _this;
        }
        return InvalidInputException2;
      })(Error);
      var InvalidElementException = (function(_Error2) {
        _inherits(InvalidElementException2, _Error2);
        function InvalidElementException2() {
          _classCallCheck(this, InvalidElementException2);
          var _this2 = _possibleConstructorReturn(this, (InvalidElementException2.__proto__ || Object.getPrototypeOf(InvalidElementException2)).call(this));
          _this2.name = "InvalidElementException";
          _this2.message = "Not supported type to render on";
          return _this2;
        }
        return InvalidElementException2;
      })(Error);
      var NoElementException = (function(_Error3) {
        _inherits(NoElementException2, _Error3);
        function NoElementException2() {
          _classCallCheck(this, NoElementException2);
          var _this3 = _possibleConstructorReturn(this, (NoElementException2.__proto__ || Object.getPrototypeOf(NoElementException2)).call(this));
          _this3.name = "NoElementException";
          _this3.message = "No element to render on.";
          return _this3;
        }
        return NoElementException2;
      })(Error);
      exports.InvalidInputException = InvalidInputException;
      exports.InvalidElementException = InvalidElementException;
      exports.NoElementException = NoElementException;
    }
  });

  // node_modules/jsbarcode/bin/help/getRenderProperties.js
  var require_getRenderProperties = __commonJS({
    "node_modules/jsbarcode/bin/help/getRenderProperties.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function(obj) {
        return typeof obj;
      } : function(obj) {
        return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj;
      };
      var _getOptionsFromElement = require_getOptionsFromElement();
      var _getOptionsFromElement2 = _interopRequireDefault(_getOptionsFromElement);
      var _renderers = require_renderers();
      var _renderers2 = _interopRequireDefault(_renderers);
      var _exceptions = require_exceptions();
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      function getRenderProperties(element) {
        if (typeof element === "string") {
          return querySelectedRenderProperties(element);
        } else if (Array.isArray(element)) {
          var returnArray = [];
          for (var i = 0; i < element.length; i++) {
            returnArray.push(getRenderProperties(element[i]));
          }
          return returnArray;
        } else if (typeof HTMLCanvasElement !== "undefined" && element instanceof HTMLImageElement) {
          return newCanvasRenderProperties(element);
        } else if (element && element.nodeName && element.nodeName.toLowerCase() === "svg" || typeof SVGElement !== "undefined" && element instanceof SVGElement) {
          return {
            element,
            options: (0, _getOptionsFromElement2.default)(element),
            renderer: _renderers2.default.SVGRenderer
          };
        } else if (typeof HTMLCanvasElement !== "undefined" && element instanceof HTMLCanvasElement) {
          return {
            element,
            options: (0, _getOptionsFromElement2.default)(element),
            renderer: _renderers2.default.CanvasRenderer
          };
        } else if (element && element.getContext) {
          return {
            element,
            renderer: _renderers2.default.CanvasRenderer
          };
        } else if (element && (typeof element === "undefined" ? "undefined" : _typeof(element)) === "object" && !element.nodeName) {
          return {
            element,
            renderer: _renderers2.default.ObjectRenderer
          };
        } else {
          throw new _exceptions.InvalidElementException();
        }
      }
      function querySelectedRenderProperties(string) {
        var selector = document.querySelectorAll(string);
        if (selector.length === 0) {
          return void 0;
        } else {
          var returnArray = [];
          for (var i = 0; i < selector.length; i++) {
            returnArray.push(getRenderProperties(selector[i]));
          }
          return returnArray;
        }
      }
      function newCanvasRenderProperties(imgElement) {
        var canvas = document.createElement("canvas");
        return {
          element: canvas,
          options: (0, _getOptionsFromElement2.default)(imgElement),
          renderer: _renderers2.default.CanvasRenderer,
          afterRender: function afterRender() {
            imgElement.setAttribute("src", canvas.toDataURL());
          }
        };
      }
      exports.default = getRenderProperties;
    }
  });

  // node_modules/jsbarcode/bin/exceptions/ErrorHandler.js
  var require_ErrorHandler = __commonJS({
    "node_modules/jsbarcode/bin/exceptions/ErrorHandler.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", {
        value: true
      });
      var _createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      var ErrorHandler = (function() {
        function ErrorHandler2(api) {
          _classCallCheck(this, ErrorHandler2);
          this.api = api;
        }
        _createClass(ErrorHandler2, [{
          key: "handleCatch",
          value: function handleCatch(e) {
            if (e.name === "InvalidInputException") {
              if (this.api._options.valid !== this.api._defaults.valid) {
                this.api._options.valid(false);
              } else {
                throw e.message;
              }
            } else {
              throw e;
            }
            this.api.render = function() {
            };
          }
        }, {
          key: "wrapBarcodeCall",
          value: function wrapBarcodeCall(func) {
            try {
              var result = func.apply(void 0, arguments);
              this.api._options.valid(true);
              return result;
            } catch (e) {
              this.handleCatch(e);
              return this.api;
            }
          }
        }]);
        return ErrorHandler2;
      })();
      exports.default = ErrorHandler;
    }
  });

  // node_modules/jsbarcode/bin/JsBarcode.js
  var require_JsBarcode = __commonJS({
    "node_modules/jsbarcode/bin/JsBarcode.js"(exports, module) {
      "use strict";
      init_browser_buffer();
      var _barcodes = require_barcodes();
      var _barcodes2 = _interopRequireDefault(_barcodes);
      var _merge = require_merge();
      var _merge2 = _interopRequireDefault(_merge);
      var _linearizeEncodings = require_linearizeEncodings();
      var _linearizeEncodings2 = _interopRequireDefault(_linearizeEncodings);
      var _fixOptions = require_fixOptions();
      var _fixOptions2 = _interopRequireDefault(_fixOptions);
      var _getRenderProperties = require_getRenderProperties();
      var _getRenderProperties2 = _interopRequireDefault(_getRenderProperties);
      var _optionsFromStrings = require_optionsFromStrings();
      var _optionsFromStrings2 = _interopRequireDefault(_optionsFromStrings);
      var _ErrorHandler = require_ErrorHandler();
      var _ErrorHandler2 = _interopRequireDefault(_ErrorHandler);
      var _exceptions = require_exceptions();
      var _defaults = require_defaults();
      var _defaults2 = _interopRequireDefault(_defaults);
      function _interopRequireDefault(obj) {
        return obj && obj.__esModule ? obj : { default: obj };
      }
      var API = function API2() {
      };
      var JsBarcode2 = function JsBarcode3(element, text, options) {
        var api = new API();
        if (typeof element === "undefined") {
          throw Error("No element to render on was provided.");
        }
        api._renderProperties = (0, _getRenderProperties2.default)(element);
        api._encodings = [];
        api._options = _defaults2.default;
        api._errorHandler = new _ErrorHandler2.default(api);
        if (typeof text !== "undefined") {
          options = options || {};
          if (!options.format) {
            options.format = autoSelectBarcode();
          }
          api.options(options)[options.format](text, options).render();
        }
        return api;
      };
      JsBarcode2.getModule = function(name2) {
        return _barcodes2.default[name2];
      };
      for (name in _barcodes2.default) {
        if (_barcodes2.default.hasOwnProperty(name)) {
          registerBarcode(_barcodes2.default, name);
        }
      }
      var name;
      function registerBarcode(barcodes, name2) {
        API.prototype[name2] = API.prototype[name2.toUpperCase()] = API.prototype[name2.toLowerCase()] = function(text, options) {
          var api = this;
          return api._errorHandler.wrapBarcodeCall(function() {
            options.text = typeof options.text === "undefined" ? void 0 : "" + options.text;
            var newOptions = (0, _merge2.default)(api._options, options);
            newOptions = (0, _optionsFromStrings2.default)(newOptions);
            var Encoder = barcodes[name2];
            var encoded = encode(text, Encoder, newOptions);
            api._encodings.push(encoded);
            return api;
          });
        };
      }
      function encode(text, Encoder, options) {
        text = "" + text;
        var encoder = new Encoder(text, options);
        if (!encoder.valid()) {
          throw new _exceptions.InvalidInputException(encoder.constructor.name, text);
        }
        var encoded = encoder.encode();
        encoded = (0, _linearizeEncodings2.default)(encoded);
        for (var i = 0; i < encoded.length; i++) {
          encoded[i].options = (0, _merge2.default)(options, encoded[i].options);
        }
        return encoded;
      }
      function autoSelectBarcode() {
        if (_barcodes2.default["CODE128"]) {
          return "CODE128";
        }
        return Object.keys(_barcodes2.default)[0];
      }
      API.prototype.options = function(options) {
        this._options = (0, _merge2.default)(this._options, options);
        return this;
      };
      API.prototype.blank = function(size) {
        var zeroes = new Array(size + 1).join("0");
        this._encodings.push({ data: zeroes });
        return this;
      };
      API.prototype.init = function() {
        if (!this._renderProperties) {
          return;
        }
        if (!Array.isArray(this._renderProperties)) {
          this._renderProperties = [this._renderProperties];
        }
        var renderProperty;
        for (var i in this._renderProperties) {
          renderProperty = this._renderProperties[i];
          var options = (0, _merge2.default)(this._options, renderProperty.options);
          if (options.format == "auto") {
            options.format = autoSelectBarcode();
          }
          this._errorHandler.wrapBarcodeCall(function() {
            var text = options.value;
            var Encoder = _barcodes2.default[options.format.toUpperCase()];
            var encoded = encode(text, Encoder, options);
            render(renderProperty, encoded, options);
          });
        }
      };
      API.prototype.render = function() {
        if (!this._renderProperties) {
          throw new _exceptions.NoElementException();
        }
        if (Array.isArray(this._renderProperties)) {
          for (var i = 0; i < this._renderProperties.length; i++) {
            render(this._renderProperties[i], this._encodings, this._options);
          }
        } else {
          render(this._renderProperties, this._encodings, this._options);
        }
        return this;
      };
      API.prototype._defaults = _defaults2.default;
      function render(renderProperties, encodings, options) {
        encodings = (0, _linearizeEncodings2.default)(encodings);
        for (var i = 0; i < encodings.length; i++) {
          encodings[i].options = (0, _merge2.default)(options, encodings[i].options);
          (0, _fixOptions2.default)(encodings[i].options);
        }
        (0, _fixOptions2.default)(options);
        var Renderer = renderProperties.renderer;
        var renderer = new Renderer(renderProperties.element, encodings, options);
        renderer.render();
        if (renderProperties.afterRender) {
          renderProperties.afterRender();
        }
      }
      if (typeof window !== "undefined") {
        window.JsBarcode = JsBarcode2;
      }
      if (typeof jQuery !== "undefined") {
        jQuery.fn.JsBarcode = function(content, options) {
          var elementArray = [];
          jQuery(this).each(function() {
            elementArray.push(this);
          });
          return JsBarcode2(elementArray, content, options);
        };
      }
      module.exports = JsBarcode2;
    }
  });

  // node_modules/papaparse/papaparse.min.js
  var require_papaparse_min = __commonJS({
    "node_modules/papaparse/papaparse.min.js"(exports, module) {
      init_browser_buffer();
      ((e, t) => {
        "function" == typeof define && define.amd ? define([], t) : "object" == typeof module && "undefined" != typeof exports ? module.exports = t() : e.Papa = t();
      })(exports, function r() {
        var n = "undefined" != typeof self ? self : "undefined" != typeof window ? window : void 0 !== n ? n : {};
        var s = !n.document && !!n.postMessage, a = n.IS_PAPA_WORKER || false, o = {}, h = 0, w = {};
        function q(e) {
          return 65279 === e.charCodeAt(0) ? e.slice(1) : e;
        }
        function u(e) {
          this._handle = null, this._finished = false, this._completed = false, this._halted = false, this._input = null, this._baseIndex = 0, this._partialLine = "", this._rowCount = 0, this._start = 0, this._nextChunk = null, this.isFirstChunk = true, this._completeResults = { data: [], errors: [], meta: {} }, function(e2) {
            var t = E(e2);
            t.chunkSize = parseInt(t.chunkSize), e2.step || e2.chunk || (t.chunkSize = null);
            this._handle = new i(t), (this._handle.streamer = this)._config = t;
          }.call(this, e), this.parseChunk = function(t, e2) {
            var i2 = parseInt(this._config.skipFirstNLines) || 0;
            if (this.isFirstChunk && 0 < i2) {
              let e3 = this._config.newline;
              e3 || (r2 = this._config.quoteChar || '"', e3 = this._handle.guessLineEndings(t, r2)), t = [...t.split(e3).slice(i2)].join(e3);
            }
            this.isFirstChunk && U(this._config.beforeFirstChunk) && void 0 !== (r2 = this._config.beforeFirstChunk(t)) && (t = r2), this.isFirstChunk = false, this._halted = false;
            var i2 = this._partialLine + t, r2 = (this._partialLine = "", this._handle.parse(i2, this._baseIndex, !this._finished));
            if (!this._handle.paused() && !this._handle.aborted()) {
              t = r2.meta.cursor, i2 = (this._finished || (this._partialLine = i2.substring(t - this._baseIndex), this._baseIndex = t), r2 && r2.data && (this._rowCount += r2.data.length), this._finished || this._config.preview && this._rowCount >= this._config.preview);
              if (a) n.postMessage({ results: r2, workerId: w.WORKER_ID, finished: i2 });
              else if (U(this._config.chunk) && !e2) {
                if (this._config.chunk(r2, this._handle), this._handle.paused() || this._handle.aborted()) return void (this._halted = true);
                this._completeResults = r2 = void 0;
              }
              return this._config.step || this._config.chunk || (this._completeResults.data = this._completeResults.data.concat(r2.data), this._completeResults.errors = this._completeResults.errors.concat(r2.errors), this._completeResults.meta = r2.meta), this._completed || !i2 || !U(this._config.complete) || r2 && r2.meta.aborted || (this._config.complete(this._completeResults, this._input), this._completed = true), i2 || r2 && r2.meta.paused || this._nextChunk(), r2;
            }
            this._halted = true;
          }, this._sendError = function(e2) {
            U(this._config.error) ? this._config.error(e2) : a && this._config.error && n.postMessage({ workerId: w.WORKER_ID, error: e2, finished: false });
          };
        }
        function d(e) {
          var r2;
          (e = e || {}).chunkSize || (e.chunkSize = w.RemoteChunkSize), u.call(this, e), this._nextChunk = s ? function() {
            this._readChunk(), this._chunkLoaded();
          } : function() {
            this._readChunk();
          }, this.stream = function(e2) {
            this._input = e2, this._nextChunk();
          }, this._readChunk = function() {
            if (this._finished) this._chunkLoaded();
            else {
              if (r2 = new XMLHttpRequest(), this._config.withCredentials && (r2.withCredentials = this._config.withCredentials), s || (r2.onload = m(this._chunkLoaded, this), r2.onerror = m(this._chunkError, this)), r2.ontimeout = m(this._chunkTimeout, this), r2.open(this._config.downloadRequestBody ? "POST" : "GET", this._input, !s), this._config.downloadTimeout && !s && (r2.timeout = this._config.downloadTimeout), this._config.downloadRequestHeaders) {
                var e2, t = this._config.downloadRequestHeaders;
                for (e2 in t) r2.setRequestHeader(e2, t[e2]);
              }
              var i2;
              this._config.chunkSize && (i2 = this._start + this._config.chunkSize - 1, r2.setRequestHeader("Range", "bytes=" + this._start + "-" + i2));
              try {
                r2.send(this._config.downloadRequestBody);
              } catch (e3) {
                this._chunkError(e3.message);
              }
              s && 0 === r2.status && this._chunkError();
            }
          }, this._chunkLoaded = function() {
            4 === r2.readyState && (r2.status < 200 || 400 <= r2.status ? this._chunkError() : (this._start += this._config.chunkSize || r2.responseText.length, this._finished = !this._config.chunkSize || this._start >= ((e2) => null !== (e2 = e2.getResponseHeader("Content-Range")) ? parseInt(e2.substring(e2.lastIndexOf("/") + 1)) : -1)(r2), this.parseChunk(r2.responseText)));
          }, this._chunkError = function(e2) {
            e2 = r2.statusText || e2;
            this._sendError(new Error(e2));
          }, this._chunkTimeout = function() {
            this._chunkError("Request timed out after " + this._config.downloadTimeout + "ms");
          };
        }
        function l(e) {
          (e = e || {}).chunkSize || (e.chunkSize = w.LocalChunkSize), u.call(this, e);
          var i2, r2, n2 = "undefined" != typeof FileReader;
          this.stream = function(e2) {
            this._input = e2, r2 = e2.slice || e2.webkitSlice || e2.mozSlice, n2 ? ((i2 = new FileReader()).onload = m(this._chunkLoaded, this), i2.onerror = m(this._chunkError, this)) : i2 = new FileReaderSync(), this._nextChunk();
          }, this._nextChunk = function() {
            this._finished || this._config.preview && !(this._rowCount < this._config.preview) || this._readChunk();
          }, this._readChunk = function() {
            var e2 = this._input, t = (this._config.chunkSize && (t = Math.min(this._start + this._config.chunkSize, this._input.size), e2 = r2.call(e2, this._start, t)), i2.readAsText(e2, this._config.encoding));
            n2 || this._chunkLoaded({ target: { result: t } });
          }, this._chunkLoaded = function(e2) {
            this._start += this._config.chunkSize, this._finished = !this._config.chunkSize || this._start >= this._input.size, this.parseChunk(e2.target.result);
          }, this._chunkError = function() {
            this._sendError(i2.error);
          };
        }
        function f(e) {
          var i2;
          u.call(this, e = e || {}), this.stream = function(e2) {
            return i2 = e2, this._nextChunk();
          }, this._nextChunk = function() {
            var e2, t;
            if (!this._finished) return e2 = this._config.chunkSize, i2 = e2 ? (t = i2.substring(0, e2), i2.substring(e2)) : (t = i2, ""), this._finished = !i2, this.parseChunk(t);
          };
        }
        function c(e) {
          u.call(this, e = e || {});
          var t = [], i2 = true, r2 = false;
          this.pause = function() {
            u.prototype.pause.apply(this, arguments), this._input.pause();
          }, this.resume = function() {
            u.prototype.resume.apply(this, arguments), this._input.resume();
          }, this.stream = function(e2) {
            this._input = e2, this._input.on("data", this._streamData), this._input.on("end", this._streamEnd), this._input.on("error", this._streamError);
          }, this._checkIsFinished = function() {
            r2 && 1 === t.length && (this._finished = true);
          }, this._nextChunk = function() {
            this._checkIsFinished(), t.length ? this.parseChunk(t.shift()) : i2 = true;
          }, this._streamData = m(function(e2) {
            try {
              t.push("string" == typeof e2 ? e2 : e2.toString(this._config.encoding)), i2 && (i2 = false, this._checkIsFinished(), this.parseChunk(t.shift()));
            } catch (e3) {
              this._streamError(e3);
            }
          }, this), this._streamError = m(function(e2) {
            this._streamCleanUp(), this._sendError(e2);
          }, this), this._streamEnd = m(function() {
            this._streamCleanUp(), r2 = true, this._streamData("");
          }, this), this._streamCleanUp = m(function() {
            this._input.removeListener("data", this._streamData), this._input.removeListener("end", this._streamEnd), this._input.removeListener("error", this._streamError);
          }, this);
        }
        function i(m2) {
          var n2, s2, a2, t, o2 = Math.pow(2, 53), h2 = -o2, u2 = /^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/, d2 = /^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/, i2 = this, r2 = 0, l2 = 0, f2 = false, e = false, c2 = [], p2 = { data: [], errors: [], meta: {} };
          function y(e2) {
            return "greedy" === m2.skipEmptyLines ? "" === e2.join("").trim() : 1 === e2.length && 0 === e2[0].length;
          }
          function _2() {
            if (p2 && a2 && (k("Delimiter", "UndetectableDelimiter", "Unable to auto-detect delimiting character; defaulted to '" + w.DefaultDelimiter + "'"), a2 = false), m2.skipEmptyLines && (p2.data = p2.data.filter(function(e3) {
              return !y(e3);
            })), g2()) {
              let t3 = function(e3) {
                c2.push(e3);
              };
              var t2 = t3;
              if (p2) if (Array.isArray(p2.data[0])) {
                for (var e2 = 0; g2() && e2 < p2.data.length; e2++) p2.data[e2].forEach(t3);
                p2.data.splice(0, 1);
              } else p2.data.forEach(t3);
            }
            function i3(e3, t3) {
              for (var i4 = m2.header ? {} : [], r4 = 0; r4 < e3.length; r4++) {
                var n3 = r4, s3 = e3[r4], s3 = ((e4, t4) => ((e5) => (m2.dynamicTypingFunction && void 0 === m2.dynamicTyping[e5] && (m2.dynamicTyping[e5] = m2.dynamicTypingFunction(e5)), true === (m2.dynamicTyping[e5] || m2.dynamicTyping)))(e4) ? "true" === t4 || "TRUE" === t4 || "false" !== t4 && "FALSE" !== t4 && (((e5) => {
                  if (u2.test(e5)) {
                    e5 = parseFloat(e5);
                    if (h2 < e5 && e5 < o2) return 1;
                  }
                })(t4) ? parseFloat(t4) : d2.test(t4) ? new Date(t4) : "" === t4 ? null : t4) : t4)(n3 = m2.header ? r4 >= c2.length ? "__parsed_extra" : c2[r4] : n3, s3 = m2.transform ? m2.transform(s3, n3) : s3);
                "__parsed_extra" === n3 ? (i4[n3] = i4[n3] || [], i4[n3].push(s3)) : i4[n3] = s3;
              }
              return m2.header && (r4 > c2.length ? k("FieldMismatch", "TooManyFields", "Too many fields: expected " + c2.length + " fields but parsed " + r4, l2 + t3) : r4 < c2.length && k("FieldMismatch", "TooFewFields", "Too few fields: expected " + c2.length + " fields but parsed " + r4, l2 + t3)), i4;
            }
            var r3;
            p2 && (m2.header || m2.dynamicTyping || m2.transform) && (r3 = 1, !p2.data.length || Array.isArray(p2.data[0]) ? (p2.data = p2.data.map(i3), r3 = p2.data.length) : p2.data = i3(p2.data, 0), m2.header && p2.meta && (p2.meta.fields = c2), l2 += r3);
          }
          function g2() {
            return m2.header && 0 === c2.length;
          }
          function k(e2, t2, i3, r3) {
            e2 = { type: e2, code: t2, message: i3 };
            void 0 !== r3 && (e2.row = r3), p2.errors.push(e2);
          }
          U(m2.step) && (t = m2.step, m2.step = function(e2) {
            p2 = e2, g2() ? _2() : (_2(), 0 !== p2.data.length && (r2 += e2.data.length, m2.preview && r2 > m2.preview ? s2.abort() : (p2.data = p2.data[0], t(p2, i2))));
          }), this.parse = function(e2, t2, i3) {
            var r3 = m2.quoteChar || '"', r3 = (m2.newline || (m2.newline = this.guessLineEndings(e2, r3)), a2 = false, m2.delimiter ? U(m2.delimiter) && (m2.delimiter = m2.delimiter(e2), p2.meta.delimiter = m2.delimiter) : ((r3 = ((e3, t3, i4, r4, n3) => {
              var s3, a3, o3, h3;
              n3 = n3 || [",", "	", "|", ";", w.RECORD_SEP, w.UNIT_SEP];
              for (var u3 = 0; u3 < n3.length; u3++) {
                for (var d3, l3 = n3[u3], f3 = 0, c3 = 0, p3 = 0, _3 = (o3 = void 0, new b({ comments: r4, delimiter: l3, newline: t3, preview: 10 }).parse(e3)), g3 = 0; g3 < _3.data.length; g3++) i4 && y(_3.data[g3]) ? p3++ : (d3 = _3.data[g3].length, c3 += d3, void 0 === o3 ? o3 = d3 : 0 < d3 && (f3 += Math.abs(d3 - o3), o3 = d3));
                0 < _3.data.length && (c3 /= _3.data.length - p3), 1.99 < c3 && (void 0 === a3 || f3 < a3 || f3 === a3 && h3 < c3) && (a3 = f3, s3 = l3, h3 = c3);
              }
              return { successful: !!(m2.delimiter = s3), bestDelimiter: s3 };
            })(e2, m2.newline, m2.skipEmptyLines, m2.comments, m2.delimitersToGuess)).successful ? m2.delimiter = r3.bestDelimiter : (a2 = true, m2.delimiter = w.DefaultDelimiter), p2.meta.delimiter = m2.delimiter), E(m2));
            return r3.header = g2(), m2.preview && m2.header && r3.preview++, n2 = e2, s2 = new b(r3), p2 = s2.parse(n2, t2, i3), _2(), f2 ? { meta: { paused: true } } : p2 || { meta: { paused: false } };
          }, this.paused = function() {
            return f2;
          }, this.pause = function() {
            f2 = true, s2.abort(), n2 = U(m2.chunk) ? "" : n2.substring(s2.getCharIndex());
          }, this.resume = function() {
            i2.streamer._halted ? (f2 = false, i2.streamer.parseChunk(n2, true)) : setTimeout(i2.resume, 3);
          }, this.aborted = function() {
            return e;
          }, this.abort = function() {
            e = true, s2.abort(), p2.meta.aborted = true, U(m2.complete) && m2.complete(p2), n2 = "";
          }, this.guessLineEndings = function(e2, t2) {
            e2 = e2.substring(0, 1048576);
            var t2 = new RegExp(P(t2) + "([^]*?)" + P(t2), "gm"), i3 = (e2 = e2.replace(t2, "")).split("\r"), t2 = e2.split("\n"), e2 = 1 < t2.length && t2[0].length < i3[0].length;
            if (1 === i3.length || e2) return "\n";
            for (var r3 = 0, n3 = 0; n3 < i3.length; n3++) "\n" === i3[n3][0] && r3++;
            return r3 >= i3.length / 2 ? "\r\n" : "\r";
          };
        }
        function P(e) {
          return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        }
        function b(C) {
          var S = (C = C || {}).delimiter, O = C.newline, x = C.comments, T = C.step, I = C.preview, A = C.fastMode, D = null, L = false, F = null == C.quoteChar ? '"' : C.quoteChar, z = F;
          if (void 0 !== C.escapeChar && (z = C.escapeChar), ("string" != typeof S || "" === S || -1 < w.BAD_DELIMITERS.indexOf(S)) && (S = ","), x === S) throw new Error("Comment character same as delimiter");
          true === x ? x = "#" : ("string" != typeof x || -1 < w.BAD_DELIMITERS.indexOf(x)) && (x = false), "\n" !== O && "\r" !== O && "\r\n" !== O && (O = "\n");
          var M = 0, j = false;
          this.parse = function(i2, t, r2) {
            if ("string" != typeof i2) throw new Error("Input must be a string");
            var n2 = i2.length, e = S.length, s2 = O.length, a2 = x.length, o2 = U(T), h2 = [], u2 = [], d2 = [], l2 = M = 0;
            if (!i2) return v();
            if (A || false !== A && -1 === i2.indexOf(F)) {
              for (var f2 = i2.split(O), c2 = 0; c2 < f2.length; c2++) {
                if (d2 = f2[c2], M += d2.length, c2 !== f2.length - 1) M += O.length;
                else if (r2) return v();
                if (!x || d2.substring(0, a2) !== x) {
                  if (o2) {
                    if (h2 = [], k(d2.split(S)), R(), j) return v();
                  } else k(d2.split(S));
                  if (I && I <= c2) return h2 = h2.slice(0, I), v(true);
                }
              }
              return v();
            }
            for (var p2 = i2.indexOf(S, M), _2 = i2.indexOf(O, M), g2 = new RegExp(P(z) + P(F), "g"), m2 = i2.indexOf(F, M); ; ) if (i2[M] === F) for (m2 = M, M++; ; ) {
              if (-1 === (m2 = i2.indexOf(F, m2 + 1))) return r2 || u2.push({ type: "Quotes", code: "MissingQuotes", message: "Quoted field unterminated", row: h2.length, index: M }), b2();
              if (m2 === n2 - 1) return b2(i2.substring(M, m2).replace(g2, F));
              if (F === z && i2[m2 + 1] === z) m2++;
              else if (F === z || 0 === m2 || i2[m2 - 1] !== z) {
                -1 !== p2 && p2 < m2 + 1 && (p2 = i2.indexOf(S, m2 + 1));
                var y = w2(-1 === (_2 = -1 !== _2 && _2 < m2 + 1 ? i2.indexOf(O, m2 + 1) : _2) ? p2 : Math.min(p2, _2));
                if (i2.substr(m2 + 1 + y, e) === S) {
                  d2.push(i2.substring(M, m2).replace(g2, F)), i2[M = m2 + 1 + y + e] !== F && (m2 = i2.indexOf(F, M)), -1 !== p2 && p2 < M && (p2 = i2.indexOf(S, M)), -1 !== _2 && _2 < M && (_2 = i2.indexOf(O, M));
                  break;
                }
                y = w2(_2);
                if (i2.substring(m2 + 1 + y, m2 + 1 + y + s2) === O) {
                  if (d2.push(i2.substring(M, m2).replace(g2, F)), E2(m2 + 1 + y + s2), -1 !== p2 && p2 < M && (p2 = i2.indexOf(S, M)), m2 = i2.indexOf(F, M), o2 && (R(), j)) return v();
                  if (I && h2.length >= I) return v(true);
                  break;
                }
                u2.push({ type: "Quotes", code: "InvalidQuotes", message: "Trailing quote on quoted field is malformed", row: h2.length, index: M }), m2++;
              }
            }
            else if (x && 0 === d2.length && i2.substring(M, M + a2) === x) {
              if (-1 === _2) return v();
              M = _2 + s2, _2 = i2.indexOf(O, M), -1 !== p2 && p2 < M && (p2 = i2.indexOf(S, M));
            } else if (-1 !== p2 && (p2 < _2 || -1 === _2)) d2.push(i2.substring(M, p2)), M = p2 + e, p2 = i2.indexOf(S, M);
            else {
              if (-1 === _2) break;
              if (d2.push(i2.substring(M, _2)), E2(_2 + s2), o2 && (R(), j)) return v();
              if (I && h2.length >= I) return v(true);
            }
            return b2();
            function k(e2) {
              h2.push(e2), l2 = M;
            }
            function w2(e2) {
              var t2 = 0;
              return t2 = -1 !== e2 && (e2 = i2.substring(m2 + 1, e2)) && "" === e2.trimStart() ? e2.length : t2;
            }
            function b2(e2) {
              return r2 || (void 0 === e2 && (e2 = i2.substring(M)), d2.push(e2), M = n2, k(d2), o2 && R()), v();
            }
            function E2(e2) {
              M = e2, k(d2), d2 = [], _2 = i2.indexOf(O, M);
            }
            function v(e2) {
              if (C.header && !t && h2.length && !L) {
                var s3 = h2[0], a3 = /* @__PURE__ */ Object.create(null), o3 = new Set(s3);
                let n3 = false;
                for (let r3 = 0; r3 < s3.length; r3++) {
                  let i3 = q(s3[r3]);
                  if (a3[i3 = U(C.transformHeader) ? C.transformHeader(i3, r3) : i3]) {
                    let e3, t2 = a3[i3];
                    for (; e3 = i3 + "_" + t2, t2++, o3.has(e3); ) ;
                    o3.add(e3), s3[r3] = e3, a3[i3] = t2, n3 = true, (D = null === D ? {} : D)[e3] = i3;
                  } else a3[i3] = 1, s3[r3] = i3;
                  o3.add(i3);
                }
                n3 && console.warn("Duplicate headers found and renamed."), L = true;
              }
              return { data: h2, errors: u2, meta: { delimiter: S, linebreak: O, aborted: j, truncated: !!e2, cursor: l2 + (t || 0), renamedHeaders: D } };
            }
            function R() {
              T(v()), h2 = [], u2 = [];
            }
          }, this.abort = function() {
            j = true;
          }, this.getCharIndex = function() {
            return M;
          };
        }
        function p(e) {
          var t = e.data, i2 = o[t.workerId], r2 = false;
          if (t.error) i2.userError(t.error, t.file);
          else if (t.results && t.results.data) {
            var n2 = { abort: function() {
              r2 = true, _(t.workerId, { data: [], errors: [], meta: { aborted: true } });
            }, pause: g, resume: g };
            if (U(i2.userStep)) {
              for (var s2 = 0; s2 < t.results.data.length && (i2.userStep({ data: t.results.data[s2], errors: t.results.errors, meta: t.results.meta }, n2), !r2); s2++) ;
              delete t.results;
            } else U(i2.userChunk) && (i2.userChunk(t.results, n2, t.file), delete t.results);
          }
          t.finished && !r2 && _(t.workerId, t.results);
        }
        function _(e, t) {
          var i2 = o[e];
          U(i2.userComplete) && i2.userComplete(t), i2.terminate(), delete o[e];
        }
        function g() {
          throw new Error("Not implemented.");
        }
        function E(e) {
          if ("object" != typeof e || null === e) return e;
          var t, i2 = Array.isArray(e) ? [] : {};
          for (t in e) i2[t] = E(e[t]);
          return i2;
        }
        function m(e, t) {
          return function() {
            e.apply(t, arguments);
          };
        }
        function U(e) {
          return "function" == typeof e;
        }
        return w.parse = function(e, t) {
          var i2 = (t = t || {}).dynamicTyping || false;
          U(i2) && (t.dynamicTypingFunction = i2, i2 = {});
          if (t.dynamicTyping = i2, t.transform = !!U(t.transform) && t.transform, void 0 !== t.downloadTimeout) {
            var i2 = parseInt(t.downloadTimeout);
            if (isNaN(i2)) throw new Error("Config downloadTimeout value (" + t.downloadTimeout + ") not parsable by parseInt(val).");
            t.downloadTimeout = i2;
          }
          if (!t.worker || !w.WORKERS_SUPPORTED) return i2 = null, w.NODE_STREAM_INPUT, "string" == typeof e ? (e = q(e), i2 = new (t.download ? d : f)(t)) : true === e.readable && U(e.read) && U(e.on) ? i2 = new c(t) : (n.File && e instanceof File || e instanceof Object) && (i2 = new l(t)), i2.stream(e);
          (i2 = (() => {
            var e2;
            return !!w.WORKERS_SUPPORTED && (e2 = (() => {
              var e3 = n.URL || n.webkitURL || null, t2 = r.toString();
              return w.BLOB_URL || (w.BLOB_URL = e3.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ", "(", t2, ")();"], { type: "text/javascript" })));
            })(), (e2 = new n.Worker(e2)).onmessage = p, e2.id = h++, o[e2.id] = e2);
          })()).userStep = t.step, i2.userChunk = t.chunk, i2.userComplete = t.complete, i2.userError = t.error, t.step = U(t.step), t.chunk = U(t.chunk), t.complete = U(t.complete), t.error = U(t.error), delete t.worker, i2.postMessage({ input: e, config: t, workerId: i2.id });
        }, w.unparse = function(e, t) {
          var s2 = false, g2 = true, m2 = ",", y = "\r\n", a2 = '"', o2 = a2 + a2, i2 = false, r2 = null, h2 = false, u2 = ((() => {
            if ("object" == typeof t) {
              if ("string" != typeof t.delimiter || w.BAD_DELIMITERS.filter(function(e2) {
                return -1 !== t.delimiter.indexOf(e2);
              }).length || (m2 = t.delimiter), "boolean" != typeof t.quotes && "function" != typeof t.quotes && !Array.isArray(t.quotes) || (s2 = t.quotes), "boolean" != typeof t.skipEmptyLines && "string" != typeof t.skipEmptyLines || (i2 = t.skipEmptyLines), "string" == typeof t.newline && (y = t.newline), "string" == typeof t.quoteChar && (a2 = t.quoteChar, o2 = a2 + a2), "boolean" == typeof t.header && (g2 = t.header), Array.isArray(t.columns)) {
                if (0 === t.columns.length) throw new Error("Option columns is empty");
                r2 = t.columns;
              }
              void 0 !== t.escapeChar && (o2 = t.escapeChar + a2), t.escapeFormulae instanceof RegExp ? h2 = t.escapeFormulae : "boolean" == typeof t.escapeFormulae && t.escapeFormulae && (h2 = /^[=+\-@\t\r].*$/);
            }
          })(), new RegExp(P(a2), "g"));
          "string" == typeof e && (e = JSON.parse(e));
          if (Array.isArray(e)) {
            if (!e.length) return n2(r2, e, i2);
            if (Array.isArray(e[0])) return n2(null, e, i2);
            if ("object" == typeof e[0]) return n2(r2 || Object.keys(e[0]), e, i2);
          } else if ("object" == typeof e) return "string" == typeof e.data && (e.data = JSON.parse(e.data)), Array.isArray(e.data) && (e.fields || (e.fields = e.meta && e.meta.fields || r2), e.fields || (e.fields = Array.isArray(e.data[0]) ? e.fields : "object" == typeof e.data[0] ? Object.keys(e.data[0]) : []), Array.isArray(e.data[0]) || "object" == typeof e.data[0] || (e.data = [e.data])), n2(e.fields || [], e.data || [], i2);
          throw new Error("Unable to serialize unrecognized input");
          function n2(e2, t2, i3) {
            var r3 = "", n3 = ("string" == typeof e2 && (e2 = JSON.parse(e2)), "string" == typeof t2 && (t2 = JSON.parse(t2)), Array.isArray(e2) && 0 < e2.length), s3 = !Array.isArray(t2[0]);
            if (n3 && g2) {
              for (var a3 = 0; a3 < e2.length; a3++) 0 < a3 && (r3 += m2), r3 += k(e2[a3], a3);
              0 < t2.length && (r3 += y);
            }
            for (var o3 = 0; o3 < t2.length; o3++) {
              var h3 = (n3 ? e2 : t2[o3]).length, u3 = false, d2 = n3 ? 0 === Object.keys(t2[o3]).length : 0 === t2[o3].length;
              if (i3 && !n3 && (u3 = "greedy" === i3 ? "" === t2[o3].join("").trim() : 1 === t2[o3].length && (null == t2[o3][0] || 0 === t2[o3][0].length)), "greedy" === i3 && n3) {
                for (var l2 = [], f2 = 0; f2 < h3; f2++) {
                  var c2 = s3 ? e2[f2] : f2;
                  l2.push(t2[o3][c2]);
                }
                u3 = "" === l2.join("").trim();
              }
              if (!u3) {
                for (var p2 = 0; p2 < h3; p2++) {
                  0 < p2 && !d2 && (r3 += m2);
                  var _2 = n3 && s3 ? e2[p2] : p2;
                  r3 += k(t2[o3][_2], p2);
                }
                o3 < t2.length - 1 && (!i3 || 0 < h3 && !d2) && (r3 += y);
              }
            }
            return r3;
          }
          function k(e2, t2) {
            var i3, r3, n3;
            return null == e2 ? "" : e2.constructor === Date ? isNaN(e2.getTime()) ? "" : e2.toISOString() : (n3 = false, i3 = e2.toString(), h2 && "number" != typeof e2 && "bigint" != typeof e2 && "boolean" != typeof e2 && h2.test(i3) && (e2 = i3 = "'" + i3, n3 = true), r3 = i3.replace(u2, o2), (n3 = n3 || true === s2 || "function" == typeof s2 && s2(e2, t2) || Array.isArray(s2) && s2[t2] || ((e3, t3) => {
              for (var i4 = 0; i4 < t3.length; i4++) if (-1 < e3.indexOf(t3[i4])) return true;
              return false;
            })(r3, w.BAD_DELIMITERS) || -1 < r3.indexOf(m2) || -1 < i3.indexOf(a2) || " " === r3.charAt(0) || " " === r3.charAt(r3.length - 1)) ? a2 + r3 + a2 : r3);
          }
        }, w.RECORD_SEP = String.fromCharCode(30), w.UNIT_SEP = String.fromCharCode(31), w.BYTE_ORDER_MARK = "\uFEFF", w.BAD_DELIMITERS = ["\r", "\n", '"', w.BYTE_ORDER_MARK], w.WORKERS_SUPPORTED = !s && !!n.Worker, w.NODE_STREAM_INPUT = 1, w.LocalChunkSize = 10485760, w.RemoteChunkSize = 5242880, w.DefaultDelimiter = ",", w.Parser = b, w.ParserHandle = i, w.NetworkStreamer = d, w.FileStreamer = l, w.StringStreamer = f, w.ReadableStreamStreamer = c, a && (n.onmessage = function(e) {
          e = e.data;
          void 0 === w.WORKER_ID && e && (w.WORKER_ID = e.workerId);
          "string" == typeof e.input ? n.postMessage({ workerId: w.WORKER_ID, results: w.parse(e.input, e.config), finished: true }) : (n.File && e.input instanceof File || e.input instanceof Object) && (e = w.parse(e.input, e.config)) && n.postMessage({ workerId: w.WORKER_ID, results: e, finished: true });
        }), (d.prototype = Object.create(u.prototype)).constructor = d, (l.prototype = Object.create(u.prototype)).constructor = l, (f.prototype = Object.create(f.prototype)).constructor = f, (c.prototype = Object.create(u.prototype)).constructor = c, w;
      });
    }
  });

  // src/zlnr.ts
  init_browser_buffer();
  var import_jsbarcode = __toESM(require_JsBarcode());

  // src/bauartMap.ts
  init_browser_buffer();
  var import_papaparse = __toESM(require_papaparse_min());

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

  // src/bauartMap.ts
  var bauartMap = {};
  var bauartZlkMap = {};
  var bauartDetailsMap = {};
  var spielMap = {};
  async function loadBauartMap() {
    let text;
    try {
      const res = await fetchAsset("ptb.csv");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      text = await res.text();
    } catch (error) {
      console.warn("Bauartliste konnte nicht geladen werden", error);
      return;
    }
    const parsed = import_papaparse.default.parse(text, {
      header: true,
      delimiter: ",",
      skipEmptyLines: true
    });
    for (const row of parsed.data) {
      const num = (row["Bauartnummer"] ?? "").trim();
      const spielname = (row["Spielname"] ?? "").trim();
      const bauartname = (row["Bauartname"] ?? "").trim();
      const name = spielname || bauartname;
      if (num && name) {
        bauartMap[num.padStart(3, "0")] = bauartname;
        spielMap[num.padStart(3, "0")] = name;
        bauartDetailsMap[num.padStart(3, "0")] = {
          manufacturer: (row["Zulassungsinhaber"] ?? "").trim(),
          date: (row["Datum"] ?? "").trim(),
          trVersion: (row["TR-Version"] ?? "").trim()
        };
        const id = (row["ZL-Daten"] ?? "").trim();
        if (/^0x[0-9a-f]{4}$/i.test(id)) bauartZlkMap[num.padStart(3, "0")] = id.slice(2).toUpperCase();
      }
    }
  }

  // src/utils/identificationPlate.ts
  init_browser_buffer();

  // src/utils/bauartLookup.ts
  init_browser_buffer();
  function getBauartPrefix(value) {
    return value.length >= 4 ? value.slice(0, Number(value[0]) > 4 ? 3 : 4) : "";
  }
  function lookupGameName(value) {
    return spielMap[getBauartPrefix(value)] ?? "";
  }
  function lookupMachineName(value) {
    return bauartMap[getBauartPrefix(value)] ?? "";
  }

  // src/utils/identificationPlate.ts
  function updateIdentificationPlate(value, primaryNumberId, options = {}) {
    const serial = value.trim();
    for (const id of [primaryNumberId, "atuZlInput"]) {
      const input2 = document.getElementById(id);
      if (input2 && input2.value !== serial) input2.value = serial;
    }
    const machinename = lookupMachineName(serial);
    const gamename = lookupGameName(serial);
    const gameinput = document.getElementById("gamename");
    if (gameinput) gameinput.value = options.uppercase ? gamename.toUpperCase() : gamename;
    const atuinput = document.getElementById("atuMachinename");
    if (atuinput) atuinput.value = options.uppercase ? machinename.toUpperCase() : machinename;
    const prefix = serial.slice(0, Number(serial[0]) > 4 ? 3 : 4);
    const details = serial.length >= 4 ? bauartDetailsMap[prefix] : void 0;
    const manufacturer = document.getElementById("plateManufacturer");
    if (manufacturer) {
      manufacturer.textContent = details?.manufacturer || "-";
      manufacturer.classList.toggle("glow-red", !!details?.manufacturer && !!options.expectedManufacturer && !options.expectedManufacturer.test(details.manufacturer));
    }
    const approvalDate = document.getElementById("plateApprovalDate");
    if (approvalDate) approvalDate.textContent = details?.date || "-";
  }

  // src/zlnr.ts
  function input(id) {
    return document.getElementById(id);
  }
  var numbers = Array.from(document.querySelectorAll('input[type="tel"]'));
  var bars = document.getElementById("bars");
  var systemDate = document.getElementById("systemDate");
  var deviceTime = document.getElementById("deviceTime");
  var dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "short" });
  var timeFormat = new Intl.DateTimeFormat("de-DE", { timeStyle: "long" });
  function updateClock() {
    const now = /* @__PURE__ */ new Date();
    systemDate.textContent = dateFormat.format(now);
    deviceTime.textContent = timeFormat.format(now);
  }
  updateClock();
  setInterval(updateClock, 1e3);
  function update(source) {
    const number = source.value.replace(/\D/g, "");
    for (const field of numbers) {
      if (field.value !== number) field.value = number;
    }
    updateIdentificationPlate(number, "serialInput");
    input("ballyName").value = input("atuMachinename").value;
    document.getElementById("magieNumber").textContent = number.replace(/^(\d{4})(\d+)/, "$1 $2");
    if (number.length === 9) {
      (0, import_jsbarcode.default)(bars, number, { format: "CODE128", displayValue: false, margin: 0, width: 2, height: 42 });
    } else {
      bars.replaceChildren();
    }
  }
  for (const field of numbers) {
    field.addEventListener("input", () => update(field));
  }
  update(input("serialInput"));
  void loadBauartMap().then(() => update(input("serialInput")));
})();
/*! Bundled license information:

papaparse/papaparse.min.js:
  (* @license
  Papa Parse
  v5.7.2
  https://github.com/mholt/PapaParse
  License: MIT
  *)
*/
