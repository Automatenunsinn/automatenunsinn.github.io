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

  // node_modules/base64-js/index.js
  var require_base64_js = __commonJS({
    "node_modules/base64-js/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      exports.byteLength = byteLength;
      exports.toByteArray = toByteArray;
      exports.fromByteArray = fromByteArray;
      var lookup = [];
      var revLookup = [];
      var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
      var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (i = 0, len = code.length; i < len; ++i) {
        lookup[i] = code[i];
        revLookup[code.charCodeAt(i)] = i;
      }
      var i;
      var len;
      revLookup["-".charCodeAt(0)] = 62;
      revLookup["_".charCodeAt(0)] = 63;
      function getLens(b64) {
        var len2 = b64.length;
        if (len2 % 4 > 0) {
          throw new Error("Invalid string. Length must be a multiple of 4");
        }
        var validLen = b64.indexOf("=");
        if (validLen === -1) validLen = len2;
        var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
        return [validLen, placeHoldersLen];
      }
      function byteLength(b64) {
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function _byteLength(b64, validLen, placeHoldersLen) {
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function toByteArray(b64) {
        var tmp;
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
        var curByte = 0;
        var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
        var i2;
        for (i2 = 0; i2 < len2; i2 += 4) {
          tmp = revLookup[b64.charCodeAt(i2)] << 18 | revLookup[b64.charCodeAt(i2 + 1)] << 12 | revLookup[b64.charCodeAt(i2 + 2)] << 6 | revLookup[b64.charCodeAt(i2 + 3)];
          arr[curByte++] = tmp >> 16 & 255;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 2) {
          tmp = revLookup[b64.charCodeAt(i2)] << 2 | revLookup[b64.charCodeAt(i2 + 1)] >> 4;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 1) {
          tmp = revLookup[b64.charCodeAt(i2)] << 10 | revLookup[b64.charCodeAt(i2 + 1)] << 4 | revLookup[b64.charCodeAt(i2 + 2)] >> 2;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        return arr;
      }
      function tripletToBase64(num) {
        return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
      }
      function encodeChunk(uint8, start, end) {
        var tmp;
        var output = [];
        for (var i2 = start; i2 < end; i2 += 3) {
          tmp = (uint8[i2] << 16 & 16711680) + (uint8[i2 + 1] << 8 & 65280) + (uint8[i2 + 2] & 255);
          output.push(tripletToBase64(tmp));
        }
        return output.join("");
      }
      function fromByteArray(uint8) {
        var tmp;
        var len2 = uint8.length;
        var extraBytes = len2 % 3;
        var parts = [];
        var maxChunkLength = 16383;
        for (var i2 = 0, len22 = len2 - extraBytes; i2 < len22; i2 += maxChunkLength) {
          parts.push(encodeChunk(uint8, i2, i2 + maxChunkLength > len22 ? len22 : i2 + maxChunkLength));
        }
        if (extraBytes === 1) {
          tmp = uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
          );
        } else if (extraBytes === 2) {
          tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
          );
        }
        return parts.join("");
      }
    }
  });

  // node_modules/ieee754/index.js
  var require_ieee754 = __commonJS({
    "node_modules/ieee754/index.js"(exports) {
      init_browser_buffer();
      exports.read = function(buffer3, offset, isLE, mLen, nBytes) {
        var e, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i = isLE ? nBytes - 1 : 0;
        var d = isLE ? -1 : 1;
        var s = buffer3[offset + i];
        i += d;
        e = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e = e * 256 + buffer3[offset + i], i += d, nBits -= 8) {
        }
        m = e & (1 << -nBits) - 1;
        e >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer3[offset + i], i += d, nBits -= 8) {
        }
        if (e === 0) {
          e = 1 - eBias;
        } else if (e === eMax) {
          return m ? NaN : (s ? -1 : 1) * Infinity;
        } else {
          m = m + Math.pow(2, mLen);
          e = e - eBias;
        }
        return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
      };
      exports.write = function(buffer3, value, offset, isLE, mLen, nBytes) {
        var e, m, c;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
        var i = isLE ? 0 : nBytes - 1;
        var d = isLE ? 1 : -1;
        var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
        value = Math.abs(value);
        if (isNaN(value) || value === Infinity) {
          m = isNaN(value) ? 1 : 0;
          e = eMax;
        } else {
          e = Math.floor(Math.log(value) / Math.LN2);
          if (value * (c = Math.pow(2, -e)) < 1) {
            e--;
            c *= 2;
          }
          if (e + eBias >= 1) {
            value += rt / c;
          } else {
            value += rt * Math.pow(2, 1 - eBias);
          }
          if (value * c >= 2) {
            e++;
            c /= 2;
          }
          if (e + eBias >= eMax) {
            m = 0;
            e = eMax;
          } else if (e + eBias >= 1) {
            m = (value * c - 1) * Math.pow(2, mLen);
            e = e + eBias;
          } else {
            m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
            e = 0;
          }
        }
        for (; mLen >= 8; buffer3[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
        }
        e = e << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer3[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
        }
        buffer3[offset + i - d] |= s * 128;
      };
    }
  });

  // node_modules/buffer/index.js
  var require_buffer = __commonJS({
    "node_modules/buffer/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      var base64 = require_base64_js();
      var ieee754 = require_ieee754();
      var customInspectSymbol = typeof Symbol === "function" && typeof Symbol["for"] === "function" ? Symbol["for"]("nodejs.util.inspect.custom") : null;
      exports.Buffer = Buffer5;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer5.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer5.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
        console.error(
          "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
        );
      }
      function typedArraySupport() {
        try {
          const arr = new Uint8Array(1);
          const proto = { foo: function() {
            return 42;
          } };
          Object.setPrototypeOf(proto, Uint8Array.prototype);
          Object.setPrototypeOf(arr, proto);
          return arr.foo() === 42;
        } catch (e) {
          return false;
        }
      }
      Object.defineProperty(Buffer5.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer5.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer5.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer5.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer5.prototype);
        return buf;
      }
      function Buffer5(arg, encodingOrOffset, length) {
        if (typeof arg === "number") {
          if (typeof encodingOrOffset === "string") {
            throw new TypeError(
              'The "string" argument must be of type string. Received type number'
            );
          }
          return allocUnsafe(arg);
        }
        return from(arg, encodingOrOffset, length);
      }
      Buffer5.poolSize = 8192;
      function from(value, encodingOrOffset, length) {
        if (typeof value === "string") {
          return fromString(value, encodingOrOffset);
        }
        if (ArrayBuffer.isView(value)) {
          return fromArrayView(value);
        }
        if (value == null) {
          throw new TypeError(
            "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
          );
        }
        if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer)) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof SharedArrayBuffer !== "undefined" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer))) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof value === "number") {
          throw new TypeError(
            'The "value" argument must not be of type number. Received type number'
          );
        }
        const valueOf = value.valueOf && value.valueOf();
        if (valueOf != null && valueOf !== value) {
          return Buffer5.from(valueOf, encodingOrOffset, length);
        }
        const b = fromObject(value);
        if (b) return b;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer5.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer5.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer5.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer5, Uint8Array);
      function assertSize(size) {
        if (typeof size !== "number") {
          throw new TypeError('"size" argument must be of type number');
        } else if (size < 0) {
          throw new RangeError('The value "' + size + '" is invalid for option "size"');
        }
      }
      function alloc(size, fill, encoding) {
        assertSize(size);
        if (size <= 0) {
          return createBuffer(size);
        }
        if (fill !== void 0) {
          return typeof encoding === "string" ? createBuffer(size).fill(fill, encoding) : createBuffer(size).fill(fill);
        }
        return createBuffer(size);
      }
      Buffer5.alloc = function(size, fill, encoding) {
        return alloc(size, fill, encoding);
      };
      function allocUnsafe(size) {
        assertSize(size);
        return createBuffer(size < 0 ? 0 : checked(size) | 0);
      }
      Buffer5.allocUnsafe = function(size) {
        return allocUnsafe(size);
      };
      Buffer5.allocUnsafeSlow = function(size) {
        return allocUnsafe(size);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer5.isEncoding(encoding)) {
          throw new TypeError("Unknown encoding: " + encoding);
        }
        const length = byteLength(string, encoding) | 0;
        let buf = createBuffer(length);
        const actual = buf.write(string, encoding);
        if (actual !== length) {
          buf = buf.slice(0, actual);
        }
        return buf;
      }
      function fromArrayLike(array) {
        const length = array.length < 0 ? 0 : checked(array.length) | 0;
        const buf = createBuffer(length);
        for (let i = 0; i < length; i += 1) {
          buf[i] = array[i] & 255;
        }
        return buf;
      }
      function fromArrayView(arrayView) {
        if (isInstance(arrayView, Uint8Array)) {
          const copy = new Uint8Array(arrayView);
          return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
        }
        return fromArrayLike(arrayView);
      }
      function fromArrayBuffer(array, byteOffset, length) {
        if (byteOffset < 0 || array.byteLength < byteOffset) {
          throw new RangeError('"offset" is outside of buffer bounds');
        }
        if (array.byteLength < byteOffset + (length || 0)) {
          throw new RangeError('"length" is outside of buffer bounds');
        }
        let buf;
        if (byteOffset === void 0 && length === void 0) {
          buf = new Uint8Array(array);
        } else if (length === void 0) {
          buf = new Uint8Array(array, byteOffset);
        } else {
          buf = new Uint8Array(array, byteOffset, length);
        }
        Object.setPrototypeOf(buf, Buffer5.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer5.isBuffer(obj)) {
          const len = checked(obj.length) | 0;
          const buf = createBuffer(len);
          if (buf.length === 0) {
            return buf;
          }
          obj.copy(buf, 0, 0, len);
          return buf;
        }
        if (obj.length !== void 0) {
          if (typeof obj.length !== "number" || numberIsNaN(obj.length)) {
            return createBuffer(0);
          }
          return fromArrayLike(obj);
        }
        if (obj.type === "Buffer" && Array.isArray(obj.data)) {
          return fromArrayLike(obj.data);
        }
      }
      function checked(length) {
        if (length >= K_MAX_LENGTH) {
          throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
        }
        return length | 0;
      }
      function SlowBuffer(length) {
        if (+length != length) {
          length = 0;
        }
        return Buffer5.alloc(+length);
      }
      Buffer5.isBuffer = function isBuffer(b) {
        return b != null && b._isBuffer === true && b !== Buffer5.prototype;
      };
      Buffer5.compare = function compare(a, b) {
        if (isInstance(a, Uint8Array)) a = Buffer5.from(a, a.offset, a.byteLength);
        if (isInstance(b, Uint8Array)) b = Buffer5.from(b, b.offset, b.byteLength);
        if (!Buffer5.isBuffer(a) || !Buffer5.isBuffer(b)) {
          throw new TypeError(
            'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
          );
        }
        if (a === b) return 0;
        let x = a.length;
        let y = b.length;
        for (let i = 0, len = Math.min(x, y); i < len; ++i) {
          if (a[i] !== b[i]) {
            x = a[i];
            y = b[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      Buffer5.isEncoding = function isEncoding(encoding) {
        switch (String(encoding).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      Buffer5.concat = function concat(list, length) {
        if (!Array.isArray(list)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list.length === 0) {
          return Buffer5.alloc(0);
        }
        let i;
        if (length === void 0) {
          length = 0;
          for (i = 0; i < list.length; ++i) {
            length += list[i].length;
          }
        }
        const buffer3 = Buffer5.allocUnsafe(length);
        let pos = 0;
        for (i = 0; i < list.length; ++i) {
          let buf = list[i];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer3.length) {
              if (!Buffer5.isBuffer(buf)) buf = Buffer5.from(buf);
              buf.copy(buffer3, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer3,
                buf,
                pos
              );
            }
          } else if (!Buffer5.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer3, pos);
          }
          pos += buf.length;
        }
        return buffer3;
      };
      function byteLength(string, encoding) {
        if (Buffer5.isBuffer(string)) {
          return string.length;
        }
        if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
          return string.byteLength;
        }
        if (typeof string !== "string") {
          throw new TypeError(
            'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
          );
        }
        const len = string.length;
        const mustMatch = arguments.length > 2 && arguments[2] === true;
        if (!mustMatch && len === 0) return 0;
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "ascii":
            case "latin1":
            case "binary":
              return len;
            case "utf8":
            case "utf-8":
              return utf8ToBytes(string).length;
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return len * 2;
            case "hex":
              return len >>> 1;
            case "base64":
              return base64ToBytes(string).length;
            default:
              if (loweredCase) {
                return mustMatch ? -1 : utf8ToBytes(string).length;
              }
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer5.byteLength = byteLength;
      function slowToString(encoding, start, end) {
        let loweredCase = false;
        if (start === void 0 || start < 0) {
          start = 0;
        }
        if (start > this.length) {
          return "";
        }
        if (end === void 0 || end > this.length) {
          end = this.length;
        }
        if (end <= 0) {
          return "";
        }
        end >>>= 0;
        start >>>= 0;
        if (end <= start) {
          return "";
        }
        if (!encoding) encoding = "utf8";
        while (true) {
          switch (encoding) {
            case "hex":
              return hexSlice(this, start, end);
            case "utf8":
            case "utf-8":
              return utf8Slice(this, start, end);
            case "ascii":
              return asciiSlice(this, start, end);
            case "latin1":
            case "binary":
              return latin1Slice(this, start, end);
            case "base64":
              return base64Slice(this, start, end);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return utf16leSlice(this, start, end);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = (encoding + "").toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer5.prototype._isBuffer = true;
      function swap(b, n, m) {
        const i = b[n];
        b[n] = b[m];
        b[m] = i;
      }
      Buffer5.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i = 0; i < len; i += 2) {
          swap(this, i, i + 1);
        }
        return this;
      };
      Buffer5.prototype.swap32 = function swap32() {
        const len = this.length;
        if (len % 4 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 32-bits");
        }
        for (let i = 0; i < len; i += 4) {
          swap(this, i, i + 3);
          swap(this, i + 1, i + 2);
        }
        return this;
      };
      Buffer5.prototype.swap64 = function swap64() {
        const len = this.length;
        if (len % 8 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 64-bits");
        }
        for (let i = 0; i < len; i += 8) {
          swap(this, i, i + 7);
          swap(this, i + 1, i + 6);
          swap(this, i + 2, i + 5);
          swap(this, i + 3, i + 4);
        }
        return this;
      };
      Buffer5.prototype.toString = function toString() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer5.prototype.toLocaleString = Buffer5.prototype.toString;
      Buffer5.prototype.equals = function equals(b) {
        if (!Buffer5.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
        if (this === b) return true;
        return Buffer5.compare(this, b) === 0;
      };
      Buffer5.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer5.prototype[customInspectSymbol] = Buffer5.prototype.inspect;
      }
      Buffer5.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer5.from(target, target.offset, target.byteLength);
        }
        if (!Buffer5.isBuffer(target)) {
          throw new TypeError(
            'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
          );
        }
        if (start === void 0) {
          start = 0;
        }
        if (end === void 0) {
          end = target ? target.length : 0;
        }
        if (thisStart === void 0) {
          thisStart = 0;
        }
        if (thisEnd === void 0) {
          thisEnd = this.length;
        }
        if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
          throw new RangeError("out of range index");
        }
        if (thisStart >= thisEnd && start >= end) {
          return 0;
        }
        if (thisStart >= thisEnd) {
          return -1;
        }
        if (start >= end) {
          return 1;
        }
        start >>>= 0;
        end >>>= 0;
        thisStart >>>= 0;
        thisEnd >>>= 0;
        if (this === target) return 0;
        let x = thisEnd - thisStart;
        let y = end - start;
        const len = Math.min(x, y);
        const thisCopy = this.slice(thisStart, thisEnd);
        const targetCopy = target.slice(start, end);
        for (let i = 0; i < len; ++i) {
          if (thisCopy[i] !== targetCopy[i]) {
            x = thisCopy[i];
            y = targetCopy[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      function bidirectionalIndexOf(buffer3, val, byteOffset, encoding, dir) {
        if (buffer3.length === 0) return -1;
        if (typeof byteOffset === "string") {
          encoding = byteOffset;
          byteOffset = 0;
        } else if (byteOffset > 2147483647) {
          byteOffset = 2147483647;
        } else if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
        byteOffset = +byteOffset;
        if (numberIsNaN(byteOffset)) {
          byteOffset = dir ? 0 : buffer3.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer3.length + byteOffset;
        if (byteOffset >= buffer3.length) {
          if (dir) return -1;
          else byteOffset = buffer3.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer5.from(val, encoding);
        }
        if (Buffer5.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer3, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer3, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer3, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer3, [val], byteOffset, encoding, dir);
        }
        throw new TypeError("val must be string, number or Buffer");
      }
      function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
        let indexSize = 1;
        let arrLength = arr.length;
        let valLength = val.length;
        if (encoding !== void 0) {
          encoding = String(encoding).toLowerCase();
          if (encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le") {
            if (arr.length < 2 || val.length < 2) {
              return -1;
            }
            indexSize = 2;
            arrLength /= 2;
            valLength /= 2;
            byteOffset /= 2;
          }
        }
        function read(buf, i2) {
          if (indexSize === 1) {
            return buf[i2];
          } else {
            return buf.readUInt16BE(i2 * indexSize);
          }
        }
        let i;
        if (dir) {
          let foundIndex = -1;
          for (i = byteOffset; i < arrLength; i++) {
            if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
              if (foundIndex === -1) foundIndex = i;
              if (i - foundIndex + 1 === valLength) return foundIndex * indexSize;
            } else {
              if (foundIndex !== -1) i -= i - foundIndex;
              foundIndex = -1;
            }
          }
        } else {
          if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
          for (i = byteOffset; i >= 0; i--) {
            let found = true;
            for (let j = 0; j < valLength; j++) {
              if (read(arr, i + j) !== read(val, j)) {
                found = false;
                break;
              }
            }
            if (found) return i;
          }
        }
        return -1;
      }
      Buffer5.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer5.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer5.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
      };
      function hexWrite(buf, string, offset, length) {
        offset = Number(offset) || 0;
        const remaining = buf.length - offset;
        if (!length) {
          length = remaining;
        } else {
          length = Number(length);
          if (length > remaining) {
            length = remaining;
          }
        }
        const strLen = string.length;
        if (length > strLen / 2) {
          length = strLen / 2;
        }
        let i;
        for (i = 0; i < length; ++i) {
          const parsed = parseInt(string.substr(i * 2, 2), 16);
          if (numberIsNaN(parsed)) return i;
          buf[offset + i] = parsed;
        }
        return i;
      }
      function utf8Write(buf, string, offset, length) {
        return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
      }
      function asciiWrite(buf, string, offset, length) {
        return blitBuffer(asciiToBytes(string), buf, offset, length);
      }
      function base64Write(buf, string, offset, length) {
        return blitBuffer(base64ToBytes(string), buf, offset, length);
      }
      function ucs2Write(buf, string, offset, length) {
        return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
      }
      Buffer5.prototype.write = function write(string, offset, length, encoding) {
        if (offset === void 0) {
          encoding = "utf8";
          length = this.length;
          offset = 0;
        } else if (length === void 0 && typeof offset === "string") {
          encoding = offset;
          length = this.length;
          offset = 0;
        } else if (isFinite(offset)) {
          offset = offset >>> 0;
          if (isFinite(length)) {
            length = length >>> 0;
            if (encoding === void 0) encoding = "utf8";
          } else {
            encoding = length;
            length = void 0;
          }
        } else {
          throw new Error(
            "Buffer.write(string, encoding, offset[, length]) is no longer supported"
          );
        }
        const remaining = this.length - offset;
        if (length === void 0 || length > remaining) length = remaining;
        if (string.length > 0 && (length < 0 || offset < 0) || offset > this.length) {
          throw new RangeError("Attempt to write outside buffer bounds");
        }
        if (!encoding) encoding = "utf8";
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "hex":
              return hexWrite(this, string, offset, length);
            case "utf8":
            case "utf-8":
              return utf8Write(this, string, offset, length);
            case "ascii":
            case "latin1":
            case "binary":
              return asciiWrite(this, string, offset, length);
            case "base64":
              return base64Write(this, string, offset, length);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return ucs2Write(this, string, offset, length);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      };
      Buffer5.prototype.toJSON = function toJSON() {
        return {
          type: "Buffer",
          data: Array.prototype.slice.call(this._arr || this, 0)
        };
      };
      function base64Slice(buf, start, end) {
        if (start === 0 && end === buf.length) {
          return base64.fromByteArray(buf);
        } else {
          return base64.fromByteArray(buf.slice(start, end));
        }
      }
      function utf8Slice(buf, start, end) {
        end = Math.min(buf.length, end);
        const res = [];
        let i = start;
        while (i < end) {
          const firstByte = buf[i];
          let codePoint = null;
          let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
          if (i + bytesPerSequence <= end) {
            let secondByte, thirdByte, fourthByte, tempCodePoint;
            switch (bytesPerSequence) {
              case 1:
                if (firstByte < 128) {
                  codePoint = firstByte;
                }
                break;
              case 2:
                secondByte = buf[i + 1];
                if ((secondByte & 192) === 128) {
                  tempCodePoint = (firstByte & 31) << 6 | secondByte & 63;
                  if (tempCodePoint > 127) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 3:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63;
                  if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 4:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                fourthByte = buf[i + 3];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63;
                  if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                    codePoint = tempCodePoint;
                  }
                }
            }
          }
          if (codePoint === null) {
            codePoint = 65533;
            bytesPerSequence = 1;
          } else if (codePoint > 65535) {
            codePoint -= 65536;
            res.push(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          res.push(codePoint);
          i += bytesPerSequence;
        }
        return decodeCodePointsArray(res);
      }
      var MAX_ARGUMENTS_LENGTH = 4096;
      function decodeCodePointsArray(codePoints) {
        const len = codePoints.length;
        if (len <= MAX_ARGUMENTS_LENGTH) {
          return String.fromCharCode.apply(String, codePoints);
        }
        let res = "";
        let i = 0;
        while (i < len) {
          res += String.fromCharCode.apply(
            String,
            codePoints.slice(i, i += MAX_ARGUMENTS_LENGTH)
          );
        }
        return res;
      }
      function asciiSlice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i] & 127);
        }
        return ret;
      }
      function latin1Slice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i]);
        }
        return ret;
      }
      function hexSlice(buf, start, end) {
        const len = buf.length;
        if (!start || start < 0) start = 0;
        if (!end || end < 0 || end > len) end = len;
        let out = "";
        for (let i = start; i < end; ++i) {
          out += hexSliceLookupTable[buf[i]];
        }
        return out;
      }
      function utf16leSlice(buf, start, end) {
        const bytes = buf.slice(start, end);
        let res = "";
        for (let i = 0; i < bytes.length - 1; i += 2) {
          res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
        }
        return res;
      }
      Buffer5.prototype.slice = function slice(start, end) {
        const len = this.length;
        start = ~~start;
        end = end === void 0 ? len : ~~end;
        if (start < 0) {
          start += len;
          if (start < 0) start = 0;
        } else if (start > len) {
          start = len;
        }
        if (end < 0) {
          end += len;
          if (end < 0) end = 0;
        } else if (end > len) {
          end = len;
        }
        if (end < start) end = start;
        const newBuf = this.subarray(start, end);
        Object.setPrototypeOf(newBuf, Buffer5.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer5.prototype.readUintLE = Buffer5.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        return val;
      };
      Buffer5.prototype.readUintBE = Buffer5.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          checkOffset(offset, byteLength2, this.length);
        }
        let val = this[offset + --byteLength2];
        let mul = 1;
        while (byteLength2 > 0 && (mul *= 256)) {
          val += this[offset + --byteLength2] * mul;
        }
        return val;
      };
      Buffer5.prototype.readUint8 = Buffer5.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer5.prototype.readUint16LE = Buffer5.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer5.prototype.readUint16BE = Buffer5.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer5.prototype.readUint32LE = Buffer5.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer5.prototype.readUint32BE = Buffer5.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer5.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const lo = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
        const hi = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
        return BigInt(lo) + (BigInt(hi) << BigInt(32));
      });
      Buffer5.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const hi = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        const lo = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
        return (BigInt(hi) << BigInt(32)) + BigInt(lo);
      });
      Buffer5.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer5.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let i = byteLength2;
        let mul = 1;
        let val = this[offset + --i];
        while (i > 0 && (mul *= 256)) {
          val += this[offset + --i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer5.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer5.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer5.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer5.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer5.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer5.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
        return (BigInt(val) << BigInt(32)) + BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24);
      });
      Buffer5.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = (first << 24) + // Overflow
        this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        return (BigInt(val) << BigInt(32)) + BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last);
      });
      Buffer5.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer5.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer5.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer5.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer5.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer5.prototype.writeUintLE = Buffer5.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let mul = 1;
        let i = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeUintBE = Buffer5.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeUint8 = Buffer5.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer5.prototype.writeUint16LE = Buffer5.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer5.prototype.writeUint16BE = Buffer5.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer5.prototype.writeUint32LE = Buffer5.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer5.prototype.writeUint32BE = Buffer5.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      function wrtBigUInt64LE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        return offset;
      }
      function wrtBigUInt64BE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset + 7] = lo;
        lo = lo >> 8;
        buf[offset + 6] = lo;
        lo = lo >> 8;
        buf[offset + 5] = lo;
        lo = lo >> 8;
        buf[offset + 4] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset + 3] = hi;
        hi = hi >> 8;
        buf[offset + 2] = hi;
        hi = hi >> 8;
        buf[offset + 1] = hi;
        hi = hi >> 8;
        buf[offset] = hi;
        return offset + 8;
      }
      Buffer5.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer5.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer5.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = 0;
        let mul = 1;
        let sub = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i - 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        let sub = 0;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i + 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer5.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer5.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer5.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer5.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        if (value < 0) value = 4294967295 + value + 1;
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      Buffer5.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer5.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function checkIEEE754(buf, value, offset, ext, max, min) {
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
        if (offset < 0) throw new RangeError("Index out of range");
      }
      function writeFloat(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
        }
        ieee754.write(buf, value, offset, littleEndian, 23, 4);
        return offset + 4;
      }
      Buffer5.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer5.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
        return writeFloat(this, value, offset, false, noAssert);
      };
      function writeDouble(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
        }
        ieee754.write(buf, value, offset, littleEndian, 52, 8);
        return offset + 8;
      }
      Buffer5.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer5.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer5.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer5.isBuffer(target)) throw new TypeError("argument should be a Buffer");
        if (!start) start = 0;
        if (!end && end !== 0) end = this.length;
        if (targetStart >= target.length) targetStart = target.length;
        if (!targetStart) targetStart = 0;
        if (end > 0 && end < start) end = start;
        if (end === start) return 0;
        if (target.length === 0 || this.length === 0) return 0;
        if (targetStart < 0) {
          throw new RangeError("targetStart out of bounds");
        }
        if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
        if (end < 0) throw new RangeError("sourceEnd out of bounds");
        if (end > this.length) end = this.length;
        if (target.length - targetStart < end - start) {
          end = target.length - targetStart + start;
        }
        const len = end - start;
        if (this === target && typeof Uint8Array.prototype.copyWithin === "function") {
          this.copyWithin(targetStart, start, end);
        } else {
          Uint8Array.prototype.set.call(
            target,
            this.subarray(start, end),
            targetStart
          );
        }
        return len;
      };
      Buffer5.prototype.fill = function fill(val, start, end, encoding) {
        if (typeof val === "string") {
          if (typeof start === "string") {
            encoding = start;
            start = 0;
            end = this.length;
          } else if (typeof end === "string") {
            encoding = end;
            end = this.length;
          }
          if (encoding !== void 0 && typeof encoding !== "string") {
            throw new TypeError("encoding must be a string");
          }
          if (typeof encoding === "string" && !Buffer5.isEncoding(encoding)) {
            throw new TypeError("Unknown encoding: " + encoding);
          }
          if (val.length === 1) {
            const code = val.charCodeAt(0);
            if (encoding === "utf8" && code < 128 || encoding === "latin1") {
              val = code;
            }
          }
        } else if (typeof val === "number") {
          val = val & 255;
        } else if (typeof val === "boolean") {
          val = Number(val);
        }
        if (start < 0 || this.length < start || this.length < end) {
          throw new RangeError("Out of range index");
        }
        if (end <= start) {
          return this;
        }
        start = start >>> 0;
        end = end === void 0 ? this.length : end >>> 0;
        if (!val) val = 0;
        let i;
        if (typeof val === "number") {
          for (i = start; i < end; ++i) {
            this[i] = val;
          }
        } else {
          const bytes = Buffer5.isBuffer(val) ? val : Buffer5.from(val, encoding);
          const len = bytes.length;
          if (len === 0) {
            throw new TypeError('The value "' + val + '" is invalid for argument "value"');
          }
          for (i = 0; i < end - start; ++i) {
            this[i + start] = bytes[i % len];
          }
        }
        return this;
      };
      var errors = {};
      function E(sym, getMessage, Base) {
        errors[sym] = class NodeError extends Base {
          constructor() {
            super();
            Object.defineProperty(this, "message", {
              value: getMessage.apply(this, arguments),
              writable: true,
              configurable: true
            });
            this.name = `${this.name} [${sym}]`;
            this.stack;
            delete this.name;
          }
          get code() {
            return sym;
          }
          set code(value) {
            Object.defineProperty(this, "code", {
              configurable: true,
              enumerable: true,
              value,
              writable: true
            });
          }
          toString() {
            return `${this.name} [${sym}]: ${this.message}`;
          }
        };
      }
      E(
        "ERR_BUFFER_OUT_OF_BOUNDS",
        function(name) {
          if (name) {
            return `${name} is outside of buffer bounds`;
          }
          return "Attempt to access memory outside buffer bounds";
        },
        RangeError
      );
      E(
        "ERR_INVALID_ARG_TYPE",
        function(name, actual) {
          return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
        },
        TypeError
      );
      E(
        "ERR_OUT_OF_RANGE",
        function(str, range, input) {
          let msg = `The value of "${str}" is out of range.`;
          let received = input;
          if (Number.isInteger(input) && Math.abs(input) > 2 ** 32) {
            received = addNumericalSeparator(String(input));
          } else if (typeof input === "bigint") {
            received = String(input);
            if (input > BigInt(2) ** BigInt(32) || input < -(BigInt(2) ** BigInt(32))) {
              received = addNumericalSeparator(received);
            }
            received += "n";
          }
          msg += ` It must be ${range}. Received ${received}`;
          return msg;
        },
        RangeError
      );
      function addNumericalSeparator(val) {
        let res = "";
        let i = val.length;
        const start = val[0] === "-" ? 1 : 0;
        for (; i >= start + 4; i -= 3) {
          res = `_${val.slice(i - 3, i)}${res}`;
        }
        return `${val.slice(0, i)}${res}`;
      }
      function checkBounds(buf, offset, byteLength2) {
        validateNumber(offset, "offset");
        if (buf[offset] === void 0 || buf[offset + byteLength2] === void 0) {
          boundsError(offset, buf.length - (byteLength2 + 1));
        }
      }
      function checkIntBI(value, min, max, buf, offset, byteLength2) {
        if (value > max || value < min) {
          const n = typeof min === "bigint" ? "n" : "";
          let range;
          if (byteLength2 > 3) {
            if (min === 0 || min === BigInt(0)) {
              range = `>= 0${n} and < 2${n} ** ${(byteLength2 + 1) * 8}${n}`;
            } else {
              range = `>= -(2${n} ** ${(byteLength2 + 1) * 8 - 1}${n}) and < 2 ** ${(byteLength2 + 1) * 8 - 1}${n}`;
            }
          } else {
            range = `>= ${min}${n} and <= ${max}${n}`;
          }
          throw new errors.ERR_OUT_OF_RANGE("value", range, value);
        }
        checkBounds(buf, offset, byteLength2);
      }
      function validateNumber(value, name) {
        if (typeof value !== "number") {
          throw new errors.ERR_INVALID_ARG_TYPE(name, "number", value);
        }
      }
      function boundsError(value, length, type) {
        if (Math.floor(value) !== value) {
          validateNumber(value, type);
          throw new errors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value);
        }
        if (length < 0) {
          throw new errors.ERR_BUFFER_OUT_OF_BOUNDS();
        }
        throw new errors.ERR_OUT_OF_RANGE(
          type || "offset",
          `>= ${type ? 1 : 0} and <= ${length}`,
          value
        );
      }
      var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
      function base64clean(str) {
        str = str.split("=")[0];
        str = str.trim().replace(INVALID_BASE64_RE, "");
        if (str.length < 2) return "";
        while (str.length % 4 !== 0) {
          str = str + "=";
        }
        return str;
      }
      function utf8ToBytes(string, units) {
        units = units || Infinity;
        let codePoint;
        const length = string.length;
        let leadSurrogate = null;
        const bytes = [];
        for (let i = 0; i < length; ++i) {
          codePoint = string.charCodeAt(i);
          if (codePoint > 55295 && codePoint < 57344) {
            if (!leadSurrogate) {
              if (codePoint > 56319) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              } else if (i + 1 === length) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              }
              leadSurrogate = codePoint;
              continue;
            }
            if (codePoint < 56320) {
              if ((units -= 3) > -1) bytes.push(239, 191, 189);
              leadSurrogate = codePoint;
              continue;
            }
            codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
          } else if (leadSurrogate) {
            if ((units -= 3) > -1) bytes.push(239, 191, 189);
          }
          leadSurrogate = null;
          if (codePoint < 128) {
            if ((units -= 1) < 0) break;
            bytes.push(codePoint);
          } else if (codePoint < 2048) {
            if ((units -= 2) < 0) break;
            bytes.push(
              codePoint >> 6 | 192,
              codePoint & 63 | 128
            );
          } else if (codePoint < 65536) {
            if ((units -= 3) < 0) break;
            bytes.push(
              codePoint >> 12 | 224,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else if (codePoint < 1114112) {
            if ((units -= 4) < 0) break;
            bytes.push(
              codePoint >> 18 | 240,
              codePoint >> 12 & 63 | 128,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else {
            throw new Error("Invalid code point");
          }
        }
        return bytes;
      }
      function asciiToBytes(str) {
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          byteArray.push(str.charCodeAt(i) & 255);
        }
        return byteArray;
      }
      function utf16leToBytes(str, units) {
        let c, hi, lo;
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          if ((units -= 2) < 0) break;
          c = str.charCodeAt(i);
          hi = c >> 8;
          lo = c % 256;
          byteArray.push(lo);
          byteArray.push(hi);
        }
        return byteArray;
      }
      function base64ToBytes(str) {
        return base64.toByteArray(base64clean(str));
      }
      function blitBuffer(src, dst, offset, length) {
        let i;
        for (i = 0; i < length; ++i) {
          if (i + offset >= dst.length || i >= src.length) break;
          dst[i + offset] = src[i];
        }
        return i;
      }
      function isInstance(obj, type) {
        return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
      }
      function numberIsNaN(obj) {
        return obj !== obj;
      }
      var hexSliceLookupTable = (function() {
        const alphabet = "0123456789abcdef";
        const table = new Array(256);
        for (let i = 0; i < 16; ++i) {
          const i16 = i * 16;
          for (let j = 0; j < 16; ++j) {
            table[i16 + j] = alphabet[i] + alphabet[j];
          }
        }
        return table;
      })();
      function defineBigIntMethod(fn) {
        return typeof BigInt === "undefined" ? BufferBigIntNotDefined : fn;
      }
      function BufferBigIntNotDefined() {
        throw new Error("BigInt not supported");
      }
    }
  });

  // scripts/browser-buffer.mjs
  var import_buffer;
  var init_browser_buffer = __esm({
    "scripts/browser-buffer.mjs"() {
      "use strict";
      import_buffer = __toESM(require_buffer(), 1);
    }
  });

  // node_modules/async/lib/async.js
  var require_async = __commonJS({
    "node_modules/async/lib/async.js"(exports, module) {
      init_browser_buffer();
      (function() {
        var async = {};
        var root, previous_async;
        root = this;
        if (root != null) {
          previous_async = root.async;
        }
        async.noConflict = function() {
          root.async = previous_async;
          return async;
        };
        function only_once(fn) {
          var called = false;
          return function() {
            if (called) throw new Error("Callback was already called.");
            called = true;
            fn.apply(root, arguments);
          };
        }
        var _toString = Object.prototype.toString;
        var _isArray = Array.isArray || function(obj) {
          return _toString.call(obj) === "[object Array]";
        };
        var _each = function(arr, iterator) {
          for (var i = 0; i < arr.length; i += 1) {
            iterator(arr[i], i, arr);
          }
        };
        var _map = function(arr, iterator) {
          if (arr.map) {
            return arr.map(iterator);
          }
          var results = [];
          _each(arr, function(x, i, a) {
            results.push(iterator(x, i, a));
          });
          return results;
        };
        var _reduce = function(arr, iterator, memo) {
          if (arr.reduce) {
            return arr.reduce(iterator, memo);
          }
          _each(arr, function(x, i, a) {
            memo = iterator(memo, x, i, a);
          });
          return memo;
        };
        var _keys = function(obj) {
          if (Object.keys) {
            return Object.keys(obj);
          }
          var keys = [];
          for (var k in obj) {
            if (obj.hasOwnProperty(k)) {
              keys.push(k);
            }
          }
          return keys;
        };
        if (typeof process === "undefined" || !process.nextTick) {
          if (typeof setImmediate === "function") {
            async.nextTick = function(fn) {
              setImmediate(fn);
            };
            async.setImmediate = async.nextTick;
          } else {
            async.nextTick = function(fn) {
              setTimeout(fn, 0);
            };
            async.setImmediate = async.nextTick;
          }
        } else {
          async.nextTick = process.nextTick;
          if (typeof setImmediate !== "undefined") {
            async.setImmediate = function(fn) {
              setImmediate(fn);
            };
          } else {
            async.setImmediate = async.nextTick;
          }
        }
        async.each = function(arr, iterator, callback) {
          callback = callback || function() {
          };
          if (!arr.length) {
            return callback();
          }
          var completed = 0;
          _each(arr, function(x) {
            iterator(x, only_once(done));
          });
          function done(err) {
            if (err) {
              callback(err);
              callback = function() {
              };
            } else {
              completed += 1;
              if (completed >= arr.length) {
                callback();
              }
            }
          }
        };
        async.forEach = async.each;
        async.eachSeries = function(arr, iterator, callback) {
          callback = callback || function() {
          };
          if (!arr.length) {
            return callback();
          }
          var completed = 0;
          var iterate = function() {
            iterator(arr[completed], function(err) {
              if (err) {
                callback(err);
                callback = function() {
                };
              } else {
                completed += 1;
                if (completed >= arr.length) {
                  callback();
                } else {
                  iterate();
                }
              }
            });
          };
          iterate();
        };
        async.forEachSeries = async.eachSeries;
        async.eachLimit = function(arr, limit, iterator, callback) {
          var fn = _eachLimit(limit);
          fn.apply(null, [arr, iterator, callback]);
        };
        async.forEachLimit = async.eachLimit;
        var _eachLimit = function(limit) {
          return function(arr, iterator, callback) {
            callback = callback || function() {
            };
            if (!arr.length || limit <= 0) {
              return callback();
            }
            var completed = 0;
            var started = 0;
            var running = 0;
            (function replenish() {
              if (completed >= arr.length) {
                return callback();
              }
              while (running < limit && started < arr.length) {
                started += 1;
                running += 1;
                iterator(arr[started - 1], function(err) {
                  if (err) {
                    callback(err);
                    callback = function() {
                    };
                  } else {
                    completed += 1;
                    running -= 1;
                    if (completed >= arr.length) {
                      callback();
                    } else {
                      replenish();
                    }
                  }
                });
              }
            })();
          };
        };
        var doParallel = function(fn) {
          return function() {
            var args = Array.prototype.slice.call(arguments);
            return fn.apply(null, [async.each].concat(args));
          };
        };
        var doParallelLimit = function(limit, fn) {
          return function() {
            var args = Array.prototype.slice.call(arguments);
            return fn.apply(null, [_eachLimit(limit)].concat(args));
          };
        };
        var doSeries = function(fn) {
          return function() {
            var args = Array.prototype.slice.call(arguments);
            return fn.apply(null, [async.eachSeries].concat(args));
          };
        };
        var _asyncMap = function(eachfn, arr, iterator, callback) {
          arr = _map(arr, function(x, i) {
            return { index: i, value: x };
          });
          if (!callback) {
            eachfn(arr, function(x, callback2) {
              iterator(x.value, function(err) {
                callback2(err);
              });
            });
          } else {
            var results = [];
            eachfn(arr, function(x, callback2) {
              iterator(x.value, function(err, v) {
                results[x.index] = v;
                callback2(err);
              });
            }, function(err) {
              callback(err, results);
            });
          }
        };
        async.map = doParallel(_asyncMap);
        async.mapSeries = doSeries(_asyncMap);
        async.mapLimit = function(arr, limit, iterator, callback) {
          return _mapLimit(limit)(arr, iterator, callback);
        };
        var _mapLimit = function(limit) {
          return doParallelLimit(limit, _asyncMap);
        };
        async.reduce = function(arr, memo, iterator, callback) {
          async.eachSeries(arr, function(x, callback2) {
            iterator(memo, x, function(err, v) {
              memo = v;
              callback2(err);
            });
          }, function(err) {
            callback(err, memo);
          });
        };
        async.inject = async.reduce;
        async.foldl = async.reduce;
        async.reduceRight = function(arr, memo, iterator, callback) {
          var reversed = _map(arr, function(x) {
            return x;
          }).reverse();
          async.reduce(reversed, memo, iterator, callback);
        };
        async.foldr = async.reduceRight;
        var _filter = function(eachfn, arr, iterator, callback) {
          var results = [];
          arr = _map(arr, function(x, i) {
            return { index: i, value: x };
          });
          eachfn(arr, function(x, callback2) {
            iterator(x.value, function(v) {
              if (v) {
                results.push(x);
              }
              callback2();
            });
          }, function(err) {
            callback(_map(results.sort(function(a, b) {
              return a.index - b.index;
            }), function(x) {
              return x.value;
            }));
          });
        };
        async.filter = doParallel(_filter);
        async.filterSeries = doSeries(_filter);
        async.select = async.filter;
        async.selectSeries = async.filterSeries;
        var _reject = function(eachfn, arr, iterator, callback) {
          var results = [];
          arr = _map(arr, function(x, i) {
            return { index: i, value: x };
          });
          eachfn(arr, function(x, callback2) {
            iterator(x.value, function(v) {
              if (!v) {
                results.push(x);
              }
              callback2();
            });
          }, function(err) {
            callback(_map(results.sort(function(a, b) {
              return a.index - b.index;
            }), function(x) {
              return x.value;
            }));
          });
        };
        async.reject = doParallel(_reject);
        async.rejectSeries = doSeries(_reject);
        var _detect = function(eachfn, arr, iterator, main_callback) {
          eachfn(arr, function(x, callback) {
            iterator(x, function(result) {
              if (result) {
                main_callback(x);
                main_callback = function() {
                };
              } else {
                callback();
              }
            });
          }, function(err) {
            main_callback();
          });
        };
        async.detect = doParallel(_detect);
        async.detectSeries = doSeries(_detect);
        async.some = function(arr, iterator, main_callback) {
          async.each(arr, function(x, callback) {
            iterator(x, function(v) {
              if (v) {
                main_callback(true);
                main_callback = function() {
                };
              }
              callback();
            });
          }, function(err) {
            main_callback(false);
          });
        };
        async.any = async.some;
        async.every = function(arr, iterator, main_callback) {
          async.each(arr, function(x, callback) {
            iterator(x, function(v) {
              if (!v) {
                main_callback(false);
                main_callback = function() {
                };
              }
              callback();
            });
          }, function(err) {
            main_callback(true);
          });
        };
        async.all = async.every;
        async.sortBy = function(arr, iterator, callback) {
          async.map(arr, function(x, callback2) {
            iterator(x, function(err, criteria) {
              if (err) {
                callback2(err);
              } else {
                callback2(null, { value: x, criteria });
              }
            });
          }, function(err, results) {
            if (err) {
              return callback(err);
            } else {
              var fn = function(left, right) {
                var a = left.criteria, b = right.criteria;
                return a < b ? -1 : a > b ? 1 : 0;
              };
              callback(null, _map(results.sort(fn), function(x) {
                return x.value;
              }));
            }
          });
        };
        async.auto = function(tasks, callback) {
          callback = callback || function() {
          };
          var keys = _keys(tasks);
          var remainingTasks = keys.length;
          if (!remainingTasks) {
            return callback();
          }
          var results = {};
          var listeners = [];
          var addListener = function(fn) {
            listeners.unshift(fn);
          };
          var removeListener = function(fn) {
            for (var i = 0; i < listeners.length; i += 1) {
              if (listeners[i] === fn) {
                listeners.splice(i, 1);
                return;
              }
            }
          };
          var taskComplete = function() {
            remainingTasks--;
            _each(listeners.slice(0), function(fn) {
              fn();
            });
          };
          addListener(function() {
            if (!remainingTasks) {
              var theCallback = callback;
              callback = function() {
              };
              theCallback(null, results);
            }
          });
          _each(keys, function(k) {
            var task = _isArray(tasks[k]) ? tasks[k] : [tasks[k]];
            var taskCallback = function(err) {
              var args = Array.prototype.slice.call(arguments, 1);
              if (args.length <= 1) {
                args = args[0];
              }
              if (err) {
                var safeResults = {};
                _each(_keys(results), function(rkey) {
                  safeResults[rkey] = results[rkey];
                });
                safeResults[k] = args;
                callback(err, safeResults);
                callback = function() {
                };
              } else {
                results[k] = args;
                async.setImmediate(taskComplete);
              }
            };
            var requires = task.slice(0, Math.abs(task.length - 1)) || [];
            var ready = function() {
              return _reduce(requires, function(a, x) {
                return a && results.hasOwnProperty(x);
              }, true) && !results.hasOwnProperty(k);
            };
            if (ready()) {
              task[task.length - 1](taskCallback, results);
            } else {
              var listener = function() {
                if (ready()) {
                  removeListener(listener);
                  task[task.length - 1](taskCallback, results);
                }
              };
              addListener(listener);
            }
          });
        };
        async.retry = function(times, task, callback) {
          var DEFAULT_TIMES = 5;
          var attempts = [];
          if (typeof times === "function") {
            callback = task;
            task = times;
            times = DEFAULT_TIMES;
          }
          times = parseInt(times, 10) || DEFAULT_TIMES;
          var wrappedTask = function(wrappedCallback, wrappedResults) {
            var retryAttempt = function(task2, finalAttempt) {
              return function(seriesCallback) {
                task2(function(err, result) {
                  seriesCallback(!err || finalAttempt, { err, result });
                }, wrappedResults);
              };
            };
            while (times) {
              attempts.push(retryAttempt(task, !(times -= 1)));
            }
            async.series(attempts, function(done, data) {
              data = data[data.length - 1];
              (wrappedCallback || callback)(data.err, data.result);
            });
          };
          return callback ? wrappedTask() : wrappedTask;
        };
        async.waterfall = function(tasks, callback) {
          callback = callback || function() {
          };
          if (!_isArray(tasks)) {
            var err = new Error("First argument to waterfall must be an array of functions");
            return callback(err);
          }
          if (!tasks.length) {
            return callback();
          }
          var wrapIterator = function(iterator) {
            return function(err2) {
              if (err2) {
                callback.apply(null, arguments);
                callback = function() {
                };
              } else {
                var args = Array.prototype.slice.call(arguments, 1);
                var next = iterator.next();
                if (next) {
                  args.push(wrapIterator(next));
                } else {
                  args.push(callback);
                }
                async.setImmediate(function() {
                  iterator.apply(null, args);
                });
              }
            };
          };
          wrapIterator(async.iterator(tasks))();
        };
        var _parallel = function(eachfn, tasks, callback) {
          callback = callback || function() {
          };
          if (_isArray(tasks)) {
            eachfn.map(tasks, function(fn, callback2) {
              if (fn) {
                fn(function(err) {
                  var args = Array.prototype.slice.call(arguments, 1);
                  if (args.length <= 1) {
                    args = args[0];
                  }
                  callback2.call(null, err, args);
                });
              }
            }, callback);
          } else {
            var results = {};
            eachfn.each(_keys(tasks), function(k, callback2) {
              tasks[k](function(err) {
                var args = Array.prototype.slice.call(arguments, 1);
                if (args.length <= 1) {
                  args = args[0];
                }
                results[k] = args;
                callback2(err);
              });
            }, function(err) {
              callback(err, results);
            });
          }
        };
        async.parallel = function(tasks, callback) {
          _parallel({ map: async.map, each: async.each }, tasks, callback);
        };
        async.parallelLimit = function(tasks, limit, callback) {
          _parallel({ map: _mapLimit(limit), each: _eachLimit(limit) }, tasks, callback);
        };
        async.series = function(tasks, callback) {
          callback = callback || function() {
          };
          if (_isArray(tasks)) {
            async.mapSeries(tasks, function(fn, callback2) {
              if (fn) {
                fn(function(err) {
                  var args = Array.prototype.slice.call(arguments, 1);
                  if (args.length <= 1) {
                    args = args[0];
                  }
                  callback2.call(null, err, args);
                });
              }
            }, callback);
          } else {
            var results = {};
            async.eachSeries(_keys(tasks), function(k, callback2) {
              tasks[k](function(err) {
                var args = Array.prototype.slice.call(arguments, 1);
                if (args.length <= 1) {
                  args = args[0];
                }
                results[k] = args;
                callback2(err);
              });
            }, function(err) {
              callback(err, results);
            });
          }
        };
        async.iterator = function(tasks) {
          var makeCallback = function(index) {
            var fn = function() {
              if (tasks.length) {
                tasks[index].apply(null, arguments);
              }
              return fn.next();
            };
            fn.next = function() {
              return index < tasks.length - 1 ? makeCallback(index + 1) : null;
            };
            return fn;
          };
          return makeCallback(0);
        };
        async.apply = function(fn) {
          var args = Array.prototype.slice.call(arguments, 1);
          return function() {
            return fn.apply(
              null,
              args.concat(Array.prototype.slice.call(arguments))
            );
          };
        };
        var _concat = function(eachfn, arr, fn, callback) {
          var r = [];
          eachfn(arr, function(x, cb) {
            fn(x, function(err, y) {
              r = r.concat(y || []);
              cb(err);
            });
          }, function(err) {
            callback(err, r);
          });
        };
        async.concat = doParallel(_concat);
        async.concatSeries = doSeries(_concat);
        async.whilst = function(test, iterator, callback) {
          if (test()) {
            iterator(function(err) {
              if (err) {
                return callback(err);
              }
              async.whilst(test, iterator, callback);
            });
          } else {
            callback();
          }
        };
        async.doWhilst = function(iterator, test, callback) {
          iterator(function(err) {
            if (err) {
              return callback(err);
            }
            var args = Array.prototype.slice.call(arguments, 1);
            if (test.apply(null, args)) {
              async.doWhilst(iterator, test, callback);
            } else {
              callback();
            }
          });
        };
        async.until = function(test, iterator, callback) {
          if (!test()) {
            iterator(function(err) {
              if (err) {
                return callback(err);
              }
              async.until(test, iterator, callback);
            });
          } else {
            callback();
          }
        };
        async.doUntil = function(iterator, test, callback) {
          iterator(function(err) {
            if (err) {
              return callback(err);
            }
            var args = Array.prototype.slice.call(arguments, 1);
            if (!test.apply(null, args)) {
              async.doUntil(iterator, test, callback);
            } else {
              callback();
            }
          });
        };
        async.queue = function(worker, concurrency) {
          if (concurrency === void 0) {
            concurrency = 1;
          }
          function _insert(q2, data, pos, callback) {
            if (!q2.started) {
              q2.started = true;
            }
            if (!_isArray(data)) {
              data = [data];
            }
            if (data.length == 0) {
              return async.setImmediate(function() {
                if (q2.drain) {
                  q2.drain();
                }
              });
            }
            _each(data, function(task) {
              var item = {
                data: task,
                callback: typeof callback === "function" ? callback : null
              };
              if (pos) {
                q2.tasks.unshift(item);
              } else {
                q2.tasks.push(item);
              }
              if (q2.saturated && q2.tasks.length === q2.concurrency) {
                q2.saturated();
              }
              async.setImmediate(q2.process);
            });
          }
          var workers = 0;
          var q = {
            tasks: [],
            concurrency,
            saturated: null,
            empty: null,
            drain: null,
            started: false,
            paused: false,
            push: function(data, callback) {
              _insert(q, data, false, callback);
            },
            kill: function() {
              q.drain = null;
              q.tasks = [];
            },
            unshift: function(data, callback) {
              _insert(q, data, true, callback);
            },
            process: function() {
              if (!q.paused && workers < q.concurrency && q.tasks.length) {
                var task = q.tasks.shift();
                if (q.empty && q.tasks.length === 0) {
                  q.empty();
                }
                workers += 1;
                var next = function() {
                  workers -= 1;
                  if (task.callback) {
                    task.callback.apply(task, arguments);
                  }
                  if (q.drain && q.tasks.length + workers === 0) {
                    q.drain();
                  }
                  q.process();
                };
                var cb = only_once(next);
                worker(task.data, cb);
              }
            },
            length: function() {
              return q.tasks.length;
            },
            running: function() {
              return workers;
            },
            idle: function() {
              return q.tasks.length + workers === 0;
            },
            pause: function() {
              if (q.paused === true) {
                return;
              }
              q.paused = true;
            },
            resume: function() {
              if (q.paused === false) {
                return;
              }
              q.paused = false;
              for (var w = 1; w <= q.concurrency; w++) {
                async.setImmediate(q.process);
              }
            }
          };
          return q;
        };
        async.priorityQueue = function(worker, concurrency) {
          function _compareTasks(a, b) {
            return a.priority - b.priority;
          }
          ;
          function _binarySearch(sequence, item, compare) {
            var beg = -1, end = sequence.length - 1;
            while (beg < end) {
              var mid = beg + (end - beg + 1 >>> 1);
              if (compare(item, sequence[mid]) >= 0) {
                beg = mid;
              } else {
                end = mid - 1;
              }
            }
            return beg;
          }
          function _insert(q2, data, priority, callback) {
            if (!q2.started) {
              q2.started = true;
            }
            if (!_isArray(data)) {
              data = [data];
            }
            if (data.length == 0) {
              return async.setImmediate(function() {
                if (q2.drain) {
                  q2.drain();
                }
              });
            }
            _each(data, function(task) {
              var item = {
                data: task,
                priority,
                callback: typeof callback === "function" ? callback : null
              };
              q2.tasks.splice(_binarySearch(q2.tasks, item, _compareTasks) + 1, 0, item);
              if (q2.saturated && q2.tasks.length === q2.concurrency) {
                q2.saturated();
              }
              async.setImmediate(q2.process);
            });
          }
          var q = async.queue(worker, concurrency);
          q.push = function(data, priority, callback) {
            _insert(q, data, priority, callback);
          };
          delete q.unshift;
          return q;
        };
        async.cargo = function(worker, payload) {
          var working = false, tasks = [];
          var cargo = {
            tasks,
            payload,
            saturated: null,
            empty: null,
            drain: null,
            drained: true,
            push: function(data, callback) {
              if (!_isArray(data)) {
                data = [data];
              }
              _each(data, function(task) {
                tasks.push({
                  data: task,
                  callback: typeof callback === "function" ? callback : null
                });
                cargo.drained = false;
                if (cargo.saturated && tasks.length === payload) {
                  cargo.saturated();
                }
              });
              async.setImmediate(cargo.process);
            },
            process: function process2() {
              if (working) return;
              if (tasks.length === 0) {
                if (cargo.drain && !cargo.drained) cargo.drain();
                cargo.drained = true;
                return;
              }
              var ts = typeof payload === "number" ? tasks.splice(0, payload) : tasks.splice(0, tasks.length);
              var ds = _map(ts, function(task) {
                return task.data;
              });
              if (cargo.empty) cargo.empty();
              working = true;
              worker(ds, function() {
                working = false;
                var args = arguments;
                _each(ts, function(data) {
                  if (data.callback) {
                    data.callback.apply(null, args);
                  }
                });
                process2();
              });
            },
            length: function() {
              return tasks.length;
            },
            running: function() {
              return working;
            }
          };
          return cargo;
        };
        var _console_fn = function(name) {
          return function(fn) {
            var args = Array.prototype.slice.call(arguments, 1);
            fn.apply(null, args.concat([function(err) {
              var args2 = Array.prototype.slice.call(arguments, 1);
              if (typeof console !== "undefined") {
                if (err) {
                  if (console.error) {
                    console.error(err);
                  }
                } else if (console[name]) {
                  _each(args2, function(x) {
                    console[name](x);
                  });
                }
              }
            }]));
          };
        };
        async.log = _console_fn("log");
        async.dir = _console_fn("dir");
        async.memoize = function(fn, hasher) {
          var memo = {};
          var queues = {};
          hasher = hasher || function(x) {
            return x;
          };
          var memoized = function() {
            var args = Array.prototype.slice.call(arguments);
            var callback = args.pop();
            var key = hasher.apply(null, args);
            if (key in memo) {
              async.nextTick(function() {
                callback.apply(null, memo[key]);
              });
            } else if (key in queues) {
              queues[key].push(callback);
            } else {
              queues[key] = [callback];
              fn.apply(null, args.concat([function() {
                memo[key] = arguments;
                var q = queues[key];
                delete queues[key];
                for (var i = 0, l = q.length; i < l; i++) {
                  q[i].apply(null, arguments);
                }
              }]));
            }
          };
          memoized.memo = memo;
          memoized.unmemoized = fn;
          return memoized;
        };
        async.unmemoize = function(fn) {
          return function() {
            return (fn.unmemoized || fn).apply(null, arguments);
          };
        };
        async.times = function(count, iterator, callback) {
          var counter = [];
          for (var i = 0; i < count; i++) {
            counter.push(i);
          }
          return async.map(counter, iterator, callback);
        };
        async.timesSeries = function(count, iterator, callback) {
          var counter = [];
          for (var i = 0; i < count; i++) {
            counter.push(i);
          }
          return async.mapSeries(counter, iterator, callback);
        };
        async.seq = function() {
          var fns = arguments;
          return function() {
            var that = this;
            var args = Array.prototype.slice.call(arguments);
            var callback = args.pop();
            async.reduce(
              fns,
              args,
              function(newargs, fn, cb) {
                fn.apply(that, newargs.concat([function() {
                  var err = arguments[0];
                  var nextargs = Array.prototype.slice.call(arguments, 1);
                  cb(err, nextargs);
                }]));
              },
              function(err, results) {
                callback.apply(that, [err].concat(results));
              }
            );
          };
        };
        async.compose = function() {
          return async.seq.apply(null, Array.prototype.reverse.call(arguments));
        };
        var _applyEach = function(eachfn, fns) {
          var go = function() {
            var that = this;
            var args2 = Array.prototype.slice.call(arguments);
            var callback = args2.pop();
            return eachfn(
              fns,
              function(fn, cb) {
                fn.apply(that, args2.concat([cb]));
              },
              callback
            );
          };
          if (arguments.length > 2) {
            var args = Array.prototype.slice.call(arguments, 2);
            return go.apply(this, args);
          } else {
            return go;
          }
        };
        async.applyEach = doParallel(_applyEach);
        async.applyEachSeries = doSeries(_applyEach);
        async.forever = function(fn, callback) {
          function next(err) {
            if (err) {
              if (callback) {
                return callback(err);
              }
              throw err;
            }
            fn(next);
          }
          next();
        };
        if (typeof module !== "undefined" && module.exports) {
          module.exports = async;
        } else if (typeof define !== "undefined" && define.amd) {
          define([], function() {
            return async;
          });
        } else {
          root.async = async;
        }
      })();
    }
  });

  // node_modules/stk500/lib/statics.js
  var require_statics = __commonJS({
    "node_modules/stk500/lib/statics.js"(exports, module) {
      init_browser_buffer();
      var Resp_STK_INSYNC = 20;
      var Resp_STK_OK = 16;
      module.exports = {
        Cmnd_STK_GET_SYNC: 48,
        Cmnd_STK_SET_DEVICE: 66,
        Cmnd_STK_ENTER_PROGMODE: 80,
        Cmnd_STK_LOAD_ADDRESS: 85,
        Cmnd_STK_PROG_PAGE: 100,
        Cmnd_STK_LEAVE_PROGMODE: 81,
        Cmnd_STK_READ_SIGN: 117,
        Sync_CRC_EOP: 32,
        Resp_STK_OK: 16,
        Resp_STK_INSYNC: 20,
        Resp_STK_NOSYNC: 21,
        Cmnd_STK_READ_PAGE: 116,
        OK_RESPONSE: import_buffer.Buffer.from([Resp_STK_INSYNC, Resp_STK_OK])
      };
    }
  });

  // node_modules/stk500/lib/receiveData.js
  var require_receiveData = __commonJS({
    "node_modules/stk500/lib/receiveData.js"(exports, module) {
      init_browser_buffer();
      var Statics = require_statics();
      var startingBytes = [
        Statics.Resp_STK_INSYNC
      ];
      module.exports = function(stream, timeout, responseLength, callback) {
        var buffer3 = import_buffer.Buffer.alloc(0);
        var started = false;
        var timeoutId = null;
        var handleChunk = function(data) {
          var index = 0;
          while (!started && index < data.length) {
            var byte = data[index];
            if (startingBytes.indexOf(byte) !== -1) {
              data = data.slice(index, data.length - index);
              started = true;
            }
            index++;
          }
          if (started) {
            buffer3 = import_buffer.Buffer.concat([buffer3, data]);
          }
          if (buffer3.length > responseLength) {
            return finished(new Error("buffer overflow " + buffer3.length + " > " + responseLength));
          }
          if (buffer3.length == responseLength) {
            finished();
          }
        };
        var finished = function(err) {
          if (timeoutId) {
            clearTimeout(timeoutId);
          }
          stream.removeListener("data", handleChunk);
          callback(err, buffer3);
        };
        if (timeout && timeout > 0) {
          timeoutId = setTimeout(function() {
            timeoutId = null;
            finished(new Error("receiveData timeout after " + timeout + "ms"));
          }, timeout);
        }
        stream.on("data", handleChunk);
      };
    }
  });

  // node_modules/stk500/lib/sendCommand.js
  var require_sendCommand = __commonJS({
    "node_modules/stk500/lib/sendCommand.js"(exports, module) {
      init_browser_buffer();
      var receiveData = require_receiveData();
      var Statics = require_statics();
      module.exports = function(stream, opt, callback) {
        var timeout = opt.timeout || 0;
        var startingBytes = [
          Statics.Resp_STK_INSYNC,
          Statics.Resp_STK_NOSYNC
        ];
        var responseData = null;
        var responseLength = 0;
        var error;
        if (opt.responseData && opt.responseData.length > 0) {
          responseData = opt.responseData;
        }
        if (responseData) {
          responseLength = responseData.length;
        }
        if (opt.responseLength) {
          responseLength = opt.responseLength;
        }
        var cmd = opt.cmd;
        if (cmd instanceof Array) {
          cmd = import_buffer.Buffer.from(cmd.concat(Statics.Sync_CRC_EOP));
        }
        stream.write(cmd, function(err) {
          if (err) {
            error = new Error("Sending " + cmd.toString("hex") + ": " + err.message);
            return callback(error);
          }
          receiveData(stream, timeout, responseLength, function(err2, data) {
            if (err2) {
              error = new Error("Sending " + cmd.toString("hex") + ": " + err2.message);
              return callback(error);
            }
            if (responseData && !data.equals(responseData)) {
              error = new Error(cmd + " response mismatch: " + data.toString("hex") + ", " + responseData.toString("hex"));
              return callback(error);
            }
            callback(null, data);
          });
        });
      };
    }
  });

  // node_modules/stk500/index.js
  var require_stk500 = __commonJS({
    "node_modules/stk500/index.js"(exports, module) {
      init_browser_buffer();
      var async = require_async();
      var Statics = require_statics();
      var sendCommand = require_sendCommand();
      var stk500 = function(opts) {
        this.opts = opts || {};
        this.quiet = this.opts.quiet || false;
        if (this.quiet) {
          this.log = function() {
          };
        } else {
          if (typeof window === "object") {
            this.log = console.log.bind(window);
          } else {
            this.log = console.log;
          }
        }
      };
      stk500.prototype.sync = function(stream, attempts, timeout, done) {
        this.log("sync");
        var self = this;
        var tries = 1;
        var opt = {
          cmd: [
            Statics.Cmnd_STK_GET_SYNC
          ],
          responseData: Statics.OK_RESPONSE,
          timeout
        };
        function attempt() {
          tries = tries + 1;
          sendCommand(stream, opt, function(err, data) {
            if (err && tries <= attempts) {
              if (err) {
                self.log(err);
              }
              self.log("failed attempt again", tries);
              return attempt();
            }
            self.log("sync complete", err, data, tries);
            done(err, data);
          });
        }
        attempt();
      };
      stk500.prototype.verifySignature = function(stream, signature, timeout, done) {
        this.log("verify signature");
        var self = this;
        match = import_buffer.Buffer.concat([
          import_buffer.Buffer.from([Statics.Resp_STK_INSYNC]),
          signature,
          import_buffer.Buffer.from([Statics.Resp_STK_OK])
        ]);
        var opt = {
          cmd: [
            Statics.Cmnd_STK_READ_SIGN
          ],
          responseLength: match.length,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          if (data) {
            self.log("confirm signature", err, data, data.toString("hex"));
          } else {
            self.log("confirm signature", err, "no data");
          }
          done(err, data);
        });
      };
      stk500.prototype.getSignature = function(stream, timeout, done) {
        this.log("get signature");
        var opt = {
          cmd: [
            Statics.Cmnd_STK_READ_SIGN
          ],
          responseLength: 5,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          this.log("getSignature", err, data);
          done(err, data);
        });
      };
      stk500.prototype.setOptions = function(stream, options, timeout, done) {
        this.log("set device");
        var self = this;
        var opt = {
          cmd: [
            Statics.Cmnd_STK_SET_DEVICE,
            options.devicecode || 0,
            options.revision || 0,
            options.progtype || 0,
            options.parmode || 0,
            options.polling || 0,
            options.selftimed || 0,
            options.lockbytes || 0,
            options.fusebytes || 0,
            options.flashpollval1 || 0,
            options.flashpollval2 || 0,
            options.eeprompollval1 || 0,
            options.eeprompollval2 || 0,
            options.pagesizehigh || 0,
            options.pagesizelow || 0,
            options.eepromsizehigh || 0,
            options.eepromsizelow || 0,
            options.flashsize4 || 0,
            options.flashsize3 || 0,
            options.flashsize2 || 0,
            options.flashsize1 || 0
          ],
          responseData: Statics.OK_RESPONSE,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          self.log("setOptions", err, data);
          if (err) {
            return done(err);
          }
          done();
        });
      };
      stk500.prototype.enterProgrammingMode = function(stream, timeout, done) {
        this.log("send enter programming mode");
        var self = this;
        var opt = {
          cmd: [
            Statics.Cmnd_STK_ENTER_PROGMODE
          ],
          responseData: Statics.OK_RESPONSE,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          self.log("sent enter programming mode", err, data);
          done(err, data);
        });
      };
      stk500.prototype.loadAddress = function(stream, useaddr, timeout, done) {
        this.log("load address");
        var self = this;
        var addr_low = useaddr & 255;
        var addr_high = useaddr >> 8 & 255;
        var opt = {
          cmd: [
            Statics.Cmnd_STK_LOAD_ADDRESS,
            addr_low,
            addr_high
          ],
          responseData: Statics.OK_RESPONSE,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          self.log("loaded address", err, data);
          done(err, data);
        });
      };
      stk500.prototype.loadPage = function(stream, writeBytes, timeout, done) {
        this.log("load page");
        var self = this;
        var bytes_low = writeBytes.length & 255;
        var bytes_high = writeBytes.length >> 8;
        var cmd = import_buffer.Buffer.concat([
          import_buffer.Buffer.from([Statics.Cmnd_STK_PROG_PAGE, bytes_high, bytes_low, 70]),
          writeBytes,
          import_buffer.Buffer.from([Statics.Sync_CRC_EOP])
        ]);
        var opt = {
          cmd,
          responseData: Statics.OK_RESPONSE,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          self.log("loaded page", err, data);
          done(err, data);
        });
      };
      stk500.prototype.upload = function(stream, hex, pageSize, timeout, done) {
        this.log("program");
        var pageaddr = 0;
        var writeBytes;
        var useaddr;
        var self = this;
        async.whilst(
          function() {
            return pageaddr < hex.length;
          },
          function(pagedone) {
            self.log("program page");
            async.series(
              [
                function(cbdone) {
                  useaddr = pageaddr >> 1;
                  cbdone();
                },
                function(cbdone) {
                  self.loadAddress(stream, useaddr, timeout, cbdone);
                },
                function(cbdone) {
                  writeBytes = hex.slice(pageaddr, hex.length > pageSize ? pageaddr + pageSize : hex.length - 1);
                  cbdone();
                },
                function(cbdone) {
                  self.loadPage(stream, writeBytes, timeout, cbdone);
                },
                function(cbdone) {
                  self.log("programmed page");
                  pageaddr = pageaddr + writeBytes.length;
                  setTimeout(cbdone, 4);
                }
              ],
              function(error) {
                self.log("page done");
                pagedone(error);
              }
            );
          },
          function(error) {
            self.log("upload done");
            done(error);
          }
        );
      };
      stk500.prototype.exitProgrammingMode = function(stream, timeout, done) {
        this.log("send leave programming mode");
        var self = this;
        var opt = {
          cmd: [
            Statics.Cmnd_STK_LEAVE_PROGMODE
          ],
          responseData: Statics.OK_RESPONSE,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          self.log("sent leave programming mode", err, data);
          done(err, data);
        });
      };
      stk500.prototype.verify = function(stream, hex, pageSize, timeout, done) {
        this.log("verify");
        var pageaddr = 0;
        var writeBytes;
        var useaddr;
        var self = this;
        async.whilst(
          function() {
            return pageaddr < hex.length;
          },
          function(pagedone) {
            self.log("verify page");
            async.series(
              [
                function(cbdone) {
                  useaddr = pageaddr >> 1;
                  cbdone();
                },
                function(cbdone) {
                  self.loadAddress(stream, useaddr, timeout, cbdone);
                },
                function(cbdone) {
                  writeBytes = hex.slice(pageaddr, hex.length > pageSize ? pageaddr + pageSize : hex.length - 1);
                  cbdone();
                },
                function(cbdone) {
                  self.verifyPage(stream, writeBytes, pageSize, timeout, cbdone);
                },
                function(cbdone) {
                  self.log("verified page");
                  pageaddr = pageaddr + writeBytes.length;
                  setTimeout(cbdone, 4);
                }
              ],
              function(error) {
                self.log("verify done");
                pagedone(error);
              }
            );
          },
          function(error) {
            self.log("verify done");
            done(error);
          }
        );
      };
      stk500.prototype.verifyPage = function(stream, writeBytes, pageSize, timeout, done) {
        this.log("verify page");
        var self = this;
        match = import_buffer.Buffer.concat([
          import_buffer.Buffer.from([Statics.Resp_STK_INSYNC]),
          writeBytes,
          import_buffer.Buffer.from([Statics.Resp_STK_OK])
        ]);
        var size = writeBytes.length >= pageSize ? pageSize : writeBytes.length;
        var opt = {
          cmd: [
            Statics.Cmnd_STK_READ_PAGE,
            size >> 8 & 255,
            size & 255,
            70
          ],
          responseLength: match.length,
          timeout
        };
        sendCommand(stream, opt, function(err, data) {
          self.log("confirm page", err, data, data.toString("hex"));
          done(err, data);
        });
      };
      stk500.prototype.bootload = function(stream, hex, opt, done) {
        var parameters = {
          pagesizehigh: opt.pagesizehigh << 8 & 255,
          pagesizelow: opt.pagesizelow & 255
        };
        async.series([
          // send two dummy syncs like avrdude does
          this.sync.bind(this, stream, 3, opt.timeout),
          this.sync.bind(this, stream, 3, opt.timeout),
          this.sync.bind(this, stream, 3, opt.timeout),
          this.verifySignature.bind(this, stream, opt.signature, opt.timeout),
          this.setOptions.bind(this, stream, parameters, opt.timeout),
          this.enterProgrammingMode.bind(this, stream, opt.timeout),
          this.upload.bind(this, stream, hex, opt.pageSize, opt.timeout),
          this.verify.bind(this, stream, hex, opt.pageSize, opt.timeout),
          this.exitProgrammingMode.bind(this, stream, opt.timeout)
        ], function(error) {
          return done(error);
        });
      };
      module.exports = stk500;
    }
  });

  // node_modules/intel-hex/index.js
  var require_intel_hex = __commonJS({
    "node_modules/intel-hex/index.js"(exports) {
      init_browser_buffer();
      var DATA = 0;
      var END_OF_FILE = 1;
      var EXT_SEGMENT_ADDR = 2;
      var START_SEGMENT_ADDR = 3;
      var EXT_LINEAR_ADDR = 4;
      var START_LINEAR_ADDR = 5;
      var EMPTY_VALUE = 255;
      exports.parse = function parseIntelHex(data, bufferSize, addressOffset) {
        if (data instanceof import_buffer.Buffer)
          data = data.toString("ascii");
        var buf = import_buffer.Buffer.alloc(bufferSize || 8192), bufLength = 0, highAddress = 0, startSegmentAddress = null, startLinearAddress = null, addressOffset = addressOffset || 0, lineNum = 0, pos = 0;
        const SMALLEST_LINE = 11;
        while (pos + SMALLEST_LINE <= data.length) {
          if (data.charAt(pos++) != ":")
            throw new Error("Line " + (lineNum + 1) + " does not start with a colon (:).");
          else
            lineNum++;
          var dataLength = parseInt(data.substr(pos, 2), 16);
          pos += 2;
          var lowAddress = parseInt(data.substr(pos, 4), 16);
          pos += 4;
          var recordType = parseInt(data.substr(pos, 2), 16);
          pos += 2;
          var dataField = data.substr(pos, dataLength * 2), dataFieldBuf = import_buffer.Buffer.from(dataField, "hex");
          pos += dataLength * 2;
          var checksum = parseInt(data.substr(pos, 2), 16);
          pos += 2;
          var calcChecksum = dataLength + (lowAddress >> 8) + lowAddress + recordType & 255;
          for (var i = 0; i < dataLength; i++)
            calcChecksum = calcChecksum + dataFieldBuf[i] & 255;
          calcChecksum = 256 - calcChecksum & 255;
          if (checksum != calcChecksum)
            throw new Error("Invalid checksum on line " + lineNum + ": got " + checksum + ", but expected " + calcChecksum);
          switch (recordType) {
            case DATA:
              var absoluteAddress = highAddress + lowAddress - addressOffset;
              if (absoluteAddress + dataLength >= buf.length) {
                var tmp = import_buffer.Buffer.alloc((absoluteAddress + dataLength) * 2);
                buf.copy(tmp, 0, 0, bufLength);
                buf = tmp;
              }
              if (absoluteAddress > bufLength)
                buf.fill(EMPTY_VALUE, bufLength, absoluteAddress);
              dataFieldBuf.copy(buf, absoluteAddress);
              bufLength = Math.max(bufLength, absoluteAddress + dataLength);
              if (bufLength >= bufferSize) {
                return {
                  "data": buf.slice(0, bufLength),
                  "startSegmentAddress": startSegmentAddress,
                  "startLinearAddress": startLinearAddress
                };
              }
              break;
            case END_OF_FILE:
              if (dataLength != 0)
                throw new Error("Invalid EOF record on line " + lineNum + ".");
              return {
                "data": buf.slice(0, bufLength),
                "startSegmentAddress": startSegmentAddress,
                "startLinearAddress": startLinearAddress
              };
              break;
            case EXT_SEGMENT_ADDR:
              if (dataLength != 2 || lowAddress != 0)
                throw new Error("Invalid extended segment address record on line " + lineNum + ".");
              highAddress = parseInt(dataField, 16) << 4;
              break;
            case START_SEGMENT_ADDR:
              if (dataLength != 4 || lowAddress != 0)
                throw new Error("Invalid start segment address record on line " + lineNum + ".");
              startSegmentAddress = parseInt(dataField, 16);
              break;
            case EXT_LINEAR_ADDR:
              if (dataLength != 2 || lowAddress != 0)
                throw new Error("Invalid extended linear address record on line " + lineNum + ".");
              highAddress = parseInt(dataField, 16) << 16;
              break;
            case START_LINEAR_ADDR:
              if (dataLength != 4 || lowAddress != 0)
                throw new Error("Invalid start linear address record on line " + lineNum + ".");
              startLinearAddress = parseInt(dataField, 16);
              break;
            default:
              throw new Error("Invalid record type (" + recordType + ") on line " + lineNum);
              break;
          }
          if (data.charAt(pos) == "\r")
            pos++;
          if (data.charAt(pos) == "\n")
            pos++;
        }
        throw new Error("Unexpected end of input: missing or invalid EOF record.");
      };
    }
  });

  // node_modules/events/events.js
  var require_events = __commonJS({
    "node_modules/events/events.js"(exports, module) {
      "use strict";
      init_browser_buffer();
      var R = typeof Reflect === "object" ? Reflect : null;
      var ReflectApply = R && typeof R.apply === "function" ? R.apply : function ReflectApply2(target, receiver, args) {
        return Function.prototype.apply.call(target, receiver, args);
      };
      var ReflectOwnKeys;
      if (R && typeof R.ownKeys === "function") {
        ReflectOwnKeys = R.ownKeys;
      } else if (Object.getOwnPropertySymbols) {
        ReflectOwnKeys = function ReflectOwnKeys2(target) {
          return Object.getOwnPropertyNames(target).concat(Object.getOwnPropertySymbols(target));
        };
      } else {
        ReflectOwnKeys = function ReflectOwnKeys2(target) {
          return Object.getOwnPropertyNames(target);
        };
      }
      function ProcessEmitWarning(warning) {
        if (console && console.warn) console.warn(warning);
      }
      var NumberIsNaN = Number.isNaN || function NumberIsNaN2(value) {
        return value !== value;
      };
      function EventEmitter2() {
        EventEmitter2.init.call(this);
      }
      module.exports = EventEmitter2;
      module.exports.once = once;
      EventEmitter2.EventEmitter = EventEmitter2;
      EventEmitter2.prototype._events = void 0;
      EventEmitter2.prototype._eventsCount = 0;
      EventEmitter2.prototype._maxListeners = void 0;
      var defaultMaxListeners = 10;
      function checkListener(listener) {
        if (typeof listener !== "function") {
          throw new TypeError('The "listener" argument must be of type Function. Received type ' + typeof listener);
        }
      }
      Object.defineProperty(EventEmitter2, "defaultMaxListeners", {
        enumerable: true,
        get: function() {
          return defaultMaxListeners;
        },
        set: function(arg) {
          if (typeof arg !== "number" || arg < 0 || NumberIsNaN(arg)) {
            throw new RangeError('The value of "defaultMaxListeners" is out of range. It must be a non-negative number. Received ' + arg + ".");
          }
          defaultMaxListeners = arg;
        }
      });
      EventEmitter2.init = function() {
        if (this._events === void 0 || this._events === Object.getPrototypeOf(this)._events) {
          this._events = /* @__PURE__ */ Object.create(null);
          this._eventsCount = 0;
        }
        this._maxListeners = this._maxListeners || void 0;
      };
      EventEmitter2.prototype.setMaxListeners = function setMaxListeners(n) {
        if (typeof n !== "number" || n < 0 || NumberIsNaN(n)) {
          throw new RangeError('The value of "n" is out of range. It must be a non-negative number. Received ' + n + ".");
        }
        this._maxListeners = n;
        return this;
      };
      function _getMaxListeners(that) {
        if (that._maxListeners === void 0)
          return EventEmitter2.defaultMaxListeners;
        return that._maxListeners;
      }
      EventEmitter2.prototype.getMaxListeners = function getMaxListeners() {
        return _getMaxListeners(this);
      };
      EventEmitter2.prototype.emit = function emit(type) {
        var args = [];
        for (var i = 1; i < arguments.length; i++) args.push(arguments[i]);
        var doError = type === "error";
        var events2 = this._events;
        if (events2 !== void 0)
          doError = doError && events2.error === void 0;
        else if (!doError)
          return false;
        if (doError) {
          var er;
          if (args.length > 0)
            er = args[0];
          if (er instanceof Error) {
            throw er;
          }
          var err = new Error("Unhandled error." + (er ? " (" + er.message + ")" : ""));
          err.context = er;
          throw err;
        }
        var handler = events2[type];
        if (handler === void 0)
          return false;
        if (typeof handler === "function") {
          ReflectApply(handler, this, args);
        } else {
          var len = handler.length;
          var listeners = arrayClone(handler, len);
          for (var i = 0; i < len; ++i)
            ReflectApply(listeners[i], this, args);
        }
        return true;
      };
      function _addListener(target, type, listener, prepend) {
        var m;
        var events2;
        var existing;
        checkListener(listener);
        events2 = target._events;
        if (events2 === void 0) {
          events2 = target._events = /* @__PURE__ */ Object.create(null);
          target._eventsCount = 0;
        } else {
          if (events2.newListener !== void 0) {
            target.emit(
              "newListener",
              type,
              listener.listener ? listener.listener : listener
            );
            events2 = target._events;
          }
          existing = events2[type];
        }
        if (existing === void 0) {
          existing = events2[type] = listener;
          ++target._eventsCount;
        } else {
          if (typeof existing === "function") {
            existing = events2[type] = prepend ? [listener, existing] : [existing, listener];
          } else if (prepend) {
            existing.unshift(listener);
          } else {
            existing.push(listener);
          }
          m = _getMaxListeners(target);
          if (m > 0 && existing.length > m && !existing.warned) {
            existing.warned = true;
            var w = new Error("Possible EventEmitter memory leak detected. " + existing.length + " " + String(type) + " listeners added. Use emitter.setMaxListeners() to increase limit");
            w.name = "MaxListenersExceededWarning";
            w.emitter = target;
            w.type = type;
            w.count = existing.length;
            ProcessEmitWarning(w);
          }
        }
        return target;
      }
      EventEmitter2.prototype.addListener = function addListener(type, listener) {
        return _addListener(this, type, listener, false);
      };
      EventEmitter2.prototype.on = EventEmitter2.prototype.addListener;
      EventEmitter2.prototype.prependListener = function prependListener(type, listener) {
        return _addListener(this, type, listener, true);
      };
      function onceWrapper() {
        if (!this.fired) {
          this.target.removeListener(this.type, this.wrapFn);
          this.fired = true;
          if (arguments.length === 0)
            return this.listener.call(this.target);
          return this.listener.apply(this.target, arguments);
        }
      }
      function _onceWrap(target, type, listener) {
        var state = { fired: false, wrapFn: void 0, target, type, listener };
        var wrapped = onceWrapper.bind(state);
        wrapped.listener = listener;
        state.wrapFn = wrapped;
        return wrapped;
      }
      EventEmitter2.prototype.once = function once2(type, listener) {
        checkListener(listener);
        this.on(type, _onceWrap(this, type, listener));
        return this;
      };
      EventEmitter2.prototype.prependOnceListener = function prependOnceListener(type, listener) {
        checkListener(listener);
        this.prependListener(type, _onceWrap(this, type, listener));
        return this;
      };
      EventEmitter2.prototype.removeListener = function removeListener(type, listener) {
        var list, events2, position, i, originalListener;
        checkListener(listener);
        events2 = this._events;
        if (events2 === void 0)
          return this;
        list = events2[type];
        if (list === void 0)
          return this;
        if (list === listener || list.listener === listener) {
          if (--this._eventsCount === 0)
            this._events = /* @__PURE__ */ Object.create(null);
          else {
            delete events2[type];
            if (events2.removeListener)
              this.emit("removeListener", type, list.listener || listener);
          }
        } else if (typeof list !== "function") {
          position = -1;
          for (i = list.length - 1; i >= 0; i--) {
            if (list[i] === listener || list[i].listener === listener) {
              originalListener = list[i].listener;
              position = i;
              break;
            }
          }
          if (position < 0)
            return this;
          if (position === 0)
            list.shift();
          else {
            spliceOne(list, position);
          }
          if (list.length === 1)
            events2[type] = list[0];
          if (events2.removeListener !== void 0)
            this.emit("removeListener", type, originalListener || listener);
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(type) {
        var listeners, events2, i;
        events2 = this._events;
        if (events2 === void 0)
          return this;
        if (events2.removeListener === void 0) {
          if (arguments.length === 0) {
            this._events = /* @__PURE__ */ Object.create(null);
            this._eventsCount = 0;
          } else if (events2[type] !== void 0) {
            if (--this._eventsCount === 0)
              this._events = /* @__PURE__ */ Object.create(null);
            else
              delete events2[type];
          }
          return this;
        }
        if (arguments.length === 0) {
          var keys = Object.keys(events2);
          var key;
          for (i = 0; i < keys.length; ++i) {
            key = keys[i];
            if (key === "removeListener") continue;
            this.removeAllListeners(key);
          }
          this.removeAllListeners("removeListener");
          this._events = /* @__PURE__ */ Object.create(null);
          this._eventsCount = 0;
          return this;
        }
        listeners = events2[type];
        if (typeof listeners === "function") {
          this.removeListener(type, listeners);
        } else if (listeners !== void 0) {
          for (i = listeners.length - 1; i >= 0; i--) {
            this.removeListener(type, listeners[i]);
          }
        }
        return this;
      };
      function _listeners(target, type, unwrap) {
        var events2 = target._events;
        if (events2 === void 0)
          return [];
        var evlistener = events2[type];
        if (evlistener === void 0)
          return [];
        if (typeof evlistener === "function")
          return unwrap ? [evlistener.listener || evlistener] : [evlistener];
        return unwrap ? unwrapListeners(evlistener) : arrayClone(evlistener, evlistener.length);
      }
      EventEmitter2.prototype.listeners = function listeners(type) {
        return _listeners(this, type, true);
      };
      EventEmitter2.prototype.rawListeners = function rawListeners(type) {
        return _listeners(this, type, false);
      };
      EventEmitter2.listenerCount = function(emitter, type) {
        if (typeof emitter.listenerCount === "function") {
          return emitter.listenerCount(type);
        } else {
          return listenerCount.call(emitter, type);
        }
      };
      EventEmitter2.prototype.listenerCount = listenerCount;
      function listenerCount(type) {
        var events2 = this._events;
        if (events2 !== void 0) {
          var evlistener = events2[type];
          if (typeof evlistener === "function") {
            return 1;
          } else if (evlistener !== void 0) {
            return evlistener.length;
          }
        }
        return 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        return this._eventsCount > 0 ? ReflectOwnKeys(this._events) : [];
      };
      function arrayClone(arr, n) {
        var copy = new Array(n);
        for (var i = 0; i < n; ++i)
          copy[i] = arr[i];
        return copy;
      }
      function spliceOne(list, index) {
        for (; index + 1 < list.length; index++)
          list[index] = list[index + 1];
        list.pop();
      }
      function unwrapListeners(arr) {
        var ret = new Array(arr.length);
        for (var i = 0; i < ret.length; ++i) {
          ret[i] = arr[i].listener || arr[i];
        }
        return ret;
      }
      function once(emitter, name) {
        return new Promise(function(resolve, reject) {
          function errorListener(err) {
            emitter.removeListener(name, resolver);
            reject(err);
          }
          function resolver() {
            if (typeof emitter.removeListener === "function") {
              emitter.removeListener("error", errorListener);
            }
            resolve([].slice.call(arguments));
          }
          ;
          eventTargetAgnosticAddListener(emitter, name, resolver, { once: true });
          if (name !== "error") {
            addErrorHandlerIfEventEmitter(emitter, errorListener, { once: true });
          }
        });
      }
      function addErrorHandlerIfEventEmitter(emitter, handler, flags) {
        if (typeof emitter.on === "function") {
          eventTargetAgnosticAddListener(emitter, "error", handler, flags);
        }
      }
      function eventTargetAgnosticAddListener(emitter, name, listener, flags) {
        if (typeof emitter.on === "function") {
          if (flags.once) {
            emitter.once(name, listener);
          } else {
            emitter.on(name, listener);
          }
        } else if (typeof emitter.addEventListener === "function") {
          emitter.addEventListener(name, function wrapListener(arg) {
            if (flags.once) {
              emitter.removeEventListener(name, wrapListener);
            }
            listener(arg);
          });
        } else {
          throw new TypeError('The "emitter" argument must be of type EventEmitter. Received type ' + typeof emitter);
        }
      }
    }
  });

  // src/atmega.ts
  init_browser_buffer();

  // src/utils/async.ts
  init_browser_buffer();
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // src/atmega.ts
  var import_stk500 = __toESM(require_stk500());
  var import_intel_hex2 = __toESM(require_intel_hex());
  var import_buffer3 = __toESM(require_buffer());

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
  function log(msg) {
    const logArea = document.getElementById("logArea");
    if (logArea) {
      logArea.value += msg + "\n";
      logArea.scrollTop = logArea.scrollHeight;
    }
    console.log(msg);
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

  // src/stk500utils.ts
  init_browser_buffer();

  // src/utils/binary.ts
  init_browser_buffer();
  function bytesToHex(bytes, separator = "") {
    return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join(separator);
  }

  // src/utils/assets.ts
  init_browser_buffer();

  // src/stk500utils.ts
  var import_intel_hex = __toESM(require_intel_hex());
  var import_buffer2 = __toESM(require_buffer());
  var import_events = __toESM(require_events());
  var import_statics = __toESM(require_statics());
  var { Buffer: Buffer3 } = import_buffer2.default;
  var { EventEmitter } = import_events.default;
  function debugLog(...args) {
    if (typeof console !== "undefined") console.debug("[stk500]", ...args);
  }
  var ATMEGA48_BOARD = {
    name: "ATmega48V",
    protocol: "stk500v1",
    baudRate: 19200,
    signature: Buffer3.from([30, 146, 5]),
    deviceCode: 89,
    pageSize: 64,
    timeout: 1e4,
    flashSize: 4096,
    eepromSize: 256,
    eepromPageSize: 4
  };
  var ATMEGA48P_BOARD = {
    name: "ATmega48P",
    protocol: "stk500v1",
    baudRate: 19200,
    signature: Buffer3.from([30, 146, 10]),
    deviceCode: 89,
    pageSize: 64,
    timeout: 1e4,
    flashSize: 4096,
    eepromSize: 256,
    eepromPageSize: 4
  };
  var AT90S1200_BOARD = {
    name: "AT90S1200",
    protocol: "stk500v1",
    baudRate: 19200,
    signature: Buffer3.from([30, 144, 1]),
    deviceCode: 51,
    pageSize: 128,
    timeout: 1e4,
    flashSize: 1024,
    eepromSize: 64,
    eepromPageSize: 1
  };
  var SerialPortWrapper = class extends EventEmitter {
    port;
    reader = null;
    isClosing = false;
    readBuffer = Buffer3.alloc(0);
    constructor(port2) {
      super();
      this.port = port2;
    }
    clearBuffer() {
      this.readBuffer = Buffer3.alloc(0);
    }
    on(event, listener) {
      super.on(event, listener);
      if (event === "data" && this.readBuffer.length > 0) {
        const data = this.readBuffer;
        this.readBuffer = Buffer3.alloc(0);
        setTimeout(() => this.emit("data", data), 0);
      }
      return this;
    }
    async write(data, callback) {
      try {
        const writer = this.port.writable.getWriter();
        try {
          await writer.write(new Uint8Array(data));
          if (callback) callback();
        } finally {
          writer.releaseLock();
        }
      } catch (err) {
        console.error("Write error:", err);
        if (callback) callback(err);
      }
    }
    async close(callback) {
      this.isClosing = true;
      try {
        if (this.reader) {
          await this.reader.cancel();
          this.reader = null;
        }
        if (this.port && this.port.close) {
          await this.port.close();
        }
        if (callback) callback();
      } catch (err) {
        if (callback) callback(err);
      }
    }
    async startReading() {
      while (this.port.readable && !this.isClosing) {
        const reader = this.port.readable.getReader();
        this.reader = reader;
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
              const chunk = Buffer3.from(value);
              if (this.listenerCount("data") > 0) {
                this.emit("data", chunk);
              } else {
                this.readBuffer = Buffer3.concat([this.readBuffer, chunk]);
              }
            }
          }
        } catch (err) {
          if (!this.isClosing) console.error("Serial read error:", err);
          break;
        } finally {
          if (this.reader) {
            this.reader.releaseLock();
            this.reader = null;
          }
        }
      }
    }
  };
  async function sendStkCommand(wrapper, cmd, responseLength, timeout) {
    return new Promise((resolve, reject) => {
      let buffer3 = Buffer3.alloc(0);
      let started = false;
      let timeoutId = null;
      const cleanup = () => {
        if (timeoutId) clearTimeout(timeoutId);
        wrapper.removeListener("data", handleChunk);
      };
      const handleChunk = (data) => {
        let i = 0;
        if (!started) {
          for (; i < data.length; i++) {
            if (data[i] === import_statics.default.Resp_STK_INSYNC) {
              started = true;
              break;
            }
          }
        }
        if (started) {
          if (i < data.length) buffer3 = Buffer3.concat([buffer3, data.slice(i)]);
          if (buffer3.length >= responseLength) {
            cleanup();
            resolve(buffer3);
          }
        }
      };
      if (timeout > 0) {
        timeoutId = setTimeout(() => {
          cleanup();
          reject(new Error("STK500 command timeout"));
        }, timeout);
      }
      wrapper.on("data", handleChunk);
      wrapper.write(cmd, (err) => {
        if (err) {
          cleanup();
          reject(err);
        }
      });
    });
  }
  async function readDeviceSignature(wrapper, timeout = 2e3) {
    const cmd = Buffer3.from([import_statics.default.Cmnd_STK_READ_SIGN, import_statics.default.Sync_CRC_EOP]);
    const resp = await sendStkCommand(wrapper, cmd, 5, timeout);
    if (resp[resp.length - 1] !== import_statics.default.Resp_STK_OK) {
      throw new Error("MCU-Signatur konnte nicht gelesen werden.");
    }
    return resp.slice(1, 4);
  }
  async function verifyDeviceSignature(wrapper, expected, timeout = 2e3) {
    const signature = await readDeviceSignature(wrapper, timeout);
    if (!signature.equals(expected)) {
      throw new Error(`Ung\xFCltige MCU-Signatur: erwartet ${expected.toString("hex")}, erhalten ${signature.toString("hex")}`);
    }
  }
  async function uploadEeprom(wrapper, stk, data, updateProgress3, eepromErased = false) {
    const pageSize = ATMEGA48_BOARD.eepromPageSize;
    for (let addr = 0; addr < data.length; addr += pageSize) {
      const chunk = data.slice(addr, Math.min(addr + pageSize, data.length));
      if (updateProgress3 && addr % 16 === 0) {
        updateProgress3(`EEPROM schreiben... (${addr}/${data.length})`, 70 + Math.floor(addr / data.length * 20));
      }
      if (eepromErased && chunk.every((byte) => byte === 255)) continue;
      await new Promise((res, rej) => stk.loadAddress(wrapper, addr >> 1, 2e3, (err) => err ? rej(err) : res()));
      const cmd = Buffer3.concat([
        Buffer3.from([import_statics.default.Cmnd_STK_PROG_PAGE, chunk.length >> 8 & 255, chunk.length & 255, 69]),
        chunk,
        Buffer3.from([import_statics.default.Sync_CRC_EOP])
      ]);
      const resp = await sendStkCommand(wrapper, cmd, 2, 2e3);
      if (resp[1] !== import_statics.default.Resp_STK_OK) throw new Error("EEPROM programming failed");
    }
  }
  async function verifyEeprom(wrapper, stk, data, updateProgress3) {
    const pageSize = ATMEGA48_BOARD.eepromPageSize;
    for (let addr = 0; addr < data.length; addr += pageSize) {
      const chunk = data.slice(addr, Math.min(addr + pageSize, data.length));
      updateProgress3?.(`EEPROM verifizieren... (${addr}/${data.length})`, 90 + Math.floor(addr / data.length * 10));
      await new Promise((res, rej) => stk.loadAddress(wrapper, addr >> 1, 2e3, (err) => err ? rej(err) : res()));
      const cmd = Buffer3.from([import_statics.default.Cmnd_STK_READ_PAGE, chunk.length >> 8 & 255, chunk.length & 255, 69, import_statics.default.Sync_CRC_EOP]);
      const resp = await sendStkCommand(wrapper, cmd, chunk.length + 2, 2e3);
      if (resp[resp.length - 1] !== import_statics.default.Resp_STK_OK) throw new Error("EEPROM read failed");
      const readData = resp.slice(1, resp.length - 1);
      if (!readData.equals(chunk)) {
        const mismatch = readData.findIndex((value, i) => value !== chunk[i]);
        const at = mismatch >= 0 ? addr + mismatch : addr;
        throw new Error(`EEPROM mismatch at 0x${at.toString(16)} (expected ${chunk[mismatch]?.toString(16).padStart(2, "0")}, got ${readData[mismatch]?.toString(16).padStart(2, "0")})`);
      }
    }
  }
  async function eraseChip(wrapper, timeout = 55e3) {
    const universal = async (a, b, c, d) => {
      debugLog("UNIVERSAL request", bytesToHex([a, b, c, d], " "));
      const resp = await sendStkCommand(wrapper, Buffer3.from([86, a, b, c, d, import_statics.default.Sync_CRC_EOP]), 3, 2e3);
      debugLog("UNIVERSAL response", resp.toString("hex"));
      if (resp[resp.length - 1] !== import_statics.default.Resp_STK_OK) throw new Error("Universal command failed");
      return resp[1];
    };
    await universal(172, 128, 0, 0);
    debugLog("chip erase requested");
    await delay(100);
  }

  // src/atmega.ts
  var { Buffer: Buffer4 } = import_buffer3.default;
  var port = null;
  var images = {
    Flash: null,
    EEPROM: null
  };
  var flashing = false;
  function updateProgress2(status, pct) {
    updateProgress(pct);
    log(`[${pct}%] ${status}`);
  }
  async function connect() {
    try {
      port = await navigator.serial.requestPort();
      log("Port ausgew\xE4hlt.");
      const connectBtn = document.getElementById("connectBtn");
      if (connectBtn) {
        connectBtn.textContent = "Verbunden";
        setButtonState(connectBtn, "success");
      }
      checkEnableFlash();
    } catch (err) {
      log("Fehler beim Verbinden: " + err);
    }
  }
  function canFlash() {
    return !flashing && Boolean(port) && abCheck() && images.Flash !== void 0 && images.EEPROM !== void 0 && Boolean(images.Flash || images.EEPROM);
  }
  function checkEnableFlash() {
    const flashBtn = document.getElementById("flashBtn");
    if (flashBtn) flashBtn.disabled = !canFlash();
  }
  async function loadImage(event, kind) {
    const input = event.target;
    const file = input.files?.[0];
    images[kind] = file ? void 0 : null;
    checkEnableFlash();
    if (!file) return;
    const isHex = /\.hex$/i.test(file.name);
    try {
      const buffer3 = await file.arrayBuffer();
      if (input.files?.[0] !== file) return;
      const data = isHex ? import_intel_hex2.default.parse(new TextDecoder().decode(buffer3)).data : Buffer4.from(buffer3);
      const capacity = kind === "Flash" ? ATMEGA48_BOARD.flashSize : ATMEGA48_BOARD.eepromSize;
      if (data.length === 0 || data.length > capacity) {
        throw new Error(`Ung\xFCltige Gr\xF6\xDFe (${data.length} Bytes). Erlaubt sind 1 bis ${capacity} Bytes.`);
      }
      images[kind] = data;
      log(`${kind}-Datei geladen (${isHex ? "HEX" : "Bin\xE4r"}): ${file.name} (${data.length} Bytes)`);
    } catch (err) {
      if (input.files?.[0] === file) {
        log(`Fehler beim Laden der ${kind}-Datei ${file.name}: ${err}`);
      }
    } finally {
      checkEnableFlash();
    }
  }
  async function flash() {
    if (!canFlash()) return;
    const { Flash: hexData, EEPROM: eepromData } = images;
    flashing = true;
    const restoreFileControls = disableControls("#hexFile, #eepromFile");
    checkEnableFlash();
    const flashBtn = document.getElementById("flashBtn");
    setButtonState(flashBtn, "default");
    const wrapper = new SerialPortWrapper(port);
    try {
      log("\xD6ffne Port und initialisiere...");
      await port.open({ baudRate: ATMEGA48_BOARD.baudRate });
      await delay(2e3);
      wrapper.startReading();
      const stk = new import_stk500.default();
      stk.log = () => {
      };
      await new Promise((res, rej) => stk.sync(wrapper, 3, 2e3, (err) => err ? rej(err) : res()));
      const parameters = {
        devicecode: 89,
        parmode: 1,
        polling: 1,
        selftimed: 1,
        lockbytes: 1,
        fusebytes: 3,
        flashpollval1: 255,
        flashpollval2: 255,
        eeprompollval1: 255,
        eeprompollval2: 255,
        pagesizehigh: ATMEGA48_BOARD.pageSize >> 8 & 255,
        pagesizelow: ATMEGA48_BOARD.pageSize & 255,
        eepromsizehigh: ATMEGA48_BOARD.eepromSize >> 8 & 255,
        eepromsizelow: ATMEGA48_BOARD.eepromSize & 255,
        flashsize2: ATMEGA48_BOARD.flashSize >> 8 & 255,
        flashsize1: ATMEGA48_BOARD.flashSize & 255
      };
      await new Promise((res, rej) => stk.setOptions(wrapper, parameters, 2e3, (err) => err ? rej(err) : res()));
      await new Promise((res, rej) => stk.enterProgrammingMode(wrapper, 2e3, (err) => err ? rej(err) : res()));
      await verifyDeviceSignature(wrapper, ATMEGA48_BOARD.signature);
      if (hexData) {
        await eraseChip(wrapper);
        await new Promise((res, rej) => stk.exitProgrammingMode(wrapper, 2e3, (err) => err ? rej(err) : res()));
        await new Promise((res, rej) => stk.enterProgrammingMode(wrapper, 2e3, (err) => err ? rej(err) : res()));
        updateProgress2("Flash wird beschrieben...", 10);
        await new Promise((res, rej) => stk.upload(wrapper, hexData, ATMEGA48_BOARD.pageSize, 1e4, (err) => err ? rej(err) : res()));
        updateProgress2("Flash wird verifiziert...", 50);
        await new Promise((res, rej) => stk.verify(wrapper, hexData, ATMEGA48_BOARD.pageSize, 1e4, (err) => err ? rej(err) : res()));
      }
      if (eepromData) {
        updateProgress2("EEPROM wird beschrieben...", 70);
        await uploadEeprom(wrapper, stk, eepromData, updateProgress2);
        updateProgress2("EEPROM wird verifiziert...", 90);
        await verifyEeprom(wrapper, stk, eepromData);
      }
      await new Promise((res, rej) => stk.exitProgrammingMode(wrapper, 2e3, (err) => err ? rej(err) : res()));
      updateProgress2("Erfolgreich abgeschlossen!", 100);
      if (flashBtn) setButtonState(flashBtn, "success");
    } catch (err) {
      log("FEHLER: " + err.message);
      if (flashBtn) setButtonState(flashBtn, "failure");
    } finally {
      try {
        await wrapper.close();
      } finally {
        restoreFileControls();
        flashing = false;
        checkEnableFlash();
      }
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("connectBtn")?.addEventListener("click", connect);
    document.getElementById("hexFile")?.addEventListener("change", (event) => loadImage(event, "Flash"));
    document.getElementById("eepromFile")?.addEventListener("change", (event) => loadImage(event, "EEPROM"));
    document.getElementById("flashBtn")?.addEventListener("click", flash);
    checkEnableFlash();
  });
})();
/*! Bundled license information:

ieee754/index.js:
  (*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> *)

buffer/index.js:
  (*!
   * The buffer module from node.js, for the browser.
   *
   * @author   Feross Aboukhadijeh <https://feross.org>
   * @license  MIT
   *)

async/lib/async.js:
  (*!
   * async
   * https://github.com/caolan/async
   *
   * Copyright 2010-2014 Caolan McMahon
   * Released under the MIT license
   *)
*/
