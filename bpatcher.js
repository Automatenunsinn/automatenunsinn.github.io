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
      exports.read = function(buffer2, offset, isLE, mLen, nBytes) {
        var e, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i = isLE ? nBytes - 1 : 0;
        var d = isLE ? -1 : 1;
        var s = buffer2[offset + i];
        i += d;
        e = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e = e * 256 + buffer2[offset + i], i += d, nBits -= 8) {
        }
        m = e & (1 << -nBits) - 1;
        e >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer2[offset + i], i += d, nBits -= 8) {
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
      exports.write = function(buffer2, value, offset, isLE, mLen, nBytes) {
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
        for (; mLen >= 8; buffer2[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
        }
        e = e << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer2[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
        }
        buffer2[offset + i - d] |= s * 128;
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
      exports.Buffer = Buffer4;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer4.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer4.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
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
      Object.defineProperty(Buffer4.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer4.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer4.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer4.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer4.prototype);
        return buf;
      }
      function Buffer4(arg, encodingOrOffset, length) {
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
      Buffer4.poolSize = 8192;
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
          return Buffer4.from(valueOf, encodingOrOffset, length);
        }
        const b = fromObject(value);
        if (b) return b;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer4.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer4.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer4.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer4, Uint8Array);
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
      Buffer4.alloc = function(size, fill, encoding) {
        return alloc(size, fill, encoding);
      };
      function allocUnsafe(size) {
        assertSize(size);
        return createBuffer(size < 0 ? 0 : checked(size) | 0);
      }
      Buffer4.allocUnsafe = function(size) {
        return allocUnsafe(size);
      };
      Buffer4.allocUnsafeSlow = function(size) {
        return allocUnsafe(size);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer4.isEncoding(encoding)) {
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
        Object.setPrototypeOf(buf, Buffer4.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer4.isBuffer(obj)) {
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
        return Buffer4.alloc(+length);
      }
      Buffer4.isBuffer = function isBuffer(b) {
        return b != null && b._isBuffer === true && b !== Buffer4.prototype;
      };
      Buffer4.compare = function compare(a, b) {
        if (isInstance(a, Uint8Array)) a = Buffer4.from(a, a.offset, a.byteLength);
        if (isInstance(b, Uint8Array)) b = Buffer4.from(b, b.offset, b.byteLength);
        if (!Buffer4.isBuffer(a) || !Buffer4.isBuffer(b)) {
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
      Buffer4.isEncoding = function isEncoding(encoding) {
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
      Buffer4.concat = function concat(list, length) {
        if (!Array.isArray(list)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list.length === 0) {
          return Buffer4.alloc(0);
        }
        let i;
        if (length === void 0) {
          length = 0;
          for (i = 0; i < list.length; ++i) {
            length += list[i].length;
          }
        }
        const buffer2 = Buffer4.allocUnsafe(length);
        let pos = 0;
        for (i = 0; i < list.length; ++i) {
          let buf = list[i];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer2.length) {
              if (!Buffer4.isBuffer(buf)) buf = Buffer4.from(buf);
              buf.copy(buffer2, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer2,
                buf,
                pos
              );
            }
          } else if (!Buffer4.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer2, pos);
          }
          pos += buf.length;
        }
        return buffer2;
      };
      function byteLength(string, encoding) {
        if (Buffer4.isBuffer(string)) {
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
      Buffer4.byteLength = byteLength;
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
      Buffer4.prototype._isBuffer = true;
      function swap(b, n, m) {
        const i = b[n];
        b[n] = b[m];
        b[m] = i;
      }
      Buffer4.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i = 0; i < len; i += 2) {
          swap(this, i, i + 1);
        }
        return this;
      };
      Buffer4.prototype.swap32 = function swap32() {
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
      Buffer4.prototype.swap64 = function swap64() {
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
      Buffer4.prototype.toString = function toString() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer4.prototype.toLocaleString = Buffer4.prototype.toString;
      Buffer4.prototype.equals = function equals(b) {
        if (!Buffer4.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
        if (this === b) return true;
        return Buffer4.compare(this, b) === 0;
      };
      Buffer4.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer4.prototype[customInspectSymbol] = Buffer4.prototype.inspect;
      }
      Buffer4.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer4.from(target, target.offset, target.byteLength);
        }
        if (!Buffer4.isBuffer(target)) {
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
      function bidirectionalIndexOf(buffer2, val, byteOffset, encoding, dir) {
        if (buffer2.length === 0) return -1;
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
          byteOffset = dir ? 0 : buffer2.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer2.length + byteOffset;
        if (byteOffset >= buffer2.length) {
          if (dir) return -1;
          else byteOffset = buffer2.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer4.from(val, encoding);
        }
        if (Buffer4.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer2, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer2, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer2, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer2, [val], byteOffset, encoding, dir);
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
      Buffer4.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer4.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer4.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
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
      Buffer4.prototype.write = function write(string, offset, length, encoding) {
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
      Buffer4.prototype.toJSON = function toJSON() {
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
      Buffer4.prototype.slice = function slice(start, end) {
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
        Object.setPrototypeOf(newBuf, Buffer4.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer4.prototype.readUintLE = Buffer4.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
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
      Buffer4.prototype.readUintBE = Buffer4.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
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
      Buffer4.prototype.readUint8 = Buffer4.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer4.prototype.readUint16LE = Buffer4.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer4.prototype.readUint16BE = Buffer4.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer4.prototype.readUint32LE = Buffer4.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer4.prototype.readUint32BE = Buffer4.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer4.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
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
      Buffer4.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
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
      Buffer4.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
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
      Buffer4.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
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
      Buffer4.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer4.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer4.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer4.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer4.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer4.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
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
      Buffer4.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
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
      Buffer4.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer4.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer4.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer4.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer4.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer4.prototype.writeUintLE = Buffer4.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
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
      Buffer4.prototype.writeUintBE = Buffer4.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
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
      Buffer4.prototype.writeUint8 = Buffer4.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer4.prototype.writeUint16LE = Buffer4.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer4.prototype.writeUint16BE = Buffer4.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer4.prototype.writeUint32LE = Buffer4.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer4.prototype.writeUint32BE = Buffer4.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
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
      Buffer4.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer4.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer4.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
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
      Buffer4.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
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
      Buffer4.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer4.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer4.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer4.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer4.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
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
      Buffer4.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer4.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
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
      Buffer4.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer4.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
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
      Buffer4.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer4.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer4.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer4.isBuffer(target)) throw new TypeError("argument should be a Buffer");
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
      Buffer4.prototype.fill = function fill(val, start, end, encoding) {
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
          if (typeof encoding === "string" && !Buffer4.isEncoding(encoding)) {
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
          const bytes = Buffer4.isBuffer(val) ? val : Buffer4.from(val, encoding);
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
  var init_browser_buffer = __esm({
    "scripts/browser-buffer.mjs"() {
      "use strict";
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

  // node_modules/crc/cjs/calculators/crc1.js
  var require_crc1 = __commonJS({
    "node_modules/crc/cjs/calculators/crc1.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc1 = (current, previous = 0) => {
        let crc2 = ~~previous;
        let accum = 0;
        for (let index = 0; index < current.length; index++) {
          accum += current[index];
        }
        crc2 += accum % 256;
        return crc2 % 256;
      };
      exports.default = crc1;
    }
  });

  // node_modules/crc/cjs/create_buffer.js
  var require_create_buffer = __commonJS({
    "node_modules/crc/cjs/create_buffer.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var buffer_1 = require_buffer();
      var createBuffer = (value, encoding) => buffer_1.Buffer.from(value, encoding);
      exports.default = createBuffer;
    }
  });

  // node_modules/crc/cjs/define_crc.js
  var require_define_crc = __commonJS({
    "node_modules/crc/cjs/define_crc.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var create_buffer_js_1 = __importDefault(require_create_buffer());
      function defineCrc(model, calculator) {
        const result = (value, previous) => calculator((0, create_buffer_js_1.default)(value), previous) >>> 0;
        result.signed = (value, previous) => calculator((0, create_buffer_js_1.default)(value), previous);
        result.unsigned = result;
        result.model = model;
        return result;
      }
      exports.default = defineCrc;
    }
  });

  // node_modules/crc/cjs/crc1.js
  var require_crc12 = __commonJS({
    "node_modules/crc/cjs/crc1.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc1_js_1 = __importDefault(require_crc1());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("crc1", crc1_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc1.js
  var require_crc13 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc1.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc12().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc8.js
  var require_crc8 = __commonJS({
    "node_modules/crc/cjs/calculators/crc8.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        7,
        14,
        9,
        28,
        27,
        18,
        21,
        56,
        63,
        54,
        49,
        36,
        35,
        42,
        45,
        112,
        119,
        126,
        121,
        108,
        107,
        98,
        101,
        72,
        79,
        70,
        65,
        84,
        83,
        90,
        93,
        224,
        231,
        238,
        233,
        252,
        251,
        242,
        245,
        216,
        223,
        214,
        209,
        196,
        195,
        202,
        205,
        144,
        151,
        158,
        153,
        140,
        139,
        130,
        133,
        168,
        175,
        166,
        161,
        180,
        179,
        186,
        189,
        199,
        192,
        201,
        206,
        219,
        220,
        213,
        210,
        255,
        248,
        241,
        246,
        227,
        228,
        237,
        234,
        183,
        176,
        185,
        190,
        171,
        172,
        165,
        162,
        143,
        136,
        129,
        134,
        147,
        148,
        157,
        154,
        39,
        32,
        41,
        46,
        59,
        60,
        53,
        50,
        31,
        24,
        17,
        22,
        3,
        4,
        13,
        10,
        87,
        80,
        89,
        94,
        75,
        76,
        69,
        66,
        111,
        104,
        97,
        102,
        115,
        116,
        125,
        122,
        137,
        142,
        135,
        128,
        149,
        146,
        155,
        156,
        177,
        182,
        191,
        184,
        173,
        170,
        163,
        164,
        249,
        254,
        247,
        240,
        229,
        226,
        235,
        236,
        193,
        198,
        207,
        200,
        221,
        218,
        211,
        212,
        105,
        110,
        103,
        96,
        117,
        114,
        123,
        124,
        81,
        86,
        95,
        88,
        77,
        74,
        67,
        68,
        25,
        30,
        23,
        16,
        5,
        2,
        11,
        12,
        33,
        38,
        47,
        40,
        61,
        58,
        51,
        52,
        78,
        73,
        64,
        71,
        82,
        85,
        92,
        91,
        118,
        113,
        120,
        127,
        106,
        109,
        100,
        99,
        62,
        57,
        48,
        55,
        34,
        37,
        44,
        43,
        6,
        1,
        8,
        15,
        26,
        29,
        20,
        19,
        174,
        169,
        160,
        167,
        178,
        181,
        188,
        187,
        150,
        145,
        152,
        159,
        138,
        141,
        132,
        131,
        222,
        217,
        208,
        215,
        194,
        197,
        204,
        203,
        230,
        225,
        232,
        239,
        250,
        253,
        244,
        243
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc8 = (current, previous = 0) => {
        let crc2 = ~~previous;
        for (let index = 0; index < current.length; index++) {
          crc2 = TABLE[(crc2 ^ current[index]) & 255] & 255;
        }
        return crc2;
      };
      exports.default = crc8;
    }
  });

  // node_modules/crc/cjs/crc8.js
  var require_crc82 = __commonJS({
    "node_modules/crc/cjs/crc8.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc8_js_1 = __importDefault(require_crc8());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("crc-8", crc8_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc8.js
  var require_crc83 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc8.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc82().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc81wire.js
  var require_crc81wire = __commonJS({
    "node_modules/crc/cjs/calculators/crc81wire.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        94,
        188,
        226,
        97,
        63,
        221,
        131,
        194,
        156,
        126,
        32,
        163,
        253,
        31,
        65,
        157,
        195,
        33,
        127,
        252,
        162,
        64,
        30,
        95,
        1,
        227,
        189,
        62,
        96,
        130,
        220,
        35,
        125,
        159,
        193,
        66,
        28,
        254,
        160,
        225,
        191,
        93,
        3,
        128,
        222,
        60,
        98,
        190,
        224,
        2,
        92,
        223,
        129,
        99,
        61,
        124,
        34,
        192,
        158,
        29,
        67,
        161,
        255,
        70,
        24,
        250,
        164,
        39,
        121,
        155,
        197,
        132,
        218,
        56,
        102,
        229,
        187,
        89,
        7,
        219,
        133,
        103,
        57,
        186,
        228,
        6,
        88,
        25,
        71,
        165,
        251,
        120,
        38,
        196,
        154,
        101,
        59,
        217,
        135,
        4,
        90,
        184,
        230,
        167,
        249,
        27,
        69,
        198,
        152,
        122,
        36,
        248,
        166,
        68,
        26,
        153,
        199,
        37,
        123,
        58,
        100,
        134,
        216,
        91,
        5,
        231,
        185,
        140,
        210,
        48,
        110,
        237,
        179,
        81,
        15,
        78,
        16,
        242,
        172,
        47,
        113,
        147,
        205,
        17,
        79,
        173,
        243,
        112,
        46,
        204,
        146,
        211,
        141,
        111,
        49,
        178,
        236,
        14,
        80,
        175,
        241,
        19,
        77,
        206,
        144,
        114,
        44,
        109,
        51,
        209,
        143,
        12,
        82,
        176,
        238,
        50,
        108,
        142,
        208,
        83,
        13,
        239,
        177,
        240,
        174,
        76,
        18,
        145,
        207,
        45,
        115,
        202,
        148,
        118,
        40,
        171,
        245,
        23,
        73,
        8,
        86,
        180,
        234,
        105,
        55,
        213,
        139,
        87,
        9,
        235,
        181,
        54,
        104,
        138,
        212,
        149,
        203,
        41,
        119,
        244,
        170,
        72,
        22,
        233,
        183,
        85,
        11,
        136,
        214,
        52,
        106,
        43,
        117,
        151,
        201,
        74,
        20,
        246,
        168,
        116,
        42,
        200,
        150,
        21,
        75,
        169,
        247,
        182,
        232,
        10,
        84,
        215,
        137,
        107,
        53
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc81wire = (current, previous = 0) => {
        let crc2 = ~~previous;
        for (let index = 0; index < current.length; index++) {
          crc2 = TABLE[(crc2 ^ current[index]) & 255] & 255;
        }
        return crc2;
      };
      exports.default = crc81wire;
    }
  });

  // node_modules/crc/cjs/crc81wire.js
  var require_crc81wire2 = __commonJS({
    "node_modules/crc/cjs/crc81wire.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc81wire_js_1 = __importDefault(require_crc81wire());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("dallas-1-wire", crc81wire_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc81wire.js
  var require_crc81wire3 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc81wire.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc81wire2().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc16.js
  var require_crc16 = __commonJS({
    "node_modules/crc/cjs/calculators/crc16.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        49345,
        49537,
        320,
        49921,
        960,
        640,
        49729,
        50689,
        1728,
        1920,
        51009,
        1280,
        50625,
        50305,
        1088,
        52225,
        3264,
        3456,
        52545,
        3840,
        53185,
        52865,
        3648,
        2560,
        51905,
        52097,
        2880,
        51457,
        2496,
        2176,
        51265,
        55297,
        6336,
        6528,
        55617,
        6912,
        56257,
        55937,
        6720,
        7680,
        57025,
        57217,
        8e3,
        56577,
        7616,
        7296,
        56385,
        5120,
        54465,
        54657,
        5440,
        55041,
        6080,
        5760,
        54849,
        53761,
        4800,
        4992,
        54081,
        4352,
        53697,
        53377,
        4160,
        61441,
        12480,
        12672,
        61761,
        13056,
        62401,
        62081,
        12864,
        13824,
        63169,
        63361,
        14144,
        62721,
        13760,
        13440,
        62529,
        15360,
        64705,
        64897,
        15680,
        65281,
        16320,
        16e3,
        65089,
        64001,
        15040,
        15232,
        64321,
        14592,
        63937,
        63617,
        14400,
        10240,
        59585,
        59777,
        10560,
        60161,
        11200,
        10880,
        59969,
        60929,
        11968,
        12160,
        61249,
        11520,
        60865,
        60545,
        11328,
        58369,
        9408,
        9600,
        58689,
        9984,
        59329,
        59009,
        9792,
        8704,
        58049,
        58241,
        9024,
        57601,
        8640,
        8320,
        57409,
        40961,
        24768,
        24960,
        41281,
        25344,
        41921,
        41601,
        25152,
        26112,
        42689,
        42881,
        26432,
        42241,
        26048,
        25728,
        42049,
        27648,
        44225,
        44417,
        27968,
        44801,
        28608,
        28288,
        44609,
        43521,
        27328,
        27520,
        43841,
        26880,
        43457,
        43137,
        26688,
        30720,
        47297,
        47489,
        31040,
        47873,
        31680,
        31360,
        47681,
        48641,
        32448,
        32640,
        48961,
        32e3,
        48577,
        48257,
        31808,
        46081,
        29888,
        30080,
        46401,
        30464,
        47041,
        46721,
        30272,
        29184,
        45761,
        45953,
        29504,
        45313,
        29120,
        28800,
        45121,
        20480,
        37057,
        37249,
        20800,
        37633,
        21440,
        21120,
        37441,
        38401,
        22208,
        22400,
        38721,
        21760,
        38337,
        38017,
        21568,
        39937,
        23744,
        23936,
        40257,
        24320,
        40897,
        40577,
        24128,
        23040,
        39617,
        39809,
        23360,
        39169,
        22976,
        22656,
        38977,
        34817,
        18624,
        18816,
        35137,
        19200,
        35777,
        35457,
        19008,
        19968,
        36545,
        36737,
        20288,
        36097,
        19904,
        19584,
        35905,
        17408,
        33985,
        34177,
        17728,
        34561,
        18368,
        18048,
        34369,
        33281,
        17088,
        17280,
        33601,
        16640,
        33217,
        32897,
        16448
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc16 = (current, previous = 0) => {
        let crc2 = ~~previous;
        for (let index = 0; index < current.length; index++) {
          crc2 = (TABLE[(crc2 ^ current[index]) & 255] ^ crc2 >> 8) & 65535;
        }
        return crc2;
      };
      exports.default = crc16;
    }
  });

  // node_modules/crc/cjs/crc16.js
  var require_crc162 = __commonJS({
    "node_modules/crc/cjs/crc16.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc16_js_1 = __importDefault(require_crc16());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("crc-16", crc16_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc16.js
  var require_crc163 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc16.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc162().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc16ccitt.js
  var require_crc16ccitt = __commonJS({
    "node_modules/crc/cjs/calculators/crc16ccitt.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        4129,
        8258,
        12387,
        16516,
        20645,
        24774,
        28903,
        33032,
        37161,
        41290,
        45419,
        49548,
        53677,
        57806,
        61935,
        4657,
        528,
        12915,
        8786,
        21173,
        17044,
        29431,
        25302,
        37689,
        33560,
        45947,
        41818,
        54205,
        50076,
        62463,
        58334,
        9314,
        13379,
        1056,
        5121,
        25830,
        29895,
        17572,
        21637,
        42346,
        46411,
        34088,
        38153,
        58862,
        62927,
        50604,
        54669,
        13907,
        9842,
        5649,
        1584,
        30423,
        26358,
        22165,
        18100,
        46939,
        42874,
        38681,
        34616,
        63455,
        59390,
        55197,
        51132,
        18628,
        22757,
        26758,
        30887,
        2112,
        6241,
        10242,
        14371,
        51660,
        55789,
        59790,
        63919,
        35144,
        39273,
        43274,
        47403,
        23285,
        19156,
        31415,
        27286,
        6769,
        2640,
        14899,
        10770,
        56317,
        52188,
        64447,
        60318,
        39801,
        35672,
        47931,
        43802,
        27814,
        31879,
        19684,
        23749,
        11298,
        15363,
        3168,
        7233,
        60846,
        64911,
        52716,
        56781,
        44330,
        48395,
        36200,
        40265,
        32407,
        28342,
        24277,
        20212,
        15891,
        11826,
        7761,
        3696,
        65439,
        61374,
        57309,
        53244,
        48923,
        44858,
        40793,
        36728,
        37256,
        33193,
        45514,
        41451,
        53516,
        49453,
        61774,
        57711,
        4224,
        161,
        12482,
        8419,
        20484,
        16421,
        28742,
        24679,
        33721,
        37784,
        41979,
        46042,
        49981,
        54044,
        58239,
        62302,
        689,
        4752,
        8947,
        13010,
        16949,
        21012,
        25207,
        29270,
        46570,
        42443,
        38312,
        34185,
        62830,
        58703,
        54572,
        50445,
        13538,
        9411,
        5280,
        1153,
        29798,
        25671,
        21540,
        17413,
        42971,
        47098,
        34713,
        38840,
        59231,
        63358,
        50973,
        55100,
        9939,
        14066,
        1681,
        5808,
        26199,
        30326,
        17941,
        22068,
        55628,
        51565,
        63758,
        59695,
        39368,
        35305,
        47498,
        43435,
        22596,
        18533,
        30726,
        26663,
        6336,
        2273,
        14466,
        10403,
        52093,
        56156,
        60223,
        64286,
        35833,
        39896,
        43963,
        48026,
        19061,
        23124,
        27191,
        31254,
        2801,
        6864,
        10931,
        14994,
        64814,
        60687,
        56684,
        52557,
        48554,
        44427,
        40424,
        36297,
        31782,
        27655,
        23652,
        19525,
        15522,
        11395,
        7392,
        3265,
        61215,
        65342,
        53085,
        57212,
        44955,
        49082,
        36825,
        40952,
        28183,
        32310,
        20053,
        24180,
        11923,
        16050,
        3793,
        7920
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc16ccitt = (current, previous) => {
        let crc2 = typeof previous !== "undefined" ? ~~previous : 65535;
        for (let index = 0; index < current.length; index++) {
          crc2 = (TABLE[(crc2 >> 8 ^ current[index]) & 255] ^ crc2 << 8) & 65535;
        }
        return crc2;
      };
      exports.default = crc16ccitt;
    }
  });

  // node_modules/crc/cjs/crc16ccitt.js
  var require_crc16ccitt2 = __commonJS({
    "node_modules/crc/cjs/crc16ccitt.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc16ccitt_js_1 = __importDefault(require_crc16ccitt());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("ccitt", crc16ccitt_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc16ccitt.js
  var require_crc16ccitt3 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc16ccitt.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc16ccitt2().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc16modbus.js
  var require_crc16modbus = __commonJS({
    "node_modules/crc/cjs/calculators/crc16modbus.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        49345,
        49537,
        320,
        49921,
        960,
        640,
        49729,
        50689,
        1728,
        1920,
        51009,
        1280,
        50625,
        50305,
        1088,
        52225,
        3264,
        3456,
        52545,
        3840,
        53185,
        52865,
        3648,
        2560,
        51905,
        52097,
        2880,
        51457,
        2496,
        2176,
        51265,
        55297,
        6336,
        6528,
        55617,
        6912,
        56257,
        55937,
        6720,
        7680,
        57025,
        57217,
        8e3,
        56577,
        7616,
        7296,
        56385,
        5120,
        54465,
        54657,
        5440,
        55041,
        6080,
        5760,
        54849,
        53761,
        4800,
        4992,
        54081,
        4352,
        53697,
        53377,
        4160,
        61441,
        12480,
        12672,
        61761,
        13056,
        62401,
        62081,
        12864,
        13824,
        63169,
        63361,
        14144,
        62721,
        13760,
        13440,
        62529,
        15360,
        64705,
        64897,
        15680,
        65281,
        16320,
        16e3,
        65089,
        64001,
        15040,
        15232,
        64321,
        14592,
        63937,
        63617,
        14400,
        10240,
        59585,
        59777,
        10560,
        60161,
        11200,
        10880,
        59969,
        60929,
        11968,
        12160,
        61249,
        11520,
        60865,
        60545,
        11328,
        58369,
        9408,
        9600,
        58689,
        9984,
        59329,
        59009,
        9792,
        8704,
        58049,
        58241,
        9024,
        57601,
        8640,
        8320,
        57409,
        40961,
        24768,
        24960,
        41281,
        25344,
        41921,
        41601,
        25152,
        26112,
        42689,
        42881,
        26432,
        42241,
        26048,
        25728,
        42049,
        27648,
        44225,
        44417,
        27968,
        44801,
        28608,
        28288,
        44609,
        43521,
        27328,
        27520,
        43841,
        26880,
        43457,
        43137,
        26688,
        30720,
        47297,
        47489,
        31040,
        47873,
        31680,
        31360,
        47681,
        48641,
        32448,
        32640,
        48961,
        32e3,
        48577,
        48257,
        31808,
        46081,
        29888,
        30080,
        46401,
        30464,
        47041,
        46721,
        30272,
        29184,
        45761,
        45953,
        29504,
        45313,
        29120,
        28800,
        45121,
        20480,
        37057,
        37249,
        20800,
        37633,
        21440,
        21120,
        37441,
        38401,
        22208,
        22400,
        38721,
        21760,
        38337,
        38017,
        21568,
        39937,
        23744,
        23936,
        40257,
        24320,
        40897,
        40577,
        24128,
        23040,
        39617,
        39809,
        23360,
        39169,
        22976,
        22656,
        38977,
        34817,
        18624,
        18816,
        35137,
        19200,
        35777,
        35457,
        19008,
        19968,
        36545,
        36737,
        20288,
        36097,
        19904,
        19584,
        35905,
        17408,
        33985,
        34177,
        17728,
        34561,
        18368,
        18048,
        34369,
        33281,
        17088,
        17280,
        33601,
        16640,
        33217,
        32897,
        16448
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc16modbus = (current, previous) => {
        let crc2 = typeof previous !== "undefined" ? ~~previous : 65535;
        for (let index = 0; index < current.length; index++) {
          crc2 = (TABLE[(crc2 ^ current[index]) & 255] ^ crc2 >> 8) & 65535;
        }
        return crc2;
      };
      exports.default = crc16modbus;
    }
  });

  // node_modules/crc/cjs/crc16modbus.js
  var require_crc16modbus2 = __commonJS({
    "node_modules/crc/cjs/crc16modbus.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc16modbus_js_1 = __importDefault(require_crc16modbus());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("crc-16-modbus", crc16modbus_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc16modbus.js
  var require_crc16modbus3 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc16modbus.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc16modbus2().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc16xmodem.js
  var require_crc16xmodem = __commonJS({
    "node_modules/crc/cjs/calculators/crc16xmodem.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc16xmodem = (current, previous) => {
        let crc2 = typeof previous !== "undefined" ? ~~previous : 0;
        for (let index = 0; index < current.length; index++) {
          let code = crc2 >>> 8 & 255;
          code ^= current[index] & 255;
          code ^= code >>> 4;
          crc2 = crc2 << 8 & 65535;
          crc2 ^= code;
          code = code << 5 & 65535;
          crc2 ^= code;
          code = code << 7 & 65535;
          crc2 ^= code;
        }
        return crc2;
      };
      exports.default = crc16xmodem;
    }
  });

  // node_modules/crc/cjs/crc16xmodem.js
  var require_crc16xmodem2 = __commonJS({
    "node_modules/crc/cjs/crc16xmodem.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc16xmodem_js_1 = __importDefault(require_crc16xmodem());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("xmodem", crc16xmodem_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc16xmodem.js
  var require_crc16xmodem3 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc16xmodem.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc16xmodem2().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc16kermit.js
  var require_crc16kermit = __commonJS({
    "node_modules/crc/cjs/calculators/crc16kermit.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        4489,
        8978,
        12955,
        17956,
        22445,
        25910,
        29887,
        35912,
        40385,
        44890,
        48851,
        51820,
        56293,
        59774,
        63735,
        4225,
        264,
        13203,
        8730,
        22181,
        18220,
        30135,
        25662,
        40137,
        36160,
        49115,
        44626,
        56045,
        52068,
        63999,
        59510,
        8450,
        12427,
        528,
        5017,
        26406,
        30383,
        17460,
        21949,
        44362,
        48323,
        36440,
        40913,
        60270,
        64231,
        51324,
        55797,
        12675,
        8202,
        4753,
        792,
        30631,
        26158,
        21685,
        17724,
        48587,
        44098,
        40665,
        36688,
        64495,
        60006,
        55549,
        51572,
        16900,
        21389,
        24854,
        28831,
        1056,
        5545,
        10034,
        14011,
        52812,
        57285,
        60766,
        64727,
        34920,
        39393,
        43898,
        47859,
        21125,
        17164,
        29079,
        24606,
        5281,
        1320,
        14259,
        9786,
        57037,
        53060,
        64991,
        60502,
        39145,
        35168,
        48123,
        43634,
        25350,
        29327,
        16404,
        20893,
        9506,
        13483,
        1584,
        6073,
        61262,
        65223,
        52316,
        56789,
        43370,
        47331,
        35448,
        39921,
        29575,
        25102,
        20629,
        16668,
        13731,
        9258,
        5809,
        1848,
        65487,
        60998,
        56541,
        52564,
        47595,
        43106,
        39673,
        35696,
        33800,
        38273,
        42778,
        46739,
        49708,
        54181,
        57662,
        61623,
        2112,
        6601,
        11090,
        15067,
        20068,
        24557,
        28022,
        31999,
        38025,
        34048,
        47003,
        42514,
        53933,
        49956,
        61887,
        57398,
        6337,
        2376,
        15315,
        10842,
        24293,
        20332,
        32247,
        27774,
        42250,
        46211,
        34328,
        38801,
        58158,
        62119,
        49212,
        53685,
        10562,
        14539,
        2640,
        7129,
        28518,
        32495,
        19572,
        24061,
        46475,
        41986,
        38553,
        34576,
        62383,
        57894,
        53437,
        49460,
        14787,
        10314,
        6865,
        2904,
        32743,
        28270,
        23797,
        19836,
        50700,
        55173,
        58654,
        62615,
        32808,
        37281,
        41786,
        45747,
        19012,
        23501,
        26966,
        30943,
        3168,
        7657,
        12146,
        16123,
        54925,
        50948,
        62879,
        58390,
        37033,
        33056,
        46011,
        41522,
        23237,
        19276,
        31191,
        26718,
        7393,
        3432,
        16371,
        11898,
        59150,
        63111,
        50204,
        54677,
        41258,
        45219,
        33336,
        37809,
        27462,
        31439,
        18516,
        23005,
        11618,
        15595,
        3696,
        8185,
        63375,
        58886,
        54429,
        50452,
        45483,
        40994,
        37561,
        33584,
        31687,
        27214,
        22741,
        18780,
        15843,
        11370,
        7921,
        3960
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc16kermit = (current, previous) => {
        let crc2 = typeof previous !== "undefined" ? ~~previous : 0;
        for (let index = 0; index < current.length; index++) {
          crc2 = (TABLE[(crc2 ^ current[index]) & 255] ^ crc2 >> 8) & 65535;
        }
        return crc2;
      };
      exports.default = crc16kermit;
    }
  });

  // node_modules/crc/cjs/crc16kermit.js
  var require_crc16kermit2 = __commonJS({
    "node_modules/crc/cjs/crc16kermit.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc16kermit_js_1 = __importDefault(require_crc16kermit());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("kermit", crc16kermit_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc16kermit.js
  var require_crc16kermit3 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc16kermit.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc16kermit2().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc24.js
  var require_crc24 = __commonJS({
    "node_modules/crc/cjs/calculators/crc24.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        8801531,
        9098509,
        825846,
        9692897,
        1419802,
        1651692,
        10452759,
        10584377,
        2608578,
        2839604,
        11344079,
        3303384,
        11807523,
        12104405,
        4128302,
        12930697,
        4391538,
        5217156,
        13227903,
        5679208,
        13690003,
        14450021,
        5910942,
        6606768,
        14844747,
        15604413,
        6837830,
        16197969,
        7431594,
        8256604,
        16494759,
        840169,
        9084178,
        8783076,
        18463,
        10434312,
        1670131,
        1434117,
        9678590,
        11358416,
        2825259,
        2590173,
        10602790,
        4109873,
        12122826,
        11821884,
        3289031,
        13213536,
        5231515,
        4409965,
        12912278,
        5929345,
        14431610,
        13675660,
        5693559,
        6823513,
        15618722,
        14863188,
        6588335,
        16513208,
        8238147,
        7417269,
        16212302,
        1680338,
        10481449,
        9664223,
        1391140,
        9061683,
        788936,
        36926,
        8838341,
        12067563,
        4091408,
        3340262,
        11844381,
        2868234,
        11372785,
        10555655,
        2579964,
        14478683,
        5939616,
        5650518,
        13661357,
        5180346,
        13190977,
        12967607,
        4428364,
        8219746,
        16457881,
        16234863,
        7468436,
        15633027,
        6866552,
        6578062,
        14816117,
        1405499,
        9649856,
        10463030,
        1698765,
        8819930,
        55329,
        803287,
        9047340,
        11858690,
        3325945,
        4072975,
        12086004,
        2561507,
        10574104,
        11387118,
        2853909,
        13647026,
        5664841,
        5958079,
        14460228,
        4446803,
        12949160,
        13176670,
        5194661,
        7454091,
        16249200,
        16476294,
        8201341,
        14834538,
        6559633,
        6852199,
        15647388,
        3360676,
        11864927,
        12161705,
        4185682,
        10527045,
        2551230,
        2782280,
        11286707,
        9619101,
        1346150,
        1577872,
        10379115,
        73852,
        8875143,
        9172337,
        899466,
        16124205,
        7357910,
        8182816,
        16421083,
        6680524,
        14918455,
        15678145,
        6911546,
        5736468,
        13747439,
        14507289,
        5968354,
        12873461,
        4334094,
        5159928,
        13170435,
        4167245,
        12180150,
        11879232,
        3346363,
        11301036,
        2767959,
        2532769,
        10545498,
        10360692,
        1596303,
        1360505,
        9604738,
        913813,
        9157998,
        8856728,
        92259,
        16439492,
        8164415,
        7343561,
        16138546,
        6897189,
        15692510,
        14936872,
        6662099,
        5986813,
        14488838,
        13733104,
        5750795,
        13156124,
        5174247,
        4352529,
        12855018,
        2810998,
        11315341,
        10498427,
        2522496,
        12124823,
        4148844,
        3397530,
        11901793,
        9135439,
        862644,
        110658,
        8912057,
        1606574,
        10407765,
        9590435,
        1317464,
        15706879,
        6940164,
        6651890,
        14889737,
        8145950,
        16384229,
        16161043,
        7394792,
        5123014,
        13133629,
        12910283,
        4370992,
        14535975,
        5997020,
        5707818,
        13718737,
        2504095,
        10516836,
        11329682,
        2796649,
        11916158,
        3383173,
        4130419,
        12143240,
        8893606,
        129117,
        876971,
        9121104,
        1331783,
        9576124,
        10389322,
        1625009,
        14908182,
        6633453,
        6925851,
        15721184,
        7380471,
        16175372,
        16402682,
        8127489,
        4389423,
        12891860,
        13119266,
        5137369,
        13704398,
        5722165,
        6015427,
        14517560
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc24 = (current, previous) => {
        let crc2 = typeof previous !== "undefined" ? ~~previous : 11994318;
        for (let index = 0; index < current.length; index++) {
          crc2 = (TABLE[(crc2 >> 16 ^ current[index]) & 255] ^ crc2 << 8) & 16777215;
        }
        return crc2;
      };
      exports.default = crc24;
    }
  });

  // node_modules/crc/cjs/crc24.js
  var require_crc242 = __commonJS({
    "node_modules/crc/cjs/crc24.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc24_js_1 = __importDefault(require_crc24());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("crc-24", crc24_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc24.js
  var require_crc243 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc24.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc242().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc32.js
  var require_crc32 = __commonJS({
    "node_modules/crc/cjs/calculators/crc32.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        1996959894,
        3993919788,
        2567524794,
        124634137,
        1886057615,
        3915621685,
        2657392035,
        249268274,
        2044508324,
        3772115230,
        2547177864,
        162941995,
        2125561021,
        3887607047,
        2428444049,
        498536548,
        1789927666,
        4089016648,
        2227061214,
        450548861,
        1843258603,
        4107580753,
        2211677639,
        325883990,
        1684777152,
        4251122042,
        2321926636,
        335633487,
        1661365465,
        4195302755,
        2366115317,
        997073096,
        1281953886,
        3579855332,
        2724688242,
        1006888145,
        1258607687,
        3524101629,
        2768942443,
        901097722,
        1119000684,
        3686517206,
        2898065728,
        853044451,
        1172266101,
        3705015759,
        2882616665,
        651767980,
        1373503546,
        3369554304,
        3218104598,
        565507253,
        1454621731,
        3485111705,
        3099436303,
        671266974,
        1594198024,
        3322730930,
        2970347812,
        795835527,
        1483230225,
        3244367275,
        3060149565,
        1994146192,
        31158534,
        2563907772,
        4023717930,
        1907459465,
        112637215,
        2680153253,
        3904427059,
        2013776290,
        251722036,
        2517215374,
        3775830040,
        2137656763,
        141376813,
        2439277719,
        3865271297,
        1802195444,
        476864866,
        2238001368,
        4066508878,
        1812370925,
        453092731,
        2181625025,
        4111451223,
        1706088902,
        314042704,
        2344532202,
        4240017532,
        1658658271,
        366619977,
        2362670323,
        4224994405,
        1303535960,
        984961486,
        2747007092,
        3569037538,
        1256170817,
        1037604311,
        2765210733,
        3554079995,
        1131014506,
        879679996,
        2909243462,
        3663771856,
        1141124467,
        855842277,
        2852801631,
        3708648649,
        1342533948,
        654459306,
        3188396048,
        3373015174,
        1466479909,
        544179635,
        3110523913,
        3462522015,
        1591671054,
        702138776,
        2966460450,
        3352799412,
        1504918807,
        783551873,
        3082640443,
        3233442989,
        3988292384,
        2596254646,
        62317068,
        1957810842,
        3939845945,
        2647816111,
        81470997,
        1943803523,
        3814918930,
        2489596804,
        225274430,
        2053790376,
        3826175755,
        2466906013,
        167816743,
        2097651377,
        4027552580,
        2265490386,
        503444072,
        1762050814,
        4150417245,
        2154129355,
        426522225,
        1852507879,
        4275313526,
        2312317920,
        282753626,
        1742555852,
        4189708143,
        2394877945,
        397917763,
        1622183637,
        3604390888,
        2714866558,
        953729732,
        1340076626,
        3518719985,
        2797360999,
        1068828381,
        1219638859,
        3624741850,
        2936675148,
        906185462,
        1090812512,
        3747672003,
        2825379669,
        829329135,
        1181335161,
        3412177804,
        3160834842,
        628085408,
        1382605366,
        3423369109,
        3138078467,
        570562233,
        1426400815,
        3317316542,
        2998733608,
        733239954,
        1555261956,
        3268935591,
        3050360625,
        752459403,
        1541320221,
        2607071920,
        3965973030,
        1969922972,
        40735498,
        2617837225,
        3943577151,
        1913087877,
        83908371,
        2512341634,
        3803740692,
        2075208622,
        213261112,
        2463272603,
        3855990285,
        2094854071,
        198958881,
        2262029012,
        4057260610,
        1759359992,
        534414190,
        2176718541,
        4139329115,
        1873836001,
        414664567,
        2282248934,
        4279200368,
        1711684554,
        285281116,
        2405801727,
        4167216745,
        1634467795,
        376229701,
        2685067896,
        3608007406,
        1308918612,
        956543938,
        2808555105,
        3495958263,
        1231636301,
        1047427035,
        2932959818,
        3654703836,
        1088359270,
        936918e3,
        2847714899,
        3736837829,
        1202900863,
        817233897,
        3183342108,
        3401237130,
        1404277552,
        615818150,
        3134207493,
        3453421203,
        1423857449,
        601450431,
        3009837614,
        3294710456,
        1567103746,
        711928724,
        3020668471,
        3272380065,
        1510334235,
        755167117
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc322 = (current, previous) => {
        let crc2 = previous === 0 ? 0 : ~~previous ^ -1;
        for (let index = 0; index < current.length; index++) {
          crc2 = TABLE[(crc2 ^ current[index]) & 255] ^ crc2 >>> 8;
        }
        return crc2 ^ -1;
      };
      exports.default = crc322;
    }
  });

  // node_modules/crc/cjs/crc32.js
  var require_crc322 = __commonJS({
    "node_modules/crc/cjs/crc32.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc32_js_1 = __importDefault(require_crc32());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("crc-32", crc32_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc32.js
  var require_crc323 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc32.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc322().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crc32mpeg2.js
  var require_crc32mpeg2 = __commonJS({
    "node_modules/crc/cjs/calculators/crc32mpeg2.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        79764919,
        159529838,
        222504665,
        319059676,
        398814059,
        445009330,
        507990021,
        638119352,
        583659535,
        797628118,
        726387553,
        890018660,
        835552979,
        1015980042,
        944750013,
        1276238704,
        1221641927,
        1167319070,
        1095957929,
        1595256236,
        1540665371,
        1452775106,
        1381403509,
        1780037320,
        1859660671,
        1671105958,
        1733955601,
        2031960084,
        2111593891,
        1889500026,
        1952343757,
        2552477408,
        2632100695,
        2443283854,
        2506133561,
        2334638140,
        2414271883,
        2191915858,
        2254759653,
        3190512472,
        3135915759,
        3081330742,
        3009969537,
        2905550212,
        2850959411,
        2762807018,
        2691435357,
        3560074640,
        3505614887,
        3719321342,
        3648080713,
        3342211916,
        3287746299,
        3467911202,
        3396681109,
        4063920168,
        4143685023,
        4223187782,
        4286162673,
        3779000052,
        3858754371,
        3904687514,
        3967668269,
        881225847,
        809987520,
        1023691545,
        969234094,
        662832811,
        591600412,
        771767749,
        717299826,
        311336399,
        374308984,
        453813921,
        533576470,
        25881363,
        88864420,
        134795389,
        214552010,
        2023205639,
        2086057648,
        1897238633,
        1976864222,
        1804852699,
        1867694188,
        1645340341,
        1724971778,
        1587496639,
        1516133128,
        1461550545,
        1406951526,
        1302016099,
        1230646740,
        1142491917,
        1087903418,
        2896545431,
        2825181984,
        2770861561,
        2716262478,
        3215044683,
        3143675388,
        3055782693,
        3001194130,
        2326604591,
        2389456536,
        2200899649,
        2280525302,
        2578013683,
        2640855108,
        2418763421,
        2498394922,
        3769900519,
        3832873040,
        3912640137,
        3992402750,
        4088425275,
        4151408268,
        4197601365,
        4277358050,
        3334271071,
        3263032808,
        3476998961,
        3422541446,
        3585640067,
        3514407732,
        3694837229,
        3640369242,
        1762451694,
        1842216281,
        1619975040,
        1682949687,
        2047383090,
        2127137669,
        1938468188,
        2001449195,
        1325665622,
        1271206113,
        1183200824,
        1111960463,
        1543535498,
        1489069629,
        1434599652,
        1363369299,
        622672798,
        568075817,
        748617968,
        677256519,
        907627842,
        853037301,
        1067152940,
        995781531,
        51762726,
        131386257,
        177728840,
        240578815,
        269590778,
        349224269,
        429104020,
        491947555,
        4046411278,
        4126034873,
        4172115296,
        4234965207,
        3794477266,
        3874110821,
        3953728444,
        4016571915,
        3609705398,
        3555108353,
        3735388376,
        3664026991,
        3290680682,
        3236090077,
        3449943556,
        3378572211,
        3174993278,
        3120533705,
        3032266256,
        2961025959,
        2923101090,
        2868635157,
        2813903052,
        2742672763,
        2604032198,
        2683796849,
        2461293480,
        2524268063,
        2284983834,
        2364738477,
        2175806836,
        2238787779,
        1569362073,
        1498123566,
        1409854455,
        1355396672,
        1317987909,
        1246755826,
        1192025387,
        1137557660,
        2072149281,
        2135122070,
        1912620623,
        1992383480,
        1753615357,
        1816598090,
        1627664531,
        1707420964,
        295390185,
        358241886,
        404320391,
        483945776,
        43990325,
        106832002,
        186451547,
        266083308,
        932423249,
        861060070,
        1041341759,
        986742920,
        613929101,
        542559546,
        756411363,
        701822548,
        3316196985,
        3244833742,
        3425377559,
        3370778784,
        3601682597,
        3530312978,
        3744426955,
        3689838204,
        3819031489,
        3881883254,
        3928223919,
        4007849240,
        4037393693,
        4100235434,
        4180117107,
        4259748804,
        2310601993,
        2373574846,
        2151335527,
        2231098320,
        2596047829,
        2659030626,
        2470359227,
        2550115596,
        2947551409,
        2876312838,
        2788305887,
        2733848168,
        3165939309,
        3094707162,
        3040238851,
        2985771188
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crc32mpeg2 = (current, previous) => {
        let crc2 = typeof previous !== "undefined" ? ~~previous : 4294967295;
        for (let index = 0; index < current.length; index++) {
          crc2 = TABLE[(crc2 >> 24 ^ current[index]) & 255] ^ crc2 << 8;
        }
        return crc2;
      };
      exports.default = crc32mpeg2;
    }
  });

  // node_modules/crc/cjs/crc32mpeg2.js
  var require_crc32mpeg22 = __commonJS({
    "node_modules/crc/cjs/crc32mpeg2.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crc32mpeg2_js_1 = __importDefault(require_crc32mpeg2());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("crc-32-mpeg", crc32mpeg2_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crc32mpeg2.js
  var require_crc32mpeg23 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crc32mpeg2.js"(exports, module) {
      init_browser_buffer();
      var results = require_crc32mpeg22().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs/calculators/crcjam.js
  var require_crcjam = __commonJS({
    "node_modules/crc/cjs/calculators/crcjam.js"(exports) {
      "use strict";
      init_browser_buffer();
      Object.defineProperty(exports, "__esModule", { value: true });
      var TABLE = [
        0,
        1996959894,
        3993919788,
        2567524794,
        124634137,
        1886057615,
        3915621685,
        2657392035,
        249268274,
        2044508324,
        3772115230,
        2547177864,
        162941995,
        2125561021,
        3887607047,
        2428444049,
        498536548,
        1789927666,
        4089016648,
        2227061214,
        450548861,
        1843258603,
        4107580753,
        2211677639,
        325883990,
        1684777152,
        4251122042,
        2321926636,
        335633487,
        1661365465,
        4195302755,
        2366115317,
        997073096,
        1281953886,
        3579855332,
        2724688242,
        1006888145,
        1258607687,
        3524101629,
        2768942443,
        901097722,
        1119000684,
        3686517206,
        2898065728,
        853044451,
        1172266101,
        3705015759,
        2882616665,
        651767980,
        1373503546,
        3369554304,
        3218104598,
        565507253,
        1454621731,
        3485111705,
        3099436303,
        671266974,
        1594198024,
        3322730930,
        2970347812,
        795835527,
        1483230225,
        3244367275,
        3060149565,
        1994146192,
        31158534,
        2563907772,
        4023717930,
        1907459465,
        112637215,
        2680153253,
        3904427059,
        2013776290,
        251722036,
        2517215374,
        3775830040,
        2137656763,
        141376813,
        2439277719,
        3865271297,
        1802195444,
        476864866,
        2238001368,
        4066508878,
        1812370925,
        453092731,
        2181625025,
        4111451223,
        1706088902,
        314042704,
        2344532202,
        4240017532,
        1658658271,
        366619977,
        2362670323,
        4224994405,
        1303535960,
        984961486,
        2747007092,
        3569037538,
        1256170817,
        1037604311,
        2765210733,
        3554079995,
        1131014506,
        879679996,
        2909243462,
        3663771856,
        1141124467,
        855842277,
        2852801631,
        3708648649,
        1342533948,
        654459306,
        3188396048,
        3373015174,
        1466479909,
        544179635,
        3110523913,
        3462522015,
        1591671054,
        702138776,
        2966460450,
        3352799412,
        1504918807,
        783551873,
        3082640443,
        3233442989,
        3988292384,
        2596254646,
        62317068,
        1957810842,
        3939845945,
        2647816111,
        81470997,
        1943803523,
        3814918930,
        2489596804,
        225274430,
        2053790376,
        3826175755,
        2466906013,
        167816743,
        2097651377,
        4027552580,
        2265490386,
        503444072,
        1762050814,
        4150417245,
        2154129355,
        426522225,
        1852507879,
        4275313526,
        2312317920,
        282753626,
        1742555852,
        4189708143,
        2394877945,
        397917763,
        1622183637,
        3604390888,
        2714866558,
        953729732,
        1340076626,
        3518719985,
        2797360999,
        1068828381,
        1219638859,
        3624741850,
        2936675148,
        906185462,
        1090812512,
        3747672003,
        2825379669,
        829329135,
        1181335161,
        3412177804,
        3160834842,
        628085408,
        1382605366,
        3423369109,
        3138078467,
        570562233,
        1426400815,
        3317316542,
        2998733608,
        733239954,
        1555261956,
        3268935591,
        3050360625,
        752459403,
        1541320221,
        2607071920,
        3965973030,
        1969922972,
        40735498,
        2617837225,
        3943577151,
        1913087877,
        83908371,
        2512341634,
        3803740692,
        2075208622,
        213261112,
        2463272603,
        3855990285,
        2094854071,
        198958881,
        2262029012,
        4057260610,
        1759359992,
        534414190,
        2176718541,
        4139329115,
        1873836001,
        414664567,
        2282248934,
        4279200368,
        1711684554,
        285281116,
        2405801727,
        4167216745,
        1634467795,
        376229701,
        2685067896,
        3608007406,
        1308918612,
        956543938,
        2808555105,
        3495958263,
        1231636301,
        1047427035,
        2932959818,
        3654703836,
        1088359270,
        936918e3,
        2847714899,
        3736837829,
        1202900863,
        817233897,
        3183342108,
        3401237130,
        1404277552,
        615818150,
        3134207493,
        3453421203,
        1423857449,
        601450431,
        3009837614,
        3294710456,
        1567103746,
        711928724,
        3020668471,
        3272380065,
        1510334235,
        755167117
      ];
      if (typeof Int32Array !== "undefined") {
        TABLE = new Int32Array(TABLE);
      }
      var crcjam = (current, previous = -1) => {
        let crc2 = previous === 0 ? 0 : ~~previous;
        for (let index = 0; index < current.length; index++) {
          crc2 = TABLE[(crc2 ^ current[index]) & 255] ^ crc2 >>> 8;
        }
        return crc2;
      };
      exports.default = crcjam;
    }
  });

  // node_modules/crc/cjs/crcjam.js
  var require_crcjam2 = __commonJS({
    "node_modules/crc/cjs/crcjam.js"(exports) {
      "use strict";
      init_browser_buffer();
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var crcjam_js_1 = __importDefault(require_crcjam());
      var define_crc_js_1 = __importDefault(require_define_crc());
      exports.default = (0, define_crc_js_1.default)("jam", crcjam_js_1.default);
    }
  });

  // node_modules/crc/cjs-default-unwrap/crcjam.js
  var require_crcjam3 = __commonJS({
    "node_modules/crc/cjs-default-unwrap/crcjam.js"(exports, module) {
      init_browser_buffer();
      var results = require_crcjam2().default;
      module.exports = results;
      module.exports.default = results;
    }
  });

  // node_modules/crc/cjs-default-unwrap/index.js
  var require_cjs_default_unwrap = __commonJS({
    "node_modules/crc/cjs-default-unwrap/index.js"(exports, module) {
      init_browser_buffer();
      module.exports = {
        crc1: require_crc13(),
        crc8: require_crc83(),
        crc81wire: require_crc81wire3(),
        crc16: require_crc163(),
        crc16ccitt: require_crc16ccitt3(),
        crc16modbus: require_crc16modbus3(),
        crc16xmodem: require_crc16xmodem3(),
        crc16kermit: require_crc16kermit3(),
        crc24: require_crc243(),
        crc32: require_crc323(),
        crc32mpeg: require_crc32mpeg23(),
        crcjam: require_crcjam3()
      };
      module.exports.default = module.exports;
    }
  });

  // src/bpatcher.ts
  init_browser_buffer();

  // src/utils/identificationPlate.ts
  init_browser_buffer();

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
      const input = document.getElementById(id);
      if (input && input.value !== serial) input.value = serial;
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

  // src/bpatcher.ts
  var import_crc = __toESM(require_cjs_default_unwrap());
  var import_buffer = __toESM(require_buffer());

  // src/utils/binary.ts
  init_browser_buffer();
  function readUint32BE(data, offset = 0) {
    return (data[offset] << 24 | data[offset + 1] << 16 | data[offset + 2] << 8 | data[offset + 3]) >>> 0;
  }
  function swappedCopy(source) {
    const result = new Uint8Array(source);
    for (let i = 0; i < result.length - 1; i += 2) {
      const byte = result[i];
      result[i] = result[i + 1];
      result[i + 1] = byte;
    }
    return result;
  }
  function bytesToHex(bytes, separator = "") {
    return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join(separator);
  }
  function toBcd(value) {
    return Math.floor(value / 10) << 4 | value % 10;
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

  // src/utils/async.ts
  init_browser_buffer();
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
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
  function requireSupportedHost() {
    if (!abCheck()) throw new Error("Diese Kopie der Website wird nicht unterst\xFCtzt.");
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
  function setProgressState(progress, error) {
    if (!progress) return;
    progress.classList.remove("bg-success", "bg-danger");
    progress.classList.add(error ? "bg-danger" : "bg-success");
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

  // src/bcheck.ts
  init_browser_buffer();
  var CHECKSUM_VECTOR_OFFSET = 124;
  var CHECKSUM_VECTOR_ADDEND = 18;
  var SUPPORTED_ROM_SIZES = [524288, 1048576];
  var COMPENSATION_BYTES = 64;
  var checksumSnapshots = /* @__PURE__ */ new WeakMap();
  function findChecksumOffset(rom) {
    if (CHECKSUM_VECTOR_OFFSET + 4 > rom.length) throw new RangeError("Invalid checksum vector");
    const target = readUint32BE(rom, CHECKSUM_VECTOR_OFFSET);
    const offset = target + CHECKSUM_VECTOR_ADDEND;
    if (offset + 4 > rom.length || (offset & 1) !== 0) throw new RangeError("Invalid checksum vector");
    return offset;
  }
  function calculateChecksum(rom, checksumOffset, checksumSize) {
    if (checksumSize > rom.length || (checksumSize & 1) !== 0 || checksumOffset < 0 || (checksumOffset & 1) !== 0 || checksumOffset + 4 > checksumSize) {
      throw new RangeError("Invalid checksum range");
    }
    let sum = 0;
    for (let offset = 0; offset < checksumSize; offset += 2) {
      if (offset >= checksumOffset && offset < checksumOffset + 4) continue;
      sum = sum + (rom[offset] << 8 | rom[offset + 1]) >>> 0;
    }
    const snapshot = checksumSnapshots.get(rom);
    if (!snapshot || snapshot.offset !== checksumOffset || snapshot.size !== checksumSize) {
      checksumSnapshots.set(rom, { offset: checksumOffset, size: checksumSize, value: sum });
    }
    return sum;
  }
  function preserveChecksum(rom, originalChecksum) {
    if (SUPPORTED_ROM_SIZES.indexOf(rom.length) < 0) return false;
    const checksumSize = rom.length;
    let checksumOffset;
    try {
      checksumOffset = findChecksumOffset(rom);
    } catch (_) {
      return false;
    }
    const last = rom.length - COMPENSATION_BYTES;
    if (checksumOffset + 4 > last) return false;
    const snapshot = checksumSnapshots.get(rom);
    const original = originalChecksum ?? (snapshot && snapshot.offset === checksumOffset && snapshot.size === checksumSize ? snapshot.value : void 0) ?? calculateChecksum(rom, checksumOffset, checksumSize);
    const view = new DataView(rom.buffer, rom.byteOffset, rom.byteLength);
    const current = calculateChecksum(rom, checksumOffset, checksumSize);
    let tailSum = 0;
    for (let offset = last; offset < rom.length; offset += 2) {
      const word = view.getUint16(offset, false);
      if (word !== 0 && word !== 65535) return false;
      tailSum += word;
    }
    const base = current - tailSum >>> 0;
    let compensation = original - base >>> 0;
    if (compensation > COMPENSATION_BYTES / 2 * 65535) return false;
    for (let offset = last; offset < rom.length; offset += 2) {
      const word = Math.min(compensation, 65535);
      view.setUint16(offset, word, false);
      compensation -= word;
    }
    return true;
  }

  // src/bpatcher.ts
  var { crc32 } = import_crc.default;
  var { Buffer: Buffer3 } = import_buffer.default;
  var romBuffer = new Uint8Array();
  var romSize = 0;
  var loadedDual = false;
  var inputWasSwapped = false;
  var patchInProgress = false;
  var loadingInProgress = false;
  var patchedRom = null;
  var selectedMode = null;
  var oddPath = "";
  var evenPath = "";
  var singlePath = "";
  var knownCrcs = null;
  async function checkRomCrcs(files) {
    if (!knownCrcs) {
      knownCrcs = fetchAsset("listcrc.csv").then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const text = await response.text();
        return new Set(text.split(/\r?\n/).flatMap((line) => {
          const match = line.match(/^\s*([0-9a-f]{8})(?=;|$)/i);
          return match ? [match[1].toLowerCase()] : [];
        }));
      });
    }
    let crcs = null;
    try {
      crcs = await knownCrcs;
    } catch (error) {
      console.warn("CRC-Liste konnte nicht geladen werden", error);
      knownCrcs = null;
    }
    let missing = false;
    files.forEach(({ id, file, bytes }) => {
      if (document.getElementById(id).files?.[0] !== file) return;
      const name = file.name;
      const crc2 = crc32(Buffer3.from(bytes)).toString(16).padStart(8, "0");
      if (crcs !== null && !crcs.has(crc2)) missing = true;
      const status = crcs === null ? "Liste nicht verf\xFCgbar" : crcs.has(crc2) ? "\u2713 in listcrc.csv" : "nicht in listcrc.csv";
      const result = `${name}: CRC32 ${crc2.toUpperCase()} (${status})`;
      console.log(`[CRC32] ${result}`);
      const output = document.getElementById(`${id}Crc`);
      if (output) {
        output.textContent = crcs?.has(crc2) ? "\u2713" : "?";
        output.setAttribute("aria-label", crcs?.has(crc2) ? "ROM in listcrc.csv gefunden" : crcs === null ? "CRC-Liste nicht verf\xFCgbar" : "ROM nicht in listcrc.csv gefunden");
      }
    });
    return missing;
  }
  function romShowsPriorModification(source) {
    if (source.length === 0) return false;
    const fixedAddr = source.length >= 1048320 + PATCH_DATA_FIXED.length ? 1048320 : 524032;
    const fixedBlockModified = fixedAddr + PATCH_DATA_FIXED.length <= source.length && !source.subarray(fixedAddr, fixedAddr + PATCH_DATA_FIXED.length).every((byte) => byte === 255);
    const hasChecksumTail = (source.length === 524288 || source.length === 1048576) && source.length >= 4 && !source.subarray(source.length - 4).every((byte) => byte === 255);
    return fixedBlockModified || hasChecksumTail;
  }
  function showRomDonationNote(show) {
    const note = document.getElementById("romDonationNote");
    if (note) note.hidden = !show;
  }
  function updateRomSizeWarning(id, size) {
    const input = document.getElementById(id);
    const invalid = size !== void 0 && (size < 2048 || size > 8388608 || (size & size - 1) !== 0);
    input?.classList.toggle("glow-red", invalid);
    if (invalid) {
      input?.setAttribute("aria-invalid", "true");
      input?.setAttribute("title", "Un\xFCbliche ROM-Gr\xF6\xDFe: erwartet werden Zweierpotenzen von 2 KiB bis 8 MiB");
    } else {
      input?.removeAttribute("aria-invalid");
      input?.removeAttribute("title");
    }
  }
  function updateDualSizeMismatchWarning() {
    const odd = document.getElementById("oddRom")?.files?.[0];
    const even = document.getElementById("evenRom")?.files?.[0];
    const mismatch = !!odd && !!even && odd.size !== even.size;
    const feedback = document.getElementById("dualSizeMismatchFeedback");
    feedback?.classList.toggle("d-block", mismatch);
    ["oddRom", "evenRom"].forEach((id) => {
      const input = document.getElementById(id);
      const size = id === "oddRom" ? odd?.size : even?.size;
      const invalidChipSize = size !== void 0 && (size < 2048 || size > 8388608 || (size & size - 1) !== 0);
      input?.classList.toggle("glow-red", mismatch || invalidChipSize);
      if (mismatch || invalidChipSize) {
        input?.setAttribute("aria-invalid", "true");
        if (!mismatch) input?.setAttribute("title", "Un\xFCbliche ROM-Gr\xF6\xDFe: erwartet werden Zweierpotenzen von 2 KiB bis 8 MiB");
        else input?.removeAttribute("title");
      } else {
        input?.removeAttribute("aria-invalid");
        input?.removeAttribute("title");
      }
    });
  }
  function updateWorkflow() {
    const ids = ["singleRom", "oddRom", "evenRom", "loadSingleButton", "loadDualButton", "patchButton", "downloadButton"];
    ids.forEach((id) => document.getElementById(id)?.classList.remove("glow-green"));
    const patchButton = document.getElementById("patchButton");
    const downloadButton = document.getElementById("downloadButton");
    const busy = patchInProgress || loadingInProgress;
    if (patchButton) patchButton.disabled = busy || romBuffer.length === 0;
    if (downloadButton) downloadButton.disabled = busy || !patchedRom;
    if (busy) return;
    if (patchedRom) {
      downloadButton?.classList.add("glow-green");
      return;
    }
    if (romBuffer.length > 0) {
      patchButton?.classList.add("glow-green");
      return;
    }
    const number = document.getElementById("zlInput")?.value.trim() ?? "";
    const prefix = number.slice(0, Number(number[0]) > 4 ? 3 : 4);
    if (!/^\d{9}$/.test(number) || !bauartDetailsMap[prefix]) return;
    if (!/WULFF/i.test(bauartDetailsMap[prefix].manufacturer)) return;
    const date = bauartDetailsMap[prefix].date;
    const year = date?.match(/\d{4}$/)?.[0];
    const recommended = selectedMode ?? (year ? Number(year) < 2002 ? "single" : "dual" : null);
    const hasFile = (id) => !!document.getElementById(id)?.files?.length;
    if (recommended !== "dual") {
      document.getElementById(hasFile("singleRom") ? "loadSingleButton" : "singleRom")?.classList.add("glow-green");
    }
    if (recommended !== "single") {
      if (hasFile("oddRom") && hasFile("evenRom")) {
        document.getElementById("loadDualButton")?.classList.add("glow-green");
      } else {
        ["oddRom", "evenRom"].filter((id) => !hasFile(id)).forEach((id) => document.getElementById(id)?.classList.add("glow-green"));
      }
    }
  }
  function invalidatePatched() {
    patchedRom = null;
    updateWorkflow();
  }
  var PATCH_DATA_CHECKSUM_PATTERN = new Uint8Array([176, 144, 103, 14]);
  var PATCH_DATA_CHECKSUM_VALUE = new Uint8Array([32, 16, 96, 14]);
  var PATCH_DATA_DATE_PATTERN = new Uint8Array([112, 2, 47, 0, 112, 16, 47, 0, 78, 185, 0, 0]);
  var PATCH_DATA_DATE_VALUE = new Uint8Array([112, 2, 47, 0, 112, 16, 47, 0, 78, 185, 0, 15, 255, 4]);
  var PATCH_DATA_ZULASSUNG_PATTERN = new Uint8Array([47, 10, 112, 1, 47, 0, 112, 16, 47, 0, 78, 185, 0, 0]);
  var PATCH_DATA_ZULASSUNG_VALUE = new Uint8Array([47, 10, 112, 1, 47, 0, 112, 16, 47, 0, 78, 185, 0, 15, 255, 12]);
  var PATCH_DATA_INITRAM1_PATTERN = new Uint8Array([79, 239, 0, 12, 54, 188, 0, 1]);
  var PATCH_DATA_INITRAM1_VALUE = new Uint8Array([79, 239, 0, 12, 54, 188, 0, 2]);
  var PATCH_DATA_INITRAM2_PATTERN = new Uint8Array([79, 239, 0, 12, 52, 188, 0, 1]);
  var PATCH_DATA_INITRAM2_VALUE = new Uint8Array([79, 239, 0, 12, 52, 188, 0, 2]);
  var PATCH_DATA_INITRAM3_PATTERN = new Uint8Array([12, 128, 0, 0, 120, 11, 103, 8, 12, 128, 0, 0, 120, 106, 102, 22]);
  var PATCH_DATA_INITRAM3_VALUE = new Uint8Array([12, 128, 0, 0, 120, 11, 103, 8, 12, 128, 0, 0, 120, 106, 78, 113]);
  var PATCH_DATA_DATUM_UHR_PATTERN = new TextEncoder().encode("DATUM - UHR    ");
  var PATCH_DATA_DATUM_TIJD_PATTERN = new TextEncoder().encode("DATUM/TIJD     ");
  var PATCH_DATA_FIXED = new Uint8Array([
    49,
    18,
    16,
    0,
    32,
    60,
    0,
    15,
    255,
    0,
    78,
    117,
    48,
    47,
    0,
    6,
    34,
    47,
    0,
    8,
    78,
    77,
    78,
    113,
    12,
    128,
    18,
    52,
    86,
    120,
    103,
    6,
    6,
    128,
    0,
    169,
    138,
    199,
    78,
    117
  ]);
  var PATCH_DATA_PIN_PATTERN = new Uint8Array([74, 128, 103, 0, 0, 150, 66, 67, 66, 66, 120, 4, 233, 74, 48, 60, 39, 16, 47, 0, 78, 185, 0, 0, 97, 252]);
  var PATCH_DATA_PIN_VALUE = new Uint8Array(PATCH_DATA_PIN_PATTERN);
  PATCH_DATA_PIN_VALUE.set([52, 60, 0, 0, 96, 34], 6);
  var PIN_LOOP_PREFIX = PATCH_DATA_PIN_PATTERN.subarray(6, 20);
  var PIN_LOOP_SUFFIX = new Uint8Array([
    88,
    143,
    2,
    128,
    0,
    0,
    255,
    255,
    128,
    197,
    72,
    64,
    132,
    64,
    82,
    67,
    184,
    67,
    98,
    222,
    47,
    2
  ]);
  var NAME_SEARCH_PATTERN = new Uint8Array([0, 255, 83, 80, 73, 69, 76, 69, 32, 0, 71, 69]);
  var NAME_SEARCH_PATTERN_ALT = new Uint8Array([0, 255, 83, 80, 73, 69, 76, 69, 32, 0, 83, 83, 80]);
  var NAME_SEARCH_PATTERN_NL = new Uint8Array([0, 255, 83, 80, 69, 76, 76, 69, 78, 0, 80, 69, 82]);
  var statusText = null;
  var romInfo = null;
  var progressBar = null;
  function setStatus(text, log = true) {
    if (log) console.log(`[STATUS] ${text}`);
    if (statusText) {
      statusText.textContent = text;
      statusText.style.color = text.startsWith("Suche") || text.startsWith("Muster gefunden") ? "inherit" : "#007bff";
    }
  }
  async function updateProgress(value, label, error = false) {
    if (progressBar) {
      const progressValue = Math.max(0, Math.min(100, value));
      const widthValue = `${progressValue}%`;
      progressBar.style.width = widthValue;
      progressBar.setAttribute("aria-valuenow", progressValue.toString());
      progressBar.setAttribute("aria-valuetext", widthValue);
      progressBar.textContent = `${progressValue}%`;
      setStatus(label, false);
      setProgressState(progressBar, error);
    }
    await delay(1);
  }
  function convertDate(dateStr) {
    if (!/^\d{8}$/.test(dateStr)) {
      throw new Error("Datum muss im Format JJJJMMTT angegeben werden");
    }
    const year = Number(dateStr.slice(0, 4));
    const month = Number(dateStr.slice(4, 6));
    const day = Number(dateStr.slice(6, 8));
    const date = /* @__PURE__ */ new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    if (year === 0 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new Error("Ung\xFCltiges Kalenderdatum");
    }
    return new Uint8Array([toBcd(day), toBcd(month), toBcd(year % 100), 0]);
  }
  function byteSwap() {
    romBuffer = swappedCopy(romBuffer);
    setStatus("Byte-Tausch abgeschlossen");
    updateRomInfo();
  }
  function updateRomInfo() {
    if (!romInfo) return;
    while (romInfo.firstChild) {
      romInfo.removeChild(romInfo.firstChild);
    }
    const addLine = (text) => {
      if (romInfo.firstChild) {
        romInfo.appendChild(document.createElement("br"));
      }
      romInfo.appendChild(document.createTextNode(text));
    };
    if (romBuffer.length === 0) {
      addLine("Keine ROM geladen");
      return;
    }
    if (!loadedDual) {
      addLine(`Datei: ${singlePath}`);
    }
  }
  async function loadSingleFile() {
    if (patchInProgress || loadingInProgress) return false;
    const fileInput = document.getElementById("singleRom");
    const file = fileInput.files?.[0];
    if (!file) {
      setStatus("Bitte eine 16-Bit-EPROM-Datei ausw\xE4hlen.");
      await updateProgress(0, "Fehler: Keine Datei ausgew\xE4hlt", true);
      return false;
    }
    showRomDonationNote(false);
    loadingInProgress = true;
    romBuffer = new Uint8Array();
    invalidatePatched();
    const restore = disableControls("main input, main button");
    try {
      const arrayBuffer = await file.arrayBuffer();
      romBuffer = new Uint8Array(arrayBuffer);
      updateRomSizeWarning("singleRom", romBuffer.length);
      const missingCrc = await checkRomCrcs([{ id: "singleRom", file, bytes: romBuffer }]);
      romSize = romBuffer.length;
      singlePath = file.name;
      loadedDual = false;
      setStatus(`16-Bit-ROM geladen: ${file.name} (${romSize} bytes)`);
      inputWasSwapped = romSize > 6 && romBuffer[6] >= 244;
      if (inputWasSwapped) {
        byteSwap();
      }
      updateRomInfo();
      await setRomNameFromRom();
      showRomDonationNote(missingCrc && !romShowsPriorModification(romBuffer));
      return true;
    } catch (e) {
      romBuffer = new Uint8Array();
      await updateProgress(0, `Datei kann nicht geladen werden: ${e instanceof Error ? e.message : e}`, true);
      return false;
    } finally {
      loadingInProgress = false;
      restore();
      updateWorkflow();
    }
  }
  async function loadDualFiles() {
    if (patchInProgress || loadingInProgress) return false;
    const oddInput = document.getElementById("oddRom");
    const evenInput = document.getElementById("evenRom");
    const oddFile = oddInput.files?.[0];
    const evenFile = evenInput.files?.[0];
    if (!oddFile || !evenFile) {
      setStatus("Bitte beide 8-Bit-EPROM-Dateien ausw\xE4hlen.");
      await updateProgress(0, "Fehler: Dateien fehlen", true);
      return false;
    }
    showRomDonationNote(false);
    loadingInProgress = true;
    romBuffer = new Uint8Array();
    invalidatePatched();
    const restore = disableControls("main input, main button");
    try {
      const [oddArrayBuffer, evenArrayBuffer] = await Promise.all([
        oddFile.arrayBuffer(),
        evenFile.arrayBuffer()
      ]);
      const odd = new Uint8Array(oddArrayBuffer);
      const even = new Uint8Array(evenArrayBuffer);
      updateRomSizeWarning("oddRom", odd.length);
      updateRomSizeWarning("evenRom", even.length);
      updateDualSizeMismatchWarning();
      const missingCrc = await checkRomCrcs([
        { id: "oddRom", file: oddFile, bytes: odd },
        { id: "evenRom", file: evenFile, bytes: even }
      ]);
      const combined = interleaveBytes(odd, even);
      romBuffer = combined;
      romSize = combined.length;
      loadedDual = true;
      oddPath = oddFile.name;
      evenPath = evenFile.name;
      setStatus(`Duale 8-Bit geladen -> kombiniert (${romSize} bytes)`);
      inputWasSwapped = romSize > 6 && romBuffer[6] >= 244;
      if (inputWasSwapped) {
        byteSwap();
      }
      updateRomInfo();
      await setRomNameFromRom();
      showRomDonationNote(missingCrc && !romShowsPriorModification(romBuffer));
      return true;
    } catch (e) {
      romBuffer = new Uint8Array();
      await updateProgress(0, `Dateien k\xF6nnen nicht geladen werden: ${e instanceof Error ? e.message : e}`, true);
      return false;
    } finally {
      loadingInProgress = false;
      restore();
      updateWorkflow();
    }
  }
  async function searchPattern(pattern, reverse = false, buffer2 = romBuffer) {
    if (buffer2.length === 0 || pattern.length === 0 || pattern.length >= 50) {
      return -1;
    }
    const plen = pattern.length;
    const start = reverse ? Math.floor((buffer2.length - plen) / 2) * 2 : 0;
    const step = reverse ? -2 : 2;
    let lastYield = performance.now();
    for (let i = start; i >= 0 && i <= buffer2.length - plen; i += step) {
      const distance = Math.abs(i - start);
      if (distance % 8192 === 0 && performance.now() - lastYield > 50) {
        setStatus(`Suche... ${Math.floor(distance / buffer2.length * 100)}%`, false);
        await delay(1);
        lastYield = performance.now();
      }
      let match = true;
      for (let j = 0; j < plen; j++) {
        if (buffer2[i + j] !== pattern[j]) {
          match = false;
          break;
        }
      }
      if (match) {
        setStatus(`Muster gefunden bei 0x${i.toString(16).toUpperCase()}`);
        return i;
      }
    }
    setStatus("Muster nicht gefunden");
    return -1;
  }
  async function applyPattern(source, result, pattern, bytes) {
    const offset = await searchPattern(pattern, false, source);
    const applied = offset >= 0 && offset + bytes.length <= result.length;
    if (applied) result.set(bytes, offset);
    return applied;
  }
  function bytesToPrintableText(bytes) {
    return Array.from(bytes).map((b) => b >= 32 && b <= 126 ? String.fromCharCode(b) : ".").join("");
  }
  function readLegacyRomName(buffer2) {
    const encoder = new TextEncoder();
    const marker = encoder.encode("100 ");
    for (let offset = buffer2.length - marker.length; offset >= 0; offset--) {
      if (!marker.every((byte, index) => buffer2[offset + index] === byte)) continue;
      const headerEnd = buffer2.indexOf(0, offset + marker.length);
      if (headerEnd < 0 || !bytesToPrintableText(buffer2.subarray(offset, headerEnd)).includes("SPIELE")) continue;
      const start = headerEnd + 1;
      const baseName = buffer2.subarray(start, start + 16);
      if (buffer2[start + 16] !== 0 || !baseName.every((byte) => byte >= 32 && byte <= 126)) continue;
      let fieldStart = start + 17;
      for (let field = 0; field < 4 && fieldStart < buffer2.length; field++) {
        const fieldEnd = buffer2.indexOf(0, fieldStart);
        if (fieldEnd < 0) break;
        while (fieldStart < fieldEnd && (buffer2[fieldStart] < 32 || buffer2[fieldStart] > 126)) fieldStart++;
        const text2 = bytesToPrintableText(buffer2.subarray(fieldStart, fieldEnd)).trim();
        if (text2 && /[A-Za-z]/.test(text2) && /\d/.test(text2)) return text2;
        fieldStart = fieldEnd + 1;
      }
      const text = bytesToPrintableText(baseName).trim();
      if (text) return text;
    }
    return null;
  }
  async function setRomNameFromRom() {
    const romNameInput = document.getElementById("romname");
    if (!romNameInput) {
      return;
    }
    if (romBuffer.length === 0) {
      romNameInput.value = "nicht gefunden";
      return;
    }
    const legacyName = readLegacyRomName(romBuffer);
    if (legacyName !== null) {
      romNameInput.value = legacyName;
      return;
    }
    const namePatterns = [
      { key: "NAME_SEARCH_PATTERN", pattern: NAME_SEARCH_PATTERN },
      { key: "NAME_SEARCH_PATTERN_ALT", pattern: NAME_SEARCH_PATTERN_ALT },
      { key: "NAME_SEARCH_PATTERN_NL", pattern: NAME_SEARCH_PATTERN_NL }
    ];
    let addr = -1;
    let foundPatternKey = "";
    for (const entry of namePatterns) {
      addr = await searchPattern(entry.pattern, true);
      if (addr !== -1) {
        foundPatternKey = entry.key;
        break;
      }
    }
    if (addr === -1) {
      romNameInput.value = "nicht gefunden";
      console.log("ROM name pattern not found during load");
      return;
    }
    const start = Math.max(0, addr - 16);
    const bytesBefore = romBuffer.slice(start, addr);
    const textBefore = bytesToPrintableText(bytesBefore);
    romNameInput.value = textBefore;
    console.log(`16 bytes before ${foundPatternKey} @ 0x${addr.toString(16).toUpperCase()}: ${bytesToHex(bytesBefore, " ")}`);
    console.log(`Text before ${foundPatternKey}: "${textBefore}"`);
  }
  var allPatches = {
    checksum: true,
    dateId: true,
    zulassung: true,
    initRam: true,
    datumUhr: true,
    fixed: true,
    pin: true
  };
  async function patchRom(source, dateStr, zlStr, selection = allPatches) {
    requireSupportedHost();
    const result = new Uint8Array(source);
    const errors = {};
    const results = {
      checksum: null,
      dateId: null,
      zulassung: null,
      initRam: null,
      datumUhr: null,
      fixed: null,
      pin: null
    };
    const fixedAddr = source.length >= 1048320 + PATCH_DATA_FIXED.length ? 1048320 : 524032;
    let originalChecksum;
    if (selection.checksum && (source.length === 524288 || source.length === 1048576)) {
      try {
        originalChecksum = calculateChecksum(source, findChecksumOffset(source), source.length);
      } catch (_) {
      }
    }
    if (selection.fixed) {
      results.fixed = source.length >= fixedAddr + PATCH_DATA_FIXED.length && source.subarray(fixedAddr, fixedAddr + PATCH_DATA_FIXED.length).every((byte) => byte === 255);
      if (!results.fixed) errors.fixed = `Kein freier fester Block bei 0x${fixedAddr.toString(16).toUpperCase()}`;
      try {
        const convertedDate = convertDate(dateStr);
        if (!/^\d{9}$/.test(zlStr)) throw new Error("Zulassungsnummer muss genau 9 Ziffern enthalten");
        if (results.fixed) {
          const fixed = new Uint8Array(PATCH_DATA_FIXED);
          fixed.set(convertedDate, 0);
          new DataView(fixed.buffer).setUint32(6, fixedAddr, false);
          new DataView(fixed.buffer).setUint32(26, Number(zlStr), false);
          result.set(fixed, fixedAddr);
        }
      } catch (error) {
        results.fixed = false;
        errors.fixed = error instanceof Error ? error.message : "Ung\xFCltige Eingaben f\xFCr den festen Block";
      }
    }
    const find = async (pattern) => {
      const addr = await searchPattern(pattern, false, source);
      return addr;
    };
    const datePatch = new Uint8Array(PATCH_DATA_DATE_VALUE);
    new DataView(datePatch.buffer).setUint32(10, fixedAddr + 4, false);
    const zulassungPatch = new Uint8Array(PATCH_DATA_ZULASSUNG_VALUE);
    new DataView(zulassungPatch.buffer).setUint32(12, fixedAddr + 12, false);
    if (selection.dateId) {
      if (results.fixed === true) {
        results.dateId = await applyPattern(source, result, PATCH_DATA_DATE_VALUE, datePatch) || await applyPattern(source, result, datePatch, datePatch) || await applyPattern(source, result, PATCH_DATA_DATE_PATTERN, datePatch);
      } else {
        results.dateId = false;
        errors.dateId = "Fester Block nicht angewendet: " + (errors.fixed ?? "nicht ausgew\xE4hlt");
      }
    }
    if (selection.zulassung) {
      if (results.fixed === true) {
        results.zulassung = await applyPattern(source, result, PATCH_DATA_ZULASSUNG_PATTERN, zulassungPatch);
      } else {
        results.zulassung = false;
        errors.zulassung = "Fester Block nicht angewendet: " + (errors.fixed ?? "nicht ausgew\xE4hlt");
      }
    }
    if (selection.initRam) {
      let offset = await find(PATCH_DATA_INITRAM1_PATTERN);
      let bytes = PATCH_DATA_INITRAM1_VALUE;
      if (offset === -1) {
        offset = await find(PATCH_DATA_INITRAM2_PATTERN);
        bytes = PATCH_DATA_INITRAM2_VALUE;
      }
      if (offset === -1) {
        offset = await find(PATCH_DATA_INITRAM3_PATTERN);
        bytes = PATCH_DATA_INITRAM3_VALUE;
      }
      results.initRam = offset >= 0 && offset + bytes.length <= result.length;
      if (results.initRam) result.set(bytes, offset);
    }
    if (selection.datumUhr) {
      let textAddr = await find(PATCH_DATA_DATUM_UHR_PATTERN);
      if (textAddr === -1) {
        textAddr = await find(PATCH_DATA_DATUM_TIJD_PATTERN);
      }
      let referenceAddr = -1;
      if (textAddr !== -1) {
        const addrBytes = new Uint8Array(4);
        new DataView(addrBytes.buffer).setUint32(0, textAddr, false);
        referenceAddr = await find(addrBytes);
      }
      results.datumUhr = textAddr >= 0 && textAddr + PATCH_DATA_DATUM_UHR_PATTERN.length < result.length && referenceAddr >= 0 && referenceAddr + 16 <= result.length;
      if (results.datumUhr) {
        result[textAddr + PATCH_DATA_DATUM_UHR_PATTERN.length] = 32;
        result.set([0, 0], referenceAddr + 14);
      }
    }
    if (selection.pin) {
      const view = new DataView(source.buffer, source.byteOffset, source.byteLength);
      let offset = -1;
      let start = 6;
      while (start < source.length) {
        const match = await searchPattern(PIN_LOOP_PREFIX, false, source.subarray(start));
        if (match < 0) break;
        const candidate = start + match - 6;
        start = candidate + 8;
        if (candidate + 26 + PIN_LOOP_SUFFIX.length > source.length) continue;
        const skip = view.getInt16(candidate + 4, false);
        const randomTarget = view.getUint32(candidate + 22, false);
        if (view.getUint32(candidate, false) === 1249928960 && skip >= 44 && (skip & 1) === 0 && candidate + 4 + skip + 2 <= source.length && source[candidate + 20] === 78 && source[candidate + 21] === 185 && randomTarget < source.length && (randomTarget & 1) === 0 && PIN_LOOP_SUFFIX.every((byte, index) => source[candidate + 26 + index] === byte)) {
          offset = candidate;
          break;
        }
      }
      results.pin = offset >= 0;
      if (results.pin) result.set([52, 60, 0, 0, 96, 34], offset + 6);
      else errors.pin = "Unterst\xFCtzte PIN-Erzeugungsschleife nicht gefunden";
    }
    if (selection.checksum) {
      if (originalChecksum === void 0) {
        results.checksum = await applyPattern(source, result, PATCH_DATA_CHECKSUM_PATTERN, PATCH_DATA_CHECKSUM_VALUE);
        console.log(results.checksum ? "[Pr\xFCfsumme] Pr\xFCfroutine per Instruktionspatch umgangen" : "[Pr\xFCfsumme] Instruktionspatch fehlgeschlagen: Patch-Muster nicht gefunden");
      } else if (preserveChecksum(result, originalChecksum)) {
        results.checksum = true;
        console.log("[Pr\xFCfsumme] Urspr\xFCngliche Pr\xFCfsumme durch Ausgleich beibehalten");
      } else {
        const checksumOffset = findChecksumOffset(result);
        const checksum = calculateChecksum(result, checksumOffset, result.length);
        new DataView(result.buffer, result.byteOffset, result.byteLength).setUint32(checksumOffset, checksum, false);
        results.checksum = true;
        console.log("[Pr\xFCfsumme] Pr\xFCfsumme neu berechnet und gespeichert");
      }
    }
    return { rom: result, results, errors };
  }
  async function patchEPROM() {
    if (patchInProgress || loadingInProgress) return false;
    patchInProgress = true;
    invalidatePatched();
    const restore = disableControls("main input, main button");
    try {
      if (romBuffer.length === 0) throw new Error("Keine ROM geladen");
      const dateInput = document.getElementById("dateInput");
      const zlInput = document.getElementById("zlInput");
      setStatus("Patch-Prozess starten...");
      await updateProgress(10, "Starte Patch-Prozess...");
      const controls = {
        checksum: document.getElementById("patchChecksum"),
        dateId: document.getElementById("patchDateId"),
        zulassung: document.getElementById("patchZulassung"),
        initRam: document.getElementById("patchInitRam"),
        datumUhr: document.getElementById("patchDatumUhr"),
        fixed: document.getElementById("patchFixed"),
        pin: document.getElementById("patchPin")
      };
      const selection = Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.checked]));
      Object.values(controls).forEach((control) => control.classList.remove("is-valid", "is-invalid"));
      const patched = await patchRom(romBuffer, dateInput.value.replace(/-/g, ""), zlInput.value.trim(), selection);
      let successes = 0;
      let failures = 0;
      for (const key of Object.keys(controls)) {
        const applied = patched.results[key];
        if (applied === true) successes++;
        if (applied === false) failures++;
        if (applied !== null) {
          controls[key].classList.add(applied ? "is-valid" : "is-invalid");
          controls[key].title = applied ? "Patch angewendet" : patched.errors[key] ?? "Patch-Muster nicht gefunden";
        } else {
          controls[key].title = "Nicht ausgew\xE4hlt";
        }
      }
      const details = Object.values(patched.errors).join("; ");
      if (successes === 0) throw new Error(details || "Keiner der ausgew\xE4hlten Patches konnte angewendet werden");
      patchedRom = patched.rom;
      const summary = `${successes} Patches angewendet, ${failures} nicht angewendet. Bereit zum Herunterladen.` + (details ? ` ${details}` : "");
      setStatus(summary);
      await updateProgress(100, summary, failures > 0);
      return true;
    } catch (e) {
      const message = `Fehler beim Patchen: ${e instanceof Error ? e.message : e}`;
      setStatus(message);
      await updateProgress(0, message, true);
      return false;
    } finally {
      patchInProgress = false;
      restore();
      updateWorkflow();
    }
  }
  async function downloadPatched() {
    if (patchedRom && !patchInProgress && !loadingInProgress) await exportPatched(patchedRom);
  }
  async function exportPatched(patched) {
    if (patched.length === 0) return;
    if (loadedDual) {
      const lanes = deinterleaveBytes(patched);
      const [odd, even] = inputWasSwapped ? lanes.reverse() : lanes;
      const oddName = oddPath.replace(/\.[^.]+$/, "") + "_odd_patched.ic15";
      const evenName = evenPath.replace(/\.[^.]+$/, "") + "_even_patched.ic10";
      downloadBlob(new Blob([odd], { type: "application/octet-stream" }), oddName);
      downloadBlob(new Blob([even], { type: "application/octet-stream" }), evenName);
      setStatus(`Gepatchte Dateien heruntergeladen: ${oddName}, ${evenName}`);
      await updateProgress(100, "Dateien heruntergeladen");
    } else {
      const output = inputWasSwapped ? swappedCopy(patched) : new Uint8Array(patched);
      const name = singlePath.replace(/\.[^.]+$/, "") + "_patched.bin";
      downloadBlob(new Blob([output.buffer], { type: "application/octet-stream" }), name);
      setStatus(`Gepatchte Datei heruntergeladen: ${name}`);
      await updateProgress(100, "Datei heruntergeladen");
    }
  }
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", async () => {
      statusText = document.getElementById("statusText");
      romInfo = document.getElementById("romInfo");
      progressBar = document.getElementById("progressBar");
      const zlInput = document.getElementById("zlInput");
      const romNameInput = document.getElementById("romname");
      const atuZlInput = document.getElementById("atuZlInput");
      const updatePlate = (source) => {
        const value = source?.value.trim() ?? "";
        updateIdentificationPlate(value, "zlInput", { expectedManufacturer: /WULFF/i });
        invalidatePatched();
      };
      zlInput?.addEventListener("input", () => updatePlate(zlInput));
      atuZlInput?.addEventListener("input", () => updatePlate(atuZlInput));
      updatePlate(zlInput);
      ["singleRom", "oddRom", "evenRom"].forEach((id) => {
        const input = document.getElementById(id);
        input?.addEventListener("change", async () => {
          showRomDonationNote(false);
          selectedMode = input.files?.length ? id === "singleRom" ? "single" : "dual" : null;
          romBuffer = new Uint8Array();
          if (romNameInput) romNameInput.value = "";
          updateRomInfo();
          invalidatePatched();
          const output = document.getElementById(`${id}Crc`);
          const file = input.files?.[0];
          updateRomSizeWarning(id, file?.size);
          if (id === "oddRom" || id === "evenRom") updateDualSizeMismatchWarning();
          if (output) {
            output.textContent = "";
            output.removeAttribute("aria-label");
          }
          if (!file) return;
          try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            if (input.files?.[0] !== file) return;
            updateRomSizeWarning(id, bytes.length);
            if (id === "oddRom" || id === "evenRom") updateDualSizeMismatchWarning();
            await checkRomCrcs([{ id, file, bytes }]);
          } catch (error) {
            if (output && input.files?.[0] === file) {
              output.textContent = "?";
              output.setAttribute("aria-label", "CRC32 kann nicht berechnet werden");
            }
          }
        });
      });
      document.getElementById("dateInput")?.addEventListener("input", invalidatePatched);
      document.getElementById("patchOptions")?.addEventListener("change", invalidatePatched);
      if (romNameInput) {
        romNameInput.value = "";
      }
      await loadBauartMap();
      updateIdentificationPlate(zlInput?.value ?? "", "zlInput", { expectedManufacturer: /WULFF/i });
      updateWorkflow();
    });
  }
  if (typeof window !== "undefined") {
    window.loadSingleFile = loadSingleFile;
    window.loadDualFiles = loadDualFiles;
    window.patchEPROM = patchEPROM;
    window.downloadPatched = downloadPatched;
  }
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

papaparse/papaparse.min.js:
  (* @license
  Papa Parse
  v5.7.2
  https://github.com/mholt/PapaParse
  License: MIT
  *)
*/
