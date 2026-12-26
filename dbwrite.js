"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require2() {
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

  // (disabled):crypto
  var require_crypto = __commonJS({
    "(disabled):crypto"() {
      init_browser_buffer();
    }
  });

  // node_modules/crypto-js/core.js
  var require_core = __commonJS({
    "node_modules/crypto-js/core.js"(exports, module) {
      init_browser_buffer();
      (function(root, factory) {
        if (typeof exports === "object") {
          module.exports = exports = factory();
        } else if (typeof define === "function" && define.amd) {
          define([], factory);
        } else {
          root.CryptoJS = factory();
        }
      })(exports, function() {
        var CryptoJS2 = CryptoJS2 || (function(Math2, undefined2) {
          var crypto;
          if (typeof window !== "undefined" && window.crypto) {
            crypto = window.crypto;
          }
          if (typeof self !== "undefined" && self.crypto) {
            crypto = self.crypto;
          }
          if (typeof globalThis !== "undefined" && globalThis.crypto) {
            crypto = globalThis.crypto;
          }
          if (!crypto && typeof window !== "undefined" && window.msCrypto) {
            crypto = window.msCrypto;
          }
          if (!crypto && typeof global !== "undefined" && global.crypto) {
            crypto = global.crypto;
          }
          if (!crypto && typeof __require === "function") {
            try {
              crypto = require_crypto();
            } catch (err) {
            }
          }
          var cryptoSecureRandomInt = function() {
            if (crypto) {
              if (typeof crypto.getRandomValues === "function") {
                try {
                  return crypto.getRandomValues(new Uint32Array(1))[0];
                } catch (err) {
                }
              }
              if (typeof crypto.randomBytes === "function") {
                try {
                  return crypto.randomBytes(4).readInt32LE();
                } catch (err) {
                }
              }
            }
            throw new Error("Native crypto module could not be used to get secure random number.");
          };
          var create = Object.create || /* @__PURE__ */ (function() {
            function F() {
            }
            return function(obj) {
              var subtype;
              F.prototype = obj;
              subtype = new F();
              F.prototype = null;
              return subtype;
            };
          })();
          var C = {};
          var C_lib = C.lib = {};
          var Base = C_lib.Base = /* @__PURE__ */ (function() {
            return {
              /**
               * Creates a new object that inherits from this object.
               *
               * @param {Object} overrides Properties to copy into the new object.
               *
               * @return {Object} The new object.
               *
               * @static
               *
               * @example
               *
               *     var MyType = CryptoJS.lib.Base.extend({
               *         field: 'value',
               *
               *         method: function () {
               *         }
               *     });
               */
              extend: function(overrides) {
                var subtype = create(this);
                if (overrides) {
                  subtype.mixIn(overrides);
                }
                if (!subtype.hasOwnProperty("init") || this.init === subtype.init) {
                  subtype.init = function() {
                    subtype.$super.init.apply(this, arguments);
                  };
                }
                subtype.init.prototype = subtype;
                subtype.$super = this;
                return subtype;
              },
              /**
               * Extends this object and runs the init method.
               * Arguments to create() will be passed to init().
               *
               * @return {Object} The new object.
               *
               * @static
               *
               * @example
               *
               *     var instance = MyType.create();
               */
              create: function() {
                var instance = this.extend();
                instance.init.apply(instance, arguments);
                return instance;
              },
              /**
               * Initializes a newly created object.
               * Override this method to add some logic when your objects are created.
               *
               * @example
               *
               *     var MyType = CryptoJS.lib.Base.extend({
               *         init: function () {
               *             // ...
               *         }
               *     });
               */
              init: function() {
              },
              /**
               * Copies properties into this object.
               *
               * @param {Object} properties The properties to mix in.
               *
               * @example
               *
               *     MyType.mixIn({
               *         field: 'value'
               *     });
               */
              mixIn: function(properties) {
                for (var propertyName in properties) {
                  if (properties.hasOwnProperty(propertyName)) {
                    this[propertyName] = properties[propertyName];
                  }
                }
                if (properties.hasOwnProperty("toString")) {
                  this.toString = properties.toString;
                }
              },
              /**
               * Creates a copy of this object.
               *
               * @return {Object} The clone.
               *
               * @example
               *
               *     var clone = instance.clone();
               */
              clone: function() {
                return this.init.prototype.extend(this);
              }
            };
          })();
          var WordArray = C_lib.WordArray = Base.extend({
            /**
             * Initializes a newly created word array.
             *
             * @param {Array} words (Optional) An array of 32-bit words.
             * @param {number} sigBytes (Optional) The number of significant bytes in the words.
             *
             * @example
             *
             *     var wordArray = CryptoJS.lib.WordArray.create();
             *     var wordArray = CryptoJS.lib.WordArray.create([0x00010203, 0x04050607]);
             *     var wordArray = CryptoJS.lib.WordArray.create([0x00010203, 0x04050607], 6);
             */
            init: function(words, sigBytes) {
              words = this.words = words || [];
              if (sigBytes != undefined2) {
                this.sigBytes = sigBytes;
              } else {
                this.sigBytes = words.length * 4;
              }
            },
            /**
             * Converts this word array to a string.
             *
             * @param {Encoder} encoder (Optional) The encoding strategy to use. Default: CryptoJS.enc.Hex
             *
             * @return {string} The stringified word array.
             *
             * @example
             *
             *     var string = wordArray + '';
             *     var string = wordArray.toString();
             *     var string = wordArray.toString(CryptoJS.enc.Utf8);
             */
            toString: function(encoder) {
              return (encoder || Hex).stringify(this);
            },
            /**
             * Concatenates a word array to this word array.
             *
             * @param {WordArray} wordArray The word array to append.
             *
             * @return {WordArray} This word array.
             *
             * @example
             *
             *     wordArray1.concat(wordArray2);
             */
            concat: function(wordArray) {
              var thisWords = this.words;
              var thatWords = wordArray.words;
              var thisSigBytes = this.sigBytes;
              var thatSigBytes = wordArray.sigBytes;
              this.clamp();
              if (thisSigBytes % 4) {
                for (var i = 0; i < thatSigBytes; i++) {
                  var thatByte = thatWords[i >>> 2] >>> 24 - i % 4 * 8 & 255;
                  thisWords[thisSigBytes + i >>> 2] |= thatByte << 24 - (thisSigBytes + i) % 4 * 8;
                }
              } else {
                for (var j = 0; j < thatSigBytes; j += 4) {
                  thisWords[thisSigBytes + j >>> 2] = thatWords[j >>> 2];
                }
              }
              this.sigBytes += thatSigBytes;
              return this;
            },
            /**
             * Removes insignificant bits.
             *
             * @example
             *
             *     wordArray.clamp();
             */
            clamp: function() {
              var words = this.words;
              var sigBytes = this.sigBytes;
              words[sigBytes >>> 2] &= 4294967295 << 32 - sigBytes % 4 * 8;
              words.length = Math2.ceil(sigBytes / 4);
            },
            /**
             * Creates a copy of this word array.
             *
             * @return {WordArray} The clone.
             *
             * @example
             *
             *     var clone = wordArray.clone();
             */
            clone: function() {
              var clone = Base.clone.call(this);
              clone.words = this.words.slice(0);
              return clone;
            },
            /**
             * Creates a word array filled with random bytes.
             *
             * @param {number} nBytes The number of random bytes to generate.
             *
             * @return {WordArray} The random word array.
             *
             * @static
             *
             * @example
             *
             *     var wordArray = CryptoJS.lib.WordArray.random(16);
             */
            random: function(nBytes) {
              var words = [];
              for (var i = 0; i < nBytes; i += 4) {
                words.push(cryptoSecureRandomInt());
              }
              return new WordArray.init(words, nBytes);
            }
          });
          var C_enc = C.enc = {};
          var Hex = C_enc.Hex = {
            /**
             * Converts a word array to a hex string.
             *
             * @param {WordArray} wordArray The word array.
             *
             * @return {string} The hex string.
             *
             * @static
             *
             * @example
             *
             *     var hexString = CryptoJS.enc.Hex.stringify(wordArray);
             */
            stringify: function(wordArray) {
              var words = wordArray.words;
              var sigBytes = wordArray.sigBytes;
              var hexChars = [];
              for (var i = 0; i < sigBytes; i++) {
                var bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
                hexChars.push((bite >>> 4).toString(16));
                hexChars.push((bite & 15).toString(16));
              }
              return hexChars.join("");
            },
            /**
             * Converts a hex string to a word array.
             *
             * @param {string} hexStr The hex string.
             *
             * @return {WordArray} The word array.
             *
             * @static
             *
             * @example
             *
             *     var wordArray = CryptoJS.enc.Hex.parse(hexString);
             */
            parse: function(hexStr) {
              var hexStrLength = hexStr.length;
              var words = [];
              for (var i = 0; i < hexStrLength; i += 2) {
                words[i >>> 3] |= parseInt(hexStr.substr(i, 2), 16) << 24 - i % 8 * 4;
              }
              return new WordArray.init(words, hexStrLength / 2);
            }
          };
          var Latin1 = C_enc.Latin1 = {
            /**
             * Converts a word array to a Latin1 string.
             *
             * @param {WordArray} wordArray The word array.
             *
             * @return {string} The Latin1 string.
             *
             * @static
             *
             * @example
             *
             *     var latin1String = CryptoJS.enc.Latin1.stringify(wordArray);
             */
            stringify: function(wordArray) {
              var words = wordArray.words;
              var sigBytes = wordArray.sigBytes;
              var latin1Chars = [];
              for (var i = 0; i < sigBytes; i++) {
                var bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
                latin1Chars.push(String.fromCharCode(bite));
              }
              return latin1Chars.join("");
            },
            /**
             * Converts a Latin1 string to a word array.
             *
             * @param {string} latin1Str The Latin1 string.
             *
             * @return {WordArray} The word array.
             *
             * @static
             *
             * @example
             *
             *     var wordArray = CryptoJS.enc.Latin1.parse(latin1String);
             */
            parse: function(latin1Str) {
              var latin1StrLength = latin1Str.length;
              var words = [];
              for (var i = 0; i < latin1StrLength; i++) {
                words[i >>> 2] |= (latin1Str.charCodeAt(i) & 255) << 24 - i % 4 * 8;
              }
              return new WordArray.init(words, latin1StrLength);
            }
          };
          var Utf8 = C_enc.Utf8 = {
            /**
             * Converts a word array to a UTF-8 string.
             *
             * @param {WordArray} wordArray The word array.
             *
             * @return {string} The UTF-8 string.
             *
             * @static
             *
             * @example
             *
             *     var utf8String = CryptoJS.enc.Utf8.stringify(wordArray);
             */
            stringify: function(wordArray) {
              try {
                return decodeURIComponent(escape(Latin1.stringify(wordArray)));
              } catch (e) {
                throw new Error("Malformed UTF-8 data");
              }
            },
            /**
             * Converts a UTF-8 string to a word array.
             *
             * @param {string} utf8Str The UTF-8 string.
             *
             * @return {WordArray} The word array.
             *
             * @static
             *
             * @example
             *
             *     var wordArray = CryptoJS.enc.Utf8.parse(utf8String);
             */
            parse: function(utf8Str) {
              return Latin1.parse(unescape(encodeURIComponent(utf8Str)));
            }
          };
          var BufferedBlockAlgorithm = C_lib.BufferedBlockAlgorithm = Base.extend({
            /**
             * Resets this block algorithm's data buffer to its initial state.
             *
             * @example
             *
             *     bufferedBlockAlgorithm.reset();
             */
            reset: function() {
              this._data = new WordArray.init();
              this._nDataBytes = 0;
            },
            /**
             * Adds new data to this block algorithm's buffer.
             *
             * @param {WordArray|string} data The data to append. Strings are converted to a WordArray using UTF-8.
             *
             * @example
             *
             *     bufferedBlockAlgorithm._append('data');
             *     bufferedBlockAlgorithm._append(wordArray);
             */
            _append: function(data) {
              if (typeof data == "string") {
                data = Utf8.parse(data);
              }
              this._data.concat(data);
              this._nDataBytes += data.sigBytes;
            },
            /**
             * Processes available data blocks.
             *
             * This method invokes _doProcessBlock(offset), which must be implemented by a concrete subtype.
             *
             * @param {boolean} doFlush Whether all blocks and partial blocks should be processed.
             *
             * @return {WordArray} The processed data.
             *
             * @example
             *
             *     var processedData = bufferedBlockAlgorithm._process();
             *     var processedData = bufferedBlockAlgorithm._process(!!'flush');
             */
            _process: function(doFlush) {
              var processedWords;
              var data = this._data;
              var dataWords = data.words;
              var dataSigBytes = data.sigBytes;
              var blockSize = this.blockSize;
              var blockSizeBytes = blockSize * 4;
              var nBlocksReady = dataSigBytes / blockSizeBytes;
              if (doFlush) {
                nBlocksReady = Math2.ceil(nBlocksReady);
              } else {
                nBlocksReady = Math2.max((nBlocksReady | 0) - this._minBufferSize, 0);
              }
              var nWordsReady = nBlocksReady * blockSize;
              var nBytesReady = Math2.min(nWordsReady * 4, dataSigBytes);
              if (nWordsReady) {
                for (var offset = 0; offset < nWordsReady; offset += blockSize) {
                  this._doProcessBlock(dataWords, offset);
                }
                processedWords = dataWords.splice(0, nWordsReady);
                data.sigBytes -= nBytesReady;
              }
              return new WordArray.init(processedWords, nBytesReady);
            },
            /**
             * Creates a copy of this object.
             *
             * @return {Object} The clone.
             *
             * @example
             *
             *     var clone = bufferedBlockAlgorithm.clone();
             */
            clone: function() {
              var clone = Base.clone.call(this);
              clone._data = this._data.clone();
              return clone;
            },
            _minBufferSize: 0
          });
          var Hasher = C_lib.Hasher = BufferedBlockAlgorithm.extend({
            /**
             * Configuration options.
             */
            cfg: Base.extend(),
            /**
             * Initializes a newly created hasher.
             *
             * @param {Object} cfg (Optional) The configuration options to use for this hash computation.
             *
             * @example
             *
             *     var hasher = CryptoJS.algo.SHA256.create();
             */
            init: function(cfg) {
              this.cfg = this.cfg.extend(cfg);
              this.reset();
            },
            /**
             * Resets this hasher to its initial state.
             *
             * @example
             *
             *     hasher.reset();
             */
            reset: function() {
              BufferedBlockAlgorithm.reset.call(this);
              this._doReset();
            },
            /**
             * Updates this hasher with a message.
             *
             * @param {WordArray|string} messageUpdate The message to append.
             *
             * @return {Hasher} This hasher.
             *
             * @example
             *
             *     hasher.update('message');
             *     hasher.update(wordArray);
             */
            update: function(messageUpdate) {
              this._append(messageUpdate);
              this._process();
              return this;
            },
            /**
             * Finalizes the hash computation.
             * Note that the finalize operation is effectively a destructive, read-once operation.
             *
             * @param {WordArray|string} messageUpdate (Optional) A final message update.
             *
             * @return {WordArray} The hash.
             *
             * @example
             *
             *     var hash = hasher.finalize();
             *     var hash = hasher.finalize('message');
             *     var hash = hasher.finalize(wordArray);
             */
            finalize: function(messageUpdate) {
              if (messageUpdate) {
                this._append(messageUpdate);
              }
              var hash = this._doFinalize();
              return hash;
            },
            blockSize: 512 / 32,
            /**
             * Creates a shortcut function to a hasher's object interface.
             *
             * @param {Hasher} hasher The hasher to create a helper for.
             *
             * @return {Function} The shortcut function.
             *
             * @static
             *
             * @example
             *
             *     var SHA256 = CryptoJS.lib.Hasher._createHelper(CryptoJS.algo.SHA256);
             */
            _createHelper: function(hasher) {
              return function(message, cfg) {
                return new hasher.init(cfg).finalize(message);
              };
            },
            /**
             * Creates a shortcut function to the HMAC's object interface.
             *
             * @param {Hasher} hasher The hasher to use in this HMAC helper.
             *
             * @return {Function} The shortcut function.
             *
             * @static
             *
             * @example
             *
             *     var HmacSHA256 = CryptoJS.lib.Hasher._createHmacHelper(CryptoJS.algo.SHA256);
             */
            _createHmacHelper: function(hasher) {
              return function(message, key) {
                return new C_algo.HMAC.init(hasher, key).finalize(message);
              };
            }
          });
          var C_algo = C.algo = {};
          return C;
        })(Math);
        return CryptoJS2;
      });
    }
  });

  // node_modules/crypto-js/md5.js
  var require_md5 = __commonJS({
    "node_modules/crypto-js/md5.js"(exports, module) {
      init_browser_buffer();
      (function(root, factory) {
        if (typeof exports === "object") {
          module.exports = exports = factory(require_core());
        } else if (typeof define === "function" && define.amd) {
          define(["./core"], factory);
        } else {
          factory(root.CryptoJS);
        }
      })(exports, function(CryptoJS2) {
        (function(Math2) {
          var C = CryptoJS2;
          var C_lib = C.lib;
          var WordArray = C_lib.WordArray;
          var Hasher = C_lib.Hasher;
          var C_algo = C.algo;
          var T = [];
          (function() {
            for (var i = 0; i < 64; i++) {
              T[i] = Math2.abs(Math2.sin(i + 1)) * 4294967296 | 0;
            }
          })();
          var MD52 = C_algo.MD5 = Hasher.extend({
            _doReset: function() {
              this._hash = new WordArray.init([
                1732584193,
                4023233417,
                2562383102,
                271733878
              ]);
            },
            _doProcessBlock: function(M, offset) {
              for (var i = 0; i < 16; i++) {
                var offset_i = offset + i;
                var M_offset_i = M[offset_i];
                M[offset_i] = (M_offset_i << 8 | M_offset_i >>> 24) & 16711935 | (M_offset_i << 24 | M_offset_i >>> 8) & 4278255360;
              }
              var H = this._hash.words;
              var M_offset_0 = M[offset + 0];
              var M_offset_1 = M[offset + 1];
              var M_offset_2 = M[offset + 2];
              var M_offset_3 = M[offset + 3];
              var M_offset_4 = M[offset + 4];
              var M_offset_5 = M[offset + 5];
              var M_offset_6 = M[offset + 6];
              var M_offset_7 = M[offset + 7];
              var M_offset_8 = M[offset + 8];
              var M_offset_9 = M[offset + 9];
              var M_offset_10 = M[offset + 10];
              var M_offset_11 = M[offset + 11];
              var M_offset_12 = M[offset + 12];
              var M_offset_13 = M[offset + 13];
              var M_offset_14 = M[offset + 14];
              var M_offset_15 = M[offset + 15];
              var a = H[0];
              var b = H[1];
              var c = H[2];
              var d = H[3];
              a = FF(a, b, c, d, M_offset_0, 7, T[0]);
              d = FF(d, a, b, c, M_offset_1, 12, T[1]);
              c = FF(c, d, a, b, M_offset_2, 17, T[2]);
              b = FF(b, c, d, a, M_offset_3, 22, T[3]);
              a = FF(a, b, c, d, M_offset_4, 7, T[4]);
              d = FF(d, a, b, c, M_offset_5, 12, T[5]);
              c = FF(c, d, a, b, M_offset_6, 17, T[6]);
              b = FF(b, c, d, a, M_offset_7, 22, T[7]);
              a = FF(a, b, c, d, M_offset_8, 7, T[8]);
              d = FF(d, a, b, c, M_offset_9, 12, T[9]);
              c = FF(c, d, a, b, M_offset_10, 17, T[10]);
              b = FF(b, c, d, a, M_offset_11, 22, T[11]);
              a = FF(a, b, c, d, M_offset_12, 7, T[12]);
              d = FF(d, a, b, c, M_offset_13, 12, T[13]);
              c = FF(c, d, a, b, M_offset_14, 17, T[14]);
              b = FF(b, c, d, a, M_offset_15, 22, T[15]);
              a = GG(a, b, c, d, M_offset_1, 5, T[16]);
              d = GG(d, a, b, c, M_offset_6, 9, T[17]);
              c = GG(c, d, a, b, M_offset_11, 14, T[18]);
              b = GG(b, c, d, a, M_offset_0, 20, T[19]);
              a = GG(a, b, c, d, M_offset_5, 5, T[20]);
              d = GG(d, a, b, c, M_offset_10, 9, T[21]);
              c = GG(c, d, a, b, M_offset_15, 14, T[22]);
              b = GG(b, c, d, a, M_offset_4, 20, T[23]);
              a = GG(a, b, c, d, M_offset_9, 5, T[24]);
              d = GG(d, a, b, c, M_offset_14, 9, T[25]);
              c = GG(c, d, a, b, M_offset_3, 14, T[26]);
              b = GG(b, c, d, a, M_offset_8, 20, T[27]);
              a = GG(a, b, c, d, M_offset_13, 5, T[28]);
              d = GG(d, a, b, c, M_offset_2, 9, T[29]);
              c = GG(c, d, a, b, M_offset_7, 14, T[30]);
              b = GG(b, c, d, a, M_offset_12, 20, T[31]);
              a = HH(a, b, c, d, M_offset_5, 4, T[32]);
              d = HH(d, a, b, c, M_offset_8, 11, T[33]);
              c = HH(c, d, a, b, M_offset_11, 16, T[34]);
              b = HH(b, c, d, a, M_offset_14, 23, T[35]);
              a = HH(a, b, c, d, M_offset_1, 4, T[36]);
              d = HH(d, a, b, c, M_offset_4, 11, T[37]);
              c = HH(c, d, a, b, M_offset_7, 16, T[38]);
              b = HH(b, c, d, a, M_offset_10, 23, T[39]);
              a = HH(a, b, c, d, M_offset_13, 4, T[40]);
              d = HH(d, a, b, c, M_offset_0, 11, T[41]);
              c = HH(c, d, a, b, M_offset_3, 16, T[42]);
              b = HH(b, c, d, a, M_offset_6, 23, T[43]);
              a = HH(a, b, c, d, M_offset_9, 4, T[44]);
              d = HH(d, a, b, c, M_offset_12, 11, T[45]);
              c = HH(c, d, a, b, M_offset_15, 16, T[46]);
              b = HH(b, c, d, a, M_offset_2, 23, T[47]);
              a = II(a, b, c, d, M_offset_0, 6, T[48]);
              d = II(d, a, b, c, M_offset_7, 10, T[49]);
              c = II(c, d, a, b, M_offset_14, 15, T[50]);
              b = II(b, c, d, a, M_offset_5, 21, T[51]);
              a = II(a, b, c, d, M_offset_12, 6, T[52]);
              d = II(d, a, b, c, M_offset_3, 10, T[53]);
              c = II(c, d, a, b, M_offset_10, 15, T[54]);
              b = II(b, c, d, a, M_offset_1, 21, T[55]);
              a = II(a, b, c, d, M_offset_8, 6, T[56]);
              d = II(d, a, b, c, M_offset_15, 10, T[57]);
              c = II(c, d, a, b, M_offset_6, 15, T[58]);
              b = II(b, c, d, a, M_offset_13, 21, T[59]);
              a = II(a, b, c, d, M_offset_4, 6, T[60]);
              d = II(d, a, b, c, M_offset_11, 10, T[61]);
              c = II(c, d, a, b, M_offset_2, 15, T[62]);
              b = II(b, c, d, a, M_offset_9, 21, T[63]);
              H[0] = H[0] + a | 0;
              H[1] = H[1] + b | 0;
              H[2] = H[2] + c | 0;
              H[3] = H[3] + d | 0;
            },
            _doFinalize: function() {
              var data = this._data;
              var dataWords = data.words;
              var nBitsTotal = this._nDataBytes * 8;
              var nBitsLeft = data.sigBytes * 8;
              dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
              var nBitsTotalH = Math2.floor(nBitsTotal / 4294967296);
              var nBitsTotalL = nBitsTotal;
              dataWords[(nBitsLeft + 64 >>> 9 << 4) + 15] = (nBitsTotalH << 8 | nBitsTotalH >>> 24) & 16711935 | (nBitsTotalH << 24 | nBitsTotalH >>> 8) & 4278255360;
              dataWords[(nBitsLeft + 64 >>> 9 << 4) + 14] = (nBitsTotalL << 8 | nBitsTotalL >>> 24) & 16711935 | (nBitsTotalL << 24 | nBitsTotalL >>> 8) & 4278255360;
              data.sigBytes = (dataWords.length + 1) * 4;
              this._process();
              var hash = this._hash;
              var H = hash.words;
              for (var i = 0; i < 4; i++) {
                var H_i = H[i];
                H[i] = (H_i << 8 | H_i >>> 24) & 16711935 | (H_i << 24 | H_i >>> 8) & 4278255360;
              }
              return hash;
            },
            clone: function() {
              var clone = Hasher.clone.call(this);
              clone._hash = this._hash.clone();
              return clone;
            }
          });
          function FF(a, b, c, d, x, s, t) {
            var n = a + (b & c | ~b & d) + x + t;
            return (n << s | n >>> 32 - s) + b;
          }
          function GG(a, b, c, d, x, s, t) {
            var n = a + (b & d | c & ~d) + x + t;
            return (n << s | n >>> 32 - s) + b;
          }
          function HH(a, b, c, d, x, s, t) {
            var n = a + (b ^ c ^ d) + x + t;
            return (n << s | n >>> 32 - s) + b;
          }
          function II(a, b, c, d, x, s, t) {
            var n = a + (c ^ (b | ~d)) + x + t;
            return (n << s | n >>> 32 - s) + b;
          }
          C.MD5 = Hasher._createHelper(MD52);
          C.HmacMD5 = Hasher._createHmacHelper(MD52);
        })(Math);
        return CryptoJS2.MD5;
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

  // src/dbwrite.ts
  init_browser_buffer();

  // src/utils/serialConnection.ts
  init_browser_buffer();

  // src/utils/async.ts
  init_browser_buffer();
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // src/utils/serialConnection.ts
  function watchConnection(port2, reset = () => location.reload()) {
    let switching = false;
    let disconnected = false;
    let lastOpen = -Infinity;
    let pendingReset;
    const onDisconnect = () => {
      disconnected = true;
      if (switching) return;
      if (performance.now() - lastOpen < 500) {
        clearTimeout(pendingReset);
        pendingReset = setTimeout(() => {
          if (disconnected && !switching) reset();
        }, 500);
      } else {
        reset();
      }
    };
    const onConnect = () => {
      disconnected = false;
    };
    port2.addEventListener?.("disconnect", onDisconnect);
    port2.addEventListener?.("connect", onConnect);
    return {
      stop() {
        clearTimeout(pendingReset);
        port2.removeEventListener?.("disconnect", onDisconnect);
        port2.removeEventListener?.("connect", onConnect);
      },
      async reopen(baudRate) {
        switching = true;
        try {
          try {
            await port2.close();
          } catch (error) {
            if (!disconnected) throw error;
          }
          for (let attempt = 0; ; attempt++) {
            try {
              await port2.open({ baudRate });
              lastOpen = performance.now();
              disconnected = false;
              return;
            } catch (error) {
              if (!disconnected || attempt >= 20) throw error;
              await delay(100);
            }
          }
        } finally {
          switching = false;
          if (disconnected) reset();
        }
      }
    };
  }

  // src/dbwrite/firmware.ts
  init_browser_buffer();

  // src/fileMappings.ts
  init_browser_buffer();
  var deviceConfig = {
    // 512KB devices
    "31415900": {
      displayName: "\u{1F7E5} 512KB",
      loaderFile: "31415900_L2.0.bin",
      factoryFile: "31415926_L2.0.bin",
      compatibleFiles: ["31415902", "31415926"]
    },
    // 1MB devices
    "61647000": {
      displayName: "\u{1F7E6} 1MB",
      loaderFile: "61647000.bin",
      factoryFile: "61647002.bin",
      compatibleFiles: ["61647002"]
    },
    "53746c00": {
      displayName: "\u{1F7E6} 1MB (UHG)",
      loaderFile: "53746c00.bin",
      factoryFile: "61647002.bin",
      compatibleFiles: ["53746c02"]
    },
    "61640300": {
      displayName: "\u{1F7E8} 1MB",
      loaderFile: "61640300.bin",
      factoryFile: "61640302.bin",
      compatibleFiles: ["61640302"]
    },
    "31415926": {
      displayName: "\u{1F7E8} 1MB (512k)",
      loaderFile: "31415900_L5.0a.bin",
      factoryFile: "31415926_L5.0a.bin",
      compatibleFiles: ["31415902", "31415926"]
    }
  };
  var fileMappings = {
    "31415902": ["ADP1017_CC3.bin", "ADP_1020_CC1.bin", "ADP1038_CC1.bin", "ADP1094_CC1.bin", "ADP_1187_CC2.bin", "CROWN_JEWELS_CC3.bin", "EGYPT_FUN_D12_CC3.bin", "LOTUS_D12_CC2.bin", "MERKUR_CAS.POWER_C1.0.bin", "MERKUR_MULTI_CC6.bin", "MERKUR_STAR_CC4.bin", "TRIPLE_POWER_CC4.bin", "CRUISER_CC5.bin", "MERKUR_MULTI_S_CC2.bin", "MERKUR_MULTI_S_CC3.bin"],
    "31415926": ["CARIBIC_C1.bin", "CRISS_CROSS_CC2.bin", "ESPRIT_VIDEO_D12_CC2.bin", "JOKER_HERZ_AS_E1.bin", "NEW_WINNER_CC5.bin", "POWER_HERZ_AS_C6.bin", "ADP1002_CC2.bin", "ADP1002_JP_C2.bin", "ALSUNA_EC1.bin", "ANNO_TOBAK_G_EC1.bin", "MERKUR_VARIO_BJ_W3.bin", "BLUE_BALL_12_C2.bin", "BLUE_POWER_D12_CC4.bin", "BOBBY_D12_CC1.bin", "BRAVO_E3.bin", "BRAVO_H1.bin", "BREAK_OUT_CC2.bin", "BREAK_OUT_CC3.bin", "BRILLANT_D12_CC2.bin", "BRISANT_EC1.bin", "BUNGEE_12_EC2.bin", "CAIRO_150_D12_CC3.bin", "CAIRO_150_D12_CC4.bin", "CASHFUN_D12_CC3.bin", "CASTELL_EC1.bin", "CHILI_D12_CC1.bin", "CHILI_D12_CC2.bin", "CINEMA_D12_CC1.bin", "CROCO_D12_CC2.bin", "DIEGO_D12_CC2.bin", "DIEGO_D12_CC3.bin", "DUBLIN_D12_CC1.bin", "DUBLIN_D12_CC3.bin", "DYNASTY_12_C1.bin", "MERKUR_EURO_CUP_D12_CC2.bin", "FOCUS_EC1.bin", "GARANT_G_EC1.bin", "GLUECKAUF_D12_CC1.bin", "MERKUR_GOLD_CUP_C4.bin", "GOLDEN_FIGHT_D12_C1.bin", "GOLD_STAR_D12_CC1.bin", "HAPPY_EC1.bin", "HAPPY_H1.bin", "HIGHLIGHT_WINNER_EC2.bin", "HOT_PEPPER_CC2.bin", "IMPULS_100_D12_CC2.bin", "MERKUR_JOKER_G_C1.bin", "JOKER_G_EC2.bin", "JOKER_HERZ_AS_C1.bin", "KAISER_BON_BON_D12_CC2.bin", "KAISER_BON_BON_D12_CC3.bin", "KAISER_COOL_D12_CC1.bin", "KAISER_MAGIER_D12_CC1.bin", "LADY_BLUE_QUICK_D12_C1.bin", "LIFE_12_C2.bin", "MEGA199_12_C1.bin", "MEGA199_LED_C1.bin", "MEGA_AIR_D12_CC1.bin", "MEGA-DENVER_D12_C1.bin", "MEGA-DENVER_D12_CC2.bin", "MEGA_GHOST_D12_CC1.bin", "MEGA-LIFE_C1.bin", "MEGA-MEXICO_D12_CC1.bin", "MEGA-PAN_D12_CC1.bin", "MEGA-PAN_D12_CC2.bin", "MEGA-ROAD_D12_CC1.bin", "MEGA-ROAD_D12_CC3.bin", "MEGA-TURBO-SUNNY_12_EC1.bin", "MEGA-TURBO-SUNNY_12_EC2.bin", "MEGA-X_12_EC1.bin", "MEGA-X_E1.bin", "MEGA-X_12_EC2.bin", "MEGA_ZACK_D12_C1.bin", "MEGA_ZACK_D12_CC1.bin", "MEGA_ZACK_D12_CC2.bin", "MERKUR_2000_EC1.bin", "MERKUR_5000_12_C3.bin", "MERKUR_ALSUNA_C1.bin", "MERKUR_ALSUNA_LED_CC1.bin", "MERKUR_AZZURO_D12_CC1.bin", "MERKUR_BEAMER_CC2.bin", "MERKUR_CASHFIRE_CC3.bin", "MERKUR_CASHFIRE_CC4.bin", "MERKUR_CHARLY_D12_C1.bin", "MERKUR_CHARLY_D12_CC1.bin", "MERKUR_DORO_D12_CC1.bin", "MERKUR_EURO_CUP_D12_CC1.bin", "EURO_STAR_EC2.bin", "M._GOLD_CUP_LED_C3.bin", "M._GOLD_CUP_LED_CC1.bin", "MER._GOLDPOKAL_D12_C1.bin", "MERKUR_GOLDPOKAL_D12_C2.bin", "MERKUR_JACKPOT_C_J1.83.bin", "MERKUR_JACKPOT_J1.1.bin", "MERKUR_LASER_D12_CC2.bin", "MERKUR_LASER_D12_CC4.bin", "MERKUR_LUCKY_STAR_CC5.bin", "MERKUR_LUCKY_STAR_CC6.bin", "MERKUR_MISTRAL_D12_CC2.bin", "MERKUR_MISTRAL_D12_CC3.bin", "MERKUR_ORCA_D12_C2.bin", "MERKUR_RONDO_D12_CC1.bin", "MERKUR_RONDO_D12_CC2.bin", "MERKUR_STIXX_C3.bin", "MERKUR_STRATOS_C1.bin", "MERKUR_THUNDER_D12_CC1.bin", "MERKUR_TOP_180_D12_CC2.bin", "MERKUR_TOP_180_D12_CC3.bin", "MERKUR_TORNADO_D12_CC1.bin", "MER._TOWERS_D12_C1.bin", "MERKUR_WORLDCUP_D12_CC1.bin", "MERKUR_XXL_D12_C2.bin", "MERKUR_XXL_SUPER_D12_C1.bin", "MIAMI_D12_CC1.bin", "MIAMI_D12_CC2.bin", "MOSQUITO_CC2.bin", "NEW_WINNER_CC3.bin", "NEW_WINNER_CC4.bin", "NEXT_GENERATION_12_C3.bin", "OCEAN_D12_CC1.bin", "OCEAN_D12_CC3.bin", "OKTA_150_D12_CC1.bin", "OKTA_150_D12_CC3.bin", "OLYMP_12_EC2.bin", "PALACE_EC1.bin", "PEPPER_D12_CC2.bin", "PLAYERS_INN_C1.bin", "PLAYERS_INN_C2.bin", "POKER_POT_C1.bin", "POKER_POT_C2.bin", "POKER_STAR_D12_CC2.bin", "PRIMA_VERA_G_EC1.bin", "QUICK-BINGO_D_E3.6.bin", "RAINBOW_D12_CC1.bin", "RODEO_G_EC1.bin", "SAM_12_EC2.bin", "SAPHIR_EURO_12_EC2.bin", "SCIROCCO_D12_CC1.bin", "SCIROCCO_D12_CC2.bin", "SEKT_ODER_SELTERS_C3.bin", "SHARK_D12_C2.bin", "SHOWDOWN_EC1.bin", "Sirius_CC2.bin", "Sirius_Jackpot_CC2.bin", "Sirius_Jackpot_Nug._C2.bin", "SONNE_CC2.bin", "SONNENFREAKS_EC1.bin", "SONNENFUERST_G_EC1.bin", "SONNENFUERST_G_EC2.bin", "SPACE_STAR_EC2.bin", "STRIKE_12_EC2.bin", "SUPER_ACTION_EC1.bin", "SUPER_ACTION_H1.bin", "SUPER_JOLLI_E1.bin", "SUPER_TAIFUN_D12_CC3.bin", "TAIFUN_12_CC1.bin", "TAIFUN_C2.bin", "TAIFUN_QUICK_D12_C1.bin", "TAIFUN_QUICK_D12_C2.bin", "TAIFUN_QUICK_D12_CC1.bin", "TEXAS_D12_CC3.bin", "TEXAS_D12_CC4.bin", "MERKUR_THUNDER_D12_C1.bin", "TOOOR_CC3.bin", "TRIPLE_POKER_EC1.bin", "TRIPLE_POKER_H1.bin", "TRIPLE_POWER_CC3.bin", "TROJA_EC2.bin", "TUNING_MALLORCA_EC1.bin", "TUNING_RIO_G_EC1.bin", "TURBO_DISC_EC1.bin", "TWIST_D12_CC1.bin", "TWIST_D12_CC2.bin", "WILD_WATER_CC2.bin", "WILD_WATER_CC3.bin", "WINNER_SQ_D12_CC1.bin", "WINNER_SQ_D12_CC2.bin", "WORLD_CUP_C2.bin"],
    "53746c02": ["ASIAN_SUN_D_C5.bin", "ASTERIX_BEST_OF_C1.bin", "ASTERIX_UND_LATRAVIATA_C3.1.bin", "CASH_HUNTER_D_C2.bin", "FUN_CITY_C_1.bin", "FUN_CITY_PAS_C4.bin", "FUN_CITY_PRO_DUO_E2.1.bin", "FUN_CITY_PRO_E2.1.bin", "FUN_CITY_STAND_E3.bin", "FUN_CITY_STAND_PAS_E4.bin", "FUN_MASTER_C3.bin", "FUN_MASTER_STAND_C4.bin", "LUCKY_LUKE_C3.bin", "_MOORHUHN_E5.bin", "ROYAL_CASTLE_C1.bin"],
    "61640302": ["ADP1003_CC5.bin", "ADP_1005_CC5.bin", "ADP_1006_CC3.bin", "ADP1017_CC4.bin", "ADP1046_CC2.bin", "ADP_1181_CC3.bin", "ADP_1222_CC4.bin", "ADP_1230_CC3.bin", "ADP_1243_CC4.bin", "ALEX_CC5.bin", "CRUISER_CC6.bin", "GOLD_PLAY_DELUXE_CC4.bin", "HOT_CHERRY_CC6.bin", "HOT_DOG_CC8.bin", "JAZZ_CC4.bin", "LAOLA_CC8.bin", "ADP1010_CC4.bin", "MERKUR_BEAMER_CC3.bin", "MERKUR_MAGIE_44_G_CC4.bin", "MERKUR_MULTI_CC7.bin", "MERKUR_MULTI_S_CC4.bin", "SONNE_CC3.bin", "NEW_WINNER_CC6.bin", "WILD_WATER_CC4.bin", "ADP_1223_CC3.bin"],
    "61640403": ["ADP1030_CC2.bin", "ADP_1321_CC2.bin", "ADP_1356_CC2.bin", "MERKUR_MAGIE_44_G_CC4.bin", "MERKUR_MAGIE_88_CC4.bin", "MERKUR_MAGIE_19_CC1.bin", "MERKUR_MAGIE_90_G_CC3.bin", "MERKUR_MAGIE_90_G_CC4.bin", "MERKUR_MAGIE_XI_CC3.bin", "ADP_1384_CC2.bin"],
    "61640404": ["MERKUR_MAGIE_100_CC4.bin", "MERKUR_MAGIE_104_CC3.bin", "MERKUR_MAGIE_105_CC3.bin", "MERKUR_MAGIE_105_CC4.bin", "MERKUR_MAGIE_105_CC5.bin", "MERKUR_MAGIE_105_CC6.bin", "MERKUR_MAGIE_110_CC3.bin", "MERKUR_MAGIE_110_CC4.bin", "MERKUR_MAGIE_115_CC3.bin", "MERKUR_MAGIE_115_CC4.bin", "MERKUR_MAGIE_116_CC2.bin", "MERKUR_MAGIE_116_CC3.bin"],
    "61640504": ["MERKUR_MAGIE_140_CC1.bin", "MERKUR_MAGIE_111_CC4.bin", "MERKUR_MAGIE_111_CC5.bin", "MERKUR_MAGIE_111_CC6.bin", "MERKUR_MAGIE_113_CC3.bin", "MERKUR_MAGIE_113_CC5.bin", "MERKUR_MAGIE_113_CC6.bin", "MERKUR_MAGIE_113_CC7.bin", "MERKUR_MAGIE_117_CC5.bin", "MERKUR_MAGIE_126_CC3.bin", "MERKUR_MAGIE_126_CC4.bin", "MERKUR_MAGIE_126_CC5.bin", "MERKUR_MAGIE_132_CC3.bin", "MERKUR_MAGIE_134_CC2.bin", "MERKUR_MAGIE_134_CC3.bin", "MERKUR_MAGIE_135_CC2.bin", "MERKUR_MAGIE_135_CC3.bin", "MERKUR_MAGIE_135_CC4.bin", "MERKUR_MAGIE_135_CC5.bin", "MERKUR_MAGIE_136_CC3.bin", "MERKUR_MAGIE_136_CC4.bin", "MERKUR_MAGIE_136_CC5.bin", "MERKUR_MAGIE_136_CC6.bin", "MERKUR_MAGIE_137_CC2.bin", "MERKUR_MAGIE_137_CC3.bin", "MERKUR_MAGIE_137_CC4.bin", "MERKUR_MAGIE_137_CC5.bin", "MERKUR_MAGIE_140_CC3.bin", "MERKUR_MAGIE_140_CC4.bin", "MERKUR_MAGIE_140_CC5.bin", "MERKUR_MAGIE_140_CC6.bin", "MERKUR_MAGIE_146_CC3.bin", "MERKUR_MAGIE_146_CC4.bin", "MERKUR_MAGIE_146_CC5.bin", "MERKUR_MAGIE_146_CC6.bin"],
    "61640604": ["MERKUR_MAGIE_205_CC4.bin", "MERKUR_MAGIE_202_CC6.bin", "MERKUR_MAGIE_138_CC4.bin", "MERKUR_MAGIE_138_CC5.bin", "MERKUR_MAGIE_138_CC7.bin", "MERKUR_MAGIE_138_CC8.bin", "MERKUR_MAGIE_138_CC9.bin", "MERKUR_MAGIE_201_HD_CC5.bin", "MERKUR_MAGIE_201_HD_CC6.bin", "MERKUR_MAGIE_201_HD_CC7.bin", "MERKUR_MAGIE_202_CC4.bin", "MERKUR_MAGIE_202_CC5.bin", "MERKUR_MAGIE_203_HD_CC5.bin", "MERKUR_MAGIE_203_HD_CC6.bin", "MERKUR_MAGIE_203_HD_CC7.bin", "MERKUR_MAGIE_204_HD_CC4.bin", "MERKUR_MAGIE_204_HD_CC5.bin", "MERKUR_MAGIE_204_HD_CC6.bin", "MERKUR_MAGIE_205_CC5.bin", "MERKUR_MAGIE_205_CC7.bin", "MERKUR_MAGIE_211_HD_CC5.bin", "MERKUR_MAGIE_211_HD_CC6.bin", "MERKUR_MAGIE_211_HD_CC7.bin", "MERKUR_MAGIE_213_HD_CC5.bin", "MERKUR_MAGIE_213_HD_CC6.bin", "MERKUR_MAGIE_213_HD_CC7.bin"],
    "61640804": ["MERKUR_MAGIE_217_HD_CC2.bin", "MERKUR_MAGIE_217_HD_CC3.bin", "MERKUR_MAGIE_219_CC3.bin", "MERKUR_MAGIE_223_HD_CC2.bin", "MERKUR_MAGIE_223_HD_CC3.bin", "MERKUR_MAGIE_226_HD_CC3.bin", "MERKUR_MAGIE_226_HD_CC5.bin", "MERKUR_MAGIE_228_HD_CC3.bin", "MERKUR_MAGIE_232_CC2.bin", "MERKUR_MAGIE_232_CC3.bin", "MERKUR_MAGIE_234_HD_CC2.bin", "MERKUR_MAGIE_234_HD_CC4.bin"],
    "61647002": ["ADP1052_CC1.bin", "ADP1052_CC4.bin", "ADP1101_CC2.bin", "ADP_1167_CC3.bin", "MERKUR_MAGIE_IV_C_CC8.bin", "MERKUR_MAGIE_IV_CC10.bin", "RAPTOR_CC1.bin"]
  };
  var BASE_URL = "https://eu.orbitor.dev/ipfs/bafybeifjdk5sztb7faqaw7bk3r7veok2uvmjeibiiadj3byfgtnejoqmz4";

  // src/dbwrite/firmware.ts
  function resolveConfig(dbtype, selected) {
    const type = (dbtype >>> 0).toString(16).padStart(8, "0");
    const prefix = type.slice(0, 6);
    if (deviceConfig[selected] && selected.startsWith(prefix)) return selected;
    if (deviceConfig[type]) return type;
    return Object.keys(deviceConfig).find((id) => id.startsWith(prefix));
  }

  // src/dbwrite/protocol.ts
  init_browser_buffer();

  // src/utils/binary.ts
  init_browser_buffer();
  function readUint32BE(data, offset = 0) {
    return (data[offset] << 24 | data[offset + 1] << 16 | data[offset + 2] << 8 | data[offset + 3]) >>> 0;
  }
  function bytesToHex(bytes, separator = "") {
    return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join(separator);
  }
  function toBcd(value) {
    return Math.floor(value / 10) << 4 | value % 10;
  }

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

  // src/dbwrite/protocol.ts
  var DeviceReplies = class {
    escape = false;
    expected = [];
    received = false;
    lastCode;
    finish;
    get lastResponse() {
      return this.lastCode;
    }
    reset() {
      this.finish?.(false);
      this.escape = false;
      this.expected = [];
      this.received = false;
      this.lastCode = void 0;
    }
    // Match in order even if both replies arrive in the same serial chunk.
    begin(first, ...following) {
      this.reset();
      this.expected = [first, ...following];
    }
    feed(data, report) {
      for (const byte of data) {
        if (byte === 255) continue;
        if (!this.escape) {
          this.escape = byte === 27;
          continue;
        }
        this.escape = false;
        this.lastCode = byte;
        const next = this.expected[0];
        if (next === "any" || (typeof next === "number" ? byte === next : next?.includes(byte))) {
          this.expected.shift();
          if (!this.expected.length) {
            this.received = true;
            this.finish?.(true);
          }
        }
        report(byte);
      }
    }
    async wait(timeoutMs = 15e3) {
      return this.received || new Promise((resolve) => {
        const timer = setTimeout(() => this.finish?.(false), timeoutMs);
        this.finish = (result) => {
          clearTimeout(timer);
          this.finish = void 0;
          resolve(result);
        };
      });
    }
  };
  async function sendImage(port2, header, data, preambleDelay, progress, changeRate) {
    await writePort(port2, header, 2);
    for (let i = 0; i < Math.min(256, data.length); i++) {
      await writePort(port2, data.subarray(i, i + 1), 0);
      progress(i + 1);
    }
    await delay(preambleDelay);
    if (changeRate) await changeRate(115200);
    try {
      for (let i = 256; i < data.length; i += 64) {
        const block = data.subarray(i, i + 64);
        await writePort(port2, block, 0);
        if (block.length === 64) await delay(5);
        progress(i + block.length);
      }
    } finally {
      if (changeRate) await changeRate(57600);
    }
  }
  function dateForYear(year, now = /* @__PURE__ */ new Date()) {
    if (!Number.isInteger(year) || year < 1992 || year > 2037) return null;
    const date = new Date(now);
    date.setFullYear(year);
    return date.getMonth() === now.getMonth() && date.getDate() === now.getDate() ? date : null;
  }
  function buildClockCommand(command, date) {
    const packet = new Uint8Array(24);
    packet.set(command.subarray(8, 24));
    packet.set([
      toBcd(date.getHours()),
      toBcd(date.getMinutes()),
      date.getTimezoneOffset() > 0 ? 1 : 0,
      toBcd(date.getDate()),
      toBcd(date.getMonth() + 1),
      toBcd(date.getFullYear() % 100),
      (date.getDay() + 6) % 7 + 1
    ], 16);
    for (let i = 16; i < 23; i++) packet[23] += packet[i];
    return packet;
  }

  // src/xcfunctions.ts
  init_browser_buffer();
  var import_core = __toESM(require_core());
  var import_md5 = __toESM(require_md5());
  var import_crc = __toESM(require_cjs_default_unwrap());
  var import_buffer = __toESM(require_buffer());
  var { crc32 } = import_crc.default;
  var { Buffer: Buffer3 } = import_buffer.default;
  function parseDate(str) {
    if (!/^\d{6}$/.test(str)) return null;
    const yy = parseInt(str.slice(0, 2));
    const yyyy = yy >= 50 ? 1900 + yy : 2e3 + yy;
    let mm = parseInt(str.slice(2, 4));
    let dd = parseInt(str.slice(4, 6));
    let date = new Date(yyyy, mm - 1, dd);
    if (date.getFullYear() === yyyy && date.getMonth() === mm - 1 && date.getDate() === dd) {
      return date;
    }
    mm = parseInt(str.slice(4, 6));
    dd = parseInt(str.slice(2, 4));
    date = new Date(yyyy, mm - 1, dd);
    if (date.getFullYear() === yyyy && date.getMonth() === mm - 1 && date.getDate() === dd) {
      return date;
    }
    return null;
  }
  var ManuMap = /* @__PURE__ */ new Map([
    [24932, "adp"],
    [12609, "MEGA"],
    [21364, "Stella"]
  ]);
  function dumpXcInfo(data, calculateHashes = true) {
    if (data.length <= 256) {
      return null;
    }
    const decoder = new TextDecoder();
    const copyright = decoder.decode(data.slice(24, 75)).trim();
    const name = decoder.decode(data.slice(96, 116)).replace(/\0/g, "").trim();
    const version = decoder.decode(data.slice(117, 120)).trim();
    let dateStr = "";
    for (let i = 125; i <= 153; i++) {
      const slice = data.slice(i, i + 6);
      const str = decoder.decode(slice);
      const date = parseDate(str);
      if (date) {
        dateStr = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
        break;
      }
    }
    const gameTypeData = data.slice(132, 150);
    const gameTypeStr = decoder.decode(gameTypeData);
    const spielIndex = gameTypeStr.indexOf("-Spiel");
    let gameType = "";
    if (spielIndex !== -1 && spielIndex >= 4) {
      gameType = gameTypeStr.substring(spielIndex - 4, spielIndex + 6).trim();
    }
    let length = 0;
    let lengthInv = 0;
    let lengthValid = false;
    let expectedSize = 0;
    if (data.length >= 12) {
      length = readUint32BE(data, 4);
      lengthInv = readUint32BE(data, 8);
      lengthValid = lengthInv === ~length >>> 0;
      expectedSize = length - 4095;
    }
    let startAddress = 0;
    let startAddressInv = 0;
    let startAddressValid = false;
    if (data.length >= 84) {
      startAddress = readUint32BE(data, 76);
      startAddressInv = readUint32BE(data, 80);
      startAddressValid = startAddressInv === ~startAddress >>> 0;
    }
    let manufacturer = "Unbekannt";
    let dbtype = 0;
    if (data.length >= 16) {
      dbtype = data[12] << 24 | data[13] << 16 | data[14] << 8 | data[15];
      const manuCode = data[12] << 8 | data[13];
      manufacturer = ManuMap.get(manuCode) || `0x${manuCode.toString(16).toUpperCase()}`;
    }
    let md5Hash = "";
    let crc32Hash = "";
    if (calculateHashes) {
      const words = [];
      for (let i = 0; i < data.length; i += 4) {
        words.push(
          (data[i] << 24 | data[i + 1] << 16 | data[i + 2] << 8 | data[i + 3]) >>> 0
        );
      }
      md5Hash = (0, import_md5.default)(import_core.default.lib.WordArray.create(words, data.length)).toString();
      crc32Hash = crc32(Buffer3.from(data)).toString(16).padStart(8, "0");
    }
    const checksum = data.length >= 4 ? readUint32BE(data, 0) : 0;
    return {
      copyright,
      name,
      version,
      date: dateStr,
      gameType,
      checksum: checksum.toString(16).padStart(8, "0").toUpperCase(),
      md5: md5Hash,
      crc32: crc32Hash,
      size: data.length,
      manufacturer,
      dbtype,
      expectedSize,
      length,
      lengthInv,
      lengthValid,
      startAddress,
      startAddressInv,
      startAddressValid
    };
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

  // src/dbwrite.ts
  var KILL_COMMAND_HEX = "7c6b696c6cfdc4551b53594e4353594e4357414954474f0a";
  var LOADER_SIZE = 3008;
  var DEVICE_RESPONSES = {
    49: "Loader-Status 0x31",
    50: "Warte auf weitere Daten.",
    51: "Datei OK, wird gestartet.",
    52: "Initialisierung der Daten abgeschlossen."
  };
  var DB_GROUP_B = /* @__PURE__ */ new Set([1633944322, 1633944579, 1633944580, 1633944836, 1633945092]);
  var commandBuffer = convertHexStringToByteArray(KILL_COMMAND_HEX);
  var loaderData = new Uint8Array();
  var xcData = new Uint8Array();
  var factoryData = new Uint8Array();
  var initData = new Uint8Array();
  var fastImage = { "Factory Reset": false, Init: false, XC: false };
  var factoryDownloadFailed = false;
  var port = null;
  var serialReadLoop;
  var connection;
  var busy = false;
  var replies = new DeviceReplies();
  var unconfirmed = false;
  async function waitForStepResponse(description, timeoutMs = 15e3) {
    if (await replies.wait(timeoutMs)) {
      const message = description === "Zeit" ? "Zeit best\xE4tigt." : description + ": best\xE4tigt.";
      log(message);
      setStatus(message);
    } else {
      unconfirmed = true;
      const code = replies.lastResponse;
      if (code === void 0) {
        log(`${description}: keine Antwort nach ${timeoutMs / 1e3} Sekunden. Fortsetzung ohne Best\xE4tigung.`);
      } else if (code === 50) {
        log(description + ": Loader wartet auf weitere Daten. Best\xE4tigung unvollst\xE4ndig.");
      } else {
        log(description + ": Status 0x" + code.toString(16).padStart(2, "0") + " empfangen. Best\xE4tigung unvollst\xE4ndig.");
      }
      setStatus(description + " gesendet (ohne Best\xE4tigung)");
    }
    if (replies.lastResponse !== void 0) await delay(1e3);
  }
  function resetConnection() {
    replies.reset();
    connection?.stop();
    connection = void 0;
    serialReadLoop = void 0;
    port = null;
    const button = document.querySelector("#connectBtn");
    if (button) {
      button.textContent = "Verbinden";
      setButtonState(button, "default");
    }
    setStatus("Getrennt...");
  }
  async function clearSignals(device) {
    try {
      await device.setSignals?.({ dataTerminalReady: false, requestToSend: false });
    } catch {
    }
  }
  async function changeBaudRate(baudRate) {
    if (!port || !connection) throw new Error("Nicht verbunden");
    const device = port;
    try {
      await clearSignals(device);
      await serialReadLoop?.stop();
      await connection.reopen(baudRate);
      serialReadLoop = readLoop(device, handleIncoming);
      await clearSignals(device);
      await delay(150);
    } catch (error) {
      resetConnection();
      throw error;
    }
  }
  function convertHexStringToByteArray(hexString) {
    if (hexString.length % 2 !== 0) {
      throw new Error(`Der Bin\xE4rschl\xFCssel muss gerade sein: ${hexString}`);
    }
    const bytes = new Uint8Array(hexString.length / 2);
    for (let i = 0; i < hexString.length; i += 2) {
      bytes[i / 2] = parseInt(hexString.substring(i, i + 2), 16);
    }
    return bytes;
  }
  function validateLoader(data) {
    if (data.length !== LOADER_SIZE) {
      throw new Error(`Loader-Gr\xF6\xDFe falsch: ${data.length} Bytes, erwartet ${LOADER_SIZE} Bytes.`);
    }
  }
  function validateXc(data) {
    const info = dumpXcInfo(data);
    if (!info) throw new Error("Datei zu klein f\xFCr XC-Format!");
    if (!info.lengthValid) throw new Error("Ung\xFCltige L\xE4ngenangabe im XC-Header.");
    if (data.length !== info.expectedSize) {
      throw new Error(`XC-Gr\xF6\xDFe falsch: ${data.length} Bytes, erwartet ${info.expectedSize} Bytes.`);
    }
    return info;
  }
  function logXcInfo(info) {
    log("");
    log("=== XC-Datei Info ===");
    log(`Name: ${info.name}`);
    log(`Copyright: ${info.copyright}`);
    log(`Version: ${info.version}`);
    log(`Datum: ${info.date}`);
    log(`Spielart: ${info.gameType}`);
    log(`Gr\xF6\xDFe: ${info.size} Bytes`);
    log(`Erwartete Gr\xF6\xDFe: ${info.expectedSize} Bytes`);
    log(`Gr\xF6\xDFenpr\xFCfung: ${info.size === info.expectedSize ? "OK" : "FEHLER"}`);
    log(`Hersteller: ${info.manufacturer}`);
    log(`DB-Typ: 0x${info.dbtype.toString(16).toUpperCase().padStart(8, "0")}`);
    log(`MD5: ${info.md5}`);
    log(`CRC32: ${info.crc32}`);
    const config = resolveConfig(info.dbtype, getSelectedSize());
    log(config ? `Geeignete Konfiguration: ${config}` : "DB-Typ unbekannt. Gew\xE4hlte Konfiguration bleibt erhalten.");
  }
  function getSelectedSize() {
    const checkedRadio = document.querySelector('input[name="size"]:checked');
    return checkedRadio?.value || "31415900";
  }
  function populateFileSelect() {
    const datalist = document.getElementById("fileList");
    if (!datalist || !fileMappings) return;
    const selectedSize = getSelectedSize();
    const config = deviceConfig[selectedSize];
    datalist.innerHTML = "";
    if (!config) return;
    const fileEntries = /* @__PURE__ */ new Map();
    const loaderType = selectedSize;
    for (const category of config.compatibleFiles) {
      const files = fileMappings[category];
      if (!files || files.length === 0) continue;
      for (const file of files) {
        const option = document.createElement("option");
        const entry = {
          bin: file,
          loader: loaderType,
          subdir: category
        };
        option.value = file.replace(".bin", "");
        fileEntries.set(option.value, entry);
        datalist.appendChild(option);
      }
    }
    window.fileEntries = fileEntries;
  }
  function setFactory(data, description) {
    fastImage["Factory Reset"] = DB_GROUP_B.has(validateXc(data).dbtype);
    factoryData = data;
    factoryDownloadFailed = false;
    const label = document.getElementById("factoryInfo");
    if (label) label.textContent = description;
    log(`Factory Reset geladen: ${data.length} Bytes`);
  }
  async function loadFactoryResetFile() {
    updateProgress(0);
    const config = deviceConfig[getSelectedSize()];
    if (!config?.factoryFile) {
      log("Kein Factory Reset f\xFCr diese Gr\xF6\xDFe verf\xFCgbar!");
      return;
    }
    try {
      const data = await loadFileFromUrl(`${BASE_URL}/factory/${config.factoryFile}`);
      if (!data) throw new Error("Factory Reset konnte nicht geladen werden.");
      setFactory(data, `Automatisch basierend auf Gr\xF6\xDFe: ${config.displayName}`);
      updateFileButtons();
      setStatus("Factory Reset geladen");
    } catch (e) {
      clearFirmware();
      log("Fehler: " + e);
    }
  }
  function setInit(data, fileName) {
    fastImage.Init = !!data && DB_GROUP_B.has(validateXc(data).dbtype);
    initData = data ?? new Uint8Array();
    const label = document.getElementById("initInfo");
    if (label) label.textContent = data ? `${fileName} (${data.length} Bytes)` : "Keine Datei ausgew\xE4hlt. Init wird \xFCbersprungen.";
    const clear = document.querySelector("#clearInitBtn");
    if (clear) clear.disabled = !data;
  }
  function handleIncoming(data) {
    if (new URLSearchParams(location.search).has("debug")) {
      console.debug("RX: " + bytesToHex(data, " ").toUpperCase());
    }
    replies.feed(data, (code) => {
      if (code in DEVICE_RESPONSES) {
        const msg = "Datenbank meldet: " + DEVICE_RESPONSES[code];
        log(msg);
        setStatus(msg);
      } else {
        setStatus(`1B ${code.toString(16).padStart(2, "0").toUpperCase()}`);
      }
    });
  }
  function clearFirmware() {
    initializeYearInput();
    loaderData = new Uint8Array();
    factoryData = new Uint8Array();
    setInit();
    factoryDownloadFailed = false;
    xcData = new Uint8Array();
    updateFileButtons();
    updateProgress(0);
    updateFileInfo("_");
    for (const id of ["loaderInfo", "factoryInfo"]) {
      const label = document.getElementById(id);
      if (label) label.textContent = "Automatisch basierend auf Gr\xF6\xDFe";
    }
    setStatus("Keine Dateien geladen");
  }
  async function loadSelectedFile() {
    clearFirmware();
    const name = document.querySelector("#fileSelect")?.value.trim();
    const entries = window.fileEntries;
    const entry = name && entries?.get(name);
    const size = getSelectedSize();
    const config = deviceConfig[size];
    if (!entry || !config || entry.loader !== size) {
      log("Datei nicht in der Liste gefunden: " + name);
      return;
    }
    try {
      const loader = await loadFileFromUrl(`${BASE_URL}/loader/${config.loaderFile}`);
      if (!loader) throw new Error("Loader konnte nicht geladen werden.");
      validateLoader(loader);
      const factory = config.factoryFile ? await loadFileFromUrl(`${BASE_URL}/factory/${config.factoryFile}`) : new Uint8Array();
      if (!factory || config.factoryFile && !factory.length) {
        throw new Error("Factory Reset konnte nicht geladen werden.");
      }
      const xc = await loadFileFromUrl(`${BASE_URL}/xc/${entry.subdir}/${entry.bin}`);
      if (!xc) throw new Error("XC-Datei fehlt.");
      const info = validateXc(xc);
      logXcInfo(info);
      initializeYearInput(info);
      loaderData = loader;
      if (factory.length) setFactory(factory, `Automatisch basierend auf Gr\xF6\xDFe: ${config.displayName}`);
      xcData = xc;
      fastImage.XC = DB_GROUP_B.has(info.dbtype);
      updateFileInfo(`Loader: ${size} | Datei: ${entry.bin}`);
      setStatus("Dateien geladen");
      updateFileButtons();
    } catch (error) {
      clearFirmware();
      log("Fehler: " + error);
    }
  }
  async function loadCustomFile(accept, onLoad) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      await runExclusive(async () => {
        try {
          const data = new Uint8Array(await file.arrayBuffer());
          if (!data.length) throw new Error("Leere Datei");
          await onLoad(file, data);
        } catch (e) {
          clearFirmware();
          log("Fehler beim Laden der Datei: " + e);
        }
      });
    });
    input.click();
  }
  async function loadCustomFactoryFile() {
    updateProgress(0);
    await loadCustomFile(".xc,.Xc,.XC,.bin", (file, data) => {
      log(`Lade Factory Reset Datei: ${file.name}`);
      setFactory(data, `Eigene Datei: ${file.name} (${data.length} Bytes)`);
      updateFileButtons();
      setStatus("Factory Reset geladen");
    });
  }
  async function loadCustomInitFile() {
    await loadCustomFile(".xc,.Xc,.XC,.bin", (file, data) => {
      setInit(data, file.name);
      updateProgress(0);
      log(`Init geladen: ${file.name} (${data.length} Bytes)`);
      setStatus("Init geladen");
    });
  }
  async function uploadImage(data, name, preambleDelay, progressOffset, totalMax) {
    if (!port?.writable || !data.length) {
      log(!port?.writable ? "Nicht verbunden...!" : `Keine Datei f\xFCr ${name} geladen!`);
      return false;
    }
    try {
      log(`Uploade ${name}...`);
      setStatus(`Uploade ${name}...`);
      updateProgress(progressOffset, totalMax ?? data.length);
      const header = new Uint8Array(24);
      header.set(commandBuffer.slice(8, 24));
      if (name === "Init") replies.begin([49, 51], 50);
      else if (name === "Factory Reset") replies.begin(51, 50);
      else replies.begin("any");
      await sendImage(
        port,
        header,
        data,
        preambleDelay,
        (sent) => updateProgress(progressOffset + sent),
        fastImage[name] ? changeBaudRate : void 0
      );
      log(`${name} gesendet.`);
      await waitForStepResponse(name);
      return true;
    } catch (error) {
      log(`${name} Upload Fehler: ${error}`);
      return false;
    }
  }
  function uploadFactory(offset = 0, max) {
    return uploadImage(factoryData, "Factory Reset", 100, offset, max);
  }
  function uploadInit(offset = 0, max) {
    return uploadImage(initData, "Init", 100, offset, max);
  }
  function uploadXc(offset = 0, max) {
    return uploadImage(xcData, "XC", 20, offset, max);
  }
  async function uploadLoader(progressOffset = 0, totalMax) {
    if (!port || !port.writable) {
      log("Nicht verbunden...!");
      return false;
    }
    if (loaderData.length === 0) {
      log("Kein Loader geladen!");
      return false;
    }
    log("Uploade Loader...");
    setStatus("Uploade Loader...");
    try {
      replies.begin(50);
      const total = loaderData.length;
      updateProgress(progressOffset, totalMax ?? total);
      for (let i = 0; i < total; i += 64) {
        const block = loaderData.subarray(i, i + 64);
        await writePort(port, block, 0);
        updateProgress(progressOffset + i + block.length);
      }
      log("Loader Upload fertig...!");
      setStatus("Warte auf Loader...");
      await waitForStepResponse("Loader-Start");
      replies.reset();
      return true;
    } catch (e) {
      log("Loader Upload Fehler: " + e);
      return false;
    }
  }
  function getSelectedDate() {
    const input = document.getElementById("yearSelect");
    const date = dateForYear(input.valueAsNumber);
    if (!date) {
      const message = "Bitte ein g\xFCltiges Jahr von 1992 bis 2037 f\xFCr das heutige Datum eingeben.";
      log(message);
      setStatus(message);
      input.focus();
    }
    return date;
  }
  async function setTime(date) {
    if (!port || !port.writable) {
      log("Nicht verbunden...!");
      return false;
    }
    log("Setze Zeit...");
    setStatus("Setze Zeit...");
    try {
      const numArray = buildClockCommand(commandBuffer, date);
      replies.begin(49, 50);
      await writePort(port, numArray, 2);
      log(`Zeit gesendet: ${date.toLocaleDateString("de-DE")} ${date.toLocaleTimeString("de-DE")}`);
      if (replies.lastResponse === void 0) setStatus("Zeit gesendet, warte bis zu 5 Sekunden...");
      await waitForStepResponse("Zeit", 5e3);
      return true;
    } catch (e) {
      log("Fehler beim Setzen der Zeit: " + e);
      return false;
    }
  }
  async function runExclusive(transfer) {
    if (busy) {
      log("Ein Vorgang l\xE4uft bereits. Bitte warten.");
      return;
    }
    busy = true;
    unconfirmed = false;
    const restoreFileControls = disableControls(
      "#connectBtn, #fileSelect, #sizeSelector input, #loadFileBtn, #loadCustomXcBtn, #loadCustomLoaderBtn, #resetLoaderBtn, #resetFactoryBtn, #loadCustomFactoryBtn, #loadCustomInitBtn, #clearInitBtn"
    );
    try {
      await transfer();
    } finally {
      replies.reset();
      busy = false;
      restoreFileControls();
      if (!initData.length) disableControls("#clearInitBtn");
      updateUploadButtons();
    }
  }
  function updateUploadButtons() {
    for (const [id, data] of Object.entries({
      uploadLoaderBtn: loaderData,
      uploadFactoryBtn: factoryData,
      uploadInitBtn: initData,
      uploadXcBtn: xcData
    })) {
      const button = document.getElementById(id);
      if (button) button.disabled = !data.length;
    }
  }
  function updateFileButtons() {
    updateUploadButtons();
    const button = document.querySelector("#fullFlashBtn");
    if (button) button.disabled = !loaderData.length || !xcData.length || factoryDownloadFailed;
  }
  async function fullFlash() {
    if (!port || !port.writable) {
      log("Nicht verbunden...!");
      return;
    }
    if (factoryDownloadFailed) {
      log("Factory Reset konnte nicht geladen werden.");
      return;
    }
    if (loaderData.length === 0 || xcData.length === 0) {
      log("Keine Dateien geladen!");
      return;
    }
    const date = getSelectedDate();
    if (!date) return;
    log("Starte kompletten Flash-Vorgang...");
    const totalSize = loaderData.length + factoryData.length + initData.length + xcData.length;
    let currentOffset = 0;
    const loaderOk = await uploadLoader(currentOffset, totalSize);
    if (!loaderOk) {
      log("Flash-Vorgang abgebrochen: Loader fehlgeschlagen");
      return;
    }
    currentOffset += loaderData.length;
    const timeOk = await setTime(date);
    if (!timeOk) {
      log("Flash-Vorgang abgebrochen: Zeit setzen fehlgeschlagen");
      return;
    }
    if (factoryData.length > 0) {
      log("Uploade Factory Reset vor XC-Datei...");
      const factoryOk = await uploadFactory(currentOffset, totalSize);
      if (!factoryOk) {
        log("Flash-Vorgang abgebrochen: Factory Reset fehlgeschlagen");
        return;
      }
      currentOffset += factoryData.length;
    }
    if (initData.length) {
      if (!await uploadInit(currentOffset, totalSize)) {
        log("Flash-Vorgang abgebrochen: Init fehlgeschlagen");
        return;
      }
      currentOffset += initData.length;
    }
    const xcOk = await uploadXc(currentOffset, totalSize);
    if (!xcOk) {
      log("Flash-Vorgang abgebrochen: XC Upload fehlgeschlagen");
      return;
    }
    const result = unconfirmed ? "Flash-Vorgang gesendet, Best\xE4tigung unvollst\xE4ndig." : "Kompletter Flash-Vorgang abgeschlossen!";
    log(result);
    setStatus(result);
  }
  async function connect() {
    const connectBtn = document.getElementById("connectBtn");
    try {
      if (port) {
        try {
          await serialReadLoop?.stop();
          await port.close();
        } finally {
          resetConnection();
        }
        return;
      }
      const selectedPort = await navigator.serial.requestPort();
      await selectedPort.open({ baudRate: 57600 });
      port = selectedPort;
      connection = watchConnection(port);
      serialReadLoop = readLoop(port, handleIncoming);
      if (connectBtn) {
        connectBtn.textContent = "Trennen";
        setButtonState(connectBtn, "success");
      }
      setStatus("Verbunden");
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotFoundError") {
        log("Kein Ger\xE4t ausgew\xE4hlt.");
      } else {
        log(String(error));
      }
      if (connectBtn) setButtonState(connectBtn, "failure");
    }
  }
  function selectModule(id) {
    clearFirmware();
    const radio = document.querySelector("#size" + id);
    if (radio) radio.checked = true;
    const input = document.querySelector("#fileSelect");
    if (input) input.value = "";
    populateFileSelect();
    const db = document.getElementById("db");
    db?.classList.remove(...Object.keys(deviceConfig).map((key) => "db-" + key));
    db?.classList.add("db-" + id);
    updatePcbPreview(id);
  }
  function updatePcbPreview(id) {
    const preview = document.getElementById("dbPcbPreview");
    if (!preview) return;
    const image = id === "31415900" ? "512kb.png" : id === "61640300" || id === "31415926" ? "1mb_rd.png" : "1mb_alt.png";
    preview.src = `img/db/${image}`;
  }
  async function loadCustomXcFile() {
    await loadCustomFile(".xc,.Xc,.XC,.bin", async (file, data) => {
      const info = validateXc(data);
      const selected = getSelectedSize();
      const id = resolveConfig(info.dbtype, selected);
      if (id && id !== selected) selectModule(id);
      disableControls("#fullFlashBtn");
      updateProgress(0);
      log(`Lade Datei: ${file.name}`);
      logXcInfo(info);
      initializeYearInput(info);
      xcData = data;
      fastImage.XC = DB_GROUP_B.has(info.dbtype);
      updateFileInfo(`Eigene Datei: ${file.name}`);
      setStatus("XC-Datei geladen");
      if (id) {
        const config = deviceConfig[id];
        if (!loaderData.length) {
          const loader = await loadFileFromUrl(`${BASE_URL}/loader/${config.loaderFile}`);
          if (loader?.length === LOADER_SIZE) {
            loaderData = loader;
            const label = document.getElementById("loaderInfo");
            if (label) label.textContent = `Automatisch basierend auf XC-Datei: ${config.displayName}`;
            log(`Loader geladen: ${loader.length} Bytes`);
          } else {
            log((loader ? `Loader-Gr\xF6\xDFe falsch: ${loader.length} Bytes, erwartet ${LOADER_SIZE} Bytes.` : "Loader konnte nicht geladen werden.") + " Bitte eigenen Loader ausw\xE4hlen.");
          }
        }
        if (!factoryData.length && config.factoryFile) {
          const factory = await loadFileFromUrl(`${BASE_URL}/factory/${config.factoryFile}`);
          if (factory?.length) {
            setFactory(factory, `Automatisch basierend auf XC-Datei: ${config.displayName}`);
          } else {
            factoryDownloadFailed = true;
            log("Factory Reset fehlt. Bitte eigene Datei ausw\xE4hlen oder die Schritte einzeln ausf\xFChren.");
          }
        }
      }
      updateFileButtons();
    });
  }
  async function loadCustomLoaderFile() {
    updateProgress(0);
    await loadCustomFile(".xc,.Xc,.XC,.bin", (file, data) => {
      log(`Lade Loader: ${file.name}`);
      validateLoader(data);
      loaderData = data;
      log(`Loader geladen: ${loaderData.length} Bytes`);
      setStatus("Loader geladen");
      const loaderInfo = document.getElementById("loaderInfo");
      if (loaderInfo) {
        loaderInfo.textContent = `Eigener Loader: ${file.name} (${loaderData.length} Bytes)`;
      }
      updateFileButtons();
    });
  }
  function resetLoader() {
    loaderData = new Uint8Array();
    updateFileButtons();
    const loaderInfo = document.getElementById("loaderInfo");
    if (loaderInfo) {
      loaderInfo.textContent = "Automatisch basierend auf Gr\xF6\xDFe";
    }
    log("Loader zur\xFCckgesetzt.");
    setStatus("Loader zur\xFCckgesetzt");
  }
  async function sendKillCommand() {
    if (!port || !port.writable) {
      log("Nicht verbunden...!");
      return;
    }
    log("Sende Kill-Befehl...");
    setStatus("Sende Kill-Befehl...");
    commandBuffer = convertHexStringToByteArray(KILL_COMMAND_HEX);
    try {
      await writePort(port, commandBuffer, 2);
      log("Kill-Befehl gesendet.");
      setStatus("Kill-Befehl gesendet");
    } catch (e) {
      log("Fehler beim Senden des Kill-Befehls: " + e);
    }
  }
  function populateSizeSelector() {
    const sizeSelector = document.getElementById("sizeSelector");
    if (!sizeSelector) return;
    sizeSelector.innerHTML = "";
    Object.entries(deviceConfig).forEach(([deviceId, config]) => {
      const label = document.createElement("label");
      label.classList = "btn btn-outline-light";
      label.htmlFor = `size${deviceId}`;
      const radio = document.createElement("input");
      radio.id = `size${deviceId}`;
      radio.type = "radio";
      radio.classList = "btn-check";
      radio.name = "size";
      radio.value = deviceId;
      if (deviceId === "31415900") {
        radio.checked = true;
      }
      label.appendChild(document.createTextNode(config.displayName));
      sizeSelector.appendChild(radio);
      sizeSelector.appendChild(label);
    });
  }
  function initializeYearInput(info) {
    const input = document.querySelector("#yearSelect");
    if (!input) return;
    const headerYear = info?.date.slice(0, 4);
    const copyrightYears = info?.copyright.match(/(?<![0-9])(?:19|20)[0-9]{2}(?![0-9])/g) ?? [];
    const year = [headerYear, ...copyrightYears].find(
      (value) => Number(value) >= Number(input.min) && Number(value) <= Number(input.max)
    );
    input.value = year ?? String((/* @__PURE__ */ new Date()).getFullYear());
  }
  if (typeof window !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      clearLog();
      populateSizeSelector();
      initializeYearInput();
      populateFileSelect();
      updatePcbPreview(getSelectedSize());
      document.getElementById("connectBtn")?.addEventListener("click", () => runExclusive(connect));
      document.getElementById("loadFileBtn")?.addEventListener("click", () => runExclusive(loadSelectedFile));
      document.getElementById("loadCustomXcBtn")?.addEventListener("click", loadCustomXcFile);
      document.getElementById("loadCustomLoaderBtn")?.addEventListener("click", loadCustomLoaderFile);
      document.getElementById("resetLoaderBtn")?.addEventListener("click", resetLoader);
      document.getElementById("resetFactoryBtn")?.addEventListener("click", () => runExclusive(loadFactoryResetFile));
      document.getElementById("loadCustomFactoryBtn")?.addEventListener("click", loadCustomFactoryFile);
      document.getElementById("loadCustomInitBtn")?.addEventListener("click", loadCustomInitFile);
      document.getElementById("clearInitBtn")?.addEventListener("click", () => {
        if (busy) return;
        setInit();
        updateUploadButtons();
        updateProgress(0);
        setStatus("Init entfernt");
      });
      document.getElementById("uploadInitBtn")?.addEventListener("click", () => runExclusive(uploadInit));
      document.getElementById("uploadFactoryBtn")?.addEventListener("click", () => runExclusive(uploadFactory));
      document.getElementById("uploadLoaderBtn")?.addEventListener("click", () => runExclusive(uploadLoader));
      document.getElementById("setTimeBtn")?.addEventListener("click", () => runExclusive(async () => {
        const date = getSelectedDate();
        if (date) await setTime(date);
      }));
      document.getElementById("uploadXcBtn")?.addEventListener("click", () => runExclusive(uploadXc));
      document.getElementById("fullFlashBtn")?.addEventListener("click", () => runExclusive(fullFlash));
      document.getElementById("killBtn")?.addEventListener("click", () => runExclusive(sendKillCommand));
      const sizeSelector = document.getElementById("sizeSelector");
      if (sizeSelector) {
        sizeSelector.addEventListener("change", (e) => {
          if (e.target && e.target.name === "size") {
            const selectedSize = e.target.value;
            selectModule(selectedSize);
          }
        });
      }
    });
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
*/
