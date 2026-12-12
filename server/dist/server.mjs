import{createRequire}from'module';const require=createRequire(import.meta.url);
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
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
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

// node_modules/busboy/lib/utils.js
var require_utils = __commonJS({
  "node_modules/busboy/lib/utils.js"(exports, module) {
    "use strict";
    function parseContentType(str) {
      if (str.length === 0)
        return;
      const params = /* @__PURE__ */ Object.create(null);
      let i = 0;
      for (; i < str.length; ++i) {
        const code = str.charCodeAt(i);
        if (TOKEN[code] !== 1) {
          if (code !== 47 || i === 0)
            return;
          break;
        }
      }
      if (i === str.length)
        return;
      const type = str.slice(0, i).toLowerCase();
      const subtypeStart = ++i;
      for (; i < str.length; ++i) {
        const code = str.charCodeAt(i);
        if (TOKEN[code] !== 1) {
          if (i === subtypeStart)
            return;
          if (parseContentTypeParams(str, i, params) === void 0)
            return;
          break;
        }
      }
      if (i === subtypeStart)
        return;
      const subtype = str.slice(subtypeStart, i).toLowerCase();
      return { type, subtype, params };
    }
    function parseContentTypeParams(str, i, params) {
      while (i < str.length) {
        for (; i < str.length; ++i) {
          const code = str.charCodeAt(i);
          if (code !== 32 && code !== 9)
            break;
        }
        if (i === str.length)
          break;
        if (str.charCodeAt(i++) !== 59)
          return;
        for (; i < str.length; ++i) {
          const code = str.charCodeAt(i);
          if (code !== 32 && code !== 9)
            break;
        }
        if (i === str.length)
          return;
        let name;
        const nameStart = i;
        for (; i < str.length; ++i) {
          const code = str.charCodeAt(i);
          if (TOKEN[code] !== 1) {
            if (code !== 61)
              return;
            break;
          }
        }
        if (i === str.length)
          return;
        name = str.slice(nameStart, i);
        ++i;
        if (i === str.length)
          return;
        let value = "";
        let valueStart;
        if (str.charCodeAt(i) === 34) {
          valueStart = ++i;
          let escaping = false;
          for (; i < str.length; ++i) {
            const code = str.charCodeAt(i);
            if (code === 92) {
              if (escaping) {
                valueStart = i;
                escaping = false;
              } else {
                value += str.slice(valueStart, i);
                escaping = true;
              }
              continue;
            }
            if (code === 34) {
              if (escaping) {
                valueStart = i;
                escaping = false;
                continue;
              }
              value += str.slice(valueStart, i);
              break;
            }
            if (escaping) {
              valueStart = i - 1;
              escaping = false;
            }
            if (QDTEXT[code] !== 1)
              return;
          }
          if (i === str.length)
            return;
          ++i;
        } else {
          valueStart = i;
          for (; i < str.length; ++i) {
            const code = str.charCodeAt(i);
            if (TOKEN[code] !== 1) {
              if (i === valueStart)
                return;
              break;
            }
          }
          value = str.slice(valueStart, i);
        }
        name = name.toLowerCase();
        if (params[name] === void 0)
          params[name] = value;
      }
      return params;
    }
    function parseDisposition(str, defDecoder) {
      if (str.length === 0)
        return;
      const params = /* @__PURE__ */ Object.create(null);
      let i = 0;
      for (; i < str.length; ++i) {
        const code = str.charCodeAt(i);
        if (TOKEN[code] !== 1) {
          if (parseDispositionParams(str, i, params, defDecoder) === void 0)
            return;
          break;
        }
      }
      const type = str.slice(0, i).toLowerCase();
      return { type, params };
    }
    function parseDispositionParams(str, i, params, defDecoder) {
      while (i < str.length) {
        for (; i < str.length; ++i) {
          const code = str.charCodeAt(i);
          if (code !== 32 && code !== 9)
            break;
        }
        if (i === str.length)
          break;
        if (str.charCodeAt(i++) !== 59)
          return;
        for (; i < str.length; ++i) {
          const code = str.charCodeAt(i);
          if (code !== 32 && code !== 9)
            break;
        }
        if (i === str.length)
          return;
        let name;
        const nameStart = i;
        for (; i < str.length; ++i) {
          const code = str.charCodeAt(i);
          if (TOKEN[code] !== 1) {
            if (code === 61)
              break;
            return;
          }
        }
        if (i === str.length)
          return;
        let value = "";
        let valueStart;
        let charset;
        name = str.slice(nameStart, i);
        if (name.charCodeAt(name.length - 1) === 42) {
          const charsetStart = ++i;
          for (; i < str.length; ++i) {
            const code = str.charCodeAt(i);
            if (CHARSET[code] !== 1) {
              if (code !== 39)
                return;
              break;
            }
          }
          if (i === str.length)
            return;
          charset = str.slice(charsetStart, i);
          ++i;
          for (; i < str.length; ++i) {
            const code = str.charCodeAt(i);
            if (code === 39)
              break;
          }
          if (i === str.length)
            return;
          ++i;
          if (i === str.length)
            return;
          valueStart = i;
          let encode = 0;
          for (; i < str.length; ++i) {
            const code = str.charCodeAt(i);
            if (EXTENDED_VALUE[code] !== 1) {
              if (code === 37) {
                let hexUpper;
                let hexLower;
                if (i + 2 < str.length && (hexUpper = HEX_VALUES[str.charCodeAt(i + 1)]) !== -1 && (hexLower = HEX_VALUES[str.charCodeAt(i + 2)]) !== -1) {
                  const byteVal = (hexUpper << 4) + hexLower;
                  value += str.slice(valueStart, i);
                  value += String.fromCharCode(byteVal);
                  i += 2;
                  valueStart = i + 1;
                  if (byteVal >= 128)
                    encode = 2;
                  else if (encode === 0)
                    encode = 1;
                  continue;
                }
                return;
              }
              break;
            }
          }
          value += str.slice(valueStart, i);
          value = convertToUTF8(value, charset, encode);
          if (value === void 0)
            return;
        } else {
          ++i;
          if (i === str.length)
            return;
          if (str.charCodeAt(i) === 34) {
            valueStart = ++i;
            let escaping = false;
            for (; i < str.length; ++i) {
              const code = str.charCodeAt(i);
              if (code === 92) {
                if (escaping) {
                  valueStart = i;
                  escaping = false;
                } else {
                  value += str.slice(valueStart, i);
                  escaping = true;
                }
                continue;
              }
              if (code === 34) {
                if (escaping) {
                  valueStart = i;
                  escaping = false;
                  continue;
                }
                value += str.slice(valueStart, i);
                break;
              }
              if (escaping) {
                valueStart = i - 1;
                escaping = false;
              }
              if (QDTEXT[code] !== 1)
                return;
            }
            if (i === str.length)
              return;
            ++i;
          } else {
            valueStart = i;
            for (; i < str.length; ++i) {
              const code = str.charCodeAt(i);
              if (TOKEN[code] !== 1) {
                if (i === valueStart)
                  return;
                break;
              }
            }
            value = str.slice(valueStart, i);
          }
          value = defDecoder(value, 2);
          if (value === void 0)
            return;
        }
        name = name.toLowerCase();
        if (params[name] === void 0)
          params[name] = value;
      }
      return params;
    }
    function getDecoder(charset) {
      let lc;
      while (true) {
        switch (charset) {
          case "utf-8":
          case "utf8":
            return decoders.utf8;
          case "latin1":
          case "ascii":
          // TODO: Make these a separate, strict decoder?
          case "us-ascii":
          case "iso-8859-1":
          case "iso8859-1":
          case "iso88591":
          case "iso_8859-1":
          case "windows-1252":
          case "iso_8859-1:1987":
          case "cp1252":
          case "x-cp1252":
            return decoders.latin1;
          case "utf16le":
          case "utf-16le":
          case "ucs2":
          case "ucs-2":
            return decoders.utf16le;
          case "base64":
            return decoders.base64;
          default:
            if (lc === void 0) {
              lc = true;
              charset = charset.toLowerCase();
              continue;
            }
            return decoders.other.bind(charset);
        }
      }
    }
    var decoders = {
      utf8: (data, hint) => {
        if (data.length === 0)
          return "";
        if (typeof data === "string") {
          if (hint < 2)
            return data;
          data = Buffer.from(data, "latin1");
        }
        return data.utf8Slice(0, data.length);
      },
      latin1: (data, hint) => {
        if (data.length === 0)
          return "";
        if (typeof data === "string")
          return data;
        return data.latin1Slice(0, data.length);
      },
      utf16le: (data, hint) => {
        if (data.length === 0)
          return "";
        if (typeof data === "string")
          data = Buffer.from(data, "latin1");
        return data.ucs2Slice(0, data.length);
      },
      base64: (data, hint) => {
        if (data.length === 0)
          return "";
        if (typeof data === "string")
          data = Buffer.from(data, "latin1");
        return data.base64Slice(0, data.length);
      },
      other: (data, hint) => {
        if (data.length === 0)
          return "";
        if (typeof data === "string")
          data = Buffer.from(data, "latin1");
        try {
          const decoder = new TextDecoder(exports);
          return decoder.decode(data);
        } catch {
        }
      }
    };
    function convertToUTF8(data, charset, hint) {
      const decode = getDecoder(charset);
      if (decode)
        return decode(data, hint);
    }
    function basename(path2) {
      if (typeof path2 !== "string")
        return "";
      for (let i = path2.length - 1; i >= 0; --i) {
        switch (path2.charCodeAt(i)) {
          case 47:
          // '/'
          case 92:
            path2 = path2.slice(i + 1);
            return path2 === ".." || path2 === "." ? "" : path2;
        }
      }
      return path2 === ".." || path2 === "." ? "" : path2;
    }
    var TOKEN = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ];
    var QDTEXT = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1
    ];
    var CHARSET = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ];
    var EXTENDED_VALUE = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      1,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ];
    var HEX_VALUES = [
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      10,
      11,
      12,
      13,
      14,
      15,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      10,
      11,
      12,
      13,
      14,
      15,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1
    ];
    module.exports = {
      basename,
      convertToUTF8,
      getDecoder,
      parseContentType,
      parseDisposition
    };
  }
});

// node_modules/streamsearch/lib/sbmh.js
var require_sbmh = __commonJS({
  "node_modules/streamsearch/lib/sbmh.js"(exports, module) {
    "use strict";
    function memcmp(buf1, pos1, buf2, pos2, num) {
      for (let i = 0; i < num; ++i) {
        if (buf1[pos1 + i] !== buf2[pos2 + i])
          return false;
      }
      return true;
    }
    var SBMH = class {
      constructor(needle, cb) {
        if (typeof cb !== "function")
          throw new Error("Missing match callback");
        if (typeof needle === "string")
          needle = Buffer.from(needle);
        else if (!Buffer.isBuffer(needle))
          throw new Error(`Expected Buffer for needle, got ${typeof needle}`);
        const needleLen = needle.length;
        this.maxMatches = Infinity;
        this.matches = 0;
        this._cb = cb;
        this._lookbehindSize = 0;
        this._needle = needle;
        this._bufPos = 0;
        this._lookbehind = Buffer.allocUnsafe(needleLen);
        this._occ = [
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen,
          needleLen
        ];
        if (needleLen > 1) {
          for (let i = 0; i < needleLen - 1; ++i)
            this._occ[needle[i]] = needleLen - 1 - i;
        }
      }
      reset() {
        this.matches = 0;
        this._lookbehindSize = 0;
        this._bufPos = 0;
      }
      push(chunk, pos) {
        let result;
        if (!Buffer.isBuffer(chunk))
          chunk = Buffer.from(chunk, "latin1");
        const chunkLen = chunk.length;
        this._bufPos = pos || 0;
        while (result !== chunkLen && this.matches < this.maxMatches)
          result = feed(this, chunk);
        return result;
      }
      destroy() {
        const lbSize = this._lookbehindSize;
        if (lbSize)
          this._cb(false, this._lookbehind, 0, lbSize, false);
        this.reset();
      }
    };
    function feed(self, data) {
      const len = data.length;
      const needle = self._needle;
      const needleLen = needle.length;
      let pos = -self._lookbehindSize;
      const lastNeedleCharPos = needleLen - 1;
      const lastNeedleChar = needle[lastNeedleCharPos];
      const end = len - needleLen;
      const occ = self._occ;
      const lookbehind = self._lookbehind;
      if (pos < 0) {
        while (pos < 0 && pos <= end) {
          const nextPos = pos + lastNeedleCharPos;
          const ch = nextPos < 0 ? lookbehind[self._lookbehindSize + nextPos] : data[nextPos];
          if (ch === lastNeedleChar && matchNeedle(self, data, pos, lastNeedleCharPos)) {
            self._lookbehindSize = 0;
            ++self.matches;
            if (pos > -self._lookbehindSize)
              self._cb(true, lookbehind, 0, self._lookbehindSize + pos, false);
            else
              self._cb(true, void 0, 0, 0, true);
            return self._bufPos = pos + needleLen;
          }
          pos += occ[ch];
        }
        while (pos < 0 && !matchNeedle(self, data, pos, len - pos))
          ++pos;
        if (pos < 0) {
          const bytesToCutOff = self._lookbehindSize + pos;
          if (bytesToCutOff > 0) {
            self._cb(false, lookbehind, 0, bytesToCutOff, false);
          }
          self._lookbehindSize -= bytesToCutOff;
          lookbehind.copy(lookbehind, 0, bytesToCutOff, self._lookbehindSize);
          lookbehind.set(data, self._lookbehindSize);
          self._lookbehindSize += len;
          self._bufPos = len;
          return len;
        }
        self._cb(false, lookbehind, 0, self._lookbehindSize, false);
        self._lookbehindSize = 0;
      }
      pos += self._bufPos;
      const firstNeedleChar = needle[0];
      while (pos <= end) {
        const ch = data[pos + lastNeedleCharPos];
        if (ch === lastNeedleChar && data[pos] === firstNeedleChar && memcmp(needle, 0, data, pos, lastNeedleCharPos)) {
          ++self.matches;
          if (pos > 0)
            self._cb(true, data, self._bufPos, pos, true);
          else
            self._cb(true, void 0, 0, 0, true);
          return self._bufPos = pos + needleLen;
        }
        pos += occ[ch];
      }
      while (pos < len) {
        if (data[pos] !== firstNeedleChar || !memcmp(data, pos, needle, 0, len - pos)) {
          ++pos;
          continue;
        }
        data.copy(lookbehind, 0, pos, len);
        self._lookbehindSize = len - pos;
        break;
      }
      if (pos > 0)
        self._cb(false, data, self._bufPos, pos < len ? pos : len, true);
      self._bufPos = len;
      return len;
    }
    function matchNeedle(self, data, pos, len) {
      const lb = self._lookbehind;
      const lbSize = self._lookbehindSize;
      const needle = self._needle;
      for (let i = 0; i < len; ++i, ++pos) {
        const ch = pos < 0 ? lb[lbSize + pos] : data[pos];
        if (ch !== needle[i])
          return false;
      }
      return true;
    }
    module.exports = SBMH;
  }
});

// node_modules/busboy/lib/types/multipart.js
var require_multipart = __commonJS({
  "node_modules/busboy/lib/types/multipart.js"(exports, module) {
    "use strict";
    var { Readable: Readable2, Writable } = __require("stream");
    var StreamSearch = require_sbmh();
    var {
      basename,
      convertToUTF8,
      getDecoder,
      parseContentType,
      parseDisposition
    } = require_utils();
    var BUF_CRLF = Buffer.from("\r\n");
    var BUF_CR = Buffer.from("\r");
    var BUF_DASH = Buffer.from("-");
    function noop() {
    }
    var MAX_HEADER_PAIRS = 2e3;
    var MAX_HEADER_SIZE = 16 * 1024;
    var HPARSER_NAME = 0;
    var HPARSER_PRE_OWS = 1;
    var HPARSER_VALUE = 2;
    var HeaderParser = class {
      constructor(cb) {
        this.header = /* @__PURE__ */ Object.create(null);
        this.pairCount = 0;
        this.byteCount = 0;
        this.state = HPARSER_NAME;
        this.name = "";
        this.value = "";
        this.crlf = 0;
        this.cb = cb;
      }
      reset() {
        this.header = /* @__PURE__ */ Object.create(null);
        this.pairCount = 0;
        this.byteCount = 0;
        this.state = HPARSER_NAME;
        this.name = "";
        this.value = "";
        this.crlf = 0;
      }
      push(chunk, pos, end) {
        let start = pos;
        while (pos < end) {
          switch (this.state) {
            case HPARSER_NAME: {
              let done = false;
              for (; pos < end; ++pos) {
                if (this.byteCount === MAX_HEADER_SIZE)
                  return -1;
                ++this.byteCount;
                const code = chunk[pos];
                if (TOKEN[code] !== 1) {
                  if (code !== 58)
                    return -1;
                  this.name += chunk.latin1Slice(start, pos);
                  if (this.name.length === 0)
                    return -1;
                  ++pos;
                  done = true;
                  this.state = HPARSER_PRE_OWS;
                  break;
                }
              }
              if (!done) {
                this.name += chunk.latin1Slice(start, pos);
                break;
              }
            }
            case HPARSER_PRE_OWS: {
              let done = false;
              for (; pos < end; ++pos) {
                if (this.byteCount === MAX_HEADER_SIZE)
                  return -1;
                ++this.byteCount;
                const code = chunk[pos];
                if (code !== 32 && code !== 9) {
                  start = pos;
                  done = true;
                  this.state = HPARSER_VALUE;
                  break;
                }
              }
              if (!done)
                break;
            }
            case HPARSER_VALUE:
              switch (this.crlf) {
                case 0:
                  for (; pos < end; ++pos) {
                    if (this.byteCount === MAX_HEADER_SIZE)
                      return -1;
                    ++this.byteCount;
                    const code = chunk[pos];
                    if (FIELD_VCHAR[code] !== 1) {
                      if (code !== 13)
                        return -1;
                      ++this.crlf;
                      break;
                    }
                  }
                  this.value += chunk.latin1Slice(start, pos++);
                  break;
                case 1:
                  if (this.byteCount === MAX_HEADER_SIZE)
                    return -1;
                  ++this.byteCount;
                  if (chunk[pos++] !== 10)
                    return -1;
                  ++this.crlf;
                  break;
                case 2: {
                  if (this.byteCount === MAX_HEADER_SIZE)
                    return -1;
                  ++this.byteCount;
                  const code = chunk[pos];
                  if (code === 32 || code === 9) {
                    start = pos;
                    this.crlf = 0;
                  } else {
                    if (++this.pairCount < MAX_HEADER_PAIRS) {
                      this.name = this.name.toLowerCase();
                      if (this.header[this.name] === void 0)
                        this.header[this.name] = [this.value];
                      else
                        this.header[this.name].push(this.value);
                    }
                    if (code === 13) {
                      ++this.crlf;
                      ++pos;
                    } else {
                      start = pos;
                      this.crlf = 0;
                      this.state = HPARSER_NAME;
                      this.name = "";
                      this.value = "";
                    }
                  }
                  break;
                }
                case 3: {
                  if (this.byteCount === MAX_HEADER_SIZE)
                    return -1;
                  ++this.byteCount;
                  if (chunk[pos++] !== 10)
                    return -1;
                  const header = this.header;
                  this.reset();
                  this.cb(header);
                  return pos;
                }
              }
              break;
          }
        }
        return pos;
      }
    };
    var FileStream = class extends Readable2 {
      constructor(opts, owner) {
        super(opts);
        this.truncated = false;
        this._readcb = null;
        this.once("end", () => {
          this._read();
          if (--owner._fileEndsLeft === 0 && owner._finalcb) {
            const cb = owner._finalcb;
            owner._finalcb = null;
            process.nextTick(cb);
          }
        });
      }
      _read(n) {
        const cb = this._readcb;
        if (cb) {
          this._readcb = null;
          cb();
        }
      }
    };
    var ignoreData = {
      push: (chunk, pos) => {
      },
      destroy: () => {
      }
    };
    function callAndUnsetCb(self, err) {
      const cb = self._writecb;
      self._writecb = null;
      if (err)
        self.destroy(err);
      else if (cb)
        cb();
    }
    function nullDecoder(val, hint) {
      return val;
    }
    var Multipart = class extends Writable {
      constructor(cfg) {
        const streamOpts = {
          autoDestroy: true,
          emitClose: true,
          highWaterMark: typeof cfg.highWaterMark === "number" ? cfg.highWaterMark : void 0
        };
        super(streamOpts);
        if (!cfg.conType.params || typeof cfg.conType.params.boundary !== "string")
          throw new Error("Multipart: Boundary not found");
        const boundary = cfg.conType.params.boundary;
        const paramDecoder = typeof cfg.defParamCharset === "string" && cfg.defParamCharset ? getDecoder(cfg.defParamCharset) : nullDecoder;
        const defCharset = cfg.defCharset || "utf8";
        const preservePath = cfg.preservePath;
        const fileOpts = {
          autoDestroy: true,
          emitClose: true,
          highWaterMark: typeof cfg.fileHwm === "number" ? cfg.fileHwm : void 0
        };
        const limits = cfg.limits;
        const fieldSizeLimit = limits && typeof limits.fieldSize === "number" ? limits.fieldSize : 1 * 1024 * 1024;
        const fileSizeLimit = limits && typeof limits.fileSize === "number" ? limits.fileSize : Infinity;
        const filesLimit = limits && typeof limits.files === "number" ? limits.files : Infinity;
        const fieldsLimit = limits && typeof limits.fields === "number" ? limits.fields : Infinity;
        const partsLimit = limits && typeof limits.parts === "number" ? limits.parts : Infinity;
        let parts = -1;
        let fields = 0;
        let files = 0;
        let skipPart = false;
        this._fileEndsLeft = 0;
        this._fileStream = void 0;
        this._complete = false;
        let fileSize = 0;
        let field;
        let fieldSize = 0;
        let partCharset;
        let partEncoding;
        let partType;
        let partName;
        let partTruncated = false;
        let hitFilesLimit = false;
        let hitFieldsLimit = false;
        this._hparser = null;
        const hparser = new HeaderParser((header) => {
          this._hparser = null;
          skipPart = false;
          partType = "text/plain";
          partCharset = defCharset;
          partEncoding = "7bit";
          partName = void 0;
          partTruncated = false;
          let filename;
          if (!header["content-disposition"]) {
            skipPart = true;
            return;
          }
          const disp = parseDisposition(
            header["content-disposition"][0],
            paramDecoder
          );
          if (!disp || disp.type !== "form-data") {
            skipPart = true;
            return;
          }
          if (disp.params) {
            if (disp.params.name)
              partName = disp.params.name;
            if (disp.params["filename*"])
              filename = disp.params["filename*"];
            else if (disp.params.filename)
              filename = disp.params.filename;
            if (filename !== void 0 && !preservePath)
              filename = basename(filename);
          }
          if (header["content-type"]) {
            const conType = parseContentType(header["content-type"][0]);
            if (conType) {
              partType = `${conType.type}/${conType.subtype}`;
              if (conType.params && typeof conType.params.charset === "string")
                partCharset = conType.params.charset.toLowerCase();
            }
          }
          if (header["content-transfer-encoding"])
            partEncoding = header["content-transfer-encoding"][0].toLowerCase();
          if (partType === "application/octet-stream" || filename !== void 0) {
            if (files === filesLimit) {
              if (!hitFilesLimit) {
                hitFilesLimit = true;
                this.emit("filesLimit");
              }
              skipPart = true;
              return;
            }
            ++files;
            if (this.listenerCount("file") === 0) {
              skipPart = true;
              return;
            }
            fileSize = 0;
            this._fileStream = new FileStream(fileOpts, this);
            ++this._fileEndsLeft;
            this.emit(
              "file",
              partName,
              this._fileStream,
              {
                filename,
                encoding: partEncoding,
                mimeType: partType
              }
            );
          } else {
            if (fields === fieldsLimit) {
              if (!hitFieldsLimit) {
                hitFieldsLimit = true;
                this.emit("fieldsLimit");
              }
              skipPart = true;
              return;
            }
            ++fields;
            if (this.listenerCount("field") === 0) {
              skipPart = true;
              return;
            }
            field = [];
            fieldSize = 0;
          }
        });
        let matchPostBoundary = 0;
        const ssCb = (isMatch, data, start, end, isDataSafe) => {
          retrydata:
            while (data) {
              if (this._hparser !== null) {
                const ret = this._hparser.push(data, start, end);
                if (ret === -1) {
                  this._hparser = null;
                  hparser.reset();
                  this.emit("error", new Error("Malformed part header"));
                  break;
                }
                start = ret;
              }
              if (start === end)
                break;
              if (matchPostBoundary !== 0) {
                if (matchPostBoundary === 1) {
                  switch (data[start]) {
                    case 45:
                      matchPostBoundary = 2;
                      ++start;
                      break;
                    case 13:
                      matchPostBoundary = 3;
                      ++start;
                      break;
                    default:
                      matchPostBoundary = 0;
                  }
                  if (start === end)
                    return;
                }
                if (matchPostBoundary === 2) {
                  matchPostBoundary = 0;
                  if (data[start] === 45) {
                    this._complete = true;
                    this._bparser = ignoreData;
                    return;
                  }
                  const writecb = this._writecb;
                  this._writecb = noop;
                  ssCb(false, BUF_DASH, 0, 1, false);
                  this._writecb = writecb;
                } else if (matchPostBoundary === 3) {
                  matchPostBoundary = 0;
                  if (data[start] === 10) {
                    ++start;
                    if (parts >= partsLimit)
                      break;
                    this._hparser = hparser;
                    if (start === end)
                      break;
                    continue retrydata;
                  } else {
                    const writecb = this._writecb;
                    this._writecb = noop;
                    ssCb(false, BUF_CR, 0, 1, false);
                    this._writecb = writecb;
                  }
                }
              }
              if (!skipPart) {
                if (this._fileStream) {
                  let chunk;
                  const actualLen = Math.min(end - start, fileSizeLimit - fileSize);
                  if (!isDataSafe) {
                    chunk = Buffer.allocUnsafe(actualLen);
                    data.copy(chunk, 0, start, start + actualLen);
                  } else {
                    chunk = data.slice(start, start + actualLen);
                  }
                  fileSize += chunk.length;
                  if (fileSize === fileSizeLimit) {
                    if (chunk.length > 0)
                      this._fileStream.push(chunk);
                    this._fileStream.emit("limit");
                    this._fileStream.truncated = true;
                    skipPart = true;
                  } else if (!this._fileStream.push(chunk)) {
                    if (this._writecb)
                      this._fileStream._readcb = this._writecb;
                    this._writecb = null;
                  }
                } else if (field !== void 0) {
                  let chunk;
                  const actualLen = Math.min(
                    end - start,
                    fieldSizeLimit - fieldSize
                  );
                  if (!isDataSafe) {
                    chunk = Buffer.allocUnsafe(actualLen);
                    data.copy(chunk, 0, start, start + actualLen);
                  } else {
                    chunk = data.slice(start, start + actualLen);
                  }
                  fieldSize += actualLen;
                  field.push(chunk);
                  if (fieldSize === fieldSizeLimit) {
                    skipPart = true;
                    partTruncated = true;
                  }
                }
              }
              break;
            }
          if (isMatch) {
            matchPostBoundary = 1;
            if (this._fileStream) {
              this._fileStream.push(null);
              this._fileStream = null;
            } else if (field !== void 0) {
              let data2;
              switch (field.length) {
                case 0:
                  data2 = "";
                  break;
                case 1:
                  data2 = convertToUTF8(field[0], partCharset, 0);
                  break;
                default:
                  data2 = convertToUTF8(
                    Buffer.concat(field, fieldSize),
                    partCharset,
                    0
                  );
              }
              field = void 0;
              fieldSize = 0;
              this.emit(
                "field",
                partName,
                data2,
                {
                  nameTruncated: false,
                  valueTruncated: partTruncated,
                  encoding: partEncoding,
                  mimeType: partType
                }
              );
            }
            if (++parts === partsLimit)
              this.emit("partsLimit");
          }
        };
        this._bparser = new StreamSearch(`\r
--${boundary}`, ssCb);
        this._writecb = null;
        this._finalcb = null;
        this.write(BUF_CRLF);
      }
      static detect(conType) {
        return conType.type === "multipart" && conType.subtype === "form-data";
      }
      _write(chunk, enc, cb) {
        this._writecb = cb;
        this._bparser.push(chunk, 0);
        if (this._writecb)
          callAndUnsetCb(this);
      }
      _destroy(err, cb) {
        this._hparser = null;
        this._bparser = ignoreData;
        if (!err)
          err = checkEndState(this);
        const fileStream = this._fileStream;
        if (fileStream) {
          this._fileStream = null;
          fileStream.destroy(err);
        }
        cb(err);
      }
      _final(cb) {
        this._bparser.destroy();
        if (!this._complete)
          return cb(new Error("Unexpected end of form"));
        if (this._fileEndsLeft)
          this._finalcb = finalcb.bind(null, this, cb);
        else
          finalcb(this, cb);
      }
    };
    function finalcb(self, cb, err) {
      if (err)
        return cb(err);
      err = checkEndState(self);
      cb(err);
    }
    function checkEndState(self) {
      if (self._hparser)
        return new Error("Malformed part header");
      const fileStream = self._fileStream;
      if (fileStream) {
        self._fileStream = null;
        fileStream.destroy(new Error("Unexpected end of file"));
      }
      if (!self._complete)
        return new Error("Unexpected end of form");
    }
    var TOKEN = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ];
    var FIELD_VCHAR = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1
    ];
    module.exports = Multipart;
  }
});

// node_modules/busboy/lib/types/urlencoded.js
var require_urlencoded = __commonJS({
  "node_modules/busboy/lib/types/urlencoded.js"(exports, module) {
    "use strict";
    var { Writable } = __require("stream");
    var { getDecoder } = require_utils();
    var URLEncoded = class extends Writable {
      constructor(cfg) {
        const streamOpts = {
          autoDestroy: true,
          emitClose: true,
          highWaterMark: typeof cfg.highWaterMark === "number" ? cfg.highWaterMark : void 0
        };
        super(streamOpts);
        let charset = cfg.defCharset || "utf8";
        if (cfg.conType.params && typeof cfg.conType.params.charset === "string")
          charset = cfg.conType.params.charset;
        this.charset = charset;
        const limits = cfg.limits;
        this.fieldSizeLimit = limits && typeof limits.fieldSize === "number" ? limits.fieldSize : 1 * 1024 * 1024;
        this.fieldsLimit = limits && typeof limits.fields === "number" ? limits.fields : Infinity;
        this.fieldNameSizeLimit = limits && typeof limits.fieldNameSize === "number" ? limits.fieldNameSize : 100;
        this._inKey = true;
        this._keyTrunc = false;
        this._valTrunc = false;
        this._bytesKey = 0;
        this._bytesVal = 0;
        this._fields = 0;
        this._key = "";
        this._val = "";
        this._byte = -2;
        this._lastPos = 0;
        this._encode = 0;
        this._decoder = getDecoder(charset);
      }
      static detect(conType) {
        return conType.type === "application" && conType.subtype === "x-www-form-urlencoded";
      }
      _write(chunk, enc, cb) {
        if (this._fields >= this.fieldsLimit)
          return cb();
        let i = 0;
        const len = chunk.length;
        this._lastPos = 0;
        if (this._byte !== -2) {
          i = readPctEnc(this, chunk, i, len);
          if (i === -1)
            return cb(new Error("Malformed urlencoded form"));
          if (i >= len)
            return cb();
          if (this._inKey)
            ++this._bytesKey;
          else
            ++this._bytesVal;
        }
        main:
          while (i < len) {
            if (this._inKey) {
              i = skipKeyBytes(this, chunk, i, len);
              while (i < len) {
                switch (chunk[i]) {
                  case 61:
                    if (this._lastPos < i)
                      this._key += chunk.latin1Slice(this._lastPos, i);
                    this._lastPos = ++i;
                    this._key = this._decoder(this._key, this._encode);
                    this._encode = 0;
                    this._inKey = false;
                    continue main;
                  case 38:
                    if (this._lastPos < i)
                      this._key += chunk.latin1Slice(this._lastPos, i);
                    this._lastPos = ++i;
                    this._key = this._decoder(this._key, this._encode);
                    this._encode = 0;
                    if (this._bytesKey > 0) {
                      this.emit(
                        "field",
                        this._key,
                        "",
                        {
                          nameTruncated: this._keyTrunc,
                          valueTruncated: false,
                          encoding: this.charset,
                          mimeType: "text/plain"
                        }
                      );
                    }
                    this._key = "";
                    this._val = "";
                    this._keyTrunc = false;
                    this._valTrunc = false;
                    this._bytesKey = 0;
                    this._bytesVal = 0;
                    if (++this._fields >= this.fieldsLimit) {
                      this.emit("fieldsLimit");
                      return cb();
                    }
                    continue;
                  case 43:
                    if (this._lastPos < i)
                      this._key += chunk.latin1Slice(this._lastPos, i);
                    this._key += " ";
                    this._lastPos = i + 1;
                    break;
                  case 37:
                    if (this._encode === 0)
                      this._encode = 1;
                    if (this._lastPos < i)
                      this._key += chunk.latin1Slice(this._lastPos, i);
                    this._lastPos = i + 1;
                    this._byte = -1;
                    i = readPctEnc(this, chunk, i + 1, len);
                    if (i === -1)
                      return cb(new Error("Malformed urlencoded form"));
                    if (i >= len)
                      return cb();
                    ++this._bytesKey;
                    i = skipKeyBytes(this, chunk, i, len);
                    continue;
                }
                ++i;
                ++this._bytesKey;
                i = skipKeyBytes(this, chunk, i, len);
              }
              if (this._lastPos < i)
                this._key += chunk.latin1Slice(this._lastPos, i);
            } else {
              i = skipValBytes(this, chunk, i, len);
              while (i < len) {
                switch (chunk[i]) {
                  case 38:
                    if (this._lastPos < i)
                      this._val += chunk.latin1Slice(this._lastPos, i);
                    this._lastPos = ++i;
                    this._inKey = true;
                    this._val = this._decoder(this._val, this._encode);
                    this._encode = 0;
                    if (this._bytesKey > 0 || this._bytesVal > 0) {
                      this.emit(
                        "field",
                        this._key,
                        this._val,
                        {
                          nameTruncated: this._keyTrunc,
                          valueTruncated: this._valTrunc,
                          encoding: this.charset,
                          mimeType: "text/plain"
                        }
                      );
                    }
                    this._key = "";
                    this._val = "";
                    this._keyTrunc = false;
                    this._valTrunc = false;
                    this._bytesKey = 0;
                    this._bytesVal = 0;
                    if (++this._fields >= this.fieldsLimit) {
                      this.emit("fieldsLimit");
                      return cb();
                    }
                    continue main;
                  case 43:
                    if (this._lastPos < i)
                      this._val += chunk.latin1Slice(this._lastPos, i);
                    this._val += " ";
                    this._lastPos = i + 1;
                    break;
                  case 37:
                    if (this._encode === 0)
                      this._encode = 1;
                    if (this._lastPos < i)
                      this._val += chunk.latin1Slice(this._lastPos, i);
                    this._lastPos = i + 1;
                    this._byte = -1;
                    i = readPctEnc(this, chunk, i + 1, len);
                    if (i === -1)
                      return cb(new Error("Malformed urlencoded form"));
                    if (i >= len)
                      return cb();
                    ++this._bytesVal;
                    i = skipValBytes(this, chunk, i, len);
                    continue;
                }
                ++i;
                ++this._bytesVal;
                i = skipValBytes(this, chunk, i, len);
              }
              if (this._lastPos < i)
                this._val += chunk.latin1Slice(this._lastPos, i);
            }
          }
        cb();
      }
      _final(cb) {
        if (this._byte !== -2)
          return cb(new Error("Malformed urlencoded form"));
        if (!this._inKey || this._bytesKey > 0 || this._bytesVal > 0) {
          if (this._inKey)
            this._key = this._decoder(this._key, this._encode);
          else
            this._val = this._decoder(this._val, this._encode);
          this.emit(
            "field",
            this._key,
            this._val,
            {
              nameTruncated: this._keyTrunc,
              valueTruncated: this._valTrunc,
              encoding: this.charset,
              mimeType: "text/plain"
            }
          );
        }
        cb();
      }
    };
    function readPctEnc(self, chunk, pos, len) {
      if (pos >= len)
        return len;
      if (self._byte === -1) {
        const hexUpper = HEX_VALUES[chunk[pos++]];
        if (hexUpper === -1)
          return -1;
        if (hexUpper >= 8)
          self._encode = 2;
        if (pos < len) {
          const hexLower = HEX_VALUES[chunk[pos++]];
          if (hexLower === -1)
            return -1;
          if (self._inKey)
            self._key += String.fromCharCode((hexUpper << 4) + hexLower);
          else
            self._val += String.fromCharCode((hexUpper << 4) + hexLower);
          self._byte = -2;
          self._lastPos = pos;
        } else {
          self._byte = hexUpper;
        }
      } else {
        const hexLower = HEX_VALUES[chunk[pos++]];
        if (hexLower === -1)
          return -1;
        if (self._inKey)
          self._key += String.fromCharCode((self._byte << 4) + hexLower);
        else
          self._val += String.fromCharCode((self._byte << 4) + hexLower);
        self._byte = -2;
        self._lastPos = pos;
      }
      return pos;
    }
    function skipKeyBytes(self, chunk, pos, len) {
      if (self._bytesKey > self.fieldNameSizeLimit) {
        if (!self._keyTrunc) {
          if (self._lastPos < pos)
            self._key += chunk.latin1Slice(self._lastPos, pos - 1);
        }
        self._keyTrunc = true;
        for (; pos < len; ++pos) {
          const code = chunk[pos];
          if (code === 61 || code === 38)
            break;
          ++self._bytesKey;
        }
        self._lastPos = pos;
      }
      return pos;
    }
    function skipValBytes(self, chunk, pos, len) {
      if (self._bytesVal > self.fieldSizeLimit) {
        if (!self._valTrunc) {
          if (self._lastPos < pos)
            self._val += chunk.latin1Slice(self._lastPos, pos - 1);
        }
        self._valTrunc = true;
        for (; pos < len; ++pos) {
          if (chunk[pos] === 38)
            break;
          ++self._bytesVal;
        }
        self._lastPos = pos;
      }
      return pos;
    }
    var HEX_VALUES = [
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      10,
      11,
      12,
      13,
      14,
      15,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      10,
      11,
      12,
      13,
      14,
      15,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1
    ];
    module.exports = URLEncoded;
  }
});

// node_modules/busboy/lib/index.js
var require_lib = __commonJS({
  "node_modules/busboy/lib/index.js"(exports, module) {
    "use strict";
    var { parseContentType } = require_utils();
    function getInstance(cfg) {
      const headers = cfg.headers;
      const conType = parseContentType(headers["content-type"]);
      if (!conType)
        throw new Error("Malformed content type");
      for (const type of TYPES) {
        const matched = type.detect(conType);
        if (!matched)
          continue;
        const instanceCfg = {
          limits: cfg.limits,
          headers,
          conType,
          highWaterMark: void 0,
          fileHwm: void 0,
          defCharset: void 0,
          defParamCharset: void 0,
          preservePath: false
        };
        if (cfg.highWaterMark)
          instanceCfg.highWaterMark = cfg.highWaterMark;
        if (cfg.fileHwm)
          instanceCfg.fileHwm = cfg.fileHwm;
        instanceCfg.defCharset = cfg.defCharset;
        instanceCfg.defParamCharset = cfg.defParamCharset;
        instanceCfg.preservePath = cfg.preservePath;
        return new type(instanceCfg);
      }
      throw new Error(`Unsupported content type: ${headers["content-type"]}`);
    }
    var TYPES = [
      require_multipart(),
      require_urlencoded()
    ].filter(function(typemod) {
      return typeof typemod.detect === "function";
    });
    module.exports = (cfg) => {
      if (typeof cfg !== "object" || cfg === null)
        cfg = {};
      if (typeof cfg.headers !== "object" || cfg.headers === null || typeof cfg.headers["content-type"] !== "string") {
        throw new Error("Missing Content-Type");
      }
      return getInstance(cfg);
    };
  }
});

// node_modules/strtok3/lib/stream/Errors.js
var defaultMessages, EndOfStreamError, AbortError;
var init_Errors = __esm({
  "node_modules/strtok3/lib/stream/Errors.js"() {
    defaultMessages = "End-Of-Stream";
    EndOfStreamError = class extends Error {
      constructor() {
        super(defaultMessages);
        this.name = "EndOfStreamError";
      }
    };
    AbortError = class extends Error {
      constructor(message = "The operation was aborted") {
        super(message);
        this.name = "AbortError";
      }
    };
  }
});

// node_modules/strtok3/lib/AbortSignal.js
function throwIfAborted(signal) {
  if (signal?.aborted) {
    throw new AbortError();
  }
}
var init_AbortSignal = __esm({
  "node_modules/strtok3/lib/AbortSignal.js"() {
    init_Errors();
  }
});

// node_modules/strtok3/lib/BufferSizeError.js
function getMaxBufferSize(options) {
  const limit = options?.maxBufferSize ?? Number.POSITIVE_INFINITY;
  if (limit !== Number.POSITIVE_INFINITY && (!Number.isSafeInteger(limit) || limit <= 0)) {
    throw new RangeError("maxBufferSize must be a positive safe integer or Infinity");
  }
  return limit;
}
var BufferSizeError;
var init_BufferSizeError = __esm({
  "node_modules/strtok3/lib/BufferSizeError.js"() {
    BufferSizeError = class extends RangeError {
      /**
       * Create an error describing an allocation that exceeds the configured limit.
       * @param requestedSize - Requested buffer size in bytes
       * @param maxBufferSize - Configured maximum buffer size in bytes
       */
      constructor(requestedSize, maxBufferSize) {
        super(`Requested buffer size ${requestedSize} exceeds maxBufferSize ${maxBufferSize}`);
        this.requestedSize = requestedSize;
        this.maxBufferSize = maxBufferSize;
        this.name = "BufferSizeError";
      }
    };
  }
});

// node_modules/strtok3/lib/stream/AbstractStreamReader.js
var init_AbstractStreamReader = __esm({
  "node_modules/strtok3/lib/stream/AbstractStreamReader.js"() {
    init_Errors();
  }
});

// node_modules/strtok3/lib/stream/Deferred.js
var init_Deferred = __esm({
  "node_modules/strtok3/lib/stream/Deferred.js"() {
  }
});

// node_modules/strtok3/lib/stream/StreamReader.js
var init_StreamReader = __esm({
  "node_modules/strtok3/lib/stream/StreamReader.js"() {
    init_AbstractStreamReader();
    init_Deferred();
    init_Errors();
  }
});

// node_modules/strtok3/lib/stream/WebStreamReader.js
var init_WebStreamReader = __esm({
  "node_modules/strtok3/lib/stream/WebStreamReader.js"() {
    init_AbstractStreamReader();
  }
});

// node_modules/strtok3/lib/stream/WebStreamByobReader.js
var init_WebStreamByobReader = __esm({
  "node_modules/strtok3/lib/stream/WebStreamByobReader.js"() {
    init_WebStreamReader();
  }
});

// node_modules/strtok3/lib/stream/WebStreamDefaultReader.js
var init_WebStreamDefaultReader = __esm({
  "node_modules/strtok3/lib/stream/WebStreamDefaultReader.js"() {
    init_AbstractStreamReader();
    init_Errors();
  }
});

// node_modules/strtok3/lib/stream/WebStreamReaderFactory.js
var init_WebStreamReaderFactory = __esm({
  "node_modules/strtok3/lib/stream/WebStreamReaderFactory.js"() {
    init_WebStreamByobReader();
    init_WebStreamDefaultReader();
  }
});

// node_modules/strtok3/lib/stream/index.js
var init_stream = __esm({
  "node_modules/strtok3/lib/stream/index.js"() {
    init_Errors();
    init_StreamReader();
    init_WebStreamByobReader();
    init_WebStreamDefaultReader();
    init_WebStreamReaderFactory();
  }
});

// node_modules/strtok3/lib/AbstractTokenizer.js
var AbstractTokenizer;
var init_AbstractTokenizer = __esm({
  "node_modules/strtok3/lib/AbstractTokenizer.js"() {
    init_AbortSignal();
    init_BufferSizeError();
    init_stream();
    AbstractTokenizer = class {
      /**
       * Constructor
       * @param options Tokenizer options
       * @protected
       */
      constructor(options) {
        this.numBuffer = new Uint8Array(10);
        this.position = 0;
        this.maxBufferSize = getMaxBufferSize(options);
        throwIfAborted(options?.abortSignal);
        this.onClose = options?.onClose;
        if (options?.abortSignal) {
          this.addAbortListener(options.abortSignal, () => {
            void this.abort().catch(() => {
            });
          });
        }
      }
      addAbortListener(signal, listener) {
        this.abortSignal = signal;
        this.abortListener = listener;
        signal.addEventListener("abort", listener, { once: true });
      }
      removeAbortListener() {
        if (this.abortListener) {
          this.abortSignal?.removeEventListener("abort", this.abortListener);
        }
        this.abortSignal = void 0;
        this.abortListener = void 0;
      }
      /**
       * Read a token from the tokenizer-stream
       * @param token - The token to read
       * @param position - If provided, the desired position in the tokenizer-stream
       * @returns Promise with token data
       */
      async readToken(token, position = this.position) {
        this.validateTokenRead(token.len, position);
        const uint8Array = new Uint8Array(token.len);
        const len = await this.readBuffer(uint8Array, { position });
        if (len < token.len) {
          throw new EndOfStreamError();
        }
        return token.get(uint8Array, 0);
      }
      /**
       * Peek a token from the tokenizer-stream.
       * @param token - Token to peek from the tokenizer-stream.
       * @param position - Offset where to begin reading within the file. If position is null, data will be read from the current file position.
       * @returns Promise with token data
       */
      async peekToken(token, position = this.position) {
        const peekPosition = position ?? this.position;
        this.validateTokenRead(token.len, peekPosition, true);
        const uint8Array = new Uint8Array(token.len);
        const len = await this.peekBuffer(uint8Array, { position: peekPosition });
        if (len < token.len) {
          throw new EndOfStreamError();
        }
        return token.get(uint8Array, 0);
      }
      /**
       * Read a numeric token from the stream
       * @param token - Numeric token
       * @returns Promise with number
       */
      async readNumber(token) {
        const len = await this.readBuffer(this.numBuffer, { length: token.len });
        if (len < token.len) {
          throw new EndOfStreamError();
        }
        return token.get(this.numBuffer, 0);
      }
      /**
       * Read a numeric token from the stream
       * @param token - Numeric token
       * @returns Promise with number
       */
      async peekNumber(token) {
        const len = await this.peekBuffer(this.numBuffer, { length: token.len });
        if (len < token.len) {
          throw new EndOfStreamError();
        }
        return token.get(this.numBuffer, 0);
      }
      /**
       * Ignore number of bytes, advances the pointer in under tokenizer-stream.
       * @param length - Number of bytes to ignore.  Must be ≥ 0.
       * @return resolves the number of bytes ignored, equals length if this available, otherwise the number of bytes available
       */
      async ignore(length) {
        if (length < 0) {
          throw new RangeError("ignore length must be \u2265 0 bytes");
        }
        this.validateLength(length, "ignore length");
        this.validateLength(this.position + length, "end position");
        if (this.fileInfo.size !== void 0) {
          const bytesLeft = Math.max(0, this.fileInfo.size - this.position);
          if (length > bytesLeft) {
            this.position += bytesLeft;
            return bytesLeft;
          }
        }
        this.position += length;
        return length;
      }
      close() {
        if (!this.closePromise) {
          this.removeAbortListener();
          this.closePromise = Promise.resolve().then(() => this.closeOnce());
        }
        return this.closePromise;
      }
      /** Perform cleanup once, sharing completion and the first error across close calls. */
      async closeOnce() {
        await this.abort();
        await this.onClose?.();
      }
      /**
       * Validate a byte length or position before using it in buffer calculations.
       * @param value - Value that must be a non-negative safe integer
       * @param name - Label used in the validation error
       * @throws RangeError if the value is negative or not a safe integer
       */
      validateLength(value, name) {
        if (!Number.isSafeInteger(value) || value < 0) {
          throw new RangeError(`${name} must be a non-negative safe integer`);
        }
      }
      /**
       * Validate a requested buffer size against the configured allocation limit.
       * @param length - Requested buffer size in bytes
       * @throws RangeError if the length is negative or not a safe integer
       * @throws BufferSizeError if the length exceeds maxBufferSize
       */
      validateBufferSize(length) {
        this.validateLength(length, "buffer length");
        if (length > this.maxBufferSize) {
          throw new BufferSizeError(length, this.maxBufferSize);
        }
      }
      /**
       * Validate a token request before allocating a buffer or consuming input.
       * @param length - Token length in bytes
       * @param position - Byte offset where the token starts
       * @param peek - Whether to include skipped stream bytes in the lookahead limit
       * @throws RangeError if a length or position is negative or not a safe integer
       * @throws BufferSizeError if the token buffer or stream lookahead exceeds maxBufferSize
       * @throws Error if a stream request starts before the current position
       * @throws EndOfStreamError if the token extends beyond the known input size
       */
      validateTokenRead(length, position, peek = false) {
        this.validateBufferSize(length);
        this.validateLength(position, "position");
        this.validateLength(position + length, "end position");
        if (!this.supportsRandomAccess() && position < this.position) {
          throw new Error("`options.position` must be equal or greater than `tokenizer.position`");
        }
        if (peek && !this.supportsRandomAccess()) {
          this.validateBufferSize(length + position - this.position);
        }
        if (this.fileInfo.size !== void 0 && length > this.fileInfo.size - position) {
          throw new EndOfStreamError();
        }
      }
      /**
       * Apply defaults and validate buffer read or peek options.
       * @param uint8Array - Target buffer whose length is the default read length
       * @param options - Requested length, position and partial-read behavior
       * @returns Validated options with an explicit length, position and mayBeLess flag
       * @throws RangeError if a length or position is invalid, or the length exceeds the target buffer
       * @throws Error if a stream request starts before the current position
       */
      normalizeOptions(uint8Array, options) {
        const length = options?.length ?? uint8Array.length;
        const position = options?.position ?? this.position;
        this.validateLength(length, "length");
        this.validateLength(position, "position");
        this.validateLength(position + length, "end position");
        if (length > uint8Array.length) {
          throw new RangeError("length must not exceed the target buffer length");
        }
        if (!this.supportsRandomAccess() && position < this.position) {
          throw new Error("`options.position` must be equal or greater than `tokenizer.position`");
        }
        return { length, position, mayBeLess: options?.mayBeLess ?? false };
      }
      abort() {
        this.removeAbortListener();
        return Promise.resolve();
      }
    };
  }
});

// node_modules/strtok3/lib/BlobTokenizer.js
var init_BlobTokenizer = __esm({
  "node_modules/strtok3/lib/BlobTokenizer.js"() {
    init_AbstractTokenizer();
    init_stream();
  }
});

// node_modules/strtok3/lib/BufferTokenizer.js
var BufferTokenizer;
var init_BufferTokenizer = __esm({
  "node_modules/strtok3/lib/BufferTokenizer.js"() {
    init_AbstractTokenizer();
    init_stream();
    BufferTokenizer = class extends AbstractTokenizer {
      /**
       * Construct BufferTokenizer
       * @param uint8Array - Uint8Array to tokenize
       * @param options Tokenizer options
       */
      constructor(uint8Array, options) {
        super(options);
        this.uint8Array = uint8Array;
        this.fileInfo = { ...options?.fileInfo ?? {}, ...{ size: uint8Array.length } };
      }
      /**
       * Read buffer from tokenizer
       * @param uint8Array - Uint8Array to tokenize
       * @param options - Read behaviour options
       * @returns {Promise<number>}
       */
      async readBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        const bytesRead = await this.peekBuffer(uint8Array, normOptions);
        this.position = normOptions.position + bytesRead;
        return bytesRead;
      }
      /**
       * Peek (read ahead) buffer from tokenizer
       * @param uint8Array
       * @param options - Read behaviour options
       * @returns {Promise<number>}
       */
      async peekBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        const bytes2read = Math.max(0, Math.min(this.uint8Array.length - normOptions.position, normOptions.length));
        if (!normOptions.mayBeLess && bytes2read < normOptions.length) {
          throw new EndOfStreamError();
        }
        uint8Array.set(this.uint8Array.subarray(normOptions.position, normOptions.position + bytes2read));
        return bytes2read;
      }
      close() {
        return super.close();
      }
      supportsRandomAccess() {
        return true;
      }
      setPosition(position) {
        this.validateLength(position, "position");
        this.position = position;
      }
    };
  }
});

// node_modules/strtok3/lib/ReadStreamTokenizer.js
var init_ReadStreamTokenizer = __esm({
  "node_modules/strtok3/lib/ReadStreamTokenizer.js"() {
    init_AbstractTokenizer();
    init_stream();
  }
});

// node_modules/strtok3/lib/isRandomAccessTokenizer.js
function isRandomAccessTokenizer(tokenizer) {
  return tokenizer.supportsRandomAccess() && "setPosition" in tokenizer && typeof tokenizer.setPosition === "function" && typeof tokenizer.fileInfo.size === "number";
}
var init_isRandomAccessTokenizer = __esm({
  "node_modules/strtok3/lib/isRandomAccessTokenizer.js"() {
  }
});

// node_modules/strtok3/lib/TokenizerBoundaryError.js
var TokenizerBoundaryError;
var init_TokenizerBoundaryError = __esm({
  "node_modules/strtok3/lib/TokenizerBoundaryError.js"() {
    TokenizerBoundaryError = class extends RangeError {
      constructor(position, length, size) {
        super(`Range at position ${position} with length ${length} exceeds tokenizer view size ${size}`);
        this.position = position;
        this.length = length;
        this.size = size;
        this.name = "TokenizerBoundaryError";
      }
    };
  }
});

// node_modules/strtok3/lib/TokenizerView.js
function validateOffset(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative safe integer`);
  }
}
function createTokenizerView(source, length) {
  return isRandomAccessTokenizer(source) ? new RandomAccessTokenizerView(source, length) : new TokenizerView(source, length);
}
var TokenizerView, RandomAccessTokenizerView;
var init_TokenizerView = __esm({
  "node_modules/strtok3/lib/TokenizerView.js"() {
    init_isRandomAccessTokenizer();
    init_stream();
    init_TokenizerBoundaryError();
    TokenizerView = class _TokenizerView {
      constructor(source, size) {
        this.source = source;
        this.size = size;
        this.closed = false;
        this.closedPosition = 0;
        this.busy = false;
        validateOffset(size, "length");
        validateOffset(source.position, "source position");
        validateOffset(source.position + size, "end position");
        if (source instanceof _TokenizerView) {
          source.assertAvailable();
          source.translateRange(size, source.position);
        }
        this.start = source.position;
        this.fileInfo = { size };
      }
      get position() {
        return this.closed ? this.closedPosition : this.source.position - this.start;
      }
      get remaining() {
        return this.size - this.position;
      }
      supportsRandomAccess() {
        return false;
      }
      createView(length) {
        this.assertAvailable();
        return createTokenizerView(this, length);
      }
      async readBuffer(buffer, options) {
        return this.bufferOperation("readBuffer", buffer, options);
      }
      async peekBuffer(buffer, options) {
        return this.bufferOperation("peekBuffer", buffer, options);
      }
      async bufferOperation(method, buffer, options) {
        this.assertAvailable();
        const length = options?.length ?? buffer.length;
        const position = options?.position ?? this.position;
        const absolutePosition = this.translateRange(length, position);
        if (length > buffer.length) {
          throw new RangeError("length must not exceed the target buffer length");
        }
        return this.run(() => this.source[method](buffer, { ...options, length, position: absolutePosition }));
      }
      async readToken(token, position = this.position) {
        this.assertAvailable();
        const absolutePosition = this.translateRange(token.len, position);
        return this.run(() => this.source.readToken(token, absolutePosition));
      }
      async peekToken(token, position = this.position) {
        this.assertAvailable();
        const absolutePosition = this.translateRange(token.len, position ?? this.position);
        return this.run(() => this.source.peekToken(token, absolutePosition));
      }
      async readNumber(token) {
        this.assertAvailable();
        this.translateRange(token.len, this.position);
        return this.run(() => this.source.readNumber(token));
      }
      async peekNumber(token) {
        this.assertAvailable();
        this.translateRange(token.len, this.position);
        return this.run(() => this.source.peekNumber(token));
      }
      async ignore(length) {
        this.assertAvailable();
        this.translateRange(length, this.position);
        return this.run(() => this.source.ignore(length));
      }
      async consumeRemainder() {
        this.assertAvailable();
        const length = this.remaining;
        const end = this.translateRange(length, this.position) + length;
        return this.run(async () => {
          if (length === 0) {
            return 0;
          }
          if (isRandomAccessTokenizer(this.source)) {
            if (await this.source.peekBuffer(new Uint8Array(1), { position: end - 1 }) !== 1) {
              throw new EndOfStreamError();
            }
            this.source.setPosition(end);
          } else {
            const ignored = await this.source.ignore(length);
            if (ignored !== length) {
              throw new EndOfStreamError();
            }
          }
          return length;
        });
      }
      /** Release this view only. Never drain, close or abort the borrowed source. */
      async close() {
        if (this.closed) {
          return;
        }
        if (this.busy) {
          throw new Error("Cannot close a tokenizer view during an active operation");
        }
        this.closedPosition = this.position;
        this.closed = true;
      }
      /** Explicit cancellation propagates to the shared source and affects its other users. */
      async abort() {
        if (this.closed) {
          return;
        }
        try {
          await this.source.abort();
        } finally {
          this.closedPosition = this.position;
          this.closed = true;
        }
      }
      assertAvailable() {
        if (this.closed) {
          throw new Error("Tokenizer view is closed");
        }
        if (this.busy) {
          throw new Error("Tokenizer views require sequential operations");
        }
        if (this.source instanceof _TokenizerView) {
          this.source.assertAvailable();
        }
      }
      /** Validate the whole request before delegating or allowing a token allocation. */
      translateRange(length, position) {
        validateOffset(length, "length");
        validateOffset(position, "position");
        validateOffset(position + length, "end position");
        if (position > this.size || length > this.size - position) {
          throw new TokenizerBoundaryError(position, length, this.size);
        }
        if (!this.supportsRandomAccess() && position < this.position) {
          throw new Error("`options.position` must be equal or greater than `tokenizer.position`");
        }
        return this.start + position;
      }
      async run(operation) {
        this.busy = true;
        try {
          return await operation();
        } finally {
          this.busy = false;
        }
      }
    };
    RandomAccessTokenizerView = class extends TokenizerView {
      constructor(source, size) {
        super(source, size);
      }
      supportsRandomAccess() {
        return true;
      }
      setPosition(position) {
        this.assertAvailable();
        this.source.setPosition(this.translateRange(0, position));
      }
      createView(length) {
        this.assertAvailable();
        return createTokenizerView(this, length);
      }
    };
  }
});

// node_modules/strtok3/lib/TokenWriter.js
var init_TokenWriter = __esm({
  "node_modules/strtok3/lib/TokenWriter.js"() {
    init_BufferSizeError();
  }
});

// node_modules/strtok3/lib/core.js
function fromBuffer(uint8Array, options) {
  return new BufferTokenizer(uint8Array, options);
}
var init_core = __esm({
  "node_modules/strtok3/lib/core.js"() {
    init_AbortSignal();
    init_BlobTokenizer();
    init_BufferSizeError();
    init_BufferTokenizer();
    init_ReadStreamTokenizer();
    init_stream();
    init_AbstractTokenizer();
    init_BufferSizeError();
    init_isRandomAccessTokenizer();
    init_stream();
    init_TokenizerBoundaryError();
    init_TokenizerView();
    init_TokenWriter();
  }
});

// node_modules/strtok3/lib/NotRegularFileError.js
var NotRegularFileError;
var init_NotRegularFileError = __esm({
  "node_modules/strtok3/lib/NotRegularFileError.js"() {
    NotRegularFileError = class extends Error {
      constructor(path2) {
        super(`Not a regular file: ${path2}`);
        this.path = path2;
        this.name = "NotRegularFileError";
      }
    };
  }
});

// node_modules/strtok3/lib/FileTokenizer.js
import { constants } from "node:fs";
import fs, {} from "node:fs/promises";
var FileTokenizer;
var init_FileTokenizer = __esm({
  "node_modules/strtok3/lib/FileTokenizer.js"() {
    init_AbortSignal();
    init_AbstractTokenizer();
    init_BufferSizeError();
    init_NotRegularFileError();
    init_stream();
    FileTokenizer = class _FileTokenizer extends AbstractTokenizer {
      /**
       * Create tokenizer from provided file path
       * @param sourceFilePath File path
       * @param options Tokenizer options
       */
      static async fromFile(sourceFilePath, options) {
        getMaxBufferSize(options);
        throwIfAborted(options?.abortSignal);
        const flags = options?.regularFileOnly ? constants.O_RDONLY | constants.O_NONBLOCK : "r";
        const fileHandle = await fs.open(sourceFilePath, flags);
        try {
          const stat = await fileHandle.stat();
          if (options?.regularFileOnly && !stat.isFile()) {
            throw new NotRegularFileError(sourceFilePath);
          }
          return new _FileTokenizer(fileHandle, {
            ...options,
            fileInfo: { ...options?.fileInfo, path: sourceFilePath, size: stat.size }
          });
        } catch (error) {
          await fileHandle.close();
          throw error;
        }
      }
      constructor(fileHandle, options) {
        super(options);
        this.fileHandle = fileHandle;
        this.fileInfo = options.fileInfo;
      }
      /**
       * Read buffer from file
       * @param uint8Array - Uint8Array to write result to
       * @param options - Read behaviour options
       * @returns Promise number of bytes read
       */
      async readBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        this.position = normOptions.position;
        return this.readBufferAt(uint8Array, normOptions, true);
      }
      /**
       * Peek buffer from file
       * @param uint8Array - Uint8Array (or Buffer) to write data to
       * @param options - Read behaviour options
       * @returns Promise number of bytes read
       */
      async peekBuffer(uint8Array, options) {
        return this.readBufferAt(uint8Array, this.normalizeOptions(uint8Array, options), false);
      }
      /**
       * Fill requests across short file reads; only a zero-byte read establishes EOF.
       * Keep this policy below token decoding and independent of the size recorded at open.
       * mayBeLess tolerates EOF, not fragmentation; peeks never commit cursor progress.
       */
      async readBufferAt(uint8Array, options, advancePosition) {
        let bytesRead = 0;
        while (bytesRead < options.length) {
          const res = await this.fileHandle.read(uint8Array, bytesRead, options.length - bytesRead, options.position + bytesRead);
          bytesRead += res.bytesRead;
          if (advancePosition) {
            this.position += res.bytesRead;
          }
          if (res.bytesRead === 0) {
            break;
          }
        }
        if (!options.mayBeLess && bytesRead < options.length) {
          throw new EndOfStreamError();
        }
        return bytesRead;
      }
      async closeOnce() {
        await this.fileHandle.close();
        await super.closeOnce();
      }
      setPosition(position) {
        this.validateLength(position, "position");
        this.position = position;
      }
      supportsRandomAccess() {
        return true;
      }
    };
  }
});

// node_modules/strtok3/lib/index.js
var fromFile;
var init_lib = __esm({
  "node_modules/strtok3/lib/index.js"() {
    init_core();
    init_FileTokenizer();
    init_core();
    init_FileTokenizer();
    init_NotRegularFileError();
    fromFile = FileTokenizer.fromFile;
  }
});

// node_modules/music-metadata/lib/ParseError.js
var makeParseError, CouldNotDetermineFileTypeError, UnsupportedFileTypeError, UnexpectedFileContentError, FieldDecodingError, InternalParserError, makeUnexpectedFileContentError;
var init_ParseError = __esm({
  "node_modules/music-metadata/lib/ParseError.js"() {
    makeParseError = (name) => {
      return class ParseError extends Error {
        name;
        constructor(message) {
          super(message);
          this.name = name;
        }
      };
    };
    CouldNotDetermineFileTypeError = class extends makeParseError("CouldNotDetermineFileTypeError") {
    };
    UnsupportedFileTypeError = class extends makeParseError("UnsupportedFileTypeError") {
    };
    UnexpectedFileContentError = class extends makeParseError("UnexpectedFileContentError") {
      fileType;
      constructor(fileType, message) {
        super(message);
        this.fileType = fileType;
      }
      // Override toString to include file type information.
      toString() {
        return `${this.name} (FileType: ${this.fileType}): ${this.message}`;
      }
    };
    FieldDecodingError = class extends makeParseError("FieldDecodingError") {
    };
    InternalParserError = class extends makeParseError("InternalParserError") {
    };
    makeUnexpectedFileContentError = (fileType) => {
      return class extends UnexpectedFileContentError {
        constructor(message) {
          super(fileType, message);
        }
      };
    };
  }
});

// node_modules/music-metadata/lib/common/Allocation.js
function getMaxMemoryAllocation(options) {
  const limit = options.maxMemoryAllocation ?? defaultMaxMemoryAllocation;
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    throw new RangeError("maxMemoryAllocation must be a positive safe integer");
  }
  return limit;
}
function getMaxMetadataEntries(options) {
  const limit = options.maxMetadataEntries ?? defaultMaxMetadataEntries;
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    throw new RangeError("maxMetadataEntries must be a positive safe integer");
  }
  return limit;
}
function getMaxChapterCount(options) {
  const limit = options.maxChapterCount ?? defaultMaxChapterCount;
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    throw new RangeError("maxChapterCount must be a positive safe integer");
  }
  return limit;
}
function getTokenizerOptions(options, fileInfo) {
  return { maxBufferSize: getMaxMemoryAllocation(options), fileInfo };
}
function validateAllocation(length, options, makeError = allocationError) {
  if (!Number.isSafeInteger(length) || length < 0) {
    throw makeError(`Invalid allocation size: ${length}`);
  }
  const limit = getMaxMemoryAllocation(options);
  if (length > limit) {
    throw makeError(`Metadata size ${length} exceeds allocation limit ${limit} (buffering limit)`);
  }
}
function validateAvailableBytes(tokenizer, length, position) {
  if (tokenizer.fileInfo.size !== void 0 && length > tokenizer.fileInfo.size - position) {
    throw new EndOfStreamError();
  }
}
async function readBuffer(tokenizer, length, options, position = tokenizer.position, makeError = allocationError) {
  validateAllocation(length, options, makeError);
  validateAvailableBytes(tokenizer, length, position);
  if (!isRandomAccessTokenizer(tokenizer) && length > readChunkSize) {
    const chunks = [];
    for (let remaining = length; remaining > 0; ) {
      const chunk = new Uint8Array(Math.min(remaining, readChunkSize));
      const bytesRead = await tokenizer.readBuffer(chunk, { position });
      if (bytesRead !== chunk.length) {
        throw new EndOfStreamError();
      }
      chunks.push(chunk);
      remaining -= chunk.length;
      position += chunk.length;
    }
    const buffer2 = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      buffer2.set(chunk, offset);
      offset += chunk.length;
    }
    return buffer2;
  }
  const buffer = new Uint8Array(length);
  if (await tokenizer.readBuffer(buffer, { position }) !== length) {
    throw new EndOfStreamError();
  }
  return buffer;
}
async function readToken(tokenizer, token, options, position = tokenizer.position, makeError = allocationError) {
  validateAllocation(token.len, options, makeError);
  validateAvailableBytes(tokenizer, token.len, position);
  if (token.len <= readChunkSize) {
    return tokenizer.readToken(token, position);
  }
  return token.get(await readBuffer(tokenizer, token.len, options, position, makeError), 0);
}
var defaultMaxMemoryAllocation, defaultMaxMetadataEntries, defaultMaxChapterCount, readChunkSize, allocationError;
var init_Allocation = __esm({
  "node_modules/music-metadata/lib/common/Allocation.js"() {
    init_lib();
    init_ParseError();
    defaultMaxMemoryAllocation = 64 * 1024 * 1024;
    defaultMaxMetadataEntries = 1e5;
    defaultMaxChapterCount = 1e3;
    readChunkSize = 64 * 1024;
    allocationError = (message) => new UnexpectedFileContentError("metadata", message);
  }
});

// node_modules/@borewit/text-codec/lib/index.js
function utf8Decoder() {
  if (_utf8Decoder === void 0) {
    try {
      _utf8Decoder = typeof globalThis.TextDecoder === "undefined" ? null : new globalThis.TextDecoder("utf-8");
    } catch {
      _utf8Decoder = null;
    }
  }
  return _utf8Decoder !== null && _utf8Decoder !== void 0 ? _utf8Decoder : void 0;
}
function utf8Encoder() {
  if (_utf8Encoder === void 0) {
    try {
      _utf8Encoder = typeof globalThis.TextEncoder === "undefined" ? null : new globalThis.TextEncoder();
    } catch {
      _utf8Encoder = null;
    }
  }
  return _utf8Encoder !== null && _utf8Encoder !== void 0 ? _utf8Encoder : void 0;
}
function textDecode(bytes, encoding = "utf-8") {
  switch (encoding.toLowerCase()) {
    case "utf-8":
    case "utf8": {
      const dec = utf8Decoder();
      return dec ? dec.decode(bytes) : decodeUTF8(bytes);
    }
    case "utf-16le":
      return decodeUTF16LE(bytes);
    case "us-ascii":
    case "ascii":
      return decodeASCII(bytes);
    case "latin1":
    case "iso-8859-1":
      return decodeLatin1(bytes);
    case "windows-1252":
      return decodeWindows1252(bytes);
    default:
      throw new RangeError(`Encoding '${encoding}' not supported`);
  }
}
function textEncode(input = "", encoding = "utf-8") {
  switch (encoding.toLowerCase()) {
    case "utf-8":
    case "utf8": {
      const enc = utf8Encoder();
      return enc ? enc.encode(input) : encodeUTF8(input);
    }
    case "utf-16le":
      return encodeUTF16LE(input);
    case "us-ascii":
    case "ascii":
      return encodeASCII(input);
    case "latin1":
    case "iso-8859-1":
      return encodeLatin1(input);
    case "windows-1252":
      return encodeWindows1252(input);
    default:
      throw new RangeError(`Encoding '${encoding}' not supported`);
  }
}
function flushChunk(parts, chunk) {
  if (chunk.length === 0) {
    return;
  }
  parts.push(String.fromCharCode.apply(null, chunk));
  chunk.length = 0;
}
function pushCodeUnit(parts, chunk, codeUnit) {
  chunk.push(codeUnit);
  if (chunk.length >= CHUNK) {
    flushChunk(parts, chunk);
  }
}
function pushCodePoint(parts, chunk, cp) {
  if (cp <= 65535) {
    pushCodeUnit(parts, chunk, cp);
    return;
  }
  cp -= 65536;
  pushCodeUnit(parts, chunk, 55296 + (cp >> 10));
  pushCodeUnit(parts, chunk, 56320 + (cp & 1023));
}
function decodeUTF8(bytes) {
  const parts = [];
  const chunk = [];
  let i = 0;
  if (bytes.length >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191) {
    i = 3;
  }
  while (i < bytes.length) {
    const b1 = bytes[i];
    if (b1 <= 127) {
      pushCodeUnit(parts, chunk, b1);
      i++;
      continue;
    }
    if (b1 < 194 || b1 > 244) {
      pushCodeUnit(parts, chunk, REPLACEMENT);
      i++;
      continue;
    }
    const length = b1 <= 223 ? 2 : b1 <= 239 ? 3 : 4;
    let cp = b1 & 127 >> length;
    let lower = b1 === 224 ? 160 : b1 === 240 ? 144 : 128;
    let upper = b1 === 237 ? 159 : b1 === 244 ? 143 : 191;
    let consumed = 1;
    i++;
    while (consumed < length && i < bytes.length) {
      const next = bytes[i];
      if (next < lower || next > upper) {
        break;
      }
      cp = cp << 6 | next & 63;
      consumed++;
      i++;
      lower = 128;
      upper = 191;
    }
    pushCodePoint(parts, chunk, consumed === length ? cp : REPLACEMENT);
  }
  flushChunk(parts, chunk);
  return parts.join("");
}
function decodeUTF16LE(bytes) {
  const parts = [];
  const chunk = [];
  const len = bytes.length;
  let i = 0;
  if (len >= 2 && bytes[0] === 255 && bytes[1] === 254) {
    i = 2;
  }
  while (i + 1 < len) {
    const u1 = bytes[i] | bytes[i + 1] << 8;
    i += 2;
    if (u1 >= 55296 && u1 <= 56319) {
      if (i + 1 < len) {
        const u2 = bytes[i] | bytes[i + 1] << 8;
        if (u2 >= 56320 && u2 <= 57343) {
          pushCodeUnit(parts, chunk, u1);
          pushCodeUnit(parts, chunk, u2);
          i += 2;
        } else {
          pushCodeUnit(parts, chunk, REPLACEMENT);
        }
      } else {
        pushCodeUnit(parts, chunk, REPLACEMENT);
      }
      continue;
    }
    if (u1 >= 56320 && u1 <= 57343) {
      pushCodeUnit(parts, chunk, REPLACEMENT);
      continue;
    }
    pushCodeUnit(parts, chunk, u1);
  }
  if (i < len) {
    pushCodeUnit(parts, chunk, REPLACEMENT);
  }
  flushChunk(parts, chunk);
  return parts.join("");
}
function decodeASCII(bytes) {
  const parts = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const end = Math.min(bytes.length, i + CHUNK);
    const codes = new Array(end - i);
    for (let j = i, k = 0; j < end; j++, k++) {
      codes[k] = bytes[j] & 127;
    }
    parts.push(String.fromCharCode.apply(null, codes));
  }
  return parts.join("");
}
function decodeLatin1(bytes) {
  const parts = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const end = Math.min(bytes.length, i + CHUNK);
    const codes = new Array(end - i);
    for (let j = i, k = 0; j < end; j++, k++) {
      codes[k] = bytes[j];
    }
    parts.push(String.fromCharCode.apply(null, codes));
  }
  return parts.join("");
}
function decodeWindows1252(bytes) {
  const parts = [];
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    const extra = b >= 128 && b <= 159 ? WINDOWS_1252_EXTRA[b] : void 0;
    out += extra !== null && extra !== void 0 ? extra : String.fromCharCode(b);
    if (out.length >= CHUNK) {
      parts.push(out);
      out = "";
    }
  }
  if (out) {
    parts.push(out);
  }
  return parts.join("");
}
function encodeUTF8(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) {
    let cp = str.charCodeAt(i);
    if (cp >= 55296 && cp <= 56319) {
      if (i + 1 < str.length) {
        const lo = str.charCodeAt(i + 1);
        if (lo >= 56320 && lo <= 57343) {
          cp = 65536 + (cp - 55296 << 10) + (lo - 56320);
          i++;
        } else {
          cp = REPLACEMENT;
        }
      } else {
        cp = REPLACEMENT;
      }
    } else if (cp >= 56320 && cp <= 57343) {
      cp = REPLACEMENT;
    }
    if (cp < 128) {
      out.push(cp);
    } else if (cp < 2048) {
      out.push(192 | cp >> 6, 128 | cp & 63);
    } else if (cp < 65536) {
      out.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
    } else {
      out.push(240 | cp >> 18, 128 | cp >> 12 & 63, 128 | cp >> 6 & 63, 128 | cp & 63);
    }
  }
  return new Uint8Array(out);
}
function encodeUTF16LE(str) {
  const units = [];
  for (let i = 0; i < str.length; i++) {
    const u = str.charCodeAt(i);
    if (u >= 55296 && u <= 56319) {
      if (i + 1 < str.length) {
        const lo = str.charCodeAt(i + 1);
        if (lo >= 56320 && lo <= 57343) {
          units.push(u, lo);
          i++;
        } else {
          units.push(REPLACEMENT);
        }
      } else {
        units.push(REPLACEMENT);
      }
      continue;
    }
    if (u >= 56320 && u <= 57343) {
      units.push(REPLACEMENT);
      continue;
    }
    units.push(u);
  }
  const out = new Uint8Array(units.length * 2);
  for (let i = 0; i < units.length; i++) {
    const code = units[i];
    const o = i * 2;
    out[o] = code & 255;
    out[o + 1] = code >>> 8;
  }
  return out;
}
function encodeASCII(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 127;
  }
  return out;
}
function encodeLatin1(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 255;
  }
  return out;
}
function encodeWindows1252(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const code = ch.charCodeAt(0);
    if (WINDOWS_1252_REVERSE[ch] !== void 0) {
      out[i] = WINDOWS_1252_REVERSE[ch];
      continue;
    }
    if (code >= 0 && code <= 127 || code >= 160 && code <= 255) {
      out[i] = code;
      continue;
    }
    out[i] = 63;
  }
  return out;
}
var WINDOWS_1252_EXTRA, WINDOWS_1252_REVERSE, _utf8Decoder, _utf8Encoder, CHUNK, REPLACEMENT;
var init_lib2 = __esm({
  "node_modules/@borewit/text-codec/lib/index.js"() {
    WINDOWS_1252_EXTRA = {
      128: "\u20AC",
      130: "\u201A",
      131: "\u0192",
      132: "\u201E",
      133: "\u2026",
      134: "\u2020",
      135: "\u2021",
      136: "\u02C6",
      137: "\u2030",
      138: "\u0160",
      139: "\u2039",
      140: "\u0152",
      142: "\u017D",
      145: "\u2018",
      146: "\u2019",
      147: "\u201C",
      148: "\u201D",
      149: "\u2022",
      150: "\u2013",
      151: "\u2014",
      152: "\u02DC",
      153: "\u2122",
      154: "\u0161",
      155: "\u203A",
      156: "\u0153",
      158: "\u017E",
      159: "\u0178"
    };
    WINDOWS_1252_REVERSE = {};
    for (const [code, char] of Object.entries(WINDOWS_1252_EXTRA)) {
      WINDOWS_1252_REVERSE[char] = Number.parseInt(code, 10);
    }
    CHUNK = 32 * 1024;
    REPLACEMENT = 65533;
  }
});

// node_modules/ieee754/index.js
var require_ieee754 = __commonJS({
  "node_modules/ieee754/index.js"(exports) {
    exports.read = function(buffer, offset, isLE, mLen, nBytes) {
      var e, m;
      var eLen = nBytes * 8 - mLen - 1;
      var eMax = (1 << eLen) - 1;
      var eBias = eMax >> 1;
      var nBits = -7;
      var i = isLE ? nBytes - 1 : 0;
      var d = isLE ? -1 : 1;
      var s = buffer[offset + i];
      i += d;
      e = s & (1 << -nBits) - 1;
      s >>= -nBits;
      nBits += eLen;
      for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {
      }
      m = e & (1 << -nBits) - 1;
      e >>= -nBits;
      nBits += mLen;
      for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {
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
    exports.write = function(buffer, value, offset, isLE, mLen, nBytes) {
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
      for (; mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
      }
      e = e << mLen | m;
      eLen += mLen;
      for (; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
      }
      buffer[offset + i - d] |= s * 128;
    };
  }
});

// node_modules/token-types/dist/lib/index.js
var lib_exports = {};
__export(lib_exports, {
  AnsiStringType: () => AnsiStringType,
  Float16_BE: () => Float16_BE,
  Float16_LE: () => Float16_LE,
  Float32_BE: () => Float32_BE,
  Float32_LE: () => Float32_LE,
  Float64_BE: () => Float64_BE,
  Float64_LE: () => Float64_LE,
  Float80_BE: () => Float80_BE,
  Float80_LE: () => Float80_LE,
  INT16_BE: () => INT16_BE,
  INT16_LE: () => INT16_LE,
  INT24_BE: () => INT24_BE,
  INT24_LE: () => INT24_LE,
  INT32_BE: () => INT32_BE,
  INT32_LE: () => INT32_LE,
  INT64_BE: () => INT64_BE,
  INT64_LE: () => INT64_LE,
  INT8: () => INT8,
  IgnoreType: () => IgnoreType,
  StringType: () => StringType,
  UINT16_BE: () => UINT16_BE,
  UINT16_LE: () => UINT16_LE,
  UINT24_BE: () => UINT24_BE,
  UINT24_LE: () => UINT24_LE,
  UINT32_BE: () => UINT32_BE,
  UINT32_LE: () => UINT32_LE,
  UINT64_BE: () => UINT64_BE,
  UINT64_LE: () => UINT64_LE,
  UINT8: () => UINT8,
  Uint8ArrayType: () => Uint8ArrayType
});
function dv(array) {
  return new DataView(array.buffer, array.byteOffset);
}
var ieee754, UINT8, UINT16_LE, UINT16_BE, UINT24_LE, UINT24_BE, UINT32_LE, UINT32_BE, INT8, INT16_BE, INT16_LE, INT24_LE, INT24_BE, INT32_BE, INT32_LE, UINT64_LE, INT64_LE, UINT64_BE, INT64_BE, Float16_BE, Float16_LE, Float32_BE, Float32_LE, Float64_BE, Float64_LE, Float80_BE, Float80_LE, IgnoreType, Uint8ArrayType, StringType, AnsiStringType;
var init_lib3 = __esm({
  "node_modules/token-types/dist/lib/index.js"() {
    init_lib2();
    ieee754 = __toESM(require_ieee754(), 1);
    UINT8 = {
      len: 1,
      get(array, offset) {
        return dv(array).getUint8(offset);
      },
      put(array, offset, value) {
        dv(array).setUint8(offset, value);
        return offset + 1;
      }
    };
    UINT16_LE = {
      len: 2,
      get(array, offset) {
        return dv(array).getUint16(offset, true);
      },
      put(array, offset, value) {
        dv(array).setUint16(offset, value, true);
        return offset + 2;
      }
    };
    UINT16_BE = {
      len: 2,
      get(array, offset) {
        return dv(array).getUint16(offset);
      },
      put(array, offset, value) {
        dv(array).setUint16(offset, value);
        return offset + 2;
      }
    };
    UINT24_LE = {
      len: 3,
      get(array, offset) {
        const dataView = dv(array);
        return dataView.getUint8(offset) + (dataView.getUint16(offset + 1, true) << 8);
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint8(offset, value & 255);
        dataView.setUint16(offset + 1, value >> 8, true);
        return offset + 3;
      }
    };
    UINT24_BE = {
      len: 3,
      get(array, offset) {
        const dataView = dv(array);
        return (dataView.getUint16(offset) << 8) + dataView.getUint8(offset + 2);
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint16(offset, value >> 8);
        dataView.setUint8(offset + 2, value & 255);
        return offset + 3;
      }
    };
    UINT32_LE = {
      len: 4,
      get(array, offset) {
        return dv(array).getUint32(offset, true);
      },
      put(array, offset, value) {
        dv(array).setUint32(offset, value, true);
        return offset + 4;
      }
    };
    UINT32_BE = {
      len: 4,
      get(array, offset) {
        return dv(array).getUint32(offset);
      },
      put(array, offset, value) {
        dv(array).setUint32(offset, value);
        return offset + 4;
      }
    };
    INT8 = {
      len: 1,
      get(array, offset) {
        return dv(array).getInt8(offset);
      },
      put(array, offset, value) {
        dv(array).setInt8(offset, value);
        return offset + 1;
      }
    };
    INT16_BE = {
      len: 2,
      get(array, offset) {
        return dv(array).getInt16(offset);
      },
      put(array, offset, value) {
        dv(array).setInt16(offset, value);
        return offset + 2;
      }
    };
    INT16_LE = {
      len: 2,
      get(array, offset) {
        return dv(array).getInt16(offset, true);
      },
      put(array, offset, value) {
        dv(array).setInt16(offset, value, true);
        return offset + 2;
      }
    };
    INT24_LE = {
      len: 3,
      get(array, offset) {
        const unsigned = UINT24_LE.get(array, offset);
        return unsigned > 8388607 ? unsigned - 16777216 : unsigned;
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint8(offset, value & 255);
        dataView.setUint16(offset + 1, value >> 8, true);
        return offset + 3;
      }
    };
    INT24_BE = {
      len: 3,
      get(array, offset) {
        const unsigned = UINT24_BE.get(array, offset);
        return unsigned > 8388607 ? unsigned - 16777216 : unsigned;
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint16(offset, value >> 8);
        dataView.setUint8(offset + 2, value & 255);
        return offset + 3;
      }
    };
    INT32_BE = {
      len: 4,
      get(array, offset) {
        return dv(array).getInt32(offset);
      },
      put(array, offset, value) {
        dv(array).setInt32(offset, value);
        return offset + 4;
      }
    };
    INT32_LE = {
      len: 4,
      get(array, offset) {
        return dv(array).getInt32(offset, true);
      },
      put(array, offset, value) {
        dv(array).setInt32(offset, value, true);
        return offset + 4;
      }
    };
    UINT64_LE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigUint64(offset, true);
      },
      put(array, offset, value) {
        dv(array).setBigUint64(offset, value, true);
        return offset + 8;
      }
    };
    INT64_LE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigInt64(offset, true);
      },
      put(array, offset, value) {
        dv(array).setBigInt64(offset, value, true);
        return offset + 8;
      }
    };
    UINT64_BE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigUint64(offset);
      },
      put(array, offset, value) {
        dv(array).setBigUint64(offset, value);
        return offset + 8;
      }
    };
    INT64_BE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigInt64(offset);
      },
      put(array, offset, value) {
        dv(array).setBigInt64(offset, value);
        return offset + 8;
      }
    };
    Float16_BE = {
      len: 2,
      get(dataView, offset) {
        return ieee754.read(dataView, offset, false, 10, this.len);
      },
      put(dataView, offset, value) {
        ieee754.write(dataView, value, offset, false, 10, this.len);
        return offset + this.len;
      }
    };
    Float16_LE = {
      len: 2,
      get(array, offset) {
        return ieee754.read(array, offset, true, 10, this.len);
      },
      put(array, offset, value) {
        ieee754.write(array, value, offset, true, 10, this.len);
        return offset + this.len;
      }
    };
    Float32_BE = {
      len: 4,
      get(array, offset) {
        return dv(array).getFloat32(offset);
      },
      put(array, offset, value) {
        dv(array).setFloat32(offset, value);
        return offset + 4;
      }
    };
    Float32_LE = {
      len: 4,
      get(array, offset) {
        return dv(array).getFloat32(offset, true);
      },
      put(array, offset, value) {
        dv(array).setFloat32(offset, value, true);
        return offset + 4;
      }
    };
    Float64_BE = {
      len: 8,
      get(array, offset) {
        return dv(array).getFloat64(offset);
      },
      put(array, offset, value) {
        dv(array).setFloat64(offset, value);
        return offset + 8;
      }
    };
    Float64_LE = {
      len: 8,
      get(array, offset) {
        return dv(array).getFloat64(offset, true);
      },
      put(array, offset, value) {
        dv(array).setFloat64(offset, value, true);
        return offset + 8;
      }
    };
    Float80_BE = {
      len: 10,
      get(array, offset) {
        return ieee754.read(array, offset, false, 63, this.len);
      },
      put(array, offset, value) {
        ieee754.write(array, value, offset, false, 63, this.len);
        return offset + this.len;
      }
    };
    Float80_LE = {
      len: 10,
      get(array, offset) {
        return ieee754.read(array, offset, true, 63, this.len);
      },
      put(array, offset, value) {
        ieee754.write(array, value, offset, true, 63, this.len);
        return offset + this.len;
      }
    };
    IgnoreType = class {
      /**
       * @param len number of bytes to ignore
       */
      constructor(len) {
        this.len = len;
      }
      get(_array, _off) {
      }
    };
    Uint8ArrayType = class {
      constructor(len) {
        this.len = len;
      }
      get(array, offset) {
        return array.subarray(offset, offset + this.len);
      }
      put(array, offset, value) {
        if (value.length !== this.len) {
          throw new RangeError(`Expected a value of ${this.len} byte(s), got ${value.length}`);
        }
        array.set(value, offset);
        return offset + this.len;
      }
    };
    StringType = class {
      constructor(len, encoding) {
        this.len = len;
        this.encoding = encoding;
      }
      get(data, offset = 0) {
        const bytes = data.subarray(offset, offset + this.len);
        return textDecode(bytes, this.encoding);
      }
      put(array, offset, value) {
        const bytes = textEncode(value, this.encoding);
        if (bytes.length !== this.len) {
          throw new RangeError(`Expected an encoded value of ${this.len} byte(s), got ${bytes.length}`);
        }
        array.set(bytes, offset);
        return offset + this.len;
      }
    };
    AnsiStringType = class extends StringType {
      constructor(len) {
        super(len, "windows-1252");
      }
    };
  }
});

// node_modules/music-metadata/lib/common/Util.js
function orderTags(nativeTags) {
  const tags = /* @__PURE__ */ Object.create(null);
  for (const { id, value } of nativeTags) {
    (tags[id] ||= []).push(value);
  }
  return tags;
}
function toNativeTyped(native) {
  const typed = /* @__PURE__ */ Object.create(null);
  for (const [format, tags] of Object.entries(native)) {
    typed[format] = orderTags(tags);
  }
  return typed;
}
function getBit(buf, off, bit) {
  return (buf[off] & 1 << bit) !== 0;
}
function findZero(uint8Array, encoding) {
  const len = uint8Array.length;
  if (encoding === "utf-16le" || encoding === "utf-16be") {
    for (let i = 0; i + 1 < len; i += 2) {
      if (uint8Array[i] === 0 && uint8Array[i + 1] === 0) {
        return i;
      }
    }
    return len;
  }
  for (let i = 0; i < len; i++) {
    if (uint8Array[i] === 0) {
      return i;
    }
  }
  return len;
}
function trimRightNull(x) {
  const pos0 = x.indexOf("\0");
  return pos0 === -1 ? x : x.substring(0, pos0);
}
function splitText(text, separator, context, validateCount, { keepEmpty = false } = {}) {
  if (separator.length === 0) {
    throw new RangeError("Text separator must not be empty");
  }
  let count = 0;
  let start = 0;
  for (let end = text.indexOf(separator); end >= 0; end = text.indexOf(separator, start)) {
    if (keepEmpty || end > start) {
      ++count;
    }
    start = end + separator.length;
  }
  if (keepEmpty || start < text.length) {
    ++count;
  }
  validateCount(Math.max(count, 1), context);
  const values = [];
  start = 0;
  for (let end = text.indexOf(separator); end >= 0; end = text.indexOf(separator, start)) {
    if (keepEmpty || end > start) {
      values.push(text.slice(start, end));
    }
    start = end + separator.length;
  }
  if (keepEmpty || start < text.length) {
    values.push(text.slice(start));
  } else if (values.length === 0) {
    values.push("");
  }
  return values;
}
function swapBytes(uint8Array) {
  const l = uint8Array.length;
  if ((l & 1) !== 0) {
    throw new FieldDecodingError("Buffer length must be even");
  }
  for (let i = 0; i < l; i += 2) {
    const a = uint8Array[i];
    uint8Array[i] = uint8Array[i + 1];
    uint8Array[i + 1] = a;
  }
  return uint8Array;
}
function decodeString(uint8Array, encoding) {
  if (uint8Array[0] === 255 && uint8Array[1] === 254) {
    return decodeString(uint8Array.subarray(2), encoding);
  }
  if (encoding === "utf-16le" && uint8Array[0] === 254 && uint8Array[1] === 255) {
    if ((uint8Array.length & 1) !== 0) {
      throw new FieldDecodingError("Expected even number of octets for 16-bit unicode string");
    }
    return decodeString(swapBytes(uint8Array), encoding);
  }
  if (encoding === "utf-16be") {
    if ((uint8Array.length & 1) !== 0) {
      throw new FieldDecodingError("Expected even number of octets for 16-bit unicode string");
    }
    return new StringType(uint8Array.length, "utf-16le").get(swapBytes(Uint8Array.from(uint8Array)), 0);
  }
  return new StringType(uint8Array.length, encoding).get(uint8Array, 0);
}
function stripNulls(str) {
  str = str.replace(/^\x00+/g, "");
  str = str.replace(/\x00+$/g, "");
  return str;
}
function getBitAllignedNumber(source, byteOffset, bitOffset, len) {
  const byteOff = byteOffset + ~~(bitOffset / 8);
  const bitOff = bitOffset % 8;
  const value = source[byteOff] & 255 >> bitOff;
  const bitsLeft = len + bitOff - 8;
  if (bitsLeft <= 0) {
    return value >> -bitsLeft;
  }
  return value << bitsLeft | getBitAllignedNumber(source, byteOff + 1, 0, bitsLeft);
}
function isBitSet(source, byteOffset, bitOffset) {
  return getBitAllignedNumber(source, byteOffset, bitOffset, 1) === 1;
}
function a2hex(str) {
  const arr = [];
  for (let i = 0, l = str.length; i < l; i++) {
    const hex = Number(str.charCodeAt(i)).toString(16);
    arr.push(hex.length === 1 ? `0${hex}` : hex);
  }
  return arr.join(" ");
}
function ratioToDb(ratio) {
  return 10 * Math.log10(ratio);
}
function dbToRatio(dB) {
  return 10 ** (dB / 10);
}
function toRatio(value) {
  const match = value.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(dB)?$/i);
  if (!match) {
    return;
  }
  const number = Number(match[1]);
  if (!Number.isFinite(number)) {
    return;
  }
  const ratio = match[2] ? dbToRatio(number) : number;
  if (!Number.isFinite(ratio) || ratio < 0) {
    return;
  }
  return { dB: match[2] ? number : ratioToDb(ratio), ratio };
}
function decodeUintBE(uint8Array) {
  if (uint8Array.length === 0) {
    throw new FieldDecodingError("decodeUintBE: empty Uint8Array");
  }
  let value = 0;
  for (const byte of uint8Array) {
    value = value * 256 + byte;
    if (!Number.isSafeInteger(value)) {
      throw new FieldDecodingError("decodeUintBE: value exceeds Number.MAX_SAFE_INTEGER");
    }
  }
  return value;
}
function uint8ArrayToHex(uint8Array) {
  let hex = "";
  for (const byte of uint8Array) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}
var init_Util = __esm({
  "node_modules/music-metadata/lib/common/Util.js"() {
    init_lib3();
    init_ParseError();
  }
});

// node_modules/music-metadata/lib/common/FourCC.js
var validFourCC, FourCcToken;
var init_FourCC = __esm({
  "node_modules/music-metadata/lib/common/FourCC.js"() {
    init_lib2();
    init_ParseError();
    init_Util();
    validFourCC = /^[\x21-\x7e©][\x20-\x7e\x00()]{3}/;
    FourCcToken = {
      len: 4,
      get: (buf, off) => {
        const id = textDecode(buf.subarray(off, off + FourCcToken.len), "latin1");
        if (!id.match(validFourCC)) {
          throw new FieldDecodingError(`FourCC contains invalid characters: ${a2hex(id)} "${id}"`);
        }
        return id;
      },
      put: (buffer, offset, id) => {
        const str = textEncode(id, "latin1");
        if (str.length !== 4) {
          throw new InternalParserError("Invalid length");
        }
        buffer.set(str, offset);
        return offset + 4;
      }
    };
  }
});

// node_modules/music-metadata/lib/apev2/APEv2Token.js
function parseTagFlags(flags) {
  return {
    containsHeader: isBitSet2(flags, 31),
    containsFooter: isBitSet2(flags, 30),
    isHeader: isBitSet2(flags, 29),
    readOnly: isBitSet2(flags, 0),
    dataType: (flags & 6) >> 1
  };
}
function isBitSet2(num, bit) {
  return (num & 1 << bit) !== 0;
}
var DataType, DescriptorParser, Header, TagFooter, TagItemHeader;
var init_APEv2Token = __esm({
  "node_modules/music-metadata/lib/apev2/APEv2Token.js"() {
    init_lib3();
    init_FourCC();
    DataType = {
      text_utf8: 0,
      binary: 1,
      external_info: 2,
      reserved: 3
    };
    DescriptorParser = {
      len: 52,
      get: (buf, off) => {
        return {
          // should equal 'MAC '
          ID: FourCcToken.get(buf, off),
          // versionIndex number * 1000 (3.81 = 3810) (remember that 4-byte alignment causes this to take 4-bytes)
          version: UINT32_LE.get(buf, off + 4) / 1e3,
          // the number of descriptor bytes (allows later expansion of this header)
          descriptorBytes: UINT32_LE.get(buf, off + 8),
          // the number of header APE_HEADER bytes
          headerBytes: UINT32_LE.get(buf, off + 12),
          // the number of header APE_HEADER bytes
          seekTableBytes: UINT32_LE.get(buf, off + 16),
          // the number of header data bytes (from original file)
          headerDataBytes: UINT32_LE.get(buf, off + 20),
          // the number of bytes of APE frame data
          apeFrameDataBytes: UINT32_LE.get(buf, off + 24),
          // the high order number of APE frame data bytes
          apeFrameDataBytesHigh: UINT32_LE.get(buf, off + 28),
          // the terminating data of the file (not including tag data)
          terminatingDataBytes: UINT32_LE.get(buf, off + 32),
          // the MD5 hash of the file (see notes for usage... it's a little tricky)
          fileMD5: new Uint8ArrayType(16).get(buf, off + 36)
        };
      }
    };
    Header = {
      len: 24,
      get: (buf, off) => {
        return {
          // the compression level (see defines I.E. COMPRESSION_LEVEL_FAST)
          compressionLevel: UINT16_LE.get(buf, off),
          // any format flags (for future use)
          formatFlags: UINT16_LE.get(buf, off + 2),
          // the number of audio blocks in one frame
          blocksPerFrame: UINT32_LE.get(buf, off + 4),
          // the number of audio blocks in the final frame
          finalFrameBlocks: UINT32_LE.get(buf, off + 8),
          // the total number of frames
          totalFrames: UINT32_LE.get(buf, off + 12),
          // the bits per sample (typically 16)
          bitsPerSample: UINT16_LE.get(buf, off + 16),
          // the number of channels (1 or 2)
          channel: UINT16_LE.get(buf, off + 18),
          // the sample rate (typically 44100)
          sampleRate: UINT32_LE.get(buf, off + 20)
        };
      }
    };
    TagFooter = {
      len: 32,
      get: (buf, off) => {
        return {
          // should equal 'APETAGEX'
          ID: new StringType(8, "ascii").get(buf, off),
          // equals CURRENT_APE_TAG_VERSION
          version: UINT32_LE.get(buf, off + 8),
          // the complete size of the tag, including this footer (excludes header)
          size: UINT32_LE.get(buf, off + 12),
          // the number of fields in the tag
          fields: UINT32_LE.get(buf, off + 16),
          // reserved for later use (must be zero),
          flags: parseTagFlags(UINT32_LE.get(buf, off + 20))
        };
      }
    };
    TagItemHeader = {
      len: 8,
      get: (buf, off) => {
        return {
          // Length of assigned value in bytes
          size: UINT32_LE.get(buf, off),
          // reserved for later use (must be zero),
          flags: parseTagFlags(UINT32_LE.get(buf, off + 4))
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/common/MediaFileType.js
function matches(data, signature, offset = 0) {
  if (offset + signature.length > data.length) {
    return false;
  }
  for (let index = 0; index < signature.length; ++index) {
    const byte = typeof signature === "string" ? signature.charCodeAt(index) : signature[index];
    if (data[offset + index] !== byte) {
      return false;
    }
  }
  return true;
}
function getFileTypeBoxSize(data) {
  return matches(data, "ftyp", 4) ? data[0] * 16777216 + data[1] * 65536 + data[2] * 256 + data[3] : 0;
}
function detectFixedImageSignature(data) {
  if (matches(data, [255, 216, 255])) {
    return "image/jpeg";
  }
  if (matches(data, [137, 80, 78, 71, 13, 10, 26, 10])) {
    return "image/png";
  }
  if (matches(data, "GIF87a") || matches(data, "GIF89a")) {
    return "image/gif";
  }
  if (matches(data, "RIFF") && matches(data, "WEBP", 8)) {
    return "image/webp";
  }
  if (matches(data, "BM")) {
    return "image/bmp";
  }
  if (matches(data, [73, 73, 42, 0]) || matches(data, [77, 77, 0, 42])) {
    return "image/tiff";
  }
}
function detectImageType(data) {
  if (matches(data, "ftyp", 4)) {
    if (matches(data, "avif", 8) || matches(data, "avis", 8)) {
      return "image/avif";
    }
    const end = Math.min(getFileTypeBoxSize(data), data.length);
    for (let offset = 16; offset + 4 <= end; offset += 4) {
      if (matches(data, "avif", offset) || matches(data, "avis", offset)) {
        return "image/avif";
      }
    }
  }
  return detectFixedImageSignature(data);
}
async function skipPostId3Zeros(tokenizer) {
  let probe = new Uint8Array(2048);
  while (true) {
    let length;
    try {
      length = await tokenizer.peekBuffer(probe, { mayBeLess: true });
    } catch (error) {
      if (!(error instanceof BufferSizeError) || error.maxBufferSize >= probe.length) {
        throw error;
      }
      probe = probe.subarray(0, error.maxBufferSize);
      continue;
    }
    if (length === 0 || probe[0] !== 0) {
      return;
    }
    const header = probe.subarray(0, length);
    const firstNonzero = header.findIndex((byte) => byte !== 0);
    await tokenizer.ignore(firstNonzero < 0 ? length : firstNonzero);
    if (firstNonzero >= 0) {
      return;
    }
  }
}
async function detectMediaType(tokenizer, maxBufferSize) {
  const probe = new Uint8Array(Math.min(mediaTypeProbeLength, maxBufferSize));
  const length = await tokenizer.peekBuffer(probe, { mayBeLess: true });
  if (length === 0) {
    return null;
  }
  const header = probe.subarray(0, length);
  const type = detectMediaSignature(header, 0);
  if (type) {
    return { type };
  }
  const mimeType = detectImageType(header);
  if (mimeType) {
    throw new UnsupportedFileTypeError(`Guessed MIME-type not supported: ${mimeType}`);
  }
  return { fallbackType: detectMediaSignature(header) };
}
function detectMediaSignature(data, maxLeadingJunkBytes = 10) {
  if (matches(data, "ID3")) {
    return "id3v2";
  }
  if (matches(data, apeTagPreamble)) {
    return "ape-tag";
  }
  if (matches(data, "fLaC")) {
    return "flac";
  }
  if (matches(data, "OggS")) {
    return "ogg";
  }
  if (matches(data, "RIFF") && matches(data, "WAVE", 8)) {
    return "riff";
  }
  if (matches(data, "FORM") && (matches(data, "AIFF", 8) || matches(data, "AIFC", 8))) {
    return "aiff";
  }
  if (matches(data, "MAC ")) {
    return "apev2";
  }
  if (matches(data, "wvpk")) {
    return "wavpack";
  }
  if (matches(data, "MPCK") || matches(data, "MP+")) {
    return "musepack";
  }
  if (matches(data, "DSD ")) {
    return "dsf";
  }
  if (matches(data, "FRM8") && matches(data, "DSD ", 12)) {
    return "dsdiff";
  }
  if (matches(data, "caff")) {
    return "caf";
  }
  if (matches(data, [48, 38, 178, 117, 142, 102, 207, 17, 166, 217, 0, 170, 0, 98, 206, 108])) {
    return "asf";
  }
  if (matches(data, [26, 69, 223, 163])) {
    return "matroska";
  }
  if (matches(data, "ftyp", 4)) {
    if (data.length < 12) {
      return;
    }
    if (["avif", "avis", "heic", "heix", "hevc", "hevx", "mif1", "msf1"].some((brand) => matches(data, brand, 8))) {
      return;
    }
    return "mp4";
  }
  if (data.length >= 8 && isoBoxTypes.some((atom) => matches(data, atom, 4))) {
    return "mp4";
  }
  for (let offset = 0; offset <= maxLeadingJunkBytes && offset + 4 <= data.length; ++offset) {
    if (data[offset] !== 255) {
      continue;
    }
    const second = data[offset + 1];
    const third = data[offset + 2];
    if ((second & 246) === 240 && (third & 60) < 52) {
      return "adts";
    }
    if ((second & 224) === 224 && (second & 24) !== 8 && (second & 6) !== 0 && (third & 240) !== 240 && (third & 12) !== 12) {
      return "mpeg";
    }
  }
}
var mediaTypeProbeLength, apeTagPreamble, isoBoxTypes;
var init_MediaFileType = __esm({
  "node_modules/music-metadata/lib/common/MediaFileType.js"() {
    init_lib();
    init_ParseError();
    mediaTypeProbeLength = 16;
    apeTagPreamble = "APETAGEX";
    isoBoxTypes = ["ftyp", "moov", "mdat", "wide", "free", "skip", "styp", "uuid"];
  }
});

// node_modules/ms/index.js
var require_ms = __commonJS({
  "node_modules/ms/index.js"(exports, module) {
    var s = 1e3;
    var m = s * 60;
    var h = m * 60;
    var d = h * 24;
    var w = d * 7;
    var y = d * 365.25;
    module.exports = function(val, options) {
      options = options || {};
      var type = typeof val;
      if (type === "string" && val.length > 0) {
        return parse3(val);
      } else if (type === "number" && isFinite(val)) {
        return options.long ? fmtLong(val) : fmtShort(val);
      }
      throw new Error(
        "val is not a non-empty string or a valid number. val=" + JSON.stringify(val)
      );
    };
    function parse3(str) {
      str = String(str);
      if (str.length > 100) {
        return;
      }
      var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
        str
      );
      if (!match) {
        return;
      }
      var n = parseFloat(match[1]);
      var type = (match[2] || "ms").toLowerCase();
      switch (type) {
        case "years":
        case "year":
        case "yrs":
        case "yr":
        case "y":
          return n * y;
        case "weeks":
        case "week":
        case "w":
          return n * w;
        case "days":
        case "day":
        case "d":
          return n * d;
        case "hours":
        case "hour":
        case "hrs":
        case "hr":
        case "h":
          return n * h;
        case "minutes":
        case "minute":
        case "mins":
        case "min":
        case "m":
          return n * m;
        case "seconds":
        case "second":
        case "secs":
        case "sec":
        case "s":
          return n * s;
        case "milliseconds":
        case "millisecond":
        case "msecs":
        case "msec":
        case "ms":
          return n;
        default:
          return void 0;
      }
    }
    function fmtShort(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return Math.round(ms / d) + "d";
      }
      if (msAbs >= h) {
        return Math.round(ms / h) + "h";
      }
      if (msAbs >= m) {
        return Math.round(ms / m) + "m";
      }
      if (msAbs >= s) {
        return Math.round(ms / s) + "s";
      }
      return ms + "ms";
    }
    function fmtLong(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return plural(ms, msAbs, d, "day");
      }
      if (msAbs >= h) {
        return plural(ms, msAbs, h, "hour");
      }
      if (msAbs >= m) {
        return plural(ms, msAbs, m, "minute");
      }
      if (msAbs >= s) {
        return plural(ms, msAbs, s, "second");
      }
      return ms + " ms";
    }
    function plural(ms, msAbs, n, name) {
      var isPlural = msAbs >= n * 1.5;
      return Math.round(ms / n) + " " + name + (isPlural ? "s" : "");
    }
  }
});

// node_modules/debug/src/common.js
var require_common = __commonJS({
  "node_modules/debug/src/common.js"(exports, module) {
    function setup(env) {
      createDebug.debug = createDebug;
      createDebug.default = createDebug;
      createDebug.coerce = coerce;
      createDebug.disable = disable;
      createDebug.enable = enable;
      createDebug.enabled = enabled;
      createDebug.humanize = require_ms();
      createDebug.destroy = destroy;
      Object.keys(env).forEach((key) => {
        createDebug[key] = env[key];
      });
      createDebug.names = [];
      createDebug.skips = [];
      createDebug.formatters = {};
      function selectColor(namespace) {
        let hash = 0;
        for (let i = 0; i < namespace.length; i++) {
          hash = (hash << 5) - hash + namespace.charCodeAt(i);
          hash |= 0;
        }
        return createDebug.colors[Math.abs(hash) % createDebug.colors.length];
      }
      createDebug.selectColor = selectColor;
      function createDebug(namespace) {
        let prevTime;
        let enableOverride = null;
        let namespacesCache;
        let enabledCache;
        function debug31(...args) {
          if (!debug31.enabled) {
            return;
          }
          const self = debug31;
          const curr = Number(/* @__PURE__ */ new Date());
          const ms = curr - (prevTime || curr);
          self.diff = ms;
          self.prev = prevTime;
          self.curr = curr;
          prevTime = curr;
          args[0] = createDebug.coerce(args[0]);
          if (typeof args[0] !== "string") {
            args.unshift("%O");
          }
          let index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
            if (match === "%%") {
              return "%";
            }
            index++;
            const formatter = createDebug.formatters[format];
            if (typeof formatter === "function") {
              const val = args[index];
              match = formatter.call(self, val);
              args.splice(index, 1);
              index--;
            }
            return match;
          });
          createDebug.formatArgs.call(self, args);
          const logFn = self.log || createDebug.log;
          logFn.apply(self, args);
        }
        debug31.namespace = namespace;
        debug31.useColors = createDebug.useColors();
        debug31.color = createDebug.selectColor(namespace);
        debug31.extend = extend;
        debug31.destroy = createDebug.destroy;
        Object.defineProperty(debug31, "enabled", {
          enumerable: true,
          configurable: false,
          get: () => {
            if (enableOverride !== null) {
              return enableOverride;
            }
            if (namespacesCache !== createDebug.namespaces) {
              namespacesCache = createDebug.namespaces;
              enabledCache = createDebug.enabled(namespace);
            }
            return enabledCache;
          },
          set: (v) => {
            enableOverride = v;
          }
        });
        if (typeof createDebug.init === "function") {
          createDebug.init(debug31);
        }
        return debug31;
      }
      function extend(namespace, delimiter) {
        const newDebug = createDebug(this.namespace + (typeof delimiter === "undefined" ? ":" : delimiter) + namespace);
        newDebug.log = this.log;
        return newDebug;
      }
      function enable(namespaces) {
        createDebug.save(namespaces);
        createDebug.namespaces = namespaces;
        createDebug.names = [];
        createDebug.skips = [];
        const split = (typeof namespaces === "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
        for (const ns of split) {
          if (ns[0] === "-") {
            createDebug.skips.push(ns.slice(1));
          } else {
            createDebug.names.push(ns);
          }
        }
      }
      function matchesTemplate(search, template) {
        let searchIndex = 0;
        let templateIndex = 0;
        let starIndex = -1;
        let matchIndex = 0;
        while (searchIndex < search.length) {
          if (templateIndex < template.length && (template[templateIndex] === search[searchIndex] || template[templateIndex] === "*")) {
            if (template[templateIndex] === "*") {
              starIndex = templateIndex;
              matchIndex = searchIndex;
              templateIndex++;
            } else {
              searchIndex++;
              templateIndex++;
            }
          } else if (starIndex !== -1) {
            templateIndex = starIndex + 1;
            matchIndex++;
            searchIndex = matchIndex;
          } else {
            return false;
          }
        }
        while (templateIndex < template.length && template[templateIndex] === "*") {
          templateIndex++;
        }
        return templateIndex === template.length;
      }
      function disable() {
        const namespaces = [
          ...createDebug.names,
          ...createDebug.skips.map((namespace) => "-" + namespace)
        ].join(",");
        createDebug.enable("");
        return namespaces;
      }
      function enabled(name) {
        for (const skip of createDebug.skips) {
          if (matchesTemplate(name, skip)) {
            return false;
          }
        }
        for (const ns of createDebug.names) {
          if (matchesTemplate(name, ns)) {
            return true;
          }
        }
        return false;
      }
      function coerce(val) {
        if (val instanceof Error) {
          return val.stack || val.message;
        }
        return val;
      }
      function destroy() {
        console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
      }
      createDebug.enable(createDebug.load());
      return createDebug;
    }
    module.exports = setup;
  }
});

// node_modules/debug/src/browser.js
var require_browser = __commonJS({
  "node_modules/debug/src/browser.js"(exports, module) {
    exports.formatArgs = formatArgs;
    exports.save = save;
    exports.load = load;
    exports.useColors = useColors;
    exports.storage = localstorage();
    exports.destroy = /* @__PURE__ */ (() => {
      let warned = false;
      return () => {
        if (!warned) {
          warned = true;
          console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
        }
      };
    })();
    exports.colors = [
      "#0000CC",
      "#0000FF",
      "#0033CC",
      "#0033FF",
      "#0066CC",
      "#0066FF",
      "#0099CC",
      "#0099FF",
      "#00CC00",
      "#00CC33",
      "#00CC66",
      "#00CC99",
      "#00CCCC",
      "#00CCFF",
      "#3300CC",
      "#3300FF",
      "#3333CC",
      "#3333FF",
      "#3366CC",
      "#3366FF",
      "#3399CC",
      "#3399FF",
      "#33CC00",
      "#33CC33",
      "#33CC66",
      "#33CC99",
      "#33CCCC",
      "#33CCFF",
      "#6600CC",
      "#6600FF",
      "#6633CC",
      "#6633FF",
      "#66CC00",
      "#66CC33",
      "#9900CC",
      "#9900FF",
      "#9933CC",
      "#9933FF",
      "#99CC00",
      "#99CC33",
      "#CC0000",
      "#CC0033",
      "#CC0066",
      "#CC0099",
      "#CC00CC",
      "#CC00FF",
      "#CC3300",
      "#CC3333",
      "#CC3366",
      "#CC3399",
      "#CC33CC",
      "#CC33FF",
      "#CC6600",
      "#CC6633",
      "#CC9900",
      "#CC9933",
      "#CCCC00",
      "#CCCC33",
      "#FF0000",
      "#FF0033",
      "#FF0066",
      "#FF0099",
      "#FF00CC",
      "#FF00FF",
      "#FF3300",
      "#FF3333",
      "#FF3366",
      "#FF3399",
      "#FF33CC",
      "#FF33FF",
      "#FF6600",
      "#FF6633",
      "#FF9900",
      "#FF9933",
      "#FFCC00",
      "#FFCC33"
    ];
    function useColors() {
      if (typeof window !== "undefined" && window.process && (window.process.type === "renderer" || window.process.__nwjs)) {
        return true;
      }
      if (typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/)) {
        return false;
      }
      let m;
      return typeof document !== "undefined" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || // Is firebug? http://stackoverflow.com/a/398120/376773
      typeof window !== "undefined" && window.console && (window.console.firebug || window.console.exception && window.console.table) || // Is firefox >= v31?
      // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
      typeof navigator !== "undefined" && navigator.userAgent && (m = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(m[1], 10) >= 31 || // Double check webkit in userAgent just in case we are in a worker
      typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
    }
    function formatArgs(args) {
      args[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + args[0] + (this.useColors ? "%c " : " ") + "+" + module.exports.humanize(this.diff);
      if (!this.useColors) {
        return;
      }
      const c = "color: " + this.color;
      args.splice(1, 0, c, "color: inherit");
      let index = 0;
      let lastC = 0;
      args[0].replace(/%[a-zA-Z%]/g, (match) => {
        if (match === "%%") {
          return;
        }
        index++;
        if (match === "%c") {
          lastC = index;
        }
      });
      args.splice(lastC, 0, c);
    }
    exports.log = console.debug || console.log || (() => {
    });
    function save(namespaces) {
      try {
        if (namespaces) {
          exports.storage.setItem("debug", namespaces);
        } else {
          exports.storage.removeItem("debug");
        }
      } catch (error) {
      }
    }
    function load() {
      let r;
      try {
        r = exports.storage.getItem("debug") || exports.storage.getItem("DEBUG");
      } catch (error) {
      }
      if (!r && typeof process !== "undefined" && "env" in process) {
        r = process.env.DEBUG;
      }
      return r;
    }
    function localstorage() {
      try {
        return localStorage;
      } catch (error) {
      }
    }
    module.exports = require_common()(exports);
    var { formatters } = module.exports;
    formatters.j = function(v) {
      try {
        return JSON.stringify(v);
      } catch (error) {
        return "[UnexpectedJSONParseError]: " + error.message;
      }
    };
  }
});

// node_modules/debug/src/node.js
var require_node = __commonJS({
  "node_modules/debug/src/node.js"(exports, module) {
    var tty = __require("tty");
    var util = __require("util");
    exports.init = init;
    exports.log = log;
    exports.formatArgs = formatArgs;
    exports.save = save;
    exports.load = load;
    exports.useColors = useColors;
    exports.destroy = util.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    );
    exports.colors = [6, 2, 3, 4, 5, 1];
    try {
      const supportsColor = __require("supports-color");
      if (supportsColor && (supportsColor.stderr || supportsColor).level >= 2) {
        exports.colors = [
          20,
          21,
          26,
          27,
          32,
          33,
          38,
          39,
          40,
          41,
          42,
          43,
          44,
          45,
          56,
          57,
          62,
          63,
          68,
          69,
          74,
          75,
          76,
          77,
          78,
          79,
          80,
          81,
          92,
          93,
          98,
          99,
          112,
          113,
          128,
          129,
          134,
          135,
          148,
          149,
          160,
          161,
          162,
          163,
          164,
          165,
          166,
          167,
          168,
          169,
          170,
          171,
          172,
          173,
          178,
          179,
          184,
          185,
          196,
          197,
          198,
          199,
          200,
          201,
          202,
          203,
          204,
          205,
          206,
          207,
          208,
          209,
          214,
          215,
          220,
          221
        ];
      }
    } catch (error) {
    }
    exports.inspectOpts = Object.keys(process.env).filter((key) => {
      return /^debug_/i.test(key);
    }).reduce((obj, key) => {
      const prop = key.substring(6).toLowerCase().replace(/_([a-z])/g, (_, k) => {
        return k.toUpperCase();
      });
      let val = process.env[key];
      if (/^(yes|on|true|enabled)$/i.test(val)) {
        val = true;
      } else if (/^(no|off|false|disabled)$/i.test(val)) {
        val = false;
      } else if (val === "null") {
        val = null;
      } else {
        val = Number(val);
      }
      obj[prop] = val;
      return obj;
    }, {});
    function useColors() {
      return "colors" in exports.inspectOpts ? Boolean(exports.inspectOpts.colors) : tty.isatty(process.stderr.fd);
    }
    function formatArgs(args) {
      const { namespace: name, useColors: useColors2 } = this;
      if (useColors2) {
        const c = this.color;
        const colorCode = "\x1B[3" + (c < 8 ? c : "8;5;" + c);
        const prefix = `  ${colorCode};1m${name} \x1B[0m`;
        args[0] = prefix + args[0].split("\n").join("\n" + prefix);
        args.push(colorCode + "m+" + module.exports.humanize(this.diff) + "\x1B[0m");
      } else {
        args[0] = getDate() + name + " " + args[0];
      }
    }
    function getDate() {
      if (exports.inspectOpts.hideDate) {
        return "";
      }
      return (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function log(...args) {
      return process.stderr.write(util.formatWithOptions(exports.inspectOpts, ...args) + "\n");
    }
    function save(namespaces) {
      if (namespaces) {
        process.env.DEBUG = namespaces;
      } else {
        delete process.env.DEBUG;
      }
    }
    function load() {
      return process.env.DEBUG;
    }
    function init(debug31) {
      debug31.inspectOpts = {};
      const keys = Object.keys(exports.inspectOpts);
      for (let i = 0; i < keys.length; i++) {
        debug31.inspectOpts[keys[i]] = exports.inspectOpts[keys[i]];
      }
    }
    module.exports = require_common()(exports);
    var { formatters } = module.exports;
    formatters.o = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts).split("\n").map((str) => str.trim()).join(" ");
    };
    formatters.O = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts);
    };
  }
});

// node_modules/debug/src/index.js
var require_src = __commonJS({
  "node_modules/debug/src/index.js"(exports, module) {
    if (typeof process === "undefined" || process.type === "renderer" || process.browser === true || process.__nwjs) {
      module.exports = require_browser();
    } else {
      module.exports = require_node();
    }
  }
});

// node_modules/music-metadata/lib/common/BasicParser.js
var BasicParser;
var init_BasicParser = __esm({
  "node_modules/music-metadata/lib/common/BasicParser.js"() {
    init_Allocation();
    BasicParser = class {
      metadata;
      tokenizer;
      options;
      /**
       * Initialize parser with output (metadata), input (tokenizer) & parsing options (options).
       * @param {INativeMetadataCollector} metadata Output
       * @param {ITokenizer} tokenizer Input
       * @param {IPrivateOptions} options Parsing options
       */
      constructor(metadata, tokenizer, options) {
        getMaxMemoryAllocation(options);
        this.metadata = metadata;
        this.tokenizer = tokenizer;
        this.options = options;
      }
      readToken(token, position) {
        return readToken(this.tokenizer, token, this.options, position);
      }
    };
  }
});

// node_modules/music-metadata/lib/apev2/APEv2Parser.js
var APEv2Parser_exports = {};
__export(APEv2Parser_exports, {
  APEv2Parser: () => APEv2Parser,
  APEv2TagParser: () => APEv2TagParser,
  ApeContentError: () => ApeContentError,
  tryParseApeHeader: () => tryParseApeHeader
});
function tryParseApeHeader(metadata, tokenizer, options) {
  const apeParser = new APEv2Parser(metadata, tokenizer, options);
  return apeParser.tryParseApeHeader();
}
var import_debug, debug, tagFormat, ApeContentError, APEv2Parser, APEv2TagParser;
var init_APEv2Parser = __esm({
  "node_modules/music-metadata/lib/apev2/APEv2Parser.js"() {
    init_lib2();
    import_debug = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_MediaFileType();
    init_Util();
    init_ParseError();
    init_APEv2Token();
    debug = (0, import_debug.default)("music-metadata:parser:APEv2");
    tagFormat = "APEv2";
    ApeContentError = class extends makeUnexpectedFileContentError("APEv2") {
    };
    APEv2Parser = class _APEv2Parser extends BasicParser {
      /**
       * Calculate the media file duration
       * @param ah ApeHeader
       * @return {number} duration in seconds
       */
      static calculateDuration(ah) {
        let duration = ah.totalFrames > 1 ? ah.blocksPerFrame * (ah.totalFrames - 1) : 0;
        duration += ah.finalFrameBlocks;
        return duration / ah.sampleRate;
      }
      static parseTagFooter(metadata, buffer, options) {
        const footer = TagFooter.get(buffer, buffer.length - TagFooter.len);
        if (footer.ID !== apeTagPreamble) {
          throw new ApeContentError("Unexpected APEv2 Footer ID preamble value");
        }
        const apeParser = new _APEv2Parser(metadata, fromBuffer(buffer, getTokenizerOptions(options)), options);
        return apeParser.parseTags(footer);
      }
      ape = {};
      /**
       * Parse APEv1 / APEv2 header if header signature found
       */
      async tryParseApeHeader() {
        if (this.tokenizer.fileInfo.size && this.tokenizer.fileInfo.size - this.tokenizer.position < TagFooter.len) {
          debug("No APEv2 header found, end-of-file reached");
          return;
        }
        const footer = await this.tokenizer.peekToken(TagFooter);
        if (footer.ID === apeTagPreamble) {
          await this.tokenizer.ignore(TagFooter.len);
          return this.parseTags(footer);
        }
        debug(`APEv2 header not found at offset=${this.tokenizer.position}`);
        if (this.tokenizer.fileInfo.size) {
          const remaining = this.tokenizer.fileInfo.size - this.tokenizer.position;
          const buffer = await this.readTagValue(remaining);
          return _APEv2Parser.parseTagFooter(this.metadata, buffer, this.options);
        }
      }
      async parse() {
        const descriptor = await this.tokenizer.readToken(DescriptorParser);
        if (descriptor.ID !== "MAC ") {
          throw new ApeContentError("Unexpected descriptor ID");
        }
        this.ape.descriptor = descriptor;
        const lenExp = descriptor.descriptorBytes - DescriptorParser.len;
        const header = await (lenExp > 0 ? this.parseDescriptorExpansion(lenExp) : this.parseHeader());
        this.metadata.setAudioOnly();
        await this.tokenizer.ignore(header.forwardBytes);
        return this.tryParseApeHeader();
      }
      async parseTags(footer) {
        if (footer.fields > getMaxMetadataEntries(this.options)) {
          throw new ApeContentError(`Tag item count ${footer.fields} exceeds entry limit ${getMaxMetadataEntries(this.options)}`);
        }
        const keyBuffer = new Uint8Array(256);
        let bytesRemaining = footer.size - TagFooter.len;
        debug(`Parse APE tags at offset=${this.tokenizer.position}, size=${bytesRemaining}`);
        for (let i = 0; i < footer.fields; i++) {
          if (bytesRemaining < TagItemHeader.len) {
            this.metadata.addWarning(`APEv2 Tag-header: ${footer.fields - i} items remaining, but no more tag data to read.`);
            break;
          }
          const tagItemHeader = await this.tokenizer.readToken(TagItemHeader);
          bytesRemaining -= TagItemHeader.len;
          if (tagItemHeader.size >= bytesRemaining) {
            throw new ApeContentError(`Invalid tag item size: ${tagItemHeader.size}`);
          }
          const keyBytes = await this.tokenizer.peekBuffer(keyBuffer, {
            length: Math.min(keyBuffer.length, bytesRemaining - tagItemHeader.size),
            mayBeLess: true
          });
          let zero = keyBuffer.subarray(0, keyBytes).indexOf(0);
          if (zero === -1) {
            throw new ApeContentError("Unterminated tag item key");
          }
          const key = await this.tokenizer.readToken(new StringType(zero, "ascii"));
          await this.tokenizer.ignore(1);
          bytesRemaining -= key.length + 1;
          if (this.tokenizer.fileInfo.size !== void 0 && tagItemHeader.size > this.tokenizer.fileInfo.size - this.tokenizer.position) {
            throw new ApeContentError(`Invalid tag item size: ${tagItemHeader.size}`);
          }
          bytesRemaining -= tagItemHeader.size;
          switch (tagItemHeader.flags.dataType) {
            case DataType.text_utf8: {
              const value = textDecode(await this.readTagValue(tagItemHeader.size), "utf-8");
              let valueCount = 1;
              for (let offset = value.indexOf("\0"); offset >= 0; offset = value.indexOf("\0", offset + 1)) {
                ++valueCount;
              }
              if (valueCount > getMaxMetadataEntries(this.options)) {
                throw new ApeContentError(`Text value count ${valueCount} exceeds entry limit ${getMaxMetadataEntries(this.options)}`);
              }
              const values = value.split(/\x00/g);
              await Promise.all(values.map((val) => this.metadata.addTag(tagFormat, key, val)));
              break;
            }
            case DataType.binary:
              if (this.options.skipCovers) {
                await this.tokenizer.ignore(tagItemHeader.size);
              } else {
                const picData = await this.readTagValue(tagItemHeader.size);
                zero = findZero(picData);
                const description = textDecode(picData.subarray(0, zero), "utf-8");
                const data = picData.subarray(zero + 1);
                await this.metadata.addTag(tagFormat, key, {
                  description,
                  data
                });
              }
              break;
            case DataType.external_info:
              debug(`Ignore external info ${key}`);
              await this.tokenizer.ignore(tagItemHeader.size);
              break;
            case DataType.reserved:
              debug(`Ignore external info ${key}`);
              this.metadata.addWarning(`APEv2 header declares a reserved datatype for "${key}"`);
              await this.tokenizer.ignore(tagItemHeader.size);
              break;
          }
        }
      }
      async readTagValue(size) {
        return readBuffer(this.tokenizer, size, this.options, void 0, (message) => new ApeContentError(message));
      }
      async parseDescriptorExpansion(lenExp) {
        await this.tokenizer.ignore(lenExp);
        return this.parseHeader();
      }
      async parseHeader() {
        const header = await this.tokenizer.readToken(Header);
        this.metadata.setFormat("lossless", true);
        this.metadata.setFormat("container", "Monkey's Audio");
        this.metadata.setFormat("codec", "Monkey's Audio");
        this.metadata.setFormat("bitsPerSample", header.bitsPerSample);
        this.metadata.setFormat("sampleRate", header.sampleRate);
        this.metadata.setFormat("numberOfChannels", header.channel);
        this.metadata.setFormat("duration", _APEv2Parser.calculateDuration(header));
        if (!this.ape.descriptor) {
          throw new ApeContentError("Missing APE descriptor");
        }
        return {
          forwardBytes: this.ape.descriptor.seekTableBytes + this.ape.descriptor.headerDataBytes + this.ape.descriptor.apeFrameDataBytes + this.ape.descriptor.terminatingDataBytes
        };
      }
    };
    APEv2TagParser = class extends APEv2Parser {
      async parse() {
        const header = await this.tokenizer.readToken(TagFooter);
        if (header.ID !== apeTagPreamble || header.version !== 2e3 || !header.flags.isHeader || header.size < TagFooter.len) {
          throw new ApeContentError("Invalid leading APEv2 tag header");
        }
        const itemsEnd = this.tokenizer.position + header.size - TagFooter.len;
        const fileSize = this.tokenizer.fileInfo.size;
        if (fileSize !== void 0 && itemsEnd > fileSize) {
          throw new ApeContentError("Leading APEv2 tag exceeds file size");
        }
        await this.parseTags(header);
        const padding = itemsEnd - this.tokenizer.position;
        if (padding > 0 && await this.tokenizer.ignore(padding) !== padding) {
          throw new ApeContentError("Truncated leading APEv2 tag");
        }
        const footerBytes = new Uint8Array(TagFooter.len);
        if (await this.tokenizer.peekBuffer(footerBytes, { mayBeLess: true }) === TagFooter.len) {
          const footer = TagFooter.get(footerBytes, 0);
          if (footer.ID === header.ID && !footer.flags.isHeader && footer.version === header.version && footer.size === header.size && footer.fields === header.fields) {
            await this.tokenizer.ignore(TagFooter.len);
          }
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v1/ID3v1Parser.js
async function hasID3v1Header(tokenizer) {
  if (tokenizer.fileInfo.size >= id3v1TagLength) {
    const tag = new Uint8Array(3);
    await tokenizer.peekBuffer(tag, { position: tokenizer.fileInfo.size - id3v1TagLength });
    return isID3v1Header(tag, 0);
  }
  return false;
}
function isID3v1Header(bytes, offset) {
  return bytes[offset] === 84 && bytes[offset + 1] === 65 && bytes[offset + 2] === 71;
}
var import_debug2, debug2, Genres, id3v1TagLength, Iid3v1Token, Id3v1StringType, ID3v1Parser;
var init_ID3v1Parser = __esm({
  "node_modules/music-metadata/lib/id3v1/ID3v1Parser.js"() {
    import_debug2 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_APEv2Parser();
    init_BasicParser();
    init_Util();
    debug2 = (0, import_debug2.default)("music-metadata:parser:ID3v1");
    Genres = [
      "Blues",
      "Classic Rock",
      "Country",
      "Dance",
      "Disco",
      "Funk",
      "Grunge",
      "Hip-Hop",
      "Jazz",
      "Metal",
      "New Age",
      "Oldies",
      "Other",
      "Pop",
      "R&B",
      "Rap",
      "Reggae",
      "Rock",
      "Techno",
      "Industrial",
      "Alternative",
      "Ska",
      "Death Metal",
      "Pranks",
      "Soundtrack",
      "Euro-Techno",
      "Ambient",
      "Trip-Hop",
      "Vocal",
      "Jazz+Funk",
      "Fusion",
      "Trance",
      "Classical",
      "Instrumental",
      "Acid",
      "House",
      "Game",
      "Sound Clip",
      "Gospel",
      "Noise",
      "Alt. Rock",
      "Bass",
      "Soul",
      "Punk",
      "Space",
      "Meditative",
      "Instrumental Pop",
      "Instrumental Rock",
      "Ethnic",
      "Gothic",
      "Darkwave",
      "Techno-Industrial",
      "Electronic",
      "Pop-Folk",
      "Eurodance",
      "Dream",
      "Southern Rock",
      "Comedy",
      "Cult",
      "Gangsta Rap",
      "Top 40",
      "Christian Rap",
      "Pop/Funk",
      "Jungle",
      "Native American",
      "Cabaret",
      "New Wave",
      "Psychedelic",
      "Rave",
      "Showtunes",
      "Trailer",
      "Lo-Fi",
      "Tribal",
      "Acid Punk",
      "Acid Jazz",
      "Polka",
      "Retro",
      "Musical",
      "Rock & Roll",
      "Hard Rock",
      "Folk",
      "Folk/Rock",
      "National Folk",
      "Swing",
      "Fast-Fusion",
      "Bebob",
      "Latin",
      "Revival",
      "Celtic",
      "Bluegrass",
      "Avantgarde",
      "Gothic Rock",
      "Progressive Rock",
      "Psychedelic Rock",
      "Symphonic Rock",
      "Slow Rock",
      "Big Band",
      "Chorus",
      "Easy Listening",
      "Acoustic",
      "Humour",
      "Speech",
      "Chanson",
      "Opera",
      "Chamber Music",
      "Sonata",
      "Symphony",
      "Booty Bass",
      "Primus",
      "Porn Groove",
      "Satire",
      "Slow Jam",
      "Club",
      "Tango",
      "Samba",
      "Folklore",
      "Ballad",
      "Power Ballad",
      "Rhythmic Soul",
      "Freestyle",
      "Duet",
      "Punk Rock",
      "Drum Solo",
      "A Cappella",
      "Euro-House",
      "Dance Hall",
      "Goa",
      "Drum & Bass",
      "Club-House",
      "Hardcore",
      "Terror",
      "Indie",
      "BritPop",
      "Negerpunk",
      "Polsk Punk",
      "Beat",
      "Christian Gangsta Rap",
      "Heavy Metal",
      "Black Metal",
      "Crossover",
      "Contemporary Christian",
      "Christian Rock",
      "Merengue",
      "Salsa",
      "Thrash Metal",
      "Anime",
      "JPop",
      "Synthpop",
      "Abstract",
      "Art Rock",
      "Baroque",
      "Bhangra",
      "Big Beat",
      "Breakbeat",
      "Chillout",
      "Downtempo",
      "Dub",
      "EBM",
      "Eclectic",
      "Electro",
      "Electroclash",
      "Emo",
      "Experimental",
      "Garage",
      "Global",
      "IDM",
      "Illbient",
      "Industro-Goth",
      "Jam Band",
      "Krautrock",
      "Leftfield",
      "Lounge",
      "Math Rock",
      "New Romantic",
      "Nu-Breakz",
      "Post-Punk",
      "Post-Rock",
      "Psytrance",
      "Shoegaze",
      "Space Rock",
      "Trop Rock",
      "World Music",
      "Neoclassical",
      "Audiobook",
      "Audio Theatre",
      "Neue Deutsche Welle",
      "Podcast",
      "Indie Rock",
      "G-Funk",
      "Dubstep",
      "Garage Rock",
      "Psybient"
    ];
    id3v1TagLength = 128;
    Iid3v1Token = {
      len: id3v1TagLength,
      /**
       * @param buf Buffer possibly holding the 128-byte ID3v1/1.1 metadata header
       * @param off Offset in buffer in bytes
       * @returns ID3v1/1.1 header if the first 3 bytes equal 'TAG', otherwise null is returned
       */
      get: (buf, off) => {
        if (!isID3v1Header(buf, off)) {
          return null;
        }
        const zeroByte = UINT8.get(buf, off + 125);
        const track = UINT8.get(buf, off + 126);
        const hasTrack = zeroByte === 0 && track !== 0;
        return {
          title: new Id3v1StringType(30).get(buf, off + 3),
          artist: new Id3v1StringType(30).get(buf, off + 33),
          album: new Id3v1StringType(30).get(buf, off + 63),
          year: new Id3v1StringType(4).get(buf, off + 93),
          comment: new Id3v1StringType(hasTrack ? 28 : 30).get(buf, off + 97),
          track: hasTrack ? track : void 0,
          genre: UINT8.get(buf, off + 127)
        };
      }
    };
    Id3v1StringType = class {
      len;
      stringType;
      constructor(len) {
        this.len = len;
        this.stringType = new StringType(len, "latin1");
      }
      get(buf, off) {
        let value = this.stringType.get(buf, off);
        value = trimRightNull(value);
        value = value.trim();
        return value.length > 0 ? value : void 0;
      }
    };
    ID3v1Parser = class _ID3v1Parser extends BasicParser {
      apeHeader;
      constructor(metadata, tokenizer, options) {
        super(metadata, tokenizer, options);
        this.apeHeader = options.apeHeader;
      }
      static getGenre(genreIndex) {
        if (genreIndex < Genres.length) {
          return Genres[genreIndex];
        }
        return void 0;
      }
      async parse() {
        if (!this.tokenizer.fileInfo.size) {
          debug2("Skip checking for ID3v1 because the file-size is unknown");
          return;
        }
        if (this.apeHeader && isRandomAccessTokenizer(this.tokenizer) && (this.tokenizer.position <= this.apeHeader.offset || !this.metadata.native.APEv2)) {
          this.tokenizer.setPosition(this.apeHeader.offset);
          const apeParser = new APEv2Parser(this.metadata, this.tokenizer, this.options);
          await apeParser.parseTags(this.apeHeader.footer);
        }
        const offset = this.tokenizer.fileInfo.size - Iid3v1Token.len;
        if (this.tokenizer.position > offset) {
          debug2("Already consumed the last 128 bytes");
          return;
        }
        if (this.options.hasID3v1 === false && isRandomAccessTokenizer(this.tokenizer)) {
          this.tokenizer.setPosition(this.tokenizer.fileInfo.size);
          return;
        }
        const header = await this.tokenizer.readToken(Iid3v1Token, offset);
        if (header) {
          debug2("ID3v1 header found at: pos=%s", this.tokenizer.fileInfo.size - Iid3v1Token.len);
          const props = ["title", "artist", "album", "comment", "track", "year"];
          for (const id of props) {
            if (header[id] && header[id] !== "") {
              await this.addTag(id, header[id]);
            }
          }
          const genre = _ID3v1Parser.getGenre(header.genre ?? 255);
          if (genre) {
            await this.addTag("genre", genre);
          }
        } else {
          debug2("ID3v1 header not found at: pos=%s", this.tokenizer.fileInfo.size - Iid3v1Token.len);
        }
      }
      async addTag(id, value) {
        await this.metadata.addTag("ID3v1", id, value);
      }
    };
  }
});

// node_modules/music-metadata/lib/lyrics3/Lyrics3.js
function getLyricsHeaderLength(beforeID3v1) {
  if (beforeID3v1.length >= 15) {
    const txt = textDecode(beforeID3v1.subarray(-15), "latin1");
    if (txt.substring(6) === endTag2) {
      return Number.parseInt(txt.substring(0, 6), 10) + 15;
    }
  }
  return 0;
}
var endTag2;
var init_Lyrics3 = __esm({
  "node_modules/music-metadata/lib/lyrics3/Lyrics3.js"() {
    init_lib2();
    endTag2 = "LYRICS200";
  }
});

// node_modules/content-type/dist/index.js
function parse(header, options) {
  const stopFlags = SEMI_FLAG | (options?.comma === true ? COMMA_FLAG : 0);
  const len = header.length;
  let valueStart = options?.start ?? 0;
  while ((CHAR_MAP[header.charCodeAt(valueStart)] & OWS) !== 0) {
    valueStart++;
  }
  let index = valueStart;
  let typeFlags = 0;
  let whitespace = -1;
  let stop = options?.parameters === false ? COMMA_FLAG : 0;
  while (index < len) {
    const code = header.charCodeAt(index);
    const flags = CHAR_MAP[code];
    if ((flags & stopFlags) !== 0) {
      stop |= flags & COMMA_FLAG;
      break;
    }
    if ((flags & OWS) !== 0) {
      if (whitespace === -1)
        whitespace = index;
    } else {
      whitespace = -1;
    }
    typeFlags |= code & NON_ASCII | flags;
    index++;
  }
  const valueEnd = whitespace === -1 ? index : whitespace;
  const value = header.slice(valueStart, valueEnd);
  const type = (typeFlags & CASE_FLAGS) === 0 ? value : value.toLowerCase();
  if (index === len || stop !== 0) {
    return { type, index, parameters: new NullObject() };
  }
  return parseParameters(header, type, index, len, stopFlags);
}
function parseParameters(header, type, index, len, stopFlags) {
  const parameters = new NullObject();
  parameter: while (index < len) {
    index++;
    while ((CHAR_MAP[header.charCodeAt(index)] & OWS) !== 0) {
      index++;
    }
    const keyStart = index;
    let keyFlags = 0;
    let keyWhitespace = -1;
    while (index < len) {
      const code = header.charCodeAt(index);
      const flags = CHAR_MAP[code];
      if ((flags & stopFlags) !== 0) {
        if ((flags & COMMA_FLAG) !== 0)
          break parameter;
        continue parameter;
      }
      if (code === EQ) {
        const keyEnd = keyWhitespace === -1 ? index : keyWhitespace;
        const value = header.slice(keyStart, keyEnd);
        const key = (keyFlags & CASE_FLAGS) === 0 ? value : value.toLowerCase();
        index++;
        while ((CHAR_MAP[header.charCodeAt(index)] & OWS) !== 0) {
          index++;
        }
        if (index < len && header.charCodeAt(index) === DQUOTE) {
          const quotedStart = ++index;
          let escaped = false;
          while (index < len) {
            const code2 = header.charCodeAt(index);
            if (code2 === DQUOTE) {
              if (parameters[key] === void 0) {
                parameters[key] = escaped ? unescapeQuotedPairs(header, quotedStart, index) : header.slice(quotedStart, index);
              }
              index++;
              let stop2 = 0;
              while (index < len) {
                const code3 = header.charCodeAt(index);
                const flags2 = CHAR_MAP[code3];
                if ((flags2 & stopFlags) !== 0) {
                  stop2 = flags2 & COMMA_FLAG;
                  break;
                }
                index++;
              }
              if (stop2 !== 0)
                break parameter;
              continue parameter;
            }
            if (code2 === BSLASH && index + 1 < len) {
              escaped = true;
              index += 2;
              continue;
            }
            index++;
          }
          continue parameter;
        }
        const valueStart = index;
        let stop = 0;
        let valueWhitespace = -1;
        while (index < len) {
          const code2 = header.charCodeAt(index);
          const flags2 = CHAR_MAP[code2];
          if ((flags2 & stopFlags) !== 0) {
            stop = flags2 & COMMA_FLAG;
            break;
          }
          if ((flags2 & OWS) !== 0) {
            if (valueWhitespace === -1)
              valueWhitespace = index;
          } else {
            valueWhitespace = -1;
          }
          index++;
        }
        if (parameters[key] === void 0) {
          const valueEnd = valueWhitespace === -1 ? index : valueWhitespace;
          parameters[key] = header.slice(valueStart, valueEnd);
        }
        if (stop !== 0)
          break parameter;
        continue parameter;
      }
      if ((flags & OWS) !== 0) {
        if (keyWhitespace === -1)
          keyWhitespace = index;
      } else {
        keyWhitespace = -1;
      }
      keyFlags |= code & NON_ASCII | flags;
      index++;
    }
  }
  return { type, index, parameters };
}
function unescapeQuotedPairs(str, start, end) {
  let result = "";
  for (let index = start; index < end; index++) {
    if (str.charCodeAt(index) === BSLASH) {
      result += str.slice(start, index);
      start = ++index;
    }
  }
  return result + str.slice(start, end);
}
var SP, HTAB, SEMI, EQ, DQUOTE, BSLASH, COMMA, LOWER_CASE, OWS, SEMI_FLAG, COMMA_FLAG, TOKEN_FLAG, NON_ASCII, CASE_FLAGS, CHAR_MAP, NullObject;
var init_dist = __esm({
  "node_modules/content-type/dist/index.js"() {
    SP = 32;
    HTAB = 9;
    SEMI = 59;
    EQ = 61;
    DQUOTE = 34;
    BSLASH = 92;
    COMMA = 44;
    LOWER_CASE = 1;
    OWS = 2;
    SEMI_FLAG = 4;
    COMMA_FLAG = 8;
    TOKEN_FLAG = 16;
    NON_ASCII = 65280;
    CASE_FLAGS = LOWER_CASE | NON_ASCII;
    CHAR_MAP = new Uint8Array(256);
    CHAR_MAP[HTAB] |= OWS;
    CHAR_MAP[SP] |= OWS;
    CHAR_MAP[SEMI] |= SEMI_FLAG;
    CHAR_MAP[COMMA] |= COMMA_FLAG;
    for (let code = 128; code <= 255; code++) {
      CHAR_MAP[code] |= LOWER_CASE;
    }
    for (const char of "!#$%&'*+-.^_`|~") {
      CHAR_MAP[char.charCodeAt(0)] |= TOKEN_FLAG;
    }
    for (let code = 48; code <= 57; code++) {
      CHAR_MAP[code] |= TOKEN_FLAG;
    }
    for (let code = 65; code <= 90; code++) {
      CHAR_MAP[code] |= LOWER_CASE | TOKEN_FLAG;
    }
    for (let code = 97; code <= 122; code++) {
      CHAR_MAP[code] |= TOKEN_FLAG;
    }
    NullObject = /* @__PURE__ */ (() => {
      const C = function() {
      };
      C.prototype = /* @__PURE__ */ Object.create(null);
      return C;
    })();
  }
});

// node_modules/media-typer/dist/index.js
function parse2(str) {
  if (!typeRegExp.test(str)) {
    throw new TypeError(`Invalid media type: ${str}`);
  }
  const slashIndex = str.indexOf("/");
  const type = str.slice(0, slashIndex).toLowerCase();
  let subtype = str.slice(slashIndex + 1).toLowerCase();
  let suffix;
  const index = subtype.lastIndexOf("+");
  if (index !== -1) {
    suffix = subtype.slice(index + 1);
    subtype = subtype.slice(0, index);
  }
  return { type, subtype, suffix };
}
var typeRegExp;
var init_dist2 = __esm({
  "node_modules/media-typer/dist/index.js"() {
    typeRegExp = /^[A-Za-z0-9][A-Za-z0-9!#$&^_-]{0,126}\/[A-Za-z0-9][A-Za-z0-9!#$&^_.+-]{0,126}$/;
  }
});

// node_modules/music-metadata/lib/tokens/id3v2.js
function attachedPictureType(typeId) {
  return attachedPictureTypes[typeId];
}
function ensureAvailable(buffer, offset, length) {
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset + length > buffer.length) {
    throw new RangeError(`Cannot read ${length} byte(s) at offset ${offset} from a ${buffer.length}-byte buffer`);
  }
}
var AttachedPictureType, attachedPictureTypes, UINT32SYNCSAFE;
var init_id3v2 = __esm({
  "node_modules/music-metadata/lib/tokens/id3v2.js"() {
    AttachedPictureType = {
      0: "Other",
      1: "32x32 pixels 'file icon' (PNG only)",
      2: "Other file icon",
      3: "Cover (front)",
      4: "Cover (back)",
      5: "Leaflet page",
      6: "Media (e.g. label side of CD)",
      7: "Lead artist/lead performer/soloist",
      8: "Artist/performer",
      9: "Conductor",
      10: "Band/Orchestra",
      11: "Composer",
      12: "Lyricist/text writer",
      13: "Recording Location",
      14: "During recording",
      15: "During performance",
      16: "Movie/video screen capture",
      17: "A bright coloured fish",
      18: "Illustration",
      19: "Band/artist logotype",
      20: "Publisher/Studio logotype"
    };
    attachedPictureTypes = AttachedPictureType;
    UINT32SYNCSAFE = {
      len: 4,
      get(buffer, offset) {
        ensureAvailable(buffer, offset, UINT32SYNCSAFE.len);
        return buffer[offset + 3] & 127 | buffer[offset + 2] << 7 | buffer[offset + 1] << 14 | buffer[offset] << 21;
      },
      put(buffer, offset, value) {
        ensureAvailable(buffer, offset, UINT32SYNCSAFE.len);
        if (!Number.isSafeInteger(value) || value < 0 || value > 268435455) {
          throw new RangeError(`Sync-safe integer must be between 0 and ${268435455}, got ${value}`);
        }
        buffer[offset] = value >>> 21 & 127;
        buffer[offset + 1] = value >>> 14 & 127;
        buffer[offset + 2] = value >>> 7 & 127;
        buffer[offset + 3] = value & 127;
        return offset + UINT32SYNCSAFE.len;
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/ID3v2Token.js
var LyricsContentType, TimestampFormat, ID3v2Header, TextEncodingToken, TextHeader, SyncTextHeader;
var init_ID3v2Token = __esm({
  "node_modules/music-metadata/lib/id3v2/ID3v2Token.js"() {
    init_lib3();
    init_Util();
    init_id3v2();
    LyricsContentType = {
      other: 0,
      lyrics: 1,
      text: 2,
      movement_part: 3,
      events: 4,
      chord: 5,
      trivia_pop: 6
    };
    TimestampFormat = {
      notSynchronized: 0,
      mpegFrameNumber: 1,
      milliseconds: 2
    };
    ID3v2Header = {
      len: 10,
      get: (buf, off) => {
        return {
          // ID3v2/file identifier   "ID3"
          fileIdentifier: new StringType(3, "ascii").get(buf, off),
          // ID3v2 versionIndex
          version: {
            major: INT8.get(buf, off + 3),
            revision: INT8.get(buf, off + 4)
          },
          // ID3v2 flags
          flags: {
            // Unsynchronisation
            unsynchronisation: getBit(buf, off + 5, 7),
            // Extended header
            isExtendedHeader: getBit(buf, off + 5, 6),
            // Experimental indicator
            expIndicator: getBit(buf, off + 5, 5),
            footer: getBit(buf, off + 5, 4)
          },
          size: UINT32SYNCSAFE.get(buf, off + 6)
        };
      }
    };
    TextEncodingToken = {
      len: 1,
      get: (uint8Array, off) => {
        switch (uint8Array[off]) {
          case 0:
            return { encoding: "latin1" };
          // binary
          case 1:
            return { encoding: "utf-16le", bom: true };
          case 2:
            return { encoding: "utf-16be", bom: false };
          case 3:
            return { encoding: "utf8", bom: false };
          default:
            return { encoding: "utf8", bom: false };
        }
      }
    };
    TextHeader = {
      len: 4,
      get: (uint8Array, off) => {
        return {
          encoding: TextEncodingToken.get(uint8Array, off),
          language: new StringType(3, "latin1").get(uint8Array, off + 1)
        };
      }
    };
    SyncTextHeader = {
      len: 6,
      get: (uint8Array, off) => {
        const text = TextHeader.get(uint8Array, off);
        return {
          encoding: text.encoding,
          language: text.language,
          timeStampFormat: UINT8.get(uint8Array, off + 4),
          contentType: UINT8.get(uint8Array, off + 5)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/FrameHeader.js
function getFrameHeaderLength(majorVer) {
  switch (majorVer) {
    case 2:
      return 6;
    case 3:
    case 4:
      return 10;
    default:
      throw makeUnexpectedMajorVersionError(majorVer);
  }
}
function readFrameFlags(b, majorVer) {
  if (majorVer === 3) {
    return {
      status: {
        tag_alter_preservation: getBit(b, 0, 7),
        file_alter_preservation: getBit(b, 0, 6),
        read_only: getBit(b, 0, 5)
      },
      format: {
        compression: getBit(b, 1, 7),
        encryption: getBit(b, 1, 6),
        grouping_identity: getBit(b, 1, 5),
        // Unsynchronisation and data-length-indicator do not exist as per-frame flags in ID3v2.3.
        unsynchronisation: false,
        data_length_indicator: false
      }
    };
  }
  return {
    status: {
      tag_alter_preservation: getBit(b, 0, 6),
      file_alter_preservation: getBit(b, 0, 5),
      read_only: getBit(b, 0, 4)
    },
    format: {
      grouping_identity: getBit(b, 1, 6),
      compression: getBit(b, 1, 3),
      encryption: getBit(b, 1, 2),
      unsynchronisation: getBit(b, 1, 1),
      data_length_indicator: getBit(b, 1, 0)
    }
  };
}
function readFrameHeader(uint8Array, majorVer, warningCollector) {
  switch (majorVer) {
    case 2:
      return parseFrameHeaderV22(uint8Array, majorVer, warningCollector);
    case 3:
    case 4:
      return parseFrameHeaderV23V24(uint8Array, majorVer, warningCollector);
    default:
      throw makeUnexpectedMajorVersionError(majorVer);
  }
}
function parseFrameHeaderV22(uint8Array, majorVer, warningCollector) {
  const header = {
    id: textDecode(uint8Array.subarray(0, 3), "ascii"),
    length: UINT24_BE.get(uint8Array, 3)
  };
  if (!header.id.match(/^[A-Z0-9]{3}$/)) {
    warningCollector.addWarning(`Invalid ID3v2.${majorVer} frame-header-ID: ${header.id}`);
  }
  return header;
}
function parseFrameHeaderV23V24(uint8Array, majorVer, warningCollector) {
  const header = {
    id: textDecode(uint8Array.subarray(0, 4), "ascii"),
    length: (majorVer === 4 ? UINT32SYNCSAFE : UINT32_BE).get(uint8Array, 4),
    flags: readFrameFlags(uint8Array.subarray(8, 10), majorVer)
  };
  if (!header.id.match(/^[A-Z0-9]{4}$/)) {
    warningCollector.addWarning(`Invalid ID3v2.${majorVer} frame-header-ID: ${header.id}`);
  }
  return header;
}
function makeUnexpectedMajorVersionError(majorVer) {
  throw new Id3v2ContentError(`Unexpected majorVer: ${majorVer}`);
}
var Id3v24FrameLengthResolver;
var init_FrameHeader = __esm({
  "node_modules/music-metadata/lib/id3v2/FrameHeader.js"() {
    init_lib2();
    init_lib3();
    init_Util();
    init_FrameParser();
    init_ID3v2Token();
    Id3v24FrameLengthResolver = class {
      data;
      paddingStart;
      /** Offsets in the frame data, and whether a frame sequence up to the end of the tag starts there */
      frameSequences = /* @__PURE__ */ new Map();
      /** Number of offsets left to examine in this tag while following frame sequences */
      examinationsLeft;
      /**
       * @param data - Frame data of the tag
       * @param maxFrames - Maximum number of frames the tag may hold
       */
      constructor(data, maxFrames) {
        this.data = data;
        this.examinationsLeft = 4 * maxFrames;
      }
      /**
       * Get the payload length of an ID3v2.4 frame.
       *
       * @param offset - Offset of the frame payload in the frame data, directly after the frame header
       * @param header - The 10 frame header bytes
       * @param syncSafeLength - Frame size decoded as a synchsafe integer
       */
      getFrameLength(offset, header, syncSafeLength) {
        const plainLength = UINT32_BE.get(header, 4);
        if (plainLength === syncSafeLength) {
          return syncSafeLength;
        }
        if (header.subarray(4, 8).some((byte) => byte & 128)) {
          return plainLength;
        }
        const syncSafeEnd = offset + syncSafeLength;
        const plainEnd = offset + plainLength;
        const syncSafeSequence = this.isFrameSequence(syncSafeEnd);
        const plainSequence = this.isFrameSequence(plainEnd);
        if (syncSafeSequence) {
          return syncSafeLength;
        }
        if (plainSequence && syncSafeSequence === false) {
          return plainLength;
        }
        return this.frameLengthsAt(syncSafeEnd) === void 0 && this.frameLengthsAt(plainEnd) ? plainLength : syncSafeLength;
      }
      /**
       * Check whether the padding, the end of the tag, or frames leading to one of those start at the given offset.
       * The frames following may themselves have an ambiguous size: both readings are followed.
       * Each offset is resolved once per tag.
       *
       * @returns `undefined` if the number of offsets to examine in this tag is exhausted
       */
      isFrameSequence(start) {
        const known = this.frameSequences;
        const pending = [start];
        while (pending.length > 0) {
          const offset = pending[pending.length - 1];
          if (!known.has(offset)) {
            if (this.examinationsLeft <= 0) {
              return void 0;
            }
            this.examinationsLeft--;
            const frameLengths = this.frameLengthsAt(offset);
            if (typeof frameLengths === "object") {
              const ends = frameLengths.map((frameLength) => offset + 10 + frameLength);
              const unknown = ends.find((end) => !known.has(end));
              if (unknown !== void 0 && !ends.some((end) => known.get(end))) {
                pending.push(unknown);
                continue;
              }
              known.set(offset, ends.some((end) => known.get(end)));
            } else {
              known.set(offset, frameLengths === true);
            }
          }
          pending.pop();
        }
        return known.get(start);
      }
      /**
       * Get what starts at the given offset.
       *
       * @returns `true` for the padding or the end of the tag, the possible payload lengths for a frame,
       *   or `undefined` if neither starts here
       */
      frameLengthsAt(offset) {
        const data = this.data;
        if (offset >= data.length) {
          return offset === data.length ? true : void 0;
        }
        if (data[offset] === 0) {
          return offset >= this.getPaddingStart() ? true : void 0;
        }
        if (offset + 10 > data.length || !/^[A-Z0-9]{4}$/.test(textDecode(data.subarray(offset, offset + 4), "ascii"))) {
          return void 0;
        }
        const remaining = data.length - offset - 10;
        const lengths = [UINT32_BE.get(data, offset + 4)];
        if (!data.subarray(offset + 4, offset + 8).some((byte) => byte & 128)) {
          const syncSafeLength = UINT32SYNCSAFE.get(data, offset + 4);
          if (syncSafeLength !== lengths[0]) {
            lengths.push(syncSafeLength);
          }
        }
        const fitting = lengths.filter((length) => length <= remaining);
        return fitting.length > 0 ? fitting : void 0;
      }
      /**
       * Offset directly after the last non-zero byte of the tag
       */
      getPaddingStart() {
        if (this.paddingStart === void 0) {
          let paddingStart = this.data.length;
          while (paddingStart > 0 && this.data[paddingStart - 1] === 0) {
            paddingStart--;
          }
          this.paddingStart = paddingStart;
        }
        return this.paddingStart;
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/ID3v2ChapterToken.js
var ChapterInfo;
var init_ID3v2ChapterToken = __esm({
  "node_modules/music-metadata/lib/id3v2/ID3v2ChapterToken.js"() {
    init_lib3();
    ChapterInfo = {
      len: 16,
      get: (buf, off) => {
        const startOffset = UINT32_BE.get(buf, off + 8);
        const endOffset = UINT32_BE.get(buf, off + 12);
        return {
          startTime: UINT32_BE.get(buf, off),
          endTime: UINT32_BE.get(buf, off + 4),
          startOffset: startOffset === 4294967295 ? void 0 : startOffset,
          endOffset: endOffset === 4294967295 ? void 0 : endOffset
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/FrameParser.js
function parseGenre(origVal, maxEntries = defaultMaxMetadataEntries) {
  const genres = [];
  const addGenre = (value) => {
    if (genres.length >= maxEntries) {
      throw new Id3v2ContentError(`TCON value count ${genres.length + 1} exceeds entry limit ${maxEntries}`);
    }
    genres.push(value);
  };
  let word = "";
  for (let offset = 0; offset < origVal.length; ) {
    const open = origVal.indexOf("(", offset);
    if (open < 0) {
      word += origVal.slice(offset);
      break;
    }
    word += origVal.slice(offset, open);
    if (origVal[open + 1] === "(") {
      word += "(";
      offset = open + 2;
      continue;
    }
    const close = origVal.indexOf(")", open + 1);
    if (close < 0) {
      break;
    }
    if (word !== "") {
      addGenre(word);
      word = "";
    }
    const genre = parseGenreCode(origVal.slice(open + 1, close));
    if (genre) {
      addGenre(genre);
    }
    offset = close + 1;
  }
  if (word) {
    if (genres.length === 0 && word.match(/^\d*$/)) {
      word = parseGenreCode(word);
    }
    if (word) {
      addGenre(word);
    }
  }
  return genres;
}
function parseGenreCode(code) {
  if (code === "RX") {
    return "Remix";
  }
  if (code === "CR") {
    return "Cover";
  }
  if (code.match(/^\d*$/)) {
    return Genres[Number.parseInt(code, 10)];
  }
}
function makeUnexpectedMajorVersionError2(majorVer) {
  throw new Id3v2ContentError(`Unexpected majorVer: ${majorVer}`);
}
var import_debug3, debug3, defaultEnc, urlEnc, FrameParser, Id3v2ContentError;
var init_FrameParser = __esm({
  "node_modules/music-metadata/lib/id3v2/FrameParser.js"() {
    import_debug3 = __toESM(require_src(), 1);
    init_lib3();
    init_Allocation();
    init_Util();
    init_Util();
    init_ID3v1Parser();
    init_ParseError();
    init_FrameHeader();
    init_ID3v2ChapterToken();
    init_ID3v2Token();
    debug3 = (0, import_debug3.default)("music-metadata:id3v2:frame-parser");
    defaultEnc = "latin1";
    urlEnc = { encoding: defaultEnc, bom: false };
    FrameParser = class _FrameParser {
      maxEntries;
      embeddedFrameDepth = 0;
      major;
      warningCollector;
      /**
       * Create id3v2 frame parser
       * @param major - Major version, e.g. (4) for  id3v2.4
       * @param warningCollector - Used to collect decode issue
       */
      constructor(major, warningCollector, maxEntries = defaultMaxMetadataEntries) {
        this.maxEntries = maxEntries;
        this.major = major;
        this.warningCollector = warningCollector;
      }
      validateTextValues = (count, context) => {
        if (count > this.maxEntries) {
          throw new Id3v2ContentError(`${context} value count ${count} exceeds entry limit ${this.maxEntries}`);
        }
      };
      readData(uint8Array, type, includeCovers) {
        if (uint8Array.length === 0) {
          if (type === "CHAP" || type === "CTOC") {
            throw new Id3v2ContentError(`Truncated ${type} header`);
          }
          this.warningCollector.addWarning(`id3v2.${this.major} header has empty tag type=${type}`);
          return;
        }
        const { encoding, bom } = TextEncodingToken.get(uint8Array, 0);
        const length = uint8Array.length;
        let offset = 0;
        let output = [];
        const nullTerminatorLength = _FrameParser.getNullTerminatorLength(encoding);
        let fzero;
        debug3(`Parsing tag type=${type}, encoding=${encoding}, bom=${bom}`);
        switch (type !== "TXXX" && type[0] === "T" ? "T*" : type) {
          case "T*":
          // 4.2.1. Text information frames - details
          case "GRP1":
          // iTunes-specific ID3v2 grouping field
          case "GP1":
          // iTunes-specific ID3v2.2 grouping field
          case "IPL":
          // v2.2: Involved people list
          case "IPLS":
          // v2.3: Involved people list
          case "MVIN":
          case "MVNM":
          case "PCS":
          case "PCST": {
            let text;
            try {
              text = _FrameParser.trimNullPadding(decodeString(uint8Array.subarray(1), encoding));
            } catch (error) {
              if (error instanceof Error) {
                this.warningCollector.addWarning(`id3v2.${this.major} type=${type} header has invalid string value: ${error.message}`);
                break;
              }
              throw error;
            }
            switch (type) {
              case "TMCL":
              // Musician credits list
              case "TIPL":
              // Involved people list
              case "IPL":
              // v2.2: Involved people list
              case "IPLS":
                output = this.functionList(this.splitValue(type, text));
                break;
              case "TRK":
              case "TRCK":
              case "TPOS":
              case "TIT1":
              case "TIT2":
              case "TIT3":
                output = text;
                break;
              case "TCOM":
              case "TEXT":
              case "TOLY":
              case "TOPE":
              case "TPE1":
              case "TSRC":
                output = this.splitValue(type, text);
                break;
              case "TCO":
              case "TCON": {
                const genres = [];
                for (const value of this.splitValue(type, text)) {
                  for (const genre of parseGenre(value, this.maxEntries)) {
                    this.validateTextValues(genres.length + 1, "TCON");
                    genres.push(genre);
                  }
                }
                output = genres;
                break;
              }
              case "PCS":
              case "PCST":
                output = this.major >= 4 ? this.splitValue(type, text) : [text];
                output = Array.isArray(output) && output[0] === "" ? 1 : 0;
                break;
              default:
                output = this.major >= 4 ? this.splitValue(type, text) : [text];
            }
            break;
          }
          case "TXXX": {
            const idAndData = _FrameParser.readIdentifierAndData(uint8Array.subarray(1), encoding);
            output = {
              description: idAndData.id,
              text: this.splitValue(type, _FrameParser.trimNullPadding(decodeString(idAndData.data, encoding)), idAndData.id)
            };
            break;
          }
          case "PIC":
          case "APIC":
            if (includeCovers) {
              const pic = {};
              uint8Array = uint8Array.subarray(1);
              switch (this.major) {
                case 2:
                  pic.format = decodeString(uint8Array.subarray(0, 3), "latin1");
                  uint8Array = uint8Array.subarray(3);
                  break;
                case 3:
                case 4:
                  fzero = findZero(uint8Array, defaultEnc);
                  pic.format = decodeString(uint8Array.subarray(0, fzero), defaultEnc);
                  uint8Array = uint8Array.subarray(fzero + 1);
                  break;
                default:
                  throw makeUnexpectedMajorVersionError2(this.major);
              }
              pic.format = _FrameParser.fixPictureMimeType(pic.format);
              pic.type = AttachedPictureType[uint8Array[0]];
              uint8Array = uint8Array.subarray(1);
              fzero = findZero(uint8Array, encoding);
              pic.description = decodeString(uint8Array.subarray(0, fzero), encoding);
              uint8Array = uint8Array.subarray(fzero + nullTerminatorLength);
              pic.data = uint8Array;
              output = pic;
            }
            break;
          case "CNT":
          case "PCNT":
            output = decodeUintBE(uint8Array);
            break;
          case "SYLT": {
            const syltHeader = SyncTextHeader.get(uint8Array, 0);
            uint8Array = uint8Array.subarray(SyncTextHeader.len);
            const result = {
              descriptor: "",
              language: syltHeader.language,
              contentType: syltHeader.contentType,
              timeStampFormat: syltHeader.timeStampFormat,
              syncText: []
            };
            let readSyllables = false;
            while (uint8Array.length > 0) {
              const nullStr = _FrameParser.readNullTerminatedString(uint8Array, syltHeader.encoding);
              uint8Array = uint8Array.subarray(nullStr.len);
              if (readSyllables) {
                this.validateTextValues(result.syncText.length + 1, "SYLT");
                const timestamp = UINT32_BE.get(uint8Array, 0);
                uint8Array = uint8Array.subarray(UINT32_BE.len);
                result.syncText.push({
                  text: nullStr.text,
                  timestamp
                });
              } else {
                result.descriptor = nullStr.text;
                readSyllables = true;
              }
            }
            output = result;
            break;
          }
          case "ULT":
          case "USLT":
          case "COM":
          case "COMM": {
            const textHeader = TextHeader.get(uint8Array, offset);
            offset += TextHeader.len;
            const descriptorStr = _FrameParser.readNullTerminatedString(uint8Array.subarray(offset), textHeader.encoding);
            offset += descriptorStr.len;
            const textStr = _FrameParser.readNullTerminatedString(uint8Array.subarray(offset), textHeader.encoding);
            const comments = {
              language: textHeader.language,
              descriptor: descriptorStr.text,
              text: textStr.text
            };
            output = comments;
            break;
          }
          case "UFID": {
            const ufid = _FrameParser.readIdentifierAndData(uint8Array, defaultEnc);
            output = { owner_identifier: ufid.id, identifier: ufid.data };
            break;
          }
          case "PRIV": {
            const priv = _FrameParser.readIdentifierAndData(uint8Array, defaultEnc);
            output = { owner_identifier: priv.id, data: priv.data };
            break;
          }
          case "POPM": {
            uint8Array = uint8Array.subarray(offset);
            const emailStr = _FrameParser.readNullTerminatedString(uint8Array, urlEnc);
            const email = emailStr.text;
            uint8Array = uint8Array.subarray(emailStr.len);
            if (uint8Array.length === 0) {
              this.warningCollector.addWarning(`id3v2.${this.major} type=${type} POPM frame missing rating byte`);
              output = { email, rating: 0, counter: void 0 };
              break;
            }
            const rating = UINT8.get(uint8Array, 0);
            const counterBytes = uint8Array.subarray(UINT8.len);
            output = {
              email,
              rating,
              counter: counterBytes.length > 0 ? decodeUintBE(counterBytes) : void 0
            };
            break;
          }
          case "GEOB": {
            const encoding2 = TextEncodingToken.get(uint8Array, 0);
            uint8Array = uint8Array.subarray(1);
            const mimeTypeStr = _FrameParser.readNullTerminatedString(uint8Array, urlEnc);
            const mimeType = mimeTypeStr.text;
            uint8Array = uint8Array.subarray(mimeTypeStr.len);
            const filenameStr = _FrameParser.readNullTerminatedString(uint8Array, encoding2);
            const filename = filenameStr.text;
            uint8Array = uint8Array.subarray(filenameStr.len);
            const descriptionStr = _FrameParser.readNullTerminatedString(uint8Array, encoding2);
            const description = descriptionStr.text;
            uint8Array = uint8Array.subarray(descriptionStr.len);
            const geob = {
              type: mimeType,
              filename,
              description,
              data: uint8Array
            };
            output = geob;
            break;
          }
          // W-Frames:
          case "WCOM":
          case "WCOP":
          case "WOAF":
          case "WOAR":
          case "WOAS":
          case "WORS":
          case "WPAY":
          case "WPUB":
            output = _FrameParser.readNullTerminatedString(uint8Array, urlEnc).text;
            break;
          case "WXXX": {
            const encoding2 = TextEncodingToken.get(uint8Array, 0);
            uint8Array = uint8Array.subarray(1);
            const descriptionStr = _FrameParser.readNullTerminatedString(uint8Array, encoding2);
            const description = descriptionStr.text;
            uint8Array = uint8Array.subarray(descriptionStr.len);
            output = { description, url: _FrameParser.trimNullPadding(decodeString(uint8Array, defaultEnc)) };
            break;
          }
          case "WFD":
          case "WFED": {
            const prefixed = uint8Array[0] <= 3;
            output = prefixed ? _FrameParser.readNullTerminatedString(uint8Array.subarray(1), { encoding, bom }).text : _FrameParser.readNullTerminatedString(uint8Array, urlEnc).text;
            break;
          }
          case "MCDI": {
            output = uint8Array.subarray(0, length);
            break;
          }
          // ID3v2 Chapters 1.0
          // https://mutagen-specs.readthedocs.io/en/latest/id3/id3v2-chapters-1.0.html#chapter-frame
          case "CHAP": {
            debug3("Reading CHAP");
            fzero = uint8Array.indexOf(0);
            if (fzero < 0) {
              throw new Id3v2ContentError("Missing CHAP element ID terminator");
            }
            if (length - fzero - 1 < ChapterInfo.len) {
              throw new Id3v2ContentError("Truncated CHAP header");
            }
            const chapter = {
              label: decodeString(uint8Array.subarray(0, fzero), defaultEnc),
              info: ChapterInfo.get(uint8Array, fzero + 1),
              frames: this.readEmbeddedFrames(uint8Array, fzero + 1 + ChapterInfo.len, includeCovers)
            };
            output = chapter;
            break;
          }
          // ID3v2 Chapters 1.0
          // https://mutagen-specs.readthedocs.io/en/latest/id3/id3v2-chapters-1.0.html#table-of-contents-frame
          case "CTOC": {
            debug3("Reading CTOC");
            const idEnd = uint8Array.indexOf(0);
            if (idEnd < 0) {
              throw new Id3v2ContentError("Missing CTOC element ID terminator");
            }
            if (length - idEnd - 1 < 2) {
              throw new Id3v2ContentError("Truncated CTOC header");
            }
            const label = decodeString(uint8Array.subarray(0, idEnd), defaultEnc);
            offset = idEnd + 1;
            const flags = UINT8.get(uint8Array, offset++);
            const topLevel = (flags & 2) !== 0;
            const ordered = (flags & 1) !== 0;
            const entryCount = UINT8.get(uint8Array, offset++);
            const childElementIds = [];
            for (let i = 0; i < entryCount; i++) {
              const end = uint8Array.indexOf(0, offset);
              if (end < 0) {
                throw new Id3v2ContentError("Truncated CTOC child element ID");
              }
              const childId = decodeString(uint8Array.subarray(offset, end), defaultEnc);
              childElementIds.push(childId);
              offset = end + 1;
            }
            const toc = {
              label,
              flags: { topLevel, ordered },
              childElementIds,
              // Optional embedded sub-frames (e.g. TIT2) follow after the child list.
              frames: this.readEmbeddedFrames(uint8Array, offset, includeCovers)
            };
            output = toc;
            break;
          }
          default:
            debug3(`Warning: unsupported id3v2-tag-type: ${type}`);
            break;
        }
        return output;
      }
      readEmbeddedFrames(data, offset, includeCovers) {
        const frames = /* @__PURE__ */ new Map();
        const headerLength = getFrameHeaderLength(this.major);
        while (offset < data.length) {
          if (data.length - offset < headerLength) {
            throw new Id3v2ContentError("Truncated embedded ID3v2 frame header");
          }
          const frame = readFrameHeader(data.subarray(offset), this.major, this.warningCollector);
          offset += headerLength;
          if (frame.length > data.length - offset) {
            throw new Id3v2ContentError(`Embedded ID3v2 frame ${frame.id} size ${frame.length} exceeds remaining chapter data`);
          }
          this.validateTextValues(frames.size + 1, "Embedded frame");
          if (this.embeddedFrameDepth >= 32) {
            throw new Id3v2ContentError("Embedded ID3v2 frame nesting exceeds limit 32");
          }
          ++this.embeddedFrameDepth;
          let value;
          try {
            value = this.readData(data.subarray(offset, offset + frame.length), frame.id, includeCovers);
          } finally {
            --this.embeddedFrameDepth;
          }
          offset += frame.length;
          frames.set(frame.id, value);
        }
        return frames;
      }
      static readNullTerminatedString(uint8Array, encoding) {
        const originalLen = uint8Array.length;
        const zeroIndex = findZero(uint8Array, encoding.encoding);
        if (zeroIndex >= originalLen) {
          return {
            text: decodeString(uint8Array, encoding.encoding),
            len: originalLen
          };
        }
        const txt = uint8Array.subarray(0, zeroIndex);
        return {
          text: decodeString(txt, encoding.encoding),
          len: zeroIndex + _FrameParser.getNullTerminatorLength(encoding.encoding)
        };
      }
      static fixPictureMimeType(pictureType) {
        pictureType = pictureType.toLocaleLowerCase();
        switch (pictureType) {
          case "jpg":
            return "image/jpeg";
          case "png":
            return "image/png";
        }
        return pictureType;
      }
      /**
       * Converts TMCL (Musician credits list) or TIPL (Involved people list)
       * @param entries
       */
      functionList(entries) {
        const roles = /* @__PURE__ */ new Map();
        for (let i = 0; i < entries.length; i += 2) {
          const role = entries[i];
          const people = entries[i + 1];
          if (role === void 0 || people === void 0) {
            break;
          }
          const names = splitText(people, ",", "people-list", this.validateTextValues, { keepEmpty: true });
          roles.set(role, (roles.get(role) ?? []).concat(names));
        }
        return Object.fromEntries(roles);
      }
      /**
       * id3v2.4 defines that multiple T* values are separated by 0x00
       * id3v2.3 defines that TCOM, TEXT, TOLY, TOPE & TPE1 values are separated by /
       * (TCON/TCO genre values are NOT slash-separated in ID3v2.3)
       * @param tag - Tag name
       * @param text - Concatenated tag value
       * @param description - User text description, for legacy slash-separated list compatibility
       * @returns Split tag value
       */
      splitValue(tag, text, description = "") {
        let values;
        if (this.major < 4) {
          values = splitText(text, "\0", tag, this.validateTextValues, { keepEmpty: true });
          if (values.length > 1) {
            if (tag !== "IPL" && tag !== "IPLS") {
              this.warningCollector.addWarning(`ID3v2.${this.major} ${tag} uses non standard null-separator.`);
            }
          } else if ([
            /* v2.3: */
            "TPE1",
            "TPE2",
            "TPE3",
            "TPE4",
            "TCOM",
            "TEXT",
            "TOLY",
            "TOPE",
            /* v2.2: */
            "TP1",
            "TCM",
            "TXT",
            "TOA",
            "TOL",
            "TSRC",
            // Retain legacy support for nonstandard slash-separated credits.
            "IPL",
            "IPLS"
          ].includes(tag) || // Preserve arbitrary TXXX text (XML, URLs, paths, etc.). Only known list
          // descriptions retain compatibility with Picard's legacy '/' separator.
          // https://picard-docs.musicbrainz.org/en/v2.13/config/options_tags_compatibility_id3.html
          tag === "TXXX" && [
            "ARTISTS",
            "MUSICBRAINZ ARTIST ID",
            "MUSICBRAINZ COMPOSER ID",
            "MUSICBRAINZ ORIGINAL ARTIST ID",
            "MUSICBRAINZ ALBUM ARTIST ID",
            "MUSICBRAINZ ALBUM TYPE",
            "ISRC"
          ].includes(description.toUpperCase())) {
            values = splitText(text, "/", tag, this.validateTextValues, { keepEmpty: true });
          }
        } else {
          values = splitText(text, "\0", tag, this.validateTextValues, { keepEmpty: true });
        }
        return _FrameParser.trimArray(values);
      }
      static trimArray(values) {
        return values.map((value) => _FrameParser.trimNullPadding(value).trim());
      }
      static trimNullPadding(value) {
        let end = value.length;
        while (end > 0 && value.charCodeAt(end - 1) === 0) {
          end--;
        }
        return end === value.length ? value : value.slice(0, end);
      }
      static readIdentifierAndData(uint8Array, encoding) {
        const idStr = _FrameParser.readNullTerminatedString(uint8Array, { encoding, bom: false });
        return { id: idStr.text, data: uint8Array.subarray(idStr.len) };
      }
      static getNullTerminatorLength(enc) {
        return enc.startsWith("utf-16") ? 2 : 1;
      }
    };
    Id3v2ContentError = class extends makeUnexpectedFileContentError("id3v2") {
    };
  }
});

// node_modules/music-metadata/lib/id3v2/ID3v2Parser.js
var ID3v2Parser_exports = {};
__export(ID3v2Parser_exports, {
  ID3v2Parser: () => ID3v2Parser
});
function makeUnexpectedMajorVersionError3(majorVer) {
  throw new Id3v2ContentError(`Unexpected majorVer: ${majorVer}`);
}
var ID3v2Parser;
var init_ID3v2Parser = __esm({
  "node_modules/music-metadata/lib/id3v2/ID3v2Parser.js"() {
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_FrameHeader();
    init_FrameParser();
    init_ID3v2Token();
    ID3v2Parser = class _ID3v2Parser extends BasicParser {
      static removeUnsyncBytes(buffer) {
        let readI = 0;
        let writeI = 0;
        while (readI < buffer.length - 1) {
          if (readI !== writeI) {
            buffer[writeI] = buffer[readI];
          }
          readI += buffer[readI] === 255 && buffer[readI + 1] === 0 ? 2 : 1;
          writeI++;
        }
        if (readI < buffer.length) {
          buffer[writeI++] = buffer[readI];
        }
        return buffer.subarray(0, writeI);
      }
      static readFrameData(uint8Array, frameHeader, majorVer, includeCovers, warningCollector, maxEntries) {
        const frameParser = new FrameParser(majorVer, warningCollector, maxEntries);
        switch (majorVer) {
          case 2:
            return frameParser.readData(uint8Array, frameHeader.id, includeCovers);
          case 3:
          case 4:
            if (frameHeader.flags?.format.unsynchronisation) {
              uint8Array = _ID3v2Parser.removeUnsyncBytes(uint8Array);
            }
            if (frameHeader.flags?.format.data_length_indicator) {
              uint8Array = uint8Array.subarray(4, uint8Array.length);
            }
            return frameParser.readData(uint8Array, frameHeader.id, includeCovers);
          default:
            throw makeUnexpectedMajorVersionError3(majorVer);
        }
      }
      /**
       * Create a combined tag key, of tag & description
       * @param tag e.g.: COM
       * @param description e.g. iTunPGAP
       * @returns string e.g. COM:iTunPGAP
       */
      static makeDescriptionTagName(tag, description) {
        return tag + (description ? `:${description}` : "");
      }
      id3Header;
      headerType;
      async parse() {
        const id3Header = await this.tokenizer.readToken(ID3v2Header);
        if (id3Header.fileIdentifier !== "ID3") {
          throw new Id3v2ContentError("expected ID3-header file-identifier 'ID3' was not found");
        }
        const fileSize = this.tokenizer.fileInfo.size;
        if (fileSize !== void 0) {
          const remainingBytes = fileSize - this.tokenizer.position;
          if (id3Header.size > remainingBytes) {
            throw new Id3v2ContentError(`ID3v2 tag size ${id3Header.size} exceeds remaining file size ${remainingBytes}`);
          }
        }
        this.id3Header = id3Header;
        this.headerType = `ID3v2.${id3Header.version.major}`;
        await this.parseId3Data(id3Header.size);
        if (id3Header.version.major === 4 && id3Header.flags.footer) {
          await this.tokenizer.ignore(10);
        }
        const chapters = this.mapId3v2Chapters(this.metadata.native[this.headerType]);
        this.metadata.setFormat("chapters", chapters);
      }
      static getExtendedHeaderSize(data, major) {
        if (data.length < UINT32_BE.len) {
          throw new Id3v2ContentError("ID3v2 extended header size field exceeds tag boundary");
        }
        const extendedHeaderSize = major === 4 ? UINT32SYNCSAFE.get(data, 0) : UINT32_BE.get(data, 0) + 4;
        const minimumSize = major === 4 ? 6 : 10;
        if (extendedHeaderSize < minimumSize || extendedHeaderSize > data.length) {
          throw new Id3v2ContentError(`Invalid ID3v2 extended header size: ${extendedHeaderSize}`);
        }
        return extendedHeaderSize;
      }
      async parseId3Data(dataLen) {
        const uint8Array = await readBuffer(this.tokenizer, dataLen, this.options, void 0, (message) => new Id3v2ContentError(message));
        const tags = this.parseMetadata(uint8Array);
        for (const tag of tags) {
          switch (tag.id) {
            case "TXXX":
              if (tag.value) {
                await this.handleTag(tag, tag.value.text, () => tag.value.description);
              }
              break;
            default:
              await (Array.isArray(tag.value) ? Promise.all(tag.value.map((value) => this.addTag(tag.id, value))) : this.addTag(tag.id, tag.value));
          }
        }
        if (this.id3Header.version.major === 3) {
          await this.mapRecordingDate(tags);
        }
      }
      async mapRecordingDate(tags) {
        const text = (id) => tags.findLast((tag) => tag.id === id && tag.value.at(-1))?.value?.at(-1);
        const discogs = tags.findLast((tag) => tag.id === "TXXX" && tag.value.description.toUpperCase() === "DISCOGS_RELEASED" && tag.value.text.at(-1));
        const explicit = text("TDRC") ?? text("TDRV") ?? discogs?.value?.text.at(-1);
        if (explicit) {
          await this.metadata.postMap(this.headerType, { id: "date", value: explicit });
          return;
        }
        const year = text("TYER");
        if (!year || !/^\d{4}$/.test(year)) {
          return;
        }
        let date = year;
        const dayMonth = text("TDAT");
        if (dayMonth && /^\d{4}$/.test(dayMonth)) {
          const day = Number(dayMonth.slice(0, 2));
          const month = Number(dayMonth.slice(2));
          const y = Number(year);
          const leapYear = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
          const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
          if (day >= 1 && day <= daysInMonth[month - 1]) {
            date += `-${dayMonth.slice(2)}-${dayMonth.slice(0, 2)}`;
            const time = text("TIME");
            if (time && /^([01]\d|2[0-3])[0-5]\d$/.test(time)) {
              date += `T${time.slice(0, 2)}:${time.slice(2)}`;
            }
          }
        }
        await this.metadata.postMap(this.headerType, { id: "date", value: date });
      }
      async handleTag(tag, values, descriptor, resolveValue = (value) => value) {
        await Promise.all(values.map((value) => this.addTag(_ID3v2Parser.makeDescriptionTagName(tag.id, descriptor(value)), resolveValue(value))));
      }
      async addTag(id, value) {
        await this.metadata.addTag(this.headerType, id, value);
      }
      static *frames(data, header, warnings, maxEntries) {
        if (header.flags.unsynchronisation && header.version.major < 4) {
          data = _ID3v2Parser.removeUnsyncBytes(data);
        }
        if (header.flags.isExtendedHeader) {
          data = data.subarray(_ID3v2Parser.getExtendedHeaderSize(data, header.version.major));
        }
        const frameLengthResolver = new Id3v24FrameLengthResolver(data, maxEntries);
        let offset = 0;
        let frameCount = 0;
        while (true) {
          if (offset === data.length) {
            break;
          }
          if (data[offset] === 0) {
            if (data.subarray(offset).some((byte) => byte !== 0)) {
              warnings.addWarning("Non-zero bytes found in ID3v2 padding");
            }
            break;
          }
          const frameHeaderLength = getFrameHeaderLength(header.version.major);
          if (offset + frameHeaderLength > data.length) {
            warnings.addWarning("Illegal ID3v2 tag length");
            break;
          }
          const frameHeaderBytes = data.subarray(offset, offset + frameHeaderLength);
          offset += frameHeaderLength;
          const frameHeader = readFrameHeader(frameHeaderBytes, header.version.major, warnings);
          if (header.version.major === 4) {
            const frameLength = frameLengthResolver.getFrameLength(offset, frameHeaderBytes, frameHeader.length);
            if (frameLength !== frameHeader.length) {
              warnings.addWarning(`ID3v2.4 frame ${frameHeader.id} size is not a synchsafe integer, read it as a plain 32-bit integer`, "plain-frame-length");
              frameHeader.length = frameLength;
            }
          }
          if (++frameCount > maxEntries) {
            throw new Id3v2ContentError("Frame count exceeds entry limit");
          }
          const frameDataBytes = data.subarray(offset, offset + frameHeader.length);
          offset += frameHeader.length;
          yield { frameHeader, frameDataBytes };
        }
      }
      parseMetadata(data) {
        const tags = [];
        for (const { frameHeader, frameDataBytes } of _ID3v2Parser.frames(data, this.id3Header, this.metadata, getMaxMetadataEntries(this.options))) {
          const values = _ID3v2Parser.readFrameData(frameDataBytes, frameHeader, this.id3Header.version.major, !this.options.skipCovers, this.metadata, getMaxMetadataEntries(this.options));
          if (values) {
            tags.push({ id: frameHeader.id, value: values });
          }
        }
        return tags;
      }
      /**
       * Convert parsed ID3v2 chapter frames (CHAP / CTOC) to common chapter metadata.
       *
       * This function expects the `native` tags already to contain parsed `CHAP` and `CTOC` frame values,
       * as produced by `FrameParser.readData`.
       */
      mapId3v2Chapters(id3Tags) {
        if (!id3Tags) {
          return;
        }
        const chapFrames = id3Tags.filter((t) => t.id === "CHAP").map((t) => t.value);
        if (!chapFrames.length) {
          return;
        }
        const tocFrames = id3Tags.filter((t) => t.id === "CTOC").map((t) => t.value);
        const topLevelToc = tocFrames.find((t) => t.flags.topLevel);
        const chapterById = /* @__PURE__ */ new Map();
        for (const chap of chapFrames) {
          chapterById.set(chap.label, chap);
        }
        const orderedIds = topLevelToc?.childElementIds;
        const chapters = [];
        const maxChapterCount = getMaxChapterCount(this.options);
        const source = orderedIds ?? [...chapterById.keys()].sort((left, right) => (chapterById.get(left)?.info.startTime ?? 0) - (chapterById.get(right)?.info.startTime ?? 0));
        for (const id of source) {
          const chap = chapterById.get(id);
          if (!chap) {
            continue;
          }
          const frames = chap.frames;
          const title = frames.get("TIT2") ?? "";
          if (chapters.length >= maxChapterCount) {
            this.metadata.addWarning(`Chapter count exceeds the ${maxChapterCount} chapter limit`);
            break;
          }
          chapters.push({
            id,
            title,
            url: frames.get("WXXX"),
            start: chap.info.startTime / 1e3,
            end: chap.info.endTime / 1e3,
            image: frames.get("APIC")
          });
        }
        return chapters.length ? chapters : void 0;
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/ID3v2Loader.js
async function parseID3v2(metadata, tokenizer, options) {
  const Parser = await id3v2TagLoader.load();
  await new Parser(metadata, tokenizer, options).parse();
}
var id3v2TagLoader;
var init_ID3v2Loader = __esm({
  "node_modules/music-metadata/lib/id3v2/ID3v2Loader.js"() {
    id3v2TagLoader = {
      parserType: "id3v2",
      leadingHeader: true,
      extensions: [],
      mimeTypes: [],
      async load() {
        return (await Promise.resolve().then(() => (init_ID3v2Parser(), ID3v2Parser_exports))).ID3v2Parser;
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/EmbeddedID3v2.js
async function parseEmbeddedID3v2(metadata, tokenizer, options, size) {
  validateAllocation(size, options);
  if (size < ID3v2Header.len || tokenizer.fileInfo.size !== void 0 && size > tokenizer.fileInfo.size - tokenizer.position) {
    throw new EndOfStreamError();
  }
  const embeddedTokenizer = createTokenizerView(tokenizer, size);
  try {
    await parseID3v2(metadata, embeddedTokenizer, options);
    await embeddedTokenizer.consumeRemainder();
  } catch (error) {
    if (error instanceof TokenizerBoundaryError) {
      throw new Id3v2ContentError(`Embedded ID3v2 read exceeds chunk boundary: ${error.message}`);
    }
    throw error;
  } finally {
    await embeddedTokenizer.close();
  }
}
var init_EmbeddedID3v2 = __esm({
  "node_modules/music-metadata/lib/id3v2/EmbeddedID3v2.js"() {
    init_lib();
    init_Allocation();
    init_FrameParser();
    init_ID3v2Loader();
    init_ID3v2Token();
  }
});

// node_modules/music-metadata/lib/iff/index.js
var Header2;
var init_iff = __esm({
  "node_modules/music-metadata/lib/iff/index.js"() {
    init_lib3();
    init_FourCC();
    Header2 = {
      len: 8,
      get: (buf, off) => {
        return {
          // Chunk type ID
          chunkID: FourCcToken.get(buf, off),
          // Chunk size
          chunkSize: Number(BigInt(UINT32_BE.get(buf, off + 4)))
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/aiff/AiffToken.js
var compressionTypes, AiffContentError, SoundDataHeader, Common;
var init_AiffToken = __esm({
  "node_modules/music-metadata/lib/aiff/AiffToken.js"() {
    init_lib3();
    init_FourCC();
    init_ParseError();
    compressionTypes = {
      ima4: "IMA4 ADPCM",
      NONE: "not compressed	PCM	Apple Computer",
      sowt: "PCM (byte swapped)",
      fl32: "32-bit floating point IEEE 32-bit float",
      fl64: "64-bit floating point IEEE 64-bit float	Apple Computer",
      alaw: "ALaw 2:1	8-bit ITU-T G.711 A-law",
      ulaw: "\xB5Law 2:1	8-bit ITU-T G.711 \xB5-law	Apple Computer",
      ULAW: "CCITT G.711 u-law 8-bit ITU-T G.711 \xB5-law",
      ALAW: "CCITT G.711 A-law 8-bit ITU-T G.711 A-law",
      FL32: "Float 32	IEEE 32-bit float "
    };
    AiffContentError = class extends makeUnexpectedFileContentError("AIFF") {
    };
    SoundDataHeader = {
      len: 8,
      get: (buf, off) => ({
        offset: UINT32_BE.get(buf, off),
        blockSize: UINT32_BE.get(buf, off + 4)
      })
    };
    Common = class {
      len;
      isAifc;
      constructor(header, isAifc) {
        this.isAifc = isAifc;
        const minimumChunkSize = isAifc ? 22 : 18;
        if (header.chunkSize < minimumChunkSize) {
          throw new AiffContentError(`COMMON CHUNK size should always be at least ${minimumChunkSize}`);
        }
        this.len = header.chunkSize;
      }
      get(buf, off) {
        const shift = UINT16_BE.get(buf, off + 8) - 16398;
        const baseSampleRate = UINT16_BE.get(buf, off + 8 + 2);
        const res = {
          numChannels: UINT16_BE.get(buf, off),
          numSampleFrames: UINT32_BE.get(buf, off + 2),
          sampleSize: UINT16_BE.get(buf, off + 6),
          sampleRate: shift < 0 ? baseSampleRate >> Math.abs(shift) : baseSampleRate << shift
        };
        if (this.isAifc) {
          res.compressionType = FourCcToken.get(buf, off + 18);
          if (this.len > 22) {
            const strLen = UINT8.get(buf, off + 22);
            if (strLen > 0) {
              const padding = (strLen + 1) % 2;
              if (23 + strLen + padding === this.len) {
                res.compressionName = new StringType(strLen, "latin1").get(buf, off + 23);
              } else {
                throw new AiffContentError("Illegal pstring length");
              }
            } else {
              res.compressionName = void 0;
            }
          }
        } else {
          res.compressionName = "PCM";
        }
        return res;
      }
    };
  }
});

// node_modules/music-metadata/lib/aiff/AiffParser.js
var AiffParser_exports = {};
__export(AiffParser_exports, {
  AIFFParser: () => AIFFParser
});
var import_debug4, debug4, AIFFParser;
var init_AiffParser = __esm({
  "node_modules/music-metadata/lib/aiff/AiffParser.js"() {
    import_debug4 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_FourCC();
    init_EmbeddedID3v2();
    init_iff();
    init_AiffToken();
    init_AiffToken();
    debug4 = (0, import_debug4.default)("music-metadata:parser:aiff");
    AIFFParser = class extends BasicParser {
      isCompressed = null;
      soundDataBytes;
      soundDataComplete = false;
      common;
      async parse() {
        const header = await this.readToken(Header2);
        if (header.chunkID !== "FORM") {
          throw new AiffContentError("Invalid Chunk-ID, expected 'FORM'");
        }
        const type = await this.readToken(FourCcToken);
        switch (type) {
          case "AIFF":
            this.metadata.setFormat("container", type);
            this.isCompressed = false;
            break;
          case "AIFC":
            this.metadata.setFormat("container", "AIFF-C");
            this.isCompressed = true;
            break;
          default:
            throw new AiffContentError(`Unsupported AIFF type: ${type}`);
        }
        this.metadata.setFormat("lossless", !this.isCompressed);
        this.metadata.setAudioOnly();
        let remaining = header.chunkSize - FourCcToken.len;
        if (remaining < 0) {
          throw new AiffContentError(`Invalid FORM chunk size: ${header.chunkSize}`);
        }
        try {
          while (remaining >= Header2.len) {
            debug4(`Reading AIFF chunk at offset=${this.tokenizer.position}`);
            const chunkHeader = await this.readToken(Header2);
            remaining -= Header2.len;
            const available = this.tokenizer.fileInfo.size;
            if (chunkHeader.chunkSize > remaining || available !== void 0 && chunkHeader.chunkSize > available - this.tokenizer.position) {
              throw new AiffContentError(`Chunk ${chunkHeader.chunkID} size ${chunkHeader.chunkSize} exceeds remaining FORM data`);
            }
            const nextChunk = 2 * Math.round(chunkHeader.chunkSize / 2);
            const bytesRead = await this.readData(chunkHeader);
            const ignored = await this.tokenizer.ignore(nextChunk - bytesRead);
            if (chunkHeader.chunkID === "SSND") {
              this.soundDataComplete = ignored === nextChunk - bytesRead;
            }
            remaining -= nextChunk;
          }
        } catch (err) {
          if (err instanceof EndOfStreamError) {
            debug4("End-of-stream");
          } else {
            throw err;
          }
        }
        const common = this.common;
        if (common?.compressionType === "ima4" && common.numChannels > 0 && common.numSampleFrames > 0 && common.sampleRate > 0 && this.soundDataComplete && this.soundDataBytes === common.numSampleFrames * common.numChannels * 34) {
          const samples = common.numSampleFrames * 64;
          this.metadata.setFormat("numberOfSamples", samples);
          this.metadata.setFormat("duration", samples / common.sampleRate);
        }
        const duration = this.metadata.format.duration;
        if (this.soundDataBytes !== void 0 && duration !== void 0 && Number.isFinite(duration) && duration > 0) {
          this.metadata.setFormat("bitrate", 8 * this.soundDataBytes / duration);
        }
      }
      async readData(header) {
        switch (header.chunkID) {
          case "COMM": {
            if (this.isCompressed === null) {
              throw new AiffContentError("Failed to parse AIFF.COMM chunk when compression type is unknown");
            }
            const common = await this.readToken(new Common(header, this.isCompressed));
            this.common = common;
            this.metadata.setFormat("bitsPerSample", common.sampleSize);
            this.metadata.setFormat("sampleRate", common.sampleRate);
            this.metadata.setFormat("numberOfChannels", common.numChannels);
            this.metadata.setFormat("numberOfSamples", common.numSampleFrames);
            this.metadata.setFormat("duration", common.numSampleFrames / common.sampleRate);
            if (common.compressionName || common.compressionType) {
              this.metadata.setFormat("codec", common.compressionName ?? compressionTypes[common.compressionType]);
            }
            return header.chunkSize;
          }
          case "ID3 ": {
            await parseEmbeddedID3v2(this.metadata, this.tokenizer, this.options, header.chunkSize);
            return header.chunkSize;
          }
          case "SSND": {
            this.soundDataComplete = false;
            if (header.chunkSize < SoundDataHeader.len) {
              throw new AiffContentError("SSND chunk is too small to contain its header");
            }
            const sound = await this.readToken(SoundDataHeader);
            const payloadSize = header.chunkSize - SoundDataHeader.len;
            if (sound.offset > payloadSize) {
              throw new AiffContentError("SSND alignment offset exceeds its payload size");
            }
            this.soundDataBytes = payloadSize - sound.offset;
            return SoundDataHeader.len;
          }
          case "NAME":
          // Sample name chunk
          case "AUTH":
          // Author chunk
          case "(c) ":
          // Copyright chunk
          case "ANNO":
            return this.readTextChunk(header);
          default:
            debug4(`Ignore chunk id=${header.chunkID}, size=${header.chunkSize}`);
            return 0;
        }
      }
      async readTextChunk(header) {
        const value = await this.readToken(new StringType(header.chunkSize, "ascii"));
        let valueCount = 1;
        for (let offset = value.indexOf("\0"); offset >= 0; offset = value.indexOf("\0", offset + 1)) {
          ++valueCount;
        }
        if (valueCount > getMaxMetadataEntries(this.options)) {
          throw new AiffContentError(`Text value count ${valueCount} exceeds entry limit ${getMaxMetadataEntries(this.options)}`);
        }
        const values = value.split("\0").map((v) => v.trim()).filter((v) => v?.length);
        await Promise.all(values.map((v) => this.metadata.addTag("AIFF", header.chunkID, v)));
        return header.chunkSize;
      }
    };
  }
});

// node_modules/music-metadata/lib/aiff/AiffLoader.js
var aiffParserLoader;
var init_AiffLoader = __esm({
  "node_modules/music-metadata/lib/aiff/AiffLoader.js"() {
    aiffParserLoader = {
      parserType: "aiff",
      extensions: [".aif", ".aiff", ".aifc"],
      mimeTypes: ["audio/aiff", "audio/aif", "audio/aifc", "application/aiff"],
      async load() {
        return (await Promise.resolve().then(() => (init_AiffParser(), AiffParser_exports))).AIFFParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/apev2/Apev2Loader.js
var apeParserLoader, apeTagLoader;
var init_Apev2Loader = __esm({
  "node_modules/music-metadata/lib/apev2/Apev2Loader.js"() {
    apeParserLoader = {
      parserType: "apev2",
      extensions: [".ape"],
      mimeTypes: ["audio/ape", "audio/monkeys-audio"],
      async load() {
        return (await Promise.resolve().then(() => (init_APEv2Parser(), APEv2Parser_exports))).APEv2Parser;
      }
    };
    apeTagLoader = {
      parserType: "ape-tag",
      leadingHeader: true,
      extensions: [],
      mimeTypes: [],
      async load() {
        return (await Promise.resolve().then(() => (init_APEv2Parser(), APEv2Parser_exports))).APEv2TagParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/type.js
var TrackType, TrackTypeValueToKeyMap;
var init_type = __esm({
  "node_modules/music-metadata/lib/type.js"() {
    init_ID3v2Token();
    TrackType = {
      video: 1,
      audio: 2,
      complex: 3,
      logo: 4,
      subtitle: 17,
      button: 18,
      control: 32,
      /** Timed metadata (library extension to the Matroska track types). */
      metadata: 33
    };
    TrackTypeValueToKeyMap = {
      [TrackType.video]: "video",
      [TrackType.audio]: "audio",
      [TrackType.complex]: "complex",
      [TrackType.logo]: "logo",
      [TrackType.subtitle]: "subtitle",
      [TrackType.button]: "button",
      [TrackType.control]: "control",
      [TrackType.metadata]: "metadata"
    };
  }
});

// node_modules/win-guid/lib/guid.js
function parseWindowsGuid(guid) {
  let s = guid.trim();
  if (s.length !== 36 || s[8] !== "-" || s[13] !== "-" || s[18] !== "-" || s[23] !== "-") {
    throw new Error(`Invalid GUID format: ${guid}`);
  }
  let v;
  const out = new Uint8Array(16);
  v = parseInt(s.slice(0, 8), 16);
  out[0] = v & 255;
  out[1] = v >>> 8 & 255;
  out[2] = v >>> 16 & 255;
  out[3] = v >>> 24 & 255;
  v = parseInt(s.slice(9, 13), 16);
  out[4] = v & 255;
  out[5] = v >>> 8 & 255;
  v = parseInt(s.slice(14, 18), 16);
  out[6] = v & 255;
  out[7] = v >>> 8 & 255;
  v = parseInt(s.slice(19, 23), 16);
  out[8] = v >>> 8 & 255;
  out[9] = v & 255;
  v = parseInt(s.slice(24, 32), 16);
  out[10] = v >>> 24 & 255;
  out[11] = v >>> 16 & 255;
  out[12] = v >>> 8 & 255;
  out[13] = v & 255;
  v = parseInt(s.slice(32, 36), 16);
  out[14] = v >>> 8 & 255;
  out[15] = v & 255;
  for (let i = 0; i < 16; i++) {
    if (!Number.isFinite(out[i])) {
      throw new Error(`Invalid GUID format: ${guid}`);
    }
  }
  if (!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(s)) {
    throw new Error(`Invalid GUID format: ${guid}`);
  }
  return out;
}
var Guid;
var init_guid = __esm({
  "node_modules/win-guid/lib/guid.js"() {
    Guid = class _Guid {
      constructor(bytes) {
        if (bytes.length !== 16)
          throw new Error("GUID must be exactly 16 bytes");
        this.bytes = bytes;
      }
      static fromString(guid) {
        return new _Guid(parseWindowsGuid(guid));
      }
      /**
       * Convert Windows / CFBF byte order into canonical GUID string:
       * xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
       */
      toString() {
        const b = this.bytes;
        const hx = (n) => n.toString(16).padStart(2, "0");
        const g1 = hx(b[3]) + hx(b[2]) + hx(b[1]) + hx(b[0]);
        const g2 = hx(b[5]) + hx(b[4]);
        const g3 = hx(b[7]) + hx(b[6]);
        const g4 = hx(b[8]) + hx(b[9]);
        const g5 = hx(b[10]) + hx(b[11]) + hx(b[12]) + hx(b[13]) + hx(b[14]) + hx(b[15]);
        return `${g1}-${g2}-${g3}-${g4}-${g5}`.toUpperCase();
      }
      /**
       * Compare against a Uint8Array containing GUID bytes
       * in Windows / CFBF layout.
       */
      equals(buf, offset = 0) {
        if (offset < 0 || buf.length - offset < 16)
          return false;
        const a = this.bytes;
        for (let i = 0; i < 16; i++) {
          if (buf[offset + i] !== a[i])
            return false;
        }
        return true;
      }
    };
  }
});

// node_modules/music-metadata/lib/asf/AsfGuid.js
var AsfGuid;
var init_AsfGuid = __esm({
  "node_modules/music-metadata/lib/asf/AsfGuid.js"() {
    init_guid();
    AsfGuid = class _AsfGuid {
      // 10.1 Top-level ASF object GUIDs
      static HeaderObject = new _AsfGuid("75B22630-668E-11CF-A6D9-00AA0062CE6C");
      static DataObject = new _AsfGuid("75B22636-668E-11CF-A6D9-00AA0062CE6C");
      static SimpleIndexObject = new _AsfGuid("33000890-E5B1-11CF-89F4-00A0C90349CB");
      static IndexObject = new _AsfGuid("D6E229D3-35DA-11D1-9034-00A0C90349BE");
      static MediaObjectIndexObject = new _AsfGuid("FEB103F8-12AD-4C64-840F-2A1D2F7AD48C");
      static TimecodeIndexObject = new _AsfGuid("3CB73FD0-0C4A-4803-953D-EDF7B6228F0C");
      // 10.2 Header Object GUIDs
      static FilePropertiesObject = new _AsfGuid("8CABDCA1-A947-11CF-8EE4-00C00C205365");
      static StreamPropertiesObject = new _AsfGuid("B7DC0791-A9B7-11CF-8EE6-00C00C205365");
      static HeaderExtensionObject = new _AsfGuid("5FBF03B5-A92E-11CF-8EE3-00C00C205365");
      static CodecListObject = new _AsfGuid("86D15240-311D-11D0-A3A4-00A0C90348F6");
      static ScriptCommandObject = new _AsfGuid("1EFB1A30-0B62-11D0-A39B-00A0C90348F6");
      static MarkerObject = new _AsfGuid("F487CD01-A951-11CF-8EE6-00C00C205365");
      static BitrateMutualExclusionObject = new _AsfGuid("D6E229DC-35DA-11D1-9034-00A0C90349BE");
      static ErrorCorrectionObject = new _AsfGuid("75B22635-668E-11CF-A6D9-00AA0062CE6C");
      static ContentDescriptionObject = new _AsfGuid("75B22633-668E-11CF-A6D9-00AA0062CE6C");
      static ExtendedContentDescriptionObject = new _AsfGuid("D2D0A440-E307-11D2-97F0-00A0C95EA850");
      static ContentBrandingObject = new _AsfGuid("2211B3FA-BD23-11D2-B4B7-00A0C955FC6E");
      static StreamBitratePropertiesObject = new _AsfGuid("7BF875CE-468D-11D1-8D82-006097C9A2B2");
      static ContentEncryptionObject = new _AsfGuid("2211B3FB-BD23-11D2-B4B7-00A0C955FC6E");
      static ExtendedContentEncryptionObject = new _AsfGuid("298AE614-2622-4C17-B935-DAE07EE9289C");
      static DigitalSignatureObject = new _AsfGuid("2211B3FC-BD23-11D2-B4B7-00A0C955FC6E");
      static PaddingObject = new _AsfGuid("1806D474-CADF-4509-A4BA-9AABCB96AAE8");
      // 10.3 Header Extension Object GUIDs
      static ExtendedStreamPropertiesObject = new _AsfGuid("14E6A5CB-C672-4332-8399-A96952065B5A");
      static AdvancedMutualExclusionObject = new _AsfGuid("A08649CF-4775-4670-8A16-6E35357566CD");
      static GroupMutualExclusionObject = new _AsfGuid("D1465A40-5A79-4338-B71B-E36B8FD6C249");
      static StreamPrioritizationObject = new _AsfGuid("D4FED15B-88D3-454F-81F0-ED5C45999E24");
      static BandwidthSharingObject = new _AsfGuid("A69609E6-517B-11D2-B6AF-00C04FD908E9");
      static LanguageListObject = new _AsfGuid("7C4346A9-EFE0-4BFC-B229-393EDE415C85");
      static MetadataObject = new _AsfGuid("C5F8CBEA-5BAF-4877-8467-AA8C44FA4CCA");
      static MetadataLibraryObject = new _AsfGuid("44231C94-9498-49D1-A141-1D134E457054");
      static IndexParametersObject = new _AsfGuid("D6E229DF-35DA-11D1-9034-00A0C90349BE");
      static MediaObjectIndexParametersObject = new _AsfGuid("6B203BAD-3F11-48E4-ACA8-D7613DE2CFA7");
      static TimecodeIndexParametersObject = new _AsfGuid("F55E496D-9797-4B5D-8C8B-604DFE9BFB24");
      static CompatibilityObject = new _AsfGuid("26F18B5D-4584-47EC-9F5F-0E651F0452C9");
      static AdvancedContentEncryptionObject = new _AsfGuid("43058533-6981-49E6-9B74-AD12CB86D58C");
      // 10.4 Stream Properties Object Stream Type GUIDs
      static AudioMedia = new _AsfGuid("F8699E40-5B4D-11CF-A8FD-00805F5C442B");
      static VideoMedia = new _AsfGuid("BC19EFC0-5B4D-11CF-A8FD-00805F5C442B");
      static CommandMedia = new _AsfGuid("59DACFC0-59E6-11D0-A3AC-00A0C90348F6");
      static JFIF_Media = new _AsfGuid("B61BE100-5B4E-11CF-A8FD-00805F5C442B");
      static Degradable_JPEG_Media = new _AsfGuid("35907DE0-E415-11CF-A917-00805F5C442B");
      static FileTransferMedia = new _AsfGuid("91BD222C-F21C-497A-8B6D-5AA86BFC0185");
      static BinaryMedia = new _AsfGuid("3AFB65E2-47EF-40F2-AC2C-70A90D71D343");
      static ASF_Index_Placeholder_Object = new _AsfGuid("D9AADE20-7C17-4F9C-BC28-8555DD98E2A2");
      static fromBin(bin, offset = 0) {
        return new _AsfGuid(_AsfGuid.decode(bin, offset));
      }
      /**
       * Decode GUID in format like "B503BF5F-2EA9-CF11-8EE3-00C00C205365"
       * @param objectId Binary GUID
       * @param offset Read offset in bytes, default 0
       * @returns GUID as dashed hexadecimal representation
       */
      static decode(objectId, offset = 0) {
        return new Guid(objectId.subarray(offset, offset + 16)).toString();
      }
      /**
       * Decode stream type
       * @param mediaType Media type GUID
       * @returns Media type
       */
      static decodeMediaType(mediaType) {
        switch (mediaType.str) {
          case _AsfGuid.AudioMedia.str:
            return "audio";
          case _AsfGuid.VideoMedia.str:
            return "video";
          case _AsfGuid.CommandMedia.str:
            return "command";
          case _AsfGuid.Degradable_JPEG_Media.str:
            return "degradable-jpeg";
          case _AsfGuid.FileTransferMedia.str:
            return "file-transfer";
          case _AsfGuid.BinaryMedia.str:
            return "binary";
        }
      }
      /**
       * Encode GUID
       * @param guid GUID like: "B503BF5F-2EA9-CF11-8EE3-00C00C205365"
       * @returns Encoded Binary GUID
       */
      static encode(guid) {
        return parseWindowsGuid(guid);
      }
      str;
      constructor(str) {
        this.str = str;
      }
      equals(guid) {
        return this.str === guid.str;
      }
      toBin() {
        return _AsfGuid.encode(this.str);
      }
    };
  }
});

// node_modules/music-metadata/lib/asf/AsfUtil.js
function getParserForAttr(i) {
  return attributeParsers[i];
}
function parseUnicodeAttr(uint8Array) {
  return stripNulls(decodeString(uint8Array, "utf-16le"));
}
function parseByteArrayAttr(buf) {
  return new Uint8Array(buf);
}
function parseBoolAttr(buf, offset = 0) {
  return parseWordAttr(buf, offset) === 1;
}
function parseDWordAttr(buf, offset = 0) {
  return UINT32_LE.get(buf, offset);
}
function parseQWordAttr(buf, offset = 0) {
  return UINT64_LE.get(buf, offset);
}
function parseWordAttr(buf, offset = 0) {
  return UINT16_LE.get(buf, offset);
}
var attributeParsers;
var init_AsfUtil = __esm({
  "node_modules/music-metadata/lib/asf/AsfUtil.js"() {
    init_lib3();
    init_Util();
    attributeParsers = [
      parseUnicodeAttr,
      parseByteArrayAttr,
      parseBoolAttr,
      parseDWordAttr,
      parseQWordAttr,
      parseWordAttr,
      parseByteArrayAttr
    ];
  }
});

// node_modules/music-metadata/lib/asf/AsfObject.js
async function readString(reader) {
  const length = await reader.readNumber(UINT16_LE);
  return (await reader.readToken(new StringType(length * 2, "utf-16le"))).replace("\0", "");
}
async function readCodecEntries(tokenizer, payloadSize, maxEntries = defaultMaxMetadataEntries) {
  const reader = createTokenizerView(tokenizer, payloadSize);
  const entries = [];
  try {
    const codecHeader = await reader.readToken(CodecListObjectHeader);
    if (codecHeader.entryCount > maxEntries) {
      throw new AsfContentParseError(`ASF Codec List entry count ${codecHeader.entryCount} exceeds entry limit ${maxEntries}`);
    }
    for (let i = 0; i < codecHeader.entryCount; ++i) {
      entries.push(await readCodecEntry(reader));
    }
    await reader.consumeRemainder();
  } catch (error) {
    if (error instanceof EndOfStreamError || error instanceof TokenizerBoundaryError) {
      throw new AsfContentParseError(`Unexpected end of ASF Codec List Object: ${error.message}`);
    }
    throw error;
  } finally {
    await reader.close();
  }
  return entries;
}
async function readInformation(reader) {
  const length = await reader.readNumber(UINT16_LE);
  return reader.readToken(new Uint8ArrayType(length));
}
async function readCodecEntry(reader) {
  const type = await reader.readNumber(UINT16_LE);
  return {
    type: {
      videoCodec: (type & 1) === 1,
      audioCodec: (type & 2) === 2
    },
    codecName: await readString(reader),
    description: await readString(reader),
    information: await readInformation(reader)
  };
}
var AsfContentParseError, ByteCursor, DataType2, TopLevelHeaderObjectToken, HeaderObjectToken, State, FilePropertiesObject, StreamPropertiesObject, HeaderExtensionObject, CodecListObjectHeader, ContentDescriptionObjectState, ExtendedContentDescriptionObjectState, ExtendedStreamPropertiesObjectState, MetadataObjectState, MetadataLibraryObjectState, WmPictureToken;
var init_AsfObject = __esm({
  "node_modules/music-metadata/lib/asf/AsfObject.js"() {
    init_Allocation();
    init_lib();
    init_lib3();
    init_ID3v2Token();
    init_ParseError();
    init_AsfGuid();
    init_AsfUtil();
    AsfContentParseError = class extends makeUnexpectedFileContentError("ASF") {
    };
    ByteCursor = class {
      context;
      data;
      position = 0;
      constructor(buf, off, length, context) {
        this.context = context;
        if (off < 0 || length < 0 || length > buf.length - off) {
          throw new AsfContentParseError(`Truncated ${context}`);
        }
        this.data = buf.subarray(off, off + length);
      }
      get remaining() {
        return this.data.length - this.position;
      }
      require(length, message = `Truncated ${this.context}`) {
        if (length > this.remaining) {
          throw new AsfContentParseError(message);
        }
      }
      read(token) {
        this.require(token.len);
        const value = token.get(this.data, this.position);
        this.position += token.len;
        return value;
      }
      bytes(length, message) {
        this.require(length, message);
        const start = this.position;
        this.position += length;
        return this.data.subarray(start, this.position);
      }
    };
    DataType2 = {
      /**
       * Unicode string. The data consists of a sequence of Unicode characters.
       */
      UnicodeString: 0,
      /**
       * BYTE array. The type of data is implementation-specific.
       */
      ByteArray: 1,
      /**
       * BOOL. The data is 2 bytes long and should be interpreted as a 16-bit unsigned integer. Only 0x0000 or 0x0001 are permitted values.
       */
      Bool: 2,
      /**
       * DWORD. The data is 4 bytes long and should be interpreted as a 32-bit unsigned integer.
       */
      DWord: 3,
      /**
       * QWORD. The data is 8 bytes long and should be interpreted as a 64-bit unsigned integer.
       */
      QWord: 4,
      /**
       * WORD. The data is 2 bytes long and should be interpreted as a 16-bit unsigned integer.
       */
      Word: 5
    };
    TopLevelHeaderObjectToken = {
      len: 30,
      get: (buf, off) => {
        const base = HeaderObjectToken.get(buf, off);
        if (base.objectSize < TopLevelHeaderObjectToken.len) {
          throw new AsfContentParseError(`Invalid ASF top-level header object size: ${base.objectSize}`);
        }
        return {
          ...base,
          numberOfHeaderObjects: UINT32_LE.get(buf, off + 24)
          // reserved: 2 bytes
        };
      }
    };
    HeaderObjectToken = {
      len: 24,
      get: (buf, off) => {
        const objectSize = UINT64_LE.get(buf, off + 16);
        if (objectSize < BigInt(HeaderObjectToken.len) || objectSize > BigInt(Number.MAX_SAFE_INTEGER)) {
          throw new AsfContentParseError(`Invalid ASF header object size: ${objectSize}`);
        }
        const header = {
          objectId: AsfGuid.fromBin(buf, off),
          objectSize: Number(objectSize)
        };
        return header;
      }
    };
    State = class {
      len;
      constructor(header) {
        this.len = header.objectSize - HeaderObjectToken.len;
      }
      postProcessTag(tags, name, valueType, data) {
        if (name === "WM/Picture") {
          tags.push({ id: name, value: WmPictureToken.fromBuffer(data) });
        } else {
          const parseAttr = getParserForAttr(valueType);
          if (!parseAttr) {
            throw new AsfContentParseError(`unexpected value headerType: ${valueType}`);
          }
          const buffer = data;
          const minimumLength = valueType === DataType2.QWord ? 8 : valueType === DataType2.DWord ? 4 : valueType === DataType2.Bool || valueType === DataType2.Word ? 2 : 0;
          if (buffer.length < minimumLength) {
            throw new AsfContentParseError(`Truncated ASF attribute ${name} of type ${valueType}`);
          }
          tags.push({ id: name, value: parseAttr(buffer) });
        }
      }
    };
    FilePropertiesObject = class extends State {
      static guid = AsfGuid.FilePropertiesObject;
      get(buf, off) {
        const flags = UINT32_LE.get(buf, off + 64);
        return {
          fileId: AsfGuid.fromBin(buf, off),
          fileSize: UINT64_LE.get(buf, off + 16),
          creationDate: UINT64_LE.get(buf, off + 24),
          dataPacketsCount: UINT64_LE.get(buf, off + 32),
          playDuration: UINT64_LE.get(buf, off + 40),
          sendDuration: UINT64_LE.get(buf, off + 48),
          preroll: UINT64_LE.get(buf, off + 56),
          flags: {
            broadcast: (flags & 1) !== 0,
            seekable: (flags & 2) !== 0
          },
          // flagsNumeric: Token.UINT32_LE.get(buf, off + 64),
          minimumDataPacketSize: UINT32_LE.get(buf, off + 68),
          maximumDataPacketSize: UINT32_LE.get(buf, off + 72),
          maximumBitrate: UINT32_LE.get(buf, off + 76)
        };
      }
    };
    StreamPropertiesObject = class extends State {
      static guid = AsfGuid.StreamPropertiesObject;
      get(buf, off) {
        const available = Math.min(this.len, buf.length - off);
        if (available < 54) {
          throw new AsfContentParseError("Truncated Stream Properties Object");
        }
        const typeSpecificSize = UINT32_LE.get(buf, off + 40);
        const correctionSize = UINT32_LE.get(buf, off + 44);
        if (typeSpecificSize + correctionSize > available - 54) {
          throw new AsfContentParseError("ASF stream data exceeds Stream Properties Object payload");
        }
        const result = {
          streamType: AsfGuid.decodeMediaType(AsfGuid.fromBin(buf, off)),
          errorCorrectionType: AsfGuid.fromBin(buf, off + 16),
          streamNumber: UINT16_LE.get(buf, off + 48) & 127
        };
        const data = off + 54;
        if (result.streamType === "audio" && typeSpecificSize >= 16) {
          result.codecId = `0x${UINT16_LE.get(buf, data).toString(16).padStart(4, "0")}`;
          result.audio = {
            channels: UINT16_LE.get(buf, data + 2),
            samplingFrequency: UINT32_LE.get(buf, data + 4)
          };
          const bitDepth = UINT16_LE.get(buf, data + 14);
          if (bitDepth > 0) {
            result.audio.bitDepth = bitDepth;
          }
          const bytesPerSecond = UINT32_LE.get(buf, data + 8);
          if (bytesPerSecond > 0) {
            result.bitrate = bytesPerSecond * 8;
          }
        } else if (result.streamType === "video" && typeSpecificSize >= 11) {
          result.video = {
            pixelWidth: UINT32_LE.get(buf, data),
            pixelHeight: UINT32_LE.get(buf, data + 4)
          };
          const formatSize = UINT16_LE.get(buf, data + 9);
          if (formatSize > typeSpecificSize - 11) {
            throw new AsfContentParseError("ASF video format data exceeds stream data");
          }
          if (formatSize >= 20) {
            result.codecId = new StringType(4, "ascii").get(buf, data + 27);
          }
        }
        return result;
      }
    };
    HeaderExtensionObject = class {
      static guid = AsfGuid.HeaderExtensionObject;
      len;
      constructor() {
        this.len = 22;
      }
      get(buf, off) {
        if (off < 0 || this.len > buf.length - off) {
          throw new AsfContentParseError("Truncated Header Extension Object");
        }
        const view = new DataView(buf.buffer, buf.byteOffset + off, this.len);
        return {
          reserved1: AsfGuid.fromBin(buf, off),
          reserved2: view.getUint16(16, true),
          extensionDataSize: view.getUint32(18, true)
        };
      }
    };
    CodecListObjectHeader = {
      len: 20,
      get: (buf, off) => {
        const view = new DataView(buf.buffer, off);
        return {
          entryCount: view.getUint16(16, true)
        };
      }
    };
    ContentDescriptionObjectState = class _ContentDescriptionObjectState extends State {
      static guid = AsfGuid.ContentDescriptionObject;
      static contentDescTags = ["Title", "Author", "Copyright", "Description", "Rating"];
      get(buf, off) {
        const cursor = new ByteCursor(buf, off, this.len, "Content Description Object");
        const lengths = cursor.bytes(10, "Truncated Content Description Object");
        const tags = [];
        for (const [i, tagName] of _ContentDescriptionObjectState.contentDescTags.entries()) {
          const length = UINT16_LE.get(lengths, i * 2);
          const value = cursor.bytes(length, `${tagName} length ${length} exceeds Content Description payload`);
          if (length > 0) {
            tags.push({ id: tagName, value: parseUnicodeAttr(value) });
          }
        }
        return tags;
      }
    };
    ExtendedContentDescriptionObjectState = class extends State {
      static guid = AsfGuid.ExtendedContentDescriptionObject;
      get(buf, off) {
        const cursor = new ByteCursor(buf, off, this.len, "Extended Content Description Object");
        const tags = [];
        const attrCount = cursor.read(UINT16_LE);
        if (attrCount > cursor.remaining / 6) {
          throw new AsfContentParseError("Extended Content Description count exceeds payload");
        }
        for (let i = 0; i < attrCount; i += 1) {
          cursor.require(6, "Truncated Extended Content Description record");
          const nameLen = cursor.read(UINT16_LE);
          cursor.require(nameLen + 4, "Extended Content Description name exceeds payload");
          const name = parseUnicodeAttr(cursor.bytes(nameLen, "Extended Content Description name exceeds payload"));
          const valueType = cursor.read(UINT16_LE);
          const valueLen = cursor.read(UINT16_LE);
          const value = cursor.bytes(valueLen, "Extended Content Description value exceeds payload");
          this.postProcessTag(tags, name, valueType, value);
        }
        return tags;
      }
    };
    ExtendedStreamPropertiesObjectState = class extends State {
      static guid = AsfGuid.ExtendedStreamPropertiesObject;
      get(buf, off) {
        const end = off + Math.min(this.len, buf.length - off);
        if (end - off < 64) {
          throw new AsfContentParseError("Truncated Extended Stream Properties Object");
        }
        const flags = UINT32_LE.get(buf, off + 44);
        const result = {
          startTime: UINT64_LE.get(buf, off),
          endTime: UINT64_LE.get(buf, off + 8),
          dataBitrate: UINT32_LE.get(buf, off + 16),
          bufferSize: UINT32_LE.get(buf, off + 20),
          initialBufferFullness: UINT32_LE.get(buf, off + 24),
          alternateDataBitrate: UINT32_LE.get(buf, off + 28),
          alternateBufferSize: UINT32_LE.get(buf, off + 32),
          alternateInitialBufferFullness: UINT32_LE.get(buf, off + 36),
          maximumObjectSize: UINT32_LE.get(buf, off + 40),
          flags: {
            reliableFlag: (flags & 1) !== 0,
            seekableFlag: (flags & 2) !== 0,
            resendLiveCleanpointsFlag: (flags & 8) !== 0
          },
          streamNumber: UINT16_LE.get(buf, off + 48) & 127,
          streamLanguageId: UINT16_LE.get(buf, off + 50),
          averageTimePerFrame: Number(UINT64_LE.get(buf, off + 52)),
          streamNameCount: UINT16_LE.get(buf, off + 60),
          payloadExtensionSystems: UINT16_LE.get(buf, off + 62),
          streamNames: [],
          streamPropertiesObject: null
        };
        let cursor = off + 64;
        const requireBytes = (length) => {
          if (length > end - cursor) {
            throw new AsfContentParseError("ASF extended stream data exceeds object payload");
          }
        };
        for (let index = 0; index < result.streamNameCount; ++index) {
          requireBytes(4);
          const language = UINT16_LE.get(buf, cursor);
          const length = UINT16_LE.get(buf, cursor + 2);
          cursor += 4;
          requireBytes(length);
          result.streamNames.push({
            streamLanguageId: language,
            streamName: parseUnicodeAttr(buf.subarray(cursor, cursor + length))
          });
          cursor += length;
        }
        for (let index = 0; index < result.payloadExtensionSystems; ++index) {
          requireBytes(22);
          const length = UINT32_LE.get(buf, cursor + 18);
          cursor += 22;
          requireBytes(length);
          cursor += length;
        }
        if (cursor < end) {
          requireBytes(HeaderObjectToken.len);
          const header = HeaderObjectToken.get(buf, cursor);
          if (!header.objectId.equals(AsfGuid.StreamPropertiesObject) || header.objectSize !== end - cursor) {
            throw new AsfContentParseError("Invalid embedded ASF Stream Properties Object");
          }
          result.streamPropertiesObject = new StreamPropertiesObject(header).get(buf, cursor + HeaderObjectToken.len);
        }
        return result;
      }
    };
    MetadataObjectState = class extends State {
      static guid = AsfGuid.MetadataObject;
      get(uint8Array, off) {
        const cursor = new ByteCursor(uint8Array, off, this.len, "Metadata Object");
        const tags = [];
        const descriptionRecordsCount = cursor.read(UINT16_LE);
        if (descriptionRecordsCount > cursor.remaining / 12) {
          throw new AsfContentParseError("Metadata record count exceeds payload");
        }
        for (let i = 0; i < descriptionRecordsCount; i += 1) {
          cursor.require(12, "Truncated Metadata record header");
          cursor.read(UINT32_LE);
          const nameLen = cursor.read(UINT16_LE);
          const dataType = cursor.read(UINT16_LE);
          const dataLen = cursor.read(UINT32_LE);
          const name = parseUnicodeAttr(cursor.bytes(nameLen, "Metadata name exceeds payload"));
          const data = cursor.bytes(dataLen, "Metadata value exceeds payload");
          this.postProcessTag(tags, name, dataType, data);
        }
        return tags;
      }
    };
    MetadataLibraryObjectState = class extends MetadataObjectState {
      static guid = AsfGuid.MetadataLibraryObject;
    };
    WmPictureToken = class _WmPictureToken {
      static fromBuffer(buffer) {
        const pic = new _WmPictureToken(buffer.length);
        return pic.get(buffer, 0);
      }
      len;
      constructor(len) {
        this.len = len;
      }
      get(buffer, offset) {
        const payload = buffer.subarray(offset, offset + this.len);
        if (payload.length < 5) {
          throw new AsfContentParseError("Truncated ASF picture header");
        }
        const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
        const typeId = view.getUint8(0);
        const size = view.getUint32(1, true);
        let index = 5;
        const readString2 = (field) => {
          const start = index;
          while (index + 2 <= payload.length) {
            const codeUnit = view.getUint16(index, true);
            index += 2;
            if (codeUnit === 0) {
              return new StringType(index - start - 2, "utf-16le").get(payload, start);
            }
          }
          throw new AsfContentParseError(`Unterminated ASF picture ${field}`);
        };
        const format = readString2("MIME type");
        const description = readString2("description");
        return {
          type: AttachedPictureType[typeId],
          format,
          description,
          size,
          data: payload.slice(index)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/asf/AsfParser.js
var AsfParser_exports = {};
__export(AsfParser_exports, {
  AsfParser: () => AsfParser
});
var import_debug5, debug5, headerType, AsfParser;
var init_AsfParser = __esm({
  "node_modules/music-metadata/lib/asf/AsfParser.js"() {
    import_debug5 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_type();
    init_AsfGuid();
    init_AsfObject();
    init_AsfObject();
    debug5 = (0, import_debug5.default)("music-metadata:parser:ASF");
    headerType = "asf";
    AsfParser = class extends BasicParser {
      streams = /* @__PURE__ */ new Map();
      codecs = [];
      extendedStreams = /* @__PURE__ */ new Map();
      streamBitrates = /* @__PURE__ */ new Map();
      async parse() {
        const header = await this.readToken(TopLevelHeaderObjectToken);
        if (!header.objectId.equals(AsfGuid.HeaderObject)) {
          throw new AsfContentParseError(`expected asf header; but was not found; got: ${header.objectId.str}`);
        }
        if (header.numberOfHeaderObjects < 1 || header.numberOfHeaderObjects > 1e4) {
          throw new AsfContentParseError(`Unrealistic number of ASF header objects: ${header.numberOfHeaderObjects}`);
        }
        await this.parseObjectHeaders(header.numberOfHeaderObjects, header.objectSize - TopLevelHeaderObjectToken.len);
        for (const stream of this.streams.values()) {
          const type = stream.streamType === "audio" ? TrackType.audio : stream.streamType === "video" ? TrackType.video : stream.streamType === "command" ? TrackType.control : stream.streamType === "binary" ? TrackType.metadata : void 0;
          const codec = this.codecs.find((codec2) => {
            if (type === TrackType.audio && codec2.type.audioCodec && codec2.information.length >= 2) {
              return stream.codecId === `0x${UINT16_LE.get(codec2.information, 0).toString(16).padStart(4, "0")}`;
            }
            return type === TrackType.video && codec2.type.videoCodec && codec2.information.length >= 4 && stream.codecId === new StringType(4, "ascii").get(codec2.information, 0);
          });
          const track = { id: stream.streamNumber, type };
          const extended = this.extendedStreams.get(stream.streamNumber);
          if (stream.codecId !== void 0) {
            track.codecId = stream.codecId;
          }
          if (codec) {
            track.codecName = codec.codecName;
          }
          if (stream.audio) {
            track.audio = stream.audio;
          }
          if (stream.video) {
            track.video = stream.video;
          }
          if (extended) {
            if (extended.endTime > extended.startTime) {
              track.duration = Number(extended.endTime - extended.startTime) / 1e3;
            }
            const name = extended.streamNames[0]?.streamName;
            if (name) {
              track.name = name;
            }
            if (track.video && extended.averageTimePerFrame > 0) {
              track.video.frameRate = 1e7 / extended.averageTimePerFrame;
            }
          }
          const bitrate = this.streamBitrates.get(stream.streamNumber) ?? (extended && extended.dataBitrate > 0 ? extended.dataBitrate : stream.bitrate);
          if (bitrate !== void 0) {
            track.bitrate = bitrate;
          }
          this.metadata.addStreamInfo(track);
        }
        const audio = [...this.streams.values()].find((stream) => stream.audio)?.audio;
        if (audio) {
          this.metadata.setFormat("sampleRate", audio.samplingFrequency);
          this.metadata.setFormat("numberOfChannels", audio.channels);
          if (audio.bitDepth !== void 0) {
            this.metadata.setFormat("bitsPerSample", audio.bitDepth);
          }
        }
      }
      async parseObjectHeaders(numberOfObjectHeaders, remainingHeaderSize) {
        let tags;
        for (let index = 0; index < numberOfObjectHeaders; ++index) {
          const { header, payloadSize } = await this.readObjectHeader(remainingHeaderSize, "header");
          debug5("header GUID=%s", header.objectId.str);
          switch (header.objectId.str) {
            case FilePropertiesObject.guid.str: {
              this.validateAllocationSize(payloadSize, "File Properties Object");
              const fpo = await this.readToken(new FilePropertiesObject(header));
              if (!fpo.flags.broadcast) {
                const duration = Number(fpo.playDuration) / 1e7 - Number(fpo.preroll) / 1e3;
                if (Number.isFinite(duration) && duration > 0) {
                  this.metadata.setFormat("duration", duration);
                  this.metadata.setFormat("containerDuration", duration);
                }
              }
              this.metadata.setFormat("bitrate", fpo.maximumBitrate);
              break;
            }
            case StreamPropertiesObject.guid.str: {
              this.validateAllocationSize(payloadSize, "Stream Properties Object");
              const spo = await this.readToken(new StreamPropertiesObject(header));
              this.metadata.setFormat("container", `ASF/${spo.streamType}`);
              if (spo.streamType === "audio") {
                this.metadata.setFormat("hasAudio", true);
              } else if (spo.streamType === "video") {
                this.metadata.setFormat("hasVideo", true);
              }
              this.streams.set(spo.streamNumber, spo);
              break;
            }
            case HeaderExtensionObject.guid.str: {
              const extensionHeaderToken = new HeaderExtensionObject();
              if (payloadSize < extensionHeaderToken.len) {
                throw new AsfContentParseError(`ASF Header Extension Object payload is too small: ${payloadSize} bytes`);
              }
              const extHeader = await this.readToken(extensionHeaderToken);
              const expectedExtensionSize = payloadSize - extensionHeaderToken.len;
              if (extHeader.extensionDataSize !== expectedExtensionSize) {
                throw new AsfContentParseError(`ASF extension data size ${extHeader.extensionDataSize} does not match enclosing payload size ${expectedExtensionSize}`);
              }
              await this.parseExtensionObject(extHeader.extensionDataSize);
              break;
            }
            case ContentDescriptionObjectState.guid.str:
              this.validateAllocationSize(payloadSize, "Content Description Object");
              tags = await this.readToken(new ContentDescriptionObjectState(header));
              await this.addTags(tags);
              break;
            case ExtendedContentDescriptionObjectState.guid.str:
              this.validateAllocationSize(payloadSize, "Extended Content Description Object");
              tags = await this.readToken(new ExtendedContentDescriptionObjectState(header));
              await this.addTags(tags);
              break;
            case AsfGuid.CodecListObject.str: {
              this.validateAllocationSize(payloadSize, "Codec List Object");
              let codecs;
              try {
                codecs = await readCodecEntries(this.tokenizer, payloadSize, getMaxMetadataEntries(this.options));
              } catch (error) {
                const message = error instanceof Error ? error.message : String(error);
                throw new AsfContentParseError(`Invalid ASF Codec List Object: ${message}`);
              }
              for (const codec of codecs) {
                this.codecs.push(codec);
              }
              const audioCodecs = codecs.filter((codec) => codec.type.audioCodec).map((codec) => codec.codecName).join("/");
              this.metadata.setFormat("codec", audioCodecs);
              break;
            }
            case AsfGuid.StreamBitratePropertiesObject.str: {
              if (payloadSize < 2) {
                throw new AsfContentParseError("Truncated Stream Bitrate Properties Object");
              }
              const count = await this.readToken(UINT16_LE);
              if (count * 6 > payloadSize - 2) {
                throw new AsfContentParseError("ASF stream bitrate records exceed object payload");
              }
              for (let index2 = 0; index2 < count; ++index2) {
                const streamNumber = await this.readToken(UINT16_LE) & 127;
                this.streamBitrates.set(streamNumber, await this.readToken(UINT32_LE));
              }
              await this.ignorePayload(payloadSize - 2 - count * 6, "Stream Bitrate Properties Object");
              break;
            }
            case AsfGuid.PaddingObject.str:
              debug5("Padding: %s bytes", payloadSize);
              await this.ignorePayload(payloadSize, "Padding Object");
              break;
            default:
              this.metadata.addWarning(`Ignore ASF-Object-GUID: ${header.objectId.str}`);
              debug5("Ignore ASF-Object-GUID: %s", header.objectId.str);
              await this.ignorePayload(payloadSize, `object ${header.objectId.str}`);
          }
          remainingHeaderSize -= header.objectSize;
        }
        if (remainingHeaderSize !== 0) {
          throw new AsfContentParseError(`ASF header child objects leave ${remainingHeaderSize} payload byte(s) unaccounted`);
        }
      }
      async addTags(tags) {
        for (const { id, value } of tags) {
          await this.metadata.addTag(headerType, id, value);
        }
      }
      async readObjectHeader(remainingSize, containerType) {
        if (remainingSize < HeaderObjectToken.len) {
          throw new AsfContentParseError(`Insufficient ASF ${containerType} data for an object header: ${remainingSize} bytes`);
        }
        const header = await this.readToken(HeaderObjectToken);
        if (header.objectSize > remainingSize) {
          throw new AsfContentParseError(`ASF ${containerType} object size ${header.objectSize} exceeds remaining ${containerType} payload size ${remainingSize}`);
        }
        return {
          header,
          payloadSize: this.validatePayloadAvailability(header, `${containerType} object`)
        };
      }
      validatePayloadAvailability(header, objectType) {
        const payloadSize = header.objectSize - HeaderObjectToken.len;
        const fileSize = this.tokenizer.fileInfo.size;
        if (fileSize !== void 0) {
          const available = fileSize - this.tokenizer.position;
          if (payloadSize > available) {
            throw new AsfContentParseError(`ASF ${objectType} payload size ${payloadSize} exceeds available input size ${available}`);
          }
        }
        return payloadSize;
      }
      validateAllocationSize(payloadSize, objectType) {
        validateAllocation(payloadSize, this.options, (message) => new AsfContentParseError(`ASF ${objectType}: ${message}`));
      }
      async ignorePayload(payloadSize, objectType) {
        let ignored;
        try {
          ignored = await this.tokenizer.ignore(payloadSize);
        } catch (error) {
          if (error instanceof EndOfStreamError) {
            throw new AsfContentParseError(`Unexpected end of ASF ${objectType}`);
          }
          throw error;
        }
        if (ignored !== payloadSize) {
          throw new AsfContentParseError(`Unexpected end of ASF ${objectType}; missing ${payloadSize - ignored} bytes`);
        }
      }
      async parseExtensionObject(extensionSize) {
        while (extensionSize > 0) {
          const { header, payloadSize } = await this.readObjectHeader(extensionSize, "extension");
          switch (header.objectId.str) {
            case ExtendedStreamPropertiesObjectState.guid.str: {
              this.validateAllocationSize(payloadSize, "Extended Stream Properties Object");
              const extended = await this.readToken(new ExtendedStreamPropertiesObjectState(header));
              this.extendedStreams.set(extended.streamNumber, extended);
              if (extended.streamPropertiesObject) {
                const stream = extended.streamPropertiesObject;
                this.streams.set(stream.streamNumber, stream);
                this.metadata.setFormat("container", `ASF/${stream.streamType}`);
              }
              break;
            }
            case MetadataObjectState.guid.str: {
              this.validateAllocationSize(payloadSize, "Metadata Object");
              const moTags = await this.readToken(new MetadataObjectState(header));
              await this.addTags(moTags);
              break;
            }
            case MetadataLibraryObjectState.guid.str: {
              this.validateAllocationSize(payloadSize, "Metadata Library Object");
              const mlTags = await this.readToken(new MetadataLibraryObjectState(header));
              await this.addTags(mlTags);
              break;
            }
            case AsfGuid.PaddingObject.str:
              await this.ignorePayload(payloadSize, "extension Padding Object");
              break;
            case AsfGuid.CompatibilityObject.str:
              await this.ignorePayload(payloadSize, "Compatibility Object");
              break;
            case AsfGuid.ASF_Index_Placeholder_Object.str:
              await this.ignorePayload(payloadSize, "Index Placeholder Object");
              break;
            default:
              this.metadata.addWarning(`Ignore ASF-Object-GUID: ${header.objectId.str}`);
              await this.ignorePayload(payloadSize, `extension object ${header.objectId.str}`);
              break;
          }
          extensionSize -= header.objectSize;
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/asf/AsfLoader.js
var asfParserLoader;
var init_AsfLoader = __esm({
  "node_modules/music-metadata/lib/asf/AsfLoader.js"() {
    asfParserLoader = {
      parserType: "asf",
      extensions: [".asf", ".wma", ".wmv"],
      mimeTypes: ["audio/ms-wma", "video/ms-wmv", "audio/ms-asf", "video/ms-asf", "application/vnd.ms-asf"],
      async load() {
        return (await Promise.resolve().then(() => (init_AsfParser(), AsfParser_exports))).AsfParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/caf/CafToken.js
function varIntsPerPacket(desc) {
  return (desc.bytesPerPacket === 0 ? 1 : 0) + (desc.framesPerPacket === 0 ? 1 : 0);
}
function decodePacketTableEntries(body, desc, numberPackets) {
  const expected = numberPackets * varIntsPerPacket(desc);
  if (expected === 0) {
    return 0;
  }
  if (expected > body.length) {
    throw new CafContentError(`Packet Table data section holds ${body.length} byte(s) for ${expected} packet table entries`);
  }
  let offset = 0;
  for (let i = 0; i < expected; ++i) {
    let byte;
    do {
      if (offset >= body.length) {
        throw new CafContentError("Packet Table data section ends in the middle of a variable length integer");
      }
      byte = body[offset++];
    } while ((byte & 128) !== 0);
  }
  return offset;
}
function parseChannelDescriptions(body, count, maxEntries = defaultMaxMetadataEntries) {
  if (count * channelDescriptionLen > body.length) {
    throw new CafContentError(`Channel Layout chunk declares ${count} description(s) for ${body.length} byte(s)`);
  }
  if (count > maxEntries) {
    throw new CafContentError(`Channel Layout description count ${count} exceeds entry limit ${maxEntries}`);
  }
  const descriptions = [];
  for (let i = 0; i < count; ++i) {
    const off = i * channelDescriptionLen;
    descriptions.push({
      channelLabel: UINT32_BE.get(body, off),
      channelFlags: UINT32_BE.get(body, off + 4),
      coordinates: [
        Float32_BE.get(body, off + 8),
        Float32_BE.get(body, off + 12),
        Float32_BE.get(body, off + 16)
      ]
    });
  }
  return descriptions;
}
function parseInfoEntries(body, maxEntries = defaultMaxMetadataEntries) {
  const readString2 = (from) => {
    const end = body.indexOf(0, from);
    if (end < 0) {
      throw new CafContentError("Information chunk contains an unterminated string");
    }
    return { value: textDecode(body.subarray(from, end), "utf8"), next: end + 1 };
  };
  const numEntries = UINT32_BE.get(body, 0);
  if (numEntries > maxEntries) {
    throw new CafContentError(`Information entry count ${numEntries} exceeds entry limit ${maxEntries}`);
  }
  const entries = [];
  let offset = 4;
  for (let i = 0; i < numEntries; ++i) {
    const key = readString2(offset);
    const value = readString2(key.next);
    entries.push({ key: key.value, value: value.value });
    offset = value.next;
  }
  return entries;
}
var CafContentError, decodeFourCC, FileHeader, ChunkHeader, AudioDescription, PacketTableHeader, ChannelLayoutHeader, channelDescriptionLen;
var init_CafToken = __esm({
  "node_modules/music-metadata/lib/caf/CafToken.js"() {
    init_lib2();
    init_lib3();
    init_Allocation();
    init_ParseError();
    CafContentError = class extends makeUnexpectedFileContentError("CAF") {
    };
    decodeFourCC = (buf, off) => textDecode(buf.subarray(off, off + 4), "latin1");
    FileHeader = {
      len: 8,
      get: (buf, off) => {
        return {
          fileType: decodeFourCC(buf, off),
          fileVersion: UINT16_BE.get(buf, off + 4),
          fileFlags: UINT16_BE.get(buf, off + 6)
        };
      }
    };
    ChunkHeader = {
      len: 12,
      get: (buf, off) => {
        return {
          chunkType: decodeFourCC(buf, off),
          chunkSize: Number(INT64_BE.get(buf, off + 4))
        };
      }
    };
    AudioDescription = {
      len: 32,
      get: (buf, off) => {
        return {
          sampleRate: Float64_BE.get(buf, off),
          formatId: decodeFourCC(buf, off + 8),
          formatFlags: UINT32_BE.get(buf, off + 12),
          bytesPerPacket: UINT32_BE.get(buf, off + 16),
          framesPerPacket: UINT32_BE.get(buf, off + 20),
          channelsPerFrame: UINT32_BE.get(buf, off + 24),
          bitsPerChannel: UINT32_BE.get(buf, off + 28)
        };
      }
    };
    PacketTableHeader = {
      len: 24,
      get: (buf, off) => {
        return {
          numberPackets: Number(INT64_BE.get(buf, off)),
          numberValidFrames: Number(INT64_BE.get(buf, off + 8)),
          primingFrames: INT32_BE.get(buf, off + 16),
          remainderFrames: INT32_BE.get(buf, off + 20)
        };
      }
    };
    ChannelLayoutHeader = {
      len: 12,
      get: (buf, off) => {
        return {
          channelLayoutTag: UINT32_BE.get(buf, off),
          channelBitmap: UINT32_BE.get(buf, off + 4),
          numberChannelDescriptions: UINT32_BE.get(buf, off + 8)
        };
      }
    };
    channelDescriptionLen = 20;
  }
});

// node_modules/music-metadata/lib/caf/CafParser.js
var CafParser_exports = {};
__export(CafParser_exports, {
  CafParser: () => CafParser
});
var import_debug6, debug6, codecByFormatId, editCountLen, numEntriesLen, CafParser;
var init_CafParser = __esm({
  "node_modules/music-metadata/lib/caf/CafParser.js"() {
    import_debug6 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_CafToken();
    init_CafToken();
    debug6 = (0, import_debug6.default)("music-metadata:parser:caf");
    codecByFormatId = {
      lpcm: { codec: "PCM", lossless: true },
      ima4: { codec: "IMA4 ADPCM", lossless: false },
      alac: { codec: "ALAC", lossless: true },
      flac: { codec: "FLAC", lossless: true },
      ulaw: { codec: "ITU-T G.711 mu-law", lossless: false },
      alaw: { codec: "ITU-T G.711 A-law", lossless: false },
      ".mp1": { codec: "MPEG-1 Layer I", lossless: false },
      ".mp2": { codec: "MPEG-1 Layer II", lossless: false },
      ".mp3": { codec: "MPEG-1 Layer III", lossless: false },
      "aac ": { codec: "AAC", lossless: false },
      aace: { codec: "AAC", lossless: false },
      aacf: { codec: "AAC", lossless: false },
      aacg: { codec: "AAC", lossless: false },
      aach: { codec: "AAC", lossless: false },
      aacl: { codec: "AAC", lossless: false },
      aacp: { codec: "AAC", lossless: false }
    };
    editCountLen = 4;
    numEntriesLen = 4;
    CafParser = class extends BasicParser {
      desc;
      packetTable;
      dataBytes;
      expectedFirstChunk = true;
      reachedEndOfFile = false;
      async parse() {
        const header = await this.tokenizer.readToken(FileHeader);
        if (header.fileType !== "caff") {
          throw new CafContentError(`Invalid file-type, expected 'caff', found '${header.fileType}'`);
        }
        this.metadata.setFormat("container", "CAF");
        this.metadata.setAudioOnly();
        while (!this.reachedEndOfFile && !this.endOfFileReached()) {
          let chunkHeader;
          try {
            chunkHeader = await this.tokenizer.readToken(ChunkHeader);
          } catch (error) {
            if (error instanceof EndOfStreamError) {
              debug6("End-of-stream");
              break;
            }
            throw error;
          }
          debug6(`Reading CAF chunk type=${chunkHeader.chunkType} size=${chunkHeader.chunkSize}`);
          if (this.expectedFirstChunk) {
            this.expectedFirstChunk = false;
            if (chunkHeader.chunkType !== "desc") {
              throw new CafContentError(`Expected an Audio Description chunk, found '${chunkHeader.chunkType}'`);
            }
          }
          await this.readChunk(chunkHeader);
        }
        if (!this.desc) {
          throw new CafContentError("Missing Audio Description chunk");
        }
        this.applyDerivedFormat();
      }
      endOfFileReached() {
        const { size } = this.tokenizer.fileInfo;
        return size !== void 0 && size - this.tokenizer.position < ChunkHeader.len;
      }
      async readChunk(header) {
        switch (header.chunkType) {
          case "desc":
            return this.readAudioDescription(header.chunkSize);
          case "pakt":
            return this.readPacketTable(header.chunkSize);
          case "data":
            return this.readAudioData(header.chunkSize);
          case "info":
            return this.readInfo(header.chunkSize);
          case "chan":
            return this.readChannelLayout(header.chunkSize);
          default:
            debug6(`Ignore chunk type=${header.chunkType} size=${header.chunkSize}`);
            return this.skipUnknownChunk(header.chunkSize);
        }
      }
      async readAudioDescription(chunkSize) {
        if (chunkSize < AudioDescription.len) {
          throw new CafContentError(`Audio Description chunk size ${chunkSize} is smaller than ${AudioDescription.len}`);
        }
        this.desc = await this.tokenizer.readToken(AudioDescription);
        await this.tokenizer.ignore(chunkSize - AudioDescription.len);
        this.applyAudioDescription(this.desc);
      }
      applyAudioDescription(desc) {
        this.metadata.setFormat("sampleRate", desc.sampleRate);
        this.metadata.setFormat("numberOfChannels", desc.channelsPerFrame);
        if (desc.bitsPerChannel > 0) {
          this.metadata.setFormat("bitsPerSample", desc.bitsPerChannel);
        }
        const codec = codecByFormatId[desc.formatId];
        this.metadata.setFormat("codec", codec ? codec.codec : desc.formatId);
        if (codec) {
          this.metadata.setFormat("lossless", codec.lossless);
        }
      }
      async readPacketTable(chunkSize) {
        const desc = this.desc;
        if (!desc) {
          throw new CafContentError("Packet Table chunk found before the Audio Description chunk");
        }
        if (chunkSize < PacketTableHeader.len) {
          throw new CafContentError(`Packet Table chunk size ${chunkSize} is smaller than ${PacketTableHeader.len}`);
        }
        this.validateChunkAvailability(chunkSize, "Packet Table");
        const packetTable = await this.tokenizer.readToken(PacketTableHeader);
        const body = await this.readChunkBody(chunkSize - PacketTableHeader.len, "Packet Table");
        decodePacketTableEntries(body, desc, packetTable.numberPackets);
        this.packetTable = packetTable;
      }
      async readAudioData(chunkSize) {
        if (chunkSize >= 0 && chunkSize < editCountLen) {
          throw new CafContentError(`Audio Data chunk size ${chunkSize} is too small to hold mEditCount`);
        }
        if (chunkSize >= 0) {
          this.validateChunkAvailability(chunkSize, "Audio Data");
        }
        if (await this.tokenizer.ignore(editCountLen) !== editCountLen) {
          throw new EndOfStreamError();
        }
        if (chunkSize === -1) {
          this.reachedEndOfFile = true;
          const { size } = this.tokenizer.fileInfo;
          if (size !== void 0) {
            this.dataBytes = size - this.tokenizer.position;
            await this.tokenizer.ignore(this.dataBytes);
            return;
          }
          if (!this.options.duration) {
            debug6("Audio Data chunk has an unknown size and duration was not requested");
            return;
          }
          const desc = this.desc;
          if (!desc || desc.sampleRate <= 0 || this.deriveFrameCount(desc) !== void 0 || desc.bytesPerPacket <= 0 || desc.framesPerPacket <= 0) {
            return;
          }
          this.dataBytes = await this.readToPhysicalEof();
          return;
        }
        const dataBytes = chunkSize - editCountLen;
        if (await this.tokenizer.ignore(dataBytes) !== dataBytes) {
          throw new EndOfStreamError();
        }
        this.dataBytes = dataBytes;
      }
      /**
       * Consume the remaining input, counting bytes until physical end-of-stream.
       * Only needed for duration recovery when neither the data chunk nor the input declares a size.
       */
      async readToPhysicalEof() {
        const buffer = new Uint8Array(64 * 1024);
        let bytes = 0;
        for (; ; ) {
          const read2 = await this.tokenizer.readBuffer(buffer, { mayBeLess: true });
          if (read2 === 0) {
            return bytes;
          }
          bytes += read2;
        }
      }
      async readInfo(chunkSize) {
        if (chunkSize < numEntriesLen) {
          throw new CafContentError(`Information chunk size ${chunkSize} is too small to hold mNumEntries`);
        }
        const body = await this.readChunkBody(chunkSize, "Information");
        const entries = parseInfoEntries(body, getMaxMetadataEntries(this.options));
        for (const { key, value } of entries) {
          if (["artist", "composer", "lyricist", "genre"].includes(key)) {
            let count = 1;
            for (let offset = value.indexOf(","); offset >= 0; offset = value.indexOf(",", offset + 1)) {
              ++count;
            }
            if (count > getMaxMetadataEntries(this.options)) {
              throw new CafContentError(`Comma-separated value count ${count} exceeds entry limit ${getMaxMetadataEntries(this.options)}`);
            }
          }
          debug6(`info key=${key}`);
          await this.metadata.addTag("CAF", key, value);
        }
      }
      async readChannelLayout(chunkSize) {
        if (chunkSize < ChannelLayoutHeader.len) {
          throw new CafContentError(`Channel Layout chunk size ${chunkSize} is smaller than ${ChannelLayoutHeader.len}`);
        }
        this.validateChunkAvailability(chunkSize, "Channel Layout");
        const header = await this.tokenizer.readToken(ChannelLayoutHeader);
        const descriptionLen = header.numberChannelDescriptions * channelDescriptionLen;
        const bodyLen = ChannelLayoutHeader.len + descriptionLen;
        if (bodyLen > chunkSize) {
          throw new CafContentError(`Channel Layout chunk declares ${header.numberChannelDescriptions} description(s) which exceed its size of ${chunkSize}`);
        }
        const descriptions = descriptionLen > 0 ? parseChannelDescriptions(await this.readChunkBody(descriptionLen, "Channel Layout"), header.numberChannelDescriptions, getMaxMetadataEntries(this.options)) : [];
        await this.addChannelLayout(header, descriptions);
        await this.tokenizer.ignore(chunkSize - bodyLen);
      }
      async addChannelLayout(header, descriptions) {
        await this.metadata.addTag("CAF", "channelLayoutTag", header.channelLayoutTag);
        await this.metadata.addTag("CAF", "channelLayoutBitmap", header.channelBitmap);
        if (descriptions.length > 0) {
          await this.metadata.addTag("CAF", "channelLayoutDescriptions", descriptions);
        }
      }
      /**
       * Rejects a whole chunk whose declared size exceeds the remaining input.
       * Only applicable when the total input size is known.
       */
      validateChunkAvailability(chunkSize, chunkType) {
        const { size } = this.tokenizer.fileInfo;
        if (size !== void 0) {
          const available = size - this.tokenizer.position;
          if (chunkSize > available) {
            throw new CafContentError(`${chunkType} chunk size ${chunkSize} exceeds available input size ${available}`);
          }
        }
      }
      /**
       * Reads a chunk body without trusting its declared size.
       * @param chunkSize Declared body size
       * @param chunkType Chunk name for error messages
       */
      async readChunkBody(chunkSize, chunkType) {
        this.validateChunkAvailability(chunkSize, chunkType);
        return this.readToken(new Uint8ArrayType(chunkSize));
      }
      async skipUnknownChunk(chunkSize) {
        if (chunkSize < 0) {
          throw new CafContentError(`Chunk size ${chunkSize} may only be -1 for an Audio Data chunk`);
        }
        await this.tokenizer.ignore(chunkSize);
      }
      // Deferred: the packet table and audio payload may arrive after the description
      applyDerivedFormat() {
        const desc = this.desc;
        if (!desc || desc.sampleRate <= 0) {
          return;
        }
        const frames = this.deriveFrameCount(desc);
        if (frames === void 0) {
          debug6("Unable to derive the number of sample frames");
          return;
        }
        const duration = frames / desc.sampleRate;
        this.metadata.setFormat("numberOfSamples", frames);
        this.metadata.setFormat("duration", duration);
        if (this.dataBytes !== void 0) {
          this.metadata.setFormat("bitrate", 8 * this.dataBytes / duration);
        }
      }
      deriveFrameCount(desc) {
        const packetTable = this.packetTable;
        if (packetTable) {
          if (packetTable.numberValidFrames > 0) {
            return packetTable.numberValidFrames;
          }
          debug6(`Ignoring packet table with mNumberValidFrames=${packetTable.numberValidFrames}`);
        }
        if (desc.bytesPerPacket > 0 && desc.framesPerPacket > 0 && this.dataBytes !== void 0) {
          const frames = Math.floor(this.dataBytes / desc.bytesPerPacket) * desc.framesPerPacket;
          if (frames > 0) {
            return frames;
          }
        }
        return void 0;
      }
    };
  }
});

// node_modules/music-metadata/lib/caf/CafLoader.js
var cafParserLoader;
var init_CafLoader = __esm({
  "node_modules/music-metadata/lib/caf/CafLoader.js"() {
    cafParserLoader = {
      parserType: "caf",
      extensions: [".caf", ".caff"],
      mimeTypes: ["audio/caf", "application/caf"],
      async load() {
        return (await Promise.resolve().then(() => (init_CafParser(), CafParser_exports))).CafParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/lrc/LyricsParser.js
function isLrc(input) {
  return LRC_LINE_REGEX.test(input);
}
function parseLyrics(input, maxLines = defaultMaxMetadataEntries, maxTextLength = defaultMaxMemoryAllocation) {
  if (isLrc(input)) {
    return parseLrc2(input, maxLines, maxTextLength);
  }
  return toUnsyncedLyrics(input);
}
function normalizeLyricsTag(lyrics) {
  return {
    ...lyrics,
    contentType: lyrics.contentType ?? LyricsContentType.lyrics,
    timeStampFormat: lyrics.timeStampFormat ?? TimestampFormat.notSynchronized,
    syncText: lyrics.syncText ?? []
  };
}
function toUnsyncedLyrics(lyrics) {
  return {
    contentType: LyricsContentType.lyrics,
    timeStampFormat: TimestampFormat.notSynchronized,
    text: lyrics.trim(),
    syncText: []
  };
}
function parseLrc2(lrcString, maxLines = defaultMaxMetadataEntries, maxTextLength = defaultMaxMemoryAllocation) {
  let lineCount = 1;
  for (let offset = 0; offset < lrcString.length; ++offset) {
    const char = lrcString.charCodeAt(offset);
    if (char === 10 || char === 13 && lrcString.charCodeAt(offset + 1) !== 10) {
      ++lineCount;
    }
  }
  if (lineCount > maxLines) {
    throw new LyricsContentError(`Line count ${lineCount} exceeds entry limit ${maxLines}`);
  }
  const entries = [];
  const leading = [];
  let repeatedLines = false;
  let textLength = 0;
  let textLineCount = 0;
  const addLine = (text) => {
    textLength += text.length + (textLineCount++ > 0 ? 1 : 0);
    if (textLength > maxTextLength) {
      throw new LyricsContentError(`Lyrics text length exceeds allocation limit ${maxTextLength}`);
    }
  };
  for (const line of lrcString.split(LINE_BREAK_REGEX)) {
    const match = line.match(LEADING_TIME_TAGS_REGEX);
    if (!match) {
      const text2 = line.trim();
      if (text2.length > 0 && !ID_TAG_REGEX.test(text2)) {
        addLine(text2);
        (entries.length > 0 ? entries[entries.length - 1].untimed : leading).push(text2);
      }
      continue;
    }
    const text = line.slice(match[0].length).trim();
    let tagCount = 0;
    for (const [, minutes, seconds, fraction] of match[1].matchAll(TIME_TAG_REGEX)) {
      if (entries.length >= maxLines) {
        throw new LyricsContentError(`Line count ${entries.length + 1} exceeds entry limit ${maxLines}`);
      }
      const ms = fraction ? Number.parseInt(fraction.padEnd(3, "0"), 10) : 0;
      const timestamp = (Number.parseInt(minutes, 10) * 60 + Number.parseInt(seconds, 10)) * 1e3 + ms;
      addLine(text);
      entries.push({ timestamp, text, untimed: [] });
      ++tagCount;
    }
    repeatedLines ||= tagCount > 1;
  }
  if (repeatedLines) {
    entries.sort((a, b) => a.timestamp - b.timestamp);
  }
  const textLines = leading;
  const syncText = [];
  for (const { timestamp, text, untimed } of entries) {
    syncText.push({ timestamp, text });
    textLines.push(text);
    for (const line of untimed) {
      textLines.push(line);
    }
  }
  return {
    contentType: LyricsContentType.lyrics,
    timeStampFormat: TimestampFormat.milliseconds,
    text: textLines.join("\n"),
    syncText
  };
}
var TIME_TAG, LRC_LINE_REGEX, LINE_BREAK_REGEX, LEADING_TIME_TAGS_REGEX, TIME_TAG_REGEX, ID_TAG_REGEX, LyricsContentError;
var init_LyricsParser = __esm({
  "node_modules/music-metadata/lib/lrc/LyricsParser.js"() {
    init_Allocation();
    init_ParseError();
    init_type();
    TIME_TAG = "\\[\\d{1,3}:\\d{2}(?:[.:]\\d{1,3})?]";
    LRC_LINE_REGEX = new RegExp(`(?:^\\uFEFF?|[\\r\\n])[ \\t]*${TIME_TAG}`);
    LINE_BREAK_REGEX = /\r\n?|\n/;
    LEADING_TIME_TAGS_REGEX = new RegExp(`^\\uFEFF?[ \\t]*((?:${TIME_TAG}[ \\t]*)+)`);
    TIME_TAG_REGEX = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?]/g;
    ID_TAG_REGEX = /^\[(?:al|ar|au|by|id|la|length|lr|offset|re|ti|tool|ve|#):[^\]]*]$/i;
    LyricsContentError = class extends makeUnexpectedFileContentError("lyrics") {
    };
  }
});

// node_modules/music-metadata/lib/common/GenericTagMapper.js
var CommonTagMapper;
var init_GenericTagMapper = __esm({
  "node_modules/music-metadata/lib/common/GenericTagMapper.js"() {
    CommonTagMapper = class {
      static maxRatingScore = 1;
      static toIntOrNull(str) {
        const cleaned = Number.parseInt(str, 10);
        return Number.isNaN(cleaned) ? null : cleaned;
      }
      // TODO: a string of 1of1 would fail to be converted
      // converts 1/10 to no : 1, of : 10
      // or 1 to no : 1, of : 0
      static normalizeTrack(origVal) {
        const split = origVal.toString().split("/", 2);
        return {
          no: Number.parseInt(split[0], 10) || null,
          of: Number.parseInt(split[1], 10) || null
        };
      }
      tagTypes;
      tagMap;
      constructor(tagTypes, tagMap2) {
        this.tagTypes = tagTypes;
        this.tagMap = tagMap2;
      }
      /**
       * Process and set common tags
       * write common tags to
       * @param tag Native tag
       * @param warnings Register warnings
       * @return common name
       */
      mapGenericTag(tag, warnings) {
        tag = { id: tag.id, value: tag.value };
        this.postMap(tag, warnings);
        const id = this.getCommonName(tag.id);
        return id ? { id, value: tag.value } : null;
      }
      /**
       * Convert native tag key to common tag key
       * @param tag Native header tag
       * @return common tag name (alias)
       */
      getCommonName(tag) {
        return Object.hasOwn(this.tagMap, tag) ? this.tagMap[tag] : void 0;
      }
      /**
       * Handle post mapping exceptions / correction
       * @param tag Tag e.g. {"©alb", "Buena Vista Social Club")
       * @param warnings Used to register warnings
       */
      postMap(_tag, _warnings) {
        return;
      }
    };
  }
});

// node_modules/music-metadata/lib/aiff/AiffTagMap.js
var tagMap, AiffTagMapper;
var init_AiffTagMap = __esm({
  "node_modules/music-metadata/lib/aiff/AiffTagMap.js"() {
    init_GenericTagMapper();
    tagMap = {
      NAME: "title",
      AUTH: "artist",
      "(c) ": "copyright",
      ANNO: "comments"
    };
    AiffTagMapper = class extends CommonTagMapper {
      constructor() {
        super(["AIFF"], tagMap);
      }
    };
  }
});

// node_modules/music-metadata/lib/common/CaseInsensitiveTagMap.js
function normalizeMap(tagMap2) {
  const cached = normalizedMaps.get(tagMap2);
  if (cached) {
    return cached;
  }
  const upperCaseMap = /* @__PURE__ */ Object.create(null);
  for (const [tag, commonName] of Object.entries(tagMap2)) {
    upperCaseMap[tag.toUpperCase()] = commonName;
  }
  normalizedMaps.set(tagMap2, Object.freeze(upperCaseMap));
  return upperCaseMap;
}
var normalizedMaps, CaseInsensitiveTagMap;
var init_CaseInsensitiveTagMap = __esm({
  "node_modules/music-metadata/lib/common/CaseInsensitiveTagMap.js"() {
    init_GenericTagMapper();
    normalizedMaps = /* @__PURE__ */ new WeakMap();
    CaseInsensitiveTagMap = class extends CommonTagMapper {
      constructor(tagTypes, tagMap2) {
        super(tagTypes, normalizeMap(tagMap2));
      }
      /**
       * @tag  Native header tag
       * @return common tag name (alias)
       */
      getCommonName(tag) {
        return super.getCommonName(tag.toUpperCase());
      }
    };
  }
});

// node_modules/music-metadata/lib/apev2/APEv2TagMapper.js
var apev2TagMap, APEv2TagMapper;
var init_APEv2TagMapper = __esm({
  "node_modules/music-metadata/lib/apev2/APEv2TagMapper.js"() {
    init_CaseInsensitiveTagMap();
    apev2TagMap = {
      MUSICBRAINZ_COMPOSERID: "mbComposerId",
      MUSICBRAINZ_ORIGINALARTISTID: "mbOriginalArtistId",
      MUSICBRAINZ_ORIGINALALBUMID: "mbOriginalReleaseId",
      DIRECTOR: "directors",
      ORIGINALFILENAME: "originalFilename",
      ITUNES_CDDB_1: "itunesCddb1",
      REPLAYGAIN_ALBUM_RANGE: "replayGainAlbumRange",
      REPLAYGAIN_TRACK_RANGE: "replayGainTrackRange",
      REPLAYGAIN_REFERENCE_LOUDNESS: "replayGainReferenceLoudness",
      Title: "title",
      Artist: "artist",
      Artists: "artists",
      "Album Artist": "albumArtist",
      Key: "key",
      "Original Artist": "originalArtist",
      Originalalbum: "originalAlbum",
      MOVEMENTNAME: "movement",
      MOVEMENT: "movementNumber",
      MOVEMENTNUMBER: "movementNumber",
      MOVEMENTTOTAL: "movementTotal",
      SHOWMOVEMENT: "showMovement",
      "Album Artists": "albumArtists",
      ALBUMARTISTS: "albumArtists",
      Album: "album",
      Year: "date",
      Date: "date",
      Originalyear: "originalYear",
      Originaldate: "originalDate",
      Releasedate: "releaseDate",
      Comment: "comments",
      Track: "trackNumber",
      Disc: "discNumber",
      DISCNUMBER: "discNumber",
      // ToDo: backwards compatibility', valid tag?
      Genre: "genres",
      "Cover Art (Front)": "picture",
      "Cover Art (Back)": "picture",
      Composer: "composers",
      Lyrics: "lyrics",
      ALBUMSORT: "albumSort",
      TITLESORT: "titleSort",
      WORK: "work",
      ARTISTSORT: "artistSort",
      ALBUMARTISTSORT: "albumArtistSort",
      COMPOSERSORT: "composerSort",
      Lyricist: "lyricists",
      Writer: "writers",
      Conductor: "conductors",
      Performer: "performer:instrument",
      MixArtist: "remixers",
      Arranger: "arrangers",
      Engineer: "engineers",
      Producer: "producers",
      DJMixer: "djMixers",
      Mixer: "mixers",
      Label: "labels",
      Grouping: "grouping",
      Subtitle: "subtitles",
      DiscSubtitle: "discSubtitle",
      Compilation: "compilation",
      BPM: "bpm",
      Mood: "mood",
      Media: "media",
      CatalogNumber: "catalogNumber",
      MUSICBRAINZ_ALBUMSTATUS: "releaseStatus",
      MUSICBRAINZ_ALBUMTYPE: "releaseType",
      RELEASECOUNTRY: "releaseCountry",
      Script: "script",
      Language: "language",
      Copyright: "copyright",
      LICENSE: "license",
      EncodedBy: "encodedBy",
      EncoderSettings: "encoderSettings",
      Barcode: "barcode",
      ISRC: "isrcs",
      ASIN: "asin",
      musicbrainz_trackid: "mbRecordingId",
      musicbrainz_releasetrackid: "mbReleaseTrackId",
      MUSICBRAINZ_ALBUMID: "mbReleaseId",
      MUSICBRAINZ_ARTISTID: "mbArtistId",
      MUSICBRAINZ_ALBUMARTISTID: "mbAlbumArtistId",
      MUSICBRAINZ_RELEASEGROUPID: "mbReleaseGroupId",
      MUSICBRAINZ_WORKID: "mbWorkId",
      MUSICBRAINZ_TRMID: "mbTrmId",
      MUSICBRAINZ_DISCID: "mbDiscId",
      Acoustid_Id: "acoustId",
      ACOUSTID_FINGERPRINT: "acoustIdFingerprint",
      MUSICIP_PUID: "musicIpPuid",
      Weblink: "website",
      REPLAYGAIN_TRACK_GAIN: "replayGainTrackGain",
      REPLAYGAIN_TRACK_PEAK: "replayGainTrackPeak",
      REPLAYGAIN_ALBUM_GAIN: "replayGainAlbumGain",
      REPLAYGAIN_ALBUM_PEAK: "replayGainAlbumPeak",
      MP3GAIN_ALBUM_MINMAX: "replayGainAlbumMinMax",
      MP3GAIN_MINMAX: "replayGainTrackMinMax",
      MP3GAIN_UNDO: "replayGainUndo"
    };
    APEv2TagMapper = class extends CaseInsensitiveTagMap {
      constructor() {
        super(["APEv2"], apev2TagMap);
      }
      postMap(tag) {
        const key = tag.id.toUpperCase();
        if ((key === "COVER ART (FRONT)" || key === "COVER ART (BACK)") && typeof tag.value === "object" && tag.value !== null) {
          tag.value.type = key === "COVER ART (FRONT)" ? "Cover (front)" : "Cover (back)";
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/asf/AsfTagMapper.js
var asfTagMap, AsfTagMapper;
var init_AsfTagMapper = __esm({
  "node_modules/music-metadata/lib/asf/AsfTagMapper.js"() {
    init_GenericTagMapper();
    init_Util();
    asfTagMap = {
      "MusicBrainz/Composer Id": "mbComposerId",
      "MusicBrainz/Original Artist Id": "mbOriginalArtistId",
      "MusicBrainz/Original Album Id": "mbOriginalReleaseId",
      "WM/Director": "directors",
      "WM/OriginalFilename": "originalFilename",
      REPLAYGAIN_ALBUM_RANGE: "replayGainAlbumRange",
      replaygain_album_range: "replayGainAlbumRange",
      REPLAYGAIN_TRACK_RANGE: "replayGainTrackRange",
      replaygain_track_range: "replayGainTrackRange",
      REPLAYGAIN_REFERENCE_LOUDNESS: "replayGainReferenceLoudness",
      replaygain_reference_loudness: "replayGainReferenceLoudness",
      Title: "title",
      Author: "artist",
      "WM/AlbumArtist": "albumArtist",
      "WM/ALBUMARTISTS": "albumArtists",
      "WM/AlbumArtists": "albumArtists",
      "WM/AlbumTitle": "album",
      "WM/Year": "date",
      // changed to 'year' to 'date' based on Picard mappings; ToDo: check me
      "WM/OriginalReleaseTime": "originalDate",
      "WM/OriginalReleaseYear": "originalYear",
      Description: "comments",
      "WM/TrackNumber": "trackNumber",
      TotalTracks: "trackTotal",
      "WM/PartOfSet": "discNumber",
      "WM/Genre": "genres",
      "WM/Composer": "composers",
      "WM/Lyrics_Synchronised": "lyrics",
      "WM/Lyrics": "lyrics",
      "WM/AlbumSortOrder": "albumSort",
      "WM/TitleSortOrder": "titleSort",
      "WM/ArtistSortOrder": "artistSort",
      "WM/AlbumArtistSortOrder": "albumArtistSort",
      "WM/ComposerSortOrder": "composerSort",
      "WM/Writer": "lyricists",
      "WM/Conductor": "conductors",
      "WM/ModifiedBy": "remixers",
      "WM/Engineer": "engineers",
      "WM/Producer": "producers",
      "WM/DJMixer": "djMixers",
      "WM/Mixer": "mixers",
      "WM/Publisher": "labels",
      "WM/ContentGroupDescription": "grouping",
      "WM/SubTitle": "subtitles",
      "WM/SetSubTitle": "discSubtitle",
      REPLAYGAIN_TRACK_GAIN: "replayGainTrackGain",
      REPLAYGAIN_TRACK_PEAK: "replayGainTrackPeak",
      REPLAYGAIN_ALBUM_GAIN: "replayGainAlbumGain",
      REPLAYGAIN_ALBUM_PEAK: "replayGainAlbumPeak",
      replaygain_track_gain: "replayGainTrackGain",
      replaygain_track_peak: "replayGainTrackPeak",
      replaygain_album_gain: "replayGainAlbumGain",
      replaygain_album_peak: "replayGainAlbumPeak",
      "WM/IsCompilation": "compilation",
      "WM/SharedUserRating": "rating",
      POPULARIMETER: "rating",
      "WM/BeatsPerMinute": "bpm",
      "WM/Mood": "mood",
      "WM/Media": "media",
      "WM/CatalogNo": "catalogNumber",
      "MusicBrainz/Album Status": "releaseStatus",
      "MusicBrainz/Album Type": "releaseType",
      "MusicBrainz/Album Release Country": "releaseCountry",
      "WM/Script": "script",
      "WM/Language": "language",
      Copyright: "copyright",
      LICENSE: "license",
      "WM/EncodedBy": "encodedBy",
      "WM/EncodingSettings": "encoderSettings",
      "WM/Barcode": "barcode",
      "WM/ISRC": "isrcs",
      "MusicBrainz/Track Id": "mbRecordingId",
      "MusicBrainz/Release Track Id": "mbReleaseTrackId",
      "MusicBrainz/Album Id": "mbReleaseId",
      "MusicBrainz/Artist Id": "mbArtistId",
      "MusicBrainz/Album Artist Id": "mbAlbumArtistId",
      "MusicBrainz/Release Group Id": "mbReleaseGroupId",
      "MusicBrainz/Work Id": "mbWorkId",
      "MusicBrainz/TRM Id": "mbTrmId",
      "MusicBrainz/Disc Id": "mbDiscId",
      "Acoustid/Id": "acoustId",
      "Acoustid/Fingerprint": "acoustIdFingerprint",
      "MusicIP/PUID": "musicIpPuid",
      "WM/ARTISTS": "artists",
      ARTISTS: "artists",
      "WM/InitialKey": "key",
      ASIN: "asin",
      "WM/Work": "work",
      "WM/AuthorURL": "website",
      "WM/Picture": "picture"
    };
    AsfTagMapper = class _AsfTagMapper extends CommonTagMapper {
      static toRating(rating) {
        const value = typeof rating === "number" ? rating : Number.parseFloat(rating);
        if (!Number.isFinite(value) || value <= 0) {
          return { rating: void 0 };
        }
        return { rating: value / 99 };
      }
      constructor() {
        super(["asf"], asfTagMap);
      }
      postMap(tag, warnings) {
        if (/^replayGain(Track|Album)(Gain|Peak)$/.test(this.getCommonName(tag.id) ?? "")) {
          const value = typeof tag.value === "string" ? tag.value.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(dB)?$/i) : null;
          const normalized = value ? `${value[1]}${value[2] ? " dB" : ""}` : void 0;
          const ratio = normalized ? toRatio(normalized) : void 0;
          if (!ratio || !Number.isFinite(ratio.ratio) || Number.isNaN(ratio.dB)) {
            warnings.addWarning(`Invalid ASF ReplayGain value for ${tag.id}`);
            tag.id = "";
          } else {
            tag.value = normalized;
          }
        }
        if (tag.id === "WM/Lyrics_Synchronised" && typeof tag.value !== "string") {
          warnings.addWarning("Unsupported binary ASF synchronized lyrics");
          tag.id = "";
        }
        switch (tag.id) {
          case "POPULARIMETER": {
            const [email, rating] = tag.value.split("|", 2);
            const value = Number(rating);
            const valid = /^\d+$/.test(rating) && Number.isInteger(value) && value >= 0 && value <= 255;
            if (!valid) {
              warnings.addWarning(`Invalid ASF POPULARIMETER rating: ${rating}`);
            }
            tag.value = {
              source: email,
              rating: valid && value > 0 ? (value - 1) / 254 * CommonTagMapper.maxRatingScore : void 0
            };
            break;
          }
          case "WM/SharedUserRating": {
            const keys = tag.id.split(":", 2);
            tag.value = _AsfTagMapper.toRating(tag.value);
            tag.id = keys[0];
            break;
          }
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/caf/CafTagMap.js
var infoTagMap, commaSeparatedKeys, CafTagMapper;
var init_CafTagMap = __esm({
  "node_modules/music-metadata/lib/caf/CafTagMap.js"() {
    init_GenericTagMapper();
    infoTagMap = {
      tempo: "bpm",
      "key signature": "key",
      artist: "artist",
      album: "album",
      "track number": "trackNumber",
      year: "year",
      composer: "composers",
      lyricist: "lyricists",
      genre: "genres",
      title: "title",
      "recorded date": "date",
      comments: "comments",
      copyright: "copyright",
      "source encoder": "encoderSettings",
      "encoding application": "encodedBy"
    };
    commaSeparatedKeys = /* @__PURE__ */ new Set(["artist", "composer", "lyricist", "genre"]);
    CafTagMapper = class extends CommonTagMapper {
      constructor() {
        super(["CAF"], infoTagMap);
      }
      mapGenericTag(tag, warnings) {
        if (commaSeparatedKeys.has(tag.id) && typeof tag.value === "string") {
          tag = {
            id: tag.id,
            value: tag.value.split(",").map((value) => value.trim()).filter((value) => value.length > 0)
          };
        }
        return super.mapGenericTag(tag, warnings);
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v1/ID3v1TagMap.js
var id3v1TagMap, ID3v1TagMapper;
var init_ID3v1TagMap = __esm({
  "node_modules/music-metadata/lib/id3v1/ID3v1TagMap.js"() {
    init_GenericTagMapper();
    id3v1TagMap = {
      title: "title",
      artist: "artist",
      album: "album",
      year: "year",
      comment: "comments",
      track: "trackNumber",
      genre: "genres"
    };
    ID3v1TagMapper = class extends CommonTagMapper {
      constructor() {
        super(["ID3v1"], id3v1TagMap);
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/ID3v22TagMapper.js
var id3v22TagMap, ID3v22TagMapper;
var init_ID3v22TagMapper = __esm({
  "node_modules/music-metadata/lib/id3v2/ID3v22TagMapper.js"() {
    init_CaseInsensitiveTagMap();
    id3v22TagMap = {
      TT2: "title",
      TP1: "artist",
      TP2: "albumArtist",
      TAL: "album",
      TYE: "year",
      COM: "comments",
      ULT: "lyrics",
      "IPL:arranger": "arrangers",
      "IPL:engineer": "engineers",
      "IPL:producer": "producers",
      "IPL:DJ-mix": "djMixers",
      "IPL:mix": "mixers",
      TRK: "trackNumber",
      TPA: "discNumber",
      TCO: "genres",
      PIC: "picture",
      TCM: "composers",
      TOR: "originalDate",
      TOT: "originalAlbum",
      TXT: "lyricists",
      TP3: "conductors",
      TPB: "labels",
      TT1: "grouping",
      TT3: "subtitles",
      TLA: "language",
      TCR: "copyright",
      WCP: "license",
      TEN: "encodedBy",
      TSS: "encoderSettings",
      WAR: "website",
      PCS: "podcast",
      TCP: "compilation",
      TDR: "date",
      TS2: "albumArtistSort",
      TSA: "albumSort",
      TSC: "composerSort",
      TSP: "artistSort",
      TST: "titleSort",
      WFD: "podcastUrl",
      TBP: "bpm",
      GP1: "grouping"
    };
    ID3v22TagMapper = class extends CaseInsensitiveTagMap {
      constructor() {
        super(["ID3v2.2"], id3v22TagMap);
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v2/ID3v24TagMapper.js
var id3v24TagMap, ID3v24TagMapper;
var init_ID3v24TagMapper = __esm({
  "node_modules/music-metadata/lib/id3v2/ID3v24TagMapper.js"() {
    init_lib3();
    init_CaseInsensitiveTagMap();
    init_GenericTagMapper();
    init_Util();
    id3v24TagMap = {
      "TXXX:MusicBrainz Composer Id": "mbComposerId",
      "TXXX:MusicBrainz Original Artist Id": "mbOriginalArtistId",
      "TXXX:MusicBrainz Original Album Id": "mbOriginalReleaseId",
      "TXXX:DIRECTOR": "directors",
      TOFN: "originalFilename",
      "TXXX:iTunes_CDDB_1": "itunesCddb1",
      "TXXX:REPLAYGAIN_ALBUM_RANGE": "replayGainAlbumRange",
      "TXXX:REPLAYGAIN_TRACK_RANGE": "replayGainTrackRange",
      "TXXX:REPLAYGAIN_REFERENCE_LOUDNESS": "replayGainReferenceLoudness",
      "TXXX:WORK": "work",
      "TXXX:TECHNICIAN": "technicians",
      "TXXX:LONGDESCRIPTION": "longDescription",
      "TXXX:TVSHOW": "tvShow",
      "TXXX:TVSHOWSORT": "tvShowSort",
      "TXXX:TVSEASON": "tvSeason",
      "TXXX:TVEPISODE": "tvEpisode",
      "TXXX:TVEPISODEID": "tvEpisodeId",
      "TXXX:TVNETWORK": "tvNetwork",
      "TXXX:GAPLESS": "gapless",
      "TXXX:PERFORMER": "performer:instrument",
      "TXXX:PERFORMER:INSTRUMENT": "performer:instrument",
      "TXXX:NOTES": "notes",
      "TXXX:HDVIDEO": "hdVideo",
      "TXXX:SHOWMOVEMENT": "showMovement",
      "TXXX:STIK": "stik",
      // id3v2.3
      TIT2: "title",
      TPE1: "artist",
      "TXXX:Artists": "artists",
      TPE2: "albumArtist",
      "TXXX:ALBUMARTISTS": "albumArtists",
      TALB: "album",
      TDRV: "date",
      // [ 'date', 'year' ] ToDo: improve 'year' mapping
      /**
       * Original release year
       */
      TORY: "originalYear",
      TPOS: "discNumber",
      TCON: "genres",
      APIC: "picture",
      TCOM: "composers",
      USLT: "lyrics",
      TSOA: "albumSort",
      TSOT: "titleSort",
      TOAL: "originalAlbum",
      TSOP: "artistSort",
      TSO2: "albumArtistSort",
      TSOC: "composerSort",
      TEXT: "lyricists",
      "TXXX:Writer": "writers",
      TPE3: "conductors",
      TPE4: "remixers",
      "IPLS:arranger": "arrangers",
      "IPLS:engineer": "engineers",
      "IPLS:producer": "producers",
      "IPLS:DJ-mix": "djMixers",
      "IPLS:mix": "mixers",
      TPUB: "labels",
      TIT1: "grouping",
      TIT3: "subtitles",
      TRCK: "trackNumber",
      TCMP: "compilation",
      POPM: "rating",
      TBPM: "bpm",
      TMED: "media",
      "TXXX:CATALOGNUMBER": "catalogNumber",
      "TXXX:MusicBrainz Album Status": "releaseStatus",
      "TXXX:MusicBrainz Album Type": "releaseType",
      /**
       * Release country as documented: https://picard.musicbrainz.org/docs/mappings/#cite_note-0
       */
      "TXXX:MusicBrainz Album Release Country": "releaseCountry",
      /**
       * Release country as implemented // ToDo: report
       */
      "TXXX:RELEASECOUNTRY": "releaseCountry",
      "TXXX:SCRIPT": "script",
      TLAN: "language",
      TCOP: "copyright",
      "TXXX:LICENSE": "license",
      WCOP: "license",
      TENC: "encodedBy",
      TSSE: "encoderSettings",
      "TXXX:BARCODE": "barcode",
      "TXXX:ISRC": "isrcs",
      TSRC: "isrcs",
      "TXXX:ASIN": "asin",
      "TXXX:originalyear": "originalYear",
      "UFID:http://musicbrainz.org": "mbRecordingId",
      "TXXX:MusicBrainz Release Track Id": "mbReleaseTrackId",
      "TXXX:MusicBrainz Album Id": "mbReleaseId",
      "TXXX:MusicBrainz Artist Id": "mbArtistId",
      "TXXX:MusicBrainz Album Artist Id": "mbAlbumArtistId",
      "TXXX:MusicBrainz Release Group Id": "mbReleaseGroupId",
      "TXXX:MusicBrainz Work Id": "mbWorkId",
      "TXXX:MusicBrainz TRM Id": "mbTrmId",
      "TXXX:MusicBrainz Disc Id": "mbDiscId",
      "TXXX:ACOUSTID_ID": "acoustId",
      "TXXX:Acoustid Id": "acoustId",
      "TXXX:Acoustid Fingerprint": "acoustIdFingerprint",
      "TXXX:MusicIP PUID": "musicIpPuid",
      "TXXX:MusicMagic Fingerprint": "musicIpFingerprint",
      WOAR: "website",
      // id3v2.4
      // ToDo: In same sequence as defined at http://id3.org/id3v2.4.0-frames
      TDRC: "date",
      // date YYYY-MM-DD
      TYER: "year",
      TDOR: "originalDate",
      "TIPL:arranger": "arrangers",
      "TIPL:engineer": "engineers",
      "TIPL:producer": "producers",
      "TIPL:DJ-mix": "djMixers",
      "TIPL:mix": "mixers",
      TMOO: "mood",
      // additional mappings:
      SYLT: "lyrics",
      TSST: "discSubtitle",
      TKEY: "key",
      COMM: "comments",
      TOPE: "originalArtist",
      // Windows Media Player
      "PRIV:AverageLevel": "averageLevel",
      "PRIV:PeakValue": "peakLevel",
      "PRIV:PeakLevel": "peakLevel",
      // Discogs
      "TXXX:DISCOGS_ARTIST_ID": "discogsArtistId",
      "TXXX:DISCOGS_ARTISTS": "artists",
      "TXXX:DISCOGS_ARTIST_NAME": "artists",
      "TXXX:DISCOGS_ALBUM_ARTISTS": "albumArtists",
      "TXXX:DISCOGS_CATALOG": "catalogNumber",
      "TXXX:DISCOGS_COUNTRY": "releaseCountry",
      "TXXX:DISCOGS_DATE": "originalDate",
      "TXXX:DISCOGS_LABEL": "labels",
      "TXXX:DISCOGS_LABEL_ID": "discogsLabelId",
      "TXXX:DISCOGS_MASTER_RELEASE_ID": "discogsMasterReleaseId",
      "TXXX:DISCOGS_RATING": "discogsRating",
      "TXXX:DISCOGS_RELEASED": "date",
      "TXXX:DISCOGS_RELEASE_ID": "discogsReleaseId",
      "TXXX:DISCOGS_VOTES": "discogsVotes",
      "TXXX:CATALOGID": "catalogNumber",
      "TXXX:STYLE": "genres",
      "TXXX:REPLAYGAIN_TRACK_PEAK": "replayGainTrackPeak",
      "TXXX:REPLAYGAIN_TRACK_GAIN": "replayGainTrackGain",
      "TXXX:REPLAYGAIN_ALBUM_PEAK": "replayGainAlbumPeak",
      "TXXX:REPLAYGAIN_ALBUM_GAIN": "replayGainAlbumGain",
      "TXXX:MP3GAIN_MINMAX": "replayGainTrackMinMax",
      "TXXX:MP3GAIN_ALBUM_MINMAX": "replayGainAlbumMinMax",
      "TXXX:MP3GAIN_UNDO": "replayGainUndo",
      MVNM: "movement",
      MVIN: "movementNumber",
      PCST: "podcast",
      TCAT: "categories",
      TDES: "description",
      TDRL: "releaseDate",
      TGID: "podcastId",
      TKWD: "keywords",
      WFED: "podcastUrl",
      GRP1: "grouping",
      PCNT: "playCounter"
    };
    ID3v24TagMapper = class _ID3v24TagMapper extends CaseInsensitiveTagMap {
      static toRating(popm) {
        return {
          source: popm.email,
          rating: popm.rating > 0 ? (popm.rating - 1) / 254 * CommonTagMapper.maxRatingScore : void 0
        };
      }
      constructor() {
        super(["ID3v2.3", "ID3v2.4"], id3v24TagMap);
      }
      /**
       * Handle post mapping exceptions / correction
       * @param tag to post map
       * @param warnings Wil be used to register (collect) warnings
       */
      postMap(tag, warnings) {
        switch (tag.id) {
          case "UFID":
            {
              const idTag = tag.value;
              if (idTag.owner_identifier === "http://musicbrainz.org") {
                tag.id += `:${idTag.owner_identifier}`;
                tag.value = decodeString(idTag.identifier, "latin1");
              }
            }
            break;
          case "PRIV":
            {
              const customTag = tag.value;
              switch (customTag.owner_identifier) {
                // decode Windows Media Player
                case "AverageLevel":
                case "PeakValue":
                case "PeakLevel":
                  tag.id += `:${customTag.owner_identifier}`;
                  tag.value = customTag.data.length === 4 ? UINT32_LE.get(customTag.data, 0) : null;
                  if (tag.value === null) {
                    warnings.addWarning(`Failed to parse PRIV:${customTag.owner_identifier}`);
                  }
                  break;
                default:
                  warnings.addWarning(`Unknown PRIV owner-identifier: ${customTag.owner_identifier.slice(0, 128)}`);
              }
            }
            break;
          case "POPM":
            tag.value = _ID3v24TagMapper.toRating(tag.value);
            break;
          default:
            break;
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/matroska/MatroskaTagMapper.js
var ebmlTagMap, MatroskaTagMapper;
var init_MatroskaTagMapper = __esm({
  "node_modules/music-metadata/lib/matroska/MatroskaTagMapper.js"() {
    init_CaseInsensitiveTagMap();
    ebmlTagMap = {
      "segment:title": "title",
      "album:ARTIST": "albumArtist",
      "album:ARTISTSORT": "albumArtistSort",
      "album:TITLE": "album",
      "album:DATE_RECORDED": "originalDate",
      "album:DATE_RELEASED": "releaseDate",
      "album:PART_NUMBER": "discNumber",
      "album:TOTAL_PARTS": "trackTotal",
      // Flat names written by ffmpeg, and tools built on it such as yt-dlp
      "track:ALBUM": "album",
      "track:ALBUM_ARTIST": "albumArtist",
      "track:COMPOSER": "composers",
      "track:DATE": "date",
      "track:DISC": "discNumber",
      "track:ARTIST": "artist",
      "track:ARTISTSORT": "artistSort",
      "track:TITLE": "title",
      "track:PART_NUMBER": "trackNumber",
      "track:MUSICBRAINZ_TRACKID": "mbRecordingId",
      "track:MUSICBRAINZ_ALBUMID": "mbReleaseId",
      "track:MUSICBRAINZ_ARTISTID": "mbArtistId",
      "track:PUBLISHER": "labels",
      "track:GENRE": "genres",
      "track:ENCODER": "encodedBy",
      "track:ENCODER_OPTIONS": "encoderSettings",
      "edition:TOTAL_PARTS": "discTotal",
      picture: "picture"
    };
    MatroskaTagMapper = class extends CaseInsensitiveTagMap {
      constructor() {
        super(["matroska"], ebmlTagMap);
      }
      mapGenericTag(tag, warnings) {
        if (tag.id.toUpperCase() === "TRACK:DATE" && typeof tag.value !== "string") {
          return null;
        }
        return super.mapGenericTag(tag, warnings);
      }
    };
  }
});

// node_modules/music-metadata/lib/mp4/MP4TagMapper.js
var mp4TagMap, tagType, MP4TagMapper;
var init_MP4TagMapper = __esm({
  "node_modules/music-metadata/lib/mp4/MP4TagMapper.js"() {
    init_CaseInsensitiveTagMap();
    mp4TagMap = {
      "----:com.apple.iTunes:MusicBrainz Composer Id": "mbComposerId",
      "----:com.apple.iTunes:MusicBrainz Original Artist Id": "mbOriginalArtistId",
      "----:com.apple.iTunes:MusicBrainz Original Album Id": "mbOriginalReleaseId",
      "\xA9dir": "directors",
      "----:com.apple.iTunes:iTunes_CDDB_1": "itunesCddb1",
      "----:com.apple.iTunes:REPLAYGAIN_ALBUM_RANGE": "replayGainAlbumRange",
      "----:com.apple.iTunes:REPLAYGAIN_TRACK_RANGE": "replayGainTrackRange",
      "----:com.apple.iTunes:REPLAYGAIN_REFERENCE_LOUDNESS": "replayGainReferenceLoudness",
      "mdta:title": "title",
      "mdta:album": "album",
      "mdta:artist": "artist",
      "mdta:album_artist": "albumArtist",
      "mdta:albumartist": "albumArtist",
      "mdta:composer": "composers",
      "mdta:date": "date",
      "mdta:comment": "comments",
      "mdta:description": "description",
      "mdta:synopsis": "longDescription",
      "mdta:genre": "genres",
      "mdta:track": "trackNumber",
      "mdta:disc": "discNumber",
      "mdta:publisher": "labels",
      "mdta:subtitle": "subtitles",
      "mdta:language": "language",
      "mdta:copyright": "copyright",
      "mdta:encoder": "encodedBy",
      "mdta:asin": "asin",
      "mdta:com.apple.quicktime.title": "title",
      "mdta:com.apple.quicktime.album": "album",
      "mdta:com.apple.quicktime.artist": "artist",
      "mdta:com.apple.quicktime.creationdate": "date",
      "mdta:com.apple.quicktime.comment": "comments",
      "mdta:com.apple.quicktime.description": "description",
      "mdta:com.apple.quicktime.genre": "genres",
      "mdta:com.apple.quicktime.copyright": "copyright",
      "\xA9nam": "title",
      "\xA9ART": "artist",
      aART: "albumArtist",
      /**
       * ToDo: Album artist seems to be stored here while Picard documentation says: aART
       */
      "----:com.apple.iTunes:Band": "albumArtist",
      "\xA9alb": "album",
      "\xA9day": "date",
      "\xA9cmt": "comments",
      "\xA9com": "comments",
      trkn: "trackNumber",
      disk: "discNumber",
      "\xA9gen": "genres",
      covr: "picture",
      "\xA9wrt": "composers",
      "\xA9lyr": "lyrics",
      soal: "albumSort",
      sonm: "titleSort",
      soar: "artistSort",
      soaa: "albumArtistSort",
      soco: "composerSort",
      "----:com.apple.iTunes:ALBUMARTISTS": "albumArtists",
      "----:com.apple.iTunes:LYRICIST": "lyricists",
      "----:com.apple.iTunes:CONDUCTOR": "conductors",
      "----:com.apple.iTunes:ARRANGER": "arrangers",
      "----:com.apple.iTunes:REMIXER": "remixers",
      "----:com.apple.iTunes:ENGINEER": "engineers",
      "----:com.apple.iTunes:PRODUCER": "producers",
      "----:com.apple.iTunes:DJMIXER": "djMixers",
      "----:com.apple.iTunes:MIXER": "mixers",
      "----:com.apple.iTunes:LABEL": "labels",
      "\xA9grp": "grouping",
      "----:com.apple.iTunes:SUBTITLE": "subtitles",
      "----:com.apple.iTunes:DISCSUBTITLE": "discSubtitle",
      cpil: "compilation",
      tmpo: "bpm",
      "----:com.apple.iTunes:initialkey": "key",
      "----:com.apple.iTunes:MOOD": "mood",
      "----:com.apple.iTunes:MEDIA": "media",
      "----:com.apple.iTunes:CATALOGNUMBER": "catalogNumber",
      tvsh: "tvShow",
      tvsn: "tvSeason",
      tves: "tvEpisode",
      sosn: "tvShowSort",
      tven: "tvEpisodeId",
      tvnn: "tvNetwork",
      pcst: "podcast",
      purl: "podcastUrl",
      "----:com.apple.iTunes:MusicBrainz Album Status": "releaseStatus",
      "----:com.apple.iTunes:MusicBrainz Album Type": "releaseType",
      "----:com.apple.iTunes:MusicBrainz Album Release Country": "releaseCountry",
      "----:com.apple.iTunes:SCRIPT": "script",
      "----:com.apple.iTunes:LANGUAGE": "language",
      cprt: "copyright",
      "\xA9cpy": "copyright",
      "----:com.apple.iTunes:LICENSE": "license",
      "\xA9too": "encodedBy",
      pgap: "gapless",
      "----:com.apple.iTunes:BARCODE": "barcode",
      "----:com.apple.iTunes:ISRC": "isrcs",
      "----:com.apple.iTunes:ASIN": "asin",
      "----:com.apple.iTunes:NOTES": "comments",
      "----:com.apple.iTunes:MusicBrainz Track Id": "mbRecordingId",
      "----:com.apple.iTunes:MusicBrainz Release Track Id": "mbReleaseTrackId",
      "----:com.apple.iTunes:MusicBrainz Album Id": "mbReleaseId",
      "----:com.apple.iTunes:MusicBrainz Artist Id": "mbArtistId",
      "----:com.apple.iTunes:MusicBrainz Album Artist Id": "mbAlbumArtistId",
      "----:com.apple.iTunes:MusicBrainz Release Group Id": "mbReleaseGroupId",
      "----:com.apple.iTunes:MusicBrainz Work Id": "mbWorkId",
      "----:com.apple.iTunes:MusicBrainz TRM Id": "mbTrmId",
      "----:com.apple.iTunes:MusicBrainz Disc Id": "mbDiscId",
      "----:com.apple.iTunes:Acoustid Id": "acoustId",
      "----:com.apple.iTunes:Acoustid Fingerprint": "acoustIdFingerprint",
      "----:com.apple.iTunes:MusicIP PUID": "musicIpPuid",
      "----:com.apple.iTunes:fingerprint": "musicIpFingerprint",
      "----:com.apple.iTunes:replaygain_track_gain": "replayGainTrackGain",
      "----:com.apple.iTunes:replaygain_track_peak": "replayGainTrackPeak",
      "----:com.apple.iTunes:replaygain_album_gain": "replayGainAlbumGain",
      "----:com.apple.iTunes:replaygain_album_peak": "replayGainAlbumPeak",
      "----:com.apple.iTunes:replaygain_track_minmax": "replayGainTrackMinMax",
      "----:com.apple.iTunes:replaygain_album_minmax": "replayGainAlbumMinMax",
      "----:com.apple.iTunes:replaygain_undo": "replayGainUndo",
      "----:com.apple.iTunes:Movement Name": "movement",
      "----:com.apple.iTunes:Movement": "movementNumber",
      "----:com.apple.iTunes:Movement Total": "movementTotal",
      // Additional mappings:
      gnre: "genres",
      // ToDo: check mapping
      "----:com.apple.iTunes:ALBUMARTISTSORT": "albumArtistSort",
      "----:com.apple.iTunes:ARTISTS": "artists",
      "----:com.apple.iTunes:ORIGINALDATE": "originalDate",
      "----:com.apple.iTunes:ORIGINALYEAR": "originalYear",
      "----:com.apple.iTunes:RELEASEDATE": "releaseDate",
      "----:com.apple.iTunes:PERFORMER": "performer:instrument",
      desc: "description",
      ldes: "longDescription",
      "\xA9mvn": "movement",
      "\xA9mvi": "movementNumber",
      "\xA9mvc": "movementTotal",
      "\xA9wrk": "work",
      catg: "categories",
      egid: "podcastId",
      hdvd: "hdVideo",
      keyw: "keywords",
      shwm: "showMovement",
      stik: "stik",
      rate: "rating"
    };
    tagType = "iTunes";
    MP4TagMapper = class extends CaseInsensitiveTagMap {
      constructor() {
        super([tagType], mp4TagMap);
      }
      postMap(tag, _warnings) {
        if (tag.id.toUpperCase() === "----:COM.APPLE.ITUNES:FINGERPRINT" && typeof tag.value === "string" && tag.value.startsWith("MusicMagic Fingerprint")) {
          tag.value = tag.value.slice("MusicMagic Fingerprint".length).trimStart();
        }
        switch (tag.id) {
          case "rate":
            tag.value = {
              source: void 0,
              rating: Number.parseFloat(tag.value) / 100
            };
            break;
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/vorbis/VorbisTagMapper.js
var vorbisTagMap, VorbisTagMapper;
var init_VorbisTagMapper = __esm({
  "node_modules/music-metadata/lib/ogg/vorbis/VorbisTagMapper.js"() {
    init_GenericTagMapper();
    vorbisTagMap = {
      MUSICBRAINZ_COMPOSERID: "mbComposerId",
      MUSICBRAINZ_ORIGINALARTISTID: "mbOriginalArtistId",
      MUSICBRAINZ_ORIGINALALBUMID: "mbOriginalReleaseId",
      DIRECTOR: "directors",
      ORIGINALFILENAME: "originalFilename",
      ITUNES_CDDB_1: "itunesCddb1",
      REPLAYGAIN_ALBUM_RANGE: "replayGainAlbumRange",
      REPLAYGAIN_TRACK_RANGE: "replayGainTrackRange",
      REPLAYGAIN_REFERENCE_LOUDNESS: "replayGainReferenceLoudness",
      TECHNICIAN: "technicians",
      LONGDESCRIPTION: "longDescription",
      TVSHOW: "tvShow",
      TVSHOWSORT: "tvShowSort",
      TVSEASON: "tvSeason",
      TVEPISODE: "tvEpisode",
      TVEPISODEID: "tvEpisodeId",
      TVNETWORK: "tvNetwork",
      PODCAST: "podcast",
      PODCASTURL: "podcastUrl",
      GAPLESS: "gapless",
      MUSICIP_FINGERPRINT: "musicIpFingerprint",
      "PERFORMER:INSTRUMENT": "performer:instrument",
      AVERAGELEVEL: "averageLevel",
      PEAKLEVEL: "peakLevel",
      ORIGINALALBUM: "originalAlbum",
      ORIGINALARTIST: "originalArtist",
      CATEGORY: "categories",
      HDVIDEO: "hdVideo",
      KEYWORDS: "keywords",
      MOVEMENTNAME: "movement",
      MOVEMENT: "movement",
      MOVEMENTNUMBER: "movementNumber",
      MOVEMENTTOTAL: "movementTotal",
      PODCASTID: "podcastId",
      SHOWMOVEMENT: "showMovement",
      STIK: "stik",
      PLAYCOUNTER: "playCounter",
      TITLE: "title",
      ARTIST: "artist",
      ARTISTS: "artists",
      ALBUMARTISTS: "albumArtists",
      ALBUMARTIST: "albumArtist",
      "ALBUM ARTIST": "albumArtist",
      ALBUM: "album",
      DATE: "date",
      ORIGINALDATE: "originalDate",
      ORIGINALYEAR: "originalYear",
      RELEASEDATE: "releaseDate",
      COMMENT: "comments",
      DESCRIPTION: "comments",
      TRACKNUMBER: "trackNumber",
      DISCNUMBER: "discNumber",
      GENRE: "genres",
      METADATA_BLOCK_PICTURE: "picture",
      COMPOSER: "composers",
      LYRICS: "lyrics",
      UNSYNCEDLYRICS: "lyrics",
      ALBUMSORT: "albumSort",
      TITLESORT: "titleSort",
      WORK: "work",
      ARTISTSORT: "artistSort",
      ALBUMARTISTSORT: "albumArtistSort",
      COMPOSERSORT: "composerSort",
      LYRICIST: "lyricists",
      WRITER: "writers",
      CONDUCTOR: "conductors",
      PERFORMER: "performer:instrument",
      REMIXER: "remixers",
      ARRANGER: "arrangers",
      ENGINEER: "engineers",
      PRODUCER: "producers",
      DJMIXER: "djMixers",
      MIXER: "mixers",
      LABEL: "labels",
      ORGANIZATION: "labels",
      PUBLISHER: "labels",
      GROUPING: "grouping",
      SUBTITLE: "subtitles",
      DISCSUBTITLE: "discSubtitle",
      TRACKTOTAL: "trackTotal",
      DISCTOTAL: "discTotal",
      COMPILATION: "compilation",
      RATING: "rating",
      BPM: "bpm",
      KEY: "key",
      MOOD: "mood",
      MEDIA: "media",
      CATALOGNUMBER: "catalogNumber",
      RELEASESTATUS: "releaseStatus",
      RELEASETYPE: "releaseType",
      RELEASECOUNTRY: "releaseCountry",
      SCRIPT: "script",
      LANGUAGE: "language",
      COPYRIGHT: "copyright",
      LICENSE: "license",
      ENCODEDBY: "encodedBy",
      ENCODERSETTINGS: "encoderSettings",
      BARCODE: "barcode",
      ISRC: "isrcs",
      ASIN: "asin",
      MUSICBRAINZ_TRACKID: "mbRecordingId",
      MUSICBRAINZ_RELEASETRACKID: "mbReleaseTrackId",
      MUSICBRAINZ_ALBUMID: "mbReleaseId",
      MUSICBRAINZ_ARTISTID: "mbArtistId",
      MUSICBRAINZ_ALBUMARTISTID: "mbAlbumArtistId",
      MUSICBRAINZ_RELEASEGROUPID: "mbReleaseGroupId",
      MUSICBRAINZ_WORKID: "mbWorkId",
      MUSICBRAINZ_TRMID: "mbTrmId",
      MUSICBRAINZ_DISCID: "mbDiscId",
      ACOUSTID_ID: "acoustId",
      ACOUSTID_FINGERPRINT: "acoustIdFingerprint",
      ACOUSTID_ID_FINGERPRINT: "acoustIdFingerprint",
      MUSICIP_PUID: "musicIpPuid",
      FINGERPRINT: "musicIpFingerprint",
      WEBSITE: "website",
      NOTES: "notes",
      TOTALTRACKS: "trackTotal",
      TOTALDISCS: "discTotal",
      // Discogs
      DISCOGS_ARTIST_ID: "discogsArtistId",
      DISCOGS_ARTISTS: "artists",
      DISCOGS_ARTIST_NAME: "artists",
      DISCOGS_ALBUM_ARTISTS: "albumArtists",
      DISCOGS_CATALOG: "catalogNumber",
      DISCOGS_COUNTRY: "releaseCountry",
      DISCOGS_DATE: "originalDate",
      DISCOGS_LABEL: "labels",
      DISCOGS_LABEL_ID: "discogsLabelId",
      DISCOGS_MASTER_RELEASE_ID: "discogsMasterReleaseId",
      DISCOGS_RATING: "discogsRating",
      DISCOGS_RELEASED: "date",
      DISCOGS_RELEASE_ID: "discogsReleaseId",
      DISCOGS_VOTES: "discogsVotes",
      CATALOGID: "catalogNumber",
      STYLE: "genres",
      //
      REPLAYGAIN_TRACK_GAIN: "replayGainTrackGain",
      REPLAYGAIN_TRACK_PEAK: "replayGainTrackPeak",
      REPLAYGAIN_ALBUM_GAIN: "replayGainAlbumGain",
      REPLAYGAIN_ALBUM_PEAK: "replayGainAlbumPeak",
      // To Sure if these (REPLAYGAIN_MINMAX, REPLAYGAIN_ALBUM_MINMAX & REPLAYGAIN_UNDO) are used for Vorbis:
      REPLAYGAIN_MINMAX: "replayGainTrackMinMax",
      REPLAYGAIN_ALBUM_MINMAX: "replayGainAlbumMinMax",
      REPLAYGAIN_UNDO: "replayGainUndo"
    };
    VorbisTagMapper = class _VorbisTagMapper extends CommonTagMapper {
      hasStandardDate = false;
      static toRating(email, rating, maxScore) {
        return {
          source: email ? email.toLowerCase() : void 0,
          rating: Number.parseFloat(rating) / maxScore * CommonTagMapper.maxRatingScore
        };
      }
      constructor() {
        super(["vorbis"], vorbisTagMap);
      }
      mapGenericTag(tag, warnings) {
        if (tag.id === "FINGERPRINT" && (typeof tag.value !== "string" || !tag.value.startsWith("MusicMagic Fingerprint"))) {
          return null;
        }
        if (tag.id === "DATE") {
          if (typeof tag.value !== "string" || tag.value.trim().length === 0) {
            return null;
          }
          this.hasStandardDate = true;
        } else if (tag.id === "DISCOGS_RELEASED" && this.hasStandardDate) {
          return null;
        }
        return super.mapGenericTag(tag, warnings);
      }
      postMap(tag) {
        if (tag.id === "FINGERPRINT") {
          tag.value = tag.value.slice("MusicMagic Fingerprint".length).trimStart();
        }
        if (tag.id === "RATING") {
          tag.value = _VorbisTagMapper.toRating(void 0, tag.value, 100);
        } else if (tag.id.indexOf("RATING:") === 0) {
          const keys = tag.id.split(":", 2);
          tag.value = _VorbisTagMapper.toRating(keys[1], tag.value, 1);
          tag.id = keys[0];
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/riff/RiffInfoTagMap.js
var riffInfoTagMap, RiffInfoTagMapper;
var init_RiffInfoTagMap = __esm({
  "node_modules/music-metadata/lib/riff/RiffInfoTagMap.js"() {
    init_GenericTagMapper();
    riffInfoTagMap = {
      IART: "artist",
      // Artist
      ICRD: "date",
      // DateCreated
      INAM: "title",
      // Title
      TITL: "title",
      IPRD: "album",
      // Product
      ITRK: "trackNumber",
      IPRT: "trackNumber",
      // Additional tag for track index
      COMM: "comments",
      // Comments
      ICMT: "comments",
      // Country
      ICOP: "copyright",
      ICNT: "releaseCountry",
      GNRE: "genres",
      // Genre
      IWRI: "writers",
      // WrittenBy
      RATE: "rating",
      YEAR: "year",
      ISFT: "encodedBy",
      // Software
      CODE: "encodedBy",
      // EncodedBy
      TURL: "website",
      // URL,
      IGNR: "genres",
      // Genre
      IENG: "engineers",
      // Engineer
      ITCH: "technicians",
      // Technician
      IMED: "media",
      // Original Media
      IRPD: "album"
      // Product, where the file was intended for
    };
    RiffInfoTagMapper = class extends CommonTagMapper {
      constructor() {
        super(["exif"], riffInfoTagMap);
      }
    };
  }
});

// node_modules/music-metadata/lib/common/CombinedTagMapper.js
var CombinedTagMapper;
var init_CombinedTagMapper = __esm({
  "node_modules/music-metadata/lib/common/CombinedTagMapper.js"() {
    init_AiffTagMap();
    init_APEv2TagMapper();
    init_AsfTagMapper();
    init_CafTagMap();
    init_ID3v1TagMap();
    init_ID3v22TagMapper();
    init_ID3v24TagMapper();
    init_MatroskaTagMapper();
    init_MP4TagMapper();
    init_VorbisTagMapper();
    init_ParseError();
    init_RiffInfoTagMap();
    CombinedTagMapper = class {
      tagMappers = {};
      constructor() {
        [
          new ID3v1TagMapper(),
          new ID3v22TagMapper(),
          new ID3v24TagMapper(),
          new MP4TagMapper(),
          new VorbisTagMapper(),
          new APEv2TagMapper(),
          new AsfTagMapper(),
          new RiffInfoTagMapper(),
          new MatroskaTagMapper(),
          new AiffTagMapper(),
          new CafTagMapper()
        ].forEach((mapper) => {
          this.registerTagMapper(mapper);
        });
      }
      /**
       * Convert native to generic (common) tags
       * @param tagType Originating tag format
       * @param tag     Native tag to map to a generic tag id
       * @param warnings
       * @return Generic tag result (output of this function)
       */
      mapTag(tagType2, tag, warnings) {
        const tagMapper = this.tagMappers[tagType2];
        if (tagMapper) {
          return this.tagMappers[tagType2].mapGenericTag(tag, warnings);
        }
        throw new InternalParserError(`No generic tag mapper defined for tag-format: ${tagType2}`);
      }
      registerTagMapper(genericTagMapper) {
        for (const tagType2 of genericTagMapper.tagTypes) {
          this.tagMappers[tagType2] = genericTagMapper;
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/common/GenericTagTypes.js
function isSingleton(alias) {
  return !!commonTags[alias] && !commonTags[alias].multiple;
}
function isUnique(alias) {
  const info = commonTags[alias];
  return !info?.multiple || info.unique || false;
}
var defaultTagInfo, commonTags;
var init_GenericTagTypes = __esm({
  "node_modules/music-metadata/lib/common/GenericTagTypes.js"() {
    defaultTagInfo = {
      multiple: false
    };
    commonTags = {
      chapters: { multiple: true },
      year: defaultTagInfo,
      trackNumber: defaultTagInfo,
      discNumber: defaultTagInfo,
      title: defaultTagInfo,
      artist: defaultTagInfo,
      artists: { multiple: true, unique: true },
      albumArtist: defaultTagInfo,
      albumArtists: { multiple: true, unique: true },
      album: defaultTagInfo,
      date: defaultTagInfo,
      originalDate: defaultTagInfo,
      originalYear: defaultTagInfo,
      releaseDate: defaultTagInfo,
      comments: { multiple: true, unique: false },
      genres: { multiple: true, unique: true },
      picture: { multiple: true, unique: true },
      composers: { multiple: true, unique: true },
      lyrics: { multiple: true, unique: false },
      albumSort: { multiple: false, unique: true },
      titleSort: { multiple: false, unique: true },
      work: { multiple: false, unique: true },
      artistSort: { multiple: false, unique: true },
      albumArtistSort: { multiple: false, unique: true },
      composerSort: { multiple: false, unique: true },
      lyricists: { multiple: true, unique: true },
      writers: { multiple: true, unique: true },
      conductors: { multiple: true, unique: true },
      remixers: { multiple: true, unique: true },
      arrangers: { multiple: true, unique: true },
      engineers: { multiple: true, unique: true },
      publishers: { multiple: true, unique: true },
      producers: { multiple: true, unique: true },
      djMixers: { multiple: true, unique: true },
      mixers: { multiple: true, unique: true },
      technicians: { multiple: true, unique: true },
      labels: { multiple: true, unique: true },
      grouping: defaultTagInfo,
      subtitles: { multiple: true },
      description: { multiple: true },
      longDescription: defaultTagInfo,
      discSubtitle: { multiple: true },
      trackTotal: defaultTagInfo,
      discTotal: defaultTagInfo,
      movementTotal: defaultTagInfo,
      compilation: defaultTagInfo,
      rating: { multiple: true },
      bpm: defaultTagInfo,
      mood: defaultTagInfo,
      media: defaultTagInfo,
      catalogNumber: { multiple: true, unique: true },
      tvShow: defaultTagInfo,
      tvShowSort: defaultTagInfo,
      tvSeason: defaultTagInfo,
      tvEpisode: defaultTagInfo,
      tvEpisodeId: defaultTagInfo,
      tvNetwork: defaultTagInfo,
      podcast: defaultTagInfo,
      podcastUrl: defaultTagInfo,
      releaseStatus: defaultTagInfo,
      releaseType: { multiple: true },
      releaseCountry: defaultTagInfo,
      script: defaultTagInfo,
      language: defaultTagInfo,
      copyright: defaultTagInfo,
      license: defaultTagInfo,
      encodedBy: defaultTagInfo,
      encoderSettings: defaultTagInfo,
      gapless: defaultTagInfo,
      barcode: defaultTagInfo,
      isrcs: { multiple: true },
      asin: defaultTagInfo,
      mbComposerId: { multiple: true },
      mbOriginalArtistId: { multiple: true },
      mbOriginalReleaseId: defaultTagInfo,
      directors: { multiple: true },
      originalFilename: defaultTagInfo,
      itunesCddb1: defaultTagInfo,
      replayGainAlbumRange: defaultTagInfo,
      replayGainTrackRange: defaultTagInfo,
      replayGainReferenceLoudness: defaultTagInfo,
      mbRecordingId: defaultTagInfo,
      mbReleaseTrackId: defaultTagInfo,
      mbReleaseId: defaultTagInfo,
      mbArtistId: { multiple: true },
      mbAlbumArtistId: { multiple: true },
      mbReleaseGroupId: defaultTagInfo,
      mbWorkId: defaultTagInfo,
      mbTrmId: defaultTagInfo,
      mbDiscId: defaultTagInfo,
      acoustId: defaultTagInfo,
      acoustIdFingerprint: defaultTagInfo,
      musicIpPuid: defaultTagInfo,
      musicIpFingerprint: defaultTagInfo,
      website: defaultTagInfo,
      "performer:instrument": { multiple: true, unique: true },
      averageLevel: defaultTagInfo,
      peakLevel: defaultTagInfo,
      notes: { multiple: true, unique: false },
      originalAlbum: defaultTagInfo,
      originalArtist: defaultTagInfo,
      discogsArtistId: { multiple: true, unique: true },
      discogsReleaseId: defaultTagInfo,
      discogsLabelId: defaultTagInfo,
      discogsMasterReleaseId: defaultTagInfo,
      discogsVotes: defaultTagInfo,
      discogsRating: defaultTagInfo,
      replayGainTrackGainRatio: defaultTagInfo,
      replayGainTrackPeakRatio: defaultTagInfo,
      replayGainTrackGain: defaultTagInfo,
      replayGainTrackPeak: defaultTagInfo,
      replayGainAlbumGain: defaultTagInfo,
      replayGainAlbumPeak: defaultTagInfo,
      replayGainUndo: defaultTagInfo,
      replayGainTrackMinMax: defaultTagInfo,
      replayGainAlbumMinMax: defaultTagInfo,
      key: defaultTagInfo,
      categories: { multiple: true },
      hdVideo: defaultTagInfo,
      keywords: { multiple: true },
      movement: defaultTagInfo,
      movementNumber: defaultTagInfo,
      podcastId: defaultTagInfo,
      showMovement: defaultTagInfo,
      stik: defaultTagInfo,
      playCounter: defaultTagInfo
    };
  }
});

// node_modules/music-metadata/lib/common/TrackInfo.js
function normalizeBitrate(bitrate) {
  return bitrate !== void 0 && Number.isFinite(bitrate) && bitrate > 0 ? bitrate : void 0;
}
function createAudioTrackInfo(format) {
  const audio = {};
  const track = { type: TrackType.audio, audio };
  if (format.codec !== void 0) {
    track.codecName = format.codec;
  }
  if (format.codecProfile !== void 0) {
    track.codecProfile = format.codecProfile;
  }
  if (format.duration !== void 0) {
    track.duration = format.duration;
  }
  const bitrate = normalizeBitrate(format.bitrate);
  if (bitrate !== void 0) {
    track.bitrate = bitrate;
  }
  if (format.lossless !== void 0) {
    track.lossless = format.lossless;
  }
  if (format.sampleRate !== void 0) {
    audio.samplingFrequency = format.sampleRate;
  }
  if (format.numberOfChannels !== void 0) {
    audio.channels = format.numberOfChannels;
  }
  if (format.bitsPerSample !== void 0) {
    audio.bitDepth = format.bitsPerSample;
  }
  if (format.numberOfSamples !== void 0) {
    audio.numberOfSamples = format.numberOfSamples;
  }
  return track;
}
function finalizeContainerInfo(metadata, fileSize) {
  const { format } = metadata;
  let duration = format.containerDuration;
  if (duration === void 0) {
    const durations = format.trackInfo.filter((track) => track.type === TrackType.audio || track.type === TrackType.video).map((track) => track.duration);
    if (durations.length > 0 && durations.every((duration2) => duration2 !== void 0 && duration2 > 0 && Number.isFinite(duration2))) {
      duration = durations.reduce((maximum, trackDuration) => Math.max(maximum, trackDuration), 0);
    } else if (!format.hasVideo) {
      duration = format.duration;
    }
  }
  if (duration !== void 0 && Number.isFinite(duration) && duration > 0) {
    metadata.setFormat("containerDuration", duration);
    if (format.duration === void 0) {
      metadata.setFormat("duration", duration);
    }
    if (fileSize !== void 0 && Number.isSafeInteger(fileSize) && fileSize > 0) {
      const bitrate = 8 * fileSize / duration;
      if (Number.isFinite(bitrate)) {
        metadata.setFormat("overallBitrate", bitrate);
      }
    }
  }
}
var init_TrackInfo = __esm({
  "node_modules/music-metadata/lib/common/TrackInfo.js"() {
    init_type();
  }
});

// node_modules/music-metadata/lib/common/VorbisMovement.js
var VorbisMovement;
var init_VorbisMovement = __esm({
  "node_modules/music-metadata/lib/common/VorbisMovement.js"() {
    init_GenericTagMapper();
    VorbisMovement = class {
      name;
      numeric;
      text;
      legacy;
      total;
      add(key, value) {
        switch (key.toUpperCase()) {
          case "MOVEMENTNAME":
            this.name = value;
            break;
          case "MOVEMENT":
            if (/^\d+(?:\/\d+)?$/.test(value)) {
              this.numeric = value;
            } else {
              this.text = value;
            }
            break;
          case "MOVEMENTNUMBER": {
            const pair = CommonTagMapper.normalizeTrack(value);
            pair.of = this.legacy?.of ?? pair.of;
            this.legacy = pair;
            break;
          }
          case "MOVEMENTTOTAL":
            this.total = CommonTagMapper.toIntOrNull(value);
            break;
          default:
            return false;
        }
        return true;
      }
      get value() {
        const canonical = this.name !== void 0 || this.legacy === void 0;
        const index = canonical && this.numeric !== void 0 ? CommonTagMapper.normalizeTrack(this.numeric) : { ...this.legacy ?? { no: null, of: null } };
        if (this.total !== void 0) {
          index.of = this.total;
        }
        return {
          name: this.name ?? this.text ?? (canonical ? void 0 : this.numeric),
          index
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/common/MetadataCollector.js
function joinArtists(artists2) {
  if (artists2.length > 2) {
    return `${artists2.slice(0, artists2.length - 1).join(", ")} & ${artists2[artists2.length - 1]}`;
  }
  return artists2.join(" & ");
}
var import_debug7, debug7, TagPriority, MetadataCollector;
var init_MetadataCollector = __esm({
  "node_modules/music-metadata/lib/common/MetadataCollector.js"() {
    import_debug7 = __toESM(require_src(), 1);
    init_LyricsParser();
    init_type();
    init_Allocation();
    init_CombinedTagMapper();
    init_GenericTagMapper();
    init_GenericTagTypes();
    init_MediaFileType();
    init_TrackInfo();
    init_Util();
    init_VorbisMovement();
    debug7 = (0, import_debug7.default)("music-metadata:collector");
    TagPriority = [
      "matroska",
      "APEv2",
      "vorbis",
      "ID3v2.4",
      "ID3v2.3",
      "ID3v2.2",
      "exif",
      "asf",
      "iTunes",
      "AIFF",
      "CAF",
      "ID3v1"
    ];
    MetadataCollector = class {
      format = {
        tagTypes: [],
        trackInfo: []
      };
      native = {};
      vorbisMovement = new VorbisMovement();
      get nativeTyped() {
        return toNativeTyped(this.native);
      }
      common = Object.defineProperties({}, {
        getArtist: {
          value() {
            return this.artist ?? (this.artists?.length ? joinArtists(this.artists) : void 0);
          }
        },
        getArtists: {
          value() {
            return this.artists ?? (this.artist !== void 0 ? [this.artist] : void 0);
          }
        }
      });
      quality = {
        warnings: []
      };
      /**
       * Keeps track of origin priority for each mapped id
       */
      commonOrigin = {};
      /**
       * Maps a tag type to a priority
       */
      originPriority = {};
      /**
       * The selected year tag (e.g. TYER or ID3v1), which applies when the selected date holds no year
       */
      yearTag;
      tagMapper = new CombinedTagMapper();
      opts;
      constructor(opts) {
        this.opts = opts;
        let priority = 1;
        for (const tagType2 of TagPriority) {
          this.originPriority[tagType2] = priority++;
        }
        this.originPriority.artificial = 500;
        this.originPriority.id3v1 = 600;
      }
      /**
       * @returns {boolean} true if one or more tags have been found
       */
      hasAny() {
        return Object.keys(this.native).length > 0;
      }
      addStreamInfo(streamInfo) {
        debug7(`streamInfo: type=${streamInfo.type ? TrackTypeValueToKeyMap[streamInfo.type] : "?"}, codec=${streamInfo.codecName}`);
        if (normalizeBitrate(streamInfo.bitrate) === void 0) {
          delete streamInfo.bitrate;
        }
        this.format.trackInfo.push(streamInfo);
      }
      setFormat(key, value) {
        if ((value === null || typeof value !== "object") && Object.is(this.format[key], value)) {
          return;
        }
        debug7(`format: ${key} = ${value}`);
        this.format[key] = value;
        if (key === "chapters") {
          this.common.chapters = this.format.chapters;
          this.opts?.observer?.({ metadata: this, tag: { type: "common", id: "chapters", value } });
        }
        if (this.opts?.observer) {
          this.opts.observer({ metadata: this, tag: { type: "format", id: key, value } });
        }
      }
      setAudioOnly() {
        this.setFormat("hasAudio", true);
        this.setFormat("hasVideo", false);
      }
      registerTagType(tagType2) {
        if (!this.format.tagTypes.includes(tagType2)) {
          this.format.tagTypes.push(tagType2);
        }
      }
      async addTag(tagType2, tagId, value) {
        debug7("tag %s.%s = %o", tagType2, tagId, value);
        if (!this.native[tagType2]) {
          this.registerTagType(tagType2);
          this.native[tagType2] = [];
        }
        this.native[tagType2].push({ id: tagId, value });
        await this.toCommon(tagType2, tagId, value);
      }
      addWarning(warning) {
        this.quality.warnings.push({ message: warning });
      }
      async postMap(tagType2, tag) {
        switch (tag.id) {
          case "artist":
            return this.handleSingularArtistTag(tagType2, tag, "artist", "artists");
          case "albumArtist":
            return this.handleSingularArtistTag(tagType2, tag, "albumArtist", "albumArtists");
          case "artists":
            return this.handlePluralArtistTag(tagType2, tag, "artist", "artists");
          case "albumArtists":
            return this.handlePluralArtistTag(tagType2, tag, "albumArtist", "albumArtists");
          case "picture":
            return this.postFixPicture(tag.value).then((picture) => {
              if (picture !== null) {
                tag.value = picture;
                this.setGenericTag(tagType2, tag);
              }
            });
          case "trackTotal":
          case "discTotal":
          case "movementTotal": {
            const total = CommonTagMapper.toIntOrNull(tag.value);
            if (total !== null) {
              this.setGenericTag(tagType2, { id: tag.id, value: total });
            }
            return;
          }
          case "trackNumber":
          case "discNumber":
          case "movementNumber": {
            const pair = CommonTagMapper.normalizeTrack(tag.value);
            if (pair.no !== null) {
              this.setGenericTag(tagType2, { id: tag.id, value: pair.no });
            }
            const totalId = tag.id === "trackNumber" ? "trackTotal" : tag.id === "discNumber" ? "discTotal" : "movementTotal";
            if (pair.of !== null && (this.common[totalId] === void 0 || this.originPriority[tagType2] < this.commonOrigin[totalId])) {
              this.setGenericTag(tagType2, { id: totalId, value: pair.of });
            }
            return;
          }
          case "year": {
            const priority = this.originPriority[tagType2];
            if (!this.yearTag || priority <= this.yearTag.priority) {
              this.yearTag = { priority, value: Number.parseInt(tag.value, 10) };
            }
            return this.updateYear();
          }
          case "bpm":
          case "originalYear":
            tag.value = Number.parseInt(tag.value, 10);
            break;
          case "date":
            this.setGenericTag(tagType2, tag);
            return this.updateYear();
          case "tvSeason":
          case "tvEpisode":
          case "hdVideo":
          case "stik":
          case "playCounter":
          case "discogsLabelId":
          case "discogsReleaseId":
          case "discogsMasterReleaseId":
          case "discogsArtistId":
          case "discogsVotes":
            tag.value = typeof tag.value === "string" ? Number.parseInt(tag.value, 10) : tag.value;
            break;
          case "averageLevel":
          case "peakLevel": {
            const value = typeof tag.value === "string" && tag.value.trim() ? Number(tag.value) : tag.value;
            if (typeof value !== "number" || !Number.isFinite(value)) {
              return;
            }
            tag.value = value;
            break;
          }
          case "discogsRating":
            tag.value = typeof tag.value === "string" ? Number.parseFloat(tag.value) : tag.value;
            break;
          case "replayGainTrackGain":
          case "replayGainTrackPeak":
          case "replayGainAlbumGain":
          case "replayGainAlbumPeak": {
            const ratio = toRatio(tag.value);
            if (!ratio) {
              this.addWarning(`Invalid ReplayGain value for ${tagType2}.${tag.id}`);
              return;
            }
            tag.value = ratio;
            break;
          }
          case "replayGainAlbumRange":
          case "replayGainTrackRange":
          case "replayGainReferenceLoudness": {
            const unit = tag.id === "replayGainReferenceLoudness" ? "dB" : "(?:dB|LU)";
            const match = typeof tag.value === "string" ? tag.value.trim().match(new RegExp(`^([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?)\\s*(?:${unit})?$`, "i")) : null;
            const value = typeof tag.value === "number" ? tag.value : match ? Number(match[1]) : Number.NaN;
            if (!Number.isFinite(value) || tag.id !== "replayGainReferenceLoudness" && value < 0) {
              this.addWarning(`Invalid ReplayGain value for ${tagType2}.${tag.id}`);
              return;
            }
            tag.value = value;
            break;
          }
          case "replayGainAlbumMinMax":
          case "replayGainTrackMinMax":
            tag.value = tag.value.split(",", 2).map((v) => Number.parseInt(v, 10));
            break;
          case "replayGainUndo": {
            const minMix = tag.value.split(",", 2).map((v) => Number.parseInt(v, 10));
            tag.value = {
              leftChannel: minMix[0],
              rightChannel: minMix[1]
            };
            break;
          }
          case "gapless":
          // iTunes gap-less flag
          case "compilation":
          case "podcast":
          case "showMovement":
            tag.value = tag.value === "1" || tag.value === 1 || tag.value === true;
            break;
          case "isrcs": {
            const commonTag = this.common[tag.id];
            if (commonTag && commonTag.indexOf(tag.value) !== -1) {
              return;
            }
            break;
          }
          case "comments":
            if (typeof tag.value === "string") {
              tag.value = { text: tag.value };
            }
            if (tag.value.descriptor === "iTunes_CDDB_1") {
              this.setGenericTag(tagType2, { id: "itunesCddb1", value: tag.value.text ?? "" });
            }
            if (tag.value.descriptor === "iTunPGAP") {
              this.setGenericTag(tagType2, { id: "gapless", value: tag.value.text === "1" });
            }
            break;
          case "lyrics":
            if (typeof tag.value === "string") {
              tag.value = parseLyrics(tag.value, getMaxMetadataEntries(this.opts ?? {}), getMaxMemoryAllocation(this.opts ?? {}));
            } else if (tag.value && typeof tag.value === "object" && !Array.isArray(tag.value)) {
              const lyrics = tag.value;
              if (lyrics.syncText === void 0 && typeof lyrics.text === "string" && isLrc(lyrics.text)) {
                tag.value = {
                  ...lyrics,
                  ...parseLrc2(lyrics.text, getMaxMetadataEntries(this.opts ?? {}), getMaxMemoryAllocation(this.opts ?? {}))
                };
              } else {
                tag.value = normalizeLyricsTag(lyrics);
              }
            }
            break;
          default:
        }
        if (tag.value !== null) {
          this.setGenericTag(tagType2, tag);
        }
      }
      /**
       * Convert native tags to common tags
       * @returns {IAudioMetadata} Native + common tags
       */
      toCommonMetadata() {
        return {
          format: this.format,
          native: this.native,
          get nativeTyped() {
            return toNativeTyped(this.native);
          },
          quality: this.quality,
          common: this.common
        };
      }
      /**
       * Handle singular artist tags (artist, albumartist) and cross-populate to plural form
       */
      handleSingularArtistTag(tagType2, tag, singularId, pluralId) {
        const previousPriority = this.commonOrigin[singularId];
        const priority = this.originPriority[tagType2];
        if (previousPriority === priority) {
          const first = this.common[singularId];
          if (!this.common[pluralId] && typeof first === "string") {
            this.setGenericTag("artificial", { id: pluralId, value: first });
          }
          return this.postMap("artificial", { id: pluralId, value: tag.value });
        }
        if (priority < previousPriority && this.commonOrigin[pluralId] === this.originPriority.artificial) {
          delete this.common[pluralId];
          delete this.commonOrigin[pluralId];
        }
        this.setGenericTag(tagType2, tag);
      }
      /**
       * Handle plural artist tags (artists, albumartists) and cross-populate to singular form
       */
      handlePluralArtistTag(tagType2, tag, singularId, pluralId) {
        if (!this.common[singularId] || this.commonOrigin[singularId] === this.originPriority.artificial) {
          if (!this.common[pluralId] || this.common[pluralId].indexOf(tag.value) === -1) {
            const values = (this.common[pluralId] || []).concat([tag.value]);
            const value = joinArtists(values);
            this.setGenericTag("artificial", { id: singularId, value });
          }
        }
        this.setGenericTag(tagType2, tag);
      }
      /**
       * Fix some common issues with picture object
       * @param picture Picture
       */
      async postFixPicture(picture) {
        if (picture.data && picture.data.length > 0) {
          if (!picture.format) {
            const mimeType = detectImageType(picture.data);
            if (mimeType) {
              picture.format = mimeType;
            } else {
              return null;
            }
          }
          picture.format = picture.format.toLocaleLowerCase();
          switch (picture.format) {
            case "image/jpg":
              picture.format = "image/jpeg";
          }
          return picture;
        }
        this.addWarning("Empty picture tag found");
        return null;
      }
      /**
       * Convert native tag to common tags
       */
      async toCommon(tagType2, tagId, value) {
        if ((tagType2 === "ID3v2.2" && tagId === "IPL" || tagType2 === "ID3v2.3" && tagId === "IPLS" || tagType2 === "ID3v2.4" && (tagId === "TIPL" || tagId === "TMCL")) && value !== null && typeof value === "object") {
          for (const [role, people] of Object.entries(value)) {
            if (Array.isArray(people)) {
              for (const person of people) {
                if (typeof person === "string" && person.length > 0) {
                  const credit = this.tagMapper.mapTag(tagType2, { id: `${tagId}:${role}`, value: person }, this);
                  if (credit) {
                    await this.postMap(tagType2, credit);
                  } else if (tagId !== "TIPL") {
                    await this.postMap(tagType2, {
                      id: "performer:instrument",
                      value: role && role.toLowerCase() !== "performer" ? `${person} (${role})` : person
                    });
                  }
                }
              }
            }
          }
          return;
        }
        if (tagType2 === "vorbis" && this.vorbisMovement.add(tagId, String(value))) {
          const movement = this.vorbisMovement.value;
          if (movement.name !== void 0) {
            await this.postMap(tagType2, { id: "movement", value: movement.name });
          }
          if (movement.index.of === null) {
            delete this.common.movementTotal;
          } else {
            await this.postMap(tagType2, { id: "movementTotal", value: String(movement.index.of) });
          }
          await this.postMap(tagType2, { id: "movementNumber", value: String(movement.index.no ?? "") });
          return;
        }
        const tag = { id: tagId, value };
        const genericTag = this.tagMapper.mapTag(tagType2, tag, this);
        if (genericTag) {
          if (Array.isArray(genericTag.value)) {
            for (const value2 of genericTag.value) {
              await this.postMap(tagType2, { id: genericTag.id, value: value2 });
            }
          } else {
            await this.postMap(tagType2, genericTag);
          }
        }
      }
      /**
       * Set generic tag
       */
      setGenericTag(tagType2, tag) {
        debug7(`common.${tag.id} = ${tag.value}`);
        const prio0 = this.commonOrigin[tag.id] || 1e3;
        const prio1 = this.originPriority[tagType2];
        if (isSingleton(tag.id)) {
          if (prio1 <= prio0) {
            this.common[tag.id] = tag.value;
            this.commonOrigin[tag.id] = prio1;
          } else {
            return debug7(`Ignore native tag (singleton): ${tagType2}.${tag.id} = ${tag.value}`);
          }
        } else {
          if (prio1 === prio0) {
            if (!isUnique(tag.id) || this.common[tag.id].indexOf(tag.value) === -1) {
              this.common[tag.id].push(tag.value);
            } else {
              return debug7(`Ignore duplicate value: ${tagType2}.${tag.id} = ${tag.value}`);
            }
          } else if (prio1 < prio0) {
            this.common[tag.id] = [tag.value];
            this.commonOrigin[tag.id] = prio1;
          } else {
            return debug7(`Ignore native tag (list): ${tagType2}.${tag.id} = ${tag.value}`);
          }
        }
        this.notifyCommonTag(tag);
      }
      /**
       * common.year is derived from the selected tags, in whichever order they arrive:
       * the year of common.date, or else the selected year tag.
       */
      updateYear() {
        const dateYear = Number.parseInt(this.common.date?.substring(0, 4) ?? "", 10);
        const year = Number.isNaN(dateYear) ? this.yearTag?.value : dateYear;
        if (Object.is(year, this.common.year)) {
          return;
        }
        if (year === void 0) {
          delete this.common.year;
        } else {
          this.common.year = year;
          this.notifyCommonTag({ id: "year", value: year });
        }
      }
      notifyCommonTag(tag) {
        if (this.opts?.observer) {
          this.opts.observer({ metadata: this, tag: { type: "common", id: tag.id, value: tag.value } });
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/dsdiff/DsdiffToken.js
var ChunkHeader64;
var init_DsdiffToken = __esm({
  "node_modules/music-metadata/lib/dsdiff/DsdiffToken.js"() {
    init_lib3();
    init_FourCC();
    ChunkHeader64 = {
      len: 12,
      get: (buf, off) => {
        return {
          // Group-ID
          chunkID: FourCcToken.get(buf, off),
          // Size
          chunkSize: INT64_BE.get(buf, off + 4)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/dsdiff/DsdiffParser.js
var DsdiffParser_exports = {};
__export(DsdiffParser_exports, {
  DsdiffContentParseError: () => DsdiffContentParseError,
  DsdiffParser: () => DsdiffParser
});
var import_debug8, debug8, DsdiffContentParseError, DsdiffParser;
var init_DsdiffParser = __esm({
  "node_modules/music-metadata/lib/dsdiff/DsdiffParser.js"() {
    import_debug8 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_FourCC();
    init_EmbeddedID3v2();
    init_ParseError();
    init_DsdiffToken();
    debug8 = (0, import_debug8.default)("music-metadata:parser:dsdiff");
    DsdiffContentParseError = class extends makeUnexpectedFileContentError("DSDIFF") {
    };
    DsdiffParser = class extends BasicParser {
      input = this.tokenizer;
      readToken(token) {
        return readToken(this.input, token, this.options);
      }
      async parse() {
        const header = await this.readToken(ChunkHeader64);
        if (header.chunkID !== "FRM8") {
          throw new DsdiffContentParseError("Unexpected chunk-ID");
        }
        this.validateChunkSize(header);
        this.requireChunkSize(header, FourCcToken.len);
        this.metadata.setAudioOnly();
        const type = (await this.readToken(FourCcToken)).trim();
        switch (type) {
          case "DSD":
            this.metadata.setFormat("container", `DSDIFF/${type}`);
            this.metadata.setFormat("lossless", true);
            await this.readChunks(header.chunkSize - BigInt(FourCcToken.len), (child) => this.readData(child));
            return;
          default:
            throw new DsdiffContentParseError(`Unsupported DSDIFF type: ${type}`);
        }
      }
      validateChunkSize(header, remainingSize) {
        const size = header.chunkSize;
        if (size < 0n || size > BigInt(Number.MAX_SAFE_INTEGER)) {
          throw new DsdiffContentParseError(`Invalid chunk size: ${size}`);
        }
        const paddedSize = size + (size & 1n);
        if (remainingSize !== void 0 && paddedSize > remainingSize) {
          throw new DsdiffContentParseError(`Chunk ${header.chunkID} size ${size} exceeds its enclosing chunk`);
        }
        const fileSize = this.input.fileInfo.size;
        if (fileSize !== void 0 && paddedSize > BigInt(fileSize - this.input.position)) {
          throw new DsdiffContentParseError(`Chunk ${header.chunkID} size ${size} exceeds remaining file size`);
        }
      }
      requireChunkSize(header, minimum) {
        if (header.chunkSize < BigInt(minimum)) {
          throw new DsdiffContentParseError(`Chunk ${header.chunkID} is too small: ${header.chunkSize}`);
        }
      }
      async ignoreBytes(length) {
        if (await this.input.ignore(Number(length)) !== Number(length)) {
          throw new DsdiffContentParseError("Unexpected end of chunk");
        }
      }
      async readChunks(remainingSize, handle) {
        while (remainingSize >= ChunkHeader64.len) {
          const header = await this.readToken(ChunkHeader64);
          this.validateChunkSize(header, remainingSize - BigInt(ChunkHeader64.len));
          const source = this.input;
          const payload = createTokenizerView(source, Number(header.chunkSize));
          this.input = payload;
          try {
            await handle(header);
            await this.ignoreBytes(BigInt(payload.remaining));
          } finally {
            this.input = source;
            await payload.close();
          }
          const padding = header.chunkSize & 1n;
          await this.ignoreBytes(padding);
          remainingSize -= BigInt(ChunkHeader64.len) + header.chunkSize + padding;
        }
        return remainingSize;
      }
      async readData(header) {
        debug8(`Reading data of chunk[ID=${header.chunkID}, size=${header.chunkSize}]`);
        switch (header.chunkID.trim()) {
          case "FVER": {
            this.requireChunkSize(header, UINT32_LE.len);
            const version = await this.readToken(UINT32_LE);
            debug8(`DSDIFF version=${version}`);
            break;
          }
          case "PROP": {
            this.requireChunkSize(header, FourCcToken.len);
            const propType = await this.readToken(FourCcToken);
            if (propType !== "SND ") {
              throw new DsdiffContentParseError("Unexpected PROP-chunk ID");
            }
            await this.handleSoundPropertyChunks(header.chunkSize - BigInt(FourCcToken.len));
            break;
          }
          case "ID3": {
            await parseEmbeddedID3v2(this.metadata, this.input, this.options, Number(header.chunkSize));
            break;
          }
          case "DSD":
            if (this.metadata.format.numberOfChannels) {
              this.metadata.setFormat("numberOfSamples", Number(header.chunkSize * BigInt(8) / BigInt(this.metadata.format.numberOfChannels)));
            }
            if (this.metadata.format.numberOfSamples && this.metadata.format.sampleRate) {
              this.metadata.setFormat("duration", this.metadata.format.numberOfSamples / this.metadata.format.sampleRate);
            }
            break;
          default:
            debug8(`Ignore chunk[ID=${header.chunkID}, size=${header.chunkSize}]`);
            break;
        }
      }
      async handleSoundPropertyChunks(remainingSize) {
        remainingSize = await this.readChunks(remainingSize, async (sndPropHeader) => {
          switch (sndPropHeader.chunkID.trim()) {
            case "FS": {
              this.requireChunkSize(sndPropHeader, UINT32_BE.len);
              const sampleRate = await this.readToken(UINT32_BE);
              this.metadata.setFormat("sampleRate", sampleRate);
              break;
            }
            case "CHNL": {
              this.requireChunkSize(sndPropHeader, UINT16_BE.len);
              const numChannels = await this.readToken(UINT16_BE);
              this.metadata.setFormat("numberOfChannels", numChannels);
              await this.handleChannelChunks(sndPropHeader.chunkSize - BigInt(UINT16_BE.len));
              break;
            }
            case "CMPR": {
              this.requireChunkSize(sndPropHeader, FourCcToken.len + UINT8.len);
              const compressionIdCode = (await this.readToken(FourCcToken)).trim();
              const count = await this.readToken(UINT8);
              this.requireChunkSize(sndPropHeader, FourCcToken.len + UINT8.len + count);
              const compressionName = await this.readToken(new StringType(count, "ascii"));
              if (compressionIdCode === "DSD") {
                this.metadata.setFormat("lossless", true);
                this.metadata.setFormat("bitsPerSample", 1);
              }
              this.metadata.setFormat("codec", `${compressionIdCode} (${compressionName})`);
              break;
            }
            case "ABSS": {
              this.requireChunkSize(sndPropHeader, 8);
              const hours = await this.readToken(UINT16_BE);
              const minutes = await this.readToken(UINT8);
              const seconds = await this.readToken(UINT8);
              const samples = await this.readToken(UINT32_BE);
              debug8(`ABSS ${hours}:${minutes}:${seconds}.${samples}`);
              break;
            }
            case "LSCO": {
              this.requireChunkSize(sndPropHeader, UINT16_BE.len);
              const lsConfig = await this.readToken(UINT16_BE);
              debug8(`LSCO lsConfig=${lsConfig}`);
              break;
            }
            default:
              debug8(`Unknown sound-property-chunk[ID=${sndPropHeader.chunkID}, size=${sndPropHeader.chunkSize}]`);
          }
        });
        if (remainingSize !== 0n) {
          throw new DsdiffContentParseError("Incomplete sound-property chunk header");
        }
        if (this.metadata.format.lossless && this.metadata.format.sampleRate && this.metadata.format.numberOfChannels && this.metadata.format.bitsPerSample) {
          const bitrate = this.metadata.format.sampleRate * this.metadata.format.numberOfChannels * this.metadata.format.bitsPerSample;
          this.metadata.setFormat("bitrate", bitrate);
        }
      }
      async handleChannelChunks(remainingSize) {
        debug8(`Parsing channel-chunks, remainingSize=${remainingSize}`);
        while (remainingSize >= FourCcToken.len) {
          const channelId = await this.readToken(FourCcToken);
          debug8(`Channel[ID=${channelId}]`);
          remainingSize -= BigInt(FourCcToken.len);
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/dsdiff/DsdiffLoader.js
var dsdiffParserLoader;
var init_DsdiffLoader = __esm({
  "node_modules/music-metadata/lib/dsdiff/DsdiffLoader.js"() {
    dsdiffParserLoader = {
      parserType: "dsdiff",
      extensions: [".dff"],
      mimeTypes: ["audio/dsf", "audio/dsd", "audio/dff"],
      async load() {
        return (await Promise.resolve().then(() => (init_DsdiffParser(), DsdiffParser_exports))).DsdiffParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/id3v1/AbstractID3v1Parser.js
var import_debug9, debug9, AbstractID3v1Parser;
var init_AbstractID3v1Parser = __esm({
  "node_modules/music-metadata/lib/id3v1/AbstractID3v1Parser.js"() {
    import_debug9 = __toESM(require_src(), 1);
    init_lib();
    init_BasicParser();
    init_ID3v1Parser();
    debug9 = (0, import_debug9.default)("music-metadata:parser:ID3");
    AbstractID3v1Parser = class extends BasicParser {
      async parse() {
        try {
          await this.parseAudioData();
          if (!(this.options.skipPostHeaders && this.metadata.hasAny())) {
            await new ID3v1Parser(this.metadata, this.tokenizer, this.options).parse();
          }
          this.finalize();
        } catch (err) {
          if (err instanceof EndOfStreamError) {
            debug9("End-of-stream");
          } else {
            throw err;
          }
        }
      }
      finalize() {
        return;
      }
    };
  }
});

// node_modules/music-metadata/lib/dsf/DsfChunk.js
var ChunkHeader2, DsdChunk, FormatChunk;
var init_DsfChunk = __esm({
  "node_modules/music-metadata/lib/dsf/DsfChunk.js"() {
    init_lib3();
    init_FourCC();
    ChunkHeader2 = {
      len: 12,
      get: (buf, off) => {
        return { id: FourCcToken.get(buf, off), size: UINT64_LE.get(buf, off + 4) };
      }
    };
    DsdChunk = {
      len: 16,
      get: (buf, off) => {
        return {
          fileSize: UINT64_LE.get(buf, off),
          metadataPointer: UINT64_LE.get(buf, off + 8)
        };
      }
    };
    FormatChunk = {
      len: 40,
      get: (buf, off) => {
        return {
          formatVersion: INT32_LE.get(buf, off),
          formatID: INT32_LE.get(buf, off + 4),
          channelType: INT32_LE.get(buf, off + 8),
          channelNum: INT32_LE.get(buf, off + 12),
          samplingFrequency: INT32_LE.get(buf, off + 16),
          bitsPerSample: INT32_LE.get(buf, off + 20),
          sampleCount: INT64_LE.get(buf, off + 24),
          blockSizePerChannel: INT32_LE.get(buf, off + 32)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/dsf/DsfParser.js
var DsfParser_exports = {};
__export(DsfParser_exports, {
  DsdContentParseError: () => DsdContentParseError,
  DsfParser: () => DsfParser
});
var import_debug10, debug10, DsdContentParseError, DsfParser;
var init_DsfParser = __esm({
  "node_modules/music-metadata/lib/dsf/DsfParser.js"() {
    import_debug10 = __toESM(require_src(), 1);
    init_AbstractID3v1Parser();
    init_ID3v2Loader();
    init_ID3v2Token();
    init_ParseError();
    init_DsfChunk();
    debug10 = (0, import_debug10.default)("music-metadata:parser:DSF");
    DsdContentParseError = class extends makeUnexpectedFileContentError("DSD") {
    };
    DsfParser = class extends AbstractID3v1Parser {
      async parseAudioData() {
        const p0 = this.tokenizer.position;
        const chunkHeader = await this.tokenizer.readToken(ChunkHeader2);
        if (chunkHeader.id !== "DSD ") {
          throw new DsdContentParseError("Invalid chunk signature");
        }
        if (chunkHeader.size !== BigInt(ChunkHeader2.len + DsdChunk.len)) {
          throw new DsdContentParseError(`Invalid DSD chunk size: ${chunkHeader.size}`);
        }
        this.metadata.setFormat("container", "DSF");
        this.metadata.setFormat("lossless", true);
        this.metadata.setAudioOnly();
        const dsdChunk = await this.tokenizer.readToken(DsdChunk);
        if (dsdChunk.fileSize < chunkHeader.size) {
          throw new DsdContentParseError(`Invalid DSF file size: ${dsdChunk.fileSize}`);
        }
        await this.parseChunks(dsdChunk.fileSize - chunkHeader.size);
        if (dsdChunk.metadataPointer === 0n) {
          debug10("No ID3v2 tag present");
          return;
        }
        debug10(`expect ID3v2 at offset=${dsdChunk.metadataPointer}`);
        const metadataOffset = dsdChunk.metadataPointer - BigInt(this.tokenizer.position - p0);
        if (metadataOffset < 0n || metadataOffset > BigInt(Number.MAX_SAFE_INTEGER) || dsdChunk.metadataPointer + BigInt(ID3v2Header.len) > dsdChunk.fileSize) {
          throw new DsdContentParseError(`Invalid metadata pointer: ${dsdChunk.metadataPointer}`);
        }
        await this.tokenizer.ignore(Number(metadataOffset));
        return parseID3v2(this.metadata, this.tokenizer, this.options);
      }
      async parseChunks(bytesRemaining) {
        const chunkHeaderSize = BigInt(ChunkHeader2.len);
        while (bytesRemaining >= chunkHeaderSize) {
          const chunkHeader = await this.tokenizer.readToken(ChunkHeader2);
          debug10(`Parsing chunk name=${chunkHeader.id} size=${chunkHeader.size}`);
          if (chunkHeader.size < chunkHeaderSize) {
            throw new DsdContentParseError(`Invalid ${chunkHeader.id} chunk size: ${chunkHeader.size}`);
          }
          if (chunkHeader.size > bytesRemaining) {
            throw new DsdContentParseError(`${chunkHeader.id} chunk exceeds remaining file size`);
          }
          const payloadSize = chunkHeader.size - chunkHeaderSize;
          switch (chunkHeader.id) {
            case "fmt ": {
              if (payloadSize < BigInt(FormatChunk.len)) {
                throw new DsdContentParseError(`Invalid fmt chunk size: ${chunkHeader.size}`);
              }
              const formatChunk = await this.tokenizer.readToken(FormatChunk);
              this.metadata.setFormat("numberOfChannels", formatChunk.channelNum);
              this.metadata.setFormat("sampleRate", formatChunk.samplingFrequency);
              this.metadata.setFormat("bitsPerSample", formatChunk.bitsPerSample);
              this.metadata.setFormat("numberOfSamples", Number(formatChunk.sampleCount));
              this.metadata.setFormat("duration", Number(formatChunk.sampleCount) / formatChunk.samplingFrequency);
              const bitrate = formatChunk.bitsPerSample * formatChunk.samplingFrequency * formatChunk.channelNum;
              this.metadata.setFormat("bitrate", bitrate);
              return;
            }
            default:
              await this.tokenizer.ignore(Number(payloadSize));
              break;
          }
          bytesRemaining -= chunkHeader.size;
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/dsf/DsfLoader.js
var dsfParserLoader;
var init_DsfLoader = __esm({
  "node_modules/music-metadata/lib/dsf/DsfLoader.js"() {
    dsfParserLoader = {
      parserType: "dsf",
      extensions: [".dsf"],
      mimeTypes: ["audio/dsf"],
      async load() {
        return (await Promise.resolve().then(() => (init_DsfParser(), DsfParser_exports))).DsfParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/common/Base64.js
function decodeBase64(value) {
  if (typeof Buffer !== "undefined") {
    const decoded = Buffer.from(value, "base64");
    return new Uint8Array(decoded.buffer, decoded.byteOffset, decoded.byteLength);
  }
  const binary = atob(value.replace(/\s/g, ""));
  const result = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    result[i] = binary.charCodeAt(i);
  }
  return result;
}
var init_Base64 = __esm({
  "node_modules/music-metadata/lib/common/Base64.js"() {
  }
});

// node_modules/music-metadata/lib/tokens/flac.js
function ensureAvailable2(buffer, offset, length, createError) {
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset + length > buffer.length) {
    throw createError(`Cannot read ${length} byte(s) at offset ${offset} from a ${buffer.length}-byte buffer`);
  }
}
function decodePicture(buffer, offset = 0, options = {}) {
  const createError = options.createError ?? ((message) => new RangeError(message));
  ensureAvailable2(buffer, offset, 32, createError);
  let cursor = offset;
  const typeId = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  const formatLength = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  ensureAvailable2(buffer, cursor, formatLength, createError);
  const format = textDecode(buffer.subarray(cursor, cursor + formatLength), "utf-8");
  cursor += formatLength;
  ensureAvailable2(buffer, cursor, 4, createError);
  const descriptionLength = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  ensureAvailable2(buffer, cursor, descriptionLength, createError);
  const description = textDecode(buffer.subarray(cursor, cursor + descriptionLength), "utf-8");
  cursor += descriptionLength;
  ensureAvailable2(buffer, cursor, 20, createError);
  const width = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  const height = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  const colourDepth = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  const colours = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  const dataLength = UINT32_BE.get(buffer, cursor);
  cursor += 4;
  ensureAvailable2(buffer, cursor, dataLength, createError);
  const data = new Uint8Array(buffer.subarray(cursor, cursor + dataLength));
  cursor += dataLength;
  if (options.requireExactData && cursor !== buffer.length) {
    throw createError(`FLAC PICTURE has ${buffer.length - cursor} trailing byte(s)`);
  }
  return {
    typeId,
    type: attachedPictureType(typeId),
    format,
    description,
    width,
    height,
    colour_depth: colourDepth,
    indexed_color: colours,
    colourDepth,
    colours,
    data
  };
}
var BlockType, MAX_BLOCK_LENGTH, BlockHeader;
var init_flac = __esm({
  "node_modules/music-metadata/lib/tokens/flac.js"() {
    init_lib2();
    init_lib3();
    init_id3v2();
    BlockType = {
      STREAMINFO: 0,
      PADDING: 1,
      APPLICATION: 2,
      SEEKTABLE: 3,
      VORBIS_COMMENT: 4,
      CUESHEET: 5,
      PICTURE: 6
    };
    MAX_BLOCK_LENGTH = 16777215;
    BlockHeader = {
      len: 4,
      get(buffer, offset) {
        ensureAvailable2(buffer, offset, BlockHeader.len, (message) => new RangeError(message));
        return {
          lastBlock: (buffer[offset] & 128) !== 0,
          type: buffer[offset] & 127,
          length: UINT24_BE.get(buffer, offset + 1)
        };
      },
      put(buffer, offset, value) {
        ensureAvailable2(buffer, offset, BlockHeader.len, (message) => new RangeError(message));
        if (!Number.isSafeInteger(value.length) || value.length < 0 || value.length > MAX_BLOCK_LENGTH) {
          throw new RangeError(`FLAC metadata block length must be between 0 and ${MAX_BLOCK_LENGTH}, got ${value.length}`);
        }
        if (!Number.isSafeInteger(value.type) || value.type < 0 || value.type > 126) {
          throw new RangeError(`FLAC metadata block type must be between 0 and 126, got ${value.type}`);
        }
        buffer[offset] = (value.lastBlock ? 128 : 0) | value.type;
        return UINT24_BE.put(buffer, offset + 1, value.length);
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/vorbis/Vorbis.js
var VorbisPictureToken, CommonHeader, IdentificationHeader;
var init_Vorbis = __esm({
  "node_modules/music-metadata/lib/ogg/vorbis/Vorbis.js"() {
    init_lib3();
    init_Base64();
    init_flac();
    VorbisPictureToken = class _VorbisPictureToken {
      options;
      static fromBase64(base64str) {
        return _VorbisPictureToken.fromBuffer(decodeBase64(base64str));
      }
      static fromBuffer(buffer) {
        const pic = new _VorbisPictureToken(buffer.length);
        return pic.get(buffer, 0);
      }
      len;
      constructor(len, options = {}) {
        this.options = options;
        this.len = len;
      }
      get(buffer, offset) {
        return decodePicture(buffer.subarray(offset, offset + this.len), 0, this.options);
      }
    };
    CommonHeader = {
      len: 7,
      get: (buf, off) => {
        return {
          packetType: UINT8.get(buf, off),
          vorbis: new StringType(6, "ascii").get(buf, off + 1)
        };
      }
    };
    IdentificationHeader = {
      len: 23,
      get: (uint8Array, off) => {
        return {
          version: UINT32_LE.get(uint8Array, off + 0),
          channelMode: UINT8.get(uint8Array, off + 4),
          sampleRate: UINT32_LE.get(uint8Array, off + 5),
          bitrateMax: INT32_LE.get(uint8Array, off + 9),
          bitrateNominal: INT32_LE.get(uint8Array, off + 13),
          bitrateMin: INT32_LE.get(uint8Array, off + 17)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/tokens/vorbis.js
function validateMaxComments(maxComments) {
  if (maxComments !== Number.POSITIVE_INFINITY && (!Number.isSafeInteger(maxComments) || maxComments < 0)) {
    throw new RangeError("maxComments must be a non-negative safe integer or Infinity");
  }
}
var DEFAULT_MAX_COMMENT_COUNT, VorbisCommentError, VorbisDecoder;
var init_vorbis = __esm({
  "node_modules/music-metadata/lib/tokens/vorbis.js"() {
    init_lib2();
    init_lib3();
    DEFAULT_MAX_COMMENT_COUNT = 1e5;
    VorbisCommentError = class extends Error {
      constructor(message) {
        super(message);
        this.name = "VorbisCommentError";
      }
    };
    VorbisDecoder = class {
      data;
      offset;
      createError;
      maxComments;
      constructor(data, offset = 0, options = {}) {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset > data.length) {
          throw new RangeError(`Invalid Vorbis Comment offset ${offset} for a ${data.length}-byte buffer`);
        }
        this.data = data;
        this.offset = offset;
        this.createError = options.createError ?? ((message) => new VorbisCommentError(message));
        this.maxComments = options.maxComments ?? DEFAULT_MAX_COMMENT_COUNT;
        validateMaxComments(this.maxComments);
      }
      get remaining() {
        return this.data.length - this.offset;
      }
      readInt32() {
        if (this.remaining < 4) {
          throw this.createError("Truncated Vorbis comment length");
        }
        const value = UINT32_LE.get(this.data, this.offset);
        this.offset += 4;
        return value;
      }
      readStringUtf8() {
        const length = this.readInt32();
        if (length > this.remaining) {
          throw this.createError(`Vorbis comment length ${length} exceeds remaining data ${this.remaining}`);
        }
        const value = textDecode(this.data.subarray(this.offset, this.offset + length), "utf-8");
        this.offset += length;
        return value;
      }
      /**
       * Decode the shared structure, leaving packet framing and metadata policy to
       * callers. Iterating the returned comments consumes the underlying buffer.
       */
      parseCommentList(createCountError = this.createError, maxComments = this.maxComments) {
        validateMaxComments(maxComments);
        const vendor = this.readStringUtf8();
        const count = this.readInt32();
        if (count > Math.floor(this.remaining / 4)) {
          throw createCountError(`Vorbis comment count ${count} exceeds remaining data`);
        }
        if (count > maxComments) {
          throw createCountError(`Vorbis comment count ${count} exceeds entry limit ${maxComments}`);
        }
        return { vendor, comments: this.parseUserComments(count) };
      }
      parseUserComment() {
        const offset0 = this.offset;
        const value = this.readStringUtf8();
        const separator = value.indexOf("=");
        return {
          key: value.substring(0, separator),
          value: value.substring(separator + 1),
          len: this.offset - offset0
        };
      }
      *parseUserComments(count) {
        for (let index = 0; index < count; index++) {
          yield this.parseUserComment();
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/vorbis/VorbisDecoder.js
var VorbisCommentError2, VorbisDecoder2;
var init_VorbisDecoder = __esm({
  "node_modules/music-metadata/lib/ogg/vorbis/VorbisDecoder.js"() {
    init_Allocation();
    init_ParseError();
    init_vorbis();
    VorbisCommentError2 = class extends makeUnexpectedFileContentError("Vorbis") {
    };
    VorbisDecoder2 = class extends VorbisDecoder {
      constructor(data, offset = 0, options = {}) {
        super(data, offset, {
          createError: (message) => new VorbisCommentError2(message),
          maxComments: options.maxComments ?? defaultMaxMetadataEntries
        });
      }
      parseUserComment() {
        const tag = super.parseUserComment();
        return { ...tag, key: tag.key.toUpperCase() };
      }
      parseCommentList(createCountError, maxComments) {
        return super.parseCommentList(createCountError, maxComments);
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/vorbis/VorbisStream.js
var import_debug11, debug11, VorbisContentError, VorbisStream;
var init_VorbisStream = __esm({
  "node_modules/music-metadata/lib/ogg/vorbis/VorbisStream.js"() {
    import_debug11 = __toESM(require_src(), 1);
    init_Allocation();
    init_ParseError();
    init_Vorbis();
    init_VorbisDecoder();
    debug11 = (0, import_debug11.default)("music-metadata:parser:ogg:vorbis1");
    VorbisContentError = class extends makeUnexpectedFileContentError("Vorbis") {
    };
    VorbisStream = class {
      pageSegments = [];
      bufferedPageLength = 0;
      metadata;
      options;
      lastPageHeader;
      parsePacketsOnPageEnd = false;
      maxBufferedSegments;
      durationOnLastPage = true;
      isMetadataComplete = false;
      constructor(metadata, options) {
        this.metadata = metadata;
        this.options = options;
        this.maxBufferedSegments = getMaxMetadataEntries(options);
      }
      /**
       * Vorbis 1 parser
       * @param header Ogg Page Header
       * @param pageData Page data
       */
      async parsePage(header, pageData, lacingValues) {
        this.lastPageHeader = header;
        if (header.headerType.firstPage) {
          this.parseFirstPage(header, pageData);
        } else {
          const eager = this.parsePacketsOnPageEnd && lacingValues !== void 0;
          if (header.headerType.continued && this.pageSegments.length === 0) {
            throw new VorbisContentError("Cannot continue on previous page");
          }
          if (!header.headerType.continued) {
            await this.flush();
          }
          if (!header.headerType.lastPage || header.headerType.continued || eager) {
            validateAllocation(this.bufferedPageLength + pageData.length, this.options);
            if (header.headerType.continued && this.pageSegments.length >= this.maxBufferedSegments) {
              throw new VorbisContentError("Buffered Ogg page count exceeds entry limit");
            }
            this.pageSegments.push(pageData);
            this.bufferedPageLength += pageData.length;
          }
          if (header.headerType.lastPage || eager && lacingValues.length > 0 && lacingValues[lacingValues.length - 1] < 255) {
            await this.flush();
          }
        }
      }
      mergeUint8Arrays(arrays) {
        if (arrays.length === 1) {
          return arrays[0];
        }
        const totalSize = arrays.reduce((acc, e) => acc + e.length, 0);
        validateAllocation(totalSize, this.options);
        const merged = new Uint8Array(totalSize);
        let offset = 0;
        for (const array of arrays) {
          merged.set(array, offset);
          offset += array.length;
        }
        return merged;
      }
      async flush() {
        if (this.pageSegments.length === 0) {
          return;
        }
        await this.parseFullPage(this.mergeUint8Arrays(this.pageSegments));
        this.pageSegments = [];
        this.bufferedPageLength = 0;
      }
      async parseUserComment(pageData, offset) {
        const decoder = new VorbisDecoder2(pageData, offset);
        const tag = decoder.parseUserComment();
        await this.addTag(tag.key, tag.value);
        return tag.len;
      }
      async addTag(id, value) {
        if (id === "METADATA_BLOCK_PICTURE" && typeof value === "string") {
          if (this.options.skipCovers) {
            debug11("Ignore picture");
            return;
          }
          try {
            value = VorbisPictureToken.fromBase64(value);
          } catch (error) {
            if (typeof error === "object" && error !== null && "name" in error && error.name === "InvalidCharacterError") {
              this.metadata.addWarning("Invalid base64 in METADATA_BLOCK_PICTURE; picture skipped");
              return;
            }
            throw error;
          }
          debug11(`Push picture: id=${id}, format=${value.format}`);
        } else {
          debug11(`Push tag: id=${id}, value=${value}`);
        }
        await this.metadata.addTag("vorbis", id, value);
      }
      /**
       * @param endOfStream True if the end of the source was reached
       * @param lastPageHeader Header of the final page, if it was not the last page parsed
       */
      calculateDuration(endOfStream, lastPageHeader = this.lastPageHeader) {
        if (lastPageHeader && (endOfStream || lastPageHeader.headerType.lastPage) && this.metadata.format.sampleRate && lastPageHeader.absoluteGranulePosition >= 0) {
          this.metadata.setFormat("numberOfSamples", lastPageHeader.absoluteGranulePosition);
          this.metadata.setFormat("duration", lastPageHeader.absoluteGranulePosition / this.metadata.format.sampleRate);
        }
      }
      /**
       * Parse first Ogg/Vorbis page
       * @param _header
       * @param pageData
       */
      parseFirstPage(_header, pageData) {
        this.metadata.setFormat("codec", "Vorbis I");
        this.metadata.setFormat("lossless", false);
        this.metadata.setFormat("hasAudio", true);
        debug11("Parse first page");
        if (pageData.length < CommonHeader.len) {
          throw new VorbisContentError("Truncated Vorbis packet header");
        }
        const commonHeader = CommonHeader.get(pageData, 0);
        if (commonHeader.vorbis !== "vorbis") {
          throw new VorbisContentError("Metadata does not look like Vorbis");
        }
        if (commonHeader.packetType === 1) {
          if (pageData.length < CommonHeader.len + IdentificationHeader.len) {
            throw new VorbisContentError("Truncated Vorbis identification header");
          }
          const idHeader = IdentificationHeader.get(pageData, CommonHeader.len);
          this.metadata.setFormat("sampleRate", idHeader.sampleRate);
          this.metadata.setFormat("bitrate", idHeader.bitrateNominal);
          this.metadata.setFormat("numberOfChannels", idHeader.channelMode);
          debug11("sample-rate=%s[hz], bitrate=%s[b/s], channel-mode=%s", idHeader.sampleRate, idHeader.bitrateNominal, idHeader.channelMode);
        } else {
          throw new VorbisContentError("First Ogg page should be type 1: the identification header");
        }
      }
      async parseFullPage(pageData) {
        if (pageData.length > 0 && (pageData[0] & 1) === 0) {
          return;
        }
        if (pageData.length < CommonHeader.len) {
          throw new VorbisContentError("Truncated Vorbis packet header");
        }
        const commonHeader = CommonHeader.get(pageData, 0);
        debug11("Parse full page: type=%s, byteLength=%s", commonHeader.packetType, pageData.byteLength);
        switch (commonHeader.packetType) {
          case 3:
            return this.parseUserCommentList(pageData, CommonHeader.len);
          case 1:
          // type 1: the identification header
          case 5:
            break;
        }
      }
      /**
       * Ref: https://xiph.org/vorbis/doc/Vorbis_I_spec.html#x1-840005.2
       */
      async parseUserCommentList(pageData, offset) {
        const { comments } = new VorbisDecoder2(pageData, offset).parseCommentList((message) => new VorbisContentError(message), getMaxMetadataEntries(this.options));
        for (const tag of comments) {
          await this.addTag(tag.key, tag.value);
        }
        this.isMetadataComplete = true;
      }
    };
  }
});

// node_modules/music-metadata/lib/flac/FlacToken.js
function computeCrc8(data, start, end) {
  let crc2 = 0;
  for (let i = start; i < end; ++i) {
    crc2 = FLAC_CRC8_TABLE[crc2 ^ data[i]];
  }
  return crc2;
}
function readUtf8CodedNumber(buf, offset) {
  if (offset >= buf.length) {
    throw new FlacContentError("Missing UTF-8 coded number");
  }
  const first = buf[offset];
  if (first < 128) {
    return { value: first, bytesRead: 1 };
  }
  let length = 0;
  let mask = 128;
  while ((first & mask) !== 0) {
    ++length;
    mask >>= 1;
    if (length > 7) {
      throw new FlacContentError("UTF-8 coded number exceeds 7 bytes");
    }
  }
  if (length < 2 || offset + length > buf.length) {
    throw new FlacContentError("Invalid or truncated UTF-8 coded number");
  }
  let value = first & 127 >> length;
  for (let i = 1; i < length; ++i) {
    const continuation = buf[offset + i];
    if ((continuation & 192) !== 128) {
      throw new FlacContentError("Invalid UTF-8 coded number continuation byte");
    }
    value = value * 64 + (continuation & 63);
  }
  return { value, bytesRead: length };
}
function parseFlacFrameHeader(buf, offset) {
  if (!Number.isSafeInteger(offset) || offset < 0 || buf.length - offset < 6) {
    throw new FlacContentError(`Truncated or invalid FLAC frame header at offset ${offset}`);
  }
  if (buf[offset] !== 255) {
    throw new FlacContentError(`Invalid FLAC frame sync byte at offset ${offset}: 0x${buf[offset].toString(16)}`);
  }
  const b1 = buf[offset + 1];
  if ((b1 & 252) !== 248) {
    throw new FlacContentError(`Invalid FLAC frame sync code at offset ${offset}`);
  }
  const reservedBit = (b1 & 2) !== 0;
  if (reservedBit) {
    throw new FlacContentError(`FLAC frame reserved bit set at offset ${offset}`);
  }
  const blockingStrategy = (b1 & 1) !== 0;
  const b2 = buf[offset + 2];
  const blockSizeBits = b2 >> 4 & 15;
  const sampleRateBits = b2 & 15;
  const b3 = buf[offset + 3];
  const channelAssignment = b3 >> 4 & 15;
  const sampleSizeBits = b3 >> 1 & 7;
  const sampleSizeReserved = b3 & 1;
  if (channelAssignment > 10 || sampleSizeBits === 3) {
    throw new FlacContentError(`FLAC frame reserved channel assignment or sample size at offset ${offset}`);
  }
  if (sampleSizeReserved !== 0) {
    throw new FlacContentError(`FLAC frame sample size reserved bit set at offset ${offset}`);
  }
  let blockSize;
  if (blockSizeBits === 0) {
    throw new FlacContentError(`FLAC frame block size bits reserved at offset ${offset}`);
  }
  if (blockSizeBits === 1) {
    blockSize = 192;
  } else if (blockSizeBits >= 2 && blockSizeBits <= 5) {
    blockSize = 576 * 2 ** (blockSizeBits - 2);
  } else {
    blockSize = 2 ** blockSizeBits;
  }
  let sampleRate;
  const sampleRateTable = {
    1: 88200,
    2: 176400,
    3: 192e3,
    4: 8e3,
    5: 16e3,
    6: 22050,
    7: 24e3,
    8: 32e3,
    9: 44100,
    10: 48e3,
    11: 96e3
  };
  if (sampleRateBits >= 1 && sampleRateBits <= 11) {
    sampleRate = sampleRateTable[sampleRateBits];
  } else if (sampleRateBits === 15) {
    throw new FlacContentError(`FLAC frame sample rate bits forbidden at offset ${offset}`);
  }
  let pos = offset + 4;
  const coded = readUtf8CodedNumber(buf, pos);
  const number = coded.value;
  pos += coded.bytesRead;
  if (!blockingStrategy && number > 2147483647) {
    throw new FlacContentError("FLAC frame number exceeds 31 bits");
  }
  const blockSizeBytes = blockSizeBits === 6 ? 1 : blockSizeBits === 7 ? 2 : 0;
  const sampleRateBytes = sampleRateBits === 12 ? 1 : sampleRateBits === 13 || sampleRateBits === 14 ? 2 : 0;
  if (pos + blockSizeBytes + sampleRateBytes >= buf.length) {
    throw new FlacContentError("Truncated FLAC frame extensions or missing CRC-8");
  }
  if (blockSizeBits === 6) {
    blockSize = buf[pos] + 1;
  } else if (blockSizeBits === 7) {
    blockSize = UINT16_BE.get(buf, pos) + 1;
    if (blockSize === 65536) {
      throw new FlacContentError("FLAC frame block size 65536 is forbidden");
    }
  }
  pos += blockSizeBytes;
  if (sampleRateBits === 12) {
    sampleRate = buf[pos] * 1e3;
  } else if (sampleRateBits === 13 || sampleRateBits === 14) {
    sampleRate = UINT16_BE.get(buf, pos) * (sampleRateBits === 14 ? 10 : 1);
  }
  pos += sampleRateBytes;
  const crc8Position = pos;
  const storedCrc8 = buf[pos++];
  return {
    blockingStrategy,
    blockSize,
    sampleRate,
    channelAssignment,
    sampleSizeBits,
    number,
    headerBytes: pos - offset,
    crc8Position,
    storedCrc8
  };
}
function validateFlacFrameCrc8(buf, crc8Position, storedCrc8) {
  if (!Number.isSafeInteger(crc8Position) || crc8Position < 0 || crc8Position >= buf.length) {
    return false;
  }
  const computed = computeCrc8(buf, 0, crc8Position);
  return computed === storedCrc8;
}
var FlacContentError, BlockStreamInfo, FLAC_CRC8_TABLE;
var init_FlacToken = __esm({
  "node_modules/music-metadata/lib/flac/FlacToken.js"() {
    init_lib3();
    init_Util();
    init_ParseError();
    init_flac();
    FlacContentError = class extends makeUnexpectedFileContentError("FLAC") {
    };
    BlockStreamInfo = {
      len: 34,
      get: (buf, off) => {
        return {
          minimumBlockSize: UINT16_BE.get(buf, off),
          maximumBlockSize: UINT16_BE.get(buf, off + 2),
          minimumFrameSize: UINT24_BE.get(buf, off + 4),
          maximumFrameSize: UINT24_BE.get(buf, off + 7),
          sampleRate: UINT24_BE.get(buf, off + 10) >> 4,
          channels: getBitAllignedNumber(buf, off + 12, 4, 3) + 1,
          bitsPerSample: getBitAllignedNumber(buf, off + 12, 7, 5) + 1,
          totalSamples: getBitAllignedNumber(buf, off + 13, 4, 36),
          fileMD5: new Uint8ArrayType(16).get(buf, off + 18)
        };
      }
    };
    FLAC_CRC8_TABLE = (() => {
      const table2 = new Uint8Array(256);
      for (let i = 0; i < 256; ++i) {
        let crc2 = i;
        for (let j = 0; j < 8; ++j) {
          crc2 = (crc2 & 128) !== 0 ? (crc2 << 1 ^ 7) & 255 : crc2 << 1 & 255;
        }
        table2[i] = crc2;
      }
      return table2;
    })();
  }
});

// node_modules/music-metadata/lib/flac/FlacParser.js
var FlacParser_exports = {};
__export(FlacParser_exports, {
  FlacParser: () => FlacParser
});
var import_debug12, debug12, FlacContentError2, FlacParser;
var init_FlacParser = __esm({
  "node_modules/music-metadata/lib/flac/FlacParser.js"() {
    import_debug12 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_FourCC();
    init_AbstractID3v1Parser();
    init_Vorbis();
    init_VorbisDecoder();
    init_VorbisStream();
    init_ParseError();
    init_FlacToken();
    debug12 = (0, import_debug12.default)("music-metadata:parser:FLAC");
    FlacContentError2 = class extends makeUnexpectedFileContentError("FLAC") {
    };
    FlacParser = class extends AbstractID3v1Parser {
      vorbisParser = new VorbisStream(this.metadata, this.options);
      streamInfo;
      metadataBuffer;
      async parseAudioData() {
        if (isRandomAccessTokenizer(this.tokenizer)) {
          this.metadataBuffer = {
            tokenizer: this.tokenizer,
            data: new Uint8Array(Math.min(4096, getMaxMemoryAllocation(this.options))),
            position: this.tokenizer.position,
            length: 0
          };
        }
        const fourCC = await this.readToken(FourCcToken);
        if (fourCC.toString() !== "fLaC") {
          throw new FlacContentError2("Invalid FLAC preamble");
        }
        let blockHeader;
        do {
          blockHeader = await this.readToken(BlockHeader);
          await this.parseDataBlock(blockHeader);
        } while (!blockHeader.lastBlock);
        this.metadataBuffer = void 0;
        const audioOffset = this.tokenizer.position;
        if (this.options.duration && !this.metadata.format.duration && this.streamInfo) {
          try {
            await this.scanFramesForDuration();
          } finally {
            if (isRandomAccessTokenizer(this.tokenizer)) {
              this.tokenizer.setPosition(audioOffset);
            }
          }
        }
        if (this.tokenizer.fileInfo.size && this.metadata.format.duration) {
          const dataSize = this.tokenizer.fileInfo.size - audioOffset;
          this.metadata.setFormat("bitrate", 8 * dataSize / this.metadata.format.duration);
        }
      }
      async readToken(token, position) {
        const cache = this.metadataBuffer;
        if (!cache || position !== void 0 || token.len > cache.data.length) {
          return super.readToken(token, position);
        }
        validateAllocation(token.len, this.options);
        const fileSize = this.tokenizer.fileInfo.size;
        if (fileSize !== void 0 && token.len > fileSize - this.tokenizer.position) {
          throw new EndOfStreamError();
        }
        let offset = this.tokenizer.position - cache.position;
        if (offset < 0 || offset + token.len > cache.length) {
          cache.position = this.tokenizer.position;
          cache.length = await this.tokenizer.peekBuffer(cache.data, {
            length: Math.min(cache.data.length, fileSize === void 0 ? cache.data.length : fileSize - cache.position),
            mayBeLess: true
          });
          if (cache.length < token.len) {
            return super.readToken(token, position);
          }
          offset = 0;
        }
        cache.tokenizer.setPosition(this.tokenizer.position + token.len);
        return token.get(cache.data, offset);
      }
      /**
       * Scan FLAC audio frames to recover the total sample count when STREAMINFO
       * totalSamples is zero. Walks frame headers looking for valid sync codes and
       * CRC-8, tracking the last frame number / coded sample number. Gated behind
       * `duration: true`; traverses the remaining input, including streams of unknown size.
       */
      async scanFramesForDuration() {
        const sampleRate = this.metadata.format.sampleRate;
        const streamInfo = this.streamInfo;
        if (!sampleRate || !streamInfo) {
          return;
        }
        const fixedBlockSize = streamInfo.minimumBlockSize > 0 && streamInfo.minimumBlockSize === streamInfo.maximumBlockSize ? streamInfo.minimumBlockSize : void 0;
        let lastFrameNumber = -1;
        let lastCodedSampleNumber = -1;
        let frameBlockSize;
        let nominalBlockSize = fixedBlockSize;
        let blockingStrategy = false;
        let frameCount = 0;
        const overlap = 15;
        const data = new Uint8Array(Math.min(64 * 1024, getMaxMemoryAllocation(this.options)));
        let retained = 0;
        while (true) {
          const remaining = this.tokenizer.fileInfo.size === void 0 ? data.length - retained : Math.max(0, this.tokenizer.fileInfo.size - this.tokenizer.position);
          const read2 = await this.tokenizer.readBuffer(data.subarray(retained), {
            length: Math.min(data.length - retained, remaining),
            mayBeLess: true
          });
          const atEnd = read2 === 0 || this.tokenizer.position === this.tokenizer.fileInfo.size;
          const scanData = data.subarray(0, retained + read2);
          const scanEnd = atEnd ? scanData.length : Math.max(0, scanData.length - overlap);
          for (let i = scanData.indexOf(255); i >= 0 && i < scanEnd; i = scanData.indexOf(255, i + 1)) {
            try {
              const header = parseFlacFrameHeader(scanData, i);
              if (!validateFlacFrameCrc8(scanData.subarray(i, i + header.headerBytes), header.crc8Position - i, header.storedCrc8)) {
                continue;
              }
              if (frameCount > 0 && (header.blockingStrategy !== blockingStrategy || header.number <= (blockingStrategy ? lastCodedSampleNumber : lastFrameNumber))) {
                continue;
              }
              ++frameCount;
              blockingStrategy = header.blockingStrategy;
              if (header.blockingStrategy) {
                lastCodedSampleNumber = header.number;
              } else {
                lastFrameNumber = header.number;
                nominalBlockSize ??= header.blockSize;
              }
              frameBlockSize = header.blockSize;
            } catch {
            }
          }
          if (atEnd) {
            break;
          }
          retained = scanData.length - scanEnd;
          data.copyWithin(0, scanEnd, scanData.length);
        }
        let totalSamples;
        if (!blockingStrategy && lastFrameNumber >= 0 && nominalBlockSize && frameBlockSize) {
          totalSamples = lastFrameNumber * nominalBlockSize + frameBlockSize;
        } else if (blockingStrategy && lastCodedSampleNumber >= 0 && frameBlockSize) {
          totalSamples = lastCodedSampleNumber + frameBlockSize;
        }
        if (totalSamples && totalSamples > 0) {
          debug12(`FLAC frame scan: ${frameCount} frames, ${totalSamples} samples`);
          this.metadata.setFormat("numberOfSamples", totalSamples);
          this.metadata.setFormat("duration", totalSamples / sampleRate);
        }
      }
      async parseDataBlock(blockHeader) {
        debug12(`blockHeader type=${blockHeader.type}, length=${blockHeader.length}`);
        switch (blockHeader.type) {
          case BlockType.STREAMINFO:
            return this.readBlockStreamInfo(blockHeader.length);
          case BlockType.PADDING:
            break;
          case BlockType.APPLICATION:
            break;
          case BlockType.SEEKTABLE:
            break;
          case BlockType.VORBIS_COMMENT:
            return this.readComment(blockHeader.length);
          case BlockType.CUESHEET:
            break;
          case BlockType.PICTURE:
            await this.parsePicture(blockHeader.length);
            return;
          default:
            this.metadata.addWarning(`Unknown block type: ${blockHeader.type}`);
        }
        return this.tokenizer.ignore(blockHeader.length).then();
      }
      /**
       * Parse STREAMINFO
       */
      async readBlockStreamInfo(dataLen) {
        if (dataLen !== BlockStreamInfo.len) {
          throw new FlacContentError2("Unexpected block-stream-info length");
        }
        const streamInfo = await this.readToken(BlockStreamInfo);
        if (this.metadataBuffer) {
          streamInfo.fileMD5 = new Uint8Array(streamInfo.fileMD5);
        }
        this.streamInfo = streamInfo;
        this.metadata.setFormat("container", "FLAC");
        this.processsStreamInfo(streamInfo);
      }
      /**
       * Parse STREAMINFO
       */
      processsStreamInfo(streamInfo) {
        this.metadata.setFormat("codec", "FLAC");
        this.metadata.setFormat("hasAudio", true);
        this.metadata.setFormat("lossless", true);
        this.metadata.setFormat("numberOfChannels", streamInfo.channels);
        this.metadata.setFormat("bitsPerSample", streamInfo.bitsPerSample);
        this.metadata.setFormat("sampleRate", streamInfo.sampleRate);
        if (streamInfo.totalSamples > 0) {
          this.metadata.setFormat("duration", streamInfo.totalSamples / streamInfo.sampleRate);
        }
      }
      /**
       * Read VORBIS_COMMENT from tokenizer
       * Ref: https://www.xiph.org/vorbis/doc/Vorbis_I_spec.html#x1-640004.2.3
       */
      async readComment(dataLen) {
        const data = await this.readToken(new Uint8ArrayType(dataLen));
        return this.parseComment(data);
      }
      /**
       * Parse VORBIS_COMMENT
       * Ref: https://www.xiph.org/vorbis/doc/Vorbis_I_spec.html#x1-640004.2.3
       */
      async parseComment(data) {
        const decoder = new VorbisDecoder2(data, 0);
        const { vendor, comments } = decoder.parseCommentList((message) => new FlacContentError2(message), getMaxMetadataEntries(this.options));
        if (vendor.length > 0) {
          this.metadata.setFormat("tool", vendor);
        }
        for (const tag of comments) {
          if (tag.key === "ENCODER") {
            this.metadata.setFormat("tool", tag.value);
          }
          await this.addTag(tag.key, tag.value);
        }
      }
      async parsePicture(dataLen) {
        if (this.options.skipCovers) {
          return this.tokenizer.ignore(dataLen);
        }
        return this.addPictureTag(await this.readToken(new VorbisPictureToken(dataLen, { createError: (message) => new FlacContentError2(message) })));
      }
      addPictureTag(picture) {
        return this.addTag("METADATA_BLOCK_PICTURE", picture);
      }
      addTag(id, value) {
        return this.vorbisParser.addTag(id, value);
      }
    };
  }
});

// node_modules/music-metadata/lib/flac/FlacLoader.js
var flacParserLoader;
var init_FlacLoader = __esm({
  "node_modules/music-metadata/lib/flac/FlacLoader.js"() {
    flacParserLoader = {
      parserType: "flac",
      extensions: [".flac"],
      mimeTypes: ["audio/flac"],
      async load() {
        return (await Promise.resolve().then(() => (init_FlacParser(), FlacParser_exports))).FlacParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/ebml/types.js
var DataType3;
var init_types = __esm({
  "node_modules/music-metadata/lib/ebml/types.js"() {
    DataType3 = {
      string: 0,
      uint: 1,
      uid: 2,
      bool: 3,
      binary: 4,
      float: 5,
      int: 6
    };
  }
});

// node_modules/music-metadata/lib/ebml/EbmlIterator.js
function readSize(data) {
  const unknown = data[0] === 255 >> data.length && data.subarray(1).every((byte) => byte === 255);
  return unknown ? -1 : readUIntBE(data, data.length);
}
function readUIntBE(buf, len) {
  return Number(readUIntBeAsBigInt(buf, len));
}
function readUIntBeAsBigInt(buf, len) {
  const normalizedNumber = new Uint8Array(8);
  const cleanNumber = buf.subarray(0, len);
  try {
    normalizedNumber.set(cleanNumber, 8 - len);
    return UINT64_BE.get(normalizedNumber, 0);
  } catch (_error) {
    return BigInt(-1);
  }
}
function getElementPath(element) {
  let path2 = "";
  if (element.parent && element.parent.name !== "dtd") {
    path2 += `${getElementPath(element.parent)}/`;
  }
  return path2 + element.name;
}
var import_debug13, debug13, EbmlContentError, ParseAction, EbmlIterator;
var init_EbmlIterator = __esm({
  "node_modules/music-metadata/lib/ebml/EbmlIterator.js"() {
    import_debug13 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_lib3();
    init_Allocation();
    init_ParseError();
    init_types();
    debug13 = (0, import_debug13.default)("music-metadata:parser:ebml");
    EbmlContentError = class extends makeUnexpectedFileContentError("EBML") {
    };
    ParseAction = {
      ReadNext: 0,
      // Continue reading the next elements
      IgnoreElement: 2,
      // Ignore (do not read) this element
      SkipSiblings: 3,
      // Skip all remaining elements at the same level
      TerminateParsing: 4,
      // Terminate the parsing process
      SkipElement: 5
      // Consider the element has read, assume position is at the next element
    };
    EbmlIterator = class {
      options;
      parserMap = /* @__PURE__ */ new Map();
      ebmlMaxIDLength = 4;
      ebmlMaxSizeLength = 8;
      tokenizer;
      elementHeader;
      pendingElement;
      truncatedPayload = false;
      stopTraversal = false;
      /** Whether a payload or known-size container ended before its boundary. */
      get hasTruncatedPayload() {
        return this.truncatedPayload;
      }
      /**
       * @param {ITokenizer} tokenizer Input
       * @param tokenizer
       */
      constructor(tokenizer, options = {}) {
        this.options = options;
        this.tokenizer = tokenizer;
        const maxMemoryAllocation = getMaxMemoryAllocation(options);
        this.elementHeader = new Uint8Array(Math.min(12, maxMemoryAllocation));
        this.parserMap.set(DataType3.uint, (e) => this.readUint(e));
        this.parserMap.set(DataType3.int, (e) => this.readInt(e));
        this.parserMap.set(DataType3.string, (e) => this.readString(e));
        this.parserMap.set(DataType3.binary, (e) => this.readBuffer(e));
        this.parserMap.set(DataType3.uid, async (e) => this.readBuffer(e));
        this.parserMap.set(DataType3.bool, (e) => this.readFlag(e));
        this.parserMap.set(DataType3.float, (e) => this.readFloat(e));
      }
      async iterate(dtdElement, posDone, listener) {
        const root = { ...dtdElement, id: 0, parent: void 0 };
        const tree = await this.parseContainer(
          root,
          posDone,
          {
            startNext: listener.startNext,
            collect: listener.collect ?? (() => true),
            binaryPrefixLength: listener.binaryPrefixLength,
            elementValue: async (element, value, offset) => {
              await listener.elementValue?.(element, value, offset);
              await listener.onElement?.({ id: element.id, element, value, offset });
            }
          },
          listener.collect?.(root) ?? true,
          // An unbounded synthetic root must not turn normal stream EOF into truncation.
          posDone === Number.MAX_SAFE_INTEGER || posDone === Number.POSITIVE_INFINITY
        );
        return tree;
      }
      async parseContainer(dtdElement, posDone, listener, collect, unknownSize = false) {
        const tree = {};
        while (this.pendingElement || this.tokenizer.position < posDone) {
          let element;
          const elementPosition = this.pendingElement?.position ?? this.tokenizer.position;
          try {
            if (this.pendingElement) {
              element = this.pendingElement.header;
              this.pendingElement = void 0;
            } else {
              element = await this.readElement();
            }
          } catch (error) {
            if (error instanceof EndOfStreamError) {
              this.truncatedPayload ||= !unknownSize && elementPosition < posDone || this.tokenizer.position > elementPosition || await this.tokenizer.peekBuffer(this.elementHeader, { mayBeLess: true }) > 0;
              break;
            }
            throw error;
          }
          const definition = dtdElement.container?.[element.id];
          if (!definition && unknownSize) {
            let ancestor = dtdElement.parent;
            while (ancestor) {
              if (ancestor.container?.[element.id]) {
                this.pendingElement = { header: element, position: elementPosition };
                return tree;
              }
              ancestor = ancestor.parent;
            }
          }
          if (definition) {
            const child = { ...definition, id: element.id, parent: dtdElement, length: element.len };
            const action = await listener.startNext(child);
            switch (action) {
              case ParseAction.ReadNext:
                {
                  debug13(`Read element: name=${getElementPath(child)}{id=0x${element.id.toString(16)}, container=${!!child.container}} at position=${elementPosition}`);
                  if (child.container) {
                    const declaredEnd = element.len >= 0 ? this.tokenizer.position + element.len : posDone;
                    const childEnd = Math.min(posDone, this.tokenizer.fileInfo.size ?? Number.POSITIVE_INFINITY, declaredEnd);
                    this.truncatedPayload ||= element.len >= 0 && declaredEnd > childEnd;
                    const res = await this.parseContainer(child, childEnd, listener, collect || listener.collect(child), element.len < 0);
                    if (collect) {
                      this.collect(tree, child, res);
                    }
                    if (this.stopTraversal) {
                      return tree;
                    }
                    await listener.elementValue(child, res, elementPosition);
                  } else {
                    const parser = child.value === void 0 ? void 0 : this.parserMap.get(child.value);
                    if (typeof parser === "function") {
                      const end = Math.min(posDone, this.tokenizer.fileInfo.size ?? Number.POSITIVE_INFINITY);
                      if (!Number.isSafeInteger(element.len) || element.len < 0 || element.len > end - this.tokenizer.position) {
                        throw new EbmlContentError(`Invalid element length: ${element.len}`);
                      }
                      const prefix = child.value === DataType3.binary ? listener.binaryPrefixLength?.(child) : void 0;
                      if (prefix !== void 0 && (!Number.isSafeInteger(prefix) || prefix < 0)) {
                        throw new EbmlContentError(`Invalid binary prefix length: ${prefix}`);
                      }
                      const length = prefix === void 0 ? element.len : Math.min(element.len, prefix);
                      let value;
                      try {
                        value = await parser({ ...element, len: length });
                      } catch (error) {
                        if (prefix === void 0 || !(error instanceof EndOfStreamError)) {
                          throw error;
                        }
                        this.truncatedPayload = true;
                        this.stopTraversal = true;
                        return tree;
                      }
                      if (length < element.len && !await this.ignore(element.len - length, posDone)) {
                        return tree;
                      }
                      if (collect) {
                        this.collect(tree, child, value);
                      }
                      await listener.elementValue(child, value, elementPosition);
                    } else {
                      if (!await this.ignore(element.len, posDone)) {
                        return tree;
                      }
                    }
                  }
                }
                break;
              case ParseAction.SkipElement:
                debug13(`Go to next element: name=${getElementPath(child)}, element.id=0x${element.id}, container=${!!child.container} at position=${elementPosition}`);
                break;
              case ParseAction.IgnoreElement:
                debug13(`Ignore element: name=${getElementPath(child)}, element.id=0x${element.id}, container=${!!child.container} at position=${elementPosition}`);
                if (!await this.ignore(element.len, posDone)) {
                  return tree;
                }
                break;
              case ParseAction.SkipSiblings:
                debug13(`Ignore remaining container, at: name=${getElementPath(child)}, element.id=0x${element.id}, container=${!!child.container} at position=${elementPosition}`);
                if (!await this.ignore(posDone - this.tokenizer.position, posDone)) {
                  return tree;
                }
                break;
              case ParseAction.TerminateParsing:
                debug13(`Terminate parsing at element: name=${getElementPath(child)}, element.id=0x${element.id}, container=${!!child.container} at position=${elementPosition}`);
                return tree;
            }
          } else {
            switch (element.id) {
              case 236:
                if (!await this.ignore(element.len, posDone)) {
                  return tree;
                }
                break;
              default:
                debug13(`parseEbml: parent=${getElementPath(dtdElement)}, unknown child: id=${element.id.toString(16)} at position=${elementPosition}`);
                if (!await this.ignore(element.len, posDone)) {
                  return tree;
                }
            }
          }
        }
        return tree;
      }
      collect(tree, element, value) {
        if (element.multiple) {
          const values = tree[element.name] ??= [];
          if (Array.isArray(values)) {
            if (values.length >= getMaxMetadataEntries(this.options)) {
              throw new EbmlContentError("Collected EBML element count exceeds entry limit");
            }
            values.push(value);
          }
        } else {
          tree[element.name] = value;
        }
      }
      async ignore(length, posDone) {
        const end = Math.min(posDone, this.tokenizer.fileInfo.size ?? Number.POSITIVE_INFINITY);
        const boundedLength = length < 0 ? end - this.tokenizer.position : Math.min(length, end - this.tokenizer.position);
        if (!Number.isSafeInteger(boundedLength) || boundedLength < 0) {
          throw new EbmlContentError(`Invalid element length: ${length}`);
        }
        this.truncatedPayload ||= length >= 0 && boundedLength < length;
        try {
          const complete = await this.tokenizer.ignore(boundedLength) === boundedLength;
          this.truncatedPayload ||= !complete;
          return complete;
        } catch (error) {
          if (error instanceof EndOfStreamError) {
            this.truncatedPayload = true;
            return false;
          }
          throw error;
        }
      }
      async readVintData(maxLength) {
        const msb = await this.tokenizer.peekNumber(UINT8);
        let mask = 128;
        let oc = 1;
        while ((msb & mask) === 0) {
          if (oc > maxLength) {
            throw new EbmlContentError("VINT value exceeding maximum size");
          }
          ++oc;
          mask >>= 1;
        }
        const id = new Uint8Array(oc);
        await this.tokenizer.readBuffer(id);
        return id;
      }
      async readElement() {
        if (isRandomAccessTokenizer(this.tokenizer) && this.elementHeader.length === 12) {
          const available = await this.tokenizer.peekBuffer(this.elementHeader, { mayBeLess: true });
          const width = (offset, maximum) => {
            if (offset >= available) {
              throw new EndOfStreamError();
            }
            for (let length = 1; length <= maximum; ++length) {
              if ((this.elementHeader[offset] & 128 >> length - 1) !== 0) {
                if (offset + length > available) {
                  throw new EndOfStreamError();
                }
                return length;
              }
            }
            throw new EbmlContentError("VINT value exceeding maximum size");
          };
          const idLength = width(0, this.ebmlMaxIDLength);
          const sizeLength = width(idLength, this.ebmlMaxSizeLength);
          const id2 = readUIntBE(this.elementHeader.subarray(0, idLength), idLength);
          const lenField2 = this.elementHeader.subarray(idLength, idLength + sizeLength);
          lenField2[0] ^= 128 >> sizeLength - 1;
          this.tokenizer.setPosition(this.tokenizer.position + idLength + sizeLength);
          return { id: id2, len: readSize(lenField2) };
        }
        const id = await this.readVintData(this.ebmlMaxIDLength);
        const lenField = await this.readVintData(this.ebmlMaxSizeLength);
        lenField[0] ^= 128 >> lenField.length - 1;
        return {
          id: readUIntBE(id, id.length),
          len: readSize(lenField)
        };
      }
      async readFloat(e) {
        switch (e.len) {
          case 0:
            return 0;
          case 4:
            return this.tokenizer.readNumber(Float32_BE);
          case 8:
            return this.tokenizer.readNumber(Float64_BE);
          case 10:
            return this.tokenizer.readNumber(Float64_BE);
          default:
            throw new EbmlContentError(`Invalid IEEE-754 float length: ${e.len}`);
        }
      }
      async readFlag(e) {
        return await this.readUint(e) === 1;
      }
      async readUint(e) {
        const buf = await this.readBuffer(e);
        return readUIntBE(buf, e.len);
      }
      async readInt(e) {
        const buffer = await this.readBuffer(e);
        const value = readUIntBeAsBigInt(buffer, e.len);
        return Number(buffer[0] & 128 ? value - (1n << BigInt(8 * e.len)) : value);
      }
      async readString(e) {
        const buf = await this.readBuffer(e);
        const rawString = new StringType(e.len, "utf-8").get(buf, 0);
        return rawString.replace(/\x00.*$/g, "");
      }
      async readBuffer(e) {
        return readBuffer(this.tokenizer, e.len, this.options, void 0, (message) => new EbmlContentError(message));
      }
    };
  }
});

// node_modules/music-metadata/lib/matroska/MatroskaDtd.js
var matroskaDtd;
var init_MatroskaDtd = __esm({
  "node_modules/music-metadata/lib/matroska/MatroskaDtd.js"() {
    init_types();
    matroskaDtd = {
      name: "dtd",
      container: {
        440786851: {
          // 5.1
          name: "ebml",
          container: {
            17030: { name: "ebmlVersion", value: DataType3.uint },
            // 5.1.1
            17143: { name: "ebmlReadVersion", value: DataType3.uint },
            // 5.1.2
            17138: { name: "ebmlMaxIDWidth", value: DataType3.uint },
            // 5.1.3
            17139: { name: "ebmlMaxSizeWidth", value: DataType3.uint },
            // 5.1.4
            17026: { name: "docType", value: DataType3.string },
            // 5.1.5
            17031: { name: "docTypeVersion", value: DataType3.uint },
            // 5.1.6
            17029: { name: "docTypeReadVersion", value: DataType3.uint }
            // 5.1.7
          }
        },
        // Matroska segments
        408125543: {
          name: "segment",
          container: {
            // Meta Seek Information (also known as MetaSeek)
            290298740: {
              name: "seekHead",
              multiple: true,
              container: {
                19899: {
                  name: "seek",
                  multiple: true,
                  container: {
                    21419: { name: "id", value: DataType3.binary },
                    21420: { name: "position", value: DataType3.uint }
                  }
                }
              }
            },
            // Segment Information
            357149030: {
              name: "info",
              container: {
                29604: { name: "uid", value: DataType3.uid },
                29572: { name: "filename", value: DataType3.string },
                3979555: { name: "prevUID", value: DataType3.uid },
                3965867: { name: "prevFilename", value: DataType3.string },
                4110627: { name: "nextUID", value: DataType3.uid },
                4096955: { name: "nextFilename", value: DataType3.string },
                2807729: { name: "timecodeScale", value: DataType3.uint },
                17545: { name: "duration", value: DataType3.float },
                17505: { name: "dateUTC", value: DataType3.int },
                31657: { name: "title", value: DataType3.string },
                19840: { name: "muxingApp", value: DataType3.string },
                22337: { name: "writingApp", value: DataType3.string }
              }
            },
            // Cluster
            524531317: {
              name: "cluster",
              multiple: true,
              container: {
                231: { name: "timecode", value: DataType3.uint },
                22612: {
                  name: "silentTracks",
                  container: {
                    22743: { name: "trackNumber", value: DataType3.uint, multiple: true }
                  }
                },
                167: { name: "position", value: DataType3.uint },
                171: { name: "prevSize", value: DataType3.uint },
                160: {
                  name: "blockGroup",
                  multiple: true,
                  container: {
                    161: { name: "block", value: DataType3.binary },
                    162: { name: "blockVirtual", value: DataType3.binary },
                    155: { name: "blockDuration", value: DataType3.uint },
                    30114: { name: "discardPadding", value: DataType3.int }
                  }
                },
                163: { name: "simpleBlock", value: DataType3.binary, multiple: true }
              }
            },
            // Track
            374648427: {
              name: "tracks",
              container: {
                174: {
                  name: "entries",
                  multiple: true,
                  container: {
                    215: { name: "trackNumber", value: DataType3.uint },
                    29637: { name: "uid", value: DataType3.uid },
                    131: { name: "trackType", value: DataType3.uint },
                    185: { name: "flagEnabled", value: DataType3.bool },
                    136: { name: "flagDefault", value: DataType3.bool },
                    21930: { name: "flagForced", value: DataType3.bool },
                    // extended
                    156: { name: "flagLacing", value: DataType3.bool },
                    28135: { name: "minCache", value: DataType3.uint },
                    28152: { name: "maxCache", value: DataType3.uint },
                    2352003: { name: "defaultDuration", value: DataType3.uint },
                    2306383: { name: "trackTimecodeScale", value: DataType3.float },
                    22186: { name: "codecDelay", value: DataType3.uint },
                    21358: { name: "name", value: DataType3.string },
                    2274716: { name: "language", value: DataType3.string },
                    2274717: { name: "languageIETF", value: DataType3.string },
                    134: { name: "codecID", value: DataType3.string },
                    25506: { name: "codecPrivate", value: DataType3.binary },
                    2459272: { name: "codecName", value: DataType3.string },
                    3839639: { name: "codecSettings", value: DataType3.string },
                    3883072: { name: "codecInfoUrl", value: DataType3.string, multiple: true },
                    2536e3: { name: "codecDownloadUrl", value: DataType3.string, multiple: true },
                    170: { name: "codecDecodeAll", value: DataType3.bool },
                    28587: { name: "trackOverlay", value: DataType3.uint, multiple: true },
                    // Video
                    224: {
                      name: "video",
                      container: {
                        154: { name: "flagInterlaced", value: DataType3.uint },
                        21432: { name: "stereoMode", value: DataType3.uint },
                        176: { name: "pixelWidth", value: DataType3.uint },
                        186: { name: "pixelHeight", value: DataType3.uint },
                        21680: { name: "displayWidth", value: DataType3.uint },
                        21690: { name: "displayHeight", value: DataType3.uint },
                        21682: { name: "displayUnit", value: DataType3.uint },
                        21683: { name: "aspectRatioType", value: DataType3.uint },
                        3061028: { name: "colourSpace", value: DataType3.binary },
                        3126563: { name: "gammaValue", value: DataType3.float }
                      }
                    },
                    // Audio
                    225: {
                      name: "audio",
                      container: {
                        181: { name: "samplingFrequency", value: DataType3.float },
                        30901: { name: "outputSamplingFrequency", value: DataType3.float },
                        159: { name: "channels", value: DataType3.uint },
                        // https://www.matroska.org/technical/specs/index.html
                        32123: { name: "channelPositions", value: DataType3.binary },
                        25188: { name: "bitDepth", value: DataType3.uint }
                      }
                    },
                    // Content Encoding
                    28032: {
                      name: "contentEncodings",
                      container: {
                        25152: {
                          name: "contentEncoding",
                          multiple: true,
                          container: {
                            20529: { name: "order", value: DataType3.uint },
                            20530: { name: "scope", value: DataType3.uint },
                            20531: { name: "type", value: DataType3.uint },
                            20532: {
                              name: "contentCompression",
                              container: {
                                16980: { name: "contentCompAlgo", value: DataType3.uint },
                                16981: { name: "contentCompSettings", value: DataType3.binary }
                              }
                            },
                            20533: {
                              name: "contentEncryption",
                              container: {
                                18401: { name: "contentEncAlgo", value: DataType3.uint },
                                18402: { name: "contentEncKeyID", value: DataType3.binary },
                                18403: { name: "contentSignature", value: DataType3.binary },
                                18404: { name: "contentSigKeyID", value: DataType3.binary },
                                18405: { name: "contentSigAlgo", value: DataType3.uint },
                                18406: { name: "contentSigHashAlgo", value: DataType3.uint }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            // Cueing Data
            475249515: {
              name: "cues",
              container: {
                187: {
                  name: "cuePoint",
                  multiple: true,
                  container: {
                    179: { name: "cueTime", value: DataType3.uint },
                    183: {
                      name: "positions",
                      multiple: true,
                      container: {
                        247: { name: "track", value: DataType3.uint },
                        241: { name: "clusterPosition", value: DataType3.uint },
                        21368: { name: "blockNumber", value: DataType3.uint },
                        234: { name: "codecState", value: DataType3.uint },
                        219: {
                          name: "reference",
                          multiple: true,
                          container: {
                            150: { name: "time", value: DataType3.uint },
                            151: { name: "cluster", value: DataType3.uint },
                            21343: { name: "number", value: DataType3.uint },
                            235: { name: "codecState", value: DataType3.uint }
                          }
                        },
                        240: { name: "relativePosition", value: DataType3.uint }
                        // extended
                      }
                    }
                  }
                }
              }
            },
            // Attachment
            423732329: {
              name: "attachments",
              container: {
                24999: {
                  name: "attachedFiles",
                  multiple: true,
                  container: {
                    18046: { name: "description", value: DataType3.string },
                    18030: { name: "name", value: DataType3.string },
                    18016: { name: "mimeType", value: DataType3.string },
                    18012: { name: "data", value: DataType3.binary },
                    18094: { name: "uid", value: DataType3.uid }
                  }
                }
              }
            },
            // Chapters
            272869232: {
              name: "chapters",
              container: {
                17849: {
                  name: "editionEntry",
                  multiple: true,
                  container: {
                    182: {
                      name: "chapterAtom",
                      multiple: true,
                      container: {
                        29636: { name: "uid", value: DataType3.uid },
                        145: { name: "timeStart", value: DataType3.uint },
                        146: { name: "timeEnd", value: DataType3.uint },
                        152: { name: "hidden", value: DataType3.bool },
                        17816: { name: "enabled", value: DataType3.bool },
                        143: {
                          name: "track",
                          container: {
                            137: { name: "trackUID", value: DataType3.uid, multiple: true }
                          }
                        },
                        128: {
                          name: "display",
                          multiple: true,
                          container: {
                            133: { name: "string", value: DataType3.string },
                            17276: { name: "language", value: DataType3.string, multiple: true },
                            17278: { name: "country", value: DataType3.string, multiple: true }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            // Tagging
            307544935: {
              name: "tags",
              multiple: true,
              container: {
                29555: {
                  name: "tag",
                  multiple: true,
                  container: {
                    25536: {
                      name: "target",
                      container: {
                        25541: { name: "tagTrackUID", value: DataType3.uid, multiple: true },
                        25540: { name: "tagChapterUID", value: DataType3.uid, multiple: true },
                        25542: { name: "tagAttachmentUID", value: DataType3.uid, multiple: true },
                        25546: { name: "targetType", value: DataType3.string },
                        // extended
                        26826: { name: "targetTypeValue", value: DataType3.uint },
                        // extended
                        25545: { name: "tagEditionUID", value: DataType3.uid, multiple: true }
                        // extended
                      }
                    },
                    26568: {
                      name: "simpleTags",
                      multiple: true,
                      container: {
                        17827: { name: "name", value: DataType3.string },
                        17543: { name: "string", value: DataType3.string },
                        17541: { name: "binary", value: DataType3.binary },
                        17530: { name: "language", value: DataType3.string },
                        // extended
                        17531: { name: "languageIETF", value: DataType3.string },
                        // extended
                        17540: { name: "default", value: DataType3.bool }
                        // extended
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/matroska/types.js
var TargetType;
var init_types2 = __esm({
  "node_modules/music-metadata/lib/matroska/types.js"() {
    init_type();
    TargetType = {
      10: "shot",
      20: "scene",
      30: "track",
      40: "part",
      50: "album",
      60: "edition",
      70: "collection"
    };
  }
});

// node_modules/music-metadata/lib/matroska/MatroskaParser.js
var MatroskaParser_exports = {};
__export(MatroskaParser_exports, {
  MatroskaParser: () => MatroskaParser
});
function statisticsDuration(value) {
  const match = value?.match(/^(\d+):([0-5]\d):([0-5]\d(?:\.\d+)?)$/);
  if (match) {
    const seconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
    if (Number.isFinite(seconds) && seconds > 0) {
      return seconds;
    }
  }
  return void 0;
}
function isCompleteTrack(entry) {
  return typeof entry.trackNumber === "number" && Number.isSafeInteger(entry.trackNumber) && entry.trackNumber > 0 && typeof entry.codecID === "string" && entry.codecID.length > 0 && Object.values(TrackType).some((type) => type === entry.trackType);
}
function isCompleteFile(file) {
  return typeof file.name === "string" && typeof file.mimeType === "string" && file.data instanceof Uint8Array && file.uid instanceof Uint8Array;
}
function videoInfo(video) {
  const { flagInterlaced, ...properties } = video;
  const result = properties;
  if (flagInterlaced === 1 || flagInterlaced === 2) {
    result.flagInterlaced = flagInterlaced === 1;
  }
  return result;
}
var import_debug14, debug14, targetTypes, MatroskaParser;
var init_MatroskaParser = __esm({
  "node_modules/music-metadata/lib/matroska/MatroskaParser.js"() {
    import_debug14 = __toESM(require_src(), 1);
    init_Allocation();
    init_BasicParser();
    init_EbmlIterator();
    init_MatroskaDtd();
    init_types2();
    debug14 = (0, import_debug14.default)("music-metadata:parser:matroska");
    targetTypes = TargetType;
    MatroskaParser = class extends BasicParser {
      tracksByUid = /* @__PURE__ */ new Map();
      trackStatistics = /* @__PURE__ */ new Map();
      seekHead;
      seekHeadOffset = 0;
      selectedAudioTrackUid;
      albumCandidates = [];
      /**
       * Use index to skip multiple segment/cluster elements at once.
       * Significant performance impact
       */
      flagUseIndexToSkipClusters = this.options.mkvUseIndex ?? false;
      /**
       * When `duration: true` and no duration from Segment Info / track statistics,
       * scan Cluster block timing to recover presentation duration.
       */
      flagScanClusterTiming = false;
      skippedClusterTiming = false;
      timecodeScaleNs = 1e6;
      clusterTimecode;
      clusterTracks = /* @__PURE__ */ new Map();
      selectedAudioTrackNumber;
      tracksRead = false;
      pendingClusterBlocks = [];
      pendingTrackBlocks = [];
      async parse() {
        const containerSize = this.tokenizer.fileInfo.size ?? Number.MAX_SAFE_INTEGER;
        const attachmentMimeTypes = /* @__PURE__ */ new WeakMap();
        const matroskaIterator = new EbmlIterator(this.tokenizer, this.options);
        debug14("Initializing DTD end MatroskaIterator");
        await matroskaIterator.iterate(matroskaDtd, containerSize, {
          // Process tags and attachments one at a time. Never assemble a Segment/root tree.
          collect: (element) => [290298740, 357149030, 374648427, 29555, 24999].includes(element.id) || this.flagScanClusterTiming && element.id === 160,
          // Track VINT (up to 8 bytes), signed timestamp, flags and optional lace count.
          // Never allocate encoded frames or accumulate whole Clusters to recover timing.
          binaryPrefixLength: (element) => element.id === 161 || element.id === 163 ? 12 : void 0,
          startNext: async (element) => {
            switch (element.id) {
              case 408125543:
                this.seekHeadOffset = this.tokenizer.position;
                return ParseAction.ReadNext;
              case 423732329:
                return this.options.skipCovers ? ParseAction.IgnoreElement : ParseAction.ReadNext;
              case 18012: {
                const mimeType = element.parent && attachmentMimeTypes.get(element.parent);
                return mimeType !== void 0 && !mimeType.startsWith("image/") ? ParseAction.IgnoreElement : ParseAction.ReadNext;
              }
              case 290298740:
                return this.flagUseIndexToSkipClusters ? ParseAction.ReadNext : ParseAction.IgnoreElement;
              case 25506:
              // CodecPrivate is not exposed as metadata.
              case 28032:
              // ContentEncodings
              case 272869232:
              // Chapters are not currently exposed by this parser.
              case 475249515:
                debug14(`Skip element: name=${element.name}, id=0x${element.id.toString(16)}`);
                return ParseAction.IgnoreElement;
              case 524531317:
                this.clusterTimecode = void 0;
                this.pendingClusterBlocks = [];
                this.flagScanClusterTiming = !!this.options.duration && this.metadata.format.duration === void 0 && statisticsDuration(this.selectedAudioTrackUid ? this.trackStatistics.get(this.selectedAudioTrackUid)?.get("DURATION") : void 0) === void 0;
                this.skippedClusterTiming ||= !this.flagScanClusterTiming;
                if (this.flagScanClusterTiming || element.length === -1) {
                  return ParseAction.ReadNext;
                }
                if (this.flagUseIndexToSkipClusters && this.seekHead) {
                  const index = (this.seekHead.seek ?? []).find((index2) => index2.position !== void 0 && index2.position + this.seekHeadOffset > this.tokenizer.position);
                  if (index?.position !== void 0) {
                    const ignoreSize = index.position + this.seekHeadOffset - this.tokenizer.position;
                    debug14(`Use index to go to next position, ignoring ${ignoreSize} bytes`);
                    await this.tokenizer.ignore(ignoreSize);
                    return ParseAction.SkipElement;
                  }
                }
                return ParseAction.IgnoreElement;
              case 160:
                return this.flagScanClusterTiming ? ParseAction.ReadNext : ParseAction.IgnoreElement;
              case 161:
              // Block
              case 163:
                if (element.length !== void 0 && element.length > (this.tokenizer.fileInfo.size ?? Number.POSITIVE_INFINITY) - this.tokenizer.position) {
                  return ParseAction.IgnoreElement;
                }
                return this.flagScanClusterTiming ? ParseAction.ReadNext : ParseAction.IgnoreElement;
              case 162:
                return ParseAction.IgnoreElement;
              default:
                return ParseAction.ReadNext;
            }
          },
          onElement: async (event) => {
            if (debug14.enabled) {
              const value = event.value instanceof Uint8Array ? `${event.value.byteLength} bytes` : event.value;
              debug14(`Received: name=${event.element.name}, value=${value}`);
            }
            switch (event.id) {
              case 17026:
                this.metadata.setFormat("container", `EBML/${event.value}`);
                break;
              case 290298740:
                this.seekHead = event.value;
                break;
              case 357149030:
                {
                  const info = event.value;
                  if (info.title !== void 0) {
                    await this.addTag("segment:title", info.title);
                  }
                  const timecodeScale = info.timecodeScale ? info.timecodeScale : 1e6;
                  this.timecodeScaleNs = timecodeScale;
                  if (typeof info.duration === "number") {
                    const duration = info.duration * timecodeScale / 1e9;
                    if (Number.isFinite(duration) && duration > 0) {
                      this.metadata.setFormat("duration", duration);
                      this.metadata.setFormat("containerDuration", duration);
                    }
                  }
                }
                break;
              case 374648427:
                {
                  const audioTracks = event.value;
                  if (audioTracks?.entries) {
                    const entries = audioTracks.entries.filter((entry) => {
                      if (isCompleteTrack(entry)) {
                        return true;
                      }
                      this.metadata.addWarning("Ignoring Matroska track without valid TrackNumber, TrackType or CodecID");
                      return false;
                    }).filter(isCompleteTrack);
                    entries.forEach((entry) => {
                      const stream = {
                        id: entry.trackNumber,
                        codecId: entry.codecID,
                        codecName: entry.codecName ?? entry.codecID.replace(/^[AV]_/, ""),
                        codecSettings: entry.codecSettings,
                        flagDefault: entry.flagDefault ?? true,
                        flagLacing: entry.flagLacing ?? true,
                        flagEnabled: entry.flagEnabled ?? true,
                        flagForced: entry.flagForced ?? false,
                        language: entry.languageIETF ?? entry.language ?? "eng",
                        name: entry.name,
                        type: entry.trackType,
                        audio: entry.trackType === TrackType.audio ? {
                          ...entry.audio,
                          samplingFrequency: entry.audio?.samplingFrequency ?? 8e3,
                          channels: entry.audio?.channels ?? 1
                        } : void 0,
                        video: entry.trackType === TrackType.video && entry.video ? videoInfo(entry.video) : void 0
                      };
                      if (stream.video && entry.defaultDuration && entry.defaultDuration > 0) {
                        stream.video = { ...stream.video, frameRate: 1e9 / entry.defaultDuration };
                      }
                      this.clusterTracks.set(entry.trackNumber, {
                        stream,
                        defaultDurationNs: entry.defaultDuration && entry.defaultDuration > 0 ? entry.defaultDuration : void 0,
                        timestampScale: entry.trackTimecodeScale && entry.trackTimecodeScale > 0 ? entry.trackTimecodeScale : 1,
                        codecDelayNs: entry.codecDelay ?? 0,
                        maxEnds: /* @__PURE__ */ new Map(),
                        maxEstimatedEnds: /* @__PURE__ */ new Map()
                      });
                      if (entry.uid) {
                        const key = this.uidKey(entry.uid);
                        this.tracksByUid.set(key, stream);
                      }
                      this.metadata.addStreamInfo(stream);
                    });
                    this.tracksRead = true;
                    for (const { block, clusterTimestamp } of this.pendingTrackBlocks) {
                      this.processBlockTiming(block, clusterTimestamp);
                    }
                    this.pendingTrackBlocks = [];
                    const audioTrack = entries.filter((entry) => entry.trackType === TrackType.audio && entry.flagEnabled !== false).reduce((acc, cur) => {
                      if (!acc) {
                        return cur;
                      }
                      const currentDefault = cur.flagDefault ?? true;
                      const previousDefault = acc.flagDefault ?? true;
                      if (currentDefault !== previousDefault) {
                        return currentDefault ? cur : acc;
                      }
                      if (cur.trackNumber < acc.trackNumber) {
                        return cur;
                      }
                      return acc;
                    }, null);
                    if (audioTrack) {
                      this.selectedAudioTrackNumber = audioTrack.trackNumber;
                      if (audioTrack.uid) {
                        this.selectedAudioTrackUid = this.uidKey(audioTrack.uid);
                      }
                      this.metadata.setFormat("codec", audioTrack.codecID.replace(/^A_/, ""));
                      this.metadata.setFormat("hasAudio", true);
                      this.metadata.setFormat("sampleRate", audioTrack.audio?.outputSamplingFrequency ?? audioTrack.audio?.samplingFrequency ?? 8e3);
                      this.metadata.setFormat("numberOfChannels", audioTrack.audio?.channels ?? 1);
                      if (audioTrack.audio?.bitDepth !== void 0) {
                        this.metadata.setFormat("bitsPerSample", audioTrack.audio.bitDepth);
                      }
                    }
                  }
                }
                break;
              case 29555: {
                const tag = event.value;
                const target = tag.target;
                for (const uid of target?.tagTrackUID ?? []) {
                  const key = this.uidKey(uid);
                  if (key !== "0") {
                    const statistics = this.trackStatistics.get(key) ?? /* @__PURE__ */ new Map();
                    for (const simpleTag of tag.simpleTags ?? []) {
                      if (simpleTag.name && typeof simpleTag.string === "string") {
                        statistics.set(simpleTag.name.toUpperCase(), simpleTag.string);
                      }
                    }
                    this.trackStatistics.set(key, statistics);
                  }
                }
                const targetType = target?.targetTypeValue !== void 0 ? targetTypes[target.targetTypeValue] ?? "track" : target?.targetType ?? "track";
                const isTrackTarget = targetType.toLowerCase() === "track";
                const targetUidKeys = (target?.tagTrackUID ?? []).map((uid) => this.uidKey(uid)).filter((uid) => uid !== "0");
                const selectedAudioUid = this.selectedAudioTrackUid;
                const targetsSelectedAudio = selectedAudioUid !== void 0 && targetUidKeys.includes(selectedAudioUid);
                const isUntargeted = (target?.tagTrackUID ?? []).length === 0;
                for (const simpleTag of tag.simpleTags ?? []) {
                  const value = simpleTag.string ?? simpleTag.binary;
                  if (simpleTag.name && value !== void 0) {
                    const nameUpper = simpleTag.name.toUpperCase();
                    if (isTrackTarget && nameUpper === "ALBUM") {
                      this.addNativeTag("track:ALBUM", value);
                      this.albumCandidates.push({
                        value,
                        targetUIDs: targetUidKeys,
                        untargeted: isUntargeted
                      });
                    } else if (isTrackTarget && (nameUpper === "DATE" || nameUpper === "DISC" || nameUpper === "COMPOSER" || nameUpper === "ALBUM_ARTIST")) {
                      if (selectedAudioUid !== void 0 && !targetsSelectedAudio && !isUntargeted) {
                        this.addNativeTag(`track:${simpleTag.name}`, value);
                      } else {
                        await this.addTag(`${targetType}:${simpleTag.name}`, value);
                      }
                    } else {
                      await this.addTag(`${targetType}:${simpleTag.name}`, value);
                    }
                  }
                }
                break;
              }
              case 18016:
                if (event.element.parent) {
                  attachmentMimeTypes.set(event.element.parent, event.value);
                }
                break;
              case 24999: {
                const file = event.value;
                if (file.mimeType?.startsWith("image/")) {
                  if (isCompleteFile(file)) {
                    await this.addTag("picture", {
                      data: file.data,
                      format: file.mimeType,
                      description: file.description,
                      name: file.name
                    });
                  } else {
                    this.metadata.addWarning("Ignoring incomplete Matroska image attachment");
                  }
                }
                break;
              }
              // Cluster block-timing duration scan (only when flagScanClusterTiming)
              case 231:
                if (this.flagScanClusterTiming) {
                  this.clusterTimecode = event.value;
                  for (const block of this.pendingClusterBlocks) {
                    this.processBlockTiming(block, event.value);
                  }
                  this.pendingClusterBlocks = [];
                }
                break;
              case 524531317:
                this.skippedClusterTiming ||= this.pendingClusterBlocks.length > 0;
                this.pendingClusterBlocks = [];
                break;
              case 163:
                if (this.flagScanClusterTiming) {
                  this.processBlockPayload(event.value);
                }
                break;
              case 160:
                if (this.flagScanClusterTiming && event.value.block) {
                  this.processBlockPayload(event.value.block, event.value.blockDuration, event.value.discardPadding);
                }
                break;
            }
          }
        });
        this.skippedClusterTiming ||= matroskaIterator.hasTruncatedPayload;
        this.applyTrackStatistics();
        this.applyClusterTiming();
        await this.resolveTrackAlbum();
      }
      /**
       * Parse a SimpleBlock / Block binary payload and update the max presentation
       * end time for the referenced track. Block payload layout:
       *   TrackNumber (vint), Timestamp (int16 BE), Flags (1 byte), [lace data], Frame data
       */
      processBlockPayload(data, blockDuration, discardPadding = 0) {
        if (data.length < 4) {
          return;
        }
        const first = data[0];
        let trackNumberLength = 1;
        let mask = 128;
        while ((first & mask) === 0) {
          ++trackNumberLength;
          mask >>= 1;
          if (trackNumberLength > 8) {
            return;
          }
        }
        if (trackNumberLength + 3 > data.length) {
          return;
        }
        let trackNumber = first & 127 >> trackNumberLength - 1;
        for (let i = 1; i < trackNumberLength; ++i) {
          trackNumber = trackNumber * 256 + data[i];
        }
        if (!Number.isSafeInteger(trackNumber) || trackNumber <= 0) {
          return;
        }
        const pos = trackNumberLength;
        const timestamp = data[pos] << 8 | data[pos + 1];
        const signedTimestamp = timestamp & 32768 ? timestamp - 65536 : timestamp;
        const lacing = data[pos + 2] >> 1 & 3;
        if (lacing && data.length < pos + 4) {
          return;
        }
        const frameCount = lacing ? data[pos + 3] + 1 : 1;
        const block = {
          trackNumber,
          timestamp: signedTimestamp,
          frameCount,
          duration: blockDuration,
          padding: Math.max(0, discardPadding)
        };
        if (this.clusterTimecode === void 0) {
          this.checkTimingEntryLimit(this.pendingClusterBlocks.length);
          this.pendingClusterBlocks.push(block);
        } else {
          this.processBlockTiming(block, this.clusterTimecode);
        }
      }
      processBlockTiming(block, clusterTimestamp) {
        const track = this.clusterTracks.get(block.trackNumber);
        if (!track) {
          if (!this.tracksRead) {
            this.checkTimingEntryLimit(this.pendingTrackBlocks.length);
            this.pendingTrackBlocks.push({ block, clusterTimestamp });
          }
          return;
        }
        const presentation = clusterTimestamp + block.timestamp * track.timestampScale;
        if (!Number.isFinite(presentation)) {
          return;
        }
        const lastTs = track.lastTimestamp;
        if (lastTs !== void 0) {
          const delta = presentation - lastTs;
          if (delta > 0) {
            const curMin = track.minDelta;
            if (curMin === void 0 || delta < curMin) {
              track.minDelta = delta;
            }
          }
        }
        track.lastTimestamp = presentation;
        if (block.duration !== void 0) {
          this.recordTimingEnd(track.maxEnds, presentation + block.duration * track.timestampScale, -block.padding);
        } else if (track.defaultDurationNs !== void 0) {
          this.recordTimingEnd(track.maxEnds, presentation, track.defaultDurationNs * block.frameCount - block.padding);
        } else {
          this.recordTimingEnd(track.maxEstimatedEnds, presentation, -block.padding);
        }
      }
      checkTimingEntryLimit(count) {
        if (count >= getMaxMetadataEntries(this.options)) {
          throw new EbmlContentError("Matroska timing entry count exceeds entry limit");
        }
      }
      recordTimingEnd(ends, timestamp, adjustmentNs) {
        if (!Number.isFinite(timestamp) || !Number.isFinite(adjustmentNs)) {
          return;
        }
        const previous = ends.get(adjustmentNs);
        if (previous === void 0) {
          this.checkTimingEntryLimit(ends.size);
        }
        ends.set(adjustmentNs, Math.max(previous ?? Number.NEGATIVE_INFINITY, timestamp));
      }
      applyClusterTiming() {
        for (const track of this.clusterTracks.values()) {
          if (this.skippedClusterTiming) {
            break;
          }
          let endNs = 0;
          for (const [adjustmentNs, timestamp] of track.maxEnds) {
            endNs = Math.max(endNs, timestamp * this.timecodeScaleNs + adjustmentNs - track.codecDelayNs);
          }
          if (track.minDelta !== void 0) {
            for (const [adjustmentNs, timestamp] of track.maxEstimatedEnds) {
              endNs = Math.max(endNs, (timestamp + track.minDelta) * this.timecodeScaleNs + adjustmentNs - track.codecDelayNs);
            }
          }
          const duration2 = endNs / 1e9;
          if (Number.isFinite(duration2) && duration2 > 0) {
            track.stream.duration ??= duration2;
          }
        }
        const duration = this.selectedAudioTrackNumber === void 0 ? void 0 : this.clusterTracks.get(this.selectedAudioTrackNumber)?.stream.duration;
        if (duration !== void 0 && this.metadata.format.duration === void 0) {
          this.metadata.setFormat("duration", duration);
        }
      }
      addNativeTag(tagId, value) {
        this.metadata.registerTagType("matroska");
        if (!this.metadata.native.matroska) {
          this.metadata.native.matroska = [];
        }
        this.metadata.native.matroska.push({ id: tagId, value });
      }
      async resolveTrackAlbum() {
        if (this.albumCandidates.length === 0) {
          return;
        }
        const selectedAudioUid = this.selectedAudioTrackUid;
        const targetsSelectedAudio = (candidate) => selectedAudioUid !== void 0 && candidate.targetUIDs.includes(selectedAudioUid);
        const targetsVideoOnly = (candidate) => candidate.targetUIDs.length > 0 && candidate.targetUIDs.every((uid) => this.tracksByUid.get(uid)?.type === TrackType.video);
        const selected = this.albumCandidates.findLast(targetsSelectedAudio) ?? this.albumCandidates.findLast((candidate) => candidate.untargeted) ?? this.albumCandidates.findLast((candidate) => !targetsVideoOnly(candidate)) ?? this.albumCandidates[this.albumCandidates.length - 1];
        if (this.metadata.common.album === void 0) {
          await this.metadata.postMap("matroska", { id: "album", value: selected.value });
        }
      }
      uidKey(uid) {
        return Array.from(uid, (byte) => byte.toString(16).padStart(2, "0")).join("").replace(/^0+/, "") || "0";
      }
      applyTrackStatistics() {
        for (const [uid, tags] of this.trackStatistics) {
          const track = this.tracksByUid.get(uid);
          if (!track) {
            continue;
          }
          const duration = statisticsDuration(tags.get("DURATION"));
          if (duration !== void 0) {
            track.duration = duration;
          }
          const number = (name) => {
            const value = tags.get(name);
            if (value && /^\d+$/.test(value)) {
              const result = Number(value);
              if (Number.isSafeInteger(result) && result >= 0) {
                return result;
              }
            }
            return void 0;
          };
          const bitrate = number("BPS");
          const size = number("NUMBER_OF_BYTES");
          if (bitrate !== void 0 && bitrate > 0) {
            track.bitrate = bitrate;
          } else if (size !== void 0 && track.duration) {
            track.bitrate = size * 8 / track.duration;
          }
          const frames = number("NUMBER_OF_FRAMES");
          if (track.video && frames !== void 0 && frames > 0 && track.duration) {
            track.video.frameRate ??= frames / track.duration;
          }
        }
      }
      async addTag(tagId, value) {
        await this.metadata.addTag("matroska", tagId, value);
      }
    };
  }
});

// node_modules/music-metadata/lib/matroska/MatroskaLoader.js
var matroskaParserLoader;
var init_MatroskaLoader = __esm({
  "node_modules/music-metadata/lib/matroska/MatroskaLoader.js"() {
    matroskaParserLoader = {
      parserType: "matroska",
      extensions: [".mka", ".mkv", ".mk3d", ".mks", ".webm"],
      mimeTypes: ["audio/matroska", "video/matroska", "audio/webm", "video/webm"],
      async load() {
        return (await Promise.resolve().then(() => (init_MatroskaParser(), MatroskaParser_exports))).MatroskaParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/mp4/AtomToken.js
function readTimeHeader(buf, off) {
  const version = UINT8.get(buf, off);
  const wide = version === 1;
  const timestamp = wide ? SecondsSinceMacEpoch64 : SecondsSinceMacEpoch;
  return {
    version,
    flags: UINT24_BE.get(buf, off + 1),
    creationTime: timestamp.get(buf, off + 4),
    modificationTime: timestamp.get(buf, off + (wide ? 12 : 8)),
    timeScale: UINT32_BE.get(buf, off + (wide ? 20 : 12)),
    duration: wide ? Number(UINT64_BE.get(buf, off + 24)) : UINT32_BE.get(buf, off + 16)
  };
}
function readTokenTable(buf, token, off, remainingLen, numberOfEntries, maxEntries = maxMp4StructureEntries) {
  debug15(`remainingLen=${remainingLen}, numberOfEntries=${numberOfEntries} * token-len=${token.len}`);
  if (remainingLen === 0) {
    return [];
  }
  if (remainingLen !== numberOfEntries * token.len) {
    throw new Mp4ContentError("mismatch number-of-entries with remaining atom-length");
  }
  if (numberOfEntries > maxEntries) {
    throw new Mp4ContentError(`MP4 table entry count ${numberOfEntries} exceeds entry limit ${maxEntries}`);
  }
  const entries = [];
  for (let n = 0; n < numberOfEntries; ++n) {
    entries.push(token.get(buf, off));
    off += token.len;
  }
  return entries;
}
var import_debug15, debug15, Mp4ContentError, maxMp4StructureEntries, Header3, ExtendedSize, ftyp, FixedLengthAtom, SecondsSinceMacEpoch, SecondsSinceMacEpoch64, MdhdAtom, MvhdAtom, DataAtomHeader, NameAtom, TrackHeaderAtom, stsdHeader, SampleDescriptionTable, StsdAtom, SoundSampleDescriptionVersion, SoundSampleDescriptionV0, SimpleTableAtom, TimeToSampleToken, SttsAtom, SampleToChunkToken, StscAtom, StszAtom, StcoAtom, Co64Atom, ChapterText, ChapterListAtom, TrackFragmentHeaderBox, TrackRunBox, HandlerBox, ChapterTrackReferenceBox;
var init_AtomToken = __esm({
  "node_modules/music-metadata/lib/mp4/AtomToken.js"() {
    init_lib2();
    import_debug15 = __toESM(require_src(), 1);
    init_lib3();
    init_Allocation();
    init_FourCC();
    init_Util();
    init_ParseError();
    debug15 = (0, import_debug15.default)("music-metadata:parser:MP4:atom");
    Mp4ContentError = class extends makeUnexpectedFileContentError("MP4") {
    };
    maxMp4StructureEntries = 5e6;
    Header3 = {
      len: 8,
      get: (buf, off) => {
        const length = UINT32_BE.get(buf, off);
        if (length < 0) {
          throw new Mp4ContentError("Invalid atom header length");
        }
        return {
          length: BigInt(length),
          name: new StringType(4, "latin1").get(buf, off + 4)
        };
      },
      put: (buf, off, hdr) => {
        UINT32_BE.put(buf, off, Number(hdr.length));
        return FourCcToken.put(buf, off + 4, hdr.name);
      }
    };
    ExtendedSize = UINT64_BE;
    ftyp = {
      len: 4,
      get: (buf, off) => {
        return {
          type: new StringType(4, "ascii").get(buf, off)
        };
      }
    };
    FixedLengthAtom = class {
      len;
      /**
       *
       * @param {number} len Length as specified in the size field
       * @param {number} expLen Total length of sum of specified fields in the standard
       * @param atomId Atom ID
       */
      constructor(len, expLen, atomId) {
        if (len < expLen) {
          throw new Mp4ContentError(`Atom ${atomId} expected to be ${expLen}, but specifies ${len} bytes long.`);
        }
        if (len > expLen) {
          debug15(`Warning: atom ${atomId} expected to be ${expLen}, but was actually ${len} bytes long.`);
        }
        this.len = len;
      }
    };
    SecondsSinceMacEpoch = {
      len: 4,
      get: (buf, off) => {
        const secondsSinceUnixEpoch = UINT32_BE.get(buf, off) - 2082844800;
        return new Date(secondsSinceUnixEpoch * 1e3);
      }
    };
    SecondsSinceMacEpoch64 = {
      len: 8,
      get: (buf, off) => {
        const secondsSinceUnixEpoch = Number(UINT64_BE.get(buf, off)) - 2082844800;
        return new Date(secondsSinceUnixEpoch * 1e3);
      }
    };
    MdhdAtom = class extends FixedLengthAtom {
      constructor(len) {
        super(len, 24, "mdhd");
      }
      get(buf, off) {
        const version = UINT8.get(buf, off);
        if (version !== 0 && version !== 1) {
          throw new FieldDecodingError("Invalid mdhd version header");
        }
        const tail = off + (version === 1 ? 32 : 20);
        return {
          ...readTimeHeader(buf, off),
          language: UINT16_BE.get(buf, tail),
          quality: UINT16_BE.get(buf, tail + 2)
        };
      }
    };
    MvhdAtom = class extends FixedLengthAtom {
      constructor(len) {
        super(len, 100, "mvhd");
      }
      get(buf, off) {
        const tail = off + (UINT8.get(buf, off) === 1 ? 32 : 20);
        return {
          ...readTimeHeader(buf, off),
          preferredRate: UINT32_BE.get(buf, tail),
          preferredVolume: UINT16_BE.get(buf, tail + 4),
          // Reserved (10 bytes) and matrix structure (36 bytes).
          previewTime: UINT32_BE.get(buf, tail + 52),
          previewDuration: UINT32_BE.get(buf, tail + 56),
          posterTime: UINT32_BE.get(buf, tail + 60),
          selectionTime: UINT32_BE.get(buf, tail + 64),
          selectionDuration: UINT32_BE.get(buf, tail + 68),
          currentTime: UINT32_BE.get(buf, tail + 72),
          nextTrackID: UINT32_BE.get(buf, tail + 76)
        };
      }
    };
    DataAtomHeader = {
      len: 8,
      get(buf, off) {
        if (off < 0 || buf.length - off < 8) {
          throw new Mp4ContentError("Truncated data atom header");
        }
        return {
          type: { set: UINT8.get(buf, off), type: UINT24_BE.get(buf, off + 1) },
          locale: UINT32_BE.get(buf, off + 4)
        };
      }
    };
    NameAtom = class {
      len;
      constructor(len) {
        this.len = len;
      }
      get(buf, off) {
        return {
          version: UINT8.get(buf, off),
          flags: UINT24_BE.get(buf, off + 1),
          name: new StringType(this.len - 4, "utf-8").get(buf, off + 4)
        };
      }
    };
    TrackHeaderAtom = class {
      len;
      constructor(len) {
        this.len = len;
      }
      get(buf, off) {
        const available = Math.min(this.len, buf.length - off);
        if (available < 4) {
          throw new Mp4ContentError("Truncated tkhd header");
        }
        const version = UINT8.get(buf, off);
        if (version === 0 && available < 38 || version === 1 && available < 50) {
          throw new Mp4ContentError("Truncated tkhd header");
        }
        const flags = UINT24_BE.get(buf, off + 1);
        switch (version) {
          case 0:
            return {
              version,
              flags,
              creationTime: SecondsSinceMacEpoch.get(buf, off + 4),
              modificationTime: SecondsSinceMacEpoch.get(buf, off + 8),
              trackId: UINT32_BE.get(buf, off + 12),
              // reserved 4 bytes
              duration: UINT32_BE.get(buf, off + 20),
              // reserved 8 bytes
              layer: UINT16_BE.get(buf, off + 32),
              alternateGroup: UINT16_BE.get(buf, off + 34),
              volume: UINT16_BE.get(buf, off + 36),
              // ToDo: fixed point
              ...available >= 84 ? {
                displayWidth: UINT32_BE.get(buf, off + 76) / 65536,
                displayHeight: UINT32_BE.get(buf, off + 80) / 65536
              } : {}
            };
          case 1:
            return {
              version,
              flags,
              creationTime: SecondsSinceMacEpoch64.get(buf, off + 4),
              modificationTime: SecondsSinceMacEpoch64.get(buf, off + 12),
              trackId: UINT32_BE.get(buf, off + 20),
              // reserved 4 bytes
              duration: Number(UINT64_BE.get(buf, off + 28)),
              // reserved 8 bytes
              layer: UINT16_BE.get(buf, off + 44),
              alternateGroup: UINT16_BE.get(buf, off + 46),
              volume: UINT16_BE.get(buf, off + 48),
              // ToDo: fixed point
              ...available >= 96 ? {
                displayWidth: UINT32_BE.get(buf, off + 88) / 65536,
                displayHeight: UINT32_BE.get(buf, off + 92) / 65536
              } : {}
            };
          default:
            throw new FieldDecodingError("Invalid tkhd version header");
        }
      }
    };
    stsdHeader = {
      len: 8,
      get: (buf, off) => {
        return {
          version: UINT8.get(buf, off),
          flags: UINT24_BE.get(buf, off + 1),
          numberOfEntries: UINT32_BE.get(buf, off + 4)
        };
      }
    };
    SampleDescriptionTable = class {
      len;
      constructor(len) {
        this.len = len;
      }
      get(buf, off) {
        const descrLen = this.len - 12;
        return {
          dataFormat: FourCcToken.get(buf, off),
          dataReferenceIndex: UINT16_BE.get(buf, off + 10),
          description: descrLen > 0 ? new Uint8ArrayType(descrLen).get(buf, off + 12) : void 0
        };
      }
    };
    StsdAtom = class {
      maxEntries;
      len;
      constructor(len, maxEntries = maxMp4StructureEntries) {
        this.maxEntries = maxEntries;
        this.len = len;
      }
      get(buf, off) {
        const end = Math.min(off + this.len, buf.length);
        if (end - off < stsdHeader.len) {
          throw new Mp4ContentError("Truncated stsd header");
        }
        const header = stsdHeader.get(buf, off);
        off += stsdHeader.len;
        const table2 = [];
        for (let n = 0; n < header.numberOfEntries; ++n) {
          if (end - off < UINT32_BE.len) {
            throw new Mp4ContentError("Truncated stsd sample entry");
          }
          const size = UINT32_BE.get(buf, off);
          if (size < 16 || size > end - off) {
            throw new Mp4ContentError(`Invalid stsd sample entry size: ${size}`);
          }
          if (n >= this.maxEntries) {
            throw new Mp4ContentError(`stsd entry count ${header.numberOfEntries} exceeds entry limit ${this.maxEntries}`);
          }
          off += UINT32_BE.len;
          table2.push(new SampleDescriptionTable(size - UINT32_BE.len).get(buf, off));
          off += size - UINT32_BE.len;
        }
        return {
          header,
          table: table2
        };
      }
    };
    SoundSampleDescriptionVersion = {
      len: 8,
      get(buf, off) {
        return {
          version: INT16_BE.get(buf, off),
          revision: INT16_BE.get(buf, off + 2),
          vendor: INT32_BE.get(buf, off + 4)
        };
      }
    };
    SoundSampleDescriptionV0 = {
      len: 12,
      get(buf, off) {
        return {
          numAudioChannels: INT16_BE.get(buf, off + 0),
          sampleSize: INT16_BE.get(buf, off + 2),
          compressionId: INT16_BE.get(buf, off + 4),
          packetSize: INT16_BE.get(buf, off + 6),
          sampleRate: UINT16_BE.get(buf, off + 8) + UINT16_BE.get(buf, off + 10) / 1e4
        };
      }
    };
    SimpleTableAtom = class {
      maxEntries;
      len;
      token;
      constructor(len, token, maxEntries = maxMp4StructureEntries) {
        this.maxEntries = maxEntries;
        this.len = len;
        this.token = token;
      }
      get(buf, off) {
        const nrOfEntries = INT32_BE.get(buf, off + 4);
        return {
          version: INT8.get(buf, off + 0),
          flags: INT24_BE.get(buf, off + 1),
          numberOfEntries: nrOfEntries,
          entries: readTokenTable(buf, this.token, off + 8, this.len - 8, nrOfEntries, this.maxEntries)
        };
      }
    };
    TimeToSampleToken = {
      len: 8,
      get(buf, off) {
        return {
          count: UINT32_BE.get(buf, off + 0),
          duration: UINT32_BE.get(buf, off + 4)
        };
      }
    };
    SttsAtom = class extends SimpleTableAtom {
      constructor(len, maxEntries) {
        super(len, TimeToSampleToken, maxEntries);
      }
    };
    SampleToChunkToken = {
      len: 12,
      get(buf, off) {
        return {
          firstChunk: UINT32_BE.get(buf, off),
          samplesPerChunk: UINT32_BE.get(buf, off + 4),
          sampleDescriptionId: UINT32_BE.get(buf, off + 8)
        };
      }
    };
    StscAtom = class extends SimpleTableAtom {
      constructor(len, maxEntries) {
        super(len, SampleToChunkToken, maxEntries);
      }
    };
    StszAtom = class {
      maxRetainedEntries;
      len;
      constructor(len, maxRetainedEntries = 0) {
        this.maxRetainedEntries = maxRetainedEntries;
        this.len = len;
      }
      get(buf, off) {
        if (this.len < 12) {
          throw new Mp4ContentError("Invalid stsz payload length");
        }
        const sampleSize = UINT32_BE.get(buf, off + 4);
        const numberOfEntries = UINT32_BE.get(buf, off + 8);
        const tableLength = this.len - 12;
        if (tableLength !== 0 && tableLength !== numberOfEntries * UINT32_BE.len) {
          throw new Mp4ContentError("mismatch number-of-entries with remaining atom-length");
        }
        const tableEntries = tableLength / UINT32_BE.len;
        const retainedCount = Math.min(tableEntries, this.maxRetainedEntries);
        const entries = [];
        let totalSize = sampleSize * numberOfEntries;
        for (let index = 0; index < tableEntries; ++index) {
          const size = UINT32_BE.get(buf, off + 12 + index * UINT32_BE.len);
          if (sampleSize === 0) {
            totalSize += size;
          }
          if (index < retainedCount) {
            entries.push(size);
          }
        }
        return {
          version: INT8.get(buf, off),
          flags: INT24_BE.get(buf, off + 1),
          sampleSize,
          numberOfEntries,
          totalSize: sampleSize > 0 || tableEntries > 0 ? totalSize : void 0,
          entries
        };
      }
    };
    StcoAtom = class extends SimpleTableAtom {
      constructor(len, maxEntries) {
        super(len, UINT32_BE, maxEntries);
      }
    };
    Co64Atom = class extends SimpleTableAtom {
      constructor(len, maxEntries) {
        super(len, {
          len: 8,
          get(buf, off) {
            const offset = UINT64_BE.get(buf, off);
            if (offset > BigInt(Number.MAX_SAFE_INTEGER)) {
              throw new Mp4ContentError("Chunk offset exceeds Number.MAX_SAFE_INTEGER");
            }
            return Number(offset);
          }
        }, maxEntries);
      }
    };
    ChapterText = class {
      len;
      constructor(len) {
        this.len = len;
      }
      get(buf, off) {
        const available = Math.min(this.len, buf.length - off);
        if (available < 2) {
          return "";
        }
        const titleLen = Math.min(UINT16_BE.get(buf, off), available - 2);
        const bytes = buf.subarray(off + 2, off + 2 + titleLen);
        if (bytes[0] === 254 && bytes[1] === 255) {
          const littleEndian = new Uint8Array(bytes.length - 2);
          for (let i = 2; i + 1 < bytes.length; i += 2) {
            littleEndian[i - 2] = bytes[i + 1];
            littleEndian[i - 1] = bytes[i];
          }
          return textDecode(littleEndian, "utf-16le");
        }
        if (bytes[0] === 255 && bytes[1] === 254) {
          return textDecode(bytes.subarray(2), "utf-16le");
        }
        return textDecode(bytes);
      }
    };
    ChapterListAtom = class {
      len;
      maxChapters;
      onLimit;
      /** True only when every declared chapter is returned, without limiting or truncation. */
      isComplete = false;
      constructor(len, maxChapters = defaultMaxChapterCount, onLimit) {
        this.len = len;
        this.maxChapters = maxChapters;
        this.onLimit = onLimit;
      }
      get(buf, off) {
        this.isComplete = false;
        const end = off + Math.min(this.len, buf.length - off);
        if (end - off < 5) {
          return [];
        }
        const version = UINT8.get(buf, off);
        if (version > 1) {
          throw new Mp4ContentError(`Unsupported chpl version: ${version}`);
        }
        let position = off + (version === 1 ? 8 : 4);
        if (position >= end) {
          return [];
        }
        const count = UINT8.get(buf, position++);
        if (count > this.maxChapters) {
          this.onLimit?.();
        }
        const chapters = [];
        for (let i = 0; i < Math.min(count, this.maxChapters + 1) && position + 9 <= end; ++i) {
          const start = UINT64_BE.get(buf, position);
          const titleLength = UINT8.get(buf, position + 8);
          position += 9;
          if (position + titleLength > end) {
            break;
          }
          if (start > BigInt(Number.MAX_SAFE_INTEGER)) {
            if (i === this.maxChapters) {
              break;
            }
            throw new Mp4ContentError("Chapter start exceeds Number.MAX_SAFE_INTEGER");
          }
          const previous = chapters.at(-1);
          if (previous && Number(start) > previous.start) {
            previous.end = Number(start);
          }
          if (i === this.maxChapters) {
            break;
          }
          chapters.push({
            title: textDecode(buf.subarray(position, position + titleLength)),
            start: Number(start),
            timeScale: 1e7
          });
          position += titleLength;
        }
        this.isComplete = chapters.length === count;
        return chapters;
      }
    };
    TrackFragmentHeaderBox = class {
      len;
      constructor(len) {
        this.len = len;
      }
      get(buf, off) {
        const flagOffset = off + 1;
        const header = {
          version: INT8.get(buf, off),
          flags: {
            baseDataOffsetPresent: getBit(buf, flagOffset + 2, 0),
            sampleDescriptionIndexPresent: getBit(buf, flagOffset + 2, 1),
            defaultSampleDurationPresent: getBit(buf, flagOffset + 2, 3),
            defaultSampleSizePresent: getBit(buf, flagOffset + 2, 4),
            defaultSampleFlagsPresent: getBit(buf, flagOffset + 2, 5),
            defaultDurationIsEmpty: getBit(buf, flagOffset, 0),
            defaultBaseIsMoof: getBit(buf, flagOffset, 1)
          },
          trackId: UINT32_BE.get(buf, 4)
        };
        let dynOffset = 8;
        if (header.flags.baseDataOffsetPresent) {
          header.baseDataOffset = UINT64_BE.get(buf, dynOffset);
          dynOffset += 8;
        }
        if (header.flags.sampleDescriptionIndexPresent) {
          header.sampleDescriptionIndex = UINT32_BE.get(buf, dynOffset);
          dynOffset += 4;
        }
        if (header.flags.defaultSampleDurationPresent) {
          header.defaultSampleDuration = UINT32_BE.get(buf, dynOffset);
          dynOffset += 4;
        }
        if (header.flags.defaultSampleSizePresent) {
          header.defaultSampleSize = UINT32_BE.get(buf, dynOffset);
          dynOffset += 4;
        }
        if (header.flags.defaultSampleFlagsPresent) {
          header.defaultSampleFlags = UINT32_BE.get(buf, dynOffset);
        }
        return header;
      }
    };
    TrackRunBox = class {
      maxSampleCount;
      len;
      constructor(len, maxSampleCount = maxMp4StructureEntries) {
        this.maxSampleCount = maxSampleCount;
        this.len = len;
      }
      get(buf, off) {
        const flagOffset = off + 1;
        const trun = {
          version: INT8.get(buf, off),
          flags: {
            dataOffsetPresent: getBit(buf, flagOffset + 2, 0),
            firstSampleFlagsPresent: getBit(buf, flagOffset + 2, 2),
            sampleDurationPresent: getBit(buf, flagOffset + 1, 0),
            sampleSizePresent: getBit(buf, flagOffset + 1, 1),
            sampleFlagsPresent: getBit(buf, flagOffset + 1, 2),
            sampleCompositionTimeOffsetsPresent: getBit(buf, flagOffset + 1, 3)
          },
          sampleCount: UINT32_BE.get(buf, off + 4),
          duration: 0,
          size: 0,
          timingComplete: true,
          explicitSampleCount: 0
        };
        let dynOffset = off + 8;
        if (trun.flags.dataOffsetPresent) {
          trun.dataOffset = UINT32_BE.get(buf, dynOffset);
          dynOffset += 4;
        }
        if (trun.flags.firstSampleFlagsPresent) {
          trun.firstSampleFlags = UINT32_BE.get(buf, dynOffset);
          dynOffset += 4;
        }
        const sampleFields = Number(trun.flags.sampleDurationPresent) + Number(trun.flags.sampleSizePresent) + Number(trun.flags.sampleFlagsPresent) + Number(trun.flags.sampleCompositionTimeOffsetsPresent);
        if (dynOffset + sampleFields * 4 * trun.sampleCount > off + this.len) {
          throw new Mp4ContentError("Invalid trun sample count");
        }
        if (sampleFields === 0) {
          return trun;
        }
        if (trun.sampleCount > this.maxSampleCount) {
          throw new Mp4ContentError(`trun sample count ${trun.sampleCount} exceeds entry limit ${this.maxSampleCount}`);
        }
        for (let n = 0; n < trun.sampleCount; ++n) {
          if (trun.flags.sampleDurationPresent) {
            const duration = UINT32_BE.get(buf, dynOffset);
            trun.duration += duration;
            trun.timingComplete &&= duration > 0;
            dynOffset += 4;
          }
          if (trun.flags.sampleSizePresent) {
            trun.size += UINT32_BE.get(buf, dynOffset);
            dynOffset += 4;
          }
          dynOffset += 4 * (Number(trun.flags.sampleFlagsPresent) + Number(trun.flags.sampleCompositionTimeOffsetsPresent));
        }
        trun.explicitSampleCount = trun.sampleCount;
        return trun;
      }
    };
    HandlerBox = class {
      len;
      constructor(len) {
        this.len = len;
      }
      get(buf, off) {
        const _flagOffset = off + 1;
        const charTypeToken = new StringType(4, "utf-8");
        return {
          version: INT8.get(buf, off),
          flags: UINT24_BE.get(buf, off + 1),
          componentType: charTypeToken.get(buf, off + 4),
          handlerType: charTypeToken.get(buf, off + 8),
          componentName: new StringType(this.len - 28, "utf-8").get(buf, off + 28)
        };
      }
    };
    ChapterTrackReferenceBox = class {
      maxEntries;
      len;
      constructor(len, maxEntries = maxMp4StructureEntries) {
        this.maxEntries = maxEntries;
        this.len = len;
      }
      get(buf, off) {
        if (this.len % UINT32_BE.len !== 0) {
          throw new Mp4ContentError("Invalid chapter track-reference length");
        }
        const count = this.len / UINT32_BE.len;
        if (count > this.maxEntries) {
          throw new Mp4ContentError(`Chapter track-reference count ${count} exceeds entry limit ${this.maxEntries}`);
        }
        let dynOffset = 0;
        const trackIds = [];
        while (dynOffset < this.len) {
          trackIds.push(UINT32_BE.get(buf, off + dynOffset));
          dynOffset += 4;
        }
        return trackIds;
      }
    };
  }
});

// node_modules/music-metadata/lib/mp4/Atom.js
var import_debug16, debug16, maxAtomDepth, Atom;
var init_Atom = __esm({
  "node_modules/music-metadata/lib/mp4/Atom.js"() {
    import_debug16 = __toESM(require_src(), 1);
    init_AtomToken();
    init_AtomToken();
    debug16 = (0, import_debug16.default)("music-metadata:parser:MP4:Atom");
    maxAtomDepth = 64;
    Atom = class _Atom {
      payloadLength;
      reserveAtom;
      static async readAtom(tokenizer, dataHandler, parent, remaining, reserveAtom = () => void 0) {
        let depth = 0;
        for (let ancestor = parent; ancestor; ancestor = ancestor.parent) {
          if (++depth >= maxAtomDepth) {
            throw new Mp4ContentError(`MP4 atom nesting exceeds limit ${maxAtomDepth}`);
          }
        }
        const offset = tokenizer.position;
        remaining = Math.min(remaining, (tokenizer.fileInfo.size ?? Number.POSITIVE_INFINITY) - offset);
        if (remaining < Header3.len) {
          throw new Mp4ContentError("Truncated atom header");
        }
        debug16(`Reading next token on offset=${offset}...`);
        const header = await tokenizer.readToken(Header3);
        const extended = header.length === 1n;
        if (extended) {
          if (remaining < 16) {
            throw new Mp4ContentError("Truncated extended atom header");
          }
          header.length = await tokenizer.readToken(ExtendedSize);
        }
        const headerLength = extended ? 16 : 8;
        if ((extended || header.length !== 0n) && header.length < BigInt(headerLength)) {
          throw new Mp4ContentError(`Invalid atom size: ${header.length}`);
        }
        if (header.length > BigInt(Number.MAX_SAFE_INTEGER)) {
          throw new Mp4ContentError(`Atom size exceeds Number.MAX_SAFE_INTEGER: ${header.length}`);
        }
        const length = header.length === 0n ? remaining : Number(header.length);
        if (length > remaining) {
          throw new Mp4ContentError(`Atom '${header.name}' at offset ${offset} exceeds remaining bytes: ${header.length} > ${remaining}`);
        }
        const payloadLength = length - headerLength;
        reserveAtom();
        const atomBean = new _Atom(header, extended, parent, payloadLength, reserveAtom);
        debug16(`parse atom name=${atomBean.atomPath}, extended=${atomBean.extended}, offset=${offset}, len=${atomBean.header.length}`);
        await atomBean.readData(tokenizer, dataHandler, payloadLength);
        return atomBean;
      }
      atomPath;
      header;
      extended;
      parent;
      constructor(header, extended, parent, payloadLength, reserveAtom = () => void 0) {
        this.payloadLength = payloadLength;
        this.reserveAtom = reserveAtom;
        this.header = header;
        this.extended = extended;
        this.parent = parent;
        this.atomPath = (this.parent ? `${this.parent.atomPath}.` : "") + this.header.name;
      }
      getHeaderLength() {
        return this.extended ? 16 : 8;
      }
      getPayloadLength() {
        return this.payloadLength;
      }
      async readAtoms(tokenizer, dataHandler, size) {
        while (size > 0) {
          if (size === Number.POSITIVE_INFINITY) {
            const bytesRead = await tokenizer.peekBuffer(new Uint8Array(Header3.len), { mayBeLess: true });
            if (bytesRead === 0) {
              return;
            }
            if (bytesRead < Header3.len) {
              throw new Mp4ContentError("Truncated atom header");
            }
          }
          const atomBean = await _Atom.readAtom(tokenizer, dataHandler, this, size, this.reserveAtom);
          size = atomBean.header.length === 0n ? 0 : size - Number(atomBean.header.length);
        }
      }
      async readData(tokenizer, dataHandler, remaining) {
        switch (this.header.name) {
          // "Container" atoms, contains nested atoms
          case "moov":
          // The Movie Atom: contains other atoms
          case "udta":
          // User defined atom
          case "mdia":
          // Media atom
          case "minf":
          // Media Information Atom
          case "stbl":
          // The Sample Table Atom
          case "<id>":
          case "ilst":
          case "tref":
          case "mvex":
          case "moof":
            return this.readAtoms(tokenizer, dataHandler, remaining);
          case "meta": {
            if (remaining < 8) {
              throw new Mp4ContentError("Truncated meta atom");
            }
            const peekHeader = await tokenizer.peekToken(Header3);
            const paddingLength = peekHeader.name === "hdlr" ? 0 : 4;
            await tokenizer.ignore(paddingLength);
            return this.readAtoms(tokenizer, dataHandler, remaining - paddingLength);
          }
          default:
            return dataHandler(this, remaining);
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/mp4/MP4Parser.js
var MP4Parser_exports = {};
__export(MP4Parser_exports, {
  MP4Parser: () => MP4Parser
});
function supportsSeeking(tokenizer) {
  return tokenizer.supportsRandomAccess() && "setPosition" in tokenizer && typeof tokenizer.setPosition === "function";
}
function isAudioTrack(track) {
  const [ssd] = track.soundSampleDescription ?? [];
  if (!ssd) {
    return false;
  }
  if (track.handler) {
    return track.handler.handlerType === "soun" || track.handler.handlerType === "audi";
  }
  return !!ssd.description && ssd.description.numAudioChannels > 0;
}
function readAacLcChannels(objectType, config) {
  if (objectType !== 2 || config.length < 2) {
    return void 0;
  }
  const frequencyIndex = (config[0] & 7) << 1 | config[1] >>> 7;
  let channelConfigByte = 1;
  if (frequencyIndex === 15) {
    if (config.length < 5) {
      return void 0;
    }
    channelConfigByte = 4;
  }
  const channelConfig = config[channelConfigByte] >>> 3 & 15;
  if (channelConfig >= 1 && channelConfig <= 7) {
    return channelConfig === 7 ? 8 : channelConfig;
  }
  if (channelConfig === 0 && config.length > channelConfigByte + 1) {
    const pceByte = channelConfigByte + 1;
    if ((config[pceByte] & 128) !== 0) {
      const profile = config[pceByte] >>> 6;
      if (profile === 0) {
        const channels = config[pceByte] >> 1 & 7;
        if (channels > 0) {
          return channels;
        }
      }
    }
  }
  return void 0;
}
var import_debug17, debug17, tagFormat2, maxChapterTitleBytes, encoderDict, MP4Parser;
var init_MP4Parser = __esm({
  "node_modules/music-metadata/lib/mp4/MP4Parser.js"() {
    init_lib2();
    import_debug17 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_Util();
    init_ID3v1Parser();
    init_type();
    init_Atom();
    init_AtomToken();
    init_AtomToken();
    debug17 = (0, import_debug17.default)("music-metadata:parser:MP4");
    tagFormat2 = "iTunes";
    maxChapterTitleBytes = 64 * 1024;
    encoderDict = {
      raw: {
        lossy: false,
        format: "raw"
      },
      MAC3: {
        lossy: true,
        format: "MACE 3:1"
      },
      MAC6: {
        lossy: true,
        format: "MACE 6:1"
      },
      ima4: {
        lossy: true,
        format: "IMA 4:1"
      },
      ulaw: {
        lossy: true,
        format: "uLaw 2:1"
      },
      alaw: {
        lossy: true,
        format: "uLaw 2:1"
      },
      Qclp: {
        lossy: true,
        format: "QUALCOMM PureVoice"
      },
      ".mp3": {
        lossy: true,
        format: "MPEG-1 layer 3"
      },
      alac: {
        lossy: false,
        format: "ALAC"
      },
      "ac-3": {
        lossy: true,
        format: "AC-3"
      },
      "ac-4": {
        lossy: true,
        format: "AC-4"
      },
      "ec-3": {
        lossy: true,
        format: "E-AC-3"
      },
      fLaC: {
        lossy: false,
        format: "FLAC"
      },
      Opus: {
        lossy: true,
        format: "Opus"
      },
      mp4a: {
        lossy: true,
        format: "MPEG-4/AAC"
      },
      mp4s: {
        lossy: true,
        format: "MP4S"
      },
      // Closed Captioning Media, https://developer.apple.com/library/archive/documentation/QuickTime/QTFF/QTFFChap3/qtff3.html#//apple_ref/doc/uid/TP40000939-CH205-SW87
      c608: {
        lossy: true,
        format: "CEA-608"
      },
      c708: {
        lossy: true,
        format: "CEA-708"
      }
    };
    MP4Parser = class _MP4Parser extends BasicParser {
      maxChapterCount = getMaxChapterCount(this.options);
      static read_BE_Integer(array, signed) {
        const integerType = (signed ? "INT" : "UINT") + array.length * 8 + (array.length > 1 ? "_BE" : "");
        const token = lib_exports[integerType];
        if (!token) {
          throw new Mp4ContentError(`Token for integer type not found: "${integerType}"`);
        }
        return Number(token.get(array, 0));
      }
      // Metadata and sample tables are buffered; media data is skipped separately.
      // A bound is also necessary for streams whose total size is unknown.
      validatePayloadLength(length) {
        validateAllocation(length, this.options, (message) => new Mp4ContentError(message));
      }
      async readToken(token, position) {
        return readToken(this.tokenizer, token, this.options, position, (message) => new Mp4ContentError(message));
      }
      movieHeader;
      trackDefaults = /* @__PURE__ */ new Map();
      tracks = /* @__PURE__ */ new Map();
      mediaDataRanges = [];
      streamedChapters = /* @__PURE__ */ new Map();
      streamedChapterCount;
      neroChapters = [];
      neroChaptersComplete = false;
      hasVideoTrack = false;
      hasAudioTrack = false;
      remainingAtoms = 0;
      maxMetadataEntries = 0;
      metadataKeys = /* @__PURE__ */ new WeakMap();
      pendingTags = [];
      async parse() {
        this.hasVideoTrack = false;
        this.hasAudioTrack = false;
        this.maxMetadataEntries = getMaxMetadataEntries(this.options);
        this.remainingAtoms = maxMp4StructureEntries;
        this.tracks.clear();
        this.mediaDataRanges = [];
        this.streamedChapters.clear();
        this.streamedChapterCount = void 0;
        this.neroChapters = [];
        this.neroChaptersComplete = false;
        this.trackDefaults.clear();
        this.movieHeader = void 0;
        this.pendingTags = [];
        this.metadataKeys = /* @__PURE__ */ new WeakMap();
        let remainingFileSize = this.tokenizer.fileInfo.size ?? Number.POSITIVE_INFINITY;
        while (remainingFileSize > 0) {
          try {
            const token = await this.tokenizer.peekToken(Header3);
            if (token.name === "\0\0\0\0") {
              const errMsg = `Error at offset=${this.tokenizer.position}: box.id=0`;
              debug17(errMsg);
              this.addWarning(errMsg);
              break;
            }
          } catch (error) {
            if (error instanceof Error) {
              const errMsg = `Error at offset=${this.tokenizer.position}: ${error.message}`;
              debug17(errMsg);
              this.addWarning(errMsg);
            } else {
              throw error;
            }
            break;
          }
          const atomsBeforeRoot = this.remainingAtoms;
          const rootAtom = await Atom.readAtom(this.tokenizer, (atom, remaining) => this.handleAtom(atom, remaining), null, remainingFileSize, () => this.reserveAtom());
          this.remainingAtoms = atomsBeforeRoot;
          remainingFileSize = rootAtom.header.length === 0n ? 0 : remainingFileSize - Number(rootAtom.header.length);
          for (const tag of this.pendingTags) {
            let id = tag.id;
            if (tag.scope && id.length === 4 && id.charCodeAt(0) === 0) {
              const index = [...id].reduce((value, character) => value * 256 + character.charCodeAt(0), 0);
              const key = this.metadataKeys.get(tag.scope)?.[index - 1];
              if (key !== void 0) {
                id = key;
              } else {
                this.addWarning(`Unresolved MP4 metadata key index ${index}`);
              }
            }
            await this.metadata.addTag(tagFormat2, id, tag.value);
          }
          this.pendingTags = [];
          this.metadataKeys = /* @__PURE__ */ new WeakMap();
        }
        if (this.mediaDataRanges.length > 0 && supportsSeeking(this.tokenizer)) {
          const tokenizer = this.tokenizer;
          const position = tokenizer.position;
          try {
            await this.parseChapters(this.mediaDataRanges);
          } finally {
            tokenizer.setPosition(position);
          }
        }
        if (this.streamedChapterCount !== void 0 && this.streamedChapters.size !== this.streamedChapterCount) {
          if (this.neroChapters.length === 0) {
            throw new Mp4ContentError("Chapter chunk exceeding media data bounds");
          }
          this.addWarning("Cannot read chapter track: Chapter chunk exceeding media data bounds");
        }
        const formatList = [];
        this.tracks.forEach((track) => {
          const trackFormats = [];
          for (const ssd of track.soundSampleDescription) {
            const encoderInfo = ssd.encoder ?? encoderDict[ssd.dataFormat];
            if (encoderInfo) {
              trackFormats.push(encoderInfo.format);
            }
          }
          if (trackFormats.length >= 1) {
            formatList.push(trackFormats.join("/"));
          }
        });
        if (formatList.length > 0) {
          this.metadata.setFormat("codec", [...new Set(formatList)].join("+"));
        }
        const audioTracks = [...this.tracks.values()].filter(isAudioTrack);
        for (const track of this.tracks.values()) {
          this.calculateTrackTiming(track);
        }
        for (const audioTrack of audioTracks) {
          const ssd = audioTrack.soundSampleDescription[0];
          this.metadata.setFormat("codecProfile", ssd.codecProfile);
          if (audioTracks.length > 1 && !(ssd.description && audioTrack.media.header)) {
            this.metadata.setFormat("sampleRate", void 0);
            this.metadata.setFormat("bitsPerSample", void 0);
            this.metadata.setFormat("numberOfChannels", void 0);
          }
          if (ssd.description && audioTrack.media.header) {
            this.metadata.setFormat("sampleRate", ssd.description.sampleRate);
            this.metadata.setFormat("bitsPerSample", ssd.description.sampleSize);
            this.metadata.setFormat("numberOfChannels", ssd.description.numAudioChannels);
            if (audioTrack.media.header.timeScale === 0 && audioTrack.timeToSampleTable.length > 0 && ssd.description.sampleRate > 0) {
              const totalSampleSize = audioTrack.timeToSampleTable.map((ttstEntry) => ttstEntry.count * ttstEntry.duration).reduce((total, sampleSize) => total + sampleSize);
              audioTrack.duration = totalSampleSize / ssd.description.sampleRate;
            }
          }
          const encoderInfo = ssd.encoder ?? encoderDict[ssd.dataFormat];
          if (encoderInfo) {
            this.metadata.setFormat("lossless", !encoderInfo.lossy);
          } else if (audioTracks.length > 1) {
            this.metadata.setFormat("lossless", void 0);
          }
        }
        if (audioTracks.length >= 1) {
          const firstAudioTrack = audioTracks[0];
          if (firstAudioTrack.duration) {
            this.metadata.setFormat("duration", firstAudioTrack.duration);
            if (firstAudioTrack.sizeInBytes) {
              this.metadata.setFormat("bitrate", 8 * firstAudioTrack.sizeInBytes / firstAudioTrack.duration);
            }
          }
        }
        for (const track of this.tracks.values()) {
          this.metadata.addStreamInfo(this.getTrackInfo(track));
        }
        this.metadata.setFormat("hasAudio", this.hasAudioTrack || audioTracks.length > 0);
        this.metadata.setFormat("hasVideo", this.hasVideoTrack);
        const movieDuration = this.getDuration(this.movieHeader);
        if (movieDuration !== void 0) {
          this.metadata.setFormat("containerDuration", movieDuration);
        } else {
          const endTimes = [...this.tracks.values()].filter((track) => isAudioTrack(track) || track.handler?.handlerType === "vide").map((track) => track.endTime);
          if (endTimes.length > 0 && endTimes.every((endTime) => endTime !== void 0)) {
            this.metadata.setFormat("containerDuration", endTimes.reduce((maximum, endTime) => Math.max(maximum, endTime), 0));
          }
        }
        if (this.options.includeChapters && this.neroChapters.length > 0 && !this.metadata.format.chapters?.some((chapter) => chapter.title)) {
          const finalChapter = this.neroChapters[this.neroChapters.length - 1];
          const duration = this.metadata.format.containerDuration ?? this.metadata.format.duration;
          if (this.neroChaptersComplete && duration !== void 0) {
            const end = Math.round(duration * (finalChapter.timeScale ?? 1));
            if (Number.isSafeInteger(end) && end > finalChapter.start) {
              finalChapter.end = end;
            }
          }
          this.metadata.setFormat("chapters", this.neroChapters);
        }
      }
      async handleAtom(atom, remaining) {
        if (atom.header.name === "keys" && atom.parent?.header.name === "meta") {
          return this.parseMetadataKeys(atom.parent, remaining);
        }
        if (atom.parent) {
          switch (atom.parent.header.name) {
            case "ilst":
            case "<id>":
              return this.parseMetadataItemData(atom);
            case "moov":
              switch (atom.header.name) {
                case "trak":
                  return this.parseTrackBox(atom);
                case "udta":
                  return this.parseTrackBox(atom);
              }
              break;
            case "moof":
              switch (atom.header.name) {
                case "traf":
                  return this.parseTrackFragmentBox(atom);
              }
          }
        }
        if (["chap", "stsd", "stsz"].includes(atom.header.name)) {
          this.validatePayloadLength(remaining);
          if (atom.header.name === "stsd") {
            await this.readToken(new StsdAtom(remaining, maxMp4StructureEntries));
          } else if (atom.header.name === "stsz") {
            await this.readToken(new StszAtom(remaining));
          } else {
            await this.tokenizer.ignore(remaining);
          }
          this.addWarning(`Ignoring track-specific atom ${atom.atomPath} outside a track`);
          return;
        }
        if (this.atomParsers[atom.header.name]) {
          if (atom.header.name !== "mdat") {
            this.validatePayloadLength(remaining);
          }
          return this.atomParsers[atom.header.name](remaining);
        }
        debug17(`No parser for atom path=${atom.atomPath}, payload-len=${remaining}, ignoring atom`);
        await this.tokenizer.ignore(remaining);
      }
      reserveAtom() {
        if (this.remainingAtoms === 0) {
          throw new Mp4ContentError("MP4 atom count exceeds entry limit");
        }
        --this.remainingAtoms;
      }
      assertRetainedEntryCapacity(count, collection, limit = maxMp4StructureEntries) {
        if (count >= limit) {
          throw new Mp4ContentError(`${collection} count exceeds entry limit ${limit}`);
        }
      }
      async addTag(id, value, scope) {
        this.assertRetainedEntryCapacity(this.pendingTags.length, "MP4 metadata value", this.maxMetadataEntries);
        this.pendingTags.push({ id, value, scope });
      }
      async parseMetadataKeys(scope, length) {
        if (length < 8) {
          throw new Mp4ContentError("Truncated metadata keys header");
        }
        const data = await this.readToken(new Uint8ArrayType(length));
        if (UINT32_BE.get(data, 0) !== 0) {
          throw new Mp4ContentError("Unsupported metadata keys version or flags");
        }
        const count = UINT32_BE.get(data, 4);
        if (count > this.maxMetadataEntries || count > Math.floor((length - 8) / 8)) {
          throw new Mp4ContentError("Metadata keys count exceeds entry limit or payload bounds");
        }
        const keys = [];
        let offset = 8;
        for (let index = 0; index < count; ++index) {
          if (offset + 8 > length) {
            throw new Mp4ContentError("Truncated metadata key entry");
          }
          const size = UINT32_BE.get(data, offset);
          if (size < 8 || size > length - offset) {
            throw new Mp4ContentError("Invalid metadata key entry size");
          }
          const namespace = new StringType(4, "latin1").get(data, offset + 4);
          keys.push(`${namespace}:${textDecode(data.subarray(offset + 8, offset + size))}`);
          offset += size;
        }
        if (offset !== length) {
          throw new Mp4ContentError("Unexpected bytes after metadata keys");
        }
        if (this.metadataKeys.has(scope)) {
          this.addWarning("Duplicate MP4 metadata keys table; keeping the first table");
        } else {
          this.metadataKeys.set(scope, keys);
        }
      }
      addWarning(message) {
        debug17(`Warning: ${message}`);
        this.metadata.addWarning(message);
      }
      /**
       * Parse data of Meta-item-list-atom (item of 'ilst' atom)
       * @param metaAtom
       * Ref: https://developer.apple.com/library/content/documentation/QuickTime/QTFF/Metadata/Metadata.html#//apple_ref/doc/uid/TP40000939-CH1-SW8
       */
      parseMetadataItemData(metaAtom) {
        let tagKey = metaAtom.header.name;
        let scope = metaAtom.parent;
        while (scope && scope.header.name !== "meta") {
          scope = scope.parent;
        }
        const indexed = scope !== null && tagKey.charCodeAt(0) === 0;
        return metaAtom.readAtoms(this.tokenizer, async (child) => {
          const payLoadLength = child.getPayloadLength();
          switch (child.header.name) {
            case "data":
              return this.parseValueAtom(tagKey, child, scope ?? void 0);
            case "name":
            // name atom (optional)
            case "mean":
            case "rate": {
              const name = await this.readToken(new NameAtom(payLoadLength));
              if (!indexed) {
                tagKey += `:${name.name}`;
              }
              break;
            }
            default: {
              const uint8Array = await this.readToken(new Uint8ArrayType(payLoadLength));
              this.addWarning(`Unsupported meta-item: ${tagKey}[${child.header.name}] => value=${uint8ArrayToHex(uint8Array)} ascii=${textDecode(uint8Array, "ascii")}`);
            }
          }
        }, metaAtom.getPayloadLength());
      }
      async parseValueAtom(tagKey, metaAtom, scope) {
        const length = metaAtom.getPayloadLength();
        if (length < DataAtomHeader.len) {
          throw new Mp4ContentError("Truncated data atom header");
        }
        const header = await this.readToken(DataAtomHeader);
        if (header.type.set !== 0) {
          throw new Mp4ContentError(`Unsupported type-set != 0: ${header.type.set}`);
        }
        const bodyLength = length - DataAtomHeader.len;
        if (this.options.skipCovers && (header.type.type === 13 || header.type.type === 14)) {
          const body = createTokenizerView(this.tokenizer, bodyLength);
          try {
            await body.consumeRemainder();
          } finally {
            await body.close();
          }
          return;
        }
        this.validatePayloadLength(length);
        const dataAtom = { ...header, value: await this.readToken(new Uint8ArrayType(bodyLength)) };
        switch (dataAtom.type.type) {
          case 0:
            switch (tagKey) {
              case "trkn":
              case "disk": {
                const num = UINT8.get(dataAtom.value, 3);
                const of = UINT8.get(dataAtom.value, 5);
                await this.addTag(tagKey, `${num}/${of}`, scope);
                break;
              }
              case "gnre": {
                const genreInt = UINT8.get(dataAtom.value, 1);
                const genreStr = Genres[genreInt - 1];
                await this.addTag(tagKey, genreStr, scope);
                break;
              }
              case "rate": {
                const rate = textDecode(dataAtom.value, "ascii");
                await this.addTag(tagKey, rate, scope);
                break;
              }
              default:
                debug17(`unknown proprietary value type for: ${metaAtom.atomPath}`);
            }
            break;
          case 1:
          // UTF-8: Without any count or NULL terminator
          case 18:
            await this.addTag(tagKey, textDecode(dataAtom.value), scope);
            break;
          case 13:
            await this.addTag(tagKey, {
              format: "image/jpeg",
              data: Uint8Array.from(dataAtom.value)
            }, scope);
            break;
          case 14:
            await this.addTag(tagKey, {
              format: "image/png",
              data: Uint8Array.from(dataAtom.value)
            }, scope);
            break;
          case 21:
            await this.addTag(tagKey, _MP4Parser.read_BE_Integer(dataAtom.value, true), scope);
            break;
          case 22:
            await this.addTag(tagKey, _MP4Parser.read_BE_Integer(dataAtom.value, false), scope);
            break;
          case 65:
            await this.addTag(tagKey, INT8.get(dataAtom.value, 0), scope);
            break;
          case 66:
            await this.addTag(tagKey, INT16_BE.get(dataAtom.value, 0), scope);
            break;
          case 67:
            await this.addTag(tagKey, INT32_BE.get(dataAtom.value, 0), scope);
            break;
          default:
            this.addWarning(`atom key=${tagKey}, has unknown well-known-type (data-type): ${dataAtom.type.type}`);
        }
      }
      getDuration(header) {
        if (header && header.timeScale > 0 && header.duration > 0 && header.duration !== 4294967295 && header.duration !== Number(0xffffffffffffffffn)) {
          return header.duration / header.timeScale;
        }
        return void 0;
      }
      calculateTrackTiming(track) {
        const timeScale = track.media.header?.timeScale;
        track.duration = this.getDuration(track.media.header);
        track.endTime = track.duration;
        let sampleCount = track.timeToSampleTable.reduce((sum, entry) => sum + entry.count, 0);
        let timeUnits = track.timeToSampleTable.reduce((sum, entry) => sum + entry.count * entry.duration, 0);
        const fragments = track.fragmentStatistics;
        if (fragments) {
          const size = (track.sizeInBytes ?? 0) + fragments.size;
          const sizesComplete = (track.sampleCount === 0 || track.sizeInBytes !== void 0) && fragments.sizesComplete;
          sampleCount += fragments.sampleCount;
          if (sizesComplete && Number.isSafeInteger(size)) {
            track.sizeInBytes = size;
          } else {
            track.sizeInBytes = void 0;
          }
          if (fragments.timingComplete && timeScale && fragments.start !== void 0 && Number.isSafeInteger(fragments.end)) {
            timeUnits += fragments.end - fragments.start;
            track.duration = Math.max(track.duration ?? 0, timeUnits / timeScale);
            track.endTime = Math.max(fragments.end / timeScale, track.duration);
          } else {
            timeUnits = 0;
          }
        } else if (track.duration === void 0 && timeScale && timeUnits > 0) {
          track.duration = timeUnits / timeScale;
          track.endTime = track.duration;
        }
        if (timeScale && timeUnits > 0 && sampleCount > 0 && Number.isSafeInteger(sampleCount)) {
          track.frameRate = sampleCount * timeScale / timeUnits;
        }
        if (track.duration === void 0 && this.movieHeader && track.header.duration > 0 && track.header.duration !== 4294967295 && track.header.duration !== Number(0xffffffffffffffffn) && this.movieHeader.timeScale > 0) {
          track.duration = track.header.duration / this.movieHeader.timeScale;
          track.endTime = track.duration;
        }
      }
      aggregateFragment(track, header, run2, decodeTime) {
        if (run2.sampleCount === 0) {
          return;
        }
        const defaults = this.trackDefaults.get(track.header.trackId);
        const fragments = track.fragmentStatistics ??= {
          cursor: track.timeToSampleTable.reduce((sum, entry) => sum + entry.count * entry.duration, 0),
          end: 0,
          sampleCount: 0,
          size: 0,
          timingComplete: true,
          sizesComplete: true
        };
        fragments.cursor = decodeTime ?? fragments.cursor;
        fragments.start = fragments.start === void 0 ? fragments.cursor : Math.min(fragments.start, fragments.cursor);
        const defaultDuration = header.defaultSampleDuration ?? defaults?.duration;
        const defaultSize = header.defaultSampleSize ?? defaults?.size;
        if (run2.flags.sampleDurationPresent) {
          fragments.cursor += run2.duration;
          fragments.timingComplete &&= run2.timingComplete;
        } else if (defaultDuration !== void 0 && defaultDuration > 0) {
          fragments.cursor += defaultDuration * run2.sampleCount;
        } else {
          fragments.timingComplete = false;
        }
        if (run2.flags.sampleSizePresent) {
          fragments.size += run2.size;
        } else if (defaultSize !== void 0) {
          fragments.size += defaultSize * run2.sampleCount;
        } else {
          fragments.sizesComplete = false;
        }
        fragments.sampleCount += run2.sampleCount;
        fragments.end = Math.max(fragments.end, fragments.cursor);
      }
      getTrackInfo(track) {
        const info = {
          id: track.header.trackId,
          flagEnabled: (track.header.flags & 1) !== 0
        };
        switch (track.handler?.handlerType) {
          case "soun":
          case "audi":
            info.type = TrackType.audio;
            break;
          case "vide":
            info.type = TrackType.video;
            break;
          case "text":
          case "sbtl":
          case "subt":
          case "clcp":
            info.type = TrackType.subtitle;
            break;
          case "meta":
          case "mdta":
            info.type = TrackType.metadata;
            break;
          default:
            if (isAudioTrack(track)) {
              info.type = TrackType.audio;
            }
        }
        const mediaHeader = track.media.header;
        if (mediaHeader) {
          if (mediaHeader.timeScale > 0) {
            info.timeBase = { numerator: 1, denominator: mediaHeader.timeScale };
          }
          const letters = [10, 5, 0].map((shift) => mediaHeader.language >> shift & 31);
          if (letters.every((letter) => letter >= 1 && letter <= 26)) {
            info.language = String.fromCharCode(...letters.map((letter) => letter + 96));
          }
        }
        if (track.duration !== void 0) {
          info.duration = track.duration;
        }
        const size = track.sizeInBytes;
        if (size !== void 0 && info.duration && info.duration > 0) {
          info.bitrate = 8 * size / info.duration;
        }
        const ssd = track.soundSampleDescription[0];
        if (ssd) {
          info.codecId = ssd.dataFormat;
          const encoder = ssd.encoder ?? encoderDict[ssd.dataFormat];
          info.codecName = encoder?.format ?? `<${ssd.dataFormat}>`;
          if (info.type === TrackType.audio) {
            if (encoder) {
              info.lossless = !encoder.lossy;
            }
            if (ssd.description) {
              info.audio = {};
              if (ssd.description.sampleRate > 0) {
                info.audio.samplingFrequency = ssd.description.sampleRate;
              }
              if (ssd.description.numAudioChannels > 0) {
                info.audio.channels = ssd.description.numAudioChannels;
              }
              if (ssd.description.sampleSize && ssd.description.sampleSize > 0) {
                info.audio.bitDepth = ssd.description.sampleSize;
              }
            }
          }
        }
        const description = track.sampleDescriptions?.[0]?.description;
        if (info.type === TrackType.video) {
          info.video = {};
          if (track.frameRate !== void 0) {
            info.video.frameRate = track.frameRate;
          }
          if (track.header.displayWidth && track.header.displayHeight) {
            info.video.displayWidth = track.header.displayWidth;
            info.video.displayHeight = track.header.displayHeight;
          }
        }
        if (info.video && description && description.length >= 20) {
          const pixelWidth = UINT16_BE.get(description, 16);
          const pixelHeight = UINT16_BE.get(description, 18);
          if (pixelWidth > 0 && pixelHeight > 0) {
            info.video.pixelWidth = pixelWidth;
            info.video.pixelHeight = pixelHeight;
          }
        }
        return info;
      }
      async parseTrackBox(trakBox) {
        const track = {
          media: {},
          soundSampleDescription: [],
          chunkOffsetTable: [],
          sampleSize: 0,
          sampleCount: 0,
          sampleSizeTable: [],
          sampleToChunkTable: [],
          timeToSampleTable: []
        };
        await trakBox.readAtoms(this.tokenizer, async (child) => {
          const payLoadLength = child.getPayloadLength();
          switch (child.header.name) {
            case "chap": {
              const chap = await this.readToken(new ChapterTrackReferenceBox(payLoadLength, maxMp4StructureEntries));
              track.chapterList = chap;
              break;
            }
            case "tkhd":
              track.header = await this.readToken(new TrackHeaderAtom(payLoadLength));
              break;
            case "hdlr":
              if (child.parent?.header.name !== "mdia" || child.parent.parent !== trakBox) {
                await this.tokenizer.ignore(payLoadLength);
                break;
              }
              track.handler = await this.readToken(new HandlerBox(payLoadLength));
              if (track.handler.handlerType === "audi" || track.handler.handlerType === "soun") {
                this.hasAudioTrack = true;
              } else if (track.handler.handlerType === "vide") {
                this.hasVideoTrack = true;
              }
              break;
            case "mdhd": {
              const mdhd_data = await this.readToken(new MdhdAtom(payLoadLength));
              track.media.header = mdhd_data;
              break;
            }
            case "stco":
            case "co64": {
              const token = child.header.name === "co64" ? new Co64Atom(payLoadLength, maxMp4StructureEntries) : new StcoAtom(payLoadLength, maxMp4StructureEntries);
              const stco = await this.readToken(token);
              track.chunkOffsetTable = stco.entries;
              break;
            }
            case "stsc": {
              const stsc = await this.readToken(new StscAtom(payLoadLength, maxMp4StructureEntries));
              track.sampleToChunkTable = stsc.entries;
              break;
            }
            case "stsd": {
              const stsd = await this.readToken(new StsdAtom(payLoadLength, maxMp4StructureEntries));
              track.sampleDescriptions = stsd.table;
              track.soundSampleDescription = stsd.table.map((dfEntry) => this.parseSoundSampleDescription(dfEntry));
              break;
            }
            case "stts": {
              const stts = await this.readToken(new SttsAtom(payLoadLength, maxMp4StructureEntries));
              track.timeToSampleTable = stts.entries;
              break;
            }
            case "stsz": {
              const stsz = await this.readToken(new StszAtom(payLoadLength, this.options.includeChapters ? this.maxChapterCount : 0));
              track.sampleSize = stsz.sampleSize;
              track.sampleCount = stsz.numberOfEntries;
              track.sampleSizeTable = stsz.entries;
              track.sizeInBytes = stsz.totalSize;
              break;
            }
            case "dinf":
            case "vmhd":
            case "smhd":
              debug17(`Ignoring: ${child.header.name}`);
              await this.tokenizer.ignore(payLoadLength);
              break;
            default: {
              if (child.parent?.header.name === "ilst" || child.parent?.header.name === "<id>" || child.header.name === "keys" && child.parent?.header.name === "meta") {
                await this.handleAtom(child, payLoadLength);
                break;
              }
              debug17(`Unexpected track box: ${child.header.name}`);
              await this.tokenizer.ignore(payLoadLength);
            }
          }
        }, trakBox.getPayloadLength());
        if (track.header) {
          if (!this.tracks.has(track.header.trackId)) {
            this.assertRetainedEntryCapacity(this.tracks.size, "MP4 track");
          }
          this.tracks.set(track.header.trackId, { ...track, header: track.header });
        }
      }
      async parseTrackFragmentBox(trafBox) {
        let tfhd;
        let decodeTime;
        const runs = [];
        let remainingSamples = maxMp4StructureEntries;
        await trafBox.readAtoms(this.tokenizer, async (child) => {
          const length = child.getPayloadLength();
          switch (child.header.name) {
            case "tfhd":
              tfhd = await this.readToken(new TrackFragmentHeaderBox(length));
              break;
            case "tfdt": {
              const data = await this.readToken(new Uint8ArrayType(length));
              if (length < 4 || data[0] === 0 && length < 8 || data[0] === 1 && length < 12) {
                throw new Mp4ContentError("Truncated tfdt box");
              }
              if (data[0] === 0) {
                decodeTime = UINT32_BE.get(data, 4);
              } else if (data[0] === 1) {
                decodeTime = Number(UINT64_BE.get(data, 4));
              } else {
                throw new Mp4ContentError("Invalid tfdt version");
              }
              if (!Number.isSafeInteger(decodeTime)) {
                throw new Mp4ContentError("Unsafe tfdt decode time");
              }
              break;
            }
            case "trun": {
              const run2 = await this.readToken(new TrackRunBox(length, remainingSamples));
              remainingSamples -= run2.explicitSampleCount;
              runs.push(run2);
              break;
            }
            default:
              await this.tokenizer.ignore(length);
          }
        }, trafBox.getPayloadLength());
        if (tfhd) {
          const track = this.tracks.get(tfhd.trackId);
          for (const run2 of runs) {
            if (track) {
              this.aggregateFragment(track, tfhd, run2, decodeTime);
            }
            decodeTime = void 0;
          }
        }
      }
      atomParsers = {
        /**
         * Parse movie header (mvhd) atom
         * Ref: https://developer.apple.com/library/archive/documentation/QuickTime/QTFF/QTFFChap2/qtff2.html#//apple_ref/doc/uid/TP40000939-CH204-56313
         */
        mvhd: async (len) => {
          const mvhd = await this.readToken(new MvhdAtom(len));
          this.movieHeader = mvhd;
          this.metadata.setFormat("creationTime", mvhd.creationTime);
          this.metadata.setFormat("modificationTime", mvhd.modificationTime);
        },
        chpl: async (len) => {
          if (this.options.includeChapters) {
            const token = new ChapterListAtom(len, this.maxChapterCount, () => {
              this.addWarning(`Chapter count exceeds the ${this.maxChapterCount} chapter limit`);
            });
            this.neroChapters = await this.readToken(token);
            this.neroChaptersComplete = token.isComplete;
          } else {
            await this.tokenizer.ignore(len);
          }
        },
        trex: async (len) => {
          const data = await this.readToken(new Uint8ArrayType(len));
          if (len < 24) {
            throw new Mp4ContentError("Truncated trex box");
          }
          const trackId = UINT32_BE.get(data, 4);
          if (!this.trackDefaults.has(trackId)) {
            this.assertRetainedEntryCapacity(this.trackDefaults.size, "MP4 track-default");
          }
          this.trackDefaults.set(trackId, {
            duration: UINT32_BE.get(data, 12),
            size: UINT32_BE.get(data, 16)
          });
        },
        /**
         * Parse mdat atom.
         * Will scan for chapters
         */
        mdat: async (len) => {
          const range = { offset: this.tokenizer.position, end: this.tokenizer.position + len };
          if (this.options.includeChapters) {
            if (supportsSeeking(this.tokenizer)) {
              this.assertRetainedEntryCapacity(this.mediaDataRanges.length, "MP4 media-data range");
              this.mediaDataRanges.push(range);
            } else {
              await this.parseChapters([range], true);
            }
          }
          await this.tokenizer.ignore(range.end - this.tokenizer.position);
        },
        ftyp: async (len) => {
          if (len < 8 || len % ftyp.len !== 0) {
            throw new Mp4ContentError(`Invalid ftyp payload length: ${len}`);
          }
          const typeCount = len / ftyp.len;
          if (typeCount > maxMp4StructureEntries) {
            throw new Mp4ContentError(`ftyp entry count ${typeCount} exceeds entry limit ${maxMp4StructureEntries}`);
          }
          const types = [];
          while (len > 0) {
            const ftype = await this.readToken(ftyp);
            len -= ftyp.len;
            const value = ftype.type.replace(/\W/g, "");
            if (value.length > 0) {
              types.push(value);
            }
          }
          debug17(`ftyp: ${types.join("/")}`);
          const x = [...new Set(types)].join("/");
          this.metadata.setFormat("container", x);
        },
        date: async (len) => {
          const date = await this.readToken(new StringType(len, "utf-8"));
          await this.addTag("date", date);
        }
      };
      /**
       * @param sampleDescription
       * Ref: https://developer.apple.com/library/archive/documentation/QuickTime/QTFF/QTFFChap3/qtff3.html#//apple_ref/doc/uid/TP40000939-CH205-128916
       */
      parseSoundSampleDescription(sampleDescription) {
        const ssd = {
          dataFormat: sampleDescription.dataFormat,
          dataReferenceIndex: sampleDescription.dataReferenceIndex
        };
        let offset = 0;
        const { description } = sampleDescription;
        if (description && description.length >= SoundSampleDescriptionVersion.len) {
          const version = SoundSampleDescriptionVersion.get(description, offset);
          offset += SoundSampleDescriptionVersion.len;
          if (version.version === 0 || version.version === 1) {
            if (description.length >= offset + SoundSampleDescriptionV0.len) {
              ssd.description = SoundSampleDescriptionV0.get(description, offset);
              if (ssd.dataFormat === "mp4a") {
                const childOffset = offset + SoundSampleDescriptionV0.len + (version.version === 1 ? 16 : 0);
                if (childOffset > description.length) {
                  throw new Mp4ContentError("Truncated mp4a sound sample description");
                }
                const audioConfig = this.readAudioConfig(description, childOffset);
                if (audioConfig?.objectType === 36) {
                  ssd.encoder = { format: "MPEG-4/ALS", lossy: false };
                }
                if (audioConfig?.objectType === 42) {
                  ssd.codecProfile = "xHE-AAC";
                }
                if (audioConfig?.channels) {
                  ssd.description.numAudioChannels = audioConfig.channels;
                }
              }
            } else {
              debug17(`Warning: sound-sample-description too short: ${description.length} bytes`);
            }
          } else {
            debug17(`Warning: sound-sample-description ${version} not implemented`);
          }
        }
        return ssd;
      }
      /** Read codec configuration only inside the bounded AudioSampleEntry child boxes. */
      readAudioConfig(data, offset) {
        while (offset < data.length) {
          this.reserveAtom();
          if (data.length - offset < 8) {
            throw new Mp4ContentError("Truncated mp4a child box header");
          }
          let size = UINT32_BE.get(data, offset);
          const name = Header3.get(data, offset).name;
          let headerSize = 8;
          if (size === 1) {
            if (data.length - offset < 16) {
              throw new Mp4ContentError("Truncated mp4a extended child box header");
            }
            const extendedSize = UINT64_BE.get(data, offset + 8);
            if (extendedSize > BigInt(data.length - offset)) {
              throw new Mp4ContentError("mp4a child box exceeds sample entry");
            }
            size = Number(extendedSize);
            headerSize = 16;
          } else if (size === 0) {
            size = data.length - offset;
          }
          if (size < headerSize || size > data.length - offset) {
            throw new Mp4ContentError("Invalid mp4a child box size");
          }
          if (name === "esds") {
            return this.readEsdsAudioConfig(data.subarray(offset + headerSize, offset + size));
          }
          offset += size;
        }
      }
      /** ISO/IEC 14496-1 descriptor sizes have at most four base-128 bytes. */
      *readDescriptors(data, offset) {
        while (offset < data.length) {
          this.reserveAtom();
          const tag = data[offset++];
          let size = 0;
          for (let i = 0; ; i++) {
            if (offset >= data.length || i === 4) {
              throw new Mp4ContentError("Truncated or invalid MPEG-4 descriptor length");
            }
            const byte = data[offset++];
            size = size << 7 | byte & 127;
            if (!(byte & 128)) {
              break;
            }
          }
          if (size > data.length - offset) {
            throw new Mp4ContentError("MPEG-4 descriptor exceeds its parent");
          }
          yield { tag, body: data.subarray(offset, offset + size) };
          offset += size;
        }
      }
      readEsdsAudioConfig(data) {
        if (data.length < 4) {
          throw new Mp4ContentError("Truncated esds full-box header");
        }
        for (const es of this.readDescriptors(data, 4)) {
          if (es.tag !== 3) {
            continue;
          }
          if (es.body.length < 3) {
            throw new Mp4ContentError("Truncated ES descriptor");
          }
          const flags = es.body[2];
          let offset = 3 + (flags & 128 ? 2 : 0);
          if (flags & 64) {
            if (offset >= es.body.length) {
              throw new Mp4ContentError("Truncated ES URL length");
            }
            offset += 1 + es.body[offset];
          }
          offset += flags & 32 ? 2 : 0;
          if (offset > es.body.length) {
            throw new Mp4ContentError("Truncated optional ES descriptor fields");
          }
          for (const decoder of this.readDescriptors(es.body, offset)) {
            if (decoder.tag !== 4) {
              continue;
            }
            if (decoder.body.length < 13) {
              throw new Mp4ContentError("Truncated decoder configuration");
            }
            if (decoder.body[0] !== 64 || decoder.body[1] >>> 2 !== 5) {
              continue;
            }
            for (const specific of this.readDescriptors(decoder.body, 13)) {
              if (specific.tag !== 5) {
                continue;
              }
              if (specific.body.length === 0 || specific.body[0] >>> 3 === 31 && specific.body.length < 2) {
                throw new Mp4ContentError("Truncated AudioSpecificConfig object type");
              }
              const type = specific.body[0] >>> 3;
              if (type === 31) {
                return { objectType: 32 + ((specific.body[0] & 7) << 3) + (specific.body[1] >>> 5) };
              }
              return { objectType: type, channels: readAacLcChannels(type, specific.body) };
            }
          }
        }
      }
      async parseChapters(mediaDataRanges, forwardOnly = false) {
        for (const track of this.tracks.values()) {
          for (const id of track.chapterList ?? []) {
            const chapterTrack = this.tracks.get(id);
            if (!chapterTrack || chapterTrack === track || chapterTrack.handler && !["text", "sbtl"].includes(chapterTrack.handler.handlerType)) {
              continue;
            }
            try {
              await this.parseChapterTrack(chapterTrack, track, mediaDataRanges, forwardOnly);
            } catch (error) {
              if (this.neroChapters.length === 0 || !(error instanceof Mp4ContentError)) {
                throw error;
              }
              this.streamedChapterCount = void 0;
              this.streamedChapters.clear();
              this.addWarning(`Cannot read chapter track: ${error.message}`);
            }
            return;
          }
        }
      }
      async parseChapterTrack(chapterTrack, track, mediaDataRanges, forwardOnly) {
        const timeScale = chapterTrack.media.header?.timeScale;
        if (timeScale === void 0 || timeScale <= 0) {
          throw new Mp4ContentError("Invalid chapter track timescale");
        }
        const sampleCount = Math.min(chapterTrack.sampleCount, this.maxChapterCount);
        if (chapterTrack.sampleCount > this.maxChapterCount) {
          this.addWarning(`Chapter count exceeds the ${this.maxChapterCount} chapter limit`);
        }
        if (forwardOnly) {
          this.streamedChapterCount = sampleCount;
        }
        const chapters = [];
        let sampleIndex = 0;
        let timeRun = 0;
        let samplesInTimeRun = chapterTrack.timeToSampleTable[0]?.count ?? 0;
        let start = 0;
        const chunkRuns = chapterTrack.sampleToChunkTable;
        for (let run2 = 0; run2 < chunkRuns.length && sampleIndex < sampleCount; ++run2) {
          const { firstChunk, samplesPerChunk } = chunkRuns[run2];
          const nextFirstChunk = chunkRuns[run2 + 1]?.firstChunk ?? chapterTrack.chunkOffsetTable.length + 1;
          if (run2 === 0 && firstChunk !== 1 || firstChunk < 1 || samplesPerChunk === 0 || nextFirstChunk <= firstChunk || nextFirstChunk > chapterTrack.chunkOffsetTable.length + 1) {
            throw new Mp4ContentError("Invalid chapter sample-to-chunk table");
          }
          for (let chunk = firstChunk - 1; chunk < nextFirstChunk - 1 && sampleIndex < sampleCount; ++chunk) {
            let offset = chapterTrack.chunkOffsetTable[chunk];
            for (let sample = 0; sample < samplesPerChunk && sampleIndex < sampleCount; ++sample) {
              while (samplesInTimeRun === 0 && timeRun < chapterTrack.timeToSampleTable.length) {
                samplesInTimeRun = chapterTrack.timeToSampleTable[++timeRun]?.count ?? 0;
              }
              const timing = chapterTrack.timeToSampleTable[timeRun];
              if (!timing) {
                throw new Mp4ContentError("Missing chapter sample timing");
              }
              const end = start + timing.duration;
              if (!Number.isSafeInteger(end)) {
                throw new Mp4ContentError("Chapter end exceeds Number.MAX_SAFE_INTEGER");
              }
              const size = chapterTrack.sampleSize || chapterTrack.sampleSizeTable[sampleIndex];
              const deferred = forwardOnly && (this.streamedChapters.has(sampleIndex) || offset >= mediaDataRanges[0].end);
              if (!deferred) {
                if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) || size < 0 || !mediaDataRanges.some((range) => offset >= range.offset && size <= range.end - offset)) {
                  throw new Mp4ContentError("Chapter chunk exceeding media data bounds");
                }
                if (forwardOnly && offset < this.tokenizer.position) {
                  throw new Mp4ContentError("Chapter chunk exceeding media data bounds");
                }
                const title = size < 2 || size > maxChapterTitleBytes ? "" : await this.readToken(new ChapterText(size), offset);
                const chapter = {
                  title,
                  timeScale,
                  start,
                  end
                };
                if (track.chunkOffsetTable.length > 0 && track.sampleToChunkTable.length > 0 && track.timeToSampleTable.length > 0) {
                  track.chapterSampleLookup ??= this.createSampleOffsetLookup(track);
                  chapter.sampleOffset = track.chapterSampleLookup(offset + size);
                }
                if (forwardOnly) {
                  this.streamedChapters.set(sampleIndex, chapter);
                } else {
                  chapters.push(chapter);
                }
              }
              offset += size;
              start = end;
              --samplesInTimeRun;
              ++sampleIndex;
            }
          }
        }
        if (sampleIndex < sampleCount) {
          throw new Mp4ContentError("Missing chapter sample-to-chunk entries");
        }
        if (!forwardOnly) {
          this.metadata.setFormat("chapters", chapters);
        } else if (this.streamedChapters.size === sampleCount) {
          this.metadata.setFormat("chapters", [...this.streamedChapters].sort(([left], [right]) => left - right).map(([, chapter]) => chapter));
        }
      }
      /** Advance across monotone queries; restart for backward queries without sorting file tables. */
      createSampleOffsetLookup(track) {
        let previousChunk = 0;
        for (const entry of track.sampleToChunkTable) {
          if (previousChunk === 0 && entry.firstChunk !== 1 || entry.firstChunk <= previousChunk || entry.samplesPerChunk === 0) {
            throw new Mp4ContentError("Invalid audio sample-to-chunk table");
          }
          previousChunk = entry.firstChunk;
        }
        let chunkIndex = 0;
        let chunkId = 1;
        let chunkRun = 0;
        let timingIndex = 0;
        let remainingSamples = 0;
        let sampleDuration = 0;
        let totalDuration = 0;
        let previousOffset = Number.NEGATIVE_INFINITY;
        return (chapterOffset) => {
          if (chapterOffset < previousOffset) {
            chunkIndex = chunkRun = timingIndex = remainingSamples = sampleDuration = totalDuration = 0;
            chunkId = 1;
          }
          previousOffset = chapterOffset;
          while (chunkIndex < track.chunkOffsetTable.length && track.chunkOffsetTable[chunkIndex] < chapterOffset) {
            ++chunkIndex;
          }
          const targetChunk = chunkIndex + 1;
          for (; chunkId < targetChunk; ++chunkId) {
            while (track.sampleToChunkTable[chunkRun + 1]?.firstChunk <= chunkId) {
              ++chunkRun;
            }
            let samplesPerChunk = track.sampleToChunkTable[chunkRun].samplesPerChunk;
            while (samplesPerChunk > 0) {
              while (remainingSamples === 0) {
                const timing = track.timeToSampleTable[timingIndex++];
                if (!timing) {
                  throw new Mp4ContentError("Missing audio sample timing for chapter offset");
                }
                remainingSamples = timing.count;
                sampleDuration = timing.duration;
              }
              const samples = Math.min(remainingSamples, samplesPerChunk);
              totalDuration += samples * sampleDuration;
              if (!Number.isSafeInteger(totalDuration)) {
                throw new Mp4ContentError("Unsafe audio sample timing for chapter offset");
              }
              remainingSamples -= samples;
              samplesPerChunk -= samples;
            }
          }
          return totalDuration;
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/mp4/Mp4Loader.js
var mp4ParserLoader;
var init_Mp4Loader = __esm({
  "node_modules/music-metadata/lib/mp4/Mp4Loader.js"() {
    mp4ParserLoader = {
      parserType: "mp4",
      extensions: [".mp4", ".m4a", ".m4b", ".m4pa", ".m4v", ".m4r", ".3gp", ".mov", ".movie", ".qt"],
      mimeTypes: ["audio/mp4", "audio/m4a", "video/m4v", "video/mp4", "video/quicktime"],
      async load() {
        return (await Promise.resolve().then(() => (init_MP4Parser(), MP4Parser_exports))).MP4Parser;
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/AdtsFrameHeader.js
var AdtsFrameHeader;
var init_AdtsFrameHeader = __esm({
  "node_modules/music-metadata/lib/mpeg/AdtsFrameHeader.js"() {
    init_Util();
    AdtsFrameHeader = class _AdtsFrameHeader {
      static profiles = ["AAC Main", "AAC LC", "AAC SSR", "AAC LTP"];
      static samplingRates = [
        96e3,
        88200,
        64e3,
        48e3,
        44100,
        32e3,
        24e3,
        22050,
        16e3,
        12e3,
        11025,
        8e3,
        7350,
        null,
        // Reserved index 13
        null,
        // Reserved index 14
        null
        // Escape index 15
      ];
      static channelCounts = [void 0, 1, 2, 3, 4, 5, 6, 8];
      container;
      codec = "AAC";
      codecProfile;
      samplingRate;
      numberOfChannels;
      frameLength;
      headerLength;
      static matches(buf) {
        return (buf[1] & 22) === 16;
      }
      constructor(buf) {
        this.headerLength = (buf[1] & 1) === 0 ? 9 : 7;
        this.container = `ADTS/MPEG-${isBitSet(buf, 1, 4) ? 2 : 4}`;
        this.codecProfile = _AdtsFrameHeader.profiles[getBitAllignedNumber(buf, 2, 0, 2)];
        this.samplingRate = _AdtsFrameHeader.samplingRates[getBitAllignedNumber(buf, 2, 2, 4)];
        this.numberOfChannels = _AdtsFrameHeader.channelCounts[getBitAllignedNumber(buf, 2, 7, 3)];
        this.frameLength = getBitAllignedNumber(buf, 3, 6, 2) << 11;
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/MpegFrameHeader.js
var MpegContentError, MpegFrameHeader;
var init_MpegFrameHeader = __esm({
  "node_modules/music-metadata/lib/mpeg/MpegFrameHeader.js"() {
    init_Util();
    init_ParseError();
    MpegContentError = class extends makeUnexpectedFileContentError("MPEG") {
    };
    MpegFrameHeader = class _MpegFrameHeader {
      static len = 4;
      static versions = [2.5, null, 2, 1];
      static layers = [0, 3, 2, 1];
      static sideInfoLengths = [
        [17, 32],
        [9, 17]
      ];
      static bitrates = {
        1: { 11: 32, 12: 32, 13: 32, 21: 32, 22: 8, 23: 8 },
        2: { 11: 64, 12: 48, 13: 40, 21: 48, 22: 16, 23: 16 },
        3: { 11: 96, 12: 56, 13: 48, 21: 56, 22: 24, 23: 24 },
        4: { 11: 128, 12: 64, 13: 56, 21: 64, 22: 32, 23: 32 },
        5: { 11: 160, 12: 80, 13: 64, 21: 80, 22: 40, 23: 40 },
        6: { 11: 192, 12: 96, 13: 80, 21: 96, 22: 48, 23: 48 },
        7: { 11: 224, 12: 112, 13: 96, 21: 112, 22: 56, 23: 56 },
        8: { 11: 256, 12: 128, 13: 112, 21: 128, 22: 64, 23: 64 },
        9: { 11: 288, 12: 160, 13: 128, 21: 144, 22: 80, 23: 80 },
        10: { 11: 320, 12: 192, 13: 160, 21: 160, 22: 96, 23: 96 },
        11: { 11: 352, 12: 224, 13: 192, 21: 176, 22: 112, 23: 112 },
        12: { 11: 384, 12: 256, 13: 224, 21: 192, 22: 128, 23: 128 },
        13: { 11: 416, 12: 320, 13: 256, 21: 224, 22: 144, 23: 144 },
        14: { 11: 448, 12: 384, 13: 320, 21: 256, 22: 160, 23: 160 }
      };
      static samplingRates = {
        1: { 0: 44100, 1: 48e3, 2: 32e3 },
        2: { 0: 22050, 1: 24e3, 2: 16e3 },
        2.5: { 0: 11025, 1: 12e3, 2: 8e3 }
      };
      static samplesInFrameTable = [
        /* Layer   I    II   III */
        [0, 384, 1152, 1152],
        // MPEG-1
        [0, 384, 1152, 576]
        // MPEG-2/2.5
      ];
      container = "MPEG";
      codec;
      layer;
      isProtectedByCRC;
      bitrate;
      samplingRate;
      numberOfChannels;
      samplesPerFrame;
      frameSize;
      sideInfoLength;
      constructor(buf) {
        const version = _MpegFrameHeader.versions[getBitAllignedNumber(buf, 1, 3, 2)];
        if (version === null) {
          throw new MpegContentError("Cannot determine bit-rate");
        }
        this.layer = _MpegFrameHeader.layers[getBitAllignedNumber(buf, 1, 5, 2)];
        this.isProtectedByCRC = !isBitSet(buf, 1, 7);
        const bitrateIndex = getBitAllignedNumber(buf, 2, 0, 4);
        const samplingRateIndex = getBitAllignedNumber(buf, 2, 4, 2);
        const padding = isBitSet(buf, 2, 6);
        this.numberOfChannels = getBitAllignedNumber(buf, 3, 0, 2) === 3 ? 1 : 2;
        this.codec = `MPEG ${version} Layer ${this.layer}`;
        const bitrate = _MpegFrameHeader.bitrates[bitrateIndex]?.[10 * Math.floor(version) + this.layer];
        if (!bitrate) {
          throw new MpegContentError("Cannot determine bit-rate");
        }
        this.bitrate = bitrate * 1e3;
        const samplingRate = _MpegFrameHeader.samplingRates[version][samplingRateIndex];
        if (samplingRate == null) {
          throw new MpegContentError("Cannot determine sampling-rate");
        }
        this.samplingRate = samplingRate;
        this.samplesPerFrame = _MpegFrameHeader.samplesInFrameTable[version === 1 ? 0 : 1][this.layer];
        const slotSize = this.layer === 1 ? 4 : 1;
        this.frameSize = Math.floor(this.samplesPerFrame / 8 * this.bitrate / samplingRate + (padding ? slotSize : 0));
        this.sideInfoLength = this.layer !== 3 ? 2 : _MpegFrameHeader.sideInfoLengths[version === 1 ? 0 : 1][this.numberOfChannels === 1 ? 0 : 1];
      }
    };
  }
});

// node_modules/music-metadata/lib/common/TokenizerCache.js
var randomAccessBufferSize, streamBufferSize, TokenizerCache;
var init_TokenizerCache = __esm({
  "node_modules/music-metadata/lib/common/TokenizerCache.js"() {
    init_lib();
    randomAccessBufferSize = 16384;
    streamBufferSize = 1024;
    TokenizerCache = class {
      tokenizer;
      buffer;
      length = 0;
      start = 0;
      validatedTokenLengths = /* @__PURE__ */ new Set();
      constructor(tokenizer) {
        this.tokenizer = tokenizer;
        this.buffer = new Uint8Array(isRandomAccessTokenizer(tokenizer) ? randomAccessBufferSize : streamBufferSize);
      }
      get fileInfo() {
        return this.tokenizer.fileInfo;
      }
      get position() {
        return this.tokenizer.position;
      }
      async refresh() {
        this.length = 0;
        this.start = this.tokenizer.position;
        this.length = await this.tokenizer.peekBuffer(this.buffer, { mayBeLess: true });
      }
      cachedOffset(length) {
        const offset = this.tokenizer.position - this.start;
        return Number.isSafeInteger(length) && length >= 0 && offset >= 0 && offset + length <= this.length ? offset : void 0;
      }
      async peekBuffer(buffer, options) {
        const length = options?.length ?? buffer.length;
        const offset = this.cachedOffset(length);
        if (offset === void 0 || options?.position !== void 0 && options.position !== this.tokenizer.position) {
          return this.tokenizer.peekBuffer(buffer, options);
        }
        buffer.set(this.buffer.subarray(offset, offset + length));
        return length;
      }
      async readBuffer(buffer, options) {
        const length = options?.length ?? buffer.length;
        const offset = this.cachedOffset(length);
        const size = this.tokenizer.fileInfo.size;
        if (offset === void 0 || options?.position !== void 0 && options.position !== this.tokenizer.position || size !== void 0 && this.tokenizer.position + length > size) {
          return this.tokenizer.readBuffer(buffer, options);
        }
        buffer.set(this.buffer.subarray(offset, offset + length));
        await this.consume(length);
        return length;
      }
      async peekToken(token, position, _maybeless) {
        const offset = this.tokenOffset(token.len);
        if (offset === void 0 || position != null && position !== this.tokenizer.position) {
          const value = await this.tokenizer.peekToken(token, position);
          this.validatedTokenLengths.add(token.len);
          return value;
        }
        return token.get(this.buffer.slice(offset, offset + token.len), 0);
      }
      async readToken(token, position) {
        const offset = this.tokenOffset(token.len);
        if (offset === void 0 || position !== void 0 && position !== this.tokenizer.position) {
          const value = await this.tokenizer.readToken(token, position);
          this.validatedTokenLengths.add(token.len);
          return value;
        }
        await this.consume(token.len);
        return token.get(this.buffer.slice(offset, offset + token.len), 0);
      }
      peekNumber(token) {
        return this.tokenizer.peekNumber(token);
      }
      readNumber(token) {
        return this.tokenizer.readNumber(token);
      }
      tokenOffset(length) {
        if (!this.validatedTokenLengths.has(length)) {
          return void 0;
        }
        const size = this.tokenizer.fileInfo.size;
        return size !== void 0 && this.tokenizer.position + length > size ? void 0 : this.cachedOffset(length);
      }
      ignore(length) {
        return this.tokenizer.ignore(length);
      }
      setPosition(position) {
        const tokenizer = this.tokenizer;
        if (!isRandomAccessTokenizer(tokenizer)) {
          throw new Error("Tokenizer does not support random access");
        }
        tokenizer.setPosition(position);
      }
      supportsRandomAccess() {
        return this.tokenizer.supportsRandomAccess();
      }
      close() {
        return this.tokenizer.close();
      }
      abort() {
        return this.tokenizer.abort();
      }
      async consume(length) {
        if (await this.tokenizer.ignore(length) !== length) {
          throw new EndOfStreamError();
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/MpegFrameReader.js
var MpegFrameReader;
var init_MpegFrameReader = __esm({
  "node_modules/music-metadata/lib/mpeg/MpegFrameReader.js"() {
    init_TokenizerCache();
    MpegFrameReader = class extends TokenizerCache {
      /** The lookahead from `skip` bytes after the current position, empty when that is not in it. */
      ahead(skip) {
        const offset = this.cachedOffset(skip);
        return this.buffer.subarray(offset === void 0 ? this.length : offset + skip, this.length);
      }
      syncBuffer() {
        const offset = this.cachedOffset(164);
        if (offset !== void 0 && this.buffer[offset] === 255 && (this.buffer[offset + 1] & 224) === 224) {
          return this.buffer.subarray(offset, this.length);
        }
        return void 0;
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/ReplayGainDataFormat.js
var ReplayGain;
var init_ReplayGainDataFormat = __esm({
  "node_modules/music-metadata/lib/mpeg/ReplayGainDataFormat.js"() {
    init_Util();
    ReplayGain = {
      len: 2,
      get: (buf, off) => {
        const gain_type = getBitAllignedNumber(buf, off, 0, 3);
        const sign = getBitAllignedNumber(buf, off, 6, 1);
        const gain_adj = getBitAllignedNumber(buf, off, 7, 9) / 10;
        if (gain_type > 0) {
          return {
            type: getBitAllignedNumber(buf, off, 0, 3),
            origin: getBitAllignedNumber(buf, off, 3, 3),
            adjustment: sign ? -gain_adj : gain_adj
          };
        }
        return void 0;
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/ExtendedLameHeader.js
var ExtendedLameHeader;
var init_ExtendedLameHeader = __esm({
  "node_modules/music-metadata/lib/mpeg/ExtendedLameHeader.js"() {
    init_lib3();
    init_Util();
    init_ReplayGainDataFormat();
    ExtendedLameHeader = {
      len: 27,
      get: (buf, off) => {
        const track_peak = UINT32_BE.get(buf, off + 2);
        return {
          revision: getBitAllignedNumber(buf, off, 0, 4),
          vbr_method: getBitAllignedNumber(buf, off, 4, 4),
          lowpass_filter: 100 * UINT8.get(buf, off + 1),
          track_peak: track_peak === 0 ? null : track_peak / 2 ** 23,
          track_gain: ReplayGain.get(buf, 6),
          album_gain: ReplayGain.get(buf, 8),
          music_length: UINT32_BE.get(buf, off + 20),
          music_crc: UINT8.get(buf, off + 24),
          header_crc: UINT16_BE.get(buf, off + 24)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/XingTag.js
async function readXingHeader(tokenizer) {
  const flags = await tokenizer.readToken(XingHeaderFlags);
  const xingInfoTag = { numFrames: null, streamSize: null, vbrScale: null };
  if (flags.frames) {
    xingInfoTag.numFrames = await tokenizer.readToken(UINT32_BE);
  }
  if (flags.bytes) {
    xingInfoTag.streamSize = await tokenizer.readToken(UINT32_BE);
  }
  if (flags.toc) {
    xingInfoTag.toc = new Uint8Array(100);
    await tokenizer.readBuffer(xingInfoTag.toc);
  }
  if (flags.vbrScale) {
    xingInfoTag.vbrScale = await tokenizer.readToken(UINT32_BE);
  }
  const lameTag = await tokenizer.peekToken(new StringType(4, "ascii"));
  if (lameTag === "LAME") {
    await tokenizer.ignore(4);
    xingInfoTag.lame = {
      version: await tokenizer.readToken(new StringType(5, "ascii"))
    };
    const match = xingInfoTag.lame.version.match(/\d+.\d+/g);
    if (match !== null) {
      const majorMinorVersion = match[0];
      const version = majorMinorVersion.split(".").map((n) => Number.parseInt(n, 10));
      if (version[0] >= 3 && version[1] >= 90) {
        xingInfoTag.lame.extended = await tokenizer.readToken(ExtendedLameHeader);
      }
    }
  }
  return xingInfoTag;
}
var InfoTagHeaderTag, LameEncoderVersion, XingHeaderFlags;
var init_XingTag = __esm({
  "node_modules/music-metadata/lib/mpeg/XingTag.js"() {
    init_lib3();
    init_Util();
    init_ExtendedLameHeader();
    InfoTagHeaderTag = new StringType(4, "ascii");
    LameEncoderVersion = new StringType(6, "ascii");
    XingHeaderFlags = {
      len: 4,
      get: (buf, off) => {
        return {
          frames: isBitSet(buf, off, 31),
          bytes: isBitSet(buf, off, 30),
          toc: isBitSet(buf, off, 29),
          vbrScale: isBitSet(buf, off, 28)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/MpegParser.js
var MpegParser_exports = {};
__export(MpegParser_exports, {
  MpegContentError: () => MpegContentError,
  MpegParser: () => MpegParser
});
function getVbrCodecProfile(vbrScale) {
  return `V${Math.floor((100 - vbrScale) / 10)}`;
}
var import_debug18, debug18, countBufferSize, MpegParser;
var init_MpegParser = __esm({
  "node_modules/music-metadata/lib/mpeg/MpegParser.js"() {
    import_debug18 = __toESM(require_src(), 1);
    init_lib();
    init_Util();
    init_AbstractID3v1Parser();
    init_ID3v1Parser();
    init_AdtsFrameHeader();
    init_MpegFrameHeader();
    init_MpegFrameReader();
    init_XingTag();
    init_MpegFrameHeader();
    debug18 = (0, import_debug18.default)("music-metadata:parser:mpeg");
    countBufferSize = 65536;
    MpegParser = class extends AbstractID3v1Parser {
      frameCount = 0;
      syncFrameCount = -1;
      totalDataLength = 0;
      audioFrameHeader;
      firstBitrate;
      constantBitrate = true;
      offset = 0;
      frameSize = 0;
      audioEnd;
      calculateEofDuration = false;
      countBuffer;
      countRetry = 0;
      samplesPerFrame = null;
      frameHeaderBuffer = new Uint8Array(MpegFrameHeader.len);
      frameHeaderTail = this.frameHeaderBuffer.subarray(1);
      adtsHeaderBuffer = new Uint8Array(3);
      sideInfoBuffer = new Uint8Array(32);
      // Maximum side information size (MPEG-1 stereo).
      /**
       * Number of bytes already parsed since beginning of stream / file
       */
      mpegOffset = null;
      frameReader = new MpegFrameReader(this.tokenizer);
      /**
       * Parse the audio payload.
       */
      async parseAudioData() {
        this.metadata.setFormat("lossless", false);
        this.metadata.setAudioOnly();
        if (this.options.duration && isRandomAccessTokenizer(this.tokenizer)) {
          const hasTrailer = this.options.hasID3v1 ?? await hasID3v1Header(this.tokenizer);
          this.audioEnd = this.tokenizer.fileInfo.size - (hasTrailer ? id3v1TagLength : 0);
        }
        try {
          let quit = false;
          while (!quit) {
            await this.sync();
            quit = await this.parseFrameHeader();
            if (!quit && this.calculateEofDuration && this.frameCount >= 4) {
              if (this.countRetry > 0) {
                --this.countRetry;
              } else if (!await this.countFrames()) {
                this.countRetry = 4;
              }
            }
          }
        } catch (err) {
          if (err instanceof EndOfStreamError) {
            debug18("End-of-stream");
            if (this.calculateEofDuration) {
              if (this.samplesPerFrame !== null) {
                const numberOfSamples = this.frameCount * this.samplesPerFrame;
                this.metadata.setFormat("numberOfSamples", numberOfSamples);
                if (this.metadata.format.sampleRate) {
                  const duration = numberOfSamples / this.metadata.format.sampleRate;
                  debug18(`Calculate duration at EOF: ${duration} sec.`, duration);
                  this.metadata.setFormat("duration", duration);
                }
              }
            }
          } else {
            throw err;
          }
        }
      }
      /**
       * Called after file has been fully parsed, this allows, if present, to exclude the ID3v1.1 header length
       */
      finalize() {
        const format = this.metadata.format;
        const hasID3v1 = !!this.metadata.native.ID3v1;
        if (this.mpegOffset !== null) {
          if (format.duration && this.tokenizer.fileInfo.size) {
            const mpegSize = this.tokenizer.fileInfo.size - this.mpegOffset - (hasID3v1 ? id3v1TagLength : 0);
            if (format.codecProfile && format.codecProfile[0] === "V") {
              this.metadata.setFormat("bitrate", mpegSize * 8 / format.duration);
            }
          }
          if (this.tokenizer.fileInfo.size && format.codecProfile === "CBR" && !this.calculateEofDuration) {
            const mpegSize = this.tokenizer.fileInfo.size - this.mpegOffset - (hasID3v1 ? id3v1TagLength : 0);
            if (this.samplesPerFrame !== null && format.bitrate && format.sampleRate) {
              const frameCount = Math.round(mpegSize * 8 * format.sampleRate / (format.bitrate * this.samplesPerFrame));
              const numberOfSamples = frameCount * this.samplesPerFrame;
              this.metadata.setFormat("numberOfSamples", numberOfSamples);
              if (!format.duration) {
                const duration = numberOfSamples / format.sampleRate;
                debug18("Calculate CBR duration based on file size: %s", duration);
                this.metadata.setFormat("duration", duration);
              }
            }
          }
        }
      }
      /**
       * Count the frames which are completely within a lookahead, without waiting on the source for each of them.
       * Anything else, like junk between frames or the tail of the file, is left to the frame by frame parsing.
       * @return Whether a frame was counted
       */
      async countFrames() {
        this.countBuffer ??= new Uint8Array(isRandomAccessTokenizer(this.tokenizer) ? countBufferSize : this.frameReader.buffer.length);
        const buffer = this.countBuffer;
        let counted = false;
        while (true) {
          const peeked = await this.tokenizer.peekBuffer(buffer, { mayBeLess: true });
          let length = peeked;
          if (peeked < buffer.length) {
            this.findTrailer(buffer, peeked);
          } else {
            length -= id3v1TagLength;
          }
          if (this.audioEnd !== void 0) {
            length = Math.min(length, this.audioEnd - this.tokenizer.position);
          }
          let batch = this.walkFrames(buffer, length);
          if (!batch.header) {
            return counted;
          }
          const consumed = await this.tokenizer.ignore(batch.offset);
          const short = consumed !== batch.offset;
          if (short) {
            batch = this.walkFrames(buffer, consumed);
          }
          if (batch.header) {
            counted = true;
            this.frameCount += batch.frames;
            this.constantBitrate = batch.constantBitrate;
            this.frameSize = batch.header.frameSize;
            this.audioFrameHeader = batch.header;
            this.applyMpegFormat(batch.header);
            if (!this.constantBitrate && this.metadata.format.codecProfile === "CBR") {
              this.metadata.setFormat("codecProfile", "VBR");
            }
          }
          if (short) {
            throw new EndOfStreamError();
          }
        }
      }
      /**
       * Walk the consecutive frames which are completely within the first `length` bytes of the buffer.
       * With `compareCutOff`, the bitrate of a following frame of which only the header is within those bytes counts as well.
       */
      walkFrames(buffer, length, compareCutOff = false) {
        let offset = 0;
        let frames = 0;
        let constantBitrate = this.constantBitrate;
        let header;
        while (offset + MpegFrameHeader.len <= length && buffer[offset] === 255 && (buffer[offset + 1] & 224) === 224) {
          let next;
          try {
            next = new MpegFrameHeader(buffer.subarray(offset, offset + MpegFrameHeader.len));
          } catch {
            break;
          }
          if (offset + next.frameSize > length) {
            constantBitrate &&= !compareCutOff || next.bitrate === this.firstBitrate;
            break;
          }
          header = next;
          offset += next.frameSize;
          ++frames;
          constantBitrate &&= next.bitrate === this.firstBitrate;
        }
        return { offset, frames, constantBitrate, header };
      }
      /** A lookahead which ends at the end of the source shows whether an ID3v1 tag follows the audio. */
      findTrailer(buffer, length) {
        const end = this.tokenizer.position + length;
        if (length >= id3v1TagLength && (this.tokenizer.fileInfo.size === void 0 || this.tokenizer.fileInfo.size === end) && isID3v1Header(buffer, length - id3v1TagLength)) {
          this.audioEnd = end - id3v1TagLength;
        }
      }
      async sync() {
        let gotFirstSync = false;
        while (true) {
          let bo = 0;
          const cached = this.frameReader.syncBuffer();
          if (!cached) {
            await this.frameReader.refresh();
          }
          const buffer = cached ?? this.frameReader.buffer.subarray(0, this.frameReader.length);
          const length = buffer.length;
          const shortPeek = !cached && length < this.frameReader.buffer.length;
          if (shortPeek) {
            this.findTrailer(buffer, length);
          }
          const audioEndReached = this.audioEnd !== void 0 && this.tokenizer.position >= this.audioEnd;
          const fullMpegScan = this.calculateEofDuration && this.audioFrameHeader !== void 0;
          const id3v1Tail = isID3v1Header(buffer, 0);
          if (length < 2 || audioEndReached || length <= 163 && this.audioFrameHeader !== void 0 && (!fullMpegScan || id3v1Tail)) {
            throw new EndOfStreamError();
          }
          while (true) {
            if (gotFirstSync && bo === length) {
              await this.tokenizer.ignore(bo - 1);
              gotFirstSync = false;
              break;
            }
            if (gotFirstSync && (buffer[bo] & 224) === 224) {
              this.frameHeaderBuffer[0] = 255;
              this.frameHeaderBuffer[1] = buffer[bo];
              if (length <= 163 && !AdtsFrameHeader.matches(this.frameHeaderBuffer) && (!fullMpegScan || id3v1Tail)) {
                throw new EndOfStreamError();
              }
              await this.tokenizer.ignore(bo);
              debug18(`Sync at offset=${this.tokenizer.position - 1}, frameCount=${this.frameCount}`);
              if (this.syncFrameCount === this.frameCount) {
                debug18(`Re-synced MPEG stream, frameCount=${this.frameCount}`);
                this.frameCount = 0;
                this.frameSize = 0;
              }
              this.syncFrameCount = this.frameCount;
              return;
            }
            gotFirstSync = false;
            bo = buffer.indexOf(255, bo);
            if (bo === -1) {
              if (shortPeek) {
                throw new EndOfStreamError();
              }
              await this.tokenizer.ignore(length);
              break;
            }
            ++bo;
            gotFirstSync = true;
          }
        }
      }
      /**
       * Read the shared four-byte prefix, then dispatch to ADTS or MPEG audio.
       * @return {Promise<boolean>} true if parser should quit
       */
      async parseFrameHeader() {
        if (this.frameCount === 0) {
          this.mpegOffset = this.tokenizer.position - 1;
        }
        await this.frameReader.peekBuffer(this.frameHeaderTail);
        let header;
        try {
          header = AdtsFrameHeader.matches(this.frameHeaderBuffer) ? new AdtsFrameHeader(this.frameHeaderBuffer) : new MpegFrameHeader(this.frameHeaderBuffer);
        } catch (err) {
          await this.tokenizer.ignore(1);
          if (err instanceof Error) {
            this.metadata.addWarning(`Parse error: ${err.message}`);
            return false;
          }
          throw err;
        }
        if (header instanceof MpegFrameHeader && this.options.duration && this.audioEnd !== void 0 && this.tokenizer.position - 1 + header.frameSize > this.audioEnd) {
          throw new EndOfStreamError();
        }
        await this.tokenizer.ignore(3);
        if (header instanceof AdtsFrameHeader) {
          this.metadata.setFormat("container", header.container);
          this.metadata.setFormat("codec", header.codec);
          this.metadata.setFormat("lossless", false);
          return this.parseAdts(header);
        }
        this.metadata.setFormat("container", header.container);
        this.metadata.setFormat("codec", header.codec);
        this.metadata.setFormat("lossless", false);
        this.frameCount++;
        try {
          return await this.parseMpegFrame(header);
        } catch (error) {
          if (error instanceof EndOfStreamError) {
            --this.frameCount;
          }
          throw error;
        }
      }
      /**
       * @return {Promise<boolean>} true if parser should quit
       */
      async parseMpegFrame(header) {
        if (this.frameCount < 20 * 1e4) {
          debug18("offset=%s MP%s bitrate=%s sample-rate=%s", this.tokenizer.position - 4, header.layer, header.bitrate, header.samplingRate);
        }
        this.frameSize = header.frameSize;
        this.audioFrameHeader = header;
        if (this.frameCount === 1) {
          this.offset = MpegFrameHeader.len;
          await this.readVbriHeader(header);
          await this.skipSideInformation();
          this.applyMpegFormat(header);
          return false;
        }
        if (this.frameCount === 4) {
          this.samplesPerFrame = header.samplesPerFrame;
          if (this.metadata.format.duration) {
            this.applyMpegFormat(header);
            return true;
          }
          if (!this.options.duration) {
            this.applyMpegFormat(header);
          }
          if (this.constantBitrate) {
            this.samplesPerFrame = header.samplesPerFrame;
            const ahead = this.frameReader.ahead(header.frameSize - MpegFrameHeader.len);
            const filled = this.frameReader.length === this.frameReader.buffer.length;
            const constant = this.options.duration || this.walkFrames(ahead, ahead.length, filled).constantBitrate;
            this.metadata.setFormat("codecProfile", constant ? "CBR" : "VBR");
          }
          if (!this.options.duration) {
            return true;
          }
        }
        if (this.options.duration && this.frameCount === 4) {
          this.samplesPerFrame = header.samplesPerFrame;
          this.calculateEofDuration = true;
        }
        this.offset = MpegFrameHeader.len;
        if (header.isProtectedByCRC) {
          await this.tokenizer.ignore(2);
          this.offset += 2;
        }
        await this.skipSideInformation();
        this.applyMpegFormat(header);
        if (this.calculateEofDuration && !this.constantBitrate && this.metadata.format.codecProfile === "CBR") {
          this.metadata.setFormat("codecProfile", "VBR");
        }
        return false;
      }
      async readVbriHeader(header) {
        if (header.layer !== 3 || header.frameSize < 62) {
          return;
        }
        const buffer = new Uint8Array(58);
        if (await this.frameReader.peekBuffer(buffer, { mayBeLess: true }) < buffer.length) {
          return;
        }
        const view = new DataView(buffer.buffer);
        if (view.getUint32(32) !== 1447187017 || view.getUint16(36) !== 1) {
          return;
        }
        const bytes = view.getUint32(42);
        const frames = view.getUint32(46);
        if (bytes < header.frameSize || frames === 0) {
          return;
        }
        const samples = frames * header.samplesPerFrame;
        this.metadata.setFormat("numberOfSamples", samples);
        this.metadata.setFormat("duration", samples / header.samplingRate);
        this.metadata.setFormat("codecProfile", "VBR");
      }
      applyMpegFormat(header) {
        this.metadata.setFormat("container", header.container);
        this.metadata.setFormat("codec", header.codec);
        this.metadata.setFormat("lossless", false);
        this.metadata.setFormat("sampleRate", header.samplingRate);
        this.metadata.setFormat("numberOfChannels", header.numberOfChannels);
        this.metadata.setFormat("bitrate", header.bitrate);
        this.firstBitrate ??= header.bitrate;
        this.constantBitrate &&= header.bitrate === this.firstBitrate;
      }
      async parseAdts(header) {
        await this.frameReader.readBuffer(this.adtsHeaderBuffer);
        const frameLength = header.frameLength + getBitAllignedNumber(this.adtsHeaderBuffer, 0, 0, 11);
        if (frameLength <= header.headerLength) {
          throw new MpegContentError(`Invalid ADTS frame length: ${frameLength}`);
        }
        const remaining = frameLength - 7;
        if (isRandomAccessTokenizer(this.tokenizer)) {
          const count = await this.tokenizer.readBuffer(this.adtsHeaderBuffer, {
            position: this.tokenizer.position + remaining - 1,
            length: 1
          });
          if (count !== 1) {
            throw new EndOfStreamError();
          }
        } else if (await this.tokenizer.ignore(remaining) !== remaining) {
          throw new EndOfStreamError();
        }
        this.metadata.setFormat("sampleRate", header.samplingRate ?? void 0);
        this.frameCount++;
        this.totalDataLength += frameLength;
        this.samplesPerFrame = 1024;
        this.calculateEofDuration = this.options.duration ?? false;
        if (header.samplingRate !== null) {
          const framesPerSec = header.samplingRate / this.samplesPerFrame;
          const bytesPerFrame = this.totalDataLength / this.frameCount;
          const bitrate = 8 * bytesPerFrame * framesPerSec + 0.5;
          this.metadata.setFormat("bitrate", bitrate);
          debug18(`frame-count=${this.frameCount}, size=${frameLength} bytes, bit-rate=${bitrate}`);
        }
        if (this.frameCount === 1) {
          this.metadata.setFormat("codecProfile", header.codecProfile);
          if (header.numberOfChannels) {
            this.metadata.setFormat("numberOfChannels", header.numberOfChannels);
          }
        }
        return this.frameCount === 3 && !this.options.duration;
      }
      async skipSideInformation() {
        if (this.audioFrameHeader) {
          const sideInfoLength = this.audioFrameHeader.sideInfoLength;
          await this.frameReader.readBuffer(this.sideInfoBuffer, { length: sideInfoLength });
          this.offset += sideInfoLength;
          await this.readXtraInfoHeader();
        }
      }
      async readXtraInfoHeader() {
        const headerTag = await this.frameReader.readToken(InfoTagHeaderTag);
        this.offset += InfoTagHeaderTag.len;
        switch (headerTag) {
          case "Info":
            this.metadata.setFormat("codecProfile", "CBR");
            return this.readXingInfoHeader();
          case "Xing": {
            const infoTag = await this.readXingInfoHeader();
            if (infoTag.vbrScale !== null) {
              const codecProfile = getVbrCodecProfile(infoTag.vbrScale);
              this.metadata.setFormat("codecProfile", codecProfile);
            }
            return null;
          }
          case "Xtra":
            break;
          case "LAME": {
            const version = await this.frameReader.readToken(LameEncoderVersion);
            if (this.frameSize >= this.offset + LameEncoderVersion.len) {
              this.offset += LameEncoderVersion.len;
              this.metadata.setFormat("tool", `LAME ${version}`);
              await this.skipFrameData(this.frameSize - this.offset);
              return null;
            }
            this.metadata.addWarning("Corrupt LAME header");
            break;
          }
        }
        const frameDataLeft = this.frameSize - this.offset;
        if (frameDataLeft < 0) {
          this.metadata.addWarning(`Frame ${this.frameCount}corrupt: negative frameDataLeft`);
        } else {
          await this.skipFrameData(frameDataLeft);
        }
        return null;
      }
      /**
       * Ref: http://gabriel.mp3-tech.org/mp3infotag.html
       */
      async readXingInfoHeader() {
        const offset = this.tokenizer.position;
        const infoTag = await readXingHeader(this.frameReader);
        this.offset += this.tokenizer.position - offset;
        if (infoTag.lame) {
          this.metadata.setFormat("tool", `LAME ${stripNulls(infoTag.lame.version)}`);
          if (infoTag.lame.extended) {
            this.metadata.setFormat("trackPeakLevel", infoTag.lame.extended.track_peak ?? void 0);
            if (infoTag.lame.extended.track_gain) {
              this.metadata.setFormat("trackGain", infoTag.lame.extended.track_gain.adjustment);
            }
            if (infoTag.lame.extended.album_gain) {
              this.metadata.setFormat("albumGain", infoTag.lame.extended.album_gain.adjustment);
            }
            this.metadata.setFormat("duration", infoTag.lame.extended.music_length / 1e3);
          }
        }
        if (infoTag.streamSize && this.audioFrameHeader && infoTag.numFrames !== null) {
          const duration = infoTag.numFrames * this.audioFrameHeader.samplesPerFrame / this.audioFrameHeader.samplingRate;
          this.metadata.setFormat("duration", duration);
          debug18("Get duration from Xing header: %s", this.metadata.format.duration);
        }
        const frameDataLeft = this.frameSize - this.offset;
        if (frameDataLeft < 0) {
          this.metadata.addWarning(`Frame ${this.frameCount} corrupt: negative frameDataLeft`);
        } else {
          await this.skipFrameData(frameDataLeft);
        }
        return infoTag;
      }
      async skipFrameData(frameDataLeft) {
        if (frameDataLeft < 0) {
          throw new MpegContentError("frame-data-left cannot be negative");
        }
        if (frameDataLeft > 0 && this.calculateEofDuration && isRandomAccessTokenizer(this.tokenizer)) {
          const count = await this.tokenizer.readBuffer(this.sideInfoBuffer, {
            position: this.tokenizer.position + frameDataLeft - 1,
            length: 1
          });
          if (count !== 1) {
            throw new EndOfStreamError();
          }
        } else if (await this.tokenizer.ignore(frameDataLeft) !== frameDataLeft) {
          throw new EndOfStreamError();
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/mpeg/MpegLoader.js
var mpegParserLoader;
var init_MpegLoader = __esm({
  "node_modules/music-metadata/lib/mpeg/MpegLoader.js"() {
    mpegParserLoader = {
      parserType: "mpeg",
      extensions: [".mp1", ".mp2", ".mp3", ".m2a", ".aac", ".aacp"],
      mimeTypes: ["audio/mpeg", "audio/mp3", "audio/aac", "audio/aacs", "audio/aacp"],
      async load() {
        return (await Promise.resolve().then(() => (init_MpegParser(), MpegParser_exports))).MpegParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/musepack/MusepackConentError.js
var MusepackContentError;
var init_MusepackConentError = __esm({
  "node_modules/music-metadata/lib/musepack/MusepackConentError.js"() {
    init_ParseError();
    MusepackContentError = class extends makeUnexpectedFileContentError("Musepack") {
    };
  }
});

// node_modules/music-metadata/lib/musepack/sv7/BitReader.js
var BitReader;
var init_BitReader = __esm({
  "node_modules/music-metadata/lib/musepack/sv7/BitReader.js"() {
    init_lib3();
    BitReader = class {
      pos = 0;
      dword = null;
      tokenizer;
      constructor(tokenizer) {
        this.tokenizer = tokenizer;
      }
      /**
       *
       * @param bits 1..30 bits
       */
      async read(bits) {
        while (this.dword === null) {
          this.dword = await this.tokenizer.readToken(UINT32_LE);
        }
        let out = this.dword;
        this.pos += bits;
        if (this.pos < 32) {
          out >>>= 32 - this.pos;
          return out & (1 << bits) - 1;
        }
        this.pos -= 32;
        if (this.pos === 0) {
          this.dword = null;
          return out & (1 << bits) - 1;
        }
        this.dword = await this.tokenizer.readToken(UINT32_LE);
        if (this.pos) {
          out <<= this.pos;
          out |= this.dword >>> 32 - this.pos;
        }
        return out & (1 << bits) - 1;
      }
      async ignore(bits) {
        if (this.pos > 0) {
          const remaining = 32 - this.pos;
          this.dword = null;
          bits -= remaining;
          this.pos = 0;
        }
        const remainder = bits % 32;
        const numOfWords = (bits - remainder) / 32;
        await this.tokenizer.ignore(numOfWords * 4);
        return this.read(remainder);
      }
    };
  }
});

// node_modules/music-metadata/lib/musepack/sv7/StreamVersion7.js
var Header4;
var init_StreamVersion7 = __esm({
  "node_modules/music-metadata/lib/musepack/sv7/StreamVersion7.js"() {
    init_lib2();
    init_lib3();
    init_Util();
    Header4 = {
      len: 6 * 4,
      get: (buf, off) => {
        const header = {
          // word 0
          signature: textDecode(buf.subarray(off, off + 3), "latin1"),
          // versionIndex number * 1000 (3.81 = 3810) (remember that 4-byte alignment causes this to take 4-bytes)
          streamMinorVersion: getBitAllignedNumber(buf, off + 3, 0, 4),
          streamMajorVersion: getBitAllignedNumber(buf, off + 3, 4, 4),
          // word 1
          frameCount: UINT32_LE.get(buf, off + 4),
          // word 2
          maxLevel: UINT16_LE.get(buf, off + 8),
          sampleFrequency: [44100, 48e3, 37800, 32e3][getBitAllignedNumber(buf, off + 10, 0, 2)],
          link: getBitAllignedNumber(buf, off + 10, 2, 2),
          profile: getBitAllignedNumber(buf, off + 10, 4, 4),
          maxBand: getBitAllignedNumber(buf, off + 11, 0, 6),
          intensityStereo: isBitSet(buf, off + 11, 6),
          midSideStereo: isBitSet(buf, off + 11, 7),
          // word 3
          titlePeak: UINT16_LE.get(buf, off + 12),
          titleGain: UINT16_LE.get(buf, off + 14),
          // word 4
          albumPeak: UINT16_LE.get(buf, off + 16),
          albumGain: UINT16_LE.get(buf, off + 18),
          // word
          lastFrameLength: UINT32_LE.get(buf, off + 20) >>> 20 & 2047,
          trueGapless: isBitSet(buf, off + 23, 0)
        };
        header.lastFrameLength = header.trueGapless ? UINT32_LE.get(buf, 20) >>> 20 & 2047 : 0;
        return header;
      }
    };
  }
});

// node_modules/music-metadata/lib/musepack/sv7/MpcSv7Parser.js
var import_debug19, debug19, MpcSv7Parser;
var init_MpcSv7Parser = __esm({
  "node_modules/music-metadata/lib/musepack/sv7/MpcSv7Parser.js"() {
    import_debug19 = __toESM(require_src(), 1);
    init_APEv2Parser();
    init_BasicParser();
    init_MusepackConentError();
    init_BitReader();
    init_StreamVersion7();
    debug19 = (0, import_debug19.default)("music-metadata:parser:musepack");
    MpcSv7Parser = class extends BasicParser {
      bitreader = null;
      audioLength = 0;
      duration = null;
      async parse() {
        const header = await this.tokenizer.readToken(Header4);
        if (header.signature !== "MP+") {
          throw new MusepackContentError("Unexpected magic number");
        }
        debug19(`stream-version=${header.streamMajorVersion}.${header.streamMinorVersion}`);
        this.metadata.setFormat("container", "Musepack, SV7");
        this.metadata.setFormat("sampleRate", header.sampleFrequency);
        const numberOfSamples = 1152 * (header.frameCount - 1) + header.lastFrameLength;
        this.metadata.setFormat("numberOfSamples", numberOfSamples);
        this.duration = numberOfSamples / header.sampleFrequency;
        this.metadata.setFormat("duration", this.duration);
        this.bitreader = new BitReader(this.tokenizer);
        this.metadata.setFormat("numberOfChannels", header.midSideStereo || header.intensityStereo ? 2 : 1);
        const version = await this.bitreader.read(8);
        this.metadata.setFormat("codec", (version / 100).toFixed(2));
        await this.skipAudioData(header.frameCount);
        debug19(`End of audio stream, switching to APEv2, offset=${this.tokenizer.position}`);
        return tryParseApeHeader(this.metadata, this.tokenizer, this.options);
      }
      async skipAudioData(frameCount) {
        while (frameCount-- > 0) {
          const frameLength = await this.bitreader.read(20);
          this.audioLength += 20 + frameLength;
          await this.bitreader.ignore(frameLength);
        }
        const lastFrameLength = await this.bitreader.read(11);
        this.audioLength += lastFrameLength;
        if (this.duration !== null) {
          this.metadata.setFormat("bitrate", this.audioLength / this.duration);
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/musepack/sv8/StreamVersion8.js
var import_debug20, debug20, PacketKey, SH_part1, SH_part3, StreamReader2;
var init_StreamVersion8 = __esm({
  "node_modules/music-metadata/lib/musepack/sv8/StreamVersion8.js"() {
    import_debug20 = __toESM(require_src(), 1);
    init_lib3();
    init_Util();
    init_MusepackConentError();
    debug20 = (0, import_debug20.default)("music-metadata:parser:musepack:sv8");
    PacketKey = new StringType(2, "latin1");
    SH_part1 = {
      len: 5,
      get: (buf, off) => {
        return {
          crc: UINT32_LE.get(buf, off),
          streamVersion: UINT8.get(buf, off + 4)
        };
      }
    };
    SH_part3 = {
      len: 2,
      get: (buf, off) => {
        return {
          sampleFrequency: [44100, 48e3, 37800, 32e3][getBitAllignedNumber(buf, off, 0, 3)],
          maxUsedBands: getBitAllignedNumber(buf, off, 3, 5),
          channelCount: getBitAllignedNumber(buf, off + 1, 0, 4) + 1,
          msUsed: isBitSet(buf, off + 1, 4),
          audioBlockFrames: getBitAllignedNumber(buf, off + 1, 5, 3)
        };
      }
    };
    StreamReader2 = class {
      _tokenizer;
      get tokenizer() {
        return this._tokenizer;
      }
      set tokenizer(value) {
        this._tokenizer = value;
      }
      constructor(_tokenizer) {
        this._tokenizer = _tokenizer;
      }
      async readPacketHeader() {
        const key = await this.tokenizer.readToken(PacketKey);
        const size = await this.readVariableSizeField();
        const headerLength = PacketKey.len + size.len;
        if (size.value < headerLength) {
          throw new MusepackContentError(`Invalid packet size: ${size.value}`);
        }
        return {
          key,
          payloadLength: size.value - headerLength
        };
      }
      async readStreamHeader(size) {
        const streamHeader = {};
        debug20(`Reading SH at offset=${this.tokenizer.position}`);
        const part1 = await this.tokenizer.readToken(SH_part1);
        size -= SH_part1.len;
        Object.assign(streamHeader, part1);
        debug20(`SH.streamVersion = ${part1.streamVersion}`);
        const sampleCount = await this.readVariableSizeField();
        size -= sampleCount.len;
        streamHeader.sampleCount = sampleCount.value;
        const bs = await this.readVariableSizeField();
        size -= bs.len;
        streamHeader.beginningOfSilence = bs.value;
        const part3 = await this.tokenizer.readToken(SH_part3);
        size -= SH_part3.len;
        Object.assign(streamHeader, part3);
        await this.tokenizer.ignore(size);
        return streamHeader;
      }
      async readVariableSizeField() {
        let value = 0;
        for (let len = 1; len <= 9; ++len) {
          const byte = await this.tokenizer.readNumber(UINT8);
          const digit = byte & 127;
          if (value > (Number.MAX_SAFE_INTEGER - digit) / 128) {
            throw new MusepackContentError("Variable-size integer exceeds JavaScript safe integer range");
          }
          value = value * 128 + digit;
          if ((byte & 128) === 0) {
            return { len, value };
          }
        }
        throw new MusepackContentError("Variable-size integer exceeds 9 bytes");
      }
    };
  }
});

// node_modules/music-metadata/lib/musepack/sv8/MpcSv8Parser.js
var import_debug21, debug21, MpcSv8Parser;
var init_MpcSv8Parser = __esm({
  "node_modules/music-metadata/lib/musepack/sv8/MpcSv8Parser.js"() {
    import_debug21 = __toESM(require_src(), 1);
    init_APEv2Parser();
    init_BasicParser();
    init_FourCC();
    init_MusepackConentError();
    init_StreamVersion8();
    debug21 = (0, import_debug21.default)("music-metadata:parser:musepack");
    MpcSv8Parser = class extends BasicParser {
      audioLength = 0;
      async parse() {
        const signature = await this.tokenizer.readToken(FourCcToken);
        if (signature !== "MPCK") {
          throw new MusepackContentError("Invalid Magic number");
        }
        this.metadata.setFormat("container", "Musepack, SV8");
        return this.parsePacket();
      }
      async parsePacket() {
        const sv8reader = new StreamReader2(this.tokenizer);
        do {
          const header = await sv8reader.readPacketHeader();
          debug21(`packet-header key=${header.key}, payloadLength=${header.payloadLength}`);
          switch (header.key) {
            case "SH": {
              const sh = await sv8reader.readStreamHeader(header.payloadLength);
              this.metadata.setFormat("numberOfSamples", sh.sampleCount);
              this.metadata.setFormat("sampleRate", sh.sampleFrequency);
              this.metadata.setFormat("duration", sh.sampleCount / sh.sampleFrequency);
              this.metadata.setFormat("numberOfChannels", sh.channelCount);
              break;
            }
            case "AP":
              this.audioLength += header.payloadLength;
              await this.tokenizer.ignore(header.payloadLength);
              break;
            case "RG":
            // Replaygain
            case "EI":
            // Encoder Info
            case "SO":
            // Seek Table Offset
            case "ST":
            // Seek Table
            case "CT":
              await this.tokenizer.ignore(header.payloadLength);
              break;
            case "SE":
              if (this.metadata.format.duration) {
                this.metadata.setFormat("bitrate", this.audioLength * 8 / this.metadata.format.duration);
              }
              return tryParseApeHeader(this.metadata, this.tokenizer, this.options);
            default:
              throw new MusepackContentError(`Unexpected header: ${header.key}`);
          }
        } while (true);
      }
    };
  }
});

// node_modules/music-metadata/lib/musepack/MusepackParser.js
var MusepackParser_exports = {};
__export(MusepackParser_exports, {
  MusepackParser: () => MusepackParser
});
var import_debug22, debug22, MusepackParser;
var init_MusepackParser = __esm({
  "node_modules/music-metadata/lib/musepack/MusepackParser.js"() {
    import_debug22 = __toESM(require_src(), 1);
    init_lib3();
    init_AbstractID3v1Parser();
    init_MusepackConentError();
    init_MpcSv7Parser();
    init_MpcSv8Parser();
    debug22 = (0, import_debug22.default)("music-metadata:parser:musepack");
    MusepackParser = class extends AbstractID3v1Parser {
      async parseAudioData() {
        const signature = await this.tokenizer.peekToken(new StringType(3, "latin1"));
        let mpcParser;
        switch (signature) {
          case "MP+": {
            debug22("Stream-version 7");
            mpcParser = new MpcSv7Parser(this.metadata, this.tokenizer, this.options);
            break;
          }
          case "MPC": {
            debug22("Stream-version 8");
            mpcParser = new MpcSv8Parser(this.metadata, this.tokenizer, this.options);
            break;
          }
          default: {
            throw new MusepackContentError("Invalid signature prefix");
          }
        }
        this.metadata.setAudioOnly();
        return mpcParser.parse();
      }
    };
  }
});

// node_modules/music-metadata/lib/musepack/MusepackLoader.js
var musepackParserLoader;
var init_MusepackLoader = __esm({
  "node_modules/music-metadata/lib/musepack/MusepackLoader.js"() {
    musepackParserLoader = {
      parserType: "musepack",
      extensions: [".mpc"],
      mimeTypes: ["audio/musepack"],
      async load() {
        return (await Promise.resolve().then(() => (init_MusepackParser(), MusepackParser_exports))).MusepackParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/OggCrc.js
function crc(data, initialValue = 0) {
  let value = initialValue;
  for (const byte of data) {
    value = (value << 8 ^ table[(value >>> 24 ^ byte) & 255]) >>> 0;
  }
  return value;
}
var polynomial, table;
var init_OggCrc = __esm({
  "node_modules/music-metadata/lib/ogg/OggCrc.js"() {
    polynomial = 79764919;
    table = (() => {
      const result = new Uint32Array(256);
      for (let index = 0; index < 256; ++index) {
        let value = index << 24;
        for (let bit = 0; bit < 8; ++bit) {
          value = value << 1 ^ (value & 2147483648 ? polynomial : 0);
        }
        result[index] = value >>> 0;
      }
      return result;
    })();
  }
});

// node_modules/music-metadata/lib/ogg/OggStreamMetadata.js
var OggStreamMetadata;
var init_OggStreamMetadata = __esm({
  "node_modules/music-metadata/lib/ogg/OggStreamMetadata.js"() {
    init_MetadataCollector();
    OggStreamMetadata = class extends MetadataCollector {
      parent;
      constructor(parent) {
        super();
        this.parent = parent;
        this.native = parent.native;
        this.quality = parent.quality;
      }
      setFormat(key, value) {
        super.setFormat(key, value);
        if (key !== "hasAudio" && key !== "hasVideo" || value === true) {
          this.parent.setFormat(key, value);
        }
      }
      registerTagType(tagType2) {
        this.parent.registerTagType(tagType2);
      }
      addTag(tagType2, tagId, value) {
        return this.parent.addTag(tagType2, tagId, value);
      }
      addWarning(warning) {
        this.parent.addWarning(warning);
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/OggToken.js
var PageHeader, SegmentTable;
var init_OggToken = __esm({
  "node_modules/music-metadata/lib/ogg/OggToken.js"() {
    init_lib3();
    init_lib3();
    init_Util();
    PageHeader = {
      len: 27,
      get: (buf, off) => {
        const granulePosition = UINT64_LE.get(buf, off + 6);
        return {
          capturePattern: new StringType(4, "latin1").get(buf, off),
          version: UINT8.get(buf, off + 4),
          headerType: {
            continued: getBit(buf, off + 5, 0),
            firstPage: getBit(buf, off + 5, 1),
            lastPage: getBit(buf, off + 5, 2)
          },
          // packet_flag: Token.UINT8.get(buf, off + 5),
          absoluteGranulePosition: granulePosition === 0xffffffffffffffffn ? -1 : Number(granulePosition),
          streamSerialNumber: UINT32_LE.get(buf, off + 14),
          pageSequenceNo: UINT32_LE.get(buf, off + 18),
          pageChecksum: UINT32_LE.get(buf, off + 22),
          page_segments: UINT8.get(buf, off + 26)
        };
      }
    };
    SegmentTable = class {
      len;
      constructor(header) {
        this.len = header.page_segments;
      }
      get(buf, off) {
        const lacingValues = Uint8Array.from(buf.subarray(off, off + this.len));
        return {
          totalPageSize: lacingValues.reduce((sum, length) => sum + length, 0),
          lacingValues
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/opus/Opus.js
var OpusContentError, IdHeader;
var init_Opus = __esm({
  "node_modules/music-metadata/lib/ogg/opus/Opus.js"() {
    init_lib3();
    init_ParseError();
    OpusContentError = class extends makeUnexpectedFileContentError("Opus") {
    };
    IdHeader = class {
      len;
      constructor(len) {
        if (len < 19) {
          throw new OpusContentError("ID-header-page 0 should be at least 19 bytes long");
        }
        this.len = len;
      }
      get(buf, off) {
        return {
          magicSignature: new StringType(8, "ascii").get(buf, off + 0),
          version: UINT8.get(buf, off + 8),
          channelCount: UINT8.get(buf, off + 9),
          preSkip: UINT16_LE.get(buf, off + 10),
          inputSampleRate: UINT32_LE.get(buf, off + 12),
          outputGain: UINT16_LE.get(buf, off + 16),
          channelMapping: UINT8.get(buf, off + 18)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/opus/OpusStream.js
var OpusStream;
var init_OpusStream = __esm({
  "node_modules/music-metadata/lib/ogg/opus/OpusStream.js"() {
    init_lib3();
    init_VorbisStream();
    init_Opus();
    init_Opus();
    OpusStream = class extends VorbisStream {
      idHeader = null;
      audioOffset = -1;
      tokenizer;
      constructor(metadata, options, tokenizer) {
        super(metadata, options);
        this.tokenizer = tokenizer;
        this.durationOnLastPage = true;
        this.parsePacketsOnPageEnd = true;
      }
      /**
       * Parse first Opus Ogg page
       * @param {IPageHeader} header
       * @param {Uint8Array} pageData
       */
      parseFirstPage(_header, pageData) {
        this.metadata.setFormat("codec", "Opus");
        this.metadata.setFormat("lossless", false);
        this.idHeader = new IdHeader(pageData.length).get(pageData, 0);
        if (this.idHeader.magicSignature !== "OpusHead") {
          throw new OpusContentError("Illegal ogg/Opus magic-signature");
        }
        this.metadata.setFormat("sampleRate", this.idHeader.inputSampleRate);
        this.metadata.setFormat("numberOfChannels", this.idHeader.channelCount);
        this.metadata.setAudioOnly();
      }
      async parseFullPage(pageData) {
        const magicSignature = new StringType(8, "ascii").get(pageData, 0);
        switch (magicSignature) {
          case "OpusTags":
            await this.parseUserCommentList(pageData, 8);
            this.audioOffset = this.tokenizer.position;
            break;
          default:
            break;
        }
      }
      calculateDuration(endOfStream, lastPageHeader = this.lastPageHeader) {
        if (lastPageHeader && (endOfStream || lastPageHeader.headerType.lastPage) && this.metadata.format.sampleRate && lastPageHeader.absoluteGranulePosition >= 0) {
          const pos_48bit = lastPageHeader.absoluteGranulePosition - this.idHeader.preSkip;
          this.metadata.setFormat("numberOfSamples", pos_48bit);
          this.metadata.setFormat("duration", pos_48bit / 48e3);
          if (this.audioOffset !== -1 && this.tokenizer.fileInfo.size && this.metadata.format.duration) {
            const dataSize = this.tokenizer.fileInfo.size - this.audioOffset;
            this.metadata.setFormat("bitrate", 8 * dataSize / this.metadata.format.duration);
          }
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/speex/Speex.js
var Header5;
var init_Speex = __esm({
  "node_modules/music-metadata/lib/ogg/speex/Speex.js"() {
    init_lib3();
    init_Util();
    Header5 = {
      len: 80,
      get: (buf, off) => {
        return {
          speex: new StringType(8, "ascii").get(buf, off + 0),
          version: trimRightNull(new StringType(20, "ascii").get(buf, off + 8)),
          version_id: INT32_LE.get(buf, off + 28),
          header_size: INT32_LE.get(buf, off + 32),
          rate: INT32_LE.get(buf, off + 36),
          mode: INT32_LE.get(buf, off + 40),
          mode_bitstream_version: INT32_LE.get(buf, off + 44),
          nb_channels: INT32_LE.get(buf, off + 48),
          bitrate: INT32_LE.get(buf, off + 52),
          frame_size: INT32_LE.get(buf, off + 56),
          vbr: INT32_LE.get(buf, off + 60),
          frames_per_packet: INT32_LE.get(buf, off + 64),
          extra_headers: INT32_LE.get(buf, off + 68),
          reserved1: INT32_LE.get(buf, off + 72),
          reserved2: INT32_LE.get(buf, off + 76)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/speex/SpeexStream.js
var import_debug23, SpeexContentError, debug23, SpeexStream;
var init_SpeexStream = __esm({
  "node_modules/music-metadata/lib/ogg/speex/SpeexStream.js"() {
    import_debug23 = __toESM(require_src(), 1);
    init_ParseError();
    init_VorbisStream();
    init_Speex();
    SpeexContentError = class extends makeUnexpectedFileContentError("Speex") {
    };
    debug23 = (0, import_debug23.default)("music-metadata:parser:ogg:speex");
    SpeexStream = class extends VorbisStream {
      commentHeaderParsed = false;
      constructor(metadata, options, _tokenizer) {
        super(metadata, options);
      }
      /**
       * Parse first Speex Ogg page
       * @param {IPageHeader} header
       * @param {Uint8Array} pageData
       */
      parseFirstPage(_header, pageData) {
        debug23("First Ogg/Speex page");
        if (pageData.length < Header5.len) {
          throw new SpeexContentError("Truncated Speex identification header");
        }
        const speexHeader = Header5.get(pageData, 0);
        this.metadata.setFormat("codec", `Speex ${speexHeader.version}`);
        this.metadata.setFormat("lossless", false);
        this.metadata.setFormat("numberOfChannels", speexHeader.nb_channels);
        this.metadata.setFormat("sampleRate", speexHeader.rate);
        if (speexHeader.bitrate !== -1) {
          this.metadata.setFormat("bitrate", speexHeader.bitrate);
        }
        this.metadata.setAudioOnly();
      }
      /**
       * The packet following the identification header is the comment header, in
       * Vorbis comment format but without a packet type or magic signature.
       * Ref: https://tools.ietf.org/html/rfc5574#section-3
       */
      async parseFullPage(pageData) {
        if (this.commentHeaderParsed) {
          return;
        }
        this.commentHeaderParsed = true;
        debug23("Parse Ogg/Speex comment header");
        await this.parseUserCommentList(pageData, 0);
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/theora/Theora.js
var IdentificationHeader2;
var init_Theora = __esm({
  "node_modules/music-metadata/lib/ogg/theora/Theora.js"() {
    init_lib3();
    IdentificationHeader2 = {
      len: 42,
      get: (buf, off) => {
        return {
          id: new StringType(7, "ascii").get(buf, off),
          vmaj: UINT8.get(buf, off + 7),
          vmin: UINT8.get(buf, off + 8),
          vrev: UINT8.get(buf, off + 9),
          vmbw: UINT16_BE.get(buf, off + 10),
          vmbh: UINT16_BE.get(buf, off + 12),
          picw: UINT24_BE.get(buf, off + 14),
          pich: UINT24_BE.get(buf, off + 17),
          frn: UINT32_BE.get(buf, off + 22),
          frd: UINT32_BE.get(buf, off + 26),
          nombr: UINT24_BE.get(buf, off + 37),
          nqual: UINT16_BE.get(buf, off + 40) >> 10,
          keyframeGranuleShift: UINT16_BE.get(buf, off + 40) >> 5 & 31
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/theora/TheoraStream.js
var import_debug24, TheoraContentError, debug24, TheoraStream;
var init_TheoraStream = __esm({
  "node_modules/music-metadata/lib/ogg/theora/TheoraStream.js"() {
    import_debug24 = __toESM(require_src(), 1);
    init_ParseError();
    init_type();
    init_Theora();
    TheoraContentError = class extends makeUnexpectedFileContentError("Theora") {
    };
    debug24 = (0, import_debug24.default)("music-metadata:parser:ogg:theora");
    TheoraStream = class {
      metadata;
      durationOnLastPage = true;
      identification;
      lastPageHeader;
      lastGranulePosition;
      constructor(metadata, _options, _tokenizer) {
        this.metadata = metadata;
      }
      /**
       * Vorbis 1 parser
       * @param header Ogg Page Header
       * @param pageData Page data
       */
      async parsePage(header, pageData) {
        this.lastPageHeader = header;
        if (Number.isSafeInteger(header.absoluteGranulePosition) && header.absoluteGranulePosition >= 0) {
          this.lastGranulePosition = header.absoluteGranulePosition;
        }
        if (header.headerType.firstPage) {
          await this.parseFirstPage(header, pageData);
        }
      }
      calculateDuration(endOfStream) {
        const info = this.identification;
        const granule = this.lastGranulePosition;
        if (!info || !this.lastPageHeader || !(endOfStream || this.lastPageHeader.headerType.lastPage) || granule === void 0 || info.frn <= 0 || info.frd <= 0) {
          return;
        }
        const scale = 2 ** info.keyframeGranuleShift;
        const legacy = info.vmaj * 65536 + info.vmin * 256 + info.vrev < 197121;
        const frames = Math.floor(granule / scale) + granule % scale + Number(legacy);
        if (frames > 0) {
          const duration = frames * info.frd / info.frn;
          this.metadata.format.trackInfo[0].duration = duration;
        }
      }
      /**
       * Parse first Theora Ogg page. the initial identification header packet
       */
      async parseFirstPage(_header, pageData) {
        debug24("First Ogg/Theora page");
        this.metadata.setFormat("codec", "Theora");
        if (pageData.length < IdentificationHeader2.len) {
          throw new TheoraContentError("Truncated Theora identification header");
        }
        const idHeader = IdentificationHeader2.get(pageData, 0);
        this.identification = idHeader;
        this.metadata.setFormat("bitrate", idHeader.nombr);
        this.metadata.setFormat("hasVideo", true);
        this.metadata.addStreamInfo({
          type: TrackType.video,
          codecName: "Theora",
          ...idHeader.nombr > 0 ? { bitrate: idHeader.nombr } : {},
          video: {
            pixelWidth: idHeader.vmbw * 16,
            pixelHeight: idHeader.vmbh * 16,
            displayWidth: idHeader.picw,
            displayHeight: idHeader.pich,
            ...idHeader.frd > 0 && idHeader.frn > 0 ? { frameRate: idHeader.frn / idHeader.frd } : {}
          }
        });
      }
      flush() {
        return Promise.resolve();
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/flac/FlacStream.js
var FlacStream_exports = {};
__export(FlacStream_exports, {
  FlacStream: () => FlacStream
});
var import_debug25, FlacContentError3, debug25, FlacStream;
var init_FlacStream = __esm({
  "node_modules/music-metadata/lib/ogg/flac/FlacStream.js"() {
    import_debug25 = __toESM(require_src(), 1);
    init_Allocation();
    init_FourCC();
    init_FlacParser();
    init_FlacToken();
    init_ParseError();
    init_Vorbis();
    FlacContentError3 = class extends makeUnexpectedFileContentError("FLAC") {
    };
    debug25 = (0, import_debug25.default)("music-metadata:parser:ogg:flac");
    FlacStream = class {
      metadata;
      options;
      flacParser;
      lastPageHeader;
      lastGranulePosition;
      durationOnLastPage = true;
      isMetadataComplete = false;
      identified = false;
      packetParts = [];
      packetLength = 0;
      constructor(metadata, options, tokenizer) {
        this.metadata = metadata;
        this.options = options;
        this.flacParser = new FlacParser(this.metadata, tokenizer, options);
      }
      /** Assemble metadata packets using the page lacing table. */
      async parsePage(header, pageData, lacingValues = new Uint8Array()) {
        this.lastPageHeader = header;
        if (header.absoluteGranulePosition >= 0) {
          this.lastGranulePosition = header.absoluteGranulePosition;
        }
        if (this.isMetadataComplete) {
          return;
        }
        if (header.headerType.continued !== this.packetLength > 0) {
          throw new FlacContentError3("Invalid Ogg/FLAC packet continuation");
        }
        if (lacingValues.reduce((sum, length) => sum + length, 0) !== pageData.length) {
          throw new FlacContentError3("Ogg/FLAC lacing does not match page data");
        }
        let offset = 0;
        for (const length of lacingValues) {
          validateAllocation(this.packetLength + length, this.options);
          if (length > 0) {
            if (this.packetParts.length >= getMaxMetadataEntries(this.options)) {
              throw new FlacContentError3("Buffered Ogg/FLAC segment count exceeds entry limit");
            }
            this.packetParts.push(pageData.subarray(offset, offset + length));
            this.packetLength += length;
          }
          offset += length;
          if (length < 255) {
            const packet = new Uint8Array(this.packetLength);
            let position = 0;
            for (const part of this.packetParts) {
              packet.set(part, position);
              position += part.length;
            }
            this.packetParts = [];
            this.packetLength = 0;
            await this.parsePacket(packet);
            if (this.isMetadataComplete) {
              break;
            }
          }
        }
        if (header.headerType.lastPage) {
          await this.flush();
        }
      }
      async parsePacket(packet) {
        if (!this.identified) {
          await this.parseFirstPage(packet);
          this.identified = true;
          return;
        }
        if (packet.length < BlockHeader.len) {
          throw new FlacContentError3("Truncated Ogg/FLAC metadata header");
        }
        const header = BlockHeader.get(packet, 0);
        if (header.type === BlockType.STREAMINFO) {
          throw new FlacContentError3("Unexpected repeated Ogg/FLAC STREAMINFO");
        }
        if (header.length !== packet.length - BlockHeader.len) {
          throw new FlacContentError3("Ogg/FLAC metadata block length does not match packet");
        }
        await this.parseDataBlock(header, packet.subarray(BlockHeader.len));
        this.isMetadataComplete = header.lastBlock;
      }
      calculateDuration(enfOfStream) {
        if (this.lastPageHeader && (enfOfStream || this.lastPageHeader.headerType.lastPage) && this.metadata.format.sampleRate && this.lastGranulePosition !== void 0) {
          this.metadata.setFormat("numberOfSamples", this.lastGranulePosition);
          this.metadata.setFormat("duration", this.lastGranulePosition / this.metadata.format.sampleRate);
        }
      }
      async parseFirstPage(packet) {
        debug25("First Ogg/FLAC packet");
        if (packet.length !== 13 + BlockHeader.len + BlockStreamInfo.len) {
          throw new FlacContentError3("Invalid Ogg/FLAC identification packet length");
        }
        if (packet[0] !== 127 || FourCcToken.get(packet, 1) !== "FLAC" || packet[5] !== 1 || FourCcToken.get(packet, 9) !== "fLaC") {
          throw new FlacContentError3("Invalid Ogg/FLAC preamble or mapping version");
        }
        const header = BlockHeader.get(packet, 13);
        if (header.type !== BlockType.STREAMINFO || header.length !== BlockStreamInfo.len) {
          throw new FlacContentError3("Invalid Ogg/FLAC STREAMINFO header");
        }
        await this.parseDataBlock(header, packet.subarray(17));
        this.isMetadataComplete = header.lastBlock;
      }
      async parseDataBlock(blockHeader, pageData) {
        debug25(`blockHeader type=${blockHeader.type}, length=${blockHeader.length}`);
        switch (blockHeader.type) {
          case BlockType.STREAMINFO: {
            const streamInfo = BlockStreamInfo.get(pageData, 0);
            return this.flacParser.processsStreamInfo(streamInfo);
          }
          case BlockType.PADDING:
            break;
          case BlockType.APPLICATION:
            break;
          case BlockType.SEEKTABLE:
          case BlockType.CUESHEET:
            break;
          case BlockType.VORBIS_COMMENT:
            return this.flacParser.parseComment(pageData);
          case BlockType.PICTURE:
            if (!this.options.skipCovers) {
              this.validatePicture(pageData);
              const picture = new VorbisPictureToken(pageData.length).get(pageData, 0);
              return this.flacParser.addPictureTag(picture);
            }
            break;
          default:
            this.metadata.addWarning(`Unknown block type: ${blockHeader.type}`);
        }
      }
      validatePicture(data) {
        if (data.length < 32) {
          throw new FlacContentError3("Truncated Ogg/FLAC picture");
        }
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        const mimeLength = view.getUint32(4);
        if (mimeLength > data.length - 32) {
          throw new FlacContentError3("Ogg/FLAC picture MIME length exceeds block");
        }
        const descriptionLength = view.getUint32(8 + mimeLength);
        if (descriptionLength > data.length - 32 - mimeLength) {
          throw new FlacContentError3("Ogg/FLAC picture description length exceeds block");
        }
        const headerLength = 32 + mimeLength + descriptionLength;
        if (view.getUint32(headerLength - 4) !== data.length - headerLength) {
          throw new FlacContentError3("Ogg/FLAC picture data length does not match block");
        }
      }
      async flush() {
        if (this.packetLength > 0 || this.identified && !this.isMetadataComplete) {
          throw new FlacContentError3("Truncated Ogg/FLAC metadata packet");
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/OggParser.js
var OggParser_exports = {};
__export(OggParser_exports, {
  OggContentError: () => OggContentError,
  OggParser: () => OggParser
});
function supportsTailLookup(consumer) {
  return consumer instanceof OpusStream || consumer?.constructor === VorbisStream;
}
var import_debug26, OggContentError, debug26, maxPageSize, zeroChecksum, OggStream, OggParser;
var init_OggParser = __esm({
  "node_modules/music-metadata/lib/ogg/OggParser.js"() {
    import_debug26 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_TrackInfo();
    init_ParseError();
    init_type();
    init_OggCrc();
    init_OggStreamMetadata();
    init_OggToken();
    init_OpusStream();
    init_SpeexStream();
    init_TheoraStream();
    init_VorbisStream();
    OggContentError = class extends makeUnexpectedFileContentError("Ogg") {
    };
    debug26 = (0, import_debug26.default)("music-metadata:parser:ogg");
    maxPageSize = PageHeader.len + 255 + 255 * 255;
    zeroChecksum = new Uint8Array(4);
    OggStream = class {
      metadata;
      streamSerial;
      lastPageHeader;
      payloadBytes = 0;
      closed = false;
      options;
      pageConsumer;
      isSkeleton = false;
      constructor(metadata, streamSerial, options) {
        this.metadata = new OggStreamMetadata(metadata);
        this.streamSerial = streamSerial;
        this.options = options;
      }
      async parsePage(tokenizer, header, segmentTable) {
        debug26("serial=%s page#=%s, Ogg.id=%s", header.streamSerialNumber, header.pageSequenceNo, header.capturePattern);
        if (segmentTable) {
          if (await tokenizer.ignore(header.page_segments) !== header.page_segments) {
            throw new EndOfStreamError();
          }
        } else {
          segmentTable = await tokenizer.readToken(new SegmentTable(header));
        }
        debug26("totalPageSize=%s", segmentTable.totalPageSize);
        if (!header.headerType.firstPage && this.pageConsumer instanceof OpusStream && this.pageConsumer.isMetadataComplete) {
          if (tokenizer.fileInfo.size !== void 0 && segmentTable.totalPageSize > tokenizer.fileInfo.size - tokenizer.position) {
            throw new EndOfStreamError();
          }
          if (segmentTable.totalPageSize > 0) {
            if (await tokenizer.ignore(segmentTable.totalPageSize - 1) !== segmentTable.totalPageSize - 1) {
              throw new EndOfStreamError();
            }
            await tokenizer.readNumber(UINT8);
          }
          this.payloadBytes += segmentTable.totalPageSize;
          this.lastPageHeader = header;
          this.closed ||= header.headerType.lastPage;
          return;
        }
        const pageData = await readToken(tokenizer, new Uint8ArrayType(segmentTable.totalPageSize), this.options);
        this.payloadBytes += pageData.length;
        this.lastPageHeader = header;
        debug26("firstPage=%s, lastPage=%s, continued=%s", header.headerType.firstPage, header.headerType.lastPage, header.headerType.continued);
        if (header.headerType.firstPage) {
          this.metadata.setFormat("container", "Ogg");
          const idData = pageData.subarray(0, 7);
          const asciiId = Array.from(idData).filter((b) => b >= 32 && b <= 126).map((b) => String.fromCharCode(b)).join("");
          switch (asciiId) {
            case "vorbis":
              debug26(`Set Ogg stream serial ${header.streamSerialNumber}, codec=Vorbis`);
              this.pageConsumer = new VorbisStream(this.metadata, this.options);
              break;
            case "OpusHea":
              debug26("Set page consumer to Ogg/Opus");
              this.pageConsumer = new OpusStream(this.metadata, this.options, tokenizer);
              break;
            case "Speex  ":
              debug26("Set page consumer to Ogg/Speex");
              this.pageConsumer = new SpeexStream(this.metadata, this.options, tokenizer);
              break;
            case "fishead":
              this.isSkeleton = true;
              break;
            case "theora":
              debug26("Set page consumer to Ogg/Theora");
              this.pageConsumer = new TheoraStream(this.metadata, this.options, tokenizer);
              break;
            case "FLAC": {
              debug26("Set page consumer to Ogg/FLAC");
              const { FlacStream: FlacStream2 } = await Promise.resolve().then(() => (init_FlacStream(), FlacStream_exports));
              this.pageConsumer = new FlacStream2(this.metadata, this.options, tokenizer);
              break;
            }
            default:
              throw new OggContentError(`Ogg codec not recognized (id=${asciiId}`);
          }
        }
        if (header.headerType.lastPage) {
          this.closed = true;
        }
        if (this.isSkeleton) {
          return;
        }
        if (this.pageConsumer) {
          await this.pageConsumer.parsePage(header, pageData, segmentTable.lacingValues);
        } else {
          throw new Error("pageConsumer should be initialized");
        }
      }
    };
    OggParser = class extends BasicParser {
      streams = /* @__PURE__ */ new Map();
      /**
       * Parse page
       * @returns {Promise<void>}
       */
      async parse() {
        this.streams = /* @__PURE__ */ new Map();
        const maxLogicalStreams = getMaxMetadataEntries(this.options);
        let endOfStream = false;
        let stoppedEarly = false;
        let tailLookupAttempted = false;
        let tailHeader;
        const headerBuffer = getMaxMemoryAllocation(this.options) >= PageHeader.len + 255 ? new Uint8Array(PageHeader.len + 255) : void 0;
        try {
          do {
            const { header, segmentTable } = await this.readPageHeader(headerBuffer);
            let stream = this.streams.get(header.streamSerialNumber);
            if (!stream) {
              if (this.streams.size >= maxLogicalStreams) {
                throw new OggContentError("Logical stream count exceeds entry limit");
              }
              stream = new OggStream(this.metadata, header.streamSerialNumber, this.options);
              this.streams.set(header.streamSerialNumber, stream);
            }
            const metadataWasComplete = stream.pageConsumer?.isMetadataComplete;
            await stream.parsePage(this.tokenizer, header, segmentTable);
            if (this.options.duration && !tailLookupAttempted && this.streams.size === 1 && !stream.closed && supportsTailLookup(stream.pageConsumer) && stream.pageConsumer.isMetadataComplete) {
              tailLookupAttempted = true;
              const tail = await this.peekTail(header);
              if (tail) {
                tailHeader = tail.header;
                stream.payloadBytes += tail.payloadBytes;
                stream.closed = true;
                stoppedEarly = true;
                break;
              }
            }
            if (header.pageSequenceNo > 12 && !(stream.pageConsumer instanceof OpusStream && metadataWasComplete === false) && // A comment (including its cover art) may span more than 13 pages.
            [...this.streams.values()].every((stream2) => stream2.pageConsumer?.isMetadataComplete !== false) && // Without a validated tail, duration requires reaching the last page.
            !(this.options.duration && [...this.streams.values()].some((stream2) => stream2.pageConsumer?.durationOnLastPage))) {
              stoppedEarly = true;
              debug26("Stop processing Ogg stream");
              break;
            }
          } while (![...this.streams.values()].every((item) => item.closed));
        } catch (err) {
          if (err instanceof EndOfStreamError) {
            debug26("Reached end-of-stream");
            endOfStream = true;
          } else if (err instanceof OggContentError) {
            this.metadata.addWarning(`Corrupt Ogg content at ${this.tokenizer.position}`);
          } else {
            throw err;
          }
        }
        for (const stream of this.streams.values()) {
          if (!stream.closed) {
            if (!stoppedEarly) {
              this.metadata.addWarning(`End-of-stream reached before reaching last page in Ogg stream serial=${stream.streamSerial}`);
            }
            await stream.pageConsumer?.flush();
          }
          if (stream.pageConsumer instanceof OpusStream) {
            stream.pageConsumer.calculateDuration(endOfStream, tailHeader ?? stream.lastPageHeader);
          } else if (stream.pageConsumer instanceof VorbisStream && tailHeader) {
            stream.pageConsumer.calculateDuration(endOfStream, tailHeader);
          } else {
            stream.pageConsumer?.calculateDuration(endOfStream);
          }
          const format = stream.metadata.format;
          if (format.hasAudio) {
            const track = createAudioTrackInfo(format);
            track.id = stream.streamSerial;
            if (format.codec === "Opus") {
              delete track.bitrate;
              if (track.duration && track.duration > 0 && stream.closed) {
                track.bitrate = stream.payloadBytes * 8 / track.duration;
              }
            }
            if (format.codec === "Opus" && track.audio) {
              track.audio.outputSamplingFrequency = 48e3;
            }
            this.metadata.addStreamInfo(track);
          } else if (format.hasVideo) {
            const track = format.trackInfo[0] ?? { type: TrackType.video, codecName: format.codec };
            track.id = stream.streamSerial;
            if (track.duration && track.duration > 0 && (stream.closed || endOfStream)) {
              track.bitrate = stream.payloadBytes * 8 / track.duration;
            }
            this.metadata.addStreamInfo(track);
          }
        }
        for (const flag of ["hasAudio", "hasVideo"]) {
          const present = [...this.streams.values()].some((stream) => stream.metadata.format[flag] === true);
          if (this.metadata.format[flag] !== present) {
            this.metadata.setFormat(flag, present);
          }
        }
      }
      async readPageHeader(buffer) {
        if (!isRandomAccessTokenizer(this.tokenizer)) {
          buffer = void 0;
        }
        const bytesRead = buffer ? await this.tokenizer.peekBuffer(buffer, { mayBeLess: true }) : 0;
        if (buffer && bytesRead < PageHeader.len) {
          throw new EndOfStreamError();
        }
        const header = buffer ? PageHeader.get(buffer, 0) : await this.tokenizer.readToken(PageHeader);
        if (buffer) {
          if (await this.tokenizer.ignore(PageHeader.len) !== PageHeader.len) {
            throw new EndOfStreamError();
          }
        }
        if (header.capturePattern !== "OggS") {
          throw new OggContentError("Invalid Ogg capture pattern");
        }
        if (!buffer) {
          return { header };
        }
        const table2 = new SegmentTable(header);
        if (bytesRead < PageHeader.len + table2.len) {
          return { header };
        }
        return { header, segmentTable: table2.get(buffer, PageHeader.len) };
      }
      /** Peek without committing the cursor, so an invalid tail can fall back to page scanning. */
      async peekTail(currentHeader) {
        const fileSize = this.tokenizer.fileInfo.size;
        const scanSize = maxPageSize;
        if (fileSize === void 0 || fileSize - this.tokenizer.position <= scanSize || scanSize > getMaxMemoryAllocation(this.options) || !isRandomAccessTokenizer(this.tokenizer)) {
          return;
        }
        const buffer = new Uint8Array(scanSize);
        try {
          if (await this.tokenizer.peekBuffer(buffer, { position: fileSize - scanSize, mayBeLess: true }) !== scanSize) {
            return;
          }
        } catch (error) {
          if (error instanceof EndOfStreamError) {
            return;
          }
          throw error;
        }
        for (let offset = buffer.indexOf(79); offset >= 0 && offset <= buffer.length - PageHeader.len; offset = buffer.indexOf(79, offset + 1)) {
          if (buffer[offset + 1] !== 103 || buffer[offset + 2] !== 103 || buffer[offset + 3] !== 83) {
            continue;
          }
          const header = PageHeader.get(buffer, offset);
          const payloadOffset = offset + PageHeader.len + header.page_segments;
          if (payloadOffset > buffer.length) {
            continue;
          }
          let pageEnd = payloadOffset;
          for (let index = offset + PageHeader.len; index < payloadOffset; ++index) {
            pageEnd += buffer[index];
          }
          if (pageEnd !== buffer.length) {
            continue;
          }
          if (header.version !== 0 || (buffer[offset + 5] & ~1) !== 4 || header.streamSerialNumber !== currentHeader.streamSerialNumber || header.pageSequenceNo <= currentHeader.pageSequenceNo || !Number.isSafeInteger(header.absoluteGranulePosition) || header.absoluteGranulePosition < Math.max(0, currentHeader.absoluteGranulePosition)) {
            return;
          }
          let checksum = crc(buffer.subarray(offset, offset + 22));
          checksum = crc(zeroChecksum, checksum);
          if (crc(buffer.subarray(offset + 26, pageEnd), checksum) === header.pageChecksum) {
            const scan = await this.scanTail(currentHeader, fileSize - scanSize + offset);
            if (!scan || header.absoluteGranulePosition < scan.granule) {
              return;
            }
            const candidate = buffer.slice(offset, pageEnd);
            try {
              if (await this.tokenizer.peekBuffer(buffer, {
                position: fileSize - scanSize + offset,
                length: candidate.length,
                mayBeLess: true
              }) !== candidate.length || !candidate.every((byte, index) => byte === buffer[index])) {
                return;
              }
            } catch (error) {
              if (error instanceof EndOfStreamError) {
                return;
              }
              throw error;
            }
            return { header, payloadBytes: scan.payloadBytes + pageEnd - payloadOffset };
          }
          return;
        }
      }
      /** Validate intervening pages and collect their payload sizes and latest completed granule. */
      async scanTail(currentHeader, tailOffset) {
        const start = this.tokenizer.position;
        let payloadBytes = 0;
        let granule = Math.max(0, currentHeader.absoluteGranulePosition);
        const scanSize = maxPageSize;
        const buffer = new Uint8Array(scanSize);
        let bufferStart = start;
        let bufferLength = 0;
        let scanPosition = start;
        try {
          while (scanPosition < tailOffset) {
            if (scanPosition + PageHeader.len > bufferStart + bufferLength) {
              bufferStart = scanPosition;
              bufferLength = await this.tokenizer.peekBuffer(buffer, {
                position: bufferStart,
                length: Math.min(scanSize, tailOffset - bufferStart),
                mayBeLess: true
              });
              if (bufferLength < PageHeader.len) {
                return;
              }
            }
            let offset = scanPosition - bufferStart;
            if (buffer[offset] !== 79 || buffer[offset + 1] !== 103 || buffer[offset + 2] !== 103 || buffer[offset + 3] !== 83) {
              return;
            }
            let header = PageHeader.get(buffer, offset);
            if (offset + PageHeader.len + header.page_segments > bufferLength) {
              bufferStart = scanPosition;
              bufferLength = await this.tokenizer.peekBuffer(buffer, {
                position: bufferStart,
                length: Math.min(scanSize, tailOffset - bufferStart),
                mayBeLess: true
              });
              if (bufferLength < PageHeader.len) {
                return;
              }
              offset = 0;
              if (buffer[offset] !== 79 || buffer[offset + 1] !== 103 || buffer[offset + 2] !== 103 || buffer[offset + 3] !== 83) {
                return;
              }
              header = PageHeader.get(buffer, offset);
            }
            const tableEnd = offset + PageHeader.len + header.page_segments;
            if (tableEnd > bufferLength) {
              return;
            }
            let payloadLength = 0;
            for (let index = offset + PageHeader.len; index < offset + PageHeader.len + header.page_segments; ++index) {
              payloadLength += buffer[index];
            }
            const pageLength = PageHeader.len + header.page_segments + payloadLength;
            if (scanPosition + pageLength > tailOffset) {
              return;
            }
            if (header.streamSerialNumber !== currentHeader.streamSerialNumber || header.headerType.lastPage || header.headerType.firstPage) {
              return;
            }
            payloadBytes += payloadLength;
            if (header.absoluteGranulePosition >= 0) {
              granule = header.absoluteGranulePosition;
            }
            scanPosition += pageLength;
          }
        } catch {
          return;
        } finally {
          const tokenizer = this.tokenizer;
          if (isRandomAccessTokenizer(tokenizer)) {
            tokenizer.setPosition(start);
          }
        }
        return { payloadBytes, granule };
      }
    };
  }
});

// node_modules/music-metadata/lib/ogg/OggLoader.js
var oggParserLoader;
var init_OggLoader = __esm({
  "node_modules/music-metadata/lib/ogg/OggLoader.js"() {
    oggParserLoader = {
      parserType: "ogg",
      extensions: [".ogg", ".ogv", ".oga", ".ogm", ".ogx", ".opus", ".spx"],
      mimeTypes: ["application/ogg", "audio/ogg", "audio/opus", "audio/speex", "video/ogg"],
      // RFC 5334, RFC 7845, RFC 6716, RFC 5574
      async load() {
        return (await Promise.resolve().then(() => (init_OggParser(), OggParser_exports))).OggParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/riff/RiffChunk.js
var Header6, ListInfoTagValue;
var init_RiffChunk = __esm({
  "node_modules/music-metadata/lib/riff/RiffChunk.js"() {
    init_lib3();
    Header6 = {
      len: 8,
      get: (buf, off) => {
        return {
          // Group-ID
          chunkID: new StringType(4, "latin1").get(buf, off),
          // Size
          chunkSize: UINT32_LE.get(buf, off + 4)
        };
      }
    };
    ListInfoTagValue = class {
      encoding;
      len;
      tagHeader;
      constructor(tagHeader, encoding = "latin1") {
        this.encoding = encoding;
        this.tagHeader = tagHeader;
        this.len = tagHeader.chunkSize;
        this.len += this.len & 1;
      }
      get(buf, off) {
        return new StringType(this.tagHeader.chunkSize, this.encoding).get(buf, off).split("\0", 1)[0];
      }
    };
  }
});

// node_modules/music-metadata/lib/wav/WaveChunk.js
function hasStandardSubFormatGuid(buf, off) {
  for (let i = 0; i < WaveFormatExtensibleSubFormatSuffix.length; i++) {
    if (buf[off + i] !== WaveFormatExtensibleSubFormatSuffix[i]) {
      return false;
    }
  }
  return true;
}
function isLosslessWaveFormat(wFormatTag) {
  return wFormatTag === WaveFormat.PCM || wFormatTag === WaveFormat.IEEE_FLOAT || wFormatTag === WaveFormat.FLAC;
}
function getBitsPerSample(format) {
  if (format.wFormatTag === WaveFormat.PCM && format.wValidBitsPerSample !== void 0 && format.wValidBitsPerSample > 0 && format.wValidBitsPerSample <= format.wBitsPerSample) {
    return format.wValidBitsPerSample;
  }
  return format.wBitsPerSample;
}
var WaveContentError, WaveFormat, WaveFormatNameMap, WaveFormatExtensibleSubFormatSuffix, Format, FactChunk;
var init_WaveChunk = __esm({
  "node_modules/music-metadata/lib/wav/WaveChunk.js"() {
    init_lib3();
    init_ParseError();
    WaveContentError = class extends makeUnexpectedFileContentError("Wave") {
    };
    WaveFormat = {
      PCM: 1,
      ADPCM: 2,
      IEEE_FLOAT: 3,
      ALAW: 6,
      MULAW: 7,
      DVI_ADPCM: 17,
      GSM610: 49,
      // MPEG-4 and AAC Audio Types
      MPEG_ADTS_AAC: 5632,
      MPEG_LOAS: 5634,
      RAW_AAC1: 255,
      // Dolby Audio Types
      DOLBY_AC3_SPDIF: 146,
      DVM: 8192,
      RAW_SPORT: 576,
      ESST_AC3: 577,
      DRM: 9,
      DTS2: 8193,
      MPEG: 80,
      MPEGLAYER3: 85,
      FLAC: 61868,
      // The actual format is identified by the SubFormat GUID
      EXTENSIBLE: 65534
    };
    WaveFormatNameMap = {
      [WaveFormat.PCM]: "PCM",
      [WaveFormat.ADPCM]: "ADPCM",
      [WaveFormat.IEEE_FLOAT]: "IEEE_FLOAT",
      [WaveFormat.ALAW]: "ALAW",
      [WaveFormat.MULAW]: "MULAW",
      [WaveFormat.DVI_ADPCM]: "DVI_ADPCM",
      [WaveFormat.GSM610]: "GSM610",
      [WaveFormat.MPEG_ADTS_AAC]: "MPEG_ADTS_AAC",
      [WaveFormat.MPEG_LOAS]: "MPEG_LOAS",
      [WaveFormat.RAW_AAC1]: "RAW_AAC1",
      [WaveFormat.DOLBY_AC3_SPDIF]: "DOLBY_AC3_SPDIF",
      [WaveFormat.DVM]: "DVM",
      [WaveFormat.RAW_SPORT]: "RAW_SPORT",
      [WaveFormat.ESST_AC3]: "ESST_AC3",
      [WaveFormat.DRM]: "DRM",
      [WaveFormat.DTS2]: "DTS2",
      [WaveFormat.MPEG]: "MPEG",
      [WaveFormat.MPEGLAYER3]: "MPEGLAYER3",
      [WaveFormat.FLAC]: "FLAC"
    };
    WaveFormatExtensibleSubFormatSuffix = new Uint8Array([
      0,
      0,
      0,
      0,
      16,
      0,
      128,
      0,
      0,
      170,
      0,
      56,
      155,
      113
    ]);
    Format = class {
      len;
      constructor(header) {
        if (header.chunkSize < 16) {
          throw new WaveContentError("Invalid chunk size");
        }
        this.len = header.chunkSize;
      }
      get(buf, off) {
        let wFormatTag = UINT16_LE.get(buf, off);
        let wValidBitsPerSample;
        if (wFormatTag === WaveFormat.EXTENSIBLE && this.len >= 40 && off + 40 <= buf.length) {
          const cbSize = UINT16_LE.get(buf, off + 16);
          if (cbSize >= 22) {
            wValidBitsPerSample = UINT16_LE.get(buf, off + 18);
            if (hasStandardSubFormatGuid(buf, off + 26)) {
              wFormatTag = UINT16_LE.get(buf, off + 24);
            }
          }
        }
        return {
          wFormatTag,
          nChannels: UINT16_LE.get(buf, off + 2),
          nSamplesPerSec: UINT32_LE.get(buf, off + 4),
          nAvgBytesPerSec: UINT32_LE.get(buf, off + 8),
          nBlockAlign: UINT16_LE.get(buf, off + 12),
          wBitsPerSample: UINT16_LE.get(buf, off + 14),
          wValidBitsPerSample
        };
      }
    };
    FactChunk = class {
      len;
      constructor(header) {
        if (header.chunkSize < 4) {
          throw new WaveContentError("Invalid fact chunk size.");
        }
        this.len = header.chunkSize;
      }
      get(buf, off) {
        return {
          dwSampleLength: UINT32_LE.get(buf, off)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/wav/BwfChunk.js
var BroadcastAudioExtensionChunk;
var init_BwfChunk = __esm({
  "node_modules/music-metadata/lib/wav/BwfChunk.js"() {
    init_lib3();
    init_Util();
    init_WaveChunk();
    BroadcastAudioExtensionChunk = class {
      len;
      constructor(length) {
        if (length < 348) {
          throw new WaveContentError("BWF extension is shorter than its 348-byte base header");
        }
        this.len = Math.min(length, 422);
      }
      get(uint8array, off) {
        const version = UINT16_LE.get(uint8array, off + 346);
        if (version >= 2 && this.len < 422) {
          throw new WaveContentError("BWF v2 extension is missing loudness fields");
        }
        const result = {
          description: stripNulls(new StringType(256, "ascii").get(uint8array, off)).trim(),
          originator: stripNulls(new StringType(32, "ascii").get(uint8array, off + 256)).trim(),
          originatorReference: stripNulls(new StringType(32, "ascii").get(uint8array, off + 288)).trim(),
          originationDate: stripNulls(new StringType(10, "ascii").get(uint8array, off + 320)).trim(),
          originationTime: stripNulls(new StringType(8, "ascii").get(uint8array, off + 330)).trim(),
          timeReferenceLow: UINT32_LE.get(uint8array, off + 338),
          timeReferenceHigh: UINT32_LE.get(uint8array, off + 342),
          version
        };
        if (version >= 1 && this.len >= 412) {
          result.umid = new Uint8ArrayType(64).get(uint8array, off + 348);
        }
        if (version >= 2) {
          const fields = [
            "loudnessValue",
            "loudnessRange",
            "maxTruePeakLevel",
            "maxMomentaryLoudness",
            "maxShortTermLoudness"
          ];
          for (const [index, field] of fields.entries()) {
            const value = INT16_LE.get(uint8array, off + 412 + index * 2);
            if (value >= (field === "loudnessRange" ? 0 : -9999) && value <= 9999) {
              result[field] = value;
            }
          }
        }
        return result;
      }
    };
  }
});

// node_modules/music-metadata/lib/wav/WaveParser.js
var WaveParser_exports = {};
__export(WaveParser_exports, {
  WaveParser: () => WaveParser
});
var import_debug27, debug27, WaveParser;
var init_WaveParser = __esm({
  "node_modules/music-metadata/lib/wav/WaveParser.js"() {
    import_debug27 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_Allocation();
    init_BasicParser();
    init_FourCC();
    init_EmbeddedID3v2();
    init_RiffChunk();
    init_BwfChunk();
    init_WaveChunk();
    init_WaveChunk();
    debug27 = (0, import_debug27.default)("music-metadata:parser:RIFF");
    WaveParser = class extends BasicParser {
      // CSET applies to the whole file, including INFO chunks preceding it.
      codePage;
      pendingInfoTags = [];
      fact;
      blockAlign = 0;
      avgBytesPerSec = 0;
      async parse() {
        const riffHeader = await this.readToken(Header6);
        debug27(`pos=${this.tokenizer.position}, parse: chunkID=${riffHeader.chunkID}`);
        if (riffHeader.chunkID !== "RIFF") {
          return;
        }
        this.metadata.setAudioOnly();
        await this.parseRiffChunk(riffHeader.chunkSize).catch((err) => {
          if (!(err instanceof EndOfStreamError)) {
            throw err;
          }
        });
        await this.flushInfoTags();
      }
      async parseRiffChunk(chunkSize) {
        const type = await this.readToken(FourCcToken);
        this.metadata.setFormat("container", type);
        switch (type) {
          case "WAVE":
            return this.readWaveChunk(chunkSize - FourCcToken.len);
          default:
            throw new WaveContentError(`Unsupported RIFF format: RIFF/${type}`);
        }
      }
      async readWaveChunk(remaining) {
        while (remaining >= Header6.len) {
          const header = await this.readToken(Header6);
          remaining -= Header6.len;
          if (header.chunkSize > remaining) {
            this.metadata.addWarning("Data chunk size exceeds file size");
            if (["CSET", "LIST", "fact", "fmt ", "id3 ", "ID3 ", "bext"].includes(header.chunkID)) {
              throw new WaveContentError(`Chunk ${header.chunkID} size ${header.chunkSize} exceeds remaining RIFF data ${remaining}`);
            }
          }
          remaining -= header.chunkSize + (header.chunkSize & 1);
          debug27(`pos=${this.tokenizer.position}, readChunk: chunkID=RIFF/WAVE/${header.chunkID}`);
          switch (header.chunkID) {
            case "CSET": {
              if (header.chunkSize < 8) {
                throw new WaveContentError("CSET chunk must contain at least 8 bytes");
              }
              const cset = await this.readToken(new Uint8ArrayType(header.chunkSize));
              this.codePage = UINT16_LE.get(cset, 0);
              if (!this.getInfoEncoding()) {
                this.metadata.addWarning(`Unsupported RIFF CSET code page: ${this.codePage}; LIST/INFO tags will be omitted`);
              }
              await this.flushInfoTags();
              break;
            }
            case "LIST":
              await this.parseListTag(header);
              break;
            case "fact":
              this.fact = await this.readToken(new FactChunk(header));
              break;
            case "fmt ": {
              const fmt = await this.readToken(new Format(header));
              let subFormat = WaveFormatNameMap[fmt.wFormatTag];
              if (!subFormat) {
                debug27(`WAVE/non-PCM format=${fmt.wFormatTag}`);
                subFormat = `non-PCM (${fmt.wFormatTag})`;
              }
              this.metadata.setFormat("codec", subFormat);
              this.metadata.setFormat("lossless", isLosslessWaveFormat(fmt.wFormatTag));
              this.metadata.setFormat("bitsPerSample", getBitsPerSample(fmt));
              this.metadata.setFormat("sampleRate", fmt.nSamplesPerSec);
              this.metadata.setFormat("numberOfChannels", fmt.nChannels);
              this.blockAlign = fmt.nBlockAlign;
              this.avgBytesPerSec = fmt.nAvgBytesPerSec;
              break;
            }
            case "id3 ":
            // The way Picard, FooBar currently stores, ID3 meta-data
            case "ID3 ": {
              await parseEmbeddedID3v2(this.metadata, this.tokenizer, this.options, header.chunkSize);
              break;
            }
            case "data": {
              let chunkSize = header.chunkSize;
              if (this.tokenizer.fileInfo.size) {
                const calcRemaining = this.tokenizer.fileInfo.size - this.tokenizer.position;
                if (calcRemaining < chunkSize) {
                  this.metadata.addWarning("data chunk length exceeding file length");
                  chunkSize = calcRemaining;
                }
              }
              const numberOfSamples = this.fact ? this.fact.dwSampleLength : chunkSize === 4294967295 ? void 0 : chunkSize / this.blockAlign;
              if (numberOfSamples) {
                this.metadata.setFormat("numberOfSamples", numberOfSamples);
                if (this.metadata.format.sampleRate) {
                  this.metadata.setFormat("duration", numberOfSamples / this.metadata.format.sampleRate);
                }
              }
              if (this.avgBytesPerSec > 0) {
                this.metadata.setFormat("bitrate", this.avgBytesPerSec * 8);
              } else if (this.metadata.format.duration) {
                this.metadata.setFormat("bitrate", chunkSize * 8 / this.metadata.format.duration);
              }
              await this.tokenizer.ignore(header.chunkSize);
              break;
            }
            case "bext": {
              const token = new BroadcastAudioExtensionChunk(header.chunkSize);
              const bext = await this.readToken(token);
              for (const key of Object.keys(bext)) {
                await this.metadata.addTag("exif", `bext.${key}`, bext[key]);
              }
              const bextRemaining = header.chunkSize - token.len;
              await this.tokenizer.ignore(bextRemaining);
              break;
            }
            case "\0\0\0\0":
              debug27(`Ignore padding chunk: RIFF/${header.chunkID} of ${header.chunkSize} bytes`);
              this.metadata.addWarning(`Ignore chunk: RIFF/${header.chunkID}`);
              await this.tokenizer.ignore(header.chunkSize);
              break;
            default:
              debug27(`Ignore chunk: RIFF/${header.chunkID} of ${header.chunkSize} bytes`);
              this.metadata.addWarning(`Ignore chunk: RIFF/${header.chunkID}`);
              await this.tokenizer.ignore(header.chunkSize);
          }
          if (header.chunkSize % 2 === 1) {
            debug27("Read odd padding byte");
            await this.tokenizer.ignore(1);
          }
        }
      }
      async parseListTag(listHeader) {
        const listType = await this.readToken(new StringType(4, "latin1"));
        debug27("pos=%s, parseListTag: chunkID=RIFF/WAVE/LIST/%s", this.tokenizer.position, listType);
        switch (listType) {
          case "INFO":
            return this.parseRiffInfoTags(listHeader.chunkSize - 4);
          default:
            this.metadata.addWarning(`Ignore chunk: RIFF/WAVE/LIST/${listType}`);
            debug27(`Ignoring chunkID=RIFF/WAVE/LIST/${listType}`);
            return this.tokenizer.ignore(listHeader.chunkSize - 4).then();
        }
      }
      async parseRiffInfoTags(chunkSize) {
        while (chunkSize >= 8) {
          const header = await this.readToken(Header6);
          const valueToken = new ListInfoTagValue(header);
          if (this.codePage === void 0 && this.pendingInfoTags.length >= getMaxMetadataEntries(this.options)) {
            throw new WaveContentError("Pending RIFF INFO tag count exceeds entry limit");
          }
          if (valueToken.len > chunkSize - 8) {
            throw new WaveContentError("RIFF INFO tag size exceeds remaining LIST data");
          }
          const bytes = await this.readToken(new Uint8ArrayType(valueToken.len));
          if (this.codePage === void 0) {
            this.metadata.registerTagType("exif");
            this.pendingInfoTags.push({ header, bytes });
          } else {
            await this.addInfoTag(header, bytes);
          }
          chunkSize -= 8 + valueToken.len;
        }
        if (chunkSize !== 0) {
          throw new WaveContentError(`Illegal remaining size: ${chunkSize}`);
        }
      }
      async addInfoTag(header, bytes) {
        const encoding = this.getInfoEncoding();
        if (encoding) {
          const value = new ListInfoTagValue(header, encoding).get(bytes, 0);
          await this.metadata.addTag("exif", header.chunkID, value);
        }
      }
      async flushInfoTags() {
        for (const { header, bytes } of this.pendingInfoTags.splice(0)) {
          await this.addInfoTag(header, bytes);
        }
      }
      getInfoEncoding() {
        switch (this.codePage) {
          case void 0:
          case 0:
          case 28591:
            return "latin1";
          case 1252:
            return "windows-1252";
          case 65001:
            return "utf-8";
          default:
            return void 0;
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/wav/WaveLoader.js
var riffParserLoader;
var init_WaveLoader = __esm({
  "node_modules/music-metadata/lib/wav/WaveLoader.js"() {
    riffParserLoader = {
      parserType: "riff",
      extensions: [".wav", ".wave", ".bwf"],
      mimeTypes: ["audio/vnd.wave", "audio/wav", "audio/wave"],
      async load() {
        return (await Promise.resolve().then(() => (init_WaveParser(), WaveParser_exports))).WaveParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/wavpack/WavPackToken.js
function isBitSet3(flags, bitOffset) {
  return getBitAllignedNumber2(flags, bitOffset, 1) === 1;
}
function getBitAllignedNumber2(flags, bitOffset, len) {
  return flags >>> bitOffset & 4294967295 >>> 32 - len;
}
var SampleRates, BlockHeaderToken, MetadataIdToken;
var init_WavPackToken = __esm({
  "node_modules/music-metadata/lib/wavpack/WavPackToken.js"() {
    init_lib3();
    init_FourCC();
    SampleRates = [
      6e3,
      8e3,
      9600,
      11025,
      12e3,
      16e3,
      22050,
      24e3,
      32e3,
      44100,
      48e3,
      64e3,
      88200,
      96e3,
      192e3,
      -1
    ];
    BlockHeaderToken = {
      len: 32,
      get: (buf, off) => {
        const flags = UINT32_LE.get(buf, off + 24);
        const totalSamples = UINT32_LE.get(buf, off + 12);
        const res = {
          // should equal 'wvpk'
          BlockID: FourCcToken.get(buf, off),
          //  0x402 to 0x410 are valid for decode
          blockSize: UINT32_LE.get(buf, off + 4),
          //  0x402 (1026) to 0x410 are valid for decode
          version: UINT16_LE.get(buf, off + 8),
          //  40-bit total samples for entire file (if block_index == 0 and a value of -1 indicates an unknown length)
          // The low-word sentinel is unknown regardless of the high byte; the total uses radix 0xffffffff.
          totalSamples: totalSamples === 4294967295 ? -1 : totalSamples + buf[off + 11] * 4294967295,
          // 40-bit block_index
          blockIndex: UINT32_LE.get(buf, off + 16) + buf[off + 10] * 4294967296,
          // 40-bit total samples for entire file (if block_index == 0 and a value of -1 indicates an unknown length)
          blockSamples: UINT32_LE.get(buf, off + 20),
          // various flags for id and decoding
          flags: {
            bitsPerSample: (1 + getBitAllignedNumber2(flags, 0, 2)) * 8,
            isMono: isBitSet3(flags, 2),
            isHybrid: isBitSet3(flags, 3),
            isJointStereo: isBitSet3(flags, 4),
            crossChannel: isBitSet3(flags, 5),
            hybridNoiseShaping: isBitSet3(flags, 6),
            floatingPoint: isBitSet3(flags, 7),
            samplingRate: SampleRates[getBitAllignedNumber2(flags, 23, 4)],
            isDSD: isBitSet3(flags, 31),
            isInitialBlock: isBitSet3(flags, 11),
            isFinalBlock: isBitSet3(flags, 12)
          },
          // crc for actual decoded data
          crc: new Uint8ArrayType(4).get(buf, off + 28)
        };
        if (res.flags.isDSD && res.totalSamples >= 0) {
          res.totalSamples *= 8;
        }
        return res;
      }
    };
    MetadataIdToken = {
      len: 1,
      get: (buf, off) => {
        return {
          functionId: getBitAllignedNumber2(buf[off], 0, 6),
          // functionId overlaps with isOptional flag
          isOptional: isBitSet3(buf[off], 5),
          isOddSize: isBitSet3(buf[off], 6),
          largeBlock: isBitSet3(buf[off], 7)
        };
      }
    };
  }
});

// node_modules/music-metadata/lib/wavpack/WavPackParser.js
var WavPackParser_exports = {};
__export(WavPackParser_exports, {
  WavPackContentError: () => WavPackContentError,
  WavPackParser: () => WavPackParser
});
var import_debug28, debug28, WavPackContentError, WavPackParser;
var init_WavPackParser = __esm({
  "node_modules/music-metadata/lib/wavpack/WavPackParser.js"() {
    import_debug28 = __toESM(require_src(), 1);
    init_lib();
    init_lib3();
    init_APEv2Parser();
    init_BasicParser();
    init_FourCC();
    init_Util();
    init_ParseError();
    init_WavPackToken();
    debug28 = (0, import_debug28.default)("music-metadata:parser:WavPack");
    WavPackContentError = class extends makeUnexpectedFileContentError("WavPack") {
    };
    WavPackParser = class extends BasicParser {
      audioDataSize = 0;
      sampleRate = 0;
      dsdMultiplier = 1;
      physicalEof = false;
      async parse() {
        this.metadata.setAudioOnly();
        this.audioDataSize = 0;
        await this.parseWavPackBlocks();
        if (this.physicalEof) {
          return;
        }
        return tryParseApeHeader(this.metadata, this.tokenizer, this.options);
      }
      async parseWavPackBlocks() {
        let totalSamples;
        let sampleExtent = 0;
        let groupIndex;
        let groupSamples = 0;
        let complete = true;
        let isDsd = false;
        const preamble = new Uint8Array(4);
        while (true) {
          if (await this.tokenizer.peekBuffer(preamble, { mayBeLess: true }) < 4) {
            this.physicalEof = true;
            break;
          }
          const blockId = FourCcToken.get(preamble, 0);
          if (blockId !== "wvpk") {
            break;
          }
          const header = await this.tokenizer.readToken(BlockHeaderToken);
          if (header.BlockID !== "wvpk") {
            throw new WavPackContentError("Invalid WavPack Block-ID");
          }
          debug28(`WavPack header blockIndex=${header.blockIndex}, len=${BlockHeaderToken.len}`);
          if (header.blockIndex === 0 && !this.metadata.format.container) {
            this.metadata.setFormat("container", "WavPack");
            this.metadata.setFormat("lossless", !header.flags.isHybrid);
            this.metadata.setFormat("bitsPerSample", header.flags.bitsPerSample);
            this.sampleRate = header.flags.samplingRate;
            isDsd = header.flags.isDSD;
            totalSamples = header.totalSamples > 0 ? header.totalSamples : void 0;
            this.metadata.setFormat("numberOfChannels", header.flags.isMono ? 1 : 2);
            this.metadata.setFormat("codec", header.flags.isDSD ? "DSD" : "PCM");
          }
          const ignoreBytes = header.blockSize - (BlockHeaderToken.len - 8);
          if (ignoreBytes < 0 || this.tokenizer.fileInfo.size !== void 0 && ignoreBytes > this.tokenizer.fileInfo.size - this.tokenizer.position) {
            throw new WavPackContentError("WavPack block exceeds available input");
          }
          if (header.blockIndex === 0) {
            await this.parseMetadataSubBlock(header, ignoreBytes);
          } else if (await this.tokenizer.ignore(ignoreBytes) !== ignoreBytes) {
            throw new EndOfStreamError();
          }
          if (header.blockSamples > 0) {
            if (header.flags.isInitialBlock) {
              complete &&= groupIndex === void 0 && header.blockIndex === sampleExtent;
              groupIndex = header.blockIndex;
              groupSamples = header.blockSamples;
            }
            complete &&= groupIndex === header.blockIndex && groupSamples === header.blockSamples && isDsd === header.flags.isDSD;
            if (header.flags.isFinalBlock) {
              sampleExtent = header.blockIndex + header.blockSamples;
              groupIndex = void 0;
            }
            this.audioDataSize += header.blockSize;
          }
        }
        if (totalSamples === void 0 && complete && groupIndex === void 0 && sampleExtent > 0) {
          totalSamples = sampleExtent * (isDsd ? 8 : 1);
        } else if (totalSamples === void 0 && (!complete || groupIndex !== void 0)) {
          this.metadata.addWarning("Cannot determine WavPack duration from incomplete or non-contiguous blocks");
        }
        const samplingRate = this.sampleRate * this.dsdMultiplier;
        if (samplingRate > 0 && Number.isSafeInteger(samplingRate)) {
          this.metadata.setFormat("sampleRate", samplingRate);
        }
        if (totalSamples !== void 0) {
          this.metadata.setFormat("numberOfSamples", totalSamples);
          const rate = this.metadata.format.sampleRate;
          if (rate && rate > 0) {
            this.metadata.setFormat("duration", totalSamples / rate);
          }
        }
        if (this.metadata.format.duration) {
          this.metadata.setFormat("bitrate", this.audioDataSize * 8 / this.metadata.format.duration);
        }
      }
      /**
       * Ref: http://www.wavpack.com/WavPack5FileFormat.pdf, 3.0 Metadata Sub-blocks
       * @param header Header
       * @param remainingLength Remaining length
       */
      async parseMetadataSubBlock(header, remainingLength) {
        let remaining = remainingLength;
        while (remaining > MetadataIdToken.len) {
          const id = await this.tokenizer.readToken(MetadataIdToken);
          const dataSizeInWords = await this.tokenizer.readNumber(id.largeBlock ? UINT24_LE : UINT8);
          const headerSize = MetadataIdToken.len + (id.largeBlock ? UINT24_LE.len : UINT8.len);
          if (dataSizeInWords * 2 > remaining - headerSize) {
            throw new WavPackContentError("Metadata sub-block exceeds its enclosing block");
          }
          const data = await this.readToken(new Uint8ArrayType(dataSizeInWords * 2 - (id.isOddSize ? 1 : 0)));
          debug28(`Metadata Sub-Blocks functionId=0x${id.functionId.toString(16)}, id.largeBlock=${id.largeBlock},data-size=${data.length}`);
          switch (id.functionId) {
            case 0:
              break;
            case 14: {
              debug28("ID_DSD_BLOCK");
              if (data.length < 1) {
                throw new WavPackContentError("Truncated WavPack DSD metadata");
              }
              const mp = 2 ** UINT8.get(data, 0);
              this.dsdMultiplier = mp * 8;
              if (!header.flags.isDSD) {
                throw new WavPackContentError("Only expect DSD block if DSD-flag is set");
              }
              break;
            }
            case 39:
              if (data.length < 3) {
                throw new WavPackContentError("Truncated WavPack sample rate");
              }
              this.sampleRate = UINT24_LE.get(data, 0);
              break;
            case 36:
              debug28("ID_ALT_TRAILER: trailer for non-wav files");
              break;
            case 38:
              this.metadata.setFormat("audioMD5", data);
              break;
            case 47:
              debug28(`ID_BLOCK_CHECKSUM: checksum=${uint8ArrayToHex(data)}`);
              break;
            default:
              debug28(`Ignore unsupported meta-sub-block-id functionId=0x${id.functionId.toString(16)}`);
              break;
          }
          remaining -= MetadataIdToken.len + (id.largeBlock ? UINT24_LE.len : UINT8.len) + dataSizeInWords * 2;
          debug28(`remainingLength=${remaining}`);
          if (id.isOddSize) {
            await this.tokenizer.ignore(1);
          }
        }
        if (remaining !== 0) {
          throw new WavPackContentError("metadata-sub-block should fit it remaining length");
        }
      }
    };
  }
});

// node_modules/music-metadata/lib/wavpack/WavPackLoader.js
var wavpackParserLoader;
var init_WavPackLoader = __esm({
  "node_modules/music-metadata/lib/wavpack/WavPackLoader.js"() {
    wavpackParserLoader = {
      parserType: "wavpack",
      extensions: [".wv", ".wvp"],
      mimeTypes: ["audio/wavpack"],
      async load() {
        return (await Promise.resolve().then(() => (init_WavPackParser(), WavPackParser_exports))).WavPackParser;
      }
    };
  }
});

// node_modules/music-metadata/lib/ParserFactory.js
function parseHttpContentType(contentType) {
  const type = parse(contentType);
  const mime = parse2(type.type);
  return {
    type: mime.type,
    subtype: mime.subtype,
    suffix: mime.suffix,
    parameters: type.parameters
  };
}
function getExtension(fname) {
  const i = fname.lastIndexOf(".");
  return i === -1 ? "" : fname.substring(i);
}
var import_debug29, debug29, ParserFactory;
var init_ParserFactory = __esm({
  "node_modules/music-metadata/lib/ParserFactory.js"() {
    init_dist();
    import_debug29 = __toESM(require_src(), 1);
    init_dist2();
    init_lib();
    init_AiffLoader();
    init_Apev2Loader();
    init_AsfLoader();
    init_CafLoader();
    init_Allocation();
    init_MediaFileType();
    init_MetadataCollector();
    init_TrackInfo();
    init_core2();
    init_DsdiffLoader();
    init_DsfLoader();
    init_FlacLoader();
    init_ID3v2Loader();
    init_MatroskaLoader();
    init_Mp4Loader();
    init_MpegLoader();
    init_MusepackLoader();
    init_OggLoader();
    init_ParseError();
    init_type();
    init_WaveLoader();
    init_WavPackLoader();
    debug29 = (0, import_debug29.default)("music-metadata:parser:factory");
    ParserFactory = class {
      parsers = [];
      constructor() {
        [
          id3v2TagLoader,
          apeTagLoader,
          flacParserLoader,
          mpegParserLoader,
          apeParserLoader,
          mp4ParserLoader,
          matroskaParserLoader,
          riffParserLoader,
          oggParserLoader,
          asfParserLoader,
          aiffParserLoader,
          wavpackParserLoader,
          musepackParserLoader,
          dsfParserLoader,
          dsdiffParserLoader,
          cafParserLoader
        ].forEach((parser) => {
          this.registerParser(parser);
        });
      }
      registerParser(parser) {
        this.parsers.push(parser);
      }
      async parse(tokenizer, options = {}) {
        const opts = { ...options };
        const maxBufferSize = getMaxMemoryAllocation(opts);
        getMaxMetadataEntries(opts);
        getMaxChapterCount(opts);
        const metadata = new MetadataCollector(opts);
        let parsedHeader = false;
        let parsedId3 = false;
        let detected = await detectMediaType(tokenizer, maxBufferSize);
        while (true) {
          if (!detected && parsedHeader) {
            break;
          }
          const loader = detected?.type ? this.findLoaderForParserType(detected.type) : this.findFallbackLoader(tokenizer, detected?.fallbackType ?? (parsedId3 ? "mpeg" : void 0));
          if (!loader) {
            throw new CouldNotDetermineFileTypeError("Failed to determine audio format");
          }
          if (!loader.leadingHeader && loader.parserType !== "ogg" && isRandomAccessTokenizer(tokenizer)) {
            await scanAppendingHeaders(tokenizer, opts);
          }
          const Parser = await loader.load();
          try {
            await new Parser(metadata, tokenizer, opts).parse();
          } catch (error) {
            if (loader.parserType === "id3v2" && error instanceof EndOfStreamError) {
              break;
            }
            throw error;
          }
          if (!loader.leadingHeader) {
            break;
          }
          parsedHeader = true;
          detected = await detectMediaType(tokenizer, maxBufferSize);
          if (loader.parserType === "id3v2") {
            parsedId3 = true;
            if (detected && !detected.type) {
              const position = tokenizer.position;
              await skipPostId3Zeros(tokenizer);
              if (tokenizer.position !== position) {
                detected = await detectMediaType(tokenizer, maxBufferSize);
              }
            }
          }
        }
        if (metadata.format.trackInfo.length === 0 && metadata.format.hasAudio === true) {
          metadata.addStreamInfo(createAudioTrackInfo(metadata.format));
        }
        if (metadata.format.trackInfo) {
          if (metadata.format.hasAudio === void 0) {
            metadata.setFormat("hasAudio", !!metadata.format.trackInfo.find((track) => track.type === TrackType.audio));
          }
          if (metadata.format.hasVideo === void 0) {
            metadata.setFormat("hasVideo", !!metadata.format.trackInfo.find((track) => track.type === TrackType.video));
          }
        }
        finalizeContainerInfo(metadata, tokenizer.fileInfo.size);
        return metadata.toCommonMetadata();
      }
      findFallbackLoader(tokenizer, fallbackType) {
        const { mimeType, path: path2 } = tokenizer.fileInfo;
        const hint = mimeType && this.findLoaderForContentType(mimeType) || this.findLoaderForExtension(path2);
        if (hint) {
          return hint;
        }
        return fallbackType && this.findLoaderForParserType(fallbackType);
      }
      findLoaderForParserType(type) {
        const parserType = type === "adts" ? "mpeg" : type;
        return this.parsers.find((loader) => loader.parserType === parserType);
      }
      /**
       * @param filePath - Path, filename or extension to audio file
       * @return Parser submodule name
       */
      findLoaderForExtension(filePath) {
        if (!filePath) {
          return;
        }
        const extension = (getExtension(filePath) || `.${filePath}`).toLowerCase();
        return this.parsers.find((parser) => parser.extensions.includes(extension));
      }
      findLoaderForContentType(httpContentType) {
        let mime;
        if (!httpContentType) {
          return;
        }
        try {
          mime = parseHttpContentType(httpContentType);
        } catch (_err) {
          debug29(`Invalid HTTP Content-Type header value: ${httpContentType}`);
          return;
        }
        const subType = mime.subtype.replace(/^x-/, "");
        const mediaType = `${mime.type}/${subType}${mime.suffix ? `+${mime.suffix}` : ""}`;
        return this.parsers.find((parser) => parser.mimeTypes.includes(mediaType));
      }
      getSupportedMimeTypes() {
        const mimeTypeSet = /* @__PURE__ */ new Set();
        this.parsers.forEach((loader) => {
          loader.mimeTypes.forEach((mimeType) => {
            mimeTypeSet.add(mimeType);
            mimeTypeSet.add(mimeType.replace("/", "/x-"));
          });
        });
        return Array.from(mimeTypeSet);
      }
    };
  }
});

// node_modules/music-metadata/lib/write/public.js
var init_public = __esm({
  "node_modules/music-metadata/lib/write/public.js"() {
  }
});

// node_modules/music-metadata/lib/write/browser.js
var init_browser = __esm({
  "node_modules/music-metadata/lib/write/browser.js"() {
    init_public();
  }
});

// node_modules/music-metadata/lib/core.js
function selectCover(pictures) {
  return pictures?.find((picture) => picture.type && ["front", "cover", "cover (front)"].includes(picture.type.toLowerCase())) ?? pictures?.[0] ?? null;
}
async function scanAppendingHeaders(tokenizer, options = {}) {
  const size = tokenizer.fileInfo.size;
  options.hasID3v1 = false;
  options.apeHeader = void 0;
  if (size <= TagFooter.len) {
    return;
  }
  const tail = new Uint8Array(Math.min(size, id3v1TagLength + TagFooter.len));
  const start = size - tail.length;
  await tokenizer.peekBuffer(tail, { position: start });
  const id3Offset = tail.length - id3v1TagLength;
  const endsInApeFooter = TagFooter.get(tail, tail.length - TagFooter.len).ID === apeTagPreamble;
  options.hasID3v1 = id3Offset >= 0 && isID3v1Header(tail, id3Offset) && !endsInApeFooter;
  const apeEnd = options.hasID3v1 ? size - id3v1TagLength - getLyricsHeaderLength(tail.subarray(0, id3Offset)) : size;
  if (Number.isNaN(apeEnd) || apeEnd <= TagFooter.len) {
    return;
  }
  const position = apeEnd - TagFooter.len;
  let footerBytes = tail;
  let offset = position - start;
  if (offset < 0 || apeEnd > size) {
    footerBytes = new Uint8Array(TagFooter.len);
    await tokenizer.peekBuffer(footerBytes, { position });
    offset = 0;
  }
  const footer = TagFooter.get(footerBytes, offset);
  if (footer.ID === apeTagPreamble) {
    options.apeHeader = { footer, offset: footer.flags.isHeader ? apeEnd : apeEnd - footer.size };
  }
}
var init_core2 = __esm({
  "node_modules/music-metadata/lib/core.js"() {
    init_lib();
    init_APEv2Token();
    init_MediaFileType();
    init_ID3v1Parser();
    init_Lyrics3();
    init_ParseError();
    init_ParseError();
    init_browser();
  }
});

// src/index.ts
import http from "node:http";
import fs2 from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { execFile } from "node:child_process";

// src/lyrics.ts
var secs = (s) => {
  const [m, x] = s.split(":");
  return Number(m) * 60 + Number(x);
};
var fmtT = (t) => {
  const cs = Math.max(0, Math.round(t * 100)), m = Math.floor(cs / 6e3), s = cs % 6e3 / 100;
  return `${String(m).padStart(2, "0")}:${s.toFixed(2).padStart(5, "0")}`;
};
var toLrc = (l) => l.map((x) => `[${fmtT(x.t)}] ${x.text}`).join("\n");
var parseLrc = (lrc) => lrc.split(/\r?\n/).flatMap((raw) => {
  const m = raw.match(/^\[(\d+:\d{2}(?:\.\d+)?)\]\s*(.*)$/);
  return m ? [{ t: secs(m[1]), text: m[2] }] : [];
});
function wordsToLines(raw) {
  const lines = [];
  let cur = null;
  const flush = (hard) => {
    if (cur) {
      lines.push({ t: cur.t, text: cur.text, hard });
      cur = null;
    } else if (hard && lines.length) lines[lines.length - 1].hard = true;
  };
  for (const tk of parseLrc(raw)) {
    const text = tk.text.replace(/\s+/g, " ").trim();
    if (!text) continue;
    if (/^[[(].*[\])]$/.test(text)) {
      flush(true);
      continue;
    }
    text.split(/[♪♫]+/).forEach((part, i) => {
      if (i > 0) flush(true);
      const w = part.trim();
      if (!w) return;
      if (cur) {
        const gap = tk.t - cur.last - (0.25 + 0.06 * cur.lastLen);
        if (gap > 0.9 || cur.text.length + 1 + w.length > 56) flush(false);
      }
      if (cur) cur.text += /^[,.!?;:…'")\]]+$/.test(w) ? w : " " + w;
      else cur = { t: tk.t, text: w, last: tk.t, lastLen: w.length };
      if (cur) {
        cur.last = tk.t;
        cur.lastLen = w.length;
      }
    });
  }
  flush(false);
  return lines;
}
function cleanLines(lines) {
  const out = [];
  for (const l of lines) {
    const text = l.text.replace(/\s+/g, " ").trim();
    if (!text || /^[\s.,\-–!?]+$/.test(text)) continue;
    if (/thanks for watching|subtitles? by|untertitel|amara\.org|www\.|https?:/i.test(text)) continue;
    const n = out.length;
    if (n >= 5 && [1, 2, 3, 4, 5].every((k) => out[n - k].text === text)) continue;
    out.push({ ...l, text });
  }
  return out;
}
function mergeShortLines(lines) {
  const out = lines.map((l) => ({ ...l }));
  for (let i = 0; i < out.length - 1; ) {
    const a = out[i], b = out[i + 1], gap = b.t - a.t;
    const short = a.text.split(" ").length <= 2 || a.text.length < 12;
    const merged = a.text.length + 1 + b.text.length;
    if (!a.hard && (short && gap < 3 || gap < 1.3) && merged <= 70) {
      a.text += " " + b.text;
      a.hard = b.hard;
      out.splice(i + 1, 1);
    } else i++;
  }
  return out;
}
function beatGrid(wav) {
  let off = 12, at = -1, len = 0;
  while (off + 8 <= wav.length) {
    const id = wav.toString("ascii", off, off + 4), n = wav.readUInt32LE(off + 4);
    if (id === "data") {
      at = off + 8;
      len = Math.min(n, wav.length - at);
      break;
    }
    off += 8 + n + (n & 1);
  }
  if (at < 0) return null;
  const HOP = 160, frames = Math.floor(len / 2 / HOP);
  if (frames < 800) return null;
  const low = new Float64Array(frames), full = new Float64Array(frames);
  let y = 0;
  for (let f = 0; f < frames; f++) {
    let sl = 0, sf = 0;
    for (let i = 0; i < HOP; i++) {
      const x = wav.readInt16LE(at + 2 * (f * HOP + i)) / 32768;
      y += 0.0785 * (x - y);
      sl += y * y;
      sf += x * x;
    }
    low[f] = Math.log(sl + 1e-7);
    full[f] = Math.log(sf + 1e-7);
  }
  const raw = new Float64Array(frames);
  for (let f = 1; f < frames; f++) raw[f] = Math.max(0, low[f] - low[f - 1]) + 0.6 * Math.max(0, full[f] - full[f - 1]);
  const avg = (a, w) => {
    const o2 = new Float64Array(a.length), c = new Float64Array(a.length + 1);
    for (let i = 0; i < a.length; i++) c[i + 1] = c[i] + a[i];
    for (let i = 0; i < a.length; i++) {
      const lo = Math.max(0, i - w), hi = Math.min(a.length, i + w + 1);
      o2[i] = (c[hi] - c[lo]) / (hi - lo);
    }
    return o2;
  };
  const sm = avg(raw, 1), loc = avg(raw, 25);
  const o = new Float64Array(frames);
  for (let f = 0; f < frames; f++) o[f] = Math.max(0, sm[f] - loc[f]);
  const LMIN = 33, LMAX = 100;
  const r = [];
  for (let lag = 0; lag <= LMAX + 1; lag++) {
    let s = 0;
    for (let f = 0; f + lag < frames; f++) s += o[f] * o[f + lag];
    r[lag] = s / (frames - lag);
  }
  let best = -1, bestScore = 0, sum = 0;
  for (let lag = LMIN; lag <= LMAX; lag++) {
    sum += r[lag];
    const bpm = 6e3 / lag, w = Math.exp(-0.5 * (Math.log2(bpm / 100) / 0.9) ** 2);
    if (r[lag] * w > bestScore) {
      bestScore = r[lag] * w;
      best = lag;
    }
  }
  if (best < 0 || best <= LMIN || best >= LMAX) return null;
  const strength = r[best] / (sum / (LMAX - LMIN + 1));
  if (strength < 1.8) return null;
  const d = r[best - 1] - 2 * r[best] + r[best + 1];
  const P = d < 0 ? best + 0.5 * (r[best - 1] - r[best + 1]) / d : best;
  let phase = 0, ps = -1;
  for (let p = 0; p < Math.ceil(P); p++) {
    let s = 0;
    for (let k = 0; p + k * P < frames - 1; k++) s += o[Math.round(p + k * P)];
    if (s > ps) {
      ps = s;
      phase = p;
    }
  }
  return { phase: phase / 100, step: P / 100, bpm: 6e3 / P, strength };
}
function snapToBeats(lines, g, tol = 0.12) {
  const half = g.step / 2;
  let prev = -1;
  for (const l of lines) {
    const gt = g.phase + Math.round((l.t - g.phase) / half) * half;
    if (Math.abs(gt - l.t) <= tol && gt > prev + 0.05) l.t = Math.max(0, gt);
    prev = l.t;
  }
}
function finishRecognised(raw, grid) {
  const lines = mergeShortLines(cleanLines(wordsToLines(raw)));
  if (grid) snapToBeats(lines, grid);
  return lines.length >= 4 ? toLrc(lines) : null;
}
function splitNotes(lrc) {
  const src = parseLrc(lrc);
  if (!src.some((l) => /[♪♫]/.test(l.text))) return lrc;
  const out = [];
  src.forEach((l, i) => {
    const parts = l.text.split(/[♪♫]+/).map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = src[i + 1]?.t ?? l.t + 4, span = Math.max(0.5, Math.min(next - l.t, 8));
    const total = parts.reduce((a, p) => a + p.length + 1, 0);
    let acc = 0;
    for (const p of parts) {
      out.push({ t: l.t + span * acc / total, text: p });
      acc += p.length + 1;
    }
  });
  return toLrc(out);
}
var normWord = (w) => w.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
function recognisedWords(raw) {
  const out = [];
  for (const tk of parseLrc(raw)) {
    if (/^\s*[[(].*[\])]\s*$/.test(tk.text)) continue;
    for (const piece of tk.text.split(/[♪♫\s]+/)) {
      const w = normWord(piece);
      if (w) out.push({ t: tk.t, w });
    }
  }
  return out;
}
var lev = (a, b) => {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[b.length];
};
var sim = (a, b) => {
  if (a === b) return 1;
  if (Math.min(a.length, b.length) < 3) return 0;
  return 1 - lev(a, b) / Math.max(a.length, b.length) >= 0.72 ? 0.6 : 0;
};
function alignText(text, heard) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^[[(].*[\])]$/.test(l));
  const pw = [];
  lines.forEach((l, li) => {
    let pos = 0;
    for (const piece of l.split(/\s+/)) {
      const w = normWord(piece);
      if (w) pw.push({ w, line: li, pos: pos++ });
    }
  });
  const n = pw.length, m = heard.length;
  if (n < 4 || m < 4) return null;
  const W = m + 1, S = new Float32Array((n + 1) * W), B = new Uint8Array((n + 1) * W);
  for (let i = 1; i <= n; i++) {
    S[i * W] = S[(i - 1) * W] - 0.5;
    B[i * W] = 2;
  }
  for (let i = 1; i <= n; i++) for (let j2 = 1; j2 <= m; j2++) {
    const s = sim(pw[i - 1].w, heard[j2 - 1].w);
    const diag = S[(i - 1) * W + j2 - 1] + (s ? 2 * s : -1), up = S[(i - 1) * W + j2] - 0.5, left = S[i * W + j2 - 1] - 0.3;
    const best = Math.max(diag, up, left);
    S[i * W + j2] = best;
    B[i * W + j2] = best === diag ? 1 : best === up ? 2 : 3;
  }
  let j = 0, bs = -Infinity;
  for (let c = 0; c <= m; c++) if (S[n * W + c] > bs) {
    bs = S[n * W + c];
    j = c;
  }
  const at = new Array(n).fill(-1);
  for (let i = n; i > 0 && j >= 0; ) {
    const b = B[i * W + j];
    if (i > 0 && j > 0 && b === 1) {
      if (sim(pw[i - 1].w, heard[j - 1].w)) at[i - 1] = j - 1;
      i--;
      j--;
    } else if (b === 2 || j === 0) i--;
    else j--;
  }
  const matched = at.filter((x) => x >= 0).length;
  if (matched < 0.35 * n) return null;
  const start = lines.map(() => null);
  pw.forEach((p, k) => {
    if (at[k] >= 0 && start[p.line] === null) start[p.line] = Math.max(0, heard[at[k]].t - p.pos * 0.35);
  });
  const known = start.map((t2, i) => t2 === null ? -1 : i).filter((i) => i >= 0);
  const words = lines.map((l) => Math.max(1, l.split(/\s+/).length));
  const t = start.map((v) => v ?? NaN);
  for (let i = 0; i < t.length; i++) {
    if (!Number.isNaN(t[i])) continue;
    const prev = known.filter((k) => k < i).pop(), next = known.find((k) => k > i);
    if (prev !== void 0 && next !== void 0) {
      let before = 0, total = 0;
      for (let k = prev; k < next; k++) {
        total += words[k];
        if (k < i) before += words[k];
      }
      t[i] = start[prev] + (start[next] - start[prev]) * (before / total);
    } else if (prev !== void 0) {
      let d = 0;
      for (let k = prev; k < i; k++) d += words[k];
      t[i] = start[prev] + d * 0.4;
    } else {
      let d = 0;
      for (let k = i; k < next; k++) d += words[k];
      t[i] = Math.max(0, start[next] - d * 0.4);
    }
  }
  for (let i = 1; i < t.length; i++) if (t[i] <= t[i - 1]) t[i] = t[i - 1] + 0.01;
  return lines.map((text2, i) => ({ t: t[i], text: text2 }));
}

// src/index.ts
var import_busboy = __toESM(require_lib(), 1);
import { DatabaseSync } from "node:sqlite";

// node_modules/music-metadata/lib/index.js
init_lib();
init_core2();

// node_modules/music-metadata/lib/parseFile.js
var import_debug30 = __toESM(require_src(), 1);
init_lib();
init_Allocation();

// node_modules/music-metadata/lib/common/FileReadAhead.js
init_lib();
var FileReadAhead = class extends AbstractTokenizer {
  file;
  fileInfo;
  windowSize;
  // Keep both sides of a seek, e.g. the audio header while checking for trailing tags.
  windows = [];
  constructor(file, maxBufferSize) {
    super({ maxBufferSize });
    this.file = file;
    this.fileInfo = file.fileInfo;
    this.windowSize = Math.min(16 * 1024, maxBufferSize);
  }
  supportsRandomAccess() {
    return true;
  }
  setPosition(position) {
    this.validateLength(position, "position");
    this.position = position;
  }
  readBuffer(buffer, options) {
    return this.readChunk(buffer, options, true);
  }
  peekBuffer(buffer, options) {
    return this.readChunk(buffer, options, false);
  }
  async readChunk(buffer, options, advance) {
    const { length, position, mayBeLess } = this.normalizeOptions(buffer, options);
    const count = await this.readAt(buffer, length, position);
    if (advance) {
      this.position = position + count;
    }
    if (!mayBeLess && count < length) {
      throw new EndOfStreamError();
    }
    return count;
  }
  async readAt(buffer, length, position) {
    if (length === 0) {
      return 0;
    }
    for (const window2 of this.windows) {
      if (position >= window2.start && position + length <= window2.start + window2.bytes.length) {
        const offset = position - window2.start;
        buffer.set(window2.bytes.subarray(offset, offset + length));
        return length;
      }
    }
    const available = this.fileInfo.size - position;
    if (length >= this.windowSize || length > available) {
      return this.file.peekBuffer(buffer, { length, position, mayBeLess: true });
    }
    const bytes = new Uint8Array(Math.min(this.windowSize, available));
    const count = await this.file.peekBuffer(bytes, { position, mayBeLess: true });
    if (this.windows.length === 2) {
      this.windows.shift();
    }
    this.windows.push({ start: position, bytes: bytes.subarray(0, count) });
    const copied = Math.min(count, length);
    buffer.set(bytes.subarray(0, copied));
    return copied;
  }
};

// node_modules/music-metadata/lib/parseFile.js
init_core2();
init_ParserFactory();
var debug30 = (0, import_debug30.default)("music-metadata:parser");
async function parseFile(filePath, options = {}) {
  debug30(`parseFile: ${filePath}`);
  const maxBufferSize = getMaxMemoryAllocation(options);
  const fileTokenizer = await fromFile(filePath, {
    maxBufferSize,
    regularFileOnly: true
  });
  const parserFactory = new ParserFactory();
  try {
    const tokenizer = /\.mp3$/i.test(filePath) ? new FileReadAhead(fileTokenizer, maxBufferSize) : fileTokenizer;
    return await parserFactory.parse(tokenizer, options);
  } catch (error) {
    if (error instanceof CouldNotDetermineFileTypeError || error instanceof UnsupportedFileTypeError) {
      error.message += `: ${filePath}`;
    }
    throw error;
  } finally {
    await fileTokenizer.close();
  }
}

// ../app/src/util.ts
var artistKey = (n) => n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^the\s+/, "").replace(/[^\p{L}\p{N}]+/gu, "");

// ../app/src/clean.ts
var PROD = /[(\[]\s*(?:prod(?:uced)?\.?(?:\s*by)?)\s*:?\s*([^)\]]+)[)\]]/i;
var PROD_TAIL = /\s+prod(?:uced)?\.?(?:\s*by)?\s+(.+)$/i;
var PROD_ONLY = /^\s*prod(?:uced)?\.?(?:\s*by)?\s*:?\s*(.*)$/i;
var NOISE = /\s*[(\[]\s*(?:official\s*(?:music\s*)?(?:video|audio|lyric\s*video)?|audio|lyrics?|lyric\s*video|visuali[sz]er|hq|hd)\s*[)\]]/gi;
var KNOWN_PRODUCERS = { heymax: "Max Chris", maxchris: "Max Chris", reaper: "Reaper", pompi: "Pompi" };
var prodKey = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, "");
var canonProducer = (n) => KNOWN_PRODUCERS[prodKey(n)] ?? n;
var CHANNEL_TAIL = /\s+[-–—]\s+(hey\s?max|max\s?chris|reaper|pompi)\s*$/i;
var dedupe = (l) => l.filter((x, i) => l.findIndex((y) => prodKey(y) === prodKey(x)) === i);
var stem = (n) => n.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_/g, " ").trim();
var splitProducers = (s) => s.split(/\s+x\s+|\s*[,&+]\s*|\s+and\s+/i).map((x) => x.trim()).filter(Boolean);
function splitArtists(s) {
  return s.split(/\s*(?:;|\/|\bfeat\.?\s|\bft\.?\s|\bfeaturing\s|\bwith\s)\s*/i).map((x) => x.replace(/^[(\[]|[)\]]$/g, "").trim()).filter(Boolean);
}
function stripCredits(s) {
  let producers = [];
  const tail = s.match(CHANNEL_TAIL);
  if (tail) {
    producers.push(tail[1]);
    s = s.replace(CHANNEL_TAIL, "");
  }
  const m = s.match(PROD);
  if (m) producers.push(...splitProducers(m[1]));
  else {
    const t = s.match(PROD_TAIL);
    if (t) {
      producers.push(...splitProducers(t[1]));
      s = s.replace(PROD_TAIL, "");
    }
  }
  s = s.replace(PROD, "").replace(NOISE, "").replace(CHANNEL_TAIL, "");
  const own = s.match(/\s+[-–—]\s+([^-–—]+?)\s*$/);
  if (own && producers.some((x) => prodKey(x) === prodKey(own[1]))) s = s.replace(/\s+[-–—]\s+[^-–—]+?\s*$/, "");
  return { text: s.replace(/\s{2,}/g, " ").trim(), producers: dedupe(producers.map(canonProducer)) };
}
function dashSplit(s) {
  const m = s.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : null;
}
function cleanTags(raw) {
  const file = stripCredits(stem(raw.filename));
  const fileSplit = dashSplit(file.text);
  let producers = file.producers;
  let title = stripCredits(raw.title ?? "");
  producers = producers.length ? producers : title.producers;
  let tagArtists = raw.artists?.length ? raw.artists : raw.artist ? [raw.artist] : [];
  const prodTag = tagArtists.find((a) => PROD_ONLY.test(a));
  if (prodTag) {
    if (!producers.length) producers = splitProducers(prodTag.replace(PROD_ONLY, "$1"));
    tagArtists = tagArtists.filter((a) => !PROD_ONLY.test(a));
  }
  let artistStr = tagArtists.length ? tagArtists.flatMap(splitArtists) : [];
  let t = title.text;
  const ts = dashSplit(t);
  if (ts && (!artistStr.length || artistKey(ts.artist) === artistKey(artistStr[0]))) {
    if (!artistStr.length) artistStr = splitArtists(ts.artist);
    t = ts.title;
  }
  if (!t) t = fileSplit?.title ?? file.text;
  if (!artistStr.length && fileSplit) artistStr = splitArtists(fileSplit.artist);
  const fm = t.match(/\s*[(\[]\s*(?:feat\.?|ft\.?|featuring)\s+([^)\]]+)[)\]]\s*/i);
  if (fm) {
    for (const f of splitArtists(fm[1])) if (!artistStr.some((a) => artistKey(a) === artistKey(f))) artistStr.push(f);
  }
  return { title: t, artist: artistStr[0] ?? "", artists: artistStr, producers: dedupe(producers.map(canonProducer)), album: (raw.album ?? "").trim() };
}

// src/index.ts
var PORT = Number(process.env.PORT ?? 8080);
var MUSIC = path.resolve(process.env.JUICE_MUSIC_DIR ?? "/music");
var DATA = path.resolve(process.env.JUICE_DATA_DIR ?? "/data");
var WEB = path.resolve(process.env.JUICE_WEB_DIR ?? "./web");
var MAX_UPLOAD = Number(process.env.JUICE_MAX_UPLOAD_MB) > 0 ? Number(process.env.JUICE_MAX_UPLOAD_MB) * 1024 * 1024 : Infinity;
var TOKEN_TTL = 180 * 24 * 3600 * 1e3;
var AUDIO = /* @__PURE__ */ new Set([".mp3", ".flac", ".m4a", ".aac", ".ogg", ".oga", ".opus", ".wav", ".wma", ".aif", ".aiff", ".alac"]);
var MIME = {
  ".mp3": "audio/mpeg",
  ".flac": "audio/flac",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".ogg": "audio/ogg",
  ".oga": "audio/ogg",
  ".opus": "audio/ogg",
  ".wav": "audio/wav",
  ".wma": "audio/x-ms-wma",
  ".aif": "audio/aiff",
  ".aiff": "audio/aiff"
};
var USERS = /* @__PURE__ */ new Map();
for (const e of (process.env.JUICE_USERS ?? "").split(";").map((s) => s.trim()).filter(Boolean)) {
  const i = e.indexOf(":");
  if (i > 0) USERS.set(e.slice(0, i).toLowerCase(), crypto.createHash("sha256").update(e.slice(i + 1)).digest());
}
var INVITE = process.env.JUICE_INVITE_CODE ?? "";
var MAX_USERS = Number(process.env.JUICE_MAX_USERS) > 0 ? Number(process.env.JUICE_MAX_USERS) : 5;
var OIDC_ISSUER = (process.env.JUICE_OIDC_ISSUER ?? "").trim().replace(/\/+$/, "");
var OIDC_ID = (process.env.JUICE_OIDC_CLIENT_ID ?? "").trim();
var OIDC_SECRET = (process.env.JUICE_OIDC_CLIENT_SECRET ?? "").trim();
var OIDC_NAME = process.env.JUICE_OIDC_NAME || "Authentik";
var OIDC_ON = !!(OIDC_ISSUER && OIDC_ID);
var PUBLIC_URL = (process.env.JUICE_PUBLIC_URL ?? "").trim().replace(/\/+$/, "");
if (!USERS.size && !INVITE && !OIDC_ON) {
  console.error('No users configured. Set JUICE_USERS="name:password", JUICE_INVITE_CODE and/or JUICE_OIDC_ISSUER + JUICE_OIDC_CLIENT_ID.');
  process.exit(1);
}
fs2.mkdirSync(MUSIC, { recursive: true });
fs2.mkdirSync(path.join(DATA, "covers"), { recursive: true });
fs2.mkdirSync(path.join(DATA, "artists"), { recursive: true });
fs2.mkdirSync(path.join(MUSIC, ".juice-tmp"), { recursive: true });
var db = new DatabaseSync(path.join(DATA, "juice.db"));
db.exec(`
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS tracks(
  id TEXT PRIMARY KEY, path TEXT UNIQUE NOT NULL, mtime INTEGER, size INTEGER,
  title TEXT, artist TEXT, artists TEXT, producers TEXT, album TEXT,
  year INTEGER, date TEXT, genre TEXT, trackNo INTEGER, discNo INTEGER,
  duration REAL, hasCover INTEGER DEFAULT 0, uploadedBy TEXT, edited INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt TEXT, hash TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS feedback(id INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT, kind TEXT, text TEXT, meta TEXT, created INTEGER, issue TEXT);
CREATE TABLE IF NOT EXISTS artist_images(key TEXT PRIMARY KEY, ext TEXT, rev INTEGER);
CREATE TABLE IF NOT EXISTS lyrics(trackId TEXT PRIMARY KEY, text TEXT, synced INTEGER, source TEXT);
CREATE TABLE IF NOT EXISTS plays(id INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT, trackId TEXT, at INTEGER);
CREATE INDEX IF NOT EXISTS plays_user ON plays(user, at);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS playlists(user TEXT, id TEXT, name TEXT, trackIds TEXT, PRIMARY KEY(user, id));
CREATE TABLE IF NOT EXISTS positions(user TEXT, trackId TEXT, pos REAL, at INTEGER, PRIMARY KEY(user, trackId));
`);
try {
  db.exec("ALTER TABLE tracks ADD COLUMN sha TEXT");
} catch {
}
try {
  db.exec("ALTER TABLE playlists ADD COLUMN transition TEXT");
} catch {
}
try {
  db.exec("ALTER TABLE tracks ADD COLUMN audiobook INTEGER DEFAULT 0");
} catch {
}
try {
  db.exec("ALTER TABLE tracks ADD COLUMN live INTEGER");
} catch {
}
try {
  db.exec("ALTER TABLE tracks ADD COLUMN asrTried INTEGER");
} catch {
}
for (const c of ["lufs REAL", "lufsTried INTEGER"]) try {
  db.exec(`ALTER TABLE tracks ADD COLUMN ${c}`);
} catch {
}
for (const c of ["secs REAL", "pkey TEXT"]) try {
  db.exec(`ALTER TABLE plays ADD COLUMN ${c}`);
} catch {
}
try {
  db.exec("CREATE INDEX IF NOT EXISTS plays_key ON plays(user, pkey)");
} catch {
}
for (const c of ["device TEXT", "ip TEXT", "seen INTEGER"]) try {
  db.exec(`ALTER TABLE sessions ADD COLUMN ${c}`);
} catch {
}
var all = (sql, ...p) => db.prepare(sql).all(...p);
var get = (sql, ...p) => db.prepare(sql).get(...p);
var run = (sql, ...p) => db.prepare(sql).run(...p);
var artistMap = null;
function artists() {
  if (artistMap) return artistMap;
  const counts = /* @__PURE__ */ new Map();
  for (const r of all("SELECT artists, artist FROM tracks"))
    for (const n of JSON.parse(r.artists ?? "[]").concat(r.artist ? [r.artist] : [])) {
      const k = artistKey(n);
      const m = counts.get(k) ?? counts.set(k, /* @__PURE__ */ new Map()).get(k);
      m.set(n, (m.get(n) ?? 0) + 1);
    }
  artistMap = new Map(
    [...counts].map(([k, m]) => [
      k,
      [...m].sort((a, b) => b[1] - a[1] || Number(b[0] !== b[0].toLowerCase()) - Number(a[0] !== a[0].toLowerCase()))[0][0]
    ])
  );
  return artistMap;
}
var canon = (n) => artists().get(artistKey(n)) ?? n;
var idFor = (rel) => crypto.createHash("sha1").update(rel).digest("hex").slice(0, 16);
var imageIn = (dir) => ["cover", "folder", "front", "album"].flatMap((n) => [".jpg", ".jpeg", ".png"].map((e) => path.join(dir, n + e))).find((f) => fs2.existsSync(f));
async function readMeta(abs, ov = {}, origName = path.basename(abs)) {
  const m = await parseFile(abs, { duration: true, skipPostHeaders: true });
  const c = m.common;
  const clean = cleanTags({ filename: origName, title: c.title, artist: c.artist, artists: c.artists, album: c.album });
  const parts = path.relative(MUSIC, abs).split(path.sep);
  if (!clean.artists.length && !ov.artist && !ov.artists?.length && parts.length >= 2 && parts[0] !== ".juice-tmp") {
    clean.artists = [parts[0]];
    if (!clean.album && parts.length >= 3) clean.album = parts[1];
  }
  const artistList = (ov.artists?.length ? ov.artists : clean.artists).map(canon);
  const artist = canon(ov.artist || artistList[0] || "") || "Unknown Artist";
  if (!artistList.length) artistList.push(artist);
  artistList[0] = artist;
  const date = ov.date || c.date || (c.year ? String(c.year) : void 0);
  return {
    title: ov.title || clean.title || path.basename(origName, path.extname(origName)),
    artist,
    artists: [...new Set(artistList)],
    producers: ov.producers?.length ? ov.producers : clean.producers,
    album: ov.album || clean.album || "Singles",
    year: ov.year ?? c.year ?? (date ? parseInt(date) || void 0 : void 0),
    date,
    genre: ov.genre || c.genres?.[0],
    trackNo: ov.trackNo ?? c.trackNumber ?? void 0,
    discNo: ov.discNo ?? c.discNumber ?? void 0,
    duration: m.format.duration ?? 0,
    hasCover: selectCover(c.picture) || imageIn(path.dirname(abs)) ? 1 : 0
  };
}
async function indexFile(abs, uploadedBy = null, ov = {}) {
  const rel = path.relative(MUSIC, abs);
  const st = await fsp.stat(abs);
  const x = await readMeta(abs, ov);
  const id = idFor(rel);
  run(
    `INSERT INTO tracks(id,path,mtime,size,title,artist,artists,producers,album,year,date,genre,trackNo,discNo,duration,hasCover,uploadedBy)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(path) DO UPDATE SET mtime=excluded.mtime,size=excluded.size,title=excluded.title,artist=excluded.artist,artists=excluded.artists,
       producers=excluded.producers,album=excluded.album,year=excluded.year,date=excluded.date,genre=excluded.genre,trackNo=excluded.trackNo,
       discNo=excluded.discNo,duration=excluded.duration,hasCover=excluded.hasCover`,
    id,
    rel,
    Math.floor(st.mtimeMs),
    st.size,
    x.title,
    x.artist,
    JSON.stringify(x.artists),
    JSON.stringify(x.producers),
    x.album,
    x.year ?? null,
    x.date ?? null,
    x.genre ?? null,
    x.trackNo ?? null,
    x.discNo ?? null,
    x.duration,
    x.hasCover,
    uploadedBy
  );
  run("UPDATE tracks SET live=? WHERE id=? AND live IS NULL", LIVE_TITLE.test(x.title) ? 1 : 0, id);
  await inheritAlbumCover(id);
  artistMap = null;
  analyseLater(id);
  if (AUTO_LYRICS) recogniseLater(id);
  return id;
}
async function* walk(dir) {
  for (const e of await fsp.readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (AUDIO.has(path.extname(e.name).toLowerCase())) yield p;
  }
}
function forgetTrack(id) {
  run("DELETE FROM tracks WHERE id=?", id);
  run("DELETE FROM lyrics WHERE trackId=?", id);
  run("DELETE FROM positions WHERE trackId=?", id);
  for (const e of [".jpg", ".png"]) fs2.rmSync(path.join(DATA, "covers", id + e), { force: true });
}
var scanning = null;
function rescan() {
  return scanning ??= scanOnce().finally(() => {
    scanning = null;
  });
}
async function scanOnce() {
  const t0 = Date.now();
  let added = 0, removed = 0;
  try {
    const seen = /* @__PURE__ */ new Set();
    for await (const abs of walk(MUSIC)) {
      const rel = path.relative(MUSIC, abs);
      seen.add(rel);
      const st = await fsp.stat(abs);
      const row = get("SELECT mtime,size,edited FROM tracks WHERE path=?", rel);
      if (row && row.mtime === Math.floor(st.mtimeMs) && row.size === st.size) continue;
      if (row?.edited) continue;
      try {
        await indexFile(abs);
        added++;
      } catch (e) {
        console.warn("skip", rel, e.message);
      }
    }
    for (const r of all("SELECT id,path FROM tracks"))
      if (!seen.has(r.path)) {
        forgetTrack(r.id);
        removed++;
      }
    artistMap = null;
  } finally {
    queueUnanalysed();
    if (AUTO_LYRICS) queueUnrecognised();
    inheritAlbumCover().catch(() => {
    });
    console.log(`scan: +${added} -${removed} in ${Date.now() - t0}ms, ${get("SELECT COUNT(*) n FROM tracks").n} tracks`);
  }
  return { added, removed };
}
var analyseQueue = /* @__PURE__ */ new Set();
var analysing = false;
var noFfmpeg = false;
function analyseLater(id) {
  if (!noFfmpeg) {
    analyseQueue.add(id);
    void pumpAnalysis();
  }
}
function queueUnanalysed() {
  for (const r of all("SELECT id FROM tracks WHERE lufs IS NULL AND lufsTried IS NULL")) analyseLater(r.id);
}
async function pumpAnalysis() {
  if (analysing) return;
  analysing = true;
  try {
    while (analyseQueue.size && !noFfmpeg) {
      const id = analyseQueue.values().next().value;
      analyseQueue.delete(id);
      const r = get("SELECT path FROM tracks WHERE id=?", id);
      if (!r) continue;
      await new Promise((done) => {
        execFile(
          process.env.JUICE_FFMPEG ?? "ffmpeg",
          ["-nostats", "-hide_banner", "-i", path.join(MUSIC, r.path), "-vn", "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
          { timeout: 12e4, maxBuffer: 4e6 },
          (err, _out, stderr) => {
            if (err?.code === "ENOENT") {
              noFfmpeg = true;
              console.log("ffmpeg not found: loudness analysis off");
              return done();
            }
            const m = [...String(stderr).matchAll(/\bI:\s+(-?\d+(?:\.\d+)?)\s+LUFS/g)].pop();
            if (m && Number.isFinite(Number(m[1]))) run("UPDATE tracks SET lufs=?,lufsTried=1 WHERE id=?", Number(m[1]), id);
            else run("UPDATE tracks SET lufsTried=1 WHERE id=?", id);
            done();
          }
        );
      });
    }
  } finally {
    analysing = false;
  }
}
var WHISPER_BIN = process.env.JUICE_WHISPER_BIN ?? "whisper-cli";
var WHISPER_DIR = path.join(DATA, "whisper");
var WHISPER_TIMEOUT = (Number(process.env.JUICE_WHISPER_TIMEOUT_MIN) || 240) * 6e4;
var WHISPER_LANG = /^([a-z]{2,3}|auto)$/.test(process.env.JUICE_WHISPER_LANG ?? "") ? process.env.JUICE_WHISPER_LANG : "auto";
var WHISPER_VAD = process.env.JUICE_WHISPER_VAD === "1";
var WHISPER_THREADS = String(Number(process.env.JUICE_WHISPER_THREADS) || 2);
var asrOff = process.env.JUICE_TRANSCRIBE === "0";
var AUTO_LYRICS = process.env.JUICE_AUTO_LYRICS === "1";
var asrBusy = null;
var asrRunning = false;
var asrRetry = null;
var asrQueue = /* @__PURE__ */ new Set();
var asrRedo = /* @__PURE__ */ new Set();
var asrEligible = "asrTried IS NULL AND COALESCE(audiobook,0)=0 AND duration BETWEEN 20 AND 900 AND id NOT IN (SELECT trackId FROM lyrics)";
function recogniseLater(id) {
  if (!asrOff) {
    asrQueue.add(id);
    void pumpRecognition();
  }
}
function queueUnrecognised() {
  for (const r of all(`SELECT id FROM tracks WHERE ${asrEligible}`)) recogniseLater(r.id);
}
async function whisperModel() {
  const name = process.env.JUICE_WHISPER_MODEL ?? "small";
  if (name.endsWith(".bin")) return name;
  const file = path.join(WHISPER_DIR, `ggml-${name}.bin`);
  if (fs2.existsSync(file)) return file;
  await fsp.mkdir(WHISPER_DIR, { recursive: true });
  console.log(`lyrics: downloading speech model "${name}" (one time)`);
  await downloadTo(process.env.JUICE_WHISPER_MODEL_URL ?? `https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-${name}.bin`, file);
  return file;
}
async function downloadTo(url, file) {
  await fsp.mkdir(WHISPER_DIR, { recursive: true });
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`download failed (${r.status})`);
  await pipeline(Readable.fromWeb(r.body), fs2.createWriteStream(file + ".part"));
  await fsp.rename(file + ".part", file);
}
async function vadModel() {
  if (!WHISPER_VAD) return null;
  const env = process.env.JUICE_WHISPER_VAD_MODEL;
  if (env) return fs2.existsSync(env) ? env : null;
  const file = path.join(WHISPER_DIR, "ggml-silero-v5.1.2.bin");
  if (fs2.existsSync(file)) return file;
  try {
    await downloadTo("https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin", file);
    return file;
  } catch (e) {
    console.warn("lyrics: voice-detection model unavailable, continuing without:", e.message);
    return null;
  }
}
var run1 = (bin, args, timeout) => new Promise((done) => {
  const cp = execFile(bin, args, { timeout, maxBuffer: 8e6 }, (err) => done({ err }));
  if (cp.pid) try {
    os.setPriority(cp.pid, 19);
  } catch {
  }
});
db.exec("CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)");
var LIVE_TITLE = /[(\[-]\s*live\b|\blive (?:at|from|in|on)\b/i;
if (!get("SELECT v FROM kv WHERE k='live-v1'")) {
  for (const r of all("SELECT id,title FROM tracks WHERE live IS NULL")) run("UPDATE tracks SET live=? WHERE id=?", LIVE_TITLE.test(r.title) ? 1 : 0, r.id);
  run("INSERT INTO kv(k,v) VALUES('live-v1','1')");
}
if (!get("SELECT v FROM kv WHERE k='lyrics-notes-v1'")) {
  for (const r of all("SELECT trackId,text FROM lyrics WHERE source='auto'")) {
    const fixed = splitNotes(r.text);
    if (fixed !== r.text) run("UPDATE lyrics SET text=? WHERE trackId=?", fixed, r.trackId);
  }
  run("INSERT INTO kv(k,v) VALUES('lyrics-notes-v1','1')");
}
var BEAT_SNAP = process.env.JUICE_BEAT_SNAP !== "0";
async function listen(id, file, prompt) {
  let model;
  try {
    model = await whisperModel();
  } catch (e) {
    console.warn("lyrics:", e.message);
    return { kind: "later" };
  }
  await fsp.mkdir(WHISPER_DIR, { recursive: true });
  const stem2 = path.join(WHISPER_DIR, `tmp-${id}`);
  try {
    const a = await run1(process.env.JUICE_FFMPEG ?? "ffmpeg", ["-y", "-nostats", "-hide_banner", "-i", path.join(MUSIC, file), "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", stem2 + ".wav"], 18e4);
    if (a.err) {
      if (a.err.code === "ENOENT") {
        asrOff = true;
        console.log("lyrics: ffmpeg not found, automatic lyrics off");
        return { kind: "later" };
      }
      return { kind: "fail" };
    }
    const base = ["-m", model, "-f", stem2 + ".wav", "-l", WHISPER_LANG, "-olrc", "-of", stem2, "-t", WHISPER_THREADS, "-ml", "1", "-sow", "-mc", "0", "-np"];
    if (prompt) base.push("--prompt", prompt.replace(/\s+/g, " ").slice(0, 700));
    const vad = await vadModel();
    let w = await run1(WHISPER_BIN, vad ? [...base, "--vad", "--vad-model", vad] : base, WHISPER_TIMEOUT);
    if (vad && w.err && w.err.code !== "ENOENT" && !w.err.killed) {
      console.warn("lyrics: recognition with voice detection failed, retrying without");
      w = await run1(WHISPER_BIN, base, WHISPER_TIMEOUT);
    }
    if (w.err?.code === "ENOENT") {
      asrOff = true;
      console.log(`lyrics: "${WHISPER_BIN}" not found, automatic lyrics off`);
      return { kind: "later" };
    }
    if (w.err?.signal === "SIGILL") {
      asrOff = true;
      console.log("lyrics: this CPU lacks AVX2, automatic lyrics off");
      return { kind: "later" };
    }
    if (w.err) return { kind: "fail" };
    let grid = null;
    if (BEAT_SNAP) try {
      grid = beatGrid(await fsp.readFile(stem2 + ".wav"));
    } catch {
    }
    return { kind: "ok", raw: await fsp.readFile(stem2 + ".lrc", "utf8").catch(() => ""), grid };
  } finally {
    for (const e of [".wav", ".lrc"]) await fsp.rm(stem2 + e, { force: true });
  }
}
async function recognise(id) {
  const redo = asrRedo.delete(id);
  const r = get("SELECT path,title FROM tracks WHERE id=? AND " + (redo ? "COALESCE(audiobook,0)=0 AND duration BETWEEN 20 AND 900" : asrEligible), id);
  if (!r) return "skip";
  const have = await findLyrics(id);
  if (have && !(redo && have.source === "auto")) {
    run("UPDATE tracks SET asrTried=1 WHERE id=?", id);
    return "skip";
  }
  const h = await listen(id, r.path);
  if (h.kind === "later") return "later";
  run("UPDATE tracks SET asrTried=1 WHERE id=?", id);
  if (h.kind === "fail") {
    console.warn("lyrics: recognition failed for", r.title);
    return "skip";
  }
  const text = finishRecognised(h.raw, h.grid);
  if (!text) return "skip";
  run("INSERT INTO lyrics(trackId,text,synced,source) SELECT ?,?,1,'auto' WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE id=? AND audiobook=1) ON CONFLICT(trackId) DO UPDATE SET text=excluded.text,synced=1 WHERE lyrics.source='auto'", id, text, id);
  return "done";
}
var alignJobs = /* @__PURE__ */ new Map();
var alignFailed = /* @__PURE__ */ new Map();
function alignLater(id, text) {
  alignFailed.delete(id);
  alignJobs.set(id, text);
  void pumpRecognition();
}
async function alignOne(id, text) {
  const r = get("SELECT path FROM tracks WHERE id=?", id);
  if (!r) return "done";
  const h = await listen(id, r.path, text);
  if (h.kind === "later") return "later";
  if (h.kind === "fail") {
    alignFailed.set(id, "The server could not listen to this song.");
    return "done";
  }
  const lines = alignText(text, recognisedWords(h.raw));
  if (!lines) {
    alignFailed.set(id, "These lyrics do not seem to match the song \u2013 check that it is the right text.");
    return "done";
  }
  if (h.grid) snapToBeats(lines, h.grid);
  run("UPDATE lyrics SET text=?,synced=1 WHERE trackId=? AND text=? AND source<>'auto'", toLrc(lines), id, text);
  return "done";
}
async function pumpRecognition() {
  if (asrRunning || asrOff) return;
  asrRunning = true;
  try {
    while ((alignJobs.size || asrQueue.size) && !asrOff) {
      if (alignJobs.size) {
        const [id2, text] = alignJobs.entries().next().value;
        alignJobs.delete(id2);
        asrBusy = id2;
        const res2 = await alignOne(id2, text).catch((e) => {
          console.warn("lyrics:", e.message);
          alignFailed.set(id2, "Something went wrong.");
          return "done";
        });
        asrBusy = null;
        if (res2 === "later") {
          alignFailed.set(id2, "The speech model is not available yet \u2013 try again later.");
          alignJobs.clear();
        }
        continue;
      }
      const id = asrQueue.values().next().value;
      asrQueue.delete(id);
      asrBusy = id;
      const res = await recognise(id).catch((e) => {
        console.warn("lyrics:", e.message);
        return "skip";
      });
      asrBusy = null;
      if (res === "later") {
        asrQueue.clear();
        if (!asrOff && !asrRetry) asrRetry = setTimeout(() => {
          asrRetry = null;
          queueUnrecognised();
        }, 30 * 6e4);
        break;
      }
    }
  } finally {
    asrRunning = false;
    asrBusy = null;
  }
}
var json = (res, code, body) => {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};
var readJson = async (req) => {
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > 1e6) throw new Error("body too large");
    chunks.push(c);
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
};
function checkLogin(username, password) {
  const name = username.trim().toLowerCase();
  const u = get("SELECT salt,hash FROM users WHERE name=?", name);
  const env = USERS.get(name);
  if (env && !u) return crypto.timingSafeEqual(env, crypto.createHash("sha256").update(password).digest());
  if (!u) {
    crypto.scryptSync(password, "x".repeat(32), 32);
    return false;
  }
  if (!/^[0-9a-f]{64}$/.test(String(u.hash))) return false;
  return crypto.timingSafeEqual(Buffer.from(u.hash, "hex"), crypto.scryptSync(password, u.salt, 32));
}
var tokenHash = (token) => crypto.createHash("sha256").update(token).digest("hex");
var sid = (hash) => hash.slice(0, 16);
if (!get("SELECT v FROM kv WHERE k='session-hash-v1'")) {
  for (const r of all("SELECT token FROM sessions")) run("UPDATE sessions SET token=? WHERE token=?", tokenHash(String(r.token)), r.token);
  run("INSERT INTO kv(k,v) VALUES('session-hash-v1','1')");
}
var MEDIA_SECRET = (() => {
  const r = get("SELECT v FROM kv WHERE k='media-secret'");
  if (r) return String(r.v);
  const v = crypto.randomBytes(32).toString("hex");
  run("INSERT INTO kv(k,v) VALUES('media-secret',?)", v);
  return v;
})();
var mediaMac = (hash) => crypto.createHmac("sha256", MEDIA_SECRET).update(hash).digest("hex").slice(0, 32);
var mediaKey = (hash) => `${sid(hash)}.${mediaMac(hash)}`;
function mediaUser(k) {
  const m = /^([0-9a-f]{16})\.([0-9a-f]{32})$/.exec(k);
  if (!m) return null;
  for (const s of all("SELECT token,user,created FROM sessions WHERE substr(token,1,16)=?", m[1])) {
    if (Date.now() - s.created > TOKEN_TTL) continue;
    if (crypto.timingSafeEqual(Buffer.from(mediaMac(String(s.token))), Buffer.from(m[2]))) return s.user;
  }
  return null;
}
function deviceName(ua) {
  const os2 = /Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Linux|X11/i.test(ua) ? "Linux" : /Mac/i.test(ua) ? "Mac" : "Device";
  const app = /; wv\)|Juice\//i.test(ua) ? "Juice app" : /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return `${app} on ${os2}`;
}
function newSession(name, req) {
  const token = crypto.randomBytes(32).toString("hex");
  run(
    "INSERT INTO sessions(token,user,created,device,ip,seen) VALUES(?,?,?,?,?,?)",
    tokenHash(token),
    name,
    Date.now(),
    req ? deviceName(String(req.headers["user-agent"] ?? "")) : null,
    req ? clientIp(req) : null,
    Date.now()
  );
  return token;
}
var oidcMeta = null;
async function oidcConfig() {
  if (oidcMeta && Date.now() - oidcMeta.at < 36e5) return oidcMeta.v;
  const r = await fetch(`${OIDC_ISSUER}/.well-known/openid-configuration`, { signal: AbortSignal.timeout(1e4) });
  if (!r.ok) throw new Error(`provider answered ${r.status}`);
  const v = await r.json();
  if (!v.authorization_endpoint || !v.token_endpoint) throw new Error("provider configuration is incomplete");
  oidcMeta = { at: Date.now(), v };
  return v;
}
var b64u = (b) => b.toString("base64url");
var oidcPending = /* @__PURE__ */ new Map();
var oidcCodes = /* @__PURE__ */ new Map();
var oidcSweep = () => {
  const t = Date.now();
  for (const [k, v] of oidcPending) if (v.exp < t) oidcPending.delete(k);
  for (const [k, v] of oidcCodes) if (v.exp < t) oidcCodes.delete(k);
};
var publicBase = (req) => PUBLIC_URL || `${String(req.headers["x-forwarded-proto"] ?? "http").split(",")[0].trim()}://${String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "").split(",")[0].trim()}`;
function oidcUserName(c) {
  const cands = [c.preferred_username, c.email, c.sub].map((x) => typeof x === "string" ? x.trim().toLowerCase() : "").filter(Boolean);
  const known = (n2) => USERS.has(n2) || !!get("SELECT name FROM users WHERE name=?", n2);
  for (const n2 of cands) if (known(n2)) return n2;
  const n = (cands[0] ?? "").replace(/[^a-z0-9_.@+-]/g, "");
  if (n.length < 3 || n.length > 64) return null;
  const total = (/* @__PURE__ */ new Set([...USERS.keys(), ...all("SELECT name FROM users").map((r) => r.name)])).size;
  if (total >= MAX_USERS) return null;
  run("INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?)", n, "", "sso", Date.now());
  return n;
}
var ssoPage = (res, status, msg, redirect) => {
  const esc = (x) => x.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  res.writeHead(status, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
  res.end(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">${redirect ? `<meta http-equiv=refresh content="0;url=${esc(redirect)}">` : ""}<title>Juice</title><body style="font:16px system-ui;background:#0e0e12;color:#eee;display:grid;place-items:center;min-height:90vh;text-align:center"><div><h2>Juice</h2><p>${esc(msg)}</p>${redirect ? `<p><a style="color:#ff8a3d" href="${esc(redirect)}">Open Juice</a></p>` : '<p><a style="color:#ff8a3d" href="/">Back</a></p>'}</div>`);
};
var WRAP_TZ = process.env.JUICE_TZ || "Europe/Copenhagen";
var wrapNow = () => process.env.JUICE_WRAPPED_NOW ? new Date(process.env.JUICE_WRAPPED_NOW) : /* @__PURE__ */ new Date();
var wrapFmt = new Intl.DateTimeFormat("en-CA", { timeZone: WRAP_TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
function zoned(d) {
  const o = {};
  for (const x of wrapFmt.formatToParts(d)) if (x.type !== "literal") o[x.type] = Number(x.value);
  return { y: o.year, m: o.month, d: o.day, h: o.hour };
}
var wrappedYear = () => {
  const z = zoned(wrapNow());
  return z.m === 12 ? z.y : null;
};
function wrapped(user) {
  const nowZ = zoned(wrapNow()), year = nowZ.m === 12 ? nowZ.y : null;
  if (!year) return { available: false };
  const rows = all(`SELECT p.at, p.secs, t.id, t.artist, t.artists, t.album, t.genre, t.duration FROM plays p JOIN tracks t ON t.id=p.trackId
    WHERE p.user=? AND p.at>? AND IFNULL(t.audiobook,0)=0 ORDER BY p.at`, user, Date.UTC(year, 0, 1) - 2 * 864e5);
  const bump = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
  const songs = /* @__PURE__ */ new Map(), artists2 = /* @__PURE__ */ new Map(), albums = /* @__PURE__ */ new Map(), genres = /* @__PURE__ */ new Map();
  const artistTracks = /* @__PURE__ */ new Map(), albumTracks = /* @__PURE__ */ new Map(), albumArtist = /* @__PURE__ */ new Map();
  const days = /* @__PURE__ */ new Map(), parts = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  let plays = 0, seconds = 0, first = null;
  for (const r of rows) {
    const z = zoned(new Date(r.at));
    if (z.y !== year) continue;
    plays++;
    const len = r.duration || 0;
    seconds += r.secs == null ? len : Math.min(r.secs, len || Infinity);
    if (!first) first = { id: r.id, at: r.at };
    const id = r.id;
    bump(songs, id);
    let names = [];
    try {
      names = JSON.parse(r.artists || "[]");
    } catch {
    }
    if (!names.length) names = [r.artist];
    for (const n of new Set(names.filter(Boolean))) {
      bump(artists2, n);
      const m = artistTracks.get(n) ?? artistTracks.set(n, /* @__PURE__ */ new Map()).get(n);
      bump(m, id);
    }
    const al = r.album;
    bump(albums, al);
    albumArtist.set(al, albumArtist.get(al) ?? r.artist);
    const am = albumTracks.get(al) ?? albumTracks.set(al, /* @__PURE__ */ new Map()).get(al);
    bump(am, id);
    const g = (r.genre || "").trim();
    if (g) bump(genres, g);
    bump(days, `${z.y}-${String(z.m).padStart(2, "0")}-${String(z.d).padStart(2, "0")}`);
    parts[z.h >= 5 && z.h < 12 ? "morning" : z.h >= 12 && z.h < 17 ? "afternoon" : z.h >= 17 && z.h < 22 ? "evening" : "night"]++;
  }
  const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
  const best = (m) => m ? top(m, 1)[0]?.[0] : void 0;
  const dayNums = [...days.keys()].sort().map((k) => {
    const [y, mo, d] = k.split("-").map(Number);
    return Date.UTC(y, mo - 1, d) / 864e5;
  });
  let streak = 0, run2 = 0;
  dayNums.forEach((n, i) => {
    run2 = i > 0 && n === dayNums[i - 1] + 1 ? run2 + 1 : 1;
    streak = Math.max(streak, run2);
  });
  const busy = top(days, 1)[0];
  const part = Object.entries(parts).sort((a, b) => b[1] - a[1])[0];
  const genreTotal = [...genres.values()].reduce((a, b) => a + b, 0);
  return {
    available: true,
    year,
    daysLeft: 31 - nowZ.d,
    plays,
    minutes: Math.round(seconds / 60),
    songs: songs.size,
    artists: artists2.size,
    daysListened: days.size,
    streak,
    topSongs: top(songs, 5).map(([id, n]) => ({ id, n })),
    topArtists: top(artists2, 5).map(([name, n]) => ({ name, n, trackId: best(artistTracks.get(name)) })),
    topAlbums: top(albums, 5).map(([name, n]) => ({ name, n, artist: albumArtist.get(name), trackId: best(albumTracks.get(name)) })),
    topGenres: top(genres, 3).map(([name, n]) => ({ name, n, pct: Math.round(n / genreTotal * 100) })),
    busiestDay: busy ? { date: busy[0], plays: busy[1] } : null,
    partOfDay: plays ? { name: part[0], pct: Math.round(part[1] / plays * 100) } : null,
    first
  };
}
function callerHash(req, url, allowQuery) {
  const h = req.headers.authorization;
  const token = h?.startsWith("Bearer ") ? h.slice(7) : allowQuery ? url.searchParams.get("token") : null;
  return token ? tokenHash(token) : "";
}
function authUser(req, url, allowQuery = false) {
  const hash = callerHash(req, url, allowQuery);
  if (!hash) return null;
  const s = get("SELECT user,created,seen FROM sessions WHERE token=?", hash);
  if (!s || Date.now() - s.created > TOKEN_TTL) return null;
  if (!s.seen || Date.now() - s.seen > 6e4) run("UPDATE sessions SET seen=?,ip=? WHERE token=?", Date.now(), clientIp(req), hash);
  return s.user;
}
var fails = /* @__PURE__ */ new Map();
var clientIp = (req) => String(req.headers["cf-connecting-ip"] ?? req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "");
var trackJson = (r) => ({
  mime: MIME[path.extname(String(r.path ?? "")).toLowerCase()],
  live: r.live ? true : void 0,
  liveKind: r.live === 2 ? "official" : r.live === 3 ? "crowd" : void 0,
  id: r.id,
  title: r.title,
  artist: r.artist,
  artists: JSON.parse(r.artists ?? "[]"),
  producers: JSON.parse(r.producers ?? "[]"),
  album: r.album,
  year: r.year ?? void 0,
  date: r.date ?? void 0,
  genre: r.genre ?? void 0,
  trackNo: r.trackNo ?? void 0,
  discNo: r.discNo ?? void 0,
  duration: r.duration,
  hasCover: !!r.hasCover,
  uploadedBy: r.uploadedBy ?? "library",
  added: r.mtime ?? 0,
  audiobook: r.audiobook ? true : void 0,
  lufs: r.lufs ?? void 0,
  // integrated loudness; apps use it to even out volume between songs
  rev: r.edited > 1 ? r.edited : void 0
  // changes when tags/cover were edited → apps refetch the cover
});
function sendFile(req, res, file, mime, st) {
  const range = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  const base = { "Content-Type": mime, "Accept-Ranges": "bytes", "Cache-Control": res.getHeader("Cache-Control") ?? "private, max-age=86400" };
  if (range) {
    let start = range[1] ? Number(range[1]) : st.size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
    if (!range[1] && !range[2]) {
      res.writeHead(416, { "Content-Range": `bytes */${st.size}` });
      return res.end();
    }
    start = Math.max(0, start);
    end = Math.min(end, st.size - 1);
    if (start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${st.size}` });
      return res.end();
    }
    res.writeHead(206, { ...base, "Content-Range": `bytes ${start}-${end}/${st.size}`, "Content-Length": end - start + 1 });
    return fs2.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...base, "Content-Length": st.size });
  fs2.createReadStream(file).pipe(res);
}
async function sendCover(req, res, id) {
  const r = get("SELECT path FROM tracks WHERE id=?", id);
  if (!r) return json(res, 404, { error: "not found" });
  const cached = [".jpg", ".png"].map((e) => path.join(DATA, "covers", id + e)).find((f) => fs2.existsSync(f));
  if (cached) return sendFile(req, res, cached, cached.endsWith(".png") ? "image/png" : "image/jpeg", fs2.statSync(cached));
  const abs = path.join(MUSIC, r.path);
  try {
    const pic = selectCover((await parseFile(abs)).common.picture);
    if (pic) {
      const f = path.join(DATA, "covers", id + (pic.format.includes("png") ? ".png" : ".jpg"));
      await fsp.writeFile(f, pic.data);
      return sendFile(req, res, f, pic.format.includes("png") ? "image/png" : "image/jpeg", fs2.statSync(f));
    }
  } catch {
  }
  const img = imageIn(path.dirname(abs));
  if (img) return sendFile(req, res, img, img.endsWith(".png") ? "image/png" : "image/jpeg", fs2.statSync(img));
  json(res, 404, { error: "no cover" });
}
var GITEA_TOKEN = process.env.JUICE_GITEA_TOKEN ?? "";
var GITEA_URL = (process.env.JUICE_GITEA_URL ?? "https://git.maidev.dk").replace(/\/+$/, "");
var GITEA_REPO = process.env.JUICE_GITEA_REPO ?? "marlo/juice";
var GH_TOKEN = GITEA_TOKEN ? "" : process.env.JUICE_GITHUB_TOKEN ?? "";
var GH_REPO = process.env.JUICE_GITHUB_REPO ?? "";
var ISSUES_ON = !!GITEA_TOKEN || !!(GH_TOKEN && GH_REPO);
var issueTarget = GITEA_TOKEN ? `${GITEA_URL}/${GITEA_REPO}` : GH_TOKEN && GH_REPO ? `github:${GH_REPO}` : "db only";
var giteaLabels = /* @__PURE__ */ new Map();
async function giteaLabelIds(names) {
  const api2 = `${GITEA_URL}/api/v1/repos/${GITEA_REPO}/labels`;
  const h = { Authorization: `token ${GITEA_TOKEN}`, "Content-Type": "application/json" };
  if (!giteaLabels.size) {
    const r = await fetch(`${api2}?limit=50`, { headers: h });
    if (r.ok) for (const l of await r.json()) giteaLabels.set(l.name, l.id);
  }
  const colors = { feedback: "#F76707", bug: "#e11d48", crash: "#7f1d1d", idea: "#2563eb", other: "#6b7280" };
  for (const n of names) {
    if (giteaLabels.has(n)) continue;
    const r = await fetch(api2, { method: "POST", headers: h, body: JSON.stringify({ name: n, color: colors[n] ?? "#6b7280" }) });
    if (r.ok) giteaLabels.set(n, (await r.json()).id);
  }
  return names.map((n) => giteaLabels.get(n)).filter((x) => x != null);
}
var KINDS = ["bug", "idea", "other", "crash"];
try {
  db.exec("ALTER TABLE feedback ADD COLUMN sig TEXT");
} catch {
}
var crashLog = [];
async function createIssue(id, user, kind, text, meta) {
  const title = `[${kind}] ${(kind === "crash" ? text.split("\n")[0] : text).replace(/\s+/g, " ").slice(0, 70)}${text.length > 70 ? "\u2026" : ""}`;
  const body = [
    "## Feedback from Juice",
    `- **Type:** ${kind}`,
    `- **From:** ${user}`,
    ...Object.entries(meta).map(([k, v]) => `- **${k}:** ${String(v).slice(0, 200)}`),
    "",
    "### Message",
    text,
    "",
    "<!-- juice-feedback " + JSON.stringify({ id, kind, user, ...meta }) + " -->",
    "",
    "_Task for Claude: read this feedback, find the relevant code in `app/` or `server/`, implement it, and mention this issue in the commit._"
  ].join("\n");
  const labels = kind === "crash" ? ["feedback", "bug", "crash"] : ["feedback", kind];
  if (GITEA_TOKEN) {
    const r2 = await fetch(`${GITEA_URL}/api/v1/repos/${GITEA_REPO}/issues`, {
      method: "POST",
      headers: { Authorization: `token ${GITEA_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, labels: await giteaLabelIds(labels).catch(() => []) })
    });
    if (!r2.ok) throw new Error(`Gitea ${r2.status}`);
    return (await r2.json()).html_url;
  }
  const r = await fetch(`https://api.github.com/repos/${GH_REPO}/issues`, {
    method: "POST",
    headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "juice-server", "Content-Type": "application/json" },
    body: JSON.stringify({ title, body, labels })
  });
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  return (await r.json()).html_url;
}
var safe = (s) => s.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").replace(/^[. ]+|[. ]+$/g, "").slice(0, 120) || "_";
async function findDuplicate(tmp, digest, x) {
  const byHash = get("SELECT title,artist FROM tracks WHERE sha=?", digest);
  if (byHash) return byHash;
  const size = (await fsp.stat(tmp)).size;
  for (const r of all("SELECT id,path,title,artist FROM tracks WHERE sha IS NULL AND size=?", size)) {
    try {
      const h = crypto.createHash("sha256").update(await fsp.readFile(path.join(MUSIC, r.path))).digest("hex");
      run("UPDATE tracks SET sha=? WHERE id=?", h, r.id);
      if (h === digest) return r;
    } catch {
    }
  }
  const key = artistKey(x.artist), tk = artistKey(x.title);
  return all("SELECT title,artist,duration FROM tracks").find((r) => artistKey(r.artist) === key && artistKey(r.title) === tk && Math.abs((r.duration ?? 0) - x.duration) <= 3);
}
async function finalize(res, user, tmp, ext, filename, fields, digest) {
  const list = (k) => {
    try {
      const v = JSON.parse(fields[k] ?? "[]");
      return Array.isArray(v) ? v.map(String) : [];
    } catch {
      return [];
    }
  };
  const num = (k) => fields[k] && Number.isFinite(Number(fields[k])) ? Number(fields[k]) : void 0;
  const ov = {
    title: fields.title?.trim() || void 0,
    artist: fields.artist?.trim() || void 0,
    artists: list("artists"),
    producers: list("producers"),
    album: fields.album?.trim() || void 0,
    year: num("year"),
    date: fields.date || void 0,
    genre: fields.genre || void 0,
    trackNo: num("trackNo"),
    discNo: num("discNo")
  };
  let x;
  try {
    x = await readMeta(tmp, ov, filename);
  } catch {
    await fsp.rm(tmp, { force: true });
    return json(res, 415, { error: "unreadable audio" });
  }
  const dup = fields.force === "1" ? void 0 : await findDuplicate(tmp, digest, x);
  if (dup) {
    await fsp.rm(tmp, { force: true });
    return json(res, 409, { error: "duplicate", title: dup.title, artist: dup.artist });
  }
  const dir = path.join(MUSIC, safe(x.artist), safe(x.album));
  await fsp.mkdir(dir, { recursive: true });
  const nn = x.trackNo ? String(x.trackNo).padStart(2, "0") + " " : "";
  let dest = path.join(dir, `${nn}${safe(x.title)}${ext}`);
  for (let i = 2; fs2.existsSync(dest); i++) dest = path.join(dir, `${nn}${safe(x.title)} (${i})${ext}`);
  await fsp.rename(tmp, dest);
  const id = await indexFile(dest, user, {
    title: x.title,
    artist: x.artist,
    artists: x.artists,
    producers: x.producers,
    album: x.album,
    year: x.year,
    date: x.date,
    genre: x.genre,
    trackNo: x.trackNo,
    discNo: x.discNo
  });
  run("UPDATE tracks SET sha=? WHERE id=?", digest, id);
  if (fields.live === "0" || fields.live === "1" || fields.live === "2" || fields.live === "3") run("UPDATE tracks SET live=? WHERE id=?", Number(fields.live), id);
  json(res, 201, trackJson(get("SELECT * FROM tracks WHERE id=?", id)));
}
function upload(req, res, user) {
  const fields = {};
  let tmp = "";
  let ext = "";
  let filename = "";
  let done = null;
  let tooBig = false;
  const sha = crypto.createHash("sha256");
  const bb = (0, import_busboy.default)({ headers: req.headers, limits: { fileSize: MAX_UPLOAD, files: 1 } });
  bb.on("field", (k, v) => {
    fields[k] = v;
  });
  bb.on("file", (_name, stream, info) => {
    filename = info.filename ?? "";
    ext = path.extname(filename).toLowerCase();
    if (!AUDIO.has(ext)) {
      stream.resume();
      return;
    }
    tmp = path.join(MUSIC, ".juice-tmp", crypto.randomUUID() + ext);
    const out = fs2.createWriteStream(tmp);
    stream.on("limit", () => {
      tooBig = true;
    });
    stream.on("data", (c) => sha.update(c));
    stream.pipe(out);
    done = new Promise((ok, bad) => {
      out.on("finish", ok);
      out.on("error", bad);
    });
  });
  bb.on("close", async () => {
    try {
      if (!tmp) return json(res, 415, { error: "not an audio file" });
      await done;
      if (tooBig) {
        await fsp.rm(tmp, { force: true });
        return json(res, 413, { error: "too large" });
      }
      await finalize(res, user, tmp, ext, filename, fields, sha.digest("hex"));
    } catch (e) {
      console.error("upload failed", e);
      if (tmp) await fsp.rm(tmp, { force: true });
      if (!res.headersSent) json(res, 500, { error: "upload failed" });
    }
  });
  bb.on("error", () => {
    if (!res.headersSent) json(res, 400, { error: "bad upload" });
  });
  req.pipe(bb);
}
var CHUNKS = /* @__PURE__ */ new Map();
setInterval(() => {
  for (const [id, u] of CHUNKS) if (Date.now() - u.at > 6 * 36e5) {
    fsp.rm(u.tmp, { force: true }).catch(() => {
    });
    CHUNKS.delete(id);
  }
}, 6e5).unref();
async function chunked(req, res, url, user, m) {
  const p = url.pathname;
  if (p === "/api/upload/init" && m === "POST") {
    const b = await readJson(req);
    const filename = String(b.filename ?? "");
    const ext = path.extname(filename).toLowerCase();
    if (!AUDIO.has(ext)) {
      json(res, 415, { error: "not an audio file" });
      return true;
    }
    if (Number(b.size) > MAX_UPLOAD) {
      json(res, 413, { error: "too large" });
      return true;
    }
    const id = crypto.randomUUID();
    const tmp = path.join(MUSIC, ".juice-tmp", id + ext);
    await fsp.mkdir(path.dirname(tmp), { recursive: true });
    await fsp.writeFile(tmp, "");
    CHUNKS.set(id, { user, tmp, ext, filename, size: Number(b.size) || 0, at: Date.now() });
    json(res, 201, { id });
    return true;
  }
  const mm = p.match(/^\/api\/upload\/([0-9a-f-]{36})(\/finish)?$/);
  if (!mm) return false;
  const u = CHUNKS.get(mm[1]);
  if (!u || u.user !== user) {
    json(res, 404, { error: "unknown upload" });
    return true;
  }
  u.at = Date.now();
  const have = async () => (await fsp.stat(u.tmp)).size;
  if (!mm[2] && m === "GET") {
    json(res, 200, { received: await have() });
    return true;
  }
  if (!mm[2] && m === "PUT") {
    const offset = Number(url.searchParams.get("offset"));
    const cur = await have();
    if (offset !== cur) {
      json(res, 409, { error: "offset mismatch", received: cur });
      return true;
    }
    const out = fs2.createWriteStream(u.tmp, { flags: "a" });
    try {
      await new Promise((ok, bad) => {
        req.pipe(out);
        out.on("finish", ok);
        out.on("error", bad);
        req.on("aborted", () => bad(new Error("aborted")));
      });
    } catch {
      out.destroy();
      json(res, 400, { error: "chunk failed", received: await have() });
      return true;
    }
    const n = await have();
    if (n > MAX_UPLOAD) {
      await fsp.rm(u.tmp, { force: true });
      CHUNKS.delete(mm[1]);
      json(res, 413, { error: "too large" });
      return true;
    }
    json(res, 200, { received: n });
    return true;
  }
  if (mm[2] && m === "POST") {
    const fields = await readJson(req);
    for (const k of Object.keys(fields)) fields[k] = String(fields[k]);
    if (u.size && await have() !== u.size) {
      json(res, 409, { error: "incomplete", received: await have() });
      return true;
    }
    CHUNKS.delete(mm[1]);
    try {
      const h = crypto.createHash("sha256");
      await new Promise((ok, bad) => {
        const r = fs2.createReadStream(u.tmp);
        r.on("data", (c) => h.update(c));
        r.on("end", ok);
        r.on("error", bad);
      });
      await finalize(res, user, u.tmp, u.ext, u.filename, fields, h.digest("hex"));
    } catch (e) {
      console.error("chunked finish failed", e);
      await fsp.rm(u.tmp, { force: true });
      if (!res.headersSent) json(res, 500, { error: "upload failed" });
    }
    return true;
  }
  return false;
}
function editTrack(id, b) {
  const cur = get("SELECT * FROM tracks WHERE id=?", id);
  const str = (v, d) => typeof v === "string" ? v.trim().slice(0, 200) : d;
  const num = (v, d) => v === "" || v === null ? null : Number.isFinite(Number(v)) && v !== void 0 ? Math.trunc(Number(v)) : d;
  const artist = typeof b.artist === "string" && b.artist.trim() ? canon(b.artist.trim()) : cur.artist;
  const arts = Array.isArray(b.artists) ? b.artists.map((a) => canon(String(a).trim())).filter(Boolean) : JSON.parse(cur.artists);
  if (arts[0] !== artist) arts.unshift(artist);
  const producers = Array.isArray(b.producers) ? b.producers.map((a) => String(a).trim()).filter(Boolean) : JSON.parse(cur.producers ?? "[]");
  const date = typeof b.date === "string" ? b.date.trim() || null : cur.date;
  run(
    "UPDATE tracks SET title=?,artist=?,artists=?,producers=?,album=?,genre=?,date=?,year=?,trackNo=?,discNo=?,edited=? WHERE id=?",
    str(b.title, cur.title) || cur.title,
    artist,
    JSON.stringify([...new Set(arts)]),
    JSON.stringify(producers),
    str(b.album, cur.album) || cur.album,
    str(b.genre, cur.genre) || null,
    date,
    "year" in b ? num(b.year, cur.year) : date ? parseInt(date) || cur.year : cur.year,
    num(b.trackNo, cur.trackNo),
    num(b.discNo, cur.discNo),
    Date.now(),
    id
  );
  if (typeof b.live === "boolean") run("UPDATE tracks SET live=? WHERE id=?", !b.live ? 0 : b.liveKind === "official" ? 2 : b.liveKind === "crowd" ? 3 : 1, id);
  if (typeof b.audiobook === "boolean") {
    run("UPDATE tracks SET audiobook=? WHERE id=?", b.audiobook ? 1 : 0, id);
    if (b.audiobook) {
      asrQueue.delete(id);
      run("DELETE FROM lyrics WHERE trackId=? AND source='auto'", id);
    }
  }
  artistMap = null;
}
async function setCover(id, data) {
  const png = data.subarray(0, 4).toString("hex") === "89504e47";
  const jpg = data.subarray(0, 3).toString("hex") === "ffd8ff";
  if (!png && !jpg) throw new Error("not a PNG or JPEG image");
  for (const e of [".jpg", ".png"]) await fsp.rm(path.join(DATA, "covers", id + e), { force: true });
  await fsp.writeFile(path.join(DATA, "covers", id + (png ? ".png" : ".jpg")), data);
  run("UPDATE tracks SET hasCover=1,edited=? WHERE id=?", Date.now(), id);
}
var albumKey = (a) => a.toLowerCase().replace(/\s+/g, " ").trim();
var artistSet = (r) => {
  const l = [r.artist];
  try {
    l.push(...JSON.parse(r.artists || "[]"));
  } catch {
  }
  return new Set(l.map((x) => x.toLowerCase().trim()).filter(Boolean));
};
async function inheritAlbumCover(id) {
  const bare = id ? all("SELECT id,album,artist,artists FROM tracks WHERE id=? AND hasCover=0", id) : all("SELECT id,album,artist,artists FROM tracks WHERE hasCover=0");
  if (!bare.length) return;
  const donors = all("SELECT id,album,artist,artists FROM tracks WHERE hasCover=1 AND edited>1");
  for (const me of bare) {
    const mine = artistSet(me), key = albumKey(me.album);
    if (!key || key === "singles") continue;
    const sib = donors.find((d) => albumKey(d.album) === key && [...artistSet(d)].some((a) => mine.has(a)));
    if (!sib) continue;
    const f = [".jpg", ".png"].map((e) => path.join(DATA, "covers", sib.id + e)).find((x) => fs2.existsSync(x));
    if (f) await setCover(me.id, await fsp.readFile(f));
  }
}
async function readBuffer2(req, max) {
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > max) throw new Error("too large");
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}
var isSynced = (t) => /^\s*\[\d+:\d{2}(\.\d+)?\]/m.test(t);
async function findLyrics(id) {
  const row = get("SELECT * FROM lyrics WHERE trackId=?", id);
  if (row) return { text: row.text, synced: !!row.synced, source: row.source };
  const t = get("SELECT path FROM tracks WHERE id=?", id);
  if (!t) return null;
  const abs = path.join(MUSIC, t.path);
  const base = abs.slice(0, abs.length - path.extname(abs).length);
  for (const e of [".lrc", ".txt"]) {
    try {
      const text = (await fsp.readFile(base + e, "utf8")).trim();
      if (text) return { text, synced: isSynced(text), source: "file" };
    } catch {
    }
  }
  try {
    const l = (await parseFile(abs)).common.lyrics?.[0];
    const text = typeof l === "string" ? l : l?.text ?? "";
    if (text.trim()) return { text: text.trim(), synced: isSynced(text), source: "tags" };
  } catch {
  }
  return null;
}
async function lookupLyrics(id) {
  const t = get("SELECT * FROM tracks WHERE id=?", id);
  const q = new URLSearchParams({ artist_name: t.artist, track_name: t.title, album_name: t.album, duration: String(Math.round(t.duration)) });
  const r = await fetch(`https://lrclib.net/api/get?${q}`, { headers: { "User-Agent": "Juice (self-hosted music player)" }, signal: AbortSignal.timeout(8e3) });
  if (!r.ok) return null;
  const d = await r.json();
  const text = (d.syncedLyrics || d.plainLyrics || "").trim();
  return text ? { text, synced: !!d.syncedLyrics, source: "lrclib" } : null;
}
async function api(req, res, url) {
  const p = url.pathname;
  const m = req.method ?? "GET";
  let mm0;
  if (p === "/api/health") return json(res, 200, { ok: true });
  if (p === "/api/auth/config" && m === "GET") return json(res, 200, { oidc: OIDC_ON, name: OIDC_NAME });
  if (OIDC_ON && (p === "/api/auth/login" || p === "/api/auth/register") && m === "POST") return json(res, 403, { error: `Sign in with ${OIDC_NAME}` });
  if (OIDC_ON && p === "/api/auth/oidc/start" && m === "GET") {
    try {
      const cfg = await oidcConfig();
      oidcSweep();
      if (oidcPending.size > 500) return json(res, 429, { error: "too many sign-ins at once" });
      const state = b64u(crypto.randomBytes(16)), verifier = b64u(crypto.randomBytes(32)), nonce = b64u(crypto.randomBytes(16));
      oidcPending.set(state, { verifier, nonce, app: url.searchParams.get("app") === "1", exp: Date.now() + 10 * 6e4 });
      const q = new URLSearchParams({
        response_type: "code",
        client_id: OIDC_ID,
        redirect_uri: publicBase(req) + "/api/auth/oidc/callback",
        scope: "openid profile email",
        state,
        nonce,
        code_challenge: b64u(crypto.createHash("sha256").update(verifier).digest()),
        code_challenge_method: "S256"
      });
      res.writeHead(302, { Location: cfg.authorization_endpoint + (String(cfg.authorization_endpoint).includes("?") ? "&" : "?") + q, "Cache-Control": "no-store" });
      return res.end();
    } catch (e) {
      console.warn("sso start:", e.message);
      return ssoPage(res, 502, `Cannot reach ${OIDC_NAME} right now.`);
    }
  }
  if (OIDC_ON && p === "/api/auth/oidc/callback" && m === "GET") {
    const state = url.searchParams.get("state") ?? "";
    const st = oidcPending.get(state);
    oidcPending.delete(state);
    if (!st || st.exp < Date.now()) return ssoPage(res, 400, "This sign-in took too long or was already used. Please try again.");
    if (url.searchParams.get("error") || !url.searchParams.get("code")) return ssoPage(res, 403, `${OIDC_NAME} did not let you in.`);
    try {
      const cfg = await oidcConfig();
      const tr = await fetch(cfg.token_endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(15e3),
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code: url.searchParams.get("code"),
          redirect_uri: publicBase(req) + "/api/auth/oidc/callback",
          client_id: OIDC_ID,
          code_verifier: st.verifier,
          ...OIDC_SECRET ? { client_secret: OIDC_SECRET } : {}
        })
      });
      const tok = await tr.json().catch(() => ({}));
      if (!tr.ok || !tok.id_token) throw new Error(`token endpoint: ${tr.status} ${tok.error ?? ""}`);
      const idc = JSON.parse(Buffer.from(String(tok.id_token).split(".")[1] ?? "", "base64url").toString("utf8"));
      const aud = [].concat(idc.aud ?? []);
      if (String(idc.iss ?? "").replace(/\/+$/, "") !== OIDC_ISSUER || !aud.includes(OIDC_ID) || idc.nonce !== st.nonce || idc.exp && idc.exp * 1e3 < Date.now())
        throw new Error("id_token does not match this sign-in");
      let claims = idc;
      if (cfg.userinfo_endpoint && tok.access_token) {
        try {
          const ui = await fetch(cfg.userinfo_endpoint, { headers: { Authorization: `Bearer ${tok.access_token}` }, signal: AbortSignal.timeout(1e4) });
          if (ui.ok) claims = { ...idc, ...await ui.json() };
        } catch {
        }
      }
      const name = oidcUserName(claims);
      if (!name) return ssoPage(res, 403, "There is no Juice account for you (or the server is full).");
      oidcSweep();
      const code = b64u(crypto.randomBytes(24));
      oidcCodes.set(code, { token: newSession(name, req), name, exp: Date.now() + 6e4 });
      if (st.app) return ssoPage(res, 200, "Signed in. Going back to the app\u2026", `dk.maidev.juice://sso?code=${code}`);
      res.writeHead(302, { Location: `/?sso=${code}`, "Cache-Control": "no-store" });
      return res.end();
    } catch (e) {
      console.warn("sso callback:", e.message);
      return ssoPage(res, 502, "Sign-in failed. Please try again.");
    }
  }
  if (OIDC_ON && p === "/api/auth/oidc/exchange" && m === "POST") {
    const { code = "" } = await readJson(req);
    const c = oidcCodes.get(String(code));
    oidcCodes.delete(String(code));
    if (!c || c.exp < Date.now()) return json(res, 400, { error: "sign-in expired, try again" });
    return json(res, 200, { token: c.token, user: { name: c.name } });
  }
  if (p === "/api/auth/login" && m === "POST") {
    const ip = clientIp(req);
    const f = fails.get(ip);
    if (f && f.n >= 10 && Date.now() - f.t < 10 * 6e4) return json(res, 429, { error: "too many attempts, try later" });
    const { username = "", password = "" } = await readJson(req);
    if (!checkLogin(String(username), String(password))) {
      fails.set(ip, { n: (f && Date.now() - f.t < 10 * 6e4 ? f.n : 0) + 1, t: Date.now() });
      return json(res, 401, { error: "bad credentials" });
    }
    fails.delete(ip);
    const name = String(username).trim().toLowerCase();
    return json(res, 200, { token: newSession(name, req), user: { name } });
  }
  if (p === "/api/auth/register" && m === "POST") {
    if (!INVITE) return json(res, 403, { error: "sign-up is disabled" });
    const ip = clientIp(req);
    const f = fails.get("reg:" + ip);
    if (f && f.n >= 10 && Date.now() - f.t < 10 * 6e4) return json(res, 429, { error: "too many attempts, try later" });
    const { username = "", password = "", inviteCode = "" } = await readJson(req);
    const a = crypto.createHash("sha256").update(String(inviteCode)).digest();
    const b = crypto.createHash("sha256").update(INVITE).digest();
    if (!crypto.timingSafeEqual(a, b)) {
      fails.set("reg:" + ip, { n: (f && Date.now() - f.t < 10 * 6e4 ? f.n : 0) + 1, t: Date.now() });
      return json(res, 403, { error: "invalid invite code" });
    }
    const total = (/* @__PURE__ */ new Set([...USERS.keys(), ...all("SELECT name FROM users").map((r) => r.name)])).size;
    if (total >= MAX_USERS) return json(res, 403, { error: "this server is full \u2013 no more accounts allowed" });
    const name = String(username).trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,24}$/.test(name)) return json(res, 400, { error: "username: 3-24 letters, digits, . _ -" });
    if (String(password).length < 8) return json(res, 400, { error: "password must be at least 8 characters" });
    if (USERS.has(name) || get("SELECT name FROM users WHERE name=?", name)) return json(res, 409, { error: "username taken" });
    const salt = crypto.randomBytes(16).toString("hex");
    run("INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?)", name, salt, crypto.scryptSync(String(password), salt, 32).toString("hex"), Date.now());
    return json(res, 201, { token: newSession(name, req), user: { name } });
  }
  const isMedia = (m === "GET" || m === "HEAD") && (/^\/api\/tracks\/[0-9a-f]+\/(stream|cover)$/.test(p) || p === "/api/artists/image");
  const k = url.searchParams.get("k");
  const user = isMedia && k ? mediaUser(k) : authUser(req, url, isMedia);
  if (!user) return json(res, 401, { error: "unauthorized" });
  const myHash = callerHash(req, url, false);
  if (p === "/api/auth/media" && m === "GET") return json(res, 200, { key: mediaKey(myHash) });
  if (p === "/api/auth/logout" && m === "POST") {
    run("DELETE FROM sessions WHERE token=?", myHash);
    return json(res, 200, { ok: true });
  }
  if (p === "/api/auth/password" && m === "POST") {
    if (OIDC_ON) return json(res, 403, { error: `Passwords are managed in ${OIDC_NAME}` });
    const { current = "", next = "" } = await readJson(req);
    const ip = clientIp(req), f = fails.get("pw:" + user);
    if (f && f.n >= 10 && Date.now() - f.t < 10 * 6e4) return json(res, 429, { error: "too many attempts, try later" });
    if (!checkLogin(user, String(current))) {
      fails.set("pw:" + user, { n: (f && Date.now() - f.t < 10 * 6e4 ? f.n : 0) + 1, t: Date.now() });
      return json(res, 403, { error: "current password is wrong" });
    }
    if (String(next).length < 8) return json(res, 400, { error: "new password must be at least 8 characters" });
    fails.delete("pw:" + user);
    void ip;
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(String(next), salt, 32).toString("hex");
    run("INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?) ON CONFLICT(name) DO UPDATE SET salt=excluded.salt, hash=excluded.hash", user, salt, hash, Date.now());
    run("DELETE FROM sessions WHERE user=? AND token<>?", user, myHash);
    return json(res, 200, { ok: true });
  }
  if (p === "/api/auth/sessions" && m === "GET") {
    const mine = sid(myHash);
    return json(res, 200, all("SELECT token,device,ip,created,seen FROM sessions WHERE user=? ORDER BY seen DESC", user).map((r) => ({ id: sid(r.token), device: r.device ?? "Unknown device", ip: r.ip ?? "", created: r.created, seen: r.seen ?? r.created, current: sid(r.token) === mine })));
  }
  if (p === "/api/auth/sessions" && m === "DELETE") {
    run("DELETE FROM sessions WHERE user=? AND token<>?", user, myHash);
    return json(res, 200, { ok: true });
  }
  mm0 = p.match(/^\/api\/auth\/sessions\/([0-9a-f]{16})$/);
  if (mm0 && m === "DELETE") {
    run("DELETE FROM sessions WHERE user=? AND substr(token,1,16)=?", user, mm0[1]);
    return json(res, 200, { ok: true });
  }
  if (p === "/api/plays" && m === "POST") {
    const { trackId = "", key, secs: secs2, at } = await readJson(req);
    if (!get("SELECT id FROM tracks WHERE id=?", String(trackId))) return json(res, 404, { error: "unknown track" });
    const sec = typeof secs2 === "number" && isFinite(secs2) && secs2 >= 0 ? Math.min(secs2, 86400) : null;
    if (typeof key === "string" && key && key.length <= 64) {
      const row = get("SELECT id FROM plays WHERE user=? AND pkey=?", user, key);
      if (row) {
        if (sec != null) run("UPDATE plays SET secs=MAX(IFNULL(secs,0),?) WHERE id=?", sec, row.id);
      } else {
        const when = typeof at === "number" && isFinite(at) ? Math.min(Date.now(), Math.max(Date.now() - 60 * 864e5, at)) : Date.now();
        run("INSERT INTO plays(user,trackId,at,secs,pkey) VALUES(?,?,?,?,?)", user, String(trackId), when, sec, key);
      }
      return json(res, 200, { ok: true });
    }
    const last = get("SELECT trackId,at FROM plays WHERE user=? ORDER BY id DESC LIMIT 1", user);
    if (!(last && last.trackId === trackId && Date.now() - last.at < 2e4)) run("INSERT INTO plays(user,trackId,at) VALUES(?,?,?)", user, String(trackId), Date.now());
    return json(res, 200, { ok: true });
  }
  if (p === "/api/positions" && m === "GET") {
    return json(res, 200, Object.fromEntries(all("SELECT trackId,pos,at FROM positions WHERE user=? ORDER BY at DESC", user).map((r) => [r.trackId, { pos: r.pos, at: r.at }])));
  }
  if (p === "/api/positions" && m === "PUT") {
    const { trackId = "", pos = 0 } = await readJson(req);
    const t = get("SELECT duration FROM tracks WHERE id=?", String(trackId));
    if (!t) return json(res, 404, { error: "unknown track" });
    const at = Math.max(0, Number(pos) || 0);
    if (at < 5 || at > t.duration - 10) run("DELETE FROM positions WHERE user=? AND trackId=?", user, String(trackId));
    else run("INSERT INTO positions(user,trackId,pos,at) VALUES(?,?,?,?) ON CONFLICT(user,trackId) DO UPDATE SET pos=excluded.pos,at=excluded.at", user, String(trackId), at, Date.now());
    return json(res, 200, { ok: true });
  }
  if (p === "/api/lyrics/sources" && m === "GET") return json(res, 200, Object.fromEntries(all("SELECT trackId,source FROM lyrics").map((r) => [r.trackId, r.source])));
  if (p === "/api/lyrics/auto/redo" && m === "POST") {
    if (asrOff) return json(res, 503, { error: "automatic lyrics are not available on this server" });
    const ids = all("SELECT l.trackId id FROM lyrics l JOIN tracks t ON t.id=l.trackId WHERE l.source='auto' AND COALESCE(t.audiobook,0)=0 AND t.duration BETWEEN 20 AND 900").map((r) => r.id);
    for (const id of ids) {
      asrRedo.add(id);
      recogniseLater(id);
    }
    return json(res, 202, { queued: ids.length });
  }
  if (p === "/api/lyrics/auto" && m === "GET") {
    return json(res, 200, { enabled: !asrOff, waiting: asrQueue.size + alignJobs.size + (asrBusy ? 1 : 0), working: asrBusy ? get("SELECT title FROM tracks WHERE id=?", asrBusy)?.title ?? null : null });
  }
  if (p === "/api/wrapped" && m === "GET") return json(res, 200, wrapped(user));
  if (p === "/api/home" && m === "GET") {
    const recent = all("SELECT trackId, MAX(at) at FROM plays WHERE user=? GROUP BY trackId ORDER BY at DESC LIMIT 40", user).map((r) => r.trackId);
    const top = all("SELECT trackId, COUNT(*) n FROM plays WHERE user=? AND at>? GROUP BY trackId ORDER BY n DESC, MAX(at) DESC LIMIT 30", user, Date.now() - 30 * 864e5).map((r) => r.trackId);
    return json(res, 200, { recent, top, plays: get("SELECT COUNT(*) n FROM plays WHERE user=?", user)?.n ?? 0, wrapped: wrappedYear() });
  }
  if (p === "/api/tracks" && m === "GET") return json(res, 200, all("SELECT * FROM tracks ORDER BY artist, album, discNo, trackNo, title").map(trackJson));
  if (p === "/api/feedback" && m === "POST") {
    const b = await readJson(req);
    const text = String(b.text ?? "").trim().slice(0, 4e3);
    const kind = KINDS.includes(b.kind) ? b.kind : "other";
    if (text.length < 3) return json(res, 400, { error: "please write a few words" });
    const meta = {};
    for (const k2 of ["screen", "version", "platform", "nowPlaying", "device"]) if (b[k2]) meta[k2] = String(b[k2]).slice(0, 200);
    let sig = null;
    if (kind === "crash") {
      sig = crypto.createHash("sha1").update(String(b.signature ?? text.split("\n").slice(0, 2).join("|"))).digest("hex").slice(0, 16);
      const seen = get("SELECT id,issue FROM feedback WHERE sig=?", sig);
      if (seen) {
        run("UPDATE feedback SET meta=json_set(meta,'$.repeats',COALESCE(json_extract(meta,'$.repeats'),1)+1) WHERE id=?", seen.id);
        return json(res, 200, { ok: true, duplicate: true });
      }
      while (crashLog.length && Date.now() - crashLog[0] > 864e5) crashLog.shift();
      if (crashLog.length >= 20) return json(res, 429, { error: "crash report limit reached" });
      crashLog.push(Date.now());
    }
    const id = Number(run("INSERT INTO feedback(user,kind,text,meta,created,sig) VALUES(?,?,?,?,?,?)", user, kind, text, JSON.stringify(meta), Date.now(), sig).lastInsertRowid);
    let issue;
    if (ISSUES_ON) {
      try {
        issue = await createIssue(id, user, kind, text, meta);
        run("UPDATE feedback SET issue=? WHERE id=?", issue, id);
      } catch (e) {
        console.warn("feedback -> issue failed:", e.message);
      }
    }
    return json(res, 201, { ok: true, id, issue });
  }
  if (p === "/api/feedback.md" && m === "GET") {
    const md = all("SELECT * FROM feedback ORDER BY id DESC").map((r) => `## #${r.id} [${r.kind}] from ${r.user} \u2013 ${new Date(r.created).toISOString()}
${Object.entries(JSON.parse(r.meta ?? "{}")).map(([k2, v]) => `- ${k2}: ${v}`).join("\n")}

${r.text}
${r.issue ? `
Issue: ${r.issue}
` : ""}`).join("\n---\n\n");
    res.writeHead(200, { "Content-Type": "text/markdown; charset=utf-8" });
    return res.end(md || "No feedback yet.\n");
  }
  if (p === "/api/artist-images" && m === "GET") return json(res, 200, Object.fromEntries(all("SELECT key,rev FROM artist_images").map((r) => [r.key, r.rev])));
  if (p === "/api/artists/image") {
    const key = (url.searchParams.get("key") ?? "").slice(0, 200);
    if (!key) return json(res, 400, { error: "missing key" });
    const file = (ext) => path.join(DATA, "artists", crypto.createHash("sha1").update(key).digest("hex") + ext);
    const row = get("SELECT ext FROM artist_images WHERE key=?", key);
    if (m === "GET") {
      if (!row) return json(res, 404, { error: "no picture" });
      const f = file(row.ext);
      return sendFile(req, res, f, row.ext === ".png" ? "image/png" : "image/jpeg", fs2.statSync(f));
    }
    if (m === "PUT") {
      try {
        const data = await readBuffer2(req, 12 * 1024 * 1024);
        const png = data.subarray(0, 4).toString("hex") === "89504e47", jpg = data.subarray(0, 3).toString("hex") === "ffd8ff";
        if (!png && !jpg) return json(res, 400, { error: "not a PNG or JPEG image" });
        for (const e of [".jpg", ".png"]) await fsp.rm(file(e), { force: true });
        await fsp.writeFile(file(png ? ".png" : ".jpg"), data);
        const rev = Date.now();
        run("INSERT INTO artist_images(key,ext,rev) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET ext=excluded.ext,rev=excluded.rev", key, png ? ".png" : ".jpg", rev);
        return json(res, 200, { ok: true, rev });
      } catch (e) {
        return json(res, 400, { error: e.message });
      }
    }
    if (m === "DELETE") {
      for (const e of [".jpg", ".png"]) await fsp.rm(file(e), { force: true });
      run("DELETE FROM artist_images WHERE key=?", key);
      return json(res, 200, { ok: true });
    }
  }
  if (p === "/api/tracks" && m === "PATCH") {
    const b = await readJson(req);
    const ids = Array.isArray(b.ids) ? b.ids.map(String) : [];
    const { ids: _i, ...fields } = b;
    for (const id of ids) if (get("SELECT id FROM tracks WHERE id=?", id)) editTrack(id, fields);
    return json(res, 200, all(`SELECT * FROM tracks WHERE id IN (${ids.map(() => "?").join(",") || "''"})`, ...ids).map(trackJson));
  }
  if (p === "/api/rescan" && m === "POST") {
    const r = await Promise.race([rescan(), new Promise((ok) => setTimeout(() => ok(null), 6e4))]);
    return json(res, r ? 200 : 202, r ? { done: true, ...r } : { started: true });
  }
  if (p === "/api/upload" && m === "POST") return upload(req, res, user);
  if (p.startsWith("/api/upload/") && await chunked(req, res, url, user, m)) return;
  let mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/(stream|cover)$/);
  if (mm && m === "GET") {
    if (mm[2] === "cover") return sendCover(req, res, mm[1]);
    const r = get("SELECT path FROM tracks WHERE id=?", mm[1]);
    if (!r) return json(res, 404, { error: "not found" });
    const abs = path.join(MUSIC, r.path);
    try {
      return sendFile(req, res, abs, MIME[path.extname(abs).toLowerCase()] ?? "application/octet-stream", await fsp.stat(abs));
    } catch {
      return json(res, 404, { error: "file missing" });
    }
  }
  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/lyrics\/align$/);
  if (mm && m === "GET") {
    const id = mm[1];
    return json(res, 200, { state: alignFailed.has(id) ? "failed" : alignJobs.has(id) || asrBusy === id ? "working" : "idle", message: alignFailed.get(id) ?? null });
  }
  if (mm && m === "POST") {
    const id = mm[1];
    const t = get("SELECT duration FROM tracks WHERE id=?", id);
    if (!t) return json(res, 404, { error: "not found" });
    if (asrOff) return json(res, 503, { error: "automatic lyrics are not available on this server" });
    if (t.duration < 20 || t.duration > 1200) return json(res, 400, { error: "only songs between 20 seconds and 20 minutes can be synced" });
    const row = get("SELECT text,synced,source FROM lyrics WHERE trackId=?", id);
    if (!row || row.source === "auto") return json(res, 400, { error: "save the lyrics first" });
    if (row.synced) return json(res, 409, { error: "these lyrics already have times" });
    alignLater(id, row.text);
    return json(res, 202, { queued: true });
  }
  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/lyrics\/recognize$/);
  if (mm && m === "POST") {
    const t = get("SELECT audiobook,duration FROM tracks WHERE id=?", mm[1]);
    if (!t) return json(res, 404, { error: "not found" });
    if (t.audiobook) return json(res, 400, { error: "Audiobooks get no lyrics" });
    if (t.duration < 20 || t.duration > 900) return json(res, 400, { error: "only songs between 20 seconds and 15 minutes are recognised" });
    if (asrOff) return json(res, 503, { error: "automatic lyrics are not available on this server" });
    const cur = await findLyrics(mm[1]);
    if (cur && cur.source !== "auto") return json(res, 409, { error: "this song already has lyrics" });
    run("UPDATE tracks SET asrTried=NULL WHERE id=?", mm[1]);
    asrRedo.add(mm[1]);
    recogniseLater(mm[1]);
    return json(res, 202, { queued: true });
  }
  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/(cover|lyrics|lyrics\/lookup)$/);
  if (mm && ["PUT", "POST", "DELETE", "GET"].includes(m) && !(mm[2] === "cover" && m === "GET")) {
    const id = mm[1];
    if (!get("SELECT id FROM tracks WHERE id=?", id)) return json(res, 404, { error: "not found" });
    if (mm[2] === "cover" && m === "PUT") {
      try {
        const data = await readBuffer2(req, 12 * 1024 * 1024);
        const given = (url.searchParams.get("ids") ?? "").split(",").filter((x) => /^[0-9a-f]+$/.test(x));
        const ids = url.searchParams.get("album") === "1" && given.length ? [.../* @__PURE__ */ new Set([id, ...given])].filter((x) => get("SELECT id FROM tracks WHERE id=?", x)) : url.searchParams.get("album") === "1" ? all("SELECT id FROM tracks WHERE album=? AND artist=?", get("SELECT album FROM tracks WHERE id=?", id).album, get("SELECT artist FROM tracks WHERE id=?", id).artist).map((r) => r.id) : [id];
        for (const t of ids) await setCover(t, data);
        return json(res, 200, { ok: true, ids });
      } catch (e) {
        return json(res, 400, { error: e.message });
      }
    }
    if (mm[2] === "lyrics" && m === "GET") {
      const l = await findLyrics(id);
      return l ? json(res, 200, l) : json(res, 404, { error: "no lyrics" });
    }
    if (mm[2] === "lyrics" && m === "PUT") {
      const { text = "" } = await readJson(req);
      const t = String(text).trim().slice(0, 1e5);
      if (!t) {
        run("DELETE FROM lyrics WHERE trackId=?", id);
        return json(res, 200, { ok: true });
      }
      run("INSERT INTO lyrics(trackId,text,synced,source) VALUES(?,?,?,?) ON CONFLICT(trackId) DO UPDATE SET text=excluded.text,synced=excluded.synced,source=excluded.source", id, t, isSynced(t) ? 1 : 0, "user");
      return json(res, 200, { text: t, synced: isSynced(t), source: "user" });
    }
    if (mm[2] === "lyrics" && m === "DELETE") {
      run("DELETE FROM lyrics WHERE trackId=?", id);
      return json(res, 200, { ok: true });
    }
    if (mm[2] === "lyrics/lookup" && m === "POST") {
      try {
        const l = await lookupLyrics(id);
        if (!l) return json(res, 404, { error: "nothing found online" });
        run("INSERT INTO lyrics(trackId,text,synced,source) VALUES(?,?,?,?) ON CONFLICT(trackId) DO UPDATE SET text=excluded.text,synced=excluded.synced,source=excluded.source", id, l.text, l.synced ? 1 : 0, l.source);
        return json(res, 200, l);
      } catch {
        return json(res, 502, { error: "lookup failed" });
      }
    }
  }
  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)$/);
  if (mm && m === "PATCH") {
    if (!get("SELECT id FROM tracks WHERE id=?", mm[1])) return json(res, 404, { error: "not found" });
    editTrack(mm[1], await readJson(req));
    return json(res, 200, trackJson(get("SELECT * FROM tracks WHERE id=?", mm[1])));
  }
  if (mm && m === "DELETE") {
    const r = get("SELECT path FROM tracks WHERE id=?", mm[1]);
    if (!r) return json(res, 404, { error: "not found" });
    const abs = path.join(MUSIC, r.path), base = abs.slice(0, abs.length - path.extname(abs).length);
    await fsp.rm(abs, { force: true });
    for (const e of [".lrc", ".txt"]) await fsp.rm(base + e, { force: true });
    forgetTrack(mm[1]);
    artistMap = null;
    return json(res, 200, { ok: true });
  }
  if (p === "/api/playlists" && m === "GET")
    return json(res, 200, all("SELECT id,name,trackIds,transition FROM playlists WHERE user=?", user).map((r) => ({ id: r.id, name: r.name, trackIds: JSON.parse(r.trackIds), transition: r.transition ? JSON.parse(r.transition) : void 0 })));
  mm = p.match(/^\/api\/playlists\/([^/]+)$/);
  if (mm && m === "PUT") {
    const b = await readJson(req);
    const tr = b.transition && b.transition.style === "fade" ? JSON.stringify({ style: b.transition.style, secs: Math.max(1, Math.min(15, Number(b.transition.secs) || 6)) }) : null;
    run(
      "INSERT INTO playlists(user,id,name,trackIds,transition) VALUES(?,?,?,?,?) ON CONFLICT(user,id) DO UPDATE SET name=excluded.name,trackIds=excluded.trackIds,transition=excluded.transition",
      user,
      decodeURIComponent(mm[1]),
      String(b.name ?? "Playlist"),
      JSON.stringify(Array.isArray(b.trackIds) ? b.trackIds : []),
      tr
    );
    return json(res, 200, { ok: true });
  }
  if (mm && m === "DELETE") {
    run("DELETE FROM playlists WHERE user=? AND id=?", user, decodeURIComponent(mm[1]));
    return json(res, 200, { ok: true });
  }
  json(res, 404, { error: "not found" });
}
var WEB_MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json"
};
async function web(req, res, url) {
  let f = path.join(WEB, path.normalize(decodeURIComponent(url.pathname)));
  if (!f.startsWith(WEB)) return json(res, 403, {});
  let st = await fsp.stat(f).catch(() => null);
  if (!st || st.isDirectory()) {
    f = path.join(WEB, "index.html");
    st = await fsp.stat(f).catch(() => null);
  }
  if (!st) return json(res, 404, { error: "web app not bundled" });
  res.setHeader("Cache-Control", f.includes(path.sep + "assets" + path.sep) ? "public, max-age=31536000, immutable" : "no-cache");
  sendFile(req, res, f, WEB_MIME[path.extname(f)] ?? "application/octet-stream", st);
}
var SERVER_VERSION = process.env.APP_VERSION || "";
async function appFiles(req, res, url) {
  if (url.pathname !== "/app/latest.json" || !SERVER_VERSION) return json(res, 404, { error: "not found" });
  res.setHeader("Cache-Control", "no-store");
  return json(res, 200, { version: SERVER_VERSION });
}
var server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Expose-Headers", "Content-Range, Accept-Ranges, Content-Length");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", "frame-ancestors 'none'; object-src 'none'; base-uri 'self'");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }
  const url = new URL(req.url ?? "/", "http://x");
  try {
    if (url.pathname.startsWith("/api/")) await api(req, res, url);
    else if (url.pathname.startsWith("/app/")) await appFiles(req, res, url);
    else await web(req, res, url);
  } catch (e) {
    console.error(req.method, url.pathname, e);
    if (!res.headersSent) json(res, 500, { error: "server error" });
  }
});
server.requestTimeout = 0;
server.listen(PORT, () => console.log(`Juice listening on :${PORT}  music=${MUSIC} data=${DATA} users=${[...USERS.keys()].join(",") || "-"} signup=${OIDC_ON ? "sso" : INVITE ? "on" : "off"} maxUsers=${MAX_USERS} feedback->${issueTarget}`));
rescan().catch(console.error);
setInterval(() => rescan().catch(console.error), 15 * 6e4);
/*! Bundled license information:

ieee754/index.js:
  (*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> *)

content-type/dist/index.js:
  (*!
   * content-type
   * Copyright(c) 2015 Douglas Christopher Wilson
   * MIT Licensed
   *)
*/
