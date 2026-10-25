import { createRequire } from "node:module";
var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toESMCache_node;
var __toESMCache_esm;
var __toESM = (mod, isNodeMode, target) => {
  var canCache = mod != null && typeof mod === "object";
  if (canCache) {
    var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
    var cached = cache.get(mod);
    if (cached)
      return cached;
  }
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  if (mod && typeof mod === "object" || typeof mod === "function") {
    for (let key of __getOwnPropNames(mod))
      if (!__hasOwnProp.call(to, key))
        __defProp(to, key, {
          get: __accessProp.bind(mod, key),
          enumerable: true
        });
  }
  if (canCache)
    cache.set(mod, to);
  return to;
};
var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __require = /* @__PURE__ */ createRequire(import.meta.url);

// node_modules/.bun/@babel+runtime@7.29.2/node_modules/@babel/runtime/helpers/interopRequireDefault.js
var require_interopRequireDefault = __commonJS(function(exports, module) {
  function _interopRequireDefault(e) {
    return e && e.__esModule ? e : {
      default: e
    };
  }
  module.exports = _interopRequireDefault, module.exports.__esModule = true, module.exports["default"] = module.exports;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_global.js
var require__global = __commonJS(function(exports, module) {
  var global = module.exports = typeof window != "undefined" && window.Math == Math ? window : typeof self != "undefined" && self.Math == Math ? self : Function("return this")();
  if (typeof __g == "number")
    __g = global;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_core.js
var require__core = __commonJS(function(exports, module) {
  var core = module.exports = { version: "2.6.12" };
  if (typeof __e == "number")
    __e = core;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_is-object.js
var require__is_object = __commonJS(function(exports, module) {
  module.exports = function(it) {
    return typeof it === "object" ? it !== null : typeof it === "function";
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_an-object.js
var require__an_object = __commonJS(function(exports, module) {
  var isObject = require__is_object();
  module.exports = function(it) {
    if (!isObject(it))
      throw TypeError(it + " is not an object!");
    return it;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_fails.js
var require__fails = __commonJS(function(exports, module) {
  module.exports = function(exec) {
    try {
      return !!exec();
    } catch (e) {
      return true;
    }
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_descriptors.js
var require__descriptors = __commonJS(function(exports, module) {
  module.exports = !require__fails()(function() {
    return Object.defineProperty({}, "a", { get: function() {
      return 7;
    } }).a != 7;
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_dom-create.js
var require__dom_create = __commonJS(function(exports, module) {
  var isObject = require__is_object();
  var document = require__global().document;
  var is = isObject(document) && isObject(document.createElement);
  module.exports = function(it) {
    return is ? document.createElement(it) : {};
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_ie8-dom-define.js
var require__ie8_dom_define = __commonJS(function(exports, module) {
  module.exports = !require__descriptors() && !require__fails()(function() {
    return Object.defineProperty(require__dom_create()("div"), "a", { get: function() {
      return 7;
    } }).a != 7;
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_to-primitive.js
var require__to_primitive = __commonJS(function(exports, module) {
  var isObject = require__is_object();
  module.exports = function(it, S) {
    if (!isObject(it))
      return it;
    var fn, val;
    if (S && typeof (fn = it.toString) == "function" && !isObject(val = fn.call(it)))
      return val;
    if (typeof (fn = it.valueOf) == "function" && !isObject(val = fn.call(it)))
      return val;
    if (!S && typeof (fn = it.toString) == "function" && !isObject(val = fn.call(it)))
      return val;
    throw TypeError("Can't convert object to primitive value");
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-dp.js
var require__object_dp = __commonJS(function(exports) {
  var anObject = require__an_object();
  var IE8_DOM_DEFINE = require__ie8_dom_define();
  var toPrimitive = require__to_primitive();
  var dP = Object.defineProperty;
  exports.f = require__descriptors() ? Object.defineProperty : function defineProperty(O, P, Attributes) {
    anObject(O);
    P = toPrimitive(P, true);
    anObject(Attributes);
    if (IE8_DOM_DEFINE)
      try {
        return dP(O, P, Attributes);
      } catch (e) {}
    if ("get" in Attributes || "set" in Attributes)
      throw TypeError("Accessors not supported!");
    if ("value" in Attributes)
      O[P] = Attributes.value;
    return O;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_property-desc.js
var require__property_desc = __commonJS(function(exports, module) {
  module.exports = function(bitmap, value) {
    return {
      enumerable: !(bitmap & 1),
      configurable: !(bitmap & 2),
      writable: !(bitmap & 4),
      value
    };
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_hide.js
var require__hide = __commonJS(function(exports, module) {
  var dP = require__object_dp();
  var createDesc = require__property_desc();
  module.exports = require__descriptors() ? function(object, key, value) {
    return dP.f(object, key, createDesc(1, value));
  } : function(object, key, value) {
    object[key] = value;
    return object;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_has.js
var require__has = __commonJS(function(exports, module) {
  var hasOwnProperty = {}.hasOwnProperty;
  module.exports = function(it, key) {
    return hasOwnProperty.call(it, key);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_uid.js
var require__uid = __commonJS(function(exports, module) {
  var id = 0;
  var px = Math.random();
  module.exports = function(key) {
    return "Symbol(".concat(key === undefined ? "" : key, ")_", (++id + px).toString(36));
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_library.js
var require__library = __commonJS(function(exports, module) {
  module.exports = false;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_shared.js
var require__shared = __commonJS(function(exports, module) {
  var core = require__core();
  var global = require__global();
  var SHARED = "__core-js_shared__";
  var store = global[SHARED] || (global[SHARED] = {});
  (module.exports = function(key, value) {
    return store[key] || (store[key] = value !== undefined ? value : {});
  })("versions", []).push({
    version: core.version,
    mode: require__library() ? "pure" : "global",
    copyright: "© 2020 Denis Pushkarev (zloirock.ru)"
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_function-to-string.js
var require__function_to_string = __commonJS(function(exports, module) {
  module.exports = require__shared()("native-function-to-string", Function.toString);
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_redefine.js
var require__redefine = __commonJS(function(exports, module) {
  var global = require__global();
  var hide = require__hide();
  var has = require__has();
  var SRC = require__uid()("src");
  var $toString = require__function_to_string();
  var TO_STRING = "toString";
  var TPL = ("" + $toString).split(TO_STRING);
  require__core().inspectSource = function(it) {
    return $toString.call(it);
  };
  (module.exports = function(O, key, val, safe) {
    var isFunction = typeof val == "function";
    if (isFunction)
      has(val, "name") || hide(val, "name", key);
    if (O[key] === val)
      return;
    if (isFunction)
      has(val, SRC) || hide(val, SRC, O[key] ? "" + O[key] : TPL.join(String(key)));
    if (O === global) {
      O[key] = val;
    } else if (!safe) {
      delete O[key];
      hide(O, key, val);
    } else if (O[key]) {
      O[key] = val;
    } else {
      hide(O, key, val);
    }
  })(Function.prototype, TO_STRING, function toString() {
    return typeof this == "function" && this[SRC] || $toString.call(this);
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_a-function.js
var require__a_function = __commonJS(function(exports, module) {
  module.exports = function(it) {
    if (typeof it != "function")
      throw TypeError(it + " is not a function!");
    return it;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_ctx.js
var require__ctx = __commonJS(function(exports, module) {
  var aFunction = require__a_function();
  module.exports = function(fn, that, length) {
    aFunction(fn);
    if (that === undefined)
      return fn;
    switch (length) {
      case 1:
        return function(a) {
          return fn.call(that, a);
        };
      case 2:
        return function(a, b) {
          return fn.call(that, a, b);
        };
      case 3:
        return function(a, b, c) {
          return fn.call(that, a, b, c);
        };
    }
    return function() {
      return fn.apply(that, arguments);
    };
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_export.js
var require__export = __commonJS(function(exports, module) {
  var global = require__global();
  var core = require__core();
  var hide = require__hide();
  var redefine = require__redefine();
  var ctx = require__ctx();
  var PROTOTYPE = "prototype";
  var $export = function(type, name, source) {
    var IS_FORCED = type & $export.F;
    var IS_GLOBAL = type & $export.G;
    var IS_STATIC = type & $export.S;
    var IS_PROTO = type & $export.P;
    var IS_BIND = type & $export.B;
    var target = IS_GLOBAL ? global : IS_STATIC ? global[name] || (global[name] = {}) : (global[name] || {})[PROTOTYPE];
    var exports2 = IS_GLOBAL ? core : core[name] || (core[name] = {});
    var expProto = exports2[PROTOTYPE] || (exports2[PROTOTYPE] = {});
    var key, own, out, exp;
    if (IS_GLOBAL)
      source = name;
    for (key in source) {
      own = !IS_FORCED && target && target[key] !== undefined;
      out = (own ? target : source)[key];
      exp = IS_BIND && own ? ctx(out, global) : IS_PROTO && typeof out == "function" ? ctx(Function.call, out) : out;
      if (target)
        redefine(target, key, out, type & $export.U);
      if (exports2[key] != out)
        hide(exports2, key, exp);
      if (IS_PROTO && expProto[key] != out)
        expProto[key] = out;
    }
  };
  global.core = core;
  $export.F = 1;
  $export.G = 2;
  $export.S = 4;
  $export.P = 8;
  $export.B = 16;
  $export.W = 32;
  $export.U = 64;
  $export.R = 128;
  module.exports = $export;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.object.define-property.js
var require_es6_object_define_property = __commonJS(function() {
  var $export = require__export();
  $export($export.S + $export.F * !require__descriptors(), "Object", { defineProperty: require__object_dp().f });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_defined.js
var require__defined = __commonJS(function(exports, module) {
  module.exports = function(it) {
    if (it == undefined)
      throw TypeError("Can't call method on  " + it);
    return it;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_to-object.js
var require__to_object = __commonJS(function(exports, module) {
  var defined = require__defined();
  module.exports = function(it) {
    return Object(defined(it));
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_to-integer.js
var require__to_integer = __commonJS(function(exports, module) {
  var ceil = Math.ceil;
  var floor = Math.floor;
  module.exports = function(it) {
    return isNaN(it = +it) ? 0 : (it > 0 ? floor : ceil)(it);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_to-length.js
var require__to_length = __commonJS(function(exports, module) {
  var toInteger = require__to_integer();
  var min = Math.min;
  module.exports = function(it) {
    return it > 0 ? min(toInteger(it), 9007199254740991) : 0;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_string-at.js
var require__string_at = __commonJS(function(exports, module) {
  var toInteger = require__to_integer();
  var defined = require__defined();
  module.exports = function(TO_STRING) {
    return function(that, pos) {
      var s = String(defined(that));
      var i = toInteger(pos);
      var l = s.length;
      var a, b;
      if (i < 0 || i >= l)
        return TO_STRING ? "" : undefined;
      a = s.charCodeAt(i);
      return a < 55296 || a > 56319 || i + 1 === l || (b = s.charCodeAt(i + 1)) < 56320 || b > 57343 ? TO_STRING ? s.charAt(i) : a : TO_STRING ? s.slice(i, i + 2) : (a - 55296 << 10) + (b - 56320) + 65536;
    };
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_advance-string-index.js
var require__advance_string_index = __commonJS(function(exports, module) {
  var at = require__string_at()(true);
  module.exports = function(S, index, unicode) {
    return index + (unicode ? at(S, index).length : 1);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_cof.js
var require__cof = __commonJS(function(exports, module) {
  var toString = {}.toString;
  module.exports = function(it) {
    return toString.call(it).slice(8, -1);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_wks.js
var require__wks = __commonJS(function(exports, module) {
  var store = require__shared()("wks");
  var uid = require__uid();
  var Symbol2 = require__global().Symbol;
  var USE_SYMBOL = typeof Symbol2 == "function";
  var $exports = module.exports = function(name) {
    return store[name] || (store[name] = USE_SYMBOL && Symbol2[name] || (USE_SYMBOL ? Symbol2 : uid)("Symbol." + name));
  };
  $exports.store = store;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_classof.js
var require__classof = __commonJS(function(exports, module) {
  var cof = require__cof();
  var TAG = require__wks()("toStringTag");
  var ARG = cof(function() {
    return arguments;
  }()) == "Arguments";
  var tryGet = function(it, key) {
    try {
      return it[key];
    } catch (e) {}
  };
  module.exports = function(it) {
    var O, T, B;
    return it === undefined ? "Undefined" : it === null ? "Null" : typeof (T = tryGet(O = Object(it), TAG)) == "string" ? T : ARG ? cof(O) : (B = cof(O)) == "Object" && typeof O.callee == "function" ? "Arguments" : B;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_regexp-exec-abstract.js
var require__regexp_exec_abstract = __commonJS(function(exports, module) {
  var classof = require__classof();
  var builtinExec = RegExp.prototype.exec;
  module.exports = function(R, S) {
    var exec = R.exec;
    if (typeof exec === "function") {
      var result = exec.call(R, S);
      if (typeof result !== "object") {
        throw new TypeError("RegExp exec method returned something other than an Object or null");
      }
      return result;
    }
    if (classof(R) !== "RegExp") {
      throw new TypeError("RegExp#exec called on incompatible receiver");
    }
    return builtinExec.call(R, S);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_flags.js
var require__flags = __commonJS(function(exports, module) {
  var anObject = require__an_object();
  module.exports = function() {
    var that = anObject(this);
    var result = "";
    if (that.global)
      result += "g";
    if (that.ignoreCase)
      result += "i";
    if (that.multiline)
      result += "m";
    if (that.unicode)
      result += "u";
    if (that.sticky)
      result += "y";
    return result;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_regexp-exec.js
var require__regexp_exec = __commonJS(function(exports, module) {
  var regexpFlags = require__flags();
  var nativeExec = RegExp.prototype.exec;
  var nativeReplace = String.prototype.replace;
  var patchedExec = nativeExec;
  var LAST_INDEX = "lastIndex";
  var UPDATES_LAST_INDEX_WRONG = function() {
    var re1 = /a/, re2 = /b*/g;
    nativeExec.call(re1, "a");
    nativeExec.call(re2, "a");
    return re1[LAST_INDEX] !== 0 || re2[LAST_INDEX] !== 0;
  }();
  var NPCG_INCLUDED = /()??/.exec("")[1] !== undefined;
  var PATCH = UPDATES_LAST_INDEX_WRONG || NPCG_INCLUDED;
  if (PATCH) {
    patchedExec = function exec(str) {
      var re = this;
      var lastIndex, reCopy, match, i;
      if (NPCG_INCLUDED) {
        reCopy = new RegExp("^" + re.source + "$(?!\\s)", regexpFlags.call(re));
      }
      if (UPDATES_LAST_INDEX_WRONG)
        lastIndex = re[LAST_INDEX];
      match = nativeExec.call(re, str);
      if (UPDATES_LAST_INDEX_WRONG && match) {
        re[LAST_INDEX] = re.global ? match.index + match[0].length : lastIndex;
      }
      if (NPCG_INCLUDED && match && match.length > 1) {
        nativeReplace.call(match[0], reCopy, function() {
          for (i = 1;i < arguments.length - 2; i++) {
            if (arguments[i] === undefined)
              match[i] = undefined;
          }
        });
      }
      return match;
    };
  }
  module.exports = patchedExec;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.regexp.exec.js
var require_es6_regexp_exec = __commonJS(function() {
  var regexpExec = require__regexp_exec();
  require__export()({
    target: "RegExp",
    proto: true,
    forced: regexpExec !== /./.exec
  }, {
    exec: regexpExec
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_fix-re-wks.js
var require__fix_re_wks = __commonJS(function(exports, module) {
  require_es6_regexp_exec();
  var redefine = require__redefine();
  var hide = require__hide();
  var fails = require__fails();
  var defined = require__defined();
  var wks = require__wks();
  var regexpExec = require__regexp_exec();
  var SPECIES = wks("species");
  var REPLACE_SUPPORTS_NAMED_GROUPS = !fails(function() {
    var re = /./;
    re.exec = function() {
      var result = [];
      result.groups = { a: "7" };
      return result;
    };
    return "".replace(re, "$<a>") !== "7";
  });
  var SPLIT_WORKS_WITH_OVERWRITTEN_EXEC = function() {
    var re = /(?:)/;
    var originalExec = re.exec;
    re.exec = function() {
      return originalExec.apply(this, arguments);
    };
    var result = "ab".split(re);
    return result.length === 2 && result[0] === "a" && result[1] === "b";
  }();
  module.exports = function(KEY, length, exec) {
    var SYMBOL = wks(KEY);
    var DELEGATES_TO_SYMBOL = !fails(function() {
      var O = {};
      O[SYMBOL] = function() {
        return 7;
      };
      return ""[KEY](O) != 7;
    });
    var DELEGATES_TO_EXEC = DELEGATES_TO_SYMBOL ? !fails(function() {
      var execCalled = false;
      var re = /a/;
      re.exec = function() {
        execCalled = true;
        return null;
      };
      if (KEY === "split") {
        re.constructor = {};
        re.constructor[SPECIES] = function() {
          return re;
        };
      }
      re[SYMBOL]("");
      return !execCalled;
    }) : undefined;
    if (!DELEGATES_TO_SYMBOL || !DELEGATES_TO_EXEC || KEY === "replace" && !REPLACE_SUPPORTS_NAMED_GROUPS || KEY === "split" && !SPLIT_WORKS_WITH_OVERWRITTEN_EXEC) {
      var nativeRegExpMethod = /./[SYMBOL];
      var fns = exec(defined, SYMBOL, ""[KEY], function maybeCallNative(nativeMethod, regexp, str, arg2, forceStringMethod) {
        if (regexp.exec === regexpExec) {
          if (DELEGATES_TO_SYMBOL && !forceStringMethod) {
            return { done: true, value: nativeRegExpMethod.call(regexp, str, arg2) };
          }
          return { done: true, value: nativeMethod.call(str, regexp, arg2) };
        }
        return { done: false };
      });
      var strfn = fns[0];
      var rxfn = fns[1];
      redefine(String.prototype, KEY, strfn);
      hide(RegExp.prototype, SYMBOL, length == 2 ? function(string, arg) {
        return rxfn.call(string, this, arg);
      } : function(string) {
        return rxfn.call(string, this);
      });
    }
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.regexp.replace.js
var require_es6_regexp_replace = __commonJS(function() {
  var anObject = require__an_object();
  var toObject = require__to_object();
  var toLength = require__to_length();
  var toInteger = require__to_integer();
  var advanceStringIndex = require__advance_string_index();
  var regExpExec = require__regexp_exec_abstract();
  var max = Math.max;
  var min = Math.min;
  var floor = Math.floor;
  var SUBSTITUTION_SYMBOLS = /\$([$&`']|\d\d?|<[^>]*>)/g;
  var SUBSTITUTION_SYMBOLS_NO_NAMED = /\$([$&`']|\d\d?)/g;
  var maybeToString = function(it) {
    return it === undefined ? it : String(it);
  };
  require__fix_re_wks()("replace", 2, function(defined, REPLACE, $replace, maybeCallNative) {
    return [
      function replace(searchValue, replaceValue) {
        var O = defined(this);
        var fn = searchValue == undefined ? undefined : searchValue[REPLACE];
        return fn !== undefined ? fn.call(searchValue, O, replaceValue) : $replace.call(String(O), searchValue, replaceValue);
      },
      function(regexp, replaceValue) {
        var res = maybeCallNative($replace, regexp, this, replaceValue);
        if (res.done)
          return res.value;
        var rx = anObject(regexp);
        var S = String(this);
        var functionalReplace = typeof replaceValue === "function";
        if (!functionalReplace)
          replaceValue = String(replaceValue);
        var global = rx.global;
        if (global) {
          var fullUnicode = rx.unicode;
          rx.lastIndex = 0;
        }
        var results = [];
        while (true) {
          var result = regExpExec(rx, S);
          if (result === null)
            break;
          results.push(result);
          if (!global)
            break;
          var matchStr = String(result[0]);
          if (matchStr === "")
            rx.lastIndex = advanceStringIndex(S, toLength(rx.lastIndex), fullUnicode);
        }
        var accumulatedResult = "";
        var nextSourcePosition = 0;
        for (var i = 0;i < results.length; i++) {
          result = results[i];
          var matched = String(result[0]);
          var position = max(min(toInteger(result.index), S.length), 0);
          var captures = [];
          for (var j = 1;j < result.length; j++)
            captures.push(maybeToString(result[j]));
          var namedCaptures = result.groups;
          if (functionalReplace) {
            var replacerArgs = [matched].concat(captures, position, S);
            if (namedCaptures !== undefined)
              replacerArgs.push(namedCaptures);
            var replacement = String(replaceValue.apply(undefined, replacerArgs));
          } else {
            replacement = getSubstitution(matched, S, position, captures, namedCaptures, replaceValue);
          }
          if (position >= nextSourcePosition) {
            accumulatedResult += S.slice(nextSourcePosition, position) + replacement;
            nextSourcePosition = position + matched.length;
          }
        }
        return accumulatedResult + S.slice(nextSourcePosition);
      }
    ];
    function getSubstitution(matched, str, position, captures, namedCaptures, replacement) {
      var tailPos = position + matched.length;
      var m = captures.length;
      var symbols = SUBSTITUTION_SYMBOLS_NO_NAMED;
      if (namedCaptures !== undefined) {
        namedCaptures = toObject(namedCaptures);
        symbols = SUBSTITUTION_SYMBOLS;
      }
      return $replace.call(replacement, symbols, function(match, ch) {
        var capture;
        switch (ch.charAt(0)) {
          case "$":
            return "$";
          case "&":
            return matched;
          case "`":
            return str.slice(0, position);
          case "'":
            return str.slice(tailPos);
          case "<":
            capture = namedCaptures[ch.slice(1, -1)];
            break;
          default:
            var n = +ch;
            if (n === 0)
              return match;
            if (n > m) {
              var f = floor(n / 10);
              if (f === 0)
                return match;
              if (f <= m)
                return captures[f - 1] === undefined ? ch.charAt(1) : captures[f - 1] + ch.charAt(1);
              return match;
            }
            capture = captures[n - 1];
        }
        return capture === undefined ? "" : capture;
      });
    }
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_iobject.js
var require__iobject = __commonJS(function(exports, module) {
  var cof = require__cof();
  module.exports = Object("z").propertyIsEnumerable(0) ? Object : function(it) {
    return cof(it) == "String" ? it.split("") : Object(it);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_to-iobject.js
var require__to_iobject = __commonJS(function(exports, module) {
  var IObject = require__iobject();
  var defined = require__defined();
  module.exports = function(it) {
    return IObject(defined(it));
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_to-absolute-index.js
var require__to_absolute_index = __commonJS(function(exports, module) {
  var toInteger = require__to_integer();
  var max = Math.max;
  var min = Math.min;
  module.exports = function(index, length) {
    index = toInteger(index);
    return index < 0 ? max(index + length, 0) : min(index, length);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_array-includes.js
var require__array_includes = __commonJS(function(exports, module) {
  var toIObject = require__to_iobject();
  var toLength = require__to_length();
  var toAbsoluteIndex = require__to_absolute_index();
  module.exports = function(IS_INCLUDES) {
    return function($this, el, fromIndex) {
      var O = toIObject($this);
      var length = toLength(O.length);
      var index = toAbsoluteIndex(fromIndex, length);
      var value;
      if (IS_INCLUDES && el != el)
        while (length > index) {
          value = O[index++];
          if (value != value)
            return true;
        }
      else
        for (;length > index; index++)
          if (IS_INCLUDES || index in O) {
            if (O[index] === el)
              return IS_INCLUDES || index || 0;
          }
      return !IS_INCLUDES && -1;
    };
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_strict-method.js
var require__strict_method = __commonJS(function(exports, module) {
  var fails = require__fails();
  module.exports = function(method, arg) {
    return !!method && fails(function() {
      arg ? method.call(null, function() {}, 1) : method.call(null);
    });
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.index-of.js
var require_es6_array_index_of = __commonJS(function() {
  var $export = require__export();
  var $indexOf = require__array_includes()(false);
  var $native = [].indexOf;
  var NEGATIVE_ZERO = !!$native && 1 / [1].indexOf(1, -0) < 0;
  $export($export.P + $export.F * (NEGATIVE_ZERO || !require__strict_method()($native)), "Array", {
    indexOf: function indexOf(searchElement) {
      return NEGATIVE_ZERO ? $native.apply(this, arguments) || 0 : $indexOf(this, searchElement, arguments[1]);
    }
  });
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/cashtag.js
var require_cashtag = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var cashtag = /[a-z]{1,6}(?:[._][a-z]{1,2})?/i;
  var _default = cashtag;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/punct.js
var require_punct = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var punct = /\!'#%&'\(\)*\+,\\\-\.\/:;<=>\?@\[\]\^_{|}~\$/;
  var _default = punct;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-pie.js
var require__object_pie = __commonJS(function(exports) {
  exports.f = {}.propertyIsEnumerable;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-gopd.js
var require__object_gopd = __commonJS(function(exports) {
  var pIE = require__object_pie();
  var createDesc = require__property_desc();
  var toIObject = require__to_iobject();
  var toPrimitive = require__to_primitive();
  var has = require__has();
  var IE8_DOM_DEFINE = require__ie8_dom_define();
  var gOPD = Object.getOwnPropertyDescriptor;
  exports.f = require__descriptors() ? gOPD : function getOwnPropertyDescriptor(O, P) {
    O = toIObject(O);
    P = toPrimitive(P, true);
    if (IE8_DOM_DEFINE)
      try {
        return gOPD(O, P);
      } catch (e) {}
    if (has(O, P))
      return createDesc(!pIE.f.call(O, P), O[P]);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_set-proto.js
var require__set_proto = __commonJS(function(exports, module) {
  var isObject = require__is_object();
  var anObject = require__an_object();
  var check = function(O, proto) {
    anObject(O);
    if (!isObject(proto) && proto !== null)
      throw TypeError(proto + ": can't set as prototype!");
  };
  module.exports = {
    set: Object.setPrototypeOf || ("__proto__" in {} ? function(test, buggy, set) {
      try {
        set = require__ctx()(Function.call, require__object_gopd().f(Object.prototype, "__proto__").set, 2);
        set(test, []);
        buggy = !(test instanceof Array);
      } catch (e) {
        buggy = true;
      }
      return function setPrototypeOf(O, proto) {
        check(O, proto);
        if (buggy)
          O.__proto__ = proto;
        else
          set(O, proto);
        return O;
      };
    }({}, false) : undefined),
    check
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_inherit-if-required.js
var require__inherit_if_required = __commonJS(function(exports, module) {
  var isObject = require__is_object();
  var setPrototypeOf = require__set_proto().set;
  module.exports = function(that, target, C) {
    var S = target.constructor;
    var P;
    if (S !== C && typeof S == "function" && (P = S.prototype) !== C.prototype && isObject(P) && setPrototypeOf) {
      setPrototypeOf(that, P);
    }
    return that;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_shared-key.js
var require__shared_key = __commonJS(function(exports, module) {
  var shared = require__shared()("keys");
  var uid = require__uid();
  module.exports = function(key) {
    return shared[key] || (shared[key] = uid(key));
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-keys-internal.js
var require__object_keys_internal = __commonJS(function(exports, module) {
  var has = require__has();
  var toIObject = require__to_iobject();
  var arrayIndexOf = require__array_includes()(false);
  var IE_PROTO = require__shared_key()("IE_PROTO");
  module.exports = function(object, names) {
    var O = toIObject(object);
    var i = 0;
    var result = [];
    var key;
    for (key in O)
      if (key != IE_PROTO)
        has(O, key) && result.push(key);
    while (names.length > i)
      if (has(O, key = names[i++])) {
        ~arrayIndexOf(result, key) || result.push(key);
      }
    return result;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_enum-bug-keys.js
var require__enum_bug_keys = __commonJS(function(exports, module) {
  module.exports = "constructor,hasOwnProperty,isPrototypeOf,propertyIsEnumerable,toLocaleString,toString,valueOf".split(",");
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-gopn.js
var require__object_gopn = __commonJS(function(exports) {
  var $keys = require__object_keys_internal();
  var hiddenKeys = require__enum_bug_keys().concat("length", "prototype");
  exports.f = Object.getOwnPropertyNames || function getOwnPropertyNames(O) {
    return $keys(O, hiddenKeys);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_is-regexp.js
var require__is_regexp = __commonJS(function(exports, module) {
  var isObject = require__is_object();
  var cof = require__cof();
  var MATCH = require__wks()("match");
  module.exports = function(it) {
    var isRegExp;
    return isObject(it) && ((isRegExp = it[MATCH]) !== undefined ? !!isRegExp : cof(it) == "RegExp");
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_set-species.js
var require__set_species = __commonJS(function(exports, module) {
  var global = require__global();
  var dP = require__object_dp();
  var DESCRIPTORS = require__descriptors();
  var SPECIES = require__wks()("species");
  module.exports = function(KEY) {
    var C = global[KEY];
    if (DESCRIPTORS && C && !C[SPECIES])
      dP.f(C, SPECIES, {
        configurable: true,
        get: function() {
          return this;
        }
      });
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.regexp.constructor.js
var require_es6_regexp_constructor = __commonJS(function() {
  var global = require__global();
  var inheritIfRequired = require__inherit_if_required();
  var dP = require__object_dp().f;
  var gOPN = require__object_gopn().f;
  var isRegExp = require__is_regexp();
  var $flags = require__flags();
  var $RegExp = global.RegExp;
  var Base = $RegExp;
  var proto = $RegExp.prototype;
  var re1 = /a/g;
  var re2 = /a/g;
  var CORRECT_NEW = new $RegExp(re1) !== re1;
  if (require__descriptors() && (!CORRECT_NEW || require__fails()(function() {
    re2[require__wks()("match")] = false;
    return $RegExp(re1) != re1 || $RegExp(re2) == re2 || $RegExp(re1, "i") != "/a/i";
  }))) {
    $RegExp = function RegExp2(p, f) {
      var tiRE = this instanceof $RegExp;
      var piRE = isRegExp(p);
      var fiU = f === undefined;
      return !tiRE && piRE && p.constructor === $RegExp && fiU ? p : inheritIfRequired(CORRECT_NEW ? new Base(piRE && !fiU ? p.source : p, f) : Base((piRE = p instanceof $RegExp) ? p.source : p, piRE && fiU ? $flags.call(p) : f), tiRE ? this : proto, $RegExp);
    };
    proxy = function(key) {
      key in $RegExp || dP($RegExp, key, {
        configurable: true,
        get: function() {
          return Base[key];
        },
        set: function(it) {
          Base[key] = it;
        }
      });
    };
    for (keys = gOPN(Base), i = 0;keys.length > i; )
      proxy(keys[i++]);
    proto.constructor = $RegExp;
    $RegExp.prototype = proto;
    require__redefine()(global, "RegExp", $RegExp);
  }
  var proxy;
  var keys;
  var i;
  require__set_species()("RegExp");
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/lib/regexSupplant.js
var require_regexSupplant = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_replace();
  require_es6_regexp_constructor();
  require_es6_array_index_of();
  function _default(regex, map, flags) {
    flags = flags || "";
    if (typeof regex !== "string") {
      if (regex.global && flags.indexOf("g") < 0) {
        flags += "g";
      }
      if (regex.ignoreCase && flags.indexOf("i") < 0) {
        flags += "i";
      }
      if (regex.multiline && flags.indexOf("m") < 0) {
        flags += "m";
      }
      regex = regex.source;
    }
    return new RegExp(regex.replace(/#\{(\w+)\}/g, function(match, name) {
      var newRegex = map[name] || "";
      if (typeof newRegex !== "string") {
        newRegex = newRegex.source;
      }
      return newRegex;
    }), flags);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/spacesGroup.js
var require_spacesGroup = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var spacesGroup = /\x09-\x0D\x20\x85\xA0\u1680\u180E\u2000-\u200A\u2028\u2029\u202F\u205F\u3000/;
  var _default = spacesGroup;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/spaces.js
var require_spaces = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _spacesGroup = _interopRequireDefault(require_spacesGroup());
  var _default = (0, _regexSupplant["default"])(/[#{spacesGroup}]/, {
    spacesGroup: _spacesGroup["default"]
  });
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validCashtag.js
var require_validCashtag = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _cashtag = _interopRequireDefault(require_cashtag());
  var _punct = _interopRequireDefault(require_punct());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _spaces = _interopRequireDefault(require_spaces());
  var validCashtag = (0, _regexSupplant["default"])("(^|#{spaces})(\\$)(#{cashtag})(?=$|\\s|[#{punct}])", {
    cashtag: _cashtag["default"],
    spaces: _spaces["default"],
    punct: _punct["default"]
  }, "gi");
  var _default = validCashtag;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractCashtagsWithIndices.js
var require_extractCashtagsWithIndices = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_replace();
  require_es6_array_index_of();
  var _validCashtag = _interopRequireDefault(require_validCashtag());
  function _default(text) {
    if (!text || text.indexOf("$") === -1) {
      return [];
    }
    var tags = [];
    text.replace(_validCashtag["default"], function(match, before, dollar, cashtag, offset, chunk) {
      var startPosition = offset + before.length;
      var endPosition = startPosition + cashtag.length + 1;
      tags.push({
        cashtag,
        indices: [startPosition, endPosition]
      });
    });
    return tags;
  }
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.regexp.match.js
var require_es6_regexp_match = __commonJS(function() {
  var anObject = require__an_object();
  var toLength = require__to_length();
  var advanceStringIndex = require__advance_string_index();
  var regExpExec = require__regexp_exec_abstract();
  require__fix_re_wks()("match", 1, function(defined, MATCH, $match, maybeCallNative) {
    return [
      function match(regexp) {
        var O = defined(this);
        var fn = regexp == undefined ? undefined : regexp[MATCH];
        return fn !== undefined ? fn.call(regexp, O) : new RegExp(regexp)[MATCH](String(O));
      },
      function(regexp) {
        var res = maybeCallNative($match, regexp, this);
        if (res.done)
          return res.value;
        var rx = anObject(regexp);
        var S = String(this);
        if (!rx.global)
          return regExpExec(rx, S);
        var fullUnicode = rx.unicode;
        rx.lastIndex = 0;
        var A = [];
        var n = 0;
        var result;
        while ((result = regExpExec(rx, S)) !== null) {
          var matchStr = String(result[0]);
          A[n] = matchStr;
          if (matchStr === "")
            rx.lastIndex = advanceStringIndex(S, toLength(rx.lastIndex), fullUnicode);
          n++;
        }
        return n === 0 ? null : A;
      }
    ];
  });
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/hashSigns.js
var require_hashSigns = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var hashSigns = /[#＃]/;
  var _default = hashSigns;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/endHashtagMatch.js
var require_endHashtagMatch = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _hashSigns = _interopRequireDefault(require_hashSigns());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var endHashtagMatch = (0, _regexSupplant["default"])(/^(?:#{hashSigns}|:\/\/)/, {
    hashSigns: _hashSigns["default"]
  });
  var _default = endHashtagMatch;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validCCTLD.js
var require_validCCTLD = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_regexp_constructor();
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var validCCTLD = (0, _regexSupplant["default"])(RegExp("(?:(?:" + "한국|香港|澳門|新加坡|台灣|台湾|中國|中国|გე|ລາວ|ไทย|ලංකා|ഭാരതം|ಭಾರತ|భారత్|சிங்கப்பூர்|இலங்கை|இந்தியா|ଭାରତ|" + "ભારત|ਭਾਰਤ|ভাৰত|ভারত|বাংলা|भारोत|भारतम्|भारत|ڀارت|پاکستان|موريتانيا|مليسيا|مصر|قطر|فلسطين|عمان|" + "عراق|سورية|سودان|تونس|بھارت|بارت|ایران|امارات|المغرب|السعودية|الجزائر|البحرين|الاردن|հայ|қаз|" + "укр|срб|рф|мон|мкд|ею|бел|бг|ευ|ελ|zw|zm|za|yt|ye|ws|wf|vu|vn|vi|vg|ve|vc|va|uz|uy|us|um|uk|" + "ug|ua|tz|tw|tv|tt|tr|tp|to|tn|tm|tl|tk|tj|th|tg|tf|td|tc|sz|sy|sx|sv|su|st|ss|sr|so|sn|sm|sl|" + "sk|sj|si|sh|sg|se|sd|sc|sb|sa|rw|ru|rs|ro|re|qa|py|pw|pt|ps|pr|pn|pm|pl|pk|ph|pg|pf|pe|pa|om|" + "nz|nu|nr|np|no|nl|ni|ng|nf|ne|nc|na|mz|my|mx|mw|mv|mu|mt|ms|mr|mq|mp|mo|mn|mm|ml|mk|mh|mg|mf|" + "me|md|mc|ma|ly|lv|lu|lt|ls|lr|lk|li|lc|lb|la|kz|ky|kw|kr|kp|kn|km|ki|kh|kg|ke|jp|jo|jm|je|it|" + "is|ir|iq|io|in|im|il|ie|id|hu|ht|hr|hn|hm|hk|gy|gw|gu|gt|gs|gr|gq|gp|gn|gm|gl|gi|gh|gg|gf|ge|" + "gd|gb|ga|fr|fo|fm|fk|fj|fi|eu|et|es|er|eh|eg|ee|ec|dz|do|dm|dk|dj|de|cz|cy|cx|cw|cv|cu|cr|co|" + "cn|cm|cl|ck|ci|ch|cg|cf|cd|cc|ca|bz|by|bw|bv|bt|bs|br|bq|bo|bn|bm|bl|bj|bi|bh|bg|bf|be|bd|bb|" + "ba|az|ax|aw|au|at|as|ar|aq|ao|an|am|al|ai|ag|af|ae|ad|ac" + ")(?=[^0-9a-zA-Z@+-]|$))"));
  var _default = validCCTLD;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/directionalMarkersGroup.js
var require_directionalMarkersGroup = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var directionalMarkersGroup = /\u202A-\u202E\u061C\u200E\u200F\u2066\u2067\u2068\u2069/;
  var _default = directionalMarkersGroup;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/invalidCharsGroup.js
var require_invalidCharsGroup = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var invalidCharsGroup = /\uFFFE\uFEFF\uFFFF/;
  var _default = invalidCharsGroup;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/lib/stringSupplant.js
var require_stringSupplant = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_replace();
  function _default(str, map) {
    return str.replace(/#\{(\w+)\}/g, function(match, name) {
      return map[name] || "";
    });
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/invalidDomainChars.js
var require_invalidDomainChars = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _directionalMarkersGroup = _interopRequireDefault(require_directionalMarkersGroup());
  var _invalidCharsGroup = _interopRequireDefault(require_invalidCharsGroup());
  var _punct = _interopRequireDefault(require_punct());
  var _spacesGroup = _interopRequireDefault(require_spacesGroup());
  var _stringSupplant = _interopRequireDefault(require_stringSupplant());
  var invalidDomainChars = (0, _stringSupplant["default"])("#{punct}#{spacesGroup}#{invalidCharsGroup}#{directionalMarkersGroup}", {
    punct: _punct["default"],
    spacesGroup: _spacesGroup["default"],
    invalidCharsGroup: _invalidCharsGroup["default"],
    directionalMarkersGroup: _directionalMarkersGroup["default"]
  });
  var _default = invalidDomainChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validDomainChars.js
var require_validDomainChars = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _invalidDomainChars = _interopRequireDefault(require_invalidDomainChars());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var validDomainChars = (0, _regexSupplant["default"])(/[^#{invalidDomainChars}]/, {
    invalidDomainChars: _invalidDomainChars["default"]
  });
  var _default = validDomainChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validDomainName.js
var require_validDomainName = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validDomainChars = _interopRequireDefault(require_validDomainChars());
  var validDomainName = (0, _regexSupplant["default"])(/(?:(?:#{validDomainChars}(?:-|#{validDomainChars})*)?#{validDomainChars}\.)/, {
    validDomainChars: _validDomainChars["default"]
  });
  var _default = validDomainName;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validGTLD.js
var require_validGTLD = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_regexp_constructor();
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var validGTLD = (0, _regexSupplant["default"])(RegExp("(?:(?:" + "삼성|닷컴|닷넷|香格里拉|餐厅|食品|飞利浦|電訊盈科|集团|通販|购物|谷歌|诺基亚|联通|网络|网站|网店|网址|组织机构|移动|珠宝|点看|游戏|淡马锡|机构|書籍|时尚|新闻|" + "政府|政务|招聘|手表|手机|我爱你|慈善|微博|广东|工行|家電|娱乐|天主教|大拿|大众汽车|在线|嘉里大酒店|嘉里|商标|商店|商城|公益|公司|八卦|健康|信息|佛山|企业|" + "中文网|中信|世界|ポイント|ファッション|セール|ストア|コム|グーグル|クラウド|みんな|คอม|संगठन|नेट|कॉम|همراه|موقع|موبايلي|كوم|" + "كاثوليك|عرب|شبكة|بيتك|بازار|العليان|ارامكو|اتصالات|ابوظبي|קום|сайт|рус|орг|онлайн|москва|ком|" + "католик|дети|zuerich|zone|zippo|zip|zero|zara|zappos|yun|youtube|you|yokohama|yoga|yodobashi|" + "yandex|yamaxun|yahoo|yachts|xyz|xxx|xperia|xin|xihuan|xfinity|xerox|xbox|wtf|wtc|wow|world|" + "works|work|woodside|wolterskluwer|wme|winners|wine|windows|win|williamhill|wiki|wien|whoswho|" + "weir|weibo|wedding|wed|website|weber|webcam|weatherchannel|weather|watches|watch|warman|" + "wanggou|wang|walter|walmart|wales|vuelos|voyage|voto|voting|vote|volvo|volkswagen|vodka|" + "vlaanderen|vivo|viva|vistaprint|vista|vision|visa|virgin|vip|vin|villas|viking|vig|video|" + "viajes|vet|versicherung|vermögensberatung|vermögensberater|verisign|ventures|vegas|vanguard|" + "vana|vacations|ups|uol|uno|university|unicom|uconnect|ubs|ubank|tvs|tushu|tunes|tui|tube|trv|" + "trust|travelersinsurance|travelers|travelchannel|travel|training|trading|trade|toys|toyota|" + "town|tours|total|toshiba|toray|top|tools|tokyo|today|tmall|tkmaxx|tjx|tjmaxx|tirol|tires|tips|" + "tiffany|tienda|tickets|tiaa|theatre|theater|thd|teva|tennis|temasek|telefonica|telecity|tel|" + "technology|tech|team|tdk|tci|taxi|tax|tattoo|tatar|tatamotors|target|taobao|talk|taipei|tab|" + "systems|symantec|sydney|swiss|swiftcover|swatch|suzuki|surgery|surf|support|supply|supplies|" + "sucks|style|study|studio|stream|store|storage|stockholm|stcgroup|stc|statoil|statefarm|" + "statebank|starhub|star|staples|stada|srt|srl|spreadbetting|spot|sport|spiegel|space|soy|sony|" + "song|solutions|solar|sohu|software|softbank|social|soccer|sncf|smile|smart|sling|skype|sky|" + "skin|ski|site|singles|sina|silk|shriram|showtime|show|shouji|shopping|shop|shoes|shiksha|shia|" + "shell|shaw|sharp|shangrila|sfr|sexy|sex|sew|seven|ses|services|sener|select|seek|security|" + "secure|seat|search|scot|scor|scjohnson|science|schwarz|schule|school|scholarships|schmidt|" + "schaeffler|scb|sca|sbs|sbi|saxo|save|sas|sarl|sapo|sap|sanofi|sandvikcoromant|sandvik|samsung|" + "samsclub|salon|sale|sakura|safety|safe|saarland|ryukyu|rwe|run|ruhr|rugby|rsvp|room|rogers|" + "rodeo|rocks|rocher|rmit|rip|rio|ril|rightathome|ricoh|richardli|rich|rexroth|reviews|review|" + "restaurant|rest|republican|report|repair|rentals|rent|ren|reliance|reit|reisen|reise|rehab|" + "redumbrella|redstone|red|recipes|realty|realtor|realestate|read|raid|radio|racing|qvc|quest|" + "quebec|qpon|pwc|pub|prudential|pru|protection|property|properties|promo|progressive|prof|" + "productions|prod|pro|prime|press|praxi|pramerica|post|porn|politie|poker|pohl|pnc|plus|" + "plumbing|playstation|play|place|pizza|pioneer|pink|ping|pin|pid|pictures|pictet|pics|piaget|" + "physio|photos|photography|photo|phone|philips|phd|pharmacy|pfizer|pet|pccw|pay|passagens|" + "party|parts|partners|pars|paris|panerai|panasonic|pamperedchef|page|ovh|ott|otsuka|osaka|" + "origins|orientexpress|organic|org|orange|oracle|open|ooo|onyourside|online|onl|ong|one|omega|" + "ollo|oldnavy|olayangroup|olayan|okinawa|office|off|observer|obi|nyc|ntt|nrw|nra|nowtv|nowruz|" + "now|norton|northwesternmutual|nokia|nissay|nissan|ninja|nikon|nike|nico|nhk|ngo|nfl|nexus|" + "nextdirect|next|news|newholland|new|neustar|network|netflix|netbank|net|nec|nba|navy|natura|" + "nationwide|name|nagoya|nadex|nab|mutuelle|mutual|museum|mtr|mtpc|mtn|msd|movistar|movie|mov|" + "motorcycles|moto|moscow|mortgage|mormon|mopar|montblanc|monster|money|monash|mom|moi|moe|moda|" + "mobily|mobile|mobi|mma|mls|mlb|mitsubishi|mit|mint|mini|mil|microsoft|miami|metlife|merckmsd|" + "meo|menu|men|memorial|meme|melbourne|meet|media|med|mckinsey|mcdonalds|mcd|mba|mattel|" + "maserati|marshalls|marriott|markets|marketing|market|map|mango|management|man|makeup|maison|" + "maif|madrid|macys|luxury|luxe|lupin|lundbeck|ltda|ltd|lplfinancial|lpl|love|lotto|lotte|" + "london|lol|loft|locus|locker|loans|loan|llp|llc|lixil|living|live|lipsy|link|linde|lincoln|" + "limo|limited|lilly|like|lighting|lifestyle|lifeinsurance|life|lidl|liaison|lgbt|lexus|lego|" + "legal|lefrak|leclerc|lease|lds|lawyer|law|latrobe|latino|lat|lasalle|lanxess|landrover|land|" + "lancome|lancia|lancaster|lamer|lamborghini|ladbrokes|lacaixa|kyoto|kuokgroup|kred|krd|kpn|" + "kpmg|kosher|komatsu|koeln|kiwi|kitchen|kindle|kinder|kim|kia|kfh|kerryproperties|" + "kerrylogistics|kerryhotels|kddi|kaufen|juniper|juegos|jprs|jpmorgan|joy|jot|joburg|jobs|jnj|" + "jmp|jll|jlc|jio|jewelry|jetzt|jeep|jcp|jcb|java|jaguar|iwc|iveco|itv|itau|istanbul|ist|" + "ismaili|iselect|irish|ipiranga|investments|intuit|international|intel|int|insure|insurance|" + "institute|ink|ing|info|infiniti|industries|inc|immobilien|immo|imdb|imamat|ikano|iinet|ifm|" + "ieee|icu|ice|icbc|ibm|hyundai|hyatt|hughes|htc|hsbc|how|house|hotmail|hotels|hoteles|hot|" + "hosting|host|hospital|horse|honeywell|honda|homesense|homes|homegoods|homedepot|holiday|" + "holdings|hockey|hkt|hiv|hitachi|hisamitsu|hiphop|hgtv|hermes|here|helsinki|help|healthcare|" + "health|hdfcbank|hdfc|hbo|haus|hangout|hamburg|hair|guru|guitars|guide|guge|gucci|guardian|" + "group|grocery|gripe|green|gratis|graphics|grainger|gov|got|gop|google|goog|goodyear|goodhands|" + "goo|golf|goldpoint|gold|godaddy|gmx|gmo|gmbh|gmail|globo|global|gle|glass|glade|giving|gives|" + "gifts|gift|ggee|george|genting|gent|gea|gdn|gbiz|gay|garden|gap|games|game|gallup|gallo|" + "gallery|gal|fyi|futbol|furniture|fund|fun|fujixerox|fujitsu|ftr|frontier|frontdoor|frogans|" + "frl|fresenius|free|fox|foundation|forum|forsale|forex|ford|football|foodnetwork|food|foo|fly|" + "flsmidth|flowers|florist|flir|flights|flickr|fitness|fit|fishing|fish|firmdale|firestone|fire|" + "financial|finance|final|film|fido|fidelity|fiat|ferrero|ferrari|feedback|fedex|fast|fashion|" + "farmers|farm|fans|fan|family|faith|fairwinds|fail|fage|extraspace|express|exposed|expert|" + "exchange|everbank|events|eus|eurovision|etisalat|esurance|estate|esq|erni|ericsson|equipment|" + "epson|epost|enterprises|engineering|engineer|energy|emerck|email|education|edu|edeka|eco|eat|" + "earth|dvr|dvag|durban|dupont|duns|dunlop|duck|dubai|dtv|drive|download|dot|doosan|domains|" + "doha|dog|dodge|doctor|docs|dnp|diy|dish|discover|discount|directory|direct|digital|diet|" + "diamonds|dhl|dev|design|desi|dentist|dental|democrat|delta|deloitte|dell|delivery|degree|" + "deals|dealer|deal|dds|dclk|day|datsun|dating|date|data|dance|dad|dabur|cyou|cymru|cuisinella|" + "csc|cruises|cruise|crs|crown|cricket|creditunion|creditcard|credit|cpa|courses|coupons|coupon|" + "country|corsica|coop|cool|cookingchannel|cooking|contractors|contact|consulting|construction|" + "condos|comsec|computer|compare|company|community|commbank|comcast|com|cologne|college|coffee|" + "codes|coach|clubmed|club|cloud|clothing|clinique|clinic|click|cleaning|claims|cityeats|city|" + "citic|citi|citadel|cisco|circle|cipriani|church|chrysler|chrome|christmas|chloe|chintai|cheap|" + "chat|chase|charity|channel|chanel|cfd|cfa|cern|ceo|center|ceb|cbs|cbre|cbn|cba|catholic|" + "catering|cat|casino|cash|caseih|case|casa|cartier|cars|careers|career|care|cards|caravan|car|" + "capitalone|capital|capetown|canon|cancerresearch|camp|camera|cam|calvinklein|call|cal|cafe|" + "cab|bzh|buzz|buy|business|builders|build|bugatti|budapest|brussels|brother|broker|broadway|" + "bridgestone|bradesco|box|boutique|bot|boston|bostik|bosch|boots|booking|book|boo|bond|bom|" + "bofa|boehringer|boats|bnpparibas|bnl|bmw|bms|blue|bloomberg|blog|blockbuster|blanco|" + "blackfriday|black|biz|bio|bingo|bing|bike|bid|bible|bharti|bet|bestbuy|best|berlin|bentley|" + "beer|beauty|beats|bcn|bcg|bbva|bbt|bbc|bayern|bauhaus|basketball|baseball|bargains|barefoot|" + "barclays|barclaycard|barcelona|bar|bank|band|bananarepublic|banamex|baidu|baby|azure|axa|aws|" + "avianca|autos|auto|author|auspost|audio|audible|audi|auction|attorney|athleta|associates|asia|" + "asda|arte|art|arpa|army|archi|aramco|arab|aquarelle|apple|app|apartments|aol|anz|anquan|" + "android|analytics|amsterdam|amica|amfam|amex|americanfamily|americanexpress|alstom|alsace|" + "ally|allstate|allfinanz|alipay|alibaba|alfaromeo|akdn|airtel|airforce|airbus|aigo|aig|agency|" + "agakhan|africa|afl|afamilycompany|aetna|aero|aeg|adult|ads|adac|actor|active|aco|accountants|" + "accountant|accenture|academy|abudhabi|abogado|able|abc|abbvie|abbott|abb|abarth|aarp|aaa|" + "onion" + ")(?=[^0-9a-zA-Z@+-]|$))"));
  var _default = validGTLD;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validPunycode.js
var require_validPunycode = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validPunycode = /(?:xn--[\-0-9a-z]+)/;
  var _default = validPunycode;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validSubdomain.js
var require_validSubdomain = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validDomainChars = _interopRequireDefault(require_validDomainChars());
  var validSubdomain = (0, _regexSupplant["default"])(/(?:(?:#{validDomainChars}(?:[_-]|#{validDomainChars})*)?#{validDomainChars}\.)/, {
    validDomainChars: _validDomainChars["default"]
  });
  var _default = validSubdomain;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validDomain.js
var require_validDomain = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validCCTLD = _interopRequireDefault(require_validCCTLD());
  var _validDomainName = _interopRequireDefault(require_validDomainName());
  var _validGTLD = _interopRequireDefault(require_validGTLD());
  var _validPunycode = _interopRequireDefault(require_validPunycode());
  var _validSubdomain = _interopRequireDefault(require_validSubdomain());
  var validDomain = (0, _regexSupplant["default"])(/(?:#{validSubdomain}*#{validDomainName}(?:#{validGTLD}|#{validCCTLD}|#{validPunycode}))/, {
    validDomainName: _validDomainName["default"],
    validSubdomain: _validSubdomain["default"],
    validGTLD: _validGTLD["default"],
    validCCTLD: _validCCTLD["default"],
    validPunycode: _validPunycode["default"]
  });
  var _default = validDomain;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validPortNumber.js
var require_validPortNumber = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validPortNumber = /[0-9]+/;
  var _default = validPortNumber;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/cyrillicLettersAndMarks.js
var require_cyrillicLettersAndMarks = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var cyrillicLettersAndMarks = /\u0400-\u04FF/;
  var _default = cyrillicLettersAndMarks;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/latinAccentChars.js
var require_latinAccentChars = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var latinAccentChars = /\xC0-\xD6\xD8-\xF6\xF8-\xFF\u0100-\u024F\u0253\u0254\u0256\u0257\u0259\u025B\u0263\u0268\u026F\u0272\u0289\u028B\u02BB\u0300-\u036F\u1E00-\u1EFF/;
  var _default = latinAccentChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validGeneralUrlPathChars.js
var require_validGeneralUrlPathChars = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _cyrillicLettersAndMarks = _interopRequireDefault(require_cyrillicLettersAndMarks());
  var _latinAccentChars = _interopRequireDefault(require_latinAccentChars());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var validGeneralUrlPathChars = (0, _regexSupplant["default"])(/[a-z#{cyrillicLettersAndMarks}0-9!\*';:=\+,\.\$\/%#\[\]\-\u2013_~@\|&#{latinAccentChars}]/i, {
    cyrillicLettersAndMarks: _cyrillicLettersAndMarks["default"],
    latinAccentChars: _latinAccentChars["default"]
  });
  var _default = validGeneralUrlPathChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validUrlBalancedParens.js
var require_validUrlBalancedParens = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validGeneralUrlPathChars = _interopRequireDefault(require_validGeneralUrlPathChars());
  var validUrlBalancedParens = (0, _regexSupplant["default"])("\\(" + "(?:" + "#{validGeneralUrlPathChars}+" + "|" + "(?:" + "#{validGeneralUrlPathChars}*" + "\\(" + "#{validGeneralUrlPathChars}+" + "\\)" + "#{validGeneralUrlPathChars}*" + ")" + ")" + "\\)", {
    validGeneralUrlPathChars: _validGeneralUrlPathChars["default"]
  }, "i");
  var _default = validUrlBalancedParens;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validUrlPathEndingChars.js
var require_validUrlPathEndingChars = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _cyrillicLettersAndMarks = _interopRequireDefault(require_cyrillicLettersAndMarks());
  var _latinAccentChars = _interopRequireDefault(require_latinAccentChars());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validUrlBalancedParens = _interopRequireDefault(require_validUrlBalancedParens());
  var validUrlPathEndingChars = (0, _regexSupplant["default"])(/[\+\-a-z#{cyrillicLettersAndMarks}0-9=_#\/#{latinAccentChars}]|(?:#{validUrlBalancedParens})/i, {
    cyrillicLettersAndMarks: _cyrillicLettersAndMarks["default"],
    latinAccentChars: _latinAccentChars["default"],
    validUrlBalancedParens: _validUrlBalancedParens["default"]
  });
  var _default = validUrlPathEndingChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validUrlPath.js
var require_validUrlPath = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validGeneralUrlPathChars = _interopRequireDefault(require_validGeneralUrlPathChars());
  var _validUrlBalancedParens = _interopRequireDefault(require_validUrlBalancedParens());
  var _validUrlPathEndingChars = _interopRequireDefault(require_validUrlPathEndingChars());
  var validUrlPath = (0, _regexSupplant["default"])("(?:" + "(?:" + "#{validGeneralUrlPathChars}*" + "(?:#{validUrlBalancedParens}#{validGeneralUrlPathChars}*)*" + "#{validUrlPathEndingChars}" + ")|(?:@#{validGeneralUrlPathChars}+/)" + ")", {
    validGeneralUrlPathChars: _validGeneralUrlPathChars["default"],
    validUrlBalancedParens: _validUrlBalancedParens["default"],
    validUrlPathEndingChars: _validUrlPathEndingChars["default"]
  }, "i");
  var _default = validUrlPath;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validUrlPrecedingChars.js
var require_validUrlPrecedingChars = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _directionalMarkersGroup = _interopRequireDefault(require_directionalMarkersGroup());
  var _invalidCharsGroup = _interopRequireDefault(require_invalidCharsGroup());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var validUrlPrecedingChars = (0, _regexSupplant["default"])(/(?:[^A-Za-z0-9@＠$#＃#{invalidCharsGroup}]|[#{directionalMarkersGroup}]|^)/, {
    invalidCharsGroup: _invalidCharsGroup["default"],
    directionalMarkersGroup: _directionalMarkersGroup["default"]
  });
  var _default = validUrlPrecedingChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validUrlQueryChars.js
var require_validUrlQueryChars = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validUrlQueryChars = /[a-z0-9!?\*'@\(\);:&=\+\$\/%#\[\]\-_\.,~|]/i;
  var _default = validUrlQueryChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validUrlQueryEndingChars.js
var require_validUrlQueryEndingChars = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validUrlQueryEndingChars = /[a-z0-9\-_&=#\/]/i;
  var _default = validUrlQueryEndingChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/extractUrl.js
var require_extractUrl = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validDomain = _interopRequireDefault(require_validDomain());
  var _validPortNumber = _interopRequireDefault(require_validPortNumber());
  var _validUrlPath = _interopRequireDefault(require_validUrlPath());
  var _validUrlPrecedingChars = _interopRequireDefault(require_validUrlPrecedingChars());
  var _validUrlQueryChars = _interopRequireDefault(require_validUrlQueryChars());
  var _validUrlQueryEndingChars = _interopRequireDefault(require_validUrlQueryEndingChars());
  var extractUrl = (0, _regexSupplant["default"])("(" + "(#{validUrlPrecedingChars})" + "(" + "(https?:\\/\\/)?" + "(#{validDomain})" + "(?::(#{validPortNumber}))?" + "(\\/#{validUrlPath}*)?" + "(\\?#{validUrlQueryChars}*#{validUrlQueryEndingChars})?" + ")" + ")", {
    validUrlPrecedingChars: _validUrlPrecedingChars["default"],
    validDomain: _validDomain["default"],
    validPortNumber: _validPortNumber["default"],
    validUrlPath: _validUrlPath["default"],
    validUrlQueryChars: _validUrlQueryChars["default"],
    validUrlQueryEndingChars: _validUrlQueryEndingChars["default"]
  }, "gi");
  var _default = extractUrl;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/invalidUrlWithoutProtocolPrecedingChars.js
var require_invalidUrlWithoutProtocolPrecedingChars = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var invalidUrlWithoutProtocolPrecedingChars = /[-_.\/]$/;
  var _default = invalidUrlWithoutProtocolPrecedingChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_species-constructor.js
var require__species_constructor = __commonJS(function(exports, module) {
  var anObject = require__an_object();
  var aFunction = require__a_function();
  var SPECIES = require__wks()("species");
  module.exports = function(O, D) {
    var C = anObject(O).constructor;
    var S;
    return C === undefined || (S = anObject(C)[SPECIES]) == undefined ? D : aFunction(S);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.regexp.split.js
var require_es6_regexp_split = __commonJS(function() {
  var isRegExp = require__is_regexp();
  var anObject = require__an_object();
  var speciesConstructor = require__species_constructor();
  var advanceStringIndex = require__advance_string_index();
  var toLength = require__to_length();
  var callRegExpExec = require__regexp_exec_abstract();
  var regexpExec = require__regexp_exec();
  var fails = require__fails();
  var $min = Math.min;
  var $push = [].push;
  var $SPLIT = "split";
  var LENGTH = "length";
  var LAST_INDEX = "lastIndex";
  var MAX_UINT32 = 4294967295;
  var SUPPORTS_Y = !fails(function() {
    RegExp(MAX_UINT32, "y");
  });
  require__fix_re_wks()("split", 2, function(defined, SPLIT, $split, maybeCallNative) {
    var internalSplit;
    if ("abbc"[$SPLIT](/(b)*/)[1] == "c" || "test"[$SPLIT](/(?:)/, -1)[LENGTH] != 4 || "ab"[$SPLIT](/(?:ab)*/)[LENGTH] != 2 || "."[$SPLIT](/(.?)(.?)/)[LENGTH] != 4 || "."[$SPLIT](/()()/)[LENGTH] > 1 || ""[$SPLIT](/.?/)[LENGTH]) {
      internalSplit = function(separator, limit) {
        var string = String(this);
        if (separator === undefined && limit === 0)
          return [];
        if (!isRegExp(separator))
          return $split.call(string, separator, limit);
        var output = [];
        var flags = (separator.ignoreCase ? "i" : "") + (separator.multiline ? "m" : "") + (separator.unicode ? "u" : "") + (separator.sticky ? "y" : "");
        var lastLastIndex = 0;
        var splitLimit = limit === undefined ? MAX_UINT32 : limit >>> 0;
        var separatorCopy = new RegExp(separator.source, flags + "g");
        var match, lastIndex, lastLength;
        while (match = regexpExec.call(separatorCopy, string)) {
          lastIndex = separatorCopy[LAST_INDEX];
          if (lastIndex > lastLastIndex) {
            output.push(string.slice(lastLastIndex, match.index));
            if (match[LENGTH] > 1 && match.index < string[LENGTH])
              $push.apply(output, match.slice(1));
            lastLength = match[0][LENGTH];
            lastLastIndex = lastIndex;
            if (output[LENGTH] >= splitLimit)
              break;
          }
          if (separatorCopy[LAST_INDEX] === match.index)
            separatorCopy[LAST_INDEX]++;
        }
        if (lastLastIndex === string[LENGTH]) {
          if (lastLength || !separatorCopy.test(""))
            output.push("");
        } else
          output.push(string.slice(lastLastIndex));
        return output[LENGTH] > splitLimit ? output.slice(0, splitLimit) : output;
      };
    } else if ("0"[$SPLIT](undefined, 0)[LENGTH]) {
      internalSplit = function(separator, limit) {
        return separator === undefined && limit === 0 ? [] : $split.call(this, separator, limit);
      };
    } else {
      internalSplit = $split;
    }
    return [
      function split(separator, limit) {
        var O = defined(this);
        var splitter = separator == undefined ? undefined : separator[SPLIT];
        return splitter !== undefined ? splitter.call(separator, O, limit) : internalSplit.call(String(O), separator, limit);
      },
      function(regexp, limit) {
        var res = maybeCallNative(internalSplit, regexp, this, limit, internalSplit !== $split);
        if (res.done)
          return res.value;
        var rx = anObject(regexp);
        var S = String(this);
        var C = speciesConstructor(rx, RegExp);
        var unicodeMatching = rx.unicode;
        var flags = (rx.ignoreCase ? "i" : "") + (rx.multiline ? "m" : "") + (rx.unicode ? "u" : "") + (SUPPORTS_Y ? "y" : "g");
        var splitter = new C(SUPPORTS_Y ? rx : "^(?:" + rx.source + ")", flags);
        var lim = limit === undefined ? MAX_UINT32 : limit >>> 0;
        if (lim === 0)
          return [];
        if (S.length === 0)
          return callRegExpExec(splitter, S) === null ? [S] : [];
        var p = 0;
        var q = 0;
        var A = [];
        while (q < S.length) {
          splitter.lastIndex = SUPPORTS_Y ? q : 0;
          var z = callRegExpExec(splitter, SUPPORTS_Y ? S : S.slice(q));
          var e;
          if (z === null || (e = $min(toLength(splitter.lastIndex + (SUPPORTS_Y ? 0 : q)), S.length)) === p) {
            q = advanceStringIndex(S, q, unicodeMatching);
          } else {
            A.push(S.slice(p, q));
            if (A.length === lim)
              return A;
            for (var i = 1;i <= z.length - 1; i++) {
              A.push(z[i]);
              if (A.length === lim)
                return A;
            }
            q = p = e;
          }
        }
        A.push(S.slice(p));
        return A;
      }
    ];
  });
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validAsciiDomain.js
var require_validAsciiDomain = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _latinAccentChars = _interopRequireDefault(require_latinAccentChars());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validCCTLD = _interopRequireDefault(require_validCCTLD());
  var _validGTLD = _interopRequireDefault(require_validGTLD());
  var _validPunycode = _interopRequireDefault(require_validPunycode());
  var validAsciiDomain = (0, _regexSupplant["default"])(/(?:(?:[\-a-z0-9#{latinAccentChars}]+)\.)+(?:#{validGTLD}|#{validCCTLD}|#{validPunycode})/gi, {
    latinAccentChars: _latinAccentChars["default"],
    validGTLD: _validGTLD["default"],
    validCCTLD: _validCCTLD["default"],
    validPunycode: _validPunycode["default"]
  });
  var _default = validAsciiDomain;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/lib/idna.js
var require_idna = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_regexp_split();
  require_es6_regexp_match();
  var _punycode = _interopRequireDefault(__require("punycode"));
  var _validAsciiDomain = _interopRequireDefault(require_validAsciiDomain());
  var MAX_DOMAIN_LABEL_LENGTH = 63;
  var PUNYCODE_ENCODED_DOMAIN_PREFIX = "xn--";
  var idna = {
    toAscii: function toAscii(domain) {
      if (domain.substring(0, 4) === PUNYCODE_ENCODED_DOMAIN_PREFIX && !domain.match(_validAsciiDomain["default"])) {
        return;
      }
      var labels = domain.split(".");
      for (var i = 0;i < labels.length; i++) {
        var label = labels[i];
        var punycodeEncodedLabel = _punycode["default"].toASCII(label);
        if (punycodeEncodedLabel.length < 1 || punycodeEncodedLabel.length > MAX_DOMAIN_LABEL_LENGTH) {
          return;
        }
      }
      return labels.join(".");
    }
  };
  var _default = idna;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validTcoUrl.js
var require_validTcoUrl = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validUrlQueryChars = _interopRequireDefault(require_validUrlQueryChars());
  var _validUrlQueryEndingChars = _interopRequireDefault(require_validUrlQueryEndingChars());
  var validTcoUrl = (0, _regexSupplant["default"])(/^https?:\/\/t\.co\/([a-z0-9]+)(?:\?#{validUrlQueryChars}*#{validUrlQueryEndingChars})?/, {
    validUrlQueryChars: _validUrlQueryChars["default"],
    validUrlQueryEndingChars: _validUrlQueryEndingChars["default"]
  }, "i");
  var _default = validTcoUrl;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractUrlsWithIndices.js
var require_extractUrlsWithIndices = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_array_index_of();
  require_es6_regexp_replace();
  require_es6_regexp_constructor();
  require_es6_regexp_match();
  var _extractUrl = _interopRequireDefault(require_extractUrl());
  var _invalidUrlWithoutProtocolPrecedingChars = _interopRequireDefault(require_invalidUrlWithoutProtocolPrecedingChars());
  var _idna = _interopRequireDefault(require_idna());
  var _validAsciiDomain = _interopRequireDefault(require_validAsciiDomain());
  var _validTcoUrl = _interopRequireDefault(require_validTcoUrl());
  var DEFAULT_PROTOCOL = "https://";
  var DEFAULT_PROTOCOL_OPTIONS = {
    extractUrlsWithoutProtocol: true
  };
  var MAX_URL_LENGTH = 4096;
  var MAX_TCO_SLUG_LENGTH = 40;
  var extractUrlsWithIndices = function extractUrlsWithIndices(text) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : DEFAULT_PROTOCOL_OPTIONS;
    if (!text || (options.extractUrlsWithoutProtocol ? !text.match(/\./) : !text.match(/:/))) {
      return [];
    }
    var urls = [];
    var _loop = function _loop() {
      var before = RegExp.$2;
      var url = RegExp.$3;
      var protocol = RegExp.$4;
      var domain = RegExp.$5;
      var path = RegExp.$7;
      var endPosition = _extractUrl["default"].lastIndex;
      var startPosition = endPosition - url.length;
      if (!isValidUrl(url, protocol || DEFAULT_PROTOCOL, domain)) {
        return "continue";
      }
      if (!protocol) {
        if (!options.extractUrlsWithoutProtocol || before.match(_invalidUrlWithoutProtocolPrecedingChars["default"])) {
          return "continue";
        }
        var lastUrl = null;
        var asciiEndPosition = 0;
        domain.replace(_validAsciiDomain["default"], function(asciiDomain) {
          var asciiStartPosition = domain.indexOf(asciiDomain, asciiEndPosition);
          asciiEndPosition = asciiStartPosition + asciiDomain.length;
          lastUrl = {
            url: asciiDomain,
            indices: [startPosition + asciiStartPosition, startPosition + asciiEndPosition]
          };
          urls.push(lastUrl);
        });
        if (lastUrl == null) {
          return "continue";
        }
        if (path) {
          lastUrl.url = url.replace(domain, lastUrl.url);
          lastUrl.indices[1] = endPosition;
        }
      } else {
        if (url.match(_validTcoUrl["default"])) {
          var tcoUrlSlug = RegExp.$1;
          if (tcoUrlSlug && tcoUrlSlug.length > MAX_TCO_SLUG_LENGTH) {
            return "continue";
          } else {
            url = RegExp.lastMatch;
            endPosition = startPosition + url.length;
          }
        }
        urls.push({
          url,
          indices: [startPosition, endPosition]
        });
      }
    };
    while (_extractUrl["default"].exec(text)) {
      var _ret = _loop();
      if (_ret === "continue")
        continue;
    }
    return urls;
  };
  var isValidUrl = function isValidUrl(url, protocol, domain) {
    var urlLength = url.length;
    var punycodeEncodedDomain = _idna["default"].toAscii(domain);
    if (!punycodeEncodedDomain || !punycodeEncodedDomain.length) {
      return false;
    }
    urlLength = urlLength + punycodeEncodedDomain.length - domain.length;
    return protocol.length + urlLength <= MAX_URL_LENGTH;
  };
  var _default = extractUrlsWithIndices;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.sort.js
var require_es6_array_sort = __commonJS(function() {
  var $export = require__export();
  var aFunction = require__a_function();
  var toObject = require__to_object();
  var fails = require__fails();
  var $sort = [].sort;
  var test = [1, 2, 3];
  $export($export.P + $export.F * (fails(function() {
    test.sort(undefined);
  }) || !fails(function() {
    test.sort(null);
  }) || !require__strict_method()($sort)), "Array", {
    sort: function sort(comparefn) {
      return comparefn === undefined ? $sort.call(toObject(this)) : $sort.call(toObject(this), aFunction(comparefn));
    }
  });
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/removeOverlappingEntities.js
var require_removeOverlappingEntities = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_array_sort();
  function _default(entities) {
    entities.sort(function(a, b) {
      return a.indices[0] - b.indices[0];
    });
    var prev = entities[0];
    for (var i = 1;i < entities.length; i++) {
      if (prev.indices[1] > entities[i].indices[0]) {
        entities.splice(i, 1);
        i--;
      } else {
        prev = entities[i];
      }
    }
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/astralLetterAndMarks.js
var require_astralLetterAndMarks = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var astralLetterAndMarks = /\ud800[\udc00-\udc0b\udc0d-\udc26\udc28-\udc3a\udc3c\udc3d\udc3f-\udc4d\udc50-\udc5d\udc80-\udcfa\uddfd\ude80-\ude9c\udea0-\uded0\udee0\udf00-\udf1f\udf30-\udf40\udf42-\udf49\udf50-\udf7a\udf80-\udf9d\udfa0-\udfc3\udfc8-\udfcf]|\ud801[\udc00-\udc9d\udd00-\udd27\udd30-\udd63\ude00-\udf36\udf40-\udf55\udf60-\udf67]|\ud802[\udc00-\udc05\udc08\udc0a-\udc35\udc37\udc38\udc3c\udc3f-\udc55\udc60-\udc76\udc80-\udc9e\udd00-\udd15\udd20-\udd39\udd80-\uddb7\uddbe\uddbf\ude00-\ude03\ude05\ude06\ude0c-\ude13\ude15-\ude17\ude19-\ude33\ude38-\ude3a\ude3f\ude60-\ude7c\ude80-\ude9c\udec0-\udec7\udec9-\udee6\udf00-\udf35\udf40-\udf55\udf60-\udf72\udf80-\udf91]|\ud803[\udc00-\udc48]|\ud804[\udc00-\udc46\udc7f-\udcba\udcd0-\udce8\udd00-\udd34\udd50-\udd73\udd76\udd80-\uddc4\uddda\ude00-\ude11\ude13-\ude37\udeb0-\udeea\udf01-\udf03\udf05-\udf0c\udf0f\udf10\udf13-\udf28\udf2a-\udf30\udf32\udf33\udf35-\udf39\udf3c-\udf44\udf47\udf48\udf4b-\udf4d\udf57\udf5d-\udf63\udf66-\udf6c\udf70-\udf74]|\ud805[\udc80-\udcc5\udcc7\udd80-\uddb5\uddb8-\uddc0\ude00-\ude40\ude44\ude80-\udeb7]|\ud806[\udca0-\udcdf\udcff\udec0-\udef8]|\ud808[\udc00-\udf98]|\ud80c[\udc00-\udfff]|\ud80d[\udc00-\udc2e]|\ud81a[\udc00-\ude38\ude40-\ude5e\uded0-\udeed\udef0-\udef4\udf00-\udf36\udf40-\udf43\udf63-\udf77\udf7d-\udf8f]|\ud81b[\udf00-\udf44\udf50-\udf7e\udf8f-\udf9f]|\ud82c[\udc00\udc01]|\ud82f[\udc00-\udc6a\udc70-\udc7c\udc80-\udc88\udc90-\udc99\udc9d\udc9e]|\ud834[\udd65-\udd69\udd6d-\udd72\udd7b-\udd82\udd85-\udd8b\uddaa-\uddad\ude42-\ude44]|\ud835[\udc00-\udc54\udc56-\udc9c\udc9e\udc9f\udca2\udca5\udca6\udca9-\udcac\udcae-\udcb9\udcbb\udcbd-\udcc3\udcc5-\udd05\udd07-\udd0a\udd0d-\udd14\udd16-\udd1c\udd1e-\udd39\udd3b-\udd3e\udd40-\udd44\udd46\udd4a-\udd50\udd52-\udea5\udea8-\udec0\udec2-\udeda\udedc-\udefa\udefc-\udf14\udf16-\udf34\udf36-\udf4e\udf50-\udf6e\udf70-\udf88\udf8a-\udfa8\udfaa-\udfc2\udfc4-\udfcb]|\ud83a[\udc00-\udcc4\udcd0-\udcd6]|\ud83b[\ude00-\ude03\ude05-\ude1f\ude21\ude22\ude24\ude27\ude29-\ude32\ude34-\ude37\ude39\ude3b\ude42\ude47\ude49\ude4b\ude4d-\ude4f\ude51\ude52\ude54\ude57\ude59\ude5b\ude5d\ude5f\ude61\ude62\ude64\ude67-\ude6a\ude6c-\ude72\ude74-\ude77\ude79-\ude7c\ude7e\ude80-\ude89\ude8b-\ude9b\udea1-\udea3\udea5-\udea9\udeab-\udebb]|\ud840[\udc00-\udfff]|\ud841[\udc00-\udfff]|\ud842[\udc00-\udfff]|\ud843[\udc00-\udfff]|\ud844[\udc00-\udfff]|\ud845[\udc00-\udfff]|\ud846[\udc00-\udfff]|\ud847[\udc00-\udfff]|\ud848[\udc00-\udfff]|\ud849[\udc00-\udfff]|\ud84a[\udc00-\udfff]|\ud84b[\udc00-\udfff]|\ud84c[\udc00-\udfff]|\ud84d[\udc00-\udfff]|\ud84e[\udc00-\udfff]|\ud84f[\udc00-\udfff]|\ud850[\udc00-\udfff]|\ud851[\udc00-\udfff]|\ud852[\udc00-\udfff]|\ud853[\udc00-\udfff]|\ud854[\udc00-\udfff]|\ud855[\udc00-\udfff]|\ud856[\udc00-\udfff]|\ud857[\udc00-\udfff]|\ud858[\udc00-\udfff]|\ud859[\udc00-\udfff]|\ud85a[\udc00-\udfff]|\ud85b[\udc00-\udfff]|\ud85c[\udc00-\udfff]|\ud85d[\udc00-\udfff]|\ud85e[\udc00-\udfff]|\ud85f[\udc00-\udfff]|\ud860[\udc00-\udfff]|\ud861[\udc00-\udfff]|\ud862[\udc00-\udfff]|\ud863[\udc00-\udfff]|\ud864[\udc00-\udfff]|\ud865[\udc00-\udfff]|\ud866[\udc00-\udfff]|\ud867[\udc00-\udfff]|\ud868[\udc00-\udfff]|\ud869[\udc00-\uded6\udf00-\udfff]|\ud86a[\udc00-\udfff]|\ud86b[\udc00-\udfff]|\ud86c[\udc00-\udfff]|\ud86d[\udc00-\udf34\udf40-\udfff]|\ud86e[\udc00-\udc1d]|\ud87e[\udc00-\ude1d]|\udb40[\udd00-\uddef]/;
  var _default = astralLetterAndMarks;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/bmpLetterAndMarks.js
var require_bmpLetterAndMarks = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var bmpLetterAndMarks = /A-Za-z\xaa\xb5\xba\xc0-\xd6\xd8-\xf6\xf8-\u02c1\u02c6-\u02d1\u02e0-\u02e4\u02ec\u02ee\u0300-\u0374\u0376\u0377\u037a-\u037d\u037f\u0386\u0388-\u038a\u038c\u038e-\u03a1\u03a3-\u03f5\u03f7-\u0481\u0483-\u052f\u0531-\u0556\u0559\u0561-\u0587\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u05d0-\u05ea\u05f0-\u05f2\u0610-\u061a\u0620-\u065f\u066e-\u06d3\u06d5-\u06dc\u06df-\u06e8\u06ea-\u06ef\u06fa-\u06fc\u06ff\u0710-\u074a\u074d-\u07b1\u07ca-\u07f5\u07fa\u0800-\u082d\u0840-\u085b\u08a0-\u08b2\u08e4-\u0963\u0971-\u0983\u0985-\u098c\u098f\u0990\u0993-\u09a8\u09aa-\u09b0\u09b2\u09b6-\u09b9\u09bc-\u09c4\u09c7\u09c8\u09cb-\u09ce\u09d7\u09dc\u09dd\u09df-\u09e3\u09f0\u09f1\u0a01-\u0a03\u0a05-\u0a0a\u0a0f\u0a10\u0a13-\u0a28\u0a2a-\u0a30\u0a32\u0a33\u0a35\u0a36\u0a38\u0a39\u0a3c\u0a3e-\u0a42\u0a47\u0a48\u0a4b-\u0a4d\u0a51\u0a59-\u0a5c\u0a5e\u0a70-\u0a75\u0a81-\u0a83\u0a85-\u0a8d\u0a8f-\u0a91\u0a93-\u0aa8\u0aaa-\u0ab0\u0ab2\u0ab3\u0ab5-\u0ab9\u0abc-\u0ac5\u0ac7-\u0ac9\u0acb-\u0acd\u0ad0\u0ae0-\u0ae3\u0b01-\u0b03\u0b05-\u0b0c\u0b0f\u0b10\u0b13-\u0b28\u0b2a-\u0b30\u0b32\u0b33\u0b35-\u0b39\u0b3c-\u0b44\u0b47\u0b48\u0b4b-\u0b4d\u0b56\u0b57\u0b5c\u0b5d\u0b5f-\u0b63\u0b71\u0b82\u0b83\u0b85-\u0b8a\u0b8e-\u0b90\u0b92-\u0b95\u0b99\u0b9a\u0b9c\u0b9e\u0b9f\u0ba3\u0ba4\u0ba8-\u0baa\u0bae-\u0bb9\u0bbe-\u0bc2\u0bc6-\u0bc8\u0bca-\u0bcd\u0bd0\u0bd7\u0c00-\u0c03\u0c05-\u0c0c\u0c0e-\u0c10\u0c12-\u0c28\u0c2a-\u0c39\u0c3d-\u0c44\u0c46-\u0c48\u0c4a-\u0c4d\u0c55\u0c56\u0c58\u0c59\u0c60-\u0c63\u0c81-\u0c83\u0c85-\u0c8c\u0c8e-\u0c90\u0c92-\u0ca8\u0caa-\u0cb3\u0cb5-\u0cb9\u0cbc-\u0cc4\u0cc6-\u0cc8\u0cca-\u0ccd\u0cd5\u0cd6\u0cde\u0ce0-\u0ce3\u0cf1\u0cf2\u0d01-\u0d03\u0d05-\u0d0c\u0d0e-\u0d10\u0d12-\u0d3a\u0d3d-\u0d44\u0d46-\u0d48\u0d4a-\u0d4e\u0d57\u0d60-\u0d63\u0d7a-\u0d7f\u0d82\u0d83\u0d85-\u0d96\u0d9a-\u0db1\u0db3-\u0dbb\u0dbd\u0dc0-\u0dc6\u0dca\u0dcf-\u0dd4\u0dd6\u0dd8-\u0ddf\u0df2\u0df3\u0e01-\u0e3a\u0e40-\u0e4e\u0e81\u0e82\u0e84\u0e87\u0e88\u0e8a\u0e8d\u0e94-\u0e97\u0e99-\u0e9f\u0ea1-\u0ea3\u0ea5\u0ea7\u0eaa\u0eab\u0ead-\u0eb9\u0ebb-\u0ebd\u0ec0-\u0ec4\u0ec6\u0ec8-\u0ecd\u0edc-\u0edf\u0f00\u0f18\u0f19\u0f35\u0f37\u0f39\u0f3e-\u0f47\u0f49-\u0f6c\u0f71-\u0f84\u0f86-\u0f97\u0f99-\u0fbc\u0fc6\u1000-\u103f\u1050-\u108f\u109a-\u109d\u10a0-\u10c5\u10c7\u10cd\u10d0-\u10fa\u10fc-\u1248\u124a-\u124d\u1250-\u1256\u1258\u125a-\u125d\u1260-\u1288\u128a-\u128d\u1290-\u12b0\u12b2-\u12b5\u12b8-\u12be\u12c0\u12c2-\u12c5\u12c8-\u12d6\u12d8-\u1310\u1312-\u1315\u1318-\u135a\u135d-\u135f\u1380-\u138f\u13a0-\u13f4\u1401-\u166c\u166f-\u167f\u1681-\u169a\u16a0-\u16ea\u16f1-\u16f8\u1700-\u170c\u170e-\u1714\u1720-\u1734\u1740-\u1753\u1760-\u176c\u176e-\u1770\u1772\u1773\u1780-\u17d3\u17d7\u17dc\u17dd\u180b-\u180d\u1820-\u1877\u1880-\u18aa\u18b0-\u18f5\u1900-\u191e\u1920-\u192b\u1930-\u193b\u1950-\u196d\u1970-\u1974\u1980-\u19ab\u19b0-\u19c9\u1a00-\u1a1b\u1a20-\u1a5e\u1a60-\u1a7c\u1a7f\u1aa7\u1ab0-\u1abe\u1b00-\u1b4b\u1b6b-\u1b73\u1b80-\u1baf\u1bba-\u1bf3\u1c00-\u1c37\u1c4d-\u1c4f\u1c5a-\u1c7d\u1cd0-\u1cd2\u1cd4-\u1cf6\u1cf8\u1cf9\u1d00-\u1df5\u1dfc-\u1f15\u1f18-\u1f1d\u1f20-\u1f45\u1f48-\u1f4d\u1f50-\u1f57\u1f59\u1f5b\u1f5d\u1f5f-\u1f7d\u1f80-\u1fb4\u1fb6-\u1fbc\u1fbe\u1fc2-\u1fc4\u1fc6-\u1fcc\u1fd0-\u1fd3\u1fd6-\u1fdb\u1fe0-\u1fec\u1ff2-\u1ff4\u1ff6-\u1ffc\u2071\u207f\u2090-\u209c\u20d0-\u20f0\u2102\u2107\u210a-\u2113\u2115\u2119-\u211d\u2124\u2126\u2128\u212a-\u212d\u212f-\u2139\u213c-\u213f\u2145-\u2149\u214e\u2183\u2184\u2c00-\u2c2e\u2c30-\u2c5e\u2c60-\u2ce4\u2ceb-\u2cf3\u2d00-\u2d25\u2d27\u2d2d\u2d30-\u2d67\u2d6f\u2d7f-\u2d96\u2da0-\u2da6\u2da8-\u2dae\u2db0-\u2db6\u2db8-\u2dbe\u2dc0-\u2dc6\u2dc8-\u2dce\u2dd0-\u2dd6\u2dd8-\u2dde\u2de0-\u2dff\u2e2f\u3005\u3006\u302a-\u302f\u3031-\u3035\u303b\u303c\u3041-\u3096\u3099\u309a\u309d-\u309f\u30a1-\u30fa\u30fc-\u30ff\u3105-\u312d\u3131-\u318e\u31a0-\u31ba\u31f0-\u31ff\u3400-\u4db5\u4e00-\u9fcc\ua000-\ua48c\ua4d0-\ua4fd\ua500-\ua60c\ua610-\ua61f\ua62a\ua62b\ua640-\ua672\ua674-\ua67d\ua67f-\ua69d\ua69f-\ua6e5\ua6f0\ua6f1\ua717-\ua71f\ua722-\ua788\ua78b-\ua78e\ua790-\ua7ad\ua7b0\ua7b1\ua7f7-\ua827\ua840-\ua873\ua880-\ua8c4\ua8e0-\ua8f7\ua8fb\ua90a-\ua92d\ua930-\ua953\ua960-\ua97c\ua980-\ua9c0\ua9cf\ua9e0-\ua9ef\ua9fa-\ua9fe\uaa00-\uaa36\uaa40-\uaa4d\uaa60-\uaa76\uaa7a-\uaac2\uaadb-\uaadd\uaae0-\uaaef\uaaf2-\uaaf6\uab01-\uab06\uab09-\uab0e\uab11-\uab16\uab20-\uab26\uab28-\uab2e\uab30-\uab5a\uab5c-\uab5f\uab64\uab65\uabc0-\uabea\uabec\uabed\uac00-\ud7a3\ud7b0-\ud7c6\ud7cb-\ud7fb\uf870-\uf87f\uf882\uf884-\uf89f\uf8b8\uf8c1-\uf8d6\uf900-\ufa6d\ufa70-\ufad9\ufb00-\ufb06\ufb13-\ufb17\ufb1d-\ufb28\ufb2a-\ufb36\ufb38-\ufb3c\ufb3e\ufb40\ufb41\ufb43\ufb44\ufb46-\ufbb1\ufbd3-\ufd3d\ufd50-\ufd8f\ufd92-\ufdc7\ufdf0-\ufdfb\ufe00-\ufe0f\ufe20-\ufe2d\ufe70-\ufe74\ufe76-\ufefc\uff21-\uff3a\uff41-\uff5a\uff66-\uffbe\uffc2-\uffc7\uffca-\uffcf\uffd2-\uffd7\uffda-\uffdc/;
  var _default = bmpLetterAndMarks;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/nonBmpCodePairs.js
var require_nonBmpCodePairs = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var nonBmpCodePairs = /[\uD800-\uDBFF][\uDC00-\uDFFF]/gm;
  var _default = nonBmpCodePairs;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/hashtagAlpha.js
var require_hashtagAlpha = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _astralLetterAndMarks = _interopRequireDefault(require_astralLetterAndMarks());
  var _bmpLetterAndMarks = _interopRequireDefault(require_bmpLetterAndMarks());
  var _nonBmpCodePairs = _interopRequireDefault(require_nonBmpCodePairs());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var hashtagAlpha = (0, _regexSupplant["default"])(/(?:[#{bmpLetterAndMarks}]|(?=#{nonBmpCodePairs})(?:#{astralLetterAndMarks}))/, {
    bmpLetterAndMarks: _bmpLetterAndMarks["default"],
    nonBmpCodePairs: _nonBmpCodePairs["default"],
    astralLetterAndMarks: _astralLetterAndMarks["default"]
  });
  var _default = hashtagAlpha;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/astralNumerals.js
var require_astralNumerals = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var astralNumerals = /\ud801[\udca0-\udca9]|\ud804[\udc66-\udc6f\udcf0-\udcf9\udd36-\udd3f\uddd0-\uddd9\udef0-\udef9]|\ud805[\udcd0-\udcd9\ude50-\ude59\udec0-\udec9]|\ud806[\udce0-\udce9]|\ud81a[\ude60-\ude69\udf50-\udf59]|\ud835[\udfce-\udfff]/;
  var _default = astralNumerals;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/bmpNumerals.js
var require_bmpNumerals = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var bmpNumerals = /0-9\u0660-\u0669\u06f0-\u06f9\u07c0-\u07c9\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0c66-\u0c6f\u0ce6-\u0cef\u0d66-\u0d6f\u0de6-\u0def\u0e50-\u0e59\u0ed0-\u0ed9\u0f20-\u0f29\u1040-\u1049\u1090-\u1099\u17e0-\u17e9\u1810-\u1819\u1946-\u194f\u19d0-\u19d9\u1a80-\u1a89\u1a90-\u1a99\u1b50-\u1b59\u1bb0-\u1bb9\u1c40-\u1c49\u1c50-\u1c59\ua620-\ua629\ua8d0-\ua8d9\ua900-\ua909\ua9d0-\ua9d9\ua9f0-\ua9f9\uaa50-\uaa59\uabf0-\uabf9\uff10-\uff19/;
  var _default = bmpNumerals;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/hashtagSpecialChars.js
var require_hashtagSpecialChars = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var hashtagSpecialChars = /_\u200c\u200d\ua67e\u05be\u05f3\u05f4\uff5e\u301c\u309b\u309c\u30a0\u30fb\u3003\u0f0b\u0f0c\xb7/;
  var _default = hashtagSpecialChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/hashtagAlphaNumeric.js
var require_hashtagAlphaNumeric = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _astralLetterAndMarks = _interopRequireDefault(require_astralLetterAndMarks());
  var _astralNumerals = _interopRequireDefault(require_astralNumerals());
  var _bmpLetterAndMarks = _interopRequireDefault(require_bmpLetterAndMarks());
  var _bmpNumerals = _interopRequireDefault(require_bmpNumerals());
  var _hashtagSpecialChars = _interopRequireDefault(require_hashtagSpecialChars());
  var _nonBmpCodePairs = _interopRequireDefault(require_nonBmpCodePairs());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var hashtagAlphaNumeric = (0, _regexSupplant["default"])(/(?:[#{bmpLetterAndMarks}#{bmpNumerals}#{hashtagSpecialChars}]|(?=#{nonBmpCodePairs})(?:#{astralLetterAndMarks}|#{astralNumerals}))/, {
    bmpLetterAndMarks: _bmpLetterAndMarks["default"],
    bmpNumerals: _bmpNumerals["default"],
    hashtagSpecialChars: _hashtagSpecialChars["default"],
    nonBmpCodePairs: _nonBmpCodePairs["default"],
    astralLetterAndMarks: _astralLetterAndMarks["default"],
    astralNumerals: _astralNumerals["default"]
  });
  var _default = hashtagAlphaNumeric;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/codePoint.js
var require_codePoint = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var codePoint = /(?:[^\uD800-\uDFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF])/;
  var _default = codePoint;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/hashtagBoundary.js
var require_hashtagBoundary = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _codePoint = _interopRequireDefault(require_codePoint());
  var _hashtagAlphaNumeric = _interopRequireDefault(require_hashtagAlphaNumeric());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var hashtagBoundary = (0, _regexSupplant["default"])(/(?:^|\uFE0E|\uFE0F|$|(?!#{hashtagAlphaNumeric}|&)#{codePoint})/, {
    codePoint: _codePoint["default"],
    hashtagAlphaNumeric: _hashtagAlphaNumeric["default"]
  });
  var _default = hashtagBoundary;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validHashtag.js
var require_validHashtag = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _hashSigns = _interopRequireDefault(require_hashSigns());
  var _hashtagAlpha = _interopRequireDefault(require_hashtagAlpha());
  var _hashtagAlphaNumeric = _interopRequireDefault(require_hashtagAlphaNumeric());
  var _hashtagBoundary = _interopRequireDefault(require_hashtagBoundary());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var validHashtag = (0, _regexSupplant["default"])(/(#{hashtagBoundary})(#{hashSigns})(?!\uFE0F|\u20E3)(#{hashtagAlphaNumeric}*#{hashtagAlpha}#{hashtagAlphaNumeric}*)/gi, {
    hashtagBoundary: _hashtagBoundary["default"],
    hashSigns: _hashSigns["default"],
    hashtagAlphaNumeric: _hashtagAlphaNumeric["default"],
    hashtagAlpha: _hashtagAlpha["default"]
  });
  var _default = validHashtag;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractHashtagsWithIndices.js
var require_extractHashtagsWithIndices = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_regexp_replace();
  require_es6_regexp_match();
  var _endHashtagMatch = _interopRequireDefault(require_endHashtagMatch());
  var _extractUrlsWithIndices = _interopRequireDefault(require_extractUrlsWithIndices());
  var _hashSigns = _interopRequireDefault(require_hashSigns());
  var _removeOverlappingEntities = _interopRequireDefault(require_removeOverlappingEntities());
  var _validHashtag = _interopRequireDefault(require_validHashtag());
  var extractHashtagsWithIndices = function extractHashtagsWithIndices(text, options) {
    if (!options) {
      options = {
        checkUrlOverlap: true
      };
    }
    if (!text || !text.match(_hashSigns["default"])) {
      return [];
    }
    var tags = [];
    text.replace(_validHashtag["default"], function(match, before, hash, hashText, offset, chunk) {
      var after = chunk.slice(offset + match.length);
      if (after.match(_endHashtagMatch["default"])) {
        return;
      }
      var startPosition = offset + before.length;
      var endPosition = startPosition + hashText.length + 1;
      tags.push({
        hashtag: hashText,
        indices: [startPosition, endPosition]
      });
    });
    if (options.checkUrlOverlap) {
      var urls = (0, _extractUrlsWithIndices["default"])(text);
      if (urls.length > 0) {
        var entities = tags.concat(urls);
        (0, _removeOverlappingEntities["default"])(entities);
        tags = [];
        for (var i = 0;i < entities.length; i++) {
          if (entities[i].hashtag) {
            tags.push(entities[i]);
          }
        }
      }
    }
    return tags;
  };
  var _default = extractHashtagsWithIndices;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/atSigns.js
var require_atSigns = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var atSigns = /[@＠]/;
  var _default = atSigns;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/endMentionMatch.js
var require_endMentionMatch = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _atSigns = _interopRequireDefault(require_atSigns());
  var _latinAccentChars = _interopRequireDefault(require_latinAccentChars());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var endMentionMatch = (0, _regexSupplant["default"])(/^(?:#{atSigns}|[#{latinAccentChars}]|:\/\/)/, {
    atSigns: _atSigns["default"],
    latinAccentChars: _latinAccentChars["default"]
  });
  var _default = endMentionMatch;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validMentionPrecedingChars.js
var require_validMentionPrecedingChars = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validMentionPrecedingChars = /(?:^|[^a-zA-Z0-9_!#$%&*@＠]|(?:^|[^a-zA-Z0-9_+~.-])(?:rt|RT|rT|Rt):?)/;
  var _default = validMentionPrecedingChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validMentionOrList.js
var require_validMentionOrList = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _atSigns = _interopRequireDefault(require_atSigns());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validMentionPrecedingChars = _interopRequireDefault(require_validMentionPrecedingChars());
  var validMentionOrList = (0, _regexSupplant["default"])("(#{validMentionPrecedingChars})" + "(#{atSigns})" + "([a-zA-Z0-9_]{1,20})" + "(/[a-zA-Z][a-zA-Z0-9_-]{0,24})?", {
    validMentionPrecedingChars: _validMentionPrecedingChars["default"],
    atSigns: _atSigns["default"]
  }, "g");
  var _default = validMentionOrList;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractMentionsOrListsWithIndices.js
var require_extractMentionsOrListsWithIndices = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_replace();
  require_es6_regexp_match();
  var _atSigns = _interopRequireDefault(require_atSigns());
  var _endMentionMatch = _interopRequireDefault(require_endMentionMatch());
  var _validMentionOrList = _interopRequireDefault(require_validMentionOrList());
  function _default(text) {
    if (!text || !text.match(_atSigns["default"])) {
      return [];
    }
    var possibleNames = [];
    text.replace(_validMentionOrList["default"], function(match, before, atSign, screenName, slashListname, offset, chunk) {
      var after = chunk.slice(offset + match.length);
      if (!after.match(_endMentionMatch["default"])) {
        slashListname = slashListname || "";
        var startPosition = offset + before.length;
        var endPosition = startPosition + screenName.length + slashListname.length + 1;
        possibleNames.push({
          screenName,
          listSlug: slashListname,
          indices: [startPosition, endPosition]
        });
      }
    });
    return possibleNames;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractEntitiesWithIndices.js
var require_extractEntitiesWithIndices = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractCashtagsWithIndices = _interopRequireDefault(require_extractCashtagsWithIndices());
  var _extractHashtagsWithIndices = _interopRequireDefault(require_extractHashtagsWithIndices());
  var _extractMentionsOrListsWithIndices = _interopRequireDefault(require_extractMentionsOrListsWithIndices());
  var _extractUrlsWithIndices = _interopRequireDefault(require_extractUrlsWithIndices());
  var _removeOverlappingEntities = _interopRequireDefault(require_removeOverlappingEntities());
  function _default(text, options) {
    var entities = (0, _extractUrlsWithIndices["default"])(text, options).concat((0, _extractMentionsOrListsWithIndices["default"])(text)).concat((0, _extractHashtagsWithIndices["default"])(text, {
      checkUrlOverlap: false
    })).concat((0, _extractCashtagsWithIndices["default"])(text));
    if (entities.length == 0) {
      return [];
    }
    (0, _removeOverlappingEntities["default"])(entities);
    return entities;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/lib/clone.js
var require_clone = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  function _default(o) {
    var r = {};
    for (var k in o) {
      if (o.hasOwnProperty(k)) {
        r[k] = o[k];
      }
    }
    return r;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractHtmlAttrsFromOptions.js
var require_extractHtmlAttrsFromOptions = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var BOOLEAN_ATTRIBUTES = {
    disabled: true,
    readonly: true,
    multiple: true,
    checked: true
  };
  var OPTIONS_NOT_ATTRIBUTES = {
    urlClass: true,
    listClass: true,
    usernameClass: true,
    hashtagClass: true,
    cashtagClass: true,
    usernameUrlBase: true,
    listUrlBase: true,
    hashtagUrlBase: true,
    cashtagUrlBase: true,
    usernameUrlBlock: true,
    listUrlBlock: true,
    hashtagUrlBlock: true,
    linkUrlBlock: true,
    usernameIncludeSymbol: true,
    suppressLists: true,
    suppressNoFollow: true,
    targetBlank: true,
    suppressDataScreenName: true,
    urlEntities: true,
    symbolTag: true,
    textWithSymbolTag: true,
    urlTarget: true,
    invisibleTagAttrs: true,
    linkAttributeBlock: true,
    linkTextBlock: true,
    htmlEscapeNonEntities: true
  };
  function _default(options) {
    var htmlAttrs = {};
    for (var k in options) {
      var v = options[k];
      if (OPTIONS_NOT_ATTRIBUTES[k]) {
        continue;
      }
      if (BOOLEAN_ATTRIBUTES[k]) {
        v = v ? k : null;
      }
      if (v == null) {
        continue;
      }
      htmlAttrs[k] = v;
    }
    return htmlAttrs;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/htmlEscape.js
var require_htmlEscape = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_replace();
  var HTML_ENTITIES = {
    "&": "&amp;",
    ">": "&gt;",
    "<": "&lt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  function _default(text) {
    return text && text.replace(/[&"'><]/g, function(character) {
      return HTML_ENTITIES[character];
    });
  }
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.regexp.flags.js
var require_es6_regexp_flags = __commonJS(function() {
  if (require__descriptors() && /./g.flags != "g")
    require__object_dp().f(RegExp.prototype, "flags", {
      configurable: true,
      get: require__flags()
    });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.regexp.to-string.js
var require_es6_regexp_to_string = __commonJS(function() {
  require_es6_regexp_flags();
  var anObject = require__an_object();
  var $flags = require__flags();
  var DESCRIPTORS = require__descriptors();
  var TO_STRING = "toString";
  var $toString = /./[TO_STRING];
  var define = function(fn) {
    require__redefine()(RegExp.prototype, TO_STRING, fn, true);
  };
  if (require__fails()(function() {
    return $toString.call({ source: "a", flags: "b" }) != "/a/b";
  })) {
    define(function toString() {
      var R = anObject(this);
      return "/".concat(R.source, "/", "flags" in R ? R.flags : !DESCRIPTORS && R instanceof RegExp ? $flags.call(R) : undefined);
    });
  } else if ($toString.name != TO_STRING) {
    define(function toString() {
      return $toString.call(this);
    });
  }
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.date.to-string.js
var require_es6_date_to_string = __commonJS(function() {
  var DateProto = Date.prototype;
  var INVALID_DATE = "Invalid Date";
  var TO_STRING = "toString";
  var $toString = DateProto[TO_STRING];
  var getTime = DateProto.getTime;
  if (new Date(NaN) + "" != INVALID_DATE) {
    require__redefine()(DateProto, TO_STRING, function toString() {
      var value = getTime.call(this);
      return value === value ? $toString.call(this) : INVALID_DATE;
    });
  }
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.object.to-string.js
var require_es6_object_to_string = __commonJS(function() {
  var classof = require__classof();
  var test = {};
  test[require__wks()("toStringTag")] = "z";
  if (test + "" != "[object z]") {
    require__redefine()(Object.prototype, "toString", function toString() {
      return "[object " + classof(this) + "]";
    }, true);
  }
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/tagAttrs.js
var require_tagAttrs = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_to_string();
  require_es6_date_to_string();
  require_es6_object_to_string();
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var BOOLEAN_ATTRIBUTES = {
    disabled: true,
    readonly: true,
    multiple: true,
    checked: true
  };
  function _default(attributes) {
    var htmlAttrs = "";
    for (var k in attributes) {
      var v = attributes[k];
      if (BOOLEAN_ATTRIBUTES[k]) {
        v = v ? k : null;
      }
      if (v == null) {
        continue;
      }
      htmlAttrs += " ".concat((0, _htmlEscape["default"])(k), '="').concat((0, _htmlEscape["default"])(v.toString()), '"');
    }
    return htmlAttrs;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/linkToText.js
var require_linkToText = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _stringSupplant = _interopRequireDefault(require_stringSupplant());
  var _tagAttrs = _interopRequireDefault(require_tagAttrs());
  function _default(entity, text, attributes, options) {
    if (!options.suppressNoFollow) {
      attributes.rel = "nofollow";
    }
    if (options.linkAttributeBlock) {
      options.linkAttributeBlock(entity, attributes);
    }
    if (options.linkTextBlock) {
      text = options.linkTextBlock(entity, text);
    }
    var d = {
      text,
      attr: (0, _tagAttrs["default"])(attributes)
    };
    return (0, _stringSupplant["default"])("<a#{attr}>#{text}</a>", d);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/linkToTextWithSymbol.js
var require_linkToTextWithSymbol = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_match();
  var _atSigns = _interopRequireDefault(require_atSigns());
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _linkToText = _interopRequireDefault(require_linkToText());
  function _default(entity, symbol, text, attributes, options) {
    var taggedSymbol = options.symbolTag ? "<".concat(options.symbolTag, ">").concat(symbol, "</").concat(options.symbolTag, ">") : symbol;
    text = (0, _htmlEscape["default"])(text);
    var taggedText = options.textWithSymbolTag ? "<".concat(options.textWithSymbolTag, ">").concat(text, "</").concat(options.textWithSymbolTag, ">") : text;
    if (options.usernameIncludeSymbol || !symbol.match(_atSigns["default"])) {
      return (0, _linkToText["default"])(entity, taggedSymbol + taggedText, attributes, options);
    } else {
      return taggedSymbol + (0, _linkToText["default"])(entity, taggedText, attributes, options);
    }
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/linkToCashtag.js
var require_linkToCashtag = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _clone = _interopRequireDefault(require_clone());
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _linkToTextWithSymbol = _interopRequireDefault(require_linkToTextWithSymbol());
  function _default(entity, text, options) {
    var cashtag = (0, _htmlEscape["default"])(entity.cashtag);
    var attrs = (0, _clone["default"])(options.htmlAttrs || {});
    attrs.href = options.cashtagUrlBase + cashtag;
    attrs.title = "$".concat(cashtag);
    attrs["class"] = options.cashtagClass;
    if (options.targetBlank) {
      attrs.target = "_blank";
    }
    return (0, _linkToTextWithSymbol["default"])(entity, "$", cashtag, attrs, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/rtlChars.js
var require_rtlChars = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var rtlChars = /[\u0600-\u06FF]|[\u0750-\u077F]|[\u0590-\u05FF]|[\uFE70-\uFEFF]/gm;
  var _default = rtlChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/linkToHashtag.js
var require_linkToHashtag = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_match();
  var _clone = _interopRequireDefault(require_clone());
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _rtlChars = _interopRequireDefault(require_rtlChars());
  var _linkToTextWithSymbol = _interopRequireDefault(require_linkToTextWithSymbol());
  function _default(entity, text, options) {
    var hash = text.substring(entity.indices[0], entity.indices[0] + 1);
    var hashtag = (0, _htmlEscape["default"])(entity.hashtag);
    var attrs = (0, _clone["default"])(options.htmlAttrs || {});
    attrs.href = options.hashtagUrlBase + hashtag;
    attrs.title = "#".concat(hashtag);
    attrs["class"] = options.hashtagClass;
    if (hashtag.charAt(0).match(_rtlChars["default"])) {
      attrs["class"] += " rtl";
    }
    if (options.targetBlank) {
      attrs.target = "_blank";
    }
    return (0, _linkToTextWithSymbol["default"])(entity, hash, hashtag, attrs, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/linkTextWithEntity.js
var require_linkTextWithEntity = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_match();
  require_es6_array_index_of();
  require_es6_regexp_replace();
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _stringSupplant = _interopRequireDefault(require_stringSupplant());
  function _default(entity, options) {
    var displayUrl = entity.display_url;
    var expandedUrl = entity.expanded_url;
    var displayUrlSansEllipses = displayUrl.replace(/…/g, "");
    if (expandedUrl.indexOf(displayUrlSansEllipses) != -1) {
      var displayUrlIndex = expandedUrl.indexOf(displayUrlSansEllipses);
      var v = {
        displayUrlSansEllipses,
        beforeDisplayUrl: expandedUrl.substr(0, displayUrlIndex),
        afterDisplayUrl: expandedUrl.substr(displayUrlIndex + displayUrlSansEllipses.length),
        precedingEllipsis: displayUrl.match(/^…/) ? "…" : "",
        followingEllipsis: displayUrl.match(/…$/) ? "…" : ""
      };
      for (var k in v) {
        if (v.hasOwnProperty(k)) {
          v[k] = (0, _htmlEscape["default"])(v[k]);
        }
      }
      v["invisible"] = options.invisibleTagAttrs;
      return (0, _stringSupplant["default"])("<span class='tco-ellipsis'>#{precedingEllipsis}<span #{invisible}>&nbsp;</span></span><span #{invisible}>#{beforeDisplayUrl}</span><span class='js-display-url'>#{displayUrlSansEllipses}</span><span #{invisible}>#{afterDisplayUrl}</span><span class='tco-ellipsis'><span #{invisible}>&nbsp;</span>#{followingEllipsis}</span>", v);
    }
    return displayUrl;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/urlHasProtocol.js
var require_urlHasProtocol = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var urlHasProtocol = /^https?:\/\//i;
  var _default = urlHasProtocol;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/linkToUrl.js
var require_linkToUrl = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_match();
  var _clone = _interopRequireDefault(require_clone());
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _linkToText = _interopRequireDefault(require_linkToText());
  var _linkTextWithEntity = _interopRequireDefault(require_linkTextWithEntity());
  var _urlHasProtocol = _interopRequireDefault(require_urlHasProtocol());
  function _default(entity, text, options) {
    var url = entity.url;
    var displayUrl = url;
    var linkText = (0, _htmlEscape["default"])(displayUrl);
    var urlEntity = options.urlEntities && options.urlEntities[url] || entity;
    if (urlEntity.display_url) {
      linkText = (0, _linkTextWithEntity["default"])(urlEntity, options);
    }
    var attrs = (0, _clone["default"])(options.htmlAttrs || {});
    if (!url.match(_urlHasProtocol["default"])) {
      url = "http://".concat(url);
    }
    attrs.href = url;
    if (options.targetBlank) {
      attrs.target = "_blank";
    }
    if (options.urlClass) {
      attrs["class"] = options.urlClass;
    }
    if (options.urlTarget) {
      attrs.target = options.urlTarget;
    }
    if (!options.title && urlEntity.display_url) {
      attrs.title = urlEntity.expanded_url;
    }
    return (0, _linkToText["default"])(entity, linkText, attrs, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/linkToMentionAndList.js
var require_linkToMentionAndList = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _clone = _interopRequireDefault(require_clone());
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _linkToTextWithSymbol = _interopRequireDefault(require_linkToTextWithSymbol());
  function _default(entity, text, options) {
    var at = text.substring(entity.indices[0], entity.indices[0] + 1);
    var user = (0, _htmlEscape["default"])(entity.screenName);
    var slashListname = (0, _htmlEscape["default"])(entity.listSlug);
    var isList = entity.listSlug && !options.suppressLists;
    var attrs = (0, _clone["default"])(options.htmlAttrs || {});
    attrs["class"] = isList ? options.listClass : options.usernameClass;
    attrs.href = isList ? options.listUrlBase + user + slashListname : options.usernameUrlBase + user;
    if (!isList && !options.suppressDataScreenName) {
      attrs["data-screen-name"] = user;
    }
    if (options.targetBlank) {
      attrs.target = "_blank";
    }
    return (0, _linkToTextWithSymbol["default"])(entity, at, isList ? user + slashListname : user, attrs, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/autoLinkEntities.js
var require_autoLinkEntities = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_array_sort();
  var _clone = _interopRequireDefault(require_clone());
  var _extractHtmlAttrsFromOptions = _interopRequireDefault(require_extractHtmlAttrsFromOptions());
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _linkToCashtag = _interopRequireDefault(require_linkToCashtag());
  var _linkToHashtag = _interopRequireDefault(require_linkToHashtag());
  var _linkToUrl = _interopRequireDefault(require_linkToUrl());
  var _linkToMentionAndList = _interopRequireDefault(require_linkToMentionAndList());
  var DEFAULT_LIST_CLASS = "tweet-url list-slug";
  var DEFAULT_USERNAME_CLASS = "tweet-url username";
  var DEFAULT_HASHTAG_CLASS = "tweet-url hashtag";
  var DEFAULT_CASHTAG_CLASS = "tweet-url cashtag";
  function _default(text, entities, options) {
    var options = (0, _clone["default"])(options || {});
    options.hashtagClass = options.hashtagClass || DEFAULT_HASHTAG_CLASS;
    options.hashtagUrlBase = options.hashtagUrlBase || "https://twitter.com/search?q=%23";
    options.cashtagClass = options.cashtagClass || DEFAULT_CASHTAG_CLASS;
    options.cashtagUrlBase = options.cashtagUrlBase || "https://twitter.com/search?q=%24";
    options.listClass = options.listClass || DEFAULT_LIST_CLASS;
    options.usernameClass = options.usernameClass || DEFAULT_USERNAME_CLASS;
    options.usernameUrlBase = options.usernameUrlBase || "https://twitter.com/";
    options.listUrlBase = options.listUrlBase || "https://twitter.com/";
    options.htmlAttrs = (0, _extractHtmlAttrsFromOptions["default"])(options);
    options.invisibleTagAttrs = options.invisibleTagAttrs || "style='position:absolute;left:-9999px;'";
    var urlEntities, i, len;
    if (options.urlEntities) {
      urlEntities = {};
      for (i = 0, len = options.urlEntities.length;i < len; i++) {
        urlEntities[options.urlEntities[i].url] = options.urlEntities[i];
      }
      options.urlEntities = urlEntities;
    }
    var result = "";
    var beginIndex = 0;
    entities.sort(function(a, b) {
      return a.indices[0] - b.indices[0];
    });
    var nonEntity = options.htmlEscapeNonEntities ? _htmlEscape["default"] : function(text) {
      return text;
    };
    for (var i = 0;i < entities.length; i++) {
      var entity = entities[i];
      result += nonEntity(text.substring(beginIndex, entity.indices[0]));
      if (entity.url) {
        result += (0, _linkToUrl["default"])(entity, text, options);
      } else if (entity.hashtag) {
        result += (0, _linkToHashtag["default"])(entity, text, options);
      } else if (entity.screenName) {
        result += (0, _linkToMentionAndList["default"])(entity, text, options);
      } else if (entity.cashtag) {
        result += (0, _linkToCashtag["default"])(entity, text, options);
      }
      beginIndex = entity.indices[1];
    }
    result += nonEntity(text.substring(beginIndex, text.length));
    return result;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/autoLink.js
var require_autoLink = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractEntitiesWithIndices = _interopRequireDefault(require_extractEntitiesWithIndices());
  var _autoLinkEntities = _interopRequireDefault(require_autoLinkEntities());
  function _default(text, options) {
    var entities = (0, _extractEntitiesWithIndices["default"])(text, {
      extractUrlsWithoutProtocol: false
    });
    return (0, _autoLinkEntities["default"])(text, entities, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/autoLinkCashtags.js
var require_autoLinkCashtags = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _autoLinkEntities = _interopRequireDefault(require_autoLinkEntities());
  var _extractCashtagsWithIndices = _interopRequireDefault(require_extractCashtagsWithIndices());
  function _default(text, options) {
    var entities = (0, _extractCashtagsWithIndices["default"])(text);
    return (0, _autoLinkEntities["default"])(text, entities, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/autoLinkHashtags.js
var require_autoLinkHashtags = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractHashtagsWithIndices = _interopRequireDefault(require_extractHashtagsWithIndices());
  var _autoLinkEntities = _interopRequireDefault(require_autoLinkEntities());
  function _default(text, options) {
    var entities = (0, _extractHashtagsWithIndices["default"])(text);
    return (0, _autoLinkEntities["default"])(text, entities, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/autoLinkUrlsCustom.js
var require_autoLinkUrlsCustom = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _autoLinkEntities = _interopRequireDefault(require_autoLinkEntities());
  var _extractUrlsWithIndices = _interopRequireDefault(require_extractUrlsWithIndices());
  function _default(text, options) {
    var entities = (0, _extractUrlsWithIndices["default"])(text, {
      extractUrlsWithoutProtocol: false
    });
    return (0, _autoLinkEntities["default"])(text, entities, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/autoLinkUsernamesOrLists.js
var require_autoLinkUsernamesOrLists = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractMentionsOrListsWithIndices = _interopRequireDefault(require_extractMentionsOrListsWithIndices());
  var _autoLinkEntities = _interopRequireDefault(require_autoLinkEntities());
  function _default(text, options) {
    var entities = (0, _extractMentionsOrListsWithIndices["default"])(text);
    return (0, _autoLinkEntities["default"])(text, entities, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/lib/convertUnicodeIndices.js
var require_convertUnicodeIndices = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_array_sort();
  var convertUnicodeIndices = function convertUnicodeIndices(text, entities, indicesInUTF16) {
    if (entities.length === 0) {
      return;
    }
    var charIndex = 0;
    var codePointIndex = 0;
    entities.sort(function(a, b) {
      return a.indices[0] - b.indices[0];
    });
    var entityIndex = 0;
    var entity = entities[0];
    while (charIndex < text.length) {
      if (entity.indices[0] === (indicesInUTF16 ? charIndex : codePointIndex)) {
        var len = entity.indices[1] - entity.indices[0];
        entity.indices[0] = indicesInUTF16 ? codePointIndex : charIndex;
        entity.indices[1] = entity.indices[0] + len;
        entityIndex++;
        if (entityIndex === entities.length) {
          break;
        }
        entity = entities[entityIndex];
      }
      var c = text.charCodeAt(charIndex);
      if (c >= 55296 && c <= 56319 && charIndex < text.length - 1) {
        c = text.charCodeAt(charIndex + 1);
        if (c >= 56320 && c <= 57343) {
          charIndex++;
        }
      }
      codePointIndex++;
      charIndex++;
    }
  };
  var _default = convertUnicodeIndices;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/modifyIndicesFromUnicodeToUTF16.js
var require_modifyIndicesFromUnicodeToUTF16 = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _convertUnicodeIndices = _interopRequireDefault(require_convertUnicodeIndices());
  function _default(text, entities) {
    (0, _convertUnicodeIndices["default"])(text, entities, false);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/autoLinkWithJSON.js
var require_autoLinkWithJSON = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _autoLinkEntities = _interopRequireDefault(require_autoLinkEntities());
  var _modifyIndicesFromUnicodeToUTF = _interopRequireDefault(require_modifyIndicesFromUnicodeToUTF16());
  function _default(text, json, options) {
    if (json.user_mentions) {
      for (var i = 0;i < json.user_mentions.length; i++) {
        json.user_mentions[i].screenName = json.user_mentions[i].screen_name;
      }
    }
    if (json.hashtags) {
      for (var i = 0;i < json.hashtags.length; i++) {
        json.hashtags[i].hashtag = json.hashtags[i].text;
      }
    }
    if (json.symbols) {
      for (var i = 0;i < json.symbols.length; i++) {
        json.symbols[i].cashtag = json.symbols[i].text;
      }
    }
    var entities = [];
    for (var key in json) {
      entities = entities.concat(json[key]);
    }
    (0, _modifyIndicesFromUnicodeToUTF["default"])(text, entities);
    return (0, _autoLinkEntities["default"])(text, entities, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/configs.js
var require_configs = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _default = {
    version1: {
      version: 1,
      maxWeightedTweetLength: 140,
      scale: 1,
      defaultWeight: 1,
      transformedURLLength: 23,
      ranges: []
    },
    version2: {
      version: 2,
      maxWeightedTweetLength: 280,
      scale: 100,
      defaultWeight: 200,
      transformedURLLength: 23,
      ranges: [{
        start: 0,
        end: 4351,
        weight: 100
      }, {
        start: 8192,
        end: 8205,
        weight: 100
      }, {
        start: 8208,
        end: 8223,
        weight: 100
      }, {
        start: 8242,
        end: 8247,
        weight: 100
      }]
    },
    version3: {
      version: 3,
      maxWeightedTweetLength: 280,
      scale: 100,
      defaultWeight: 200,
      emojiParsingEnabled: true,
      transformedURLLength: 23,
      ranges: [{
        start: 0,
        end: 4351,
        weight: 100
      }, {
        start: 8192,
        end: 8205,
        weight: 100
      }, {
        start: 8208,
        end: 8223,
        weight: 100
      }, {
        start: 8242,
        end: 8247,
        weight: 100
      }]
    },
    defaults: {
      version: 3,
      maxWeightedTweetLength: 280,
      scale: 100,
      defaultWeight: 200,
      emojiParsingEnabled: true,
      transformedURLLength: 23,
      ranges: [{
        start: 0,
        end: 4351,
        weight: 100
      }, {
        start: 8192,
        end: 8205,
        weight: 100
      }, {
        start: 8208,
        end: 8223,
        weight: 100
      }, {
        start: 8242,
        end: 8247,
        weight: 100
      }]
    }
  };
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/convertUnicodeIndices.js
var require_convertUnicodeIndices2 = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_array_sort();
  function _default(text, entities, indicesInUTF16) {
    if (entities.length == 0) {
      return;
    }
    var charIndex = 0;
    var codePointIndex = 0;
    entities.sort(function(a, b) {
      return a.indices[0] - b.indices[0];
    });
    var entityIndex = 0;
    var entity = entities[0];
    while (charIndex < text.length) {
      if (entity.indices[0] == (indicesInUTF16 ? charIndex : codePointIndex)) {
        var len = entity.indices[1] - entity.indices[0];
        entity.indices[0] = indicesInUTF16 ? codePointIndex : charIndex;
        entity.indices[1] = entity.indices[0] + len;
        entityIndex++;
        if (entityIndex == entities.length) {
          break;
        }
        entity = entities[entityIndex];
      }
      var c = text.charCodeAt(charIndex);
      if (c >= 55296 && c <= 56319 && charIndex < text.length - 1) {
        c = text.charCodeAt(charIndex + 1);
        if (c >= 56320 && c <= 57343) {
          charIndex++;
        }
      }
      codePointIndex++;
      charIndex++;
    }
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractCashtags.js
var require_extractCashtags = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractCashtagsWithIndices = _interopRequireDefault(require_extractCashtagsWithIndices());
  function _default(text) {
    var cashtagsOnly = [], cashtagsWithIndices = (0, _extractCashtagsWithIndices["default"])(text);
    for (var i = 0;i < cashtagsWithIndices.length; i++) {
      cashtagsOnly.push(cashtagsWithIndices[i].cashtag);
    }
    return cashtagsOnly;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractHashtags.js
var require_extractHashtags = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractHashtagsWithIndices = _interopRequireDefault(require_extractHashtagsWithIndices());
  function _default(text) {
    var hashtagsOnly = [];
    var hashtagsWithIndices = (0, _extractHashtagsWithIndices["default"])(text);
    for (var i = 0;i < hashtagsWithIndices.length; i++) {
      hashtagsOnly.push(hashtagsWithIndices[i].hashtag);
    }
    return hashtagsOnly;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractMentionsWithIndices.js
var require_extractMentionsWithIndices = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractMentionsOrListsWithIndices = _interopRequireDefault(require_extractMentionsOrListsWithIndices());
  function _default(text) {
    var mentions = [];
    var mentionOrList;
    var mentionsOrLists = (0, _extractMentionsOrListsWithIndices["default"])(text);
    for (var i = 0;i < mentionsOrLists.length; i++) {
      mentionOrList = mentionsOrLists[i];
      if (mentionOrList.listSlug === "") {
        mentions.push({
          screenName: mentionOrList.screenName,
          indices: mentionOrList.indices
        });
      }
    }
    return mentions;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractMentions.js
var require_extractMentions = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractMentionsWithIndices = _interopRequireDefault(require_extractMentionsWithIndices());
  function _default(text) {
    var screenNamesOnly = [], screenNamesWithIndices = (0, _extractMentionsWithIndices["default"])(text);
    for (var i = 0;i < screenNamesWithIndices.length; i++) {
      var screenName = screenNamesWithIndices[i].screenName;
      screenNamesOnly.push(screenName);
    }
    return screenNamesOnly;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validReply.js
var require_validReply = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _atSigns = _interopRequireDefault(require_atSigns());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _spaces = _interopRequireDefault(require_spaces());
  var validReply = (0, _regexSupplant["default"])(/^(?:#{spaces})*#{atSigns}([a-zA-Z0-9_]{1,20})/, {
    atSigns: _atSigns["default"],
    spaces: _spaces["default"]
  });
  var _default = validReply;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractReplies.js
var require_extractReplies = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_constructor();
  require_es6_regexp_match();
  var _endMentionMatch = _interopRequireDefault(require_endMentionMatch());
  var _validReply = _interopRequireDefault(require_validReply());
  function _default(text) {
    if (!text) {
      return null;
    }
    var possibleScreenName = text.match(_validReply["default"]);
    if (!possibleScreenName || RegExp.rightContext.match(_endMentionMatch["default"])) {
      return null;
    }
    return possibleScreenName[1];
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/extractUrls.js
var require_extractUrls = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractUrlsWithIndices = _interopRequireDefault(require_extractUrlsWithIndices());
  function _default(text, options) {
    var urlsOnly = [];
    var urlsWithIndices = (0, _extractUrlsWithIndices["default"])(text, options);
    for (var i = 0;i < urlsWithIndices.length; i++) {
      urlsOnly.push(urlsWithIndices[i].url);
    }
    return urlsOnly;
  }
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_is-array.js
var require__is_array = __commonJS(function(exports, module) {
  var cof = require__cof();
  module.exports = Array.isArray || function isArray(arg) {
    return cof(arg) == "Array";
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.is-array.js
var require_es6_array_is_array = __commonJS(function() {
  var $export = require__export();
  $export($export.S, "Array", { isArray: require__is_array() });
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/lib/getCharacterWeight.js
var require_getCharacterWeight = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_array_is_array();
  var getCharacterWeight = function getCharacterWeight(ch, options) {
    var { defaultWeight, ranges } = options;
    var weight = defaultWeight;
    var chCodePoint = ch.charCodeAt(0);
    if (Array.isArray(ranges)) {
      for (var i = 0, length = ranges.length;i < length; i++) {
        var currRange = ranges[i];
        if (chCodePoint >= currRange.start && chCodePoint <= currRange.end) {
          weight = currRange.weight;
          break;
        }
      }
    }
    return weight;
  };
  var _default = getCharacterWeight;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/modifyIndicesFromUTF16ToUnicode.js
var require_modifyIndicesFromUTF16ToUnicode = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _convertUnicodeIndices = _interopRequireDefault(require_convertUnicodeIndices());
  function _default(text, entities) {
    (0, _convertUnicodeIndices["default"])(text, entities, true);
  }
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_array-reduce.js
var require__array_reduce = __commonJS(function(exports, module) {
  var aFunction = require__a_function();
  var toObject = require__to_object();
  var IObject = require__iobject();
  var toLength = require__to_length();
  module.exports = function(that, callbackfn, aLen, memo, isRight) {
    aFunction(callbackfn);
    var O = toObject(that);
    var self2 = IObject(O);
    var length = toLength(O.length);
    var index = isRight ? length - 1 : 0;
    var i = isRight ? -1 : 1;
    if (aLen < 2)
      for (;; ) {
        if (index in self2) {
          memo = self2[index];
          index += i;
          break;
        }
        index += i;
        if (isRight ? index < 0 : length <= index) {
          throw TypeError("Reduce of empty array with no initial value");
        }
      }
    for (;isRight ? index >= 0 : length > index; index += i)
      if (index in self2) {
        memo = callbackfn(memo, self2[index], index, O);
      }
    return memo;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.reduce.js
var require_es6_array_reduce = __commonJS(function() {
  var $export = require__export();
  var $reduce = require__array_reduce();
  $export($export.P + $export.F * !require__strict_method()([].reduce, true), "Array", {
    reduce: function reduce(callbackfn) {
      return $reduce(this, callbackfn, arguments.length, arguments[1], false);
    }
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_add-to-unscopables.js
var require__add_to_unscopables = __commonJS(function(exports, module) {
  var UNSCOPABLES = require__wks()("unscopables");
  var ArrayProto = Array.prototype;
  if (ArrayProto[UNSCOPABLES] == undefined)
    require__hide()(ArrayProto, UNSCOPABLES, {});
  module.exports = function(key) {
    ArrayProto[UNSCOPABLES][key] = true;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_iter-step.js
var require__iter_step = __commonJS(function(exports, module) {
  module.exports = function(done, value) {
    return { value, done: !!done };
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_iterators.js
var require__iterators = __commonJS(function(exports, module) {
  module.exports = {};
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-keys.js
var require__object_keys = __commonJS(function(exports, module) {
  var $keys = require__object_keys_internal();
  var enumBugKeys = require__enum_bug_keys();
  module.exports = Object.keys || function keys(O) {
    return $keys(O, enumBugKeys);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-dps.js
var require__object_dps = __commonJS(function(exports, module) {
  var dP = require__object_dp();
  var anObject = require__an_object();
  var getKeys = require__object_keys();
  module.exports = require__descriptors() ? Object.defineProperties : function defineProperties(O, Properties) {
    anObject(O);
    var keys = getKeys(Properties);
    var length = keys.length;
    var i = 0;
    var P;
    while (length > i)
      dP.f(O, P = keys[i++], Properties[P]);
    return O;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_html.js
var require__html = __commonJS(function(exports, module) {
  var document = require__global().document;
  module.exports = document && document.documentElement;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-create.js
var require__object_create = __commonJS(function(exports, module) {
  var anObject = require__an_object();
  var dPs = require__object_dps();
  var enumBugKeys = require__enum_bug_keys();
  var IE_PROTO = require__shared_key()("IE_PROTO");
  var Empty = function() {};
  var PROTOTYPE = "prototype";
  var createDict = function() {
    var iframe = require__dom_create()("iframe");
    var i = enumBugKeys.length;
    var lt = "<";
    var gt = ">";
    var iframeDocument;
    iframe.style.display = "none";
    require__html().appendChild(iframe);
    iframe.src = "javascript:";
    iframeDocument = iframe.contentWindow.document;
    iframeDocument.open();
    iframeDocument.write(lt + "script" + gt + "document.F=Object" + lt + "/script" + gt);
    iframeDocument.close();
    createDict = iframeDocument.F;
    while (i--)
      delete createDict[PROTOTYPE][enumBugKeys[i]];
    return createDict();
  };
  module.exports = Object.create || function create(O, Properties) {
    var result;
    if (O !== null) {
      Empty[PROTOTYPE] = anObject(O);
      result = new Empty;
      Empty[PROTOTYPE] = null;
      result[IE_PROTO] = O;
    } else
      result = createDict();
    return Properties === undefined ? result : dPs(result, Properties);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_set-to-string-tag.js
var require__set_to_string_tag = __commonJS(function(exports, module) {
  var def = require__object_dp().f;
  var has = require__has();
  var TAG = require__wks()("toStringTag");
  module.exports = function(it, tag, stat) {
    if (it && !has(it = stat ? it : it.prototype, TAG))
      def(it, TAG, { configurable: true, value: tag });
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_iter-create.js
var require__iter_create = __commonJS(function(exports, module) {
  var create = require__object_create();
  var descriptor = require__property_desc();
  var setToStringTag = require__set_to_string_tag();
  var IteratorPrototype = {};
  require__hide()(IteratorPrototype, require__wks()("iterator"), function() {
    return this;
  });
  module.exports = function(Constructor, NAME, next) {
    Constructor.prototype = create(IteratorPrototype, { next: descriptor(1, next) });
    setToStringTag(Constructor, NAME + " Iterator");
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-gpo.js
var require__object_gpo = __commonJS(function(exports, module) {
  var has = require__has();
  var toObject = require__to_object();
  var IE_PROTO = require__shared_key()("IE_PROTO");
  var ObjectProto = Object.prototype;
  module.exports = Object.getPrototypeOf || function(O) {
    O = toObject(O);
    if (has(O, IE_PROTO))
      return O[IE_PROTO];
    if (typeof O.constructor == "function" && O instanceof O.constructor) {
      return O.constructor.prototype;
    }
    return O instanceof Object ? ObjectProto : null;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_iter-define.js
var require__iter_define = __commonJS(function(exports, module) {
  var LIBRARY = require__library();
  var $export = require__export();
  var redefine = require__redefine();
  var hide = require__hide();
  var Iterators = require__iterators();
  var $iterCreate = require__iter_create();
  var setToStringTag = require__set_to_string_tag();
  var getPrototypeOf = require__object_gpo();
  var ITERATOR = require__wks()("iterator");
  var BUGGY = !([].keys && ("next" in [].keys()));
  var FF_ITERATOR = "@@iterator";
  var KEYS = "keys";
  var VALUES = "values";
  var returnThis = function() {
    return this;
  };
  module.exports = function(Base, NAME, Constructor, next, DEFAULT, IS_SET, FORCED) {
    $iterCreate(Constructor, NAME, next);
    var getMethod = function(kind) {
      if (!BUGGY && kind in proto)
        return proto[kind];
      switch (kind) {
        case KEYS:
          return function keys() {
            return new Constructor(this, kind);
          };
        case VALUES:
          return function values() {
            return new Constructor(this, kind);
          };
      }
      return function entries() {
        return new Constructor(this, kind);
      };
    };
    var TAG = NAME + " Iterator";
    var DEF_VALUES = DEFAULT == VALUES;
    var VALUES_BUG = false;
    var proto = Base.prototype;
    var $native = proto[ITERATOR] || proto[FF_ITERATOR] || DEFAULT && proto[DEFAULT];
    var $default = $native || getMethod(DEFAULT);
    var $entries = DEFAULT ? !DEF_VALUES ? $default : getMethod("entries") : undefined;
    var $anyNative = NAME == "Array" ? proto.entries || $native : $native;
    var methods, key, IteratorPrototype;
    if ($anyNative) {
      IteratorPrototype = getPrototypeOf($anyNative.call(new Base));
      if (IteratorPrototype !== Object.prototype && IteratorPrototype.next) {
        setToStringTag(IteratorPrototype, TAG, true);
        if (!LIBRARY && typeof IteratorPrototype[ITERATOR] != "function")
          hide(IteratorPrototype, ITERATOR, returnThis);
      }
    }
    if (DEF_VALUES && $native && $native.name !== VALUES) {
      VALUES_BUG = true;
      $default = function values() {
        return $native.call(this);
      };
    }
    if ((!LIBRARY || FORCED) && (BUGGY || VALUES_BUG || !proto[ITERATOR])) {
      hide(proto, ITERATOR, $default);
    }
    Iterators[NAME] = $default;
    Iterators[TAG] = returnThis;
    if (DEFAULT) {
      methods = {
        values: DEF_VALUES ? $default : getMethod(VALUES),
        keys: IS_SET ? $default : getMethod(KEYS),
        entries: $entries
      };
      if (FORCED)
        for (key in methods) {
          if (!(key in proto))
            redefine(proto, key, methods[key]);
        }
      else
        $export($export.P + $export.F * (BUGGY || VALUES_BUG), NAME, methods);
    }
    return methods;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.iterator.js
var require_es6_array_iterator = __commonJS(function(exports, module) {
  var addToUnscopables = require__add_to_unscopables();
  var step = require__iter_step();
  var Iterators = require__iterators();
  var toIObject = require__to_iobject();
  module.exports = require__iter_define()(Array, "Array", function(iterated, kind) {
    this._t = toIObject(iterated);
    this._i = 0;
    this._k = kind;
  }, function() {
    var O = this._t;
    var kind = this._k;
    var index = this._i++;
    if (!O || index >= O.length) {
      this._t = undefined;
      return step(1);
    }
    if (kind == "keys")
      return step(0, index);
    if (kind == "values")
      return step(0, O[index]);
    return step(0, [index, O[index]]);
  }, "values");
  Iterators.Arguments = Iterators.Array;
  addToUnscopables("keys");
  addToUnscopables("values");
  addToUnscopables("entries");
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/web.dom.iterable.js
var require_web_dom_iterable = __commonJS(function() {
  var $iterators = require_es6_array_iterator();
  var getKeys = require__object_keys();
  var redefine = require__redefine();
  var global = require__global();
  var hide = require__hide();
  var Iterators = require__iterators();
  var wks = require__wks();
  var ITERATOR = wks("iterator");
  var TO_STRING_TAG = wks("toStringTag");
  var ArrayValues = Iterators.Array;
  var DOMIterables = {
    CSSRuleList: true,
    CSSStyleDeclaration: false,
    CSSValueList: false,
    ClientRectList: false,
    DOMRectList: false,
    DOMStringList: false,
    DOMTokenList: true,
    DataTransferItemList: false,
    FileList: false,
    HTMLAllCollection: false,
    HTMLCollection: false,
    HTMLFormElement: false,
    HTMLSelectElement: false,
    MediaList: true,
    MimeTypeArray: false,
    NamedNodeMap: false,
    NodeList: true,
    PaintRequestList: false,
    Plugin: false,
    PluginArray: false,
    SVGLengthList: false,
    SVGNumberList: false,
    SVGPathSegList: false,
    SVGPointList: false,
    SVGStringList: false,
    SVGTransformList: false,
    SourceBufferList: false,
    StyleSheetList: true,
    TextTrackCueList: false,
    TextTrackList: false,
    TouchList: false
  };
  for (collections = getKeys(DOMIterables), i = 0;i < collections.length; i++) {
    NAME = collections[i];
    explicit = DOMIterables[NAME];
    Collection = global[NAME];
    proto = Collection && Collection.prototype;
    if (proto) {
      if (!proto[ITERATOR])
        hide(proto, ITERATOR, ArrayValues);
      if (!proto[TO_STRING_TAG])
        hide(proto, TO_STRING_TAG, NAME);
      Iterators[NAME] = ArrayValues;
      if (explicit) {
        for (key in $iterators)
          if (!proto[key])
            redefine(proto, key, $iterators[key], true);
      }
    }
  }
  var NAME;
  var explicit;
  var Collection;
  var proto;
  var key;
  var collections;
  var i;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-sap.js
var require__object_sap = __commonJS(function(exports, module) {
  var $export = require__export();
  var core = require__core();
  var fails = require__fails();
  module.exports = function(KEY, exec) {
    var fn = (core.Object || {})[KEY] || Object[KEY];
    var exp = {};
    exp[KEY] = exec(fn);
    $export($export.S + $export.F * fails(function() {
      fn(1);
    }), "Object", exp);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.object.keys.js
var require_es6_object_keys = __commonJS(function() {
  var toObject = require__to_object();
  var $keys = require__object_keys();
  require__object_sap()("keys", function() {
    return function keys(it) {
      return $keys(toObject(it));
    };
  });
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/invalidChars.js
var require_invalidChars = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _invalidCharsGroup = _interopRequireDefault(require_invalidCharsGroup());
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var invalidChars = (0, _regexSupplant["default"])(/[#{invalidCharsGroup}]/, {
    invalidCharsGroup: _invalidCharsGroup["default"]
  });
  var _default = invalidChars;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/hasInvalidCharacters.js
var require_hasInvalidCharacters = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _invalidChars = _interopRequireDefault(require_invalidChars());
  function _default(text) {
    return _invalidChars["default"].test(text);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twemoji-parser@11.0.2/node_modules/twemoji-parser/dist/lib/regex.js
var require_regex = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = /(?:\ud83d[\udc68\udc69])(?:\ud83c[\udffb-\udfff])?\u200d(?:\u2695\ufe0f|\u2696\ufe0f|\u2708\ufe0f|\ud83c[\udf3e\udf73\udf93\udfa4\udfa8\udfeb\udfed]|\ud83d[\udcbb\udcbc\udd27\udd2c\ude80\ude92]|\ud83e[\uddb0-\uddb3])|(?:\ud83c[\udfcb\udfcc]|\ud83d[\udd74\udd75]|\u26f9)((?:\ud83c[\udffb-\udfff]|\ufe0f)\u200d[\u2640\u2642]\ufe0f)|(?:\ud83c[\udfc3\udfc4\udfca]|\ud83d[\udc6e\udc71\udc73\udc77\udc81\udc82\udc86\udc87\ude45-\ude47\ude4b\ude4d\ude4e\udea3\udeb4-\udeb6]|\ud83e[\udd26\udd35\udd37-\udd39\udd3d\udd3e\uddb8\uddb9\uddd6-\udddd])(?:\ud83c[\udffb-\udfff])?\u200d[\u2640\u2642]\ufe0f|(?:\ud83d\udc68\u200d\u2764\ufe0f\u200d\ud83d\udc8b\u200d\ud83d\udc68|\ud83d\udc68\u200d\ud83d\udc68\u200d\ud83d\udc66\u200d\ud83d\udc66|\ud83d\udc68\u200d\ud83d\udc68\u200d\ud83d\udc67\u200d\ud83d[\udc66\udc67]|\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc66\u200d\ud83d\udc66|\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67\u200d\ud83d[\udc66\udc67]|\ud83d\udc69\u200d\u2764\ufe0f\u200d\ud83d\udc8b\u200d\ud83d[\udc68\udc69]|\ud83d\udc69\u200d\ud83d\udc69\u200d\ud83d\udc66\u200d\ud83d\udc66|\ud83d\udc69\u200d\ud83d\udc69\u200d\ud83d\udc67\u200d\ud83d[\udc66\udc67]|\ud83d\udc68\u200d\u2764\ufe0f\u200d\ud83d\udc68|\ud83d\udc68\u200d\ud83d\udc66\u200d\ud83d\udc66|\ud83d\udc68\u200d\ud83d\udc67\u200d\ud83d[\udc66\udc67]|\ud83d\udc68\u200d\ud83d\udc68\u200d\ud83d[\udc66\udc67]|\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d[\udc66\udc67]|\ud83d\udc69\u200d\u2764\ufe0f\u200d\ud83d[\udc68\udc69]|\ud83d\udc69\u200d\ud83d\udc66\u200d\ud83d\udc66|\ud83d\udc69\u200d\ud83d\udc67\u200d\ud83d[\udc66\udc67]|\ud83d\udc69\u200d\ud83d\udc69\u200d\ud83d[\udc66\udc67]|\ud83c\udff3\ufe0f\u200d\ud83c\udf08|\ud83c\udff4\u200d\u2620\ufe0f|\ud83d\udc41\u200d\ud83d\udde8|\ud83d\udc68\u200d\ud83d[\udc66\udc67]|\ud83d\udc69\u200d\ud83d[\udc66\udc67]|\ud83d\udc6f\u200d\u2640\ufe0f|\ud83d\udc6f\u200d\u2642\ufe0f|\ud83e\udd3c\u200d\u2640\ufe0f|\ud83e\udd3c\u200d\u2642\ufe0f|\ud83e\uddde\u200d\u2640\ufe0f|\ud83e\uddde\u200d\u2642\ufe0f|\ud83e\udddf\u200d\u2640\ufe0f|\ud83e\udddf\u200d\u2642\ufe0f)|[#*0-9]\ufe0f?\u20e3|(?:[©®\u2122\u265f]\ufe0f)|(?:\ud83c[\udc04\udd70\udd71\udd7e\udd7f\ude02\ude1a\ude2f\ude37\udf21\udf24-\udf2c\udf36\udf7d\udf96\udf97\udf99-\udf9b\udf9e\udf9f\udfcd\udfce\udfd4-\udfdf\udff3\udff5\udff7]|\ud83d[\udc3f\udc41\udcfd\udd49\udd4a\udd6f\udd70\udd73\udd76-\udd79\udd87\udd8a-\udd8d\udda5\udda8\uddb1\uddb2\uddbc\uddc2-\uddc4\uddd1-\uddd3\udddc-\uddde\udde1\udde3\udde8\uddef\uddf3\uddfa\udecb\udecd-\udecf\udee0-\udee5\udee9\udef0\udef3]|[\u203c\u2049\u2139\u2194-\u2199\u21a9\u21aa\u231a\u231b\u2328\u23cf\u23ed-\u23ef\u23f1\u23f2\u23f8-\u23fa\u24c2\u25aa\u25ab\u25b6\u25c0\u25fb-\u25fe\u2600-\u2604\u260e\u2611\u2614\u2615\u2618\u2620\u2622\u2623\u2626\u262a\u262e\u262f\u2638-\u263a\u2640\u2642\u2648-\u2653\u2660\u2663\u2665\u2666\u2668\u267b\u267f\u2692-\u2697\u2699\u269b\u269c\u26a0\u26a1\u26aa\u26ab\u26b0\u26b1\u26bd\u26be\u26c4\u26c5\u26c8\u26cf\u26d1\u26d3\u26d4\u26e9\u26ea\u26f0-\u26f5\u26f8\u26fa\u26fd\u2702\u2708\u2709\u270f\u2712\u2714\u2716\u271d\u2721\u2733\u2734\u2744\u2747\u2757\u2763\u2764\u27a1\u2934\u2935\u2b05-\u2b07\u2b1b\u2b1c\u2b50\u2b55\u3030\u303d\u3297\u3299])(?:\ufe0f|(?!\ufe0e))|(?:(?:\ud83c[\udfcb\udfcc]|\ud83d[\udd74\udd75\udd90]|[\u261d\u26f7\u26f9\u270c\u270d])(?:\ufe0f|(?!\ufe0e))|(?:\ud83c[\udf85\udfc2-\udfc4\udfc7\udfca]|\ud83d[\udc42\udc43\udc46-\udc50\udc66-\udc69\udc6e\udc70-\udc78\udc7c\udc81-\udc83\udc85-\udc87\udcaa\udd7a\udd95\udd96\ude45-\ude47\ude4b-\ude4f\udea3\udeb4-\udeb6\udec0\udecc]|\ud83e[\udd18-\udd1c\udd1e\udd1f\udd26\udd30-\udd39\udd3d\udd3e\uddb5\uddb6\uddb8\uddb9\uddd1-\udddd]|[\u270a\u270b]))(?:\ud83c[\udffb-\udfff])?|(?:\ud83c\udff4\udb40\udc67\udb40\udc62\udb40\udc65\udb40\udc6e\udb40\udc67\udb40\udc7f|\ud83c\udff4\udb40\udc67\udb40\udc62\udb40\udc73\udb40\udc63\udb40\udc74\udb40\udc7f|\ud83c\udff4\udb40\udc67\udb40\udc62\udb40\udc77\udb40\udc6c\udb40\udc73\udb40\udc7f|\ud83c\udde6\ud83c[\udde8-\uddec\uddee\uddf1\uddf2\uddf4\uddf6-\uddfa\uddfc\uddfd\uddff]|\ud83c\udde7\ud83c[\udde6\udde7\udde9-\uddef\uddf1-\uddf4\uddf6-\uddf9\uddfb\uddfc\uddfe\uddff]|\ud83c\udde8\ud83c[\udde6\udde8\udde9\uddeb-\uddee\uddf0-\uddf5\uddf7\uddfa-\uddff]|\ud83c\udde9\ud83c[\uddea\uddec\uddef\uddf0\uddf2\uddf4\uddff]|\ud83c\uddea\ud83c[\udde6\udde8\uddea\uddec\udded\uddf7-\uddfa]|\ud83c\uddeb\ud83c[\uddee-\uddf0\uddf2\uddf4\uddf7]|\ud83c\uddec\ud83c[\udde6\udde7\udde9-\uddee\uddf1-\uddf3\uddf5-\uddfa\uddfc\uddfe]|\ud83c\udded\ud83c[\uddf0\uddf2\uddf3\uddf7\uddf9\uddfa]|\ud83c\uddee\ud83c[\udde8-\uddea\uddf1-\uddf4\uddf6-\uddf9]|\ud83c\uddef\ud83c[\uddea\uddf2\uddf4\uddf5]|\ud83c\uddf0\ud83c[\uddea\uddec-\uddee\uddf2\uddf3\uddf5\uddf7\uddfc\uddfe\uddff]|\ud83c\uddf1\ud83c[\udde6-\udde8\uddee\uddf0\uddf7-\uddfb\uddfe]|\ud83c\uddf2\ud83c[\udde6\udde8-\udded\uddf0-\uddff]|\ud83c\uddf3\ud83c[\udde6\udde8\uddea-\uddec\uddee\uddf1\uddf4\uddf5\uddf7\uddfa\uddff]|\ud83c\uddf4\ud83c\uddf2|\ud83c\uddf5\ud83c[\udde6\uddea-\udded\uddf0-\uddf3\uddf7-\uddf9\uddfc\uddfe]|\ud83c\uddf6\ud83c\udde6|\ud83c\uddf7\ud83c[\uddea\uddf4\uddf8\uddfa\uddfc]|\ud83c\uddf8\ud83c[\udde6-\uddea\uddec-\uddf4\uddf7-\uddf9\uddfb\uddfd-\uddff]|\ud83c\uddf9\ud83c[\udde6\udde8\udde9\uddeb-\udded\uddef-\uddf4\uddf7\uddf9\uddfb\uddfc\uddff]|\ud83c\uddfa\ud83c[\udde6\uddec\uddf2\uddf3\uddf8\uddfe\uddff]|\ud83c\uddfb\ud83c[\udde6\udde8\uddea\uddec\uddee\uddf3\uddfa]|\ud83c\uddfc\ud83c[\uddeb\uddf8]|\ud83c\uddfd\ud83c\uddf0|\ud83c\uddfe\ud83c[\uddea\uddf9]|\ud83c\uddff\ud83c[\udde6\uddf2\uddfc]|\ud83c[\udccf\udd8e\udd91-\udd9a\udde6-\uddff\ude01\ude32-\ude36\ude38-\ude3a\ude50\ude51\udf00-\udf20\udf2d-\udf35\udf37-\udf7c\udf7e-\udf84\udf86-\udf93\udfa0-\udfc1\udfc5\udfc6\udfc8\udfc9\udfcf-\udfd3\udfe0-\udff0\udff4\udff8-\udfff]|\ud83d[\udc00-\udc3e\udc40\udc44\udc45\udc51-\udc65\udc6a-\udc6d\udc6f\udc79-\udc7b\udc7d-\udc80\udc84\udc88-\udca9\udcab-\udcfc\udcff-\udd3d\udd4b-\udd4e\udd50-\udd67\udda4\uddfb-\ude44\ude48-\ude4a\ude80-\udea2\udea4-\udeb3\udeb7-\udebf\udec1-\udec5\uded0-\uded2\udeeb\udeec\udef4-\udef9]|\ud83e[\udd10-\udd17\udd1d\udd20-\udd25\udd27-\udd2f\udd3a\udd3c\udd40-\udd45\udd47-\udd70\udd73-\udd76\udd7a\udd7c-\udda2\uddb4\uddb7\uddc0-\uddc2\uddd0\uddde-\uddff]|[\u23e9-\u23ec\u23f0\u23f3\u267e\u26ce\u2705\u2728\u274c\u274e\u2753-\u2755\u2795-\u2797\u27b0\u27bf\ue50a])|\ufe0f/g;
});

// node_modules/.bun/twemoji-parser@11.0.2/node_modules/twemoji-parser/dist/index.js
var require_dist = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.TypeName = undefined;
  exports.parse = parse;
  exports.toCodePoints = toCodePoints;
  var _regex = require_regex();
  var _regex2 = _interopRequireDefault(_regex);
  function _interopRequireDefault(obj) {
    return obj && obj.__esModule ? obj : { default: obj };
  }
  var TypeName = exports.TypeName = "emoji";
  function parse(text, options) {
    var assetType = options && options.assetType ? options.assetType : "svg";
    var getTwemojiUrl = options && options.buildUrl ? options.buildUrl : function(codepoints, assetType) {
      return assetType === "png" ? "https://twemoji.maxcdn.com/2/72x72/" + codepoints + ".png" : "https://twemoji.maxcdn.com/2/svg/" + codepoints + ".svg";
    };
    var entities = [];
    _regex2.default.lastIndex = 0;
    while (true) {
      var result = _regex2.default.exec(text);
      if (!result) {
        break;
      }
      var emojiText = result[0];
      var codepoints = toCodePoints(removeVS16s(emojiText)).join("-");
      entities.push({
        url: codepoints ? getTwemojiUrl(codepoints, assetType) : "",
        indices: [result.index, _regex2.default.lastIndex],
        text: emojiText,
        type: TypeName
      });
    }
    return entities;
  }
  var vs16RegExp = /\uFE0F/g;
  var zeroWidthJoiner = String.fromCharCode(8205);
  var removeVS16s = function removeVS16s(rawEmoji) {
    return rawEmoji.indexOf(zeroWidthJoiner) < 0 ? rawEmoji.replace(vs16RegExp, "") : rawEmoji;
  };
  function toCodePoints(unicodeSurrogates) {
    var points = [];
    var char = 0;
    var previous = 0;
    var i = 0;
    while (i < unicodeSurrogates.length) {
      char = unicodeSurrogates.charCodeAt(i++);
      if (previous) {
        points.push((65536 + (previous - 55296 << 10) + (char - 56320)).toString(16));
        previous = 0;
      } else if (char > 55296 && char <= 56319) {
        previous = char;
      } else {
        points.push(char.toString(16));
      }
    }
    return points;
  }
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/urlHasHttps.js
var require_urlHasHttps = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var urlHasHttps = /^https:\/\//i;
  var _default = urlHasHttps;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/parseTweet.js
var require_parseTweet = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  require_es6_array_reduce();
  require_web_dom_iterable();
  require_es6_array_iterator();
  require_es6_object_to_string();
  require_es6_object_keys();
  var _configs = _interopRequireDefault(require_configs());
  var _extractUrlsWithIndices = _interopRequireDefault(require_extractUrlsWithIndices());
  var _getCharacterWeight = _interopRequireDefault(require_getCharacterWeight());
  var _hasInvalidCharacters = _interopRequireDefault(require_hasInvalidCharacters());
  var _modifyIndicesFromUTF16ToUnicode = _interopRequireDefault(require_modifyIndicesFromUTF16ToUnicode());
  var _twemojiParser = require_dist();
  var _urlHasHttps = _interopRequireDefault(require_urlHasHttps());
  var parseTweet = function parseTweet() {
    var text = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : "";
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : _configs["default"].defaults;
    var mergedOptions = Object.keys(options).length ? options : _configs["default"].defaults;
    var { defaultWeight, emojiParsingEnabled, scale, maxWeightedTweetLength, transformedURLLength } = mergedOptions;
    var normalizedText = typeof String.prototype.normalize === "function" ? text.normalize() : text;
    var urlEntitiesMap = transformEntitiesToHash((0, _extractUrlsWithIndices["default"])(normalizedText));
    var emojiEntitiesMap = emojiParsingEnabled ? transformEntitiesToHash((0, _twemojiParser.parse)(normalizedText)) : [];
    var tweetLength = normalizedText.length;
    var weightedLength = 0;
    var validDisplayIndex = 0;
    var valid = true;
    for (var charIndex = 0;charIndex < tweetLength; charIndex++) {
      if (urlEntitiesMap[charIndex]) {
        var _urlEntitiesMap$charI = urlEntitiesMap[charIndex], { url, indices } = _urlEntitiesMap$charI;
        weightedLength += transformedURLLength * scale;
        charIndex += url.length - 1;
      } else if (emojiParsingEnabled && emojiEntitiesMap[charIndex]) {
        var _emojiEntitiesMap$cha = emojiEntitiesMap[charIndex], { text: emoji, indices: _indices } = _emojiEntitiesMap$cha;
        weightedLength += defaultWeight;
        charIndex += emoji.length - 1;
      } else {
        charIndex += isSurrogatePair(normalizedText, charIndex) ? 1 : 0;
        weightedLength += (0, _getCharacterWeight["default"])(normalizedText.charAt(charIndex), mergedOptions);
      }
      if (valid) {
        valid = !(0, _hasInvalidCharacters["default"])(normalizedText.substring(charIndex, charIndex + 1));
      }
      if (valid && weightedLength <= maxWeightedTweetLength * scale) {
        validDisplayIndex = charIndex;
      }
    }
    weightedLength = weightedLength / scale;
    valid = valid && weightedLength > 0 && weightedLength <= maxWeightedTweetLength;
    var permillage = Math.floor(weightedLength / maxWeightedTweetLength * 1000);
    var normalizationOffset = text.length - normalizedText.length;
    validDisplayIndex += normalizationOffset;
    return {
      weightedLength,
      valid,
      permillage,
      validRangeStart: 0,
      validRangeEnd: validDisplayIndex,
      displayRangeStart: 0,
      displayRangeEnd: text.length > 0 ? text.length - 1 : 0
    };
  };
  var transformEntitiesToHash = function transformEntitiesToHash(entities) {
    return entities.reduce(function(map, entity) {
      map[entity.indices[0]] = entity;
      return map;
    }, {});
  };
  var isSurrogatePair = function isSurrogatePair(text, cIndex) {
    if (cIndex < text.length - 1) {
      var c = text.charCodeAt(cIndex);
      var cNext = text.charCodeAt(cIndex + 1);
      return 55296 <= c && c <= 56319 && 56320 <= cNext && cNext <= 57343;
    }
    return false;
  };
  var _default = parseTweet;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/getTweetLength.js
var require_getTweetLength = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _configs = _interopRequireDefault(require_configs());
  var _extractUrlsWithIndices = _interopRequireDefault(require_extractUrlsWithIndices());
  var _getCharacterWeight = _interopRequireDefault(require_getCharacterWeight());
  var _modifyIndicesFromUTF16ToUnicode = _interopRequireDefault(require_modifyIndicesFromUTF16ToUnicode());
  var _nonBmpCodePairs = _interopRequireDefault(require_nonBmpCodePairs());
  var _parseTweet = _interopRequireDefault(require_parseTweet());
  var _urlHasHttps = _interopRequireDefault(require_urlHasHttps());
  var getTweetLength = function getTweetLength(text) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : _configs["default"].defaults;
    return (0, _parseTweet["default"])(text, options).weightedLength;
  };
  var _default = getTweetLength;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/getUnicodeTextLength.js
var require_getUnicodeTextLength = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_replace();
  var _nonBmpCodePairs = _interopRequireDefault(require_nonBmpCodePairs());
  function _default(text) {
    return text.replace(_nonBmpCodePairs["default"], " ").length;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/splitTags.js
var require_splitTags = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_split();
  function _default(text) {
    var firstSplits = text.split("<"), secondSplits, allSplits = [], split;
    for (var i = 0;i < firstSplits.length; i += 1) {
      split = firstSplits[i];
      if (!split) {
        allSplits.push("");
      } else {
        secondSplits = split.split(">");
        for (var j = 0;j < secondSplits.length; j += 1) {
          allSplits.push(secondSplits[j]);
        }
      }
    }
    return allSplits;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/hitHighlight.js
var require_hitHighlight = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _splitTags = _interopRequireDefault(require_splitTags());
  function _default(text, hits, options) {
    var defaultHighlightTag = "em";
    hits = hits || [];
    options = options || {};
    if (hits.length === 0) {
      return text;
    }
    var tagName = options.tag || defaultHighlightTag, tags = ["<".concat(tagName, ">"), "</".concat(tagName, ">")], chunks = (0, _splitTags["default"])(text), i, j, result = "", chunkIndex = 0, chunk = chunks[0], prevChunksLen = 0, chunkCursor = 0, startInChunk = false, chunkChars = chunk, flatHits = [], index, hit, tag, placed, hitSpot;
    for (i = 0;i < hits.length; i += 1) {
      for (j = 0;j < hits[i].length; j += 1) {
        flatHits.push(hits[i][j]);
      }
    }
    for (index = 0;index < flatHits.length; index += 1) {
      hit = flatHits[index];
      tag = tags[index % 2];
      placed = false;
      while (chunk != null && hit >= prevChunksLen + chunk.length) {
        result += chunkChars.slice(chunkCursor);
        if (startInChunk && hit === prevChunksLen + chunkChars.length) {
          result += tag;
          placed = true;
        }
        if (chunks[chunkIndex + 1]) {
          result += "<".concat(chunks[chunkIndex + 1], ">");
        }
        prevChunksLen += chunkChars.length;
        chunkCursor = 0;
        chunkIndex += 2;
        chunk = chunks[chunkIndex];
        chunkChars = chunk;
        startInChunk = false;
      }
      if (!placed && chunk != null) {
        hitSpot = hit - prevChunksLen;
        result += chunkChars.slice(chunkCursor, hitSpot) + tag;
        chunkCursor = hitSpot;
        if (index % 2 === 0) {
          startInChunk = true;
        } else {
          startInChunk = false;
        }
      } else if (!placed) {
        placed = true;
        result += tag;
      }
    }
    if (chunk != null) {
      if (chunkCursor < chunkChars.length) {
        result += chunkChars.slice(chunkCursor);
      }
      for (index = chunkIndex + 1;index < chunks.length; index += 1) {
        result += index % 2 === 0 ? chunks[index] : "<".concat(chunks[index], ">");
      }
    }
    return result;
  }
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.object.define-properties.js
var require_es6_object_define_properties = __commonJS(function() {
  var $export = require__export();
  $export($export.S + $export.F * !require__descriptors(), "Object", { defineProperties: require__object_dps() });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-gops.js
var require__object_gops = __commonJS(function(exports) {
  exports.f = Object.getOwnPropertySymbols;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_own-keys.js
var require__own_keys = __commonJS(function(exports, module) {
  var gOPN = require__object_gopn();
  var gOPS = require__object_gops();
  var anObject = require__an_object();
  var Reflect2 = require__global().Reflect;
  module.exports = Reflect2 && Reflect2.ownKeys || function ownKeys(it) {
    var keys = gOPN.f(anObject(it));
    var getSymbols = gOPS.f;
    return getSymbols ? keys.concat(getSymbols(it)) : keys;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_create-property.js
var require__create_property = __commonJS(function(exports, module) {
  var $defineProperty = require__object_dp();
  var createDesc = require__property_desc();
  module.exports = function(object, index, value) {
    if (index in object)
      $defineProperty.f(object, index, createDesc(0, value));
    else
      object[index] = value;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es7.object.get-own-property-descriptors.js
var require_es7_object_get_own_property_descriptors = __commonJS(function() {
  var $export = require__export();
  var ownKeys = require__own_keys();
  var toIObject = require__to_iobject();
  var gOPD = require__object_gopd();
  var createProperty = require__create_property();
  $export($export.S, "Object", {
    getOwnPropertyDescriptors: function getOwnPropertyDescriptors(object) {
      var O = toIObject(object);
      var getDesc = gOPD.f;
      var keys = ownKeys(O);
      var result = {};
      var i = 0;
      var key, desc;
      while (keys.length > i) {
        desc = getDesc(O, key = keys[i++]);
        if (desc !== undefined)
          createProperty(result, key, desc);
      }
      return result;
    }
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_array-species-constructor.js
var require__array_species_constructor = __commonJS(function(exports, module) {
  var isObject = require__is_object();
  var isArray = require__is_array();
  var SPECIES = require__wks()("species");
  module.exports = function(original) {
    var C;
    if (isArray(original)) {
      C = original.constructor;
      if (typeof C == "function" && (C === Array || isArray(C.prototype)))
        C = undefined;
      if (isObject(C)) {
        C = C[SPECIES];
        if (C === null)
          C = undefined;
      }
    }
    return C === undefined ? Array : C;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_array-species-create.js
var require__array_species_create = __commonJS(function(exports, module) {
  var speciesConstructor = require__array_species_constructor();
  module.exports = function(original, length) {
    return new (speciesConstructor(original))(length);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_array-methods.js
var require__array_methods = __commonJS(function(exports, module) {
  var ctx = require__ctx();
  var IObject = require__iobject();
  var toObject = require__to_object();
  var toLength = require__to_length();
  var asc = require__array_species_create();
  module.exports = function(TYPE, $create) {
    var IS_MAP = TYPE == 1;
    var IS_FILTER = TYPE == 2;
    var IS_SOME = TYPE == 3;
    var IS_EVERY = TYPE == 4;
    var IS_FIND_INDEX = TYPE == 6;
    var NO_HOLES = TYPE == 5 || IS_FIND_INDEX;
    var create = $create || asc;
    return function($this, callbackfn, that) {
      var O = toObject($this);
      var self2 = IObject(O);
      var f = ctx(callbackfn, that, 3);
      var length = toLength(self2.length);
      var index = 0;
      var result = IS_MAP ? create($this, length) : IS_FILTER ? create($this, 0) : undefined;
      var val, res;
      for (;length > index; index++)
        if (NO_HOLES || index in self2) {
          val = self2[index];
          res = f(val, index, O);
          if (TYPE) {
            if (IS_MAP)
              result[index] = res;
            else if (res)
              switch (TYPE) {
                case 3:
                  return true;
                case 5:
                  return val;
                case 6:
                  return index;
                case 2:
                  result.push(val);
              }
            else if (IS_EVERY)
              return false;
          }
        }
      return IS_FIND_INDEX ? -1 : IS_SOME || IS_EVERY ? IS_EVERY : result;
    };
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.for-each.js
var require_es6_array_for_each = __commonJS(function() {
  var $export = require__export();
  var $forEach = require__array_methods()(0);
  var STRICT = require__strict_method()([].forEach, true);
  $export($export.P + $export.F * !STRICT, "Array", {
    forEach: function forEach(callbackfn) {
      return $forEach(this, callbackfn, arguments[1]);
    }
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.filter.js
var require_es6_array_filter = __commonJS(function() {
  var $export = require__export();
  var $filter = require__array_methods()(2);
  $export($export.P + $export.F * !require__strict_method()([].filter, true), "Array", {
    filter: function filter(callbackfn) {
      return $filter(this, callbackfn, arguments[1]);
    }
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_meta.js
var require__meta = __commonJS(function(exports, module) {
  var META = require__uid()("meta");
  var isObject = require__is_object();
  var has = require__has();
  var setDesc = require__object_dp().f;
  var id = 0;
  var isExtensible = Object.isExtensible || function() {
    return true;
  };
  var FREEZE = !require__fails()(function() {
    return isExtensible(Object.preventExtensions({}));
  });
  var setMeta = function(it) {
    setDesc(it, META, { value: {
      i: "O" + ++id,
      w: {}
    } });
  };
  var fastKey = function(it, create) {
    if (!isObject(it))
      return typeof it == "symbol" ? it : (typeof it == "string" ? "S" : "P") + it;
    if (!has(it, META)) {
      if (!isExtensible(it))
        return "F";
      if (!create)
        return "E";
      setMeta(it);
    }
    return it[META].i;
  };
  var getWeak = function(it, create) {
    if (!has(it, META)) {
      if (!isExtensible(it))
        return true;
      if (!create)
        return false;
      setMeta(it);
    }
    return it[META].w;
  };
  var onFreeze = function(it) {
    if (FREEZE && meta.NEED && isExtensible(it) && !has(it, META))
      setMeta(it);
    return it;
  };
  var meta = module.exports = {
    KEY: META,
    NEED: false,
    fastKey,
    getWeak,
    onFreeze
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_wks-ext.js
var require__wks_ext = __commonJS(function(exports) {
  exports.f = require__wks();
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_wks-define.js
var require__wks_define = __commonJS(function(exports, module) {
  var global = require__global();
  var core = require__core();
  var LIBRARY = require__library();
  var wksExt = require__wks_ext();
  var defineProperty = require__object_dp().f;
  module.exports = function(name) {
    var $Symbol = core.Symbol || (core.Symbol = LIBRARY ? {} : global.Symbol || {});
    if (name.charAt(0) != "_" && !(name in $Symbol))
      defineProperty($Symbol, name, { value: wksExt.f(name) });
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_enum-keys.js
var require__enum_keys = __commonJS(function(exports, module) {
  var getKeys = require__object_keys();
  var gOPS = require__object_gops();
  var pIE = require__object_pie();
  module.exports = function(it) {
    var result = getKeys(it);
    var getSymbols = gOPS.f;
    if (getSymbols) {
      var symbols = getSymbols(it);
      var isEnum = pIE.f;
      var i = 0;
      var key;
      while (symbols.length > i)
        if (isEnum.call(it, key = symbols[i++]))
          result.push(key);
    }
    return result;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_object-gopn-ext.js
var require__object_gopn_ext = __commonJS(function(exports, module) {
  var toIObject = require__to_iobject();
  var gOPN = require__object_gopn().f;
  var toString = {}.toString;
  var windowNames = typeof window == "object" && window && Object.getOwnPropertyNames ? Object.getOwnPropertyNames(window) : [];
  var getWindowNames = function(it) {
    try {
      return gOPN(it);
    } catch (e) {
      return windowNames.slice();
    }
  };
  exports.f = function getOwnPropertyNames(it) {
    return windowNames && toString.call(it) == "[object Window]" ? getWindowNames(it) : gOPN(toIObject(it));
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.symbol.js
var require_es6_symbol = __commonJS(function() {
  var global = require__global();
  var has = require__has();
  var DESCRIPTORS = require__descriptors();
  var $export = require__export();
  var redefine = require__redefine();
  var META = require__meta().KEY;
  var $fails = require__fails();
  var shared = require__shared();
  var setToStringTag = require__set_to_string_tag();
  var uid = require__uid();
  var wks = require__wks();
  var wksExt = require__wks_ext();
  var wksDefine = require__wks_define();
  var enumKeys = require__enum_keys();
  var isArray = require__is_array();
  var anObject = require__an_object();
  var isObject = require__is_object();
  var toObject = require__to_object();
  var toIObject = require__to_iobject();
  var toPrimitive = require__to_primitive();
  var createDesc = require__property_desc();
  var _create = require__object_create();
  var gOPNExt = require__object_gopn_ext();
  var $GOPD = require__object_gopd();
  var $GOPS = require__object_gops();
  var $DP = require__object_dp();
  var $keys = require__object_keys();
  var gOPD = $GOPD.f;
  var dP = $DP.f;
  var gOPN = gOPNExt.f;
  var $Symbol = global.Symbol;
  var $JSON = global.JSON;
  var _stringify = $JSON && $JSON.stringify;
  var PROTOTYPE = "prototype";
  var HIDDEN = wks("_hidden");
  var TO_PRIMITIVE = wks("toPrimitive");
  var isEnum = {}.propertyIsEnumerable;
  var SymbolRegistry = shared("symbol-registry");
  var AllSymbols = shared("symbols");
  var OPSymbols = shared("op-symbols");
  var ObjectProto = Object[PROTOTYPE];
  var USE_NATIVE = typeof $Symbol == "function" && !!$GOPS.f;
  var QObject = global.QObject;
  var setter = !QObject || !QObject[PROTOTYPE] || !QObject[PROTOTYPE].findChild;
  var setSymbolDesc = DESCRIPTORS && $fails(function() {
    return _create(dP({}, "a", {
      get: function() {
        return dP(this, "a", { value: 7 }).a;
      }
    })).a != 7;
  }) ? function(it, key, D) {
    var protoDesc = gOPD(ObjectProto, key);
    if (protoDesc)
      delete ObjectProto[key];
    dP(it, key, D);
    if (protoDesc && it !== ObjectProto)
      dP(ObjectProto, key, protoDesc);
  } : dP;
  var wrap = function(tag) {
    var sym = AllSymbols[tag] = _create($Symbol[PROTOTYPE]);
    sym._k = tag;
    return sym;
  };
  var isSymbol = USE_NATIVE && typeof $Symbol.iterator == "symbol" ? function(it) {
    return typeof it == "symbol";
  } : function(it) {
    return it instanceof $Symbol;
  };
  var $defineProperty = function defineProperty(it, key, D) {
    if (it === ObjectProto)
      $defineProperty(OPSymbols, key, D);
    anObject(it);
    key = toPrimitive(key, true);
    anObject(D);
    if (has(AllSymbols, key)) {
      if (!D.enumerable) {
        if (!has(it, HIDDEN))
          dP(it, HIDDEN, createDesc(1, {}));
        it[HIDDEN][key] = true;
      } else {
        if (has(it, HIDDEN) && it[HIDDEN][key])
          it[HIDDEN][key] = false;
        D = _create(D, { enumerable: createDesc(0, false) });
      }
      return setSymbolDesc(it, key, D);
    }
    return dP(it, key, D);
  };
  var $defineProperties = function defineProperties(it, P) {
    anObject(it);
    var keys = enumKeys(P = toIObject(P));
    var i = 0;
    var l = keys.length;
    var key;
    while (l > i)
      $defineProperty(it, key = keys[i++], P[key]);
    return it;
  };
  var $create = function create(it, P) {
    return P === undefined ? _create(it) : $defineProperties(_create(it), P);
  };
  var $propertyIsEnumerable = function propertyIsEnumerable(key) {
    var E = isEnum.call(this, key = toPrimitive(key, true));
    if (this === ObjectProto && has(AllSymbols, key) && !has(OPSymbols, key))
      return false;
    return E || !has(this, key) || !has(AllSymbols, key) || has(this, HIDDEN) && this[HIDDEN][key] ? E : true;
  };
  var $getOwnPropertyDescriptor = function getOwnPropertyDescriptor(it, key) {
    it = toIObject(it);
    key = toPrimitive(key, true);
    if (it === ObjectProto && has(AllSymbols, key) && !has(OPSymbols, key))
      return;
    var D = gOPD(it, key);
    if (D && has(AllSymbols, key) && !(has(it, HIDDEN) && it[HIDDEN][key]))
      D.enumerable = true;
    return D;
  };
  var $getOwnPropertyNames = function getOwnPropertyNames(it) {
    var names = gOPN(toIObject(it));
    var result = [];
    var i = 0;
    var key;
    while (names.length > i) {
      if (!has(AllSymbols, key = names[i++]) && key != HIDDEN && key != META)
        result.push(key);
    }
    return result;
  };
  var $getOwnPropertySymbols = function getOwnPropertySymbols(it) {
    var IS_OP = it === ObjectProto;
    var names = gOPN(IS_OP ? OPSymbols : toIObject(it));
    var result = [];
    var i = 0;
    var key;
    while (names.length > i) {
      if (has(AllSymbols, key = names[i++]) && (IS_OP ? has(ObjectProto, key) : true))
        result.push(AllSymbols[key]);
    }
    return result;
  };
  if (!USE_NATIVE) {
    $Symbol = function Symbol2() {
      if (this instanceof $Symbol)
        throw TypeError("Symbol is not a constructor!");
      var tag = uid(arguments.length > 0 ? arguments[0] : undefined);
      var $set = function(value) {
        if (this === ObjectProto)
          $set.call(OPSymbols, value);
        if (has(this, HIDDEN) && has(this[HIDDEN], tag))
          this[HIDDEN][tag] = false;
        setSymbolDesc(this, tag, createDesc(1, value));
      };
      if (DESCRIPTORS && setter)
        setSymbolDesc(ObjectProto, tag, { configurable: true, set: $set });
      return wrap(tag);
    };
    redefine($Symbol[PROTOTYPE], "toString", function toString() {
      return this._k;
    });
    $GOPD.f = $getOwnPropertyDescriptor;
    $DP.f = $defineProperty;
    require__object_gopn().f = gOPNExt.f = $getOwnPropertyNames;
    require__object_pie().f = $propertyIsEnumerable;
    $GOPS.f = $getOwnPropertySymbols;
    if (DESCRIPTORS && !require__library()) {
      redefine(ObjectProto, "propertyIsEnumerable", $propertyIsEnumerable, true);
    }
    wksExt.f = function(name) {
      return wrap(wks(name));
    };
  }
  $export($export.G + $export.W + $export.F * !USE_NATIVE, { Symbol: $Symbol });
  for (es6Symbols = "hasInstance,isConcatSpreadable,iterator,match,replace,search,species,split,toPrimitive,toStringTag,unscopables".split(","), j = 0;es6Symbols.length > j; )
    wks(es6Symbols[j++]);
  var es6Symbols;
  var j;
  for (wellKnownSymbols = $keys(wks.store), k = 0;wellKnownSymbols.length > k; )
    wksDefine(wellKnownSymbols[k++]);
  var wellKnownSymbols;
  var k;
  $export($export.S + $export.F * !USE_NATIVE, "Symbol", {
    for: function(key) {
      return has(SymbolRegistry, key += "") ? SymbolRegistry[key] : SymbolRegistry[key] = $Symbol(key);
    },
    keyFor: function keyFor(sym) {
      if (!isSymbol(sym))
        throw TypeError(sym + " is not a symbol!");
      for (var key in SymbolRegistry)
        if (SymbolRegistry[key] === sym)
          return key;
    },
    useSetter: function() {
      setter = true;
    },
    useSimple: function() {
      setter = false;
    }
  });
  $export($export.S + $export.F * !USE_NATIVE, "Object", {
    create: $create,
    defineProperty: $defineProperty,
    defineProperties: $defineProperties,
    getOwnPropertyDescriptor: $getOwnPropertyDescriptor,
    getOwnPropertyNames: $getOwnPropertyNames,
    getOwnPropertySymbols: $getOwnPropertySymbols
  });
  var FAILS_ON_PRIMITIVES = $fails(function() {
    $GOPS.f(1);
  });
  $export($export.S + $export.F * FAILS_ON_PRIMITIVES, "Object", {
    getOwnPropertySymbols: function getOwnPropertySymbols(it) {
      return $GOPS.f(toObject(it));
    }
  });
  $JSON && $export($export.S + $export.F * (!USE_NATIVE || $fails(function() {
    var S = $Symbol();
    return _stringify([S]) != "[null]" || _stringify({ a: S }) != "{}" || _stringify(Object(S)) != "{}";
  })), "JSON", {
    stringify: function stringify(it) {
      var args = [it];
      var i = 1;
      var replacer, $replacer;
      while (arguments.length > i)
        args.push(arguments[i++]);
      $replacer = replacer = args[1];
      if (!isObject(replacer) && it === undefined || isSymbol(it))
        return;
      if (!isArray(replacer))
        replacer = function(key, value) {
          if (typeof $replacer == "function")
            value = $replacer.call(this, key, value);
          if (!isSymbol(value))
            return value;
        };
      args[1] = replacer;
      return _stringify.apply($JSON, args);
    }
  });
  $Symbol[PROTOTYPE][TO_PRIMITIVE] || require__hide()($Symbol[PROTOTYPE], TO_PRIMITIVE, $Symbol[PROTOTYPE].valueOf);
  setToStringTag($Symbol, "Symbol");
  setToStringTag(Math, "Math", true);
  setToStringTag(global.JSON, "JSON", true);
});

// node_modules/.bun/@babel+runtime@7.29.2/node_modules/@babel/runtime/helpers/typeof.js
var require_typeof = __commonJS(function(exports, module) {
  function _typeof(o) {
    "@babel/helpers - typeof";
    return module.exports = _typeof = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(o) {
      return typeof o;
    } : function(o) {
      return o && typeof Symbol == "function" && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
    }, module.exports.__esModule = true, module.exports["default"] = module.exports, _typeof(o);
  }
  module.exports = _typeof, module.exports.__esModule = true, module.exports["default"] = module.exports;
});

// node_modules/.bun/@babel+runtime@7.29.2/node_modules/@babel/runtime/helpers/toPrimitive.js
var require_toPrimitive = __commonJS(function(exports, module) {
  var _typeof = require_typeof()["default"];
  function toPrimitive(t, r) {
    if (_typeof(t) != "object" || !t)
      return t;
    var e = t[Symbol.toPrimitive];
    if (e !== undefined) {
      var i = e.call(t, r || "default");
      if (_typeof(i) != "object")
        return i;
      throw new TypeError("@@toPrimitive must return a primitive value.");
    }
    return (r === "string" ? String : Number)(t);
  }
  module.exports = toPrimitive, module.exports.__esModule = true, module.exports["default"] = module.exports;
});

// node_modules/.bun/@babel+runtime@7.29.2/node_modules/@babel/runtime/helpers/toPropertyKey.js
var require_toPropertyKey = __commonJS(function(exports, module) {
  var _typeof = require_typeof()["default"];
  var toPrimitive = require_toPrimitive();
  function toPropertyKey(t) {
    var i = toPrimitive(t, "string");
    return _typeof(i) == "symbol" ? i : i + "";
  }
  module.exports = toPropertyKey, module.exports.__esModule = true, module.exports["default"] = module.exports;
});

// node_modules/.bun/@babel+runtime@7.29.2/node_modules/@babel/runtime/helpers/defineProperty.js
var require_defineProperty = __commonJS(function(exports, module) {
  var toPropertyKey = require_toPropertyKey();
  function _defineProperty(e, r, t) {
    return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
      value: t,
      enumerable: true,
      configurable: true,
      writable: true
    }) : e[r] = t, e;
  }
  module.exports = _defineProperty, module.exports.__esModule = true, module.exports["default"] = module.exports;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/isInvalidTweet.js
var require_isInvalidTweet = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_object_define_property();
  require_es6_object_define_properties();
  require_es7_object_get_own_property_descriptors();
  require_es6_array_for_each();
  require_es6_array_filter();
  require_es6_symbol();
  require_web_dom_iterable();
  require_es6_array_iterator();
  require_es6_object_to_string();
  require_es6_object_keys();
  var _defineProperty2 = _interopRequireDefault(require_defineProperty());
  var _configs = _interopRequireDefault(require_configs());
  var _getTweetLength = _interopRequireDefault(require_getTweetLength());
  var _hasInvalidCharacters = _interopRequireDefault(require_hasInvalidCharacters());
  function ownKeys(object, enumerableOnly) {
    var keys = Object.keys(object);
    if (Object.getOwnPropertySymbols) {
      var symbols = Object.getOwnPropertySymbols(object);
      if (enumerableOnly)
        symbols = symbols.filter(function(sym) {
          return Object.getOwnPropertyDescriptor(object, sym).enumerable;
        });
      keys.push.apply(keys, symbols);
    }
    return keys;
  }
  function _objectSpread(target) {
    for (var i = 1;i < arguments.length; i++) {
      var source = arguments[i] != null ? arguments[i] : {};
      if (i % 2) {
        ownKeys(source, true).forEach(function(key) {
          (0, _defineProperty2["default"])(target, key, source[key]);
        });
      } else if (Object.getOwnPropertyDescriptors) {
        Object.defineProperties(target, Object.getOwnPropertyDescriptors(source));
      } else {
        ownKeys(source).forEach(function(key) {
          Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
        });
      }
    }
    return target;
  }
  function _default(text) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : _configs["default"].defaults;
    if (!text) {
      return "empty";
    }
    var mergedOptions = _objectSpread({}, _configs["default"].defaults, {}, options);
    var maxLength = mergedOptions.maxWeightedTweetLength;
    if ((0, _getTweetLength["default"])(text, mergedOptions) > maxLength) {
      return "too_long";
    }
    if ((0, _hasInvalidCharacters["default"])(text)) {
      return "invalid_characters";
    }
    return false;
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/isValidHashtag.js
var require_isValidHashtag = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractHashtags = _interopRequireDefault(require_extractHashtags());
  function _default(hashtag) {
    if (!hashtag) {
      return false;
    }
    var extracted = (0, _extractHashtags["default"])(hashtag);
    return extracted.length === 1 && extracted[0] === hashtag.slice(1);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/isValidList.js
var require_isValidList = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_match();
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validMentionOrList = _interopRequireDefault(require_validMentionOrList());
  var VALID_LIST_RE = (0, _regexSupplant["default"])(/^#{validMentionOrList}$/, {
    validMentionOrList: _validMentionOrList["default"]
  });
  function _default(usernameList) {
    var match = usernameList.match(VALID_LIST_RE);
    return !!(match && match[1] == "" && match[4]);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/isValidTweetText.js
var require_isValidTweetText = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _isInvalidTweet = _interopRequireDefault(require_isInvalidTweet());
  function _default(text, options) {
    return !(0, _isInvalidTweet["default"])(text, options);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnreserved.js
var require_validateUrlUnreserved = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlUnreserved = /[a-z\u0400-\u04FF0-9\-._~]/i;
  var _default = validateUrlUnreserved;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlPctEncoded.js
var require_validateUrlPctEncoded = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlPctEncoded = /(?:%[0-9a-f]{2})/i;
  var _default = validateUrlPctEncoded;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlSubDelims.js
var require_validateUrlSubDelims = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlSubDelims = /[!$&'()*+,;=]/i;
  var _default = validateUrlSubDelims;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUserinfo.js
var require_validateUrlUserinfo = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlUnreserved = _interopRequireDefault(require_validateUrlUnreserved());
  var _validateUrlPctEncoded = _interopRequireDefault(require_validateUrlPctEncoded());
  var _validateUrlSubDelims = _interopRequireDefault(require_validateUrlSubDelims());
  var validateUrlUserinfo = (0, _regexSupplant["default"])("(?:" + "#{validateUrlUnreserved}|" + "#{validateUrlPctEncoded}|" + "#{validateUrlSubDelims}|" + ":" + ")*", {
    validateUrlUnreserved: _validateUrlUnreserved["default"],
    validateUrlPctEncoded: _validateUrlPctEncoded["default"],
    validateUrlSubDelims: _validateUrlSubDelims["default"]
  }, "i");
  var _default = validateUrlUserinfo;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlDomainSegment.js
var require_validateUrlDomainSegment = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlDomainSegment = /(?:[a-z0-9](?:[a-z0-9\-]*[a-z0-9])?)/i;
  var _default = validateUrlDomainSegment;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlDomainTld.js
var require_validateUrlDomainTld = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlDomainTld = /(?:[a-z](?:[a-z0-9\-]*[a-z0-9])?)/i;
  var _default = validateUrlDomainTld;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlSubDomainSegment.js
var require_validateUrlSubDomainSegment = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlSubDomainSegment = /(?:[a-z0-9](?:[a-z0-9_\-]*[a-z0-9])?)/i;
  var _default = validateUrlSubDomainSegment;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlDomain.js
var require_validateUrlDomain = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlDomainSegment = _interopRequireDefault(require_validateUrlDomainSegment());
  var _validateUrlDomainTld = _interopRequireDefault(require_validateUrlDomainTld());
  var _validateUrlSubDomainSegment = _interopRequireDefault(require_validateUrlSubDomainSegment());
  var validateUrlDomain = (0, _regexSupplant["default"])(/(?:(?:#{validateUrlSubDomainSegment}\.)*(?:#{validateUrlDomainSegment}\.)#{validateUrlDomainTld})/i, {
    validateUrlSubDomainSegment: _validateUrlSubDomainSegment["default"],
    validateUrlDomainSegment: _validateUrlDomainSegment["default"],
    validateUrlDomainTld: _validateUrlDomainTld["default"]
  });
  var _default = validateUrlDomain;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlDecOctet.js
var require_validateUrlDecOctet = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlDecOctet = /(?:[0-9]|(?:[1-9][0-9])|(?:1[0-9]{2})|(?:2[0-4][0-9])|(?:25[0-5]))/i;
  var _default = validateUrlDecOctet;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlIpv4.js
var require_validateUrlIpv4 = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlDecOctet = _interopRequireDefault(require_validateUrlDecOctet());
  var validateUrlIpv4 = (0, _regexSupplant["default"])(/(?:#{validateUrlDecOctet}(?:\.#{validateUrlDecOctet}){3})/i, {
    validateUrlDecOctet: _validateUrlDecOctet["default"]
  });
  var _default = validateUrlIpv4;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlIpv6.js
var require_validateUrlIpv6 = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlIpv6 = /(?:\[[a-f0-9:\.]+\])/i;
  var _default = validateUrlIpv6;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlIp.js
var require_validateUrlIp = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlIpv = _interopRequireDefault(require_validateUrlIpv4());
  var _validateUrlIpv2 = _interopRequireDefault(require_validateUrlIpv6());
  var validateUrlIp = (0, _regexSupplant["default"])("(?:" + "#{validateUrlIpv4}|" + "#{validateUrlIpv6}" + ")", {
    validateUrlIpv4: _validateUrlIpv["default"],
    validateUrlIpv6: _validateUrlIpv2["default"]
  }, "i");
  var _default = validateUrlIp;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlHost.js
var require_validateUrlHost = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlDomain = _interopRequireDefault(require_validateUrlDomain());
  var _validateUrlIp = _interopRequireDefault(require_validateUrlIp());
  var validateUrlHost = (0, _regexSupplant["default"])("(?:" + "#{validateUrlIp}|" + "#{validateUrlDomain}" + ")", {
    validateUrlIp: _validateUrlIp["default"],
    validateUrlDomain: _validateUrlDomain["default"]
  }, "i");
  var _default = validateUrlHost;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlPort.js
var require_validateUrlPort = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlPort = /[0-9]{1,5}/;
  var _default = validateUrlPort;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlAuthority.js
var require_validateUrlAuthority = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlUserinfo = _interopRequireDefault(require_validateUrlUserinfo());
  var _validateUrlHost = _interopRequireDefault(require_validateUrlHost());
  var _validateUrlPort = _interopRequireDefault(require_validateUrlPort());
  var validateUrlAuthority = (0, _regexSupplant["default"])("(?:(#{validateUrlUserinfo})@)?" + "(#{validateUrlHost})" + "(?::(#{validateUrlPort}))?", {
    validateUrlUserinfo: _validateUrlUserinfo["default"],
    validateUrlHost: _validateUrlHost["default"],
    validateUrlPort: _validateUrlPort["default"]
  }, "i");
  var _default = validateUrlAuthority;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlPchar.js
var require_validateUrlPchar = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlUnreserved = _interopRequireDefault(require_validateUrlUnreserved());
  var _validateUrlPctEncoded = _interopRequireDefault(require_validateUrlPctEncoded());
  var _validateUrlSubDelims = _interopRequireDefault(require_validateUrlSubDelims());
  var validateUrlPchar = (0, _regexSupplant["default"])("(?:" + "#{validateUrlUnreserved}|" + "#{validateUrlPctEncoded}|" + "#{validateUrlSubDelims}|" + "[:|@]" + ")", {
    validateUrlUnreserved: _validateUrlUnreserved["default"],
    validateUrlPctEncoded: _validateUrlPctEncoded["default"],
    validateUrlSubDelims: _validateUrlSubDelims["default"]
  }, "i");
  var _default = validateUrlPchar;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlFragment.js
var require_validateUrlFragment = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlPchar = _interopRequireDefault(require_validateUrlPchar());
  var validateUrlFragment = (0, _regexSupplant["default"])(/(#{validateUrlPchar}|\/|\?)*/i, {
    validateUrlPchar: _validateUrlPchar["default"]
  });
  var _default = validateUrlFragment;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlPath.js
var require_validateUrlPath = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlPchar = _interopRequireDefault(require_validateUrlPchar());
  var validateUrlPath = (0, _regexSupplant["default"])(/(\/#{validateUrlPchar}*)*/i, {
    validateUrlPchar: _validateUrlPchar["default"]
  });
  var _default = validateUrlPath;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlQuery.js
var require_validateUrlQuery = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlPchar = _interopRequireDefault(require_validateUrlPchar());
  var validateUrlQuery = (0, _regexSupplant["default"])(/(#{validateUrlPchar}|\/|\?)*/i, {
    validateUrlPchar: _validateUrlPchar["default"]
  });
  var _default = validateUrlQuery;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlScheme.js
var require_validateUrlScheme = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlScheme = /(?:[a-z][a-z0-9+\-.]*)/i;
  var _default = validateUrlScheme;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnencoded.js
var require_validateUrlUnencoded = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var validateUrlUnencoded = (0, _regexSupplant["default"])("^" + "(?:" + "([^:/?#]+):\\/\\/" + ")?" + "([^/?#]*)" + "([^?#]*)" + "(?:" + "\\?([^#]*)" + ")?" + "(?:" + "#(.*)" + ")?$", "i");
  var _default = validateUrlUnencoded;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnicodeSubDomainSegment.js
var require_validateUrlUnicodeSubDomainSegment = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlUnicodeSubDomainSegment = /(?:(?:[a-z0-9]|[^\u0000-\u007f])(?:(?:[a-z0-9_\-]|[^\u0000-\u007f])*(?:[a-z0-9]|[^\u0000-\u007f]))?)/i;
  var _default = validateUrlUnicodeSubDomainSegment;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnicodeDomainSegment.js
var require_validateUrlUnicodeDomainSegment = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlUnicodeDomainSegment = /(?:(?:[a-z0-9]|[^\u0000-\u007f])(?:(?:[a-z0-9\-]|[^\u0000-\u007f])*(?:[a-z0-9]|[^\u0000-\u007f]))?)/i;
  var _default = validateUrlUnicodeDomainSegment;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnicodeDomainTld.js
var require_validateUrlUnicodeDomainTld = __commonJS(function(exports, module) {
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var validateUrlUnicodeDomainTld = /(?:(?:[a-z]|[^\u0000-\u007f])(?:(?:[a-z0-9\-]|[^\u0000-\u007f])*(?:[a-z0-9]|[^\u0000-\u007f]))?)/i;
  var _default = validateUrlUnicodeDomainTld;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnicodeDomain.js
var require_validateUrlUnicodeDomain = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlUnicodeSubDomainSegment = _interopRequireDefault(require_validateUrlUnicodeSubDomainSegment());
  var _validateUrlUnicodeDomainSegment = _interopRequireDefault(require_validateUrlUnicodeDomainSegment());
  var _validateUrlUnicodeDomainTld = _interopRequireDefault(require_validateUrlUnicodeDomainTld());
  var validateUrlUnicodeDomain = (0, _regexSupplant["default"])(/(?:(?:#{validateUrlUnicodeSubDomainSegment}\.)*(?:#{validateUrlUnicodeDomainSegment}\.)#{validateUrlUnicodeDomainTld})/i, {
    validateUrlUnicodeSubDomainSegment: _validateUrlUnicodeSubDomainSegment["default"],
    validateUrlUnicodeDomainSegment: _validateUrlUnicodeDomainSegment["default"],
    validateUrlUnicodeDomainTld: _validateUrlUnicodeDomainTld["default"]
  });
  var _default = validateUrlUnicodeDomain;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnicodeHost.js
var require_validateUrlUnicodeHost = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlIp = _interopRequireDefault(require_validateUrlIp());
  var _validateUrlUnicodeDomain = _interopRequireDefault(require_validateUrlUnicodeDomain());
  var validateUrlUnicodeHost = (0, _regexSupplant["default"])("(?:" + "#{validateUrlIp}|" + "#{validateUrlUnicodeDomain}" + ")", {
    validateUrlIp: _validateUrlIp["default"],
    validateUrlUnicodeDomain: _validateUrlUnicodeDomain["default"]
  }, "i");
  var _default = validateUrlUnicodeHost;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/validateUrlUnicodeAuthority.js
var require_validateUrlUnicodeAuthority = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _regexSupplant = _interopRequireDefault(require_regexSupplant());
  var _validateUrlUserinfo = _interopRequireDefault(require_validateUrlUserinfo());
  var _validateUrlUnicodeHost = _interopRequireDefault(require_validateUrlUnicodeHost());
  var _validateUrlPort = _interopRequireDefault(require_validateUrlPort());
  var validateUrlUnicodeAuthority = (0, _regexSupplant["default"])("(?:(#{validateUrlUserinfo})@)?" + "(#{validateUrlUnicodeHost})" + "(?::(#{validateUrlPort}))?", {
    validateUrlUserinfo: _validateUrlUserinfo["default"],
    validateUrlUnicodeHost: _validateUrlUnicodeHost["default"],
    validateUrlPort: _validateUrlPort["default"]
  }, "i");
  var _default = validateUrlUnicodeAuthority;
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/isValidUrl.js
var require_isValidUrl = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  require_es6_regexp_constructor();
  require_es6_regexp_match();
  var _validateUrlAuthority = _interopRequireDefault(require_validateUrlAuthority());
  var _validateUrlFragment = _interopRequireDefault(require_validateUrlFragment());
  var _validateUrlPath = _interopRequireDefault(require_validateUrlPath());
  var _validateUrlQuery = _interopRequireDefault(require_validateUrlQuery());
  var _validateUrlScheme = _interopRequireDefault(require_validateUrlScheme());
  var _validateUrlUnencoded = _interopRequireDefault(require_validateUrlUnencoded());
  var _validateUrlUnicodeAuthority = _interopRequireDefault(require_validateUrlUnicodeAuthority());
  function isValidMatch(string, regex, optional) {
    if (!optional) {
      return typeof string === "string" && string.match(regex) && RegExp["$&"] === string;
    }
    return !string || string.match(regex) && RegExp["$&"] === string;
  }
  function _default(url, unicodeDomains, requireProtocol) {
    if (unicodeDomains == null) {
      unicodeDomains = true;
    }
    if (requireProtocol == null) {
      requireProtocol = true;
    }
    if (!url) {
      return false;
    }
    var urlParts = url.match(_validateUrlUnencoded["default"]);
    if (!urlParts || urlParts[0] !== url) {
      return false;
    }
    var scheme = urlParts[1], authority = urlParts[2], path = urlParts[3], query = urlParts[4], fragment = urlParts[5];
    if (!((!requireProtocol || isValidMatch(scheme, _validateUrlScheme["default"]) && scheme.match(/^https?$/i)) && isValidMatch(path, _validateUrlPath["default"]) && isValidMatch(query, _validateUrlQuery["default"], true) && isValidMatch(fragment, _validateUrlFragment["default"], true))) {
      return false;
    }
    return unicodeDomains && isValidMatch(authority, _validateUrlUnicodeAuthority["default"]) || !unicodeDomains && isValidMatch(authority, _validateUrlAuthority["default"]);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/isValidUsername.js
var require_isValidUsername = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = _default;
  var _extractMentions = _interopRequireDefault(require_extractMentions());
  function _default(username) {
    if (!username) {
      return false;
    }
    var extracted = (0, _extractMentions["default"])(username);
    return extracted.length === 1 && extracted[0] === username.slice(1);
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/regexp/index.js
var require_regexp = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _astralLetterAndMarks = _interopRequireDefault(require_astralLetterAndMarks());
  var _astralNumerals = _interopRequireDefault(require_astralNumerals());
  var _atSigns = _interopRequireDefault(require_atSigns());
  var _bmpLetterAndMarks = _interopRequireDefault(require_bmpLetterAndMarks());
  var _bmpNumerals = _interopRequireDefault(require_bmpNumerals());
  var _cashtag = _interopRequireDefault(require_cashtag());
  var _codePoint = _interopRequireDefault(require_codePoint());
  var _cyrillicLettersAndMarks = _interopRequireDefault(require_cyrillicLettersAndMarks());
  var _endHashtagMatch = _interopRequireDefault(require_endHashtagMatch());
  var _endMentionMatch = _interopRequireDefault(require_endMentionMatch());
  var _extractUrl = _interopRequireDefault(require_extractUrl());
  var _hashSigns = _interopRequireDefault(require_hashSigns());
  var _hashtagAlpha = _interopRequireDefault(require_hashtagAlpha());
  var _hashtagAlphaNumeric = _interopRequireDefault(require_hashtagAlphaNumeric());
  var _hashtagBoundary = _interopRequireDefault(require_hashtagBoundary());
  var _hashtagSpecialChars = _interopRequireDefault(require_hashtagSpecialChars());
  var _invalidChars = _interopRequireDefault(require_invalidChars());
  var _invalidCharsGroup = _interopRequireDefault(require_invalidCharsGroup());
  var _invalidDomainChars = _interopRequireDefault(require_invalidDomainChars());
  var _invalidUrlWithoutProtocolPrecedingChars = _interopRequireDefault(require_invalidUrlWithoutProtocolPrecedingChars());
  var _latinAccentChars = _interopRequireDefault(require_latinAccentChars());
  var _nonBmpCodePairs = _interopRequireDefault(require_nonBmpCodePairs());
  var _punct = _interopRequireDefault(require_punct());
  var _rtlChars = _interopRequireDefault(require_rtlChars());
  var _spaces = _interopRequireDefault(require_spaces());
  var _spacesGroup = _interopRequireDefault(require_spacesGroup());
  var _urlHasHttps = _interopRequireDefault(require_urlHasHttps());
  var _urlHasProtocol = _interopRequireDefault(require_urlHasProtocol());
  var _validAsciiDomain = _interopRequireDefault(require_validAsciiDomain());
  var _validateUrlAuthority = _interopRequireDefault(require_validateUrlAuthority());
  var _validateUrlDecOctet = _interopRequireDefault(require_validateUrlDecOctet());
  var _validateUrlDomain = _interopRequireDefault(require_validateUrlDomain());
  var _validateUrlDomainSegment = _interopRequireDefault(require_validateUrlDomainSegment());
  var _validateUrlDomainTld = _interopRequireDefault(require_validateUrlDomainTld());
  var _validateUrlFragment = _interopRequireDefault(require_validateUrlFragment());
  var _validateUrlHost = _interopRequireDefault(require_validateUrlHost());
  var _validateUrlIp = _interopRequireDefault(require_validateUrlIp());
  var _validateUrlIpv = _interopRequireDefault(require_validateUrlIpv4());
  var _validateUrlIpv2 = _interopRequireDefault(require_validateUrlIpv6());
  var _validateUrlPath = _interopRequireDefault(require_validateUrlPath());
  var _validateUrlPchar = _interopRequireDefault(require_validateUrlPchar());
  var _validateUrlPctEncoded = _interopRequireDefault(require_validateUrlPctEncoded());
  var _validateUrlPort = _interopRequireDefault(require_validateUrlPort());
  var _validateUrlQuery = _interopRequireDefault(require_validateUrlQuery());
  var _validateUrlScheme = _interopRequireDefault(require_validateUrlScheme());
  var _validateUrlSubDelims = _interopRequireDefault(require_validateUrlSubDelims());
  var _validateUrlSubDomainSegment = _interopRequireDefault(require_validateUrlSubDomainSegment());
  var _validateUrlUnencoded = _interopRequireDefault(require_validateUrlUnencoded());
  var _validateUrlUnicodeAuthority = _interopRequireDefault(require_validateUrlUnicodeAuthority());
  var _validateUrlUnicodeDomain = _interopRequireDefault(require_validateUrlUnicodeDomain());
  var _validateUrlUnicodeDomainSegment = _interopRequireDefault(require_validateUrlUnicodeDomainSegment());
  var _validateUrlUnicodeDomainTld = _interopRequireDefault(require_validateUrlUnicodeDomainTld());
  var _validateUrlUnicodeHost = _interopRequireDefault(require_validateUrlUnicodeHost());
  var _validateUrlUnicodeSubDomainSegment = _interopRequireDefault(require_validateUrlUnicodeSubDomainSegment());
  var _validateUrlUnreserved = _interopRequireDefault(require_validateUrlUnreserved());
  var _validateUrlUserinfo = _interopRequireDefault(require_validateUrlUserinfo());
  var _validCashtag = _interopRequireDefault(require_validCashtag());
  var _validCCTLD = _interopRequireDefault(require_validCCTLD());
  var _validDomain = _interopRequireDefault(require_validDomain());
  var _validDomainChars = _interopRequireDefault(require_validDomainChars());
  var _validDomainName = _interopRequireDefault(require_validDomainName());
  var _validGeneralUrlPathChars = _interopRequireDefault(require_validGeneralUrlPathChars());
  var _validGTLD = _interopRequireDefault(require_validGTLD());
  var _validHashtag = _interopRequireDefault(require_validHashtag());
  var _validMentionOrList = _interopRequireDefault(require_validMentionOrList());
  var _validMentionPrecedingChars = _interopRequireDefault(require_validMentionPrecedingChars());
  var _validPortNumber = _interopRequireDefault(require_validPortNumber());
  var _validPunycode = _interopRequireDefault(require_validPunycode());
  var _validReply = _interopRequireDefault(require_validReply());
  var _validSubdomain = _interopRequireDefault(require_validSubdomain());
  var _validTcoUrl = _interopRequireDefault(require_validTcoUrl());
  var _validUrlBalancedParens = _interopRequireDefault(require_validUrlBalancedParens());
  var _validUrlPath = _interopRequireDefault(require_validUrlPath());
  var _validUrlPathEndingChars = _interopRequireDefault(require_validUrlPathEndingChars());
  var _validUrlPrecedingChars = _interopRequireDefault(require_validUrlPrecedingChars());
  var _validUrlQueryChars = _interopRequireDefault(require_validUrlQueryChars());
  var _validUrlQueryEndingChars = _interopRequireDefault(require_validUrlQueryEndingChars());
  var _default = {
    astralLetterAndMarks: _astralLetterAndMarks["default"],
    astralNumerals: _astralNumerals["default"],
    atSigns: _atSigns["default"],
    bmpLetterAndMarks: _bmpLetterAndMarks["default"],
    bmpNumerals: _bmpNumerals["default"],
    cashtag: _cashtag["default"],
    codePoint: _codePoint["default"],
    cyrillicLettersAndMarks: _cyrillicLettersAndMarks["default"],
    endHashtagMatch: _endHashtagMatch["default"],
    endMentionMatch: _endMentionMatch["default"],
    extractUrl: _extractUrl["default"],
    hashSigns: _hashSigns["default"],
    hashtagAlpha: _hashtagAlpha["default"],
    hashtagAlphaNumeric: _hashtagAlphaNumeric["default"],
    hashtagBoundary: _hashtagBoundary["default"],
    hashtagSpecialChars: _hashtagSpecialChars["default"],
    invalidChars: _invalidChars["default"],
    invalidCharsGroup: _invalidCharsGroup["default"],
    invalidDomainChars: _invalidDomainChars["default"],
    invalidUrlWithoutProtocolPrecedingChars: _invalidUrlWithoutProtocolPrecedingChars["default"],
    latinAccentChars: _latinAccentChars["default"],
    nonBmpCodePairs: _nonBmpCodePairs["default"],
    punct: _punct["default"],
    rtlChars: _rtlChars["default"],
    spaces: _spaces["default"],
    spacesGroup: _spacesGroup["default"],
    urlHasHttps: _urlHasHttps["default"],
    urlHasProtocol: _urlHasProtocol["default"],
    validAsciiDomain: _validAsciiDomain["default"],
    validateUrlAuthority: _validateUrlAuthority["default"],
    validateUrlDecOctet: _validateUrlDecOctet["default"],
    validateUrlDomain: _validateUrlDomain["default"],
    validateUrlDomainSegment: _validateUrlDomainSegment["default"],
    validateUrlDomainTld: _validateUrlDomainTld["default"],
    validateUrlFragment: _validateUrlFragment["default"],
    validateUrlHost: _validateUrlHost["default"],
    validateUrlIp: _validateUrlIp["default"],
    validateUrlIpv4: _validateUrlIpv["default"],
    validateUrlIpv6: _validateUrlIpv2["default"],
    validateUrlPath: _validateUrlPath["default"],
    validateUrlPchar: _validateUrlPchar["default"],
    validateUrlPctEncoded: _validateUrlPctEncoded["default"],
    validateUrlPort: _validateUrlPort["default"],
    validateUrlQuery: _validateUrlQuery["default"],
    validateUrlScheme: _validateUrlScheme["default"],
    validateUrlSubDelims: _validateUrlSubDelims["default"],
    validateUrlSubDomainSegment: _validateUrlSubDomainSegment["default"],
    validateUrlUnencoded: _validateUrlUnencoded["default"],
    validateUrlUnicodeAuthority: _validateUrlUnicodeAuthority["default"],
    validateUrlUnicodeDomain: _validateUrlUnicodeDomain["default"],
    validateUrlUnicodeDomainSegment: _validateUrlUnicodeDomainSegment["default"],
    validateUrlUnicodeDomainTld: _validateUrlUnicodeDomainTld["default"],
    validateUrlUnicodeHost: _validateUrlUnicodeHost["default"],
    validateUrlUnicodeSubDomainSegment: _validateUrlUnicodeSubDomainSegment["default"],
    validateUrlUnreserved: _validateUrlUnreserved["default"],
    validateUrlUserinfo: _validateUrlUserinfo["default"],
    validCashtag: _validCashtag["default"],
    validCCTLD: _validCCTLD["default"],
    validDomain: _validDomain["default"],
    validDomainChars: _validDomainChars["default"],
    validDomainName: _validDomainName["default"],
    validGeneralUrlPathChars: _validGeneralUrlPathChars["default"],
    validGTLD: _validGTLD["default"],
    validHashtag: _validHashtag["default"],
    validMentionOrList: _validMentionOrList["default"],
    validMentionPrecedingChars: _validMentionPrecedingChars["default"],
    validPortNumber: _validPortNumber["default"],
    validPunycode: _validPunycode["default"],
    validReply: _validReply["default"],
    validSubdomain: _validSubdomain["default"],
    validTcoUrl: _validTcoUrl["default"],
    validUrlBalancedParens: _validUrlBalancedParens["default"],
    validUrlPath: _validUrlPath["default"],
    validUrlPathEndingChars: _validUrlPathEndingChars["default"],
    validUrlPrecedingChars: _validUrlPrecedingChars["default"],
    validUrlQueryChars: _validUrlQueryChars["default"],
    validUrlQueryEndingChars: _validUrlQueryEndingChars["default"]
  };
  exports.default = _default;
  module.exports = exports.default;
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.string.iterator.js
var require_es6_string_iterator = __commonJS(function() {
  var $at = require__string_at()(true);
  require__iter_define()(String, "String", function(iterated) {
    this._t = String(iterated);
    this._i = 0;
  }, function() {
    var O = this._t;
    var index = this._i;
    var point;
    if (index >= O.length)
      return { value: undefined, done: true };
    point = $at(O, index);
    this._i += point.length;
    return { value: point, done: false };
  });
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_iter-call.js
var require__iter_call = __commonJS(function(exports, module) {
  var anObject = require__an_object();
  module.exports = function(iterator, fn, value, entries) {
    try {
      return entries ? fn(anObject(value)[0], value[1]) : fn(value);
    } catch (e) {
      var ret = iterator["return"];
      if (ret !== undefined)
        anObject(ret.call(iterator));
      throw e;
    }
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_is-array-iter.js
var require__is_array_iter = __commonJS(function(exports, module) {
  var Iterators = require__iterators();
  var ITERATOR = require__wks()("iterator");
  var ArrayProto = Array.prototype;
  module.exports = function(it) {
    return it !== undefined && (Iterators.Array === it || ArrayProto[ITERATOR] === it);
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/core.get-iterator-method.js
var require_core_get_iterator_method = __commonJS(function(exports, module) {
  var classof = require__classof();
  var ITERATOR = require__wks()("iterator");
  var Iterators = require__iterators();
  module.exports = require__core().getIteratorMethod = function(it) {
    if (it != null)
      return it[ITERATOR] || it["@@iterator"] || Iterators[classof(it)];
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/_iter-detect.js
var require__iter_detect = __commonJS(function(exports, module) {
  var ITERATOR = require__wks()("iterator");
  var SAFE_CLOSING = false;
  try {
    riter = [7][ITERATOR]();
    riter["return"] = function() {
      SAFE_CLOSING = true;
    };
    Array.from(riter, function() {
      throw 2;
    });
  } catch (e) {}
  var riter;
  module.exports = function(exec, skipClosing) {
    if (!skipClosing && !SAFE_CLOSING)
      return false;
    var safe = false;
    try {
      var arr = [7];
      var iter = arr[ITERATOR]();
      iter.next = function() {
        return { done: safe = true };
      };
      arr[ITERATOR] = function() {
        return iter;
      };
      exec(arr);
    } catch (e) {}
    return safe;
  };
});

// node_modules/.bun/core-js@2.6.12/node_modules/core-js/modules/es6.array.from.js
var require_es6_array_from = __commonJS(function() {
  var ctx = require__ctx();
  var $export = require__export();
  var toObject = require__to_object();
  var call = require__iter_call();
  var isArrayIter = require__is_array_iter();
  var toLength = require__to_length();
  var createProperty = require__create_property();
  var getIterFn = require_core_get_iterator_method();
  $export($export.S + $export.F * !require__iter_detect()(function(iter) {
    Array.from(iter);
  }), "Array", {
    from: function from(arrayLike) {
      var O = toObject(arrayLike);
      var C = typeof this == "function" ? this : Array;
      var aLen = arguments.length;
      var mapfn = aLen > 1 ? arguments[1] : undefined;
      var mapping = mapfn !== undefined;
      var index = 0;
      var iterFn = getIterFn(O);
      var length, result, step, iterator;
      if (mapping)
        mapfn = ctx(mapfn, aLen > 2 ? arguments[2] : undefined, 2);
      if (iterFn != null && !(C == Array && isArrayIter(iterFn))) {
        for (iterator = iterFn.call(O), result = new C;!(step = iterator.next()).done; index++) {
          createProperty(result, index, mapping ? call(iterator, mapfn, [step.value, index], true) : step.value);
        }
      } else {
        length = toLength(O.length);
        for (result = new C(length);length > index; index++) {
          createProperty(result, index, mapping ? mapfn(O[index], index) : O[index]);
        }
      }
      result.length = index;
      return result;
    }
  });
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/standardizeIndices.js
var require_standardizeIndices = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = standardizeIndices;
  require_es6_string_iterator();
  require_es6_array_from();
  var _getUnicodeTextLength = _interopRequireDefault(require_getUnicodeTextLength());
  function standardizeIndices(text, startIndex, endIndex) {
    var totalUnicodeTextLength = (0, _getUnicodeTextLength["default"])(text);
    var encodingDiff = text.length - totalUnicodeTextLength;
    if (encodingDiff > 0) {
      var byCodePair = Array.from(text);
      var beforeText = startIndex === 0 ? "" : byCodePair.slice(0, startIndex).join("");
      var actualText = byCodePair.slice(startIndex, endIndex).join("");
      return [beforeText.length, beforeText.length + actualText.length];
    }
    return [startIndex, endIndex];
  }
  module.exports = exports.default;
});

// node_modules/.bun/twitter-text@3.1.0/node_modules/twitter-text/dist/index.js
var require_dist2 = __commonJS(function(exports, module) {
  var _interopRequireDefault = require_interopRequireDefault();
  require_es6_object_define_property();
  Object.defineProperty(exports, "__esModule", {
    value: true
  });
  exports.default = undefined;
  var _autoLink = _interopRequireDefault(require_autoLink());
  var _autoLinkCashtags = _interopRequireDefault(require_autoLinkCashtags());
  var _autoLinkEntities = _interopRequireDefault(require_autoLinkEntities());
  var _autoLinkHashtags = _interopRequireDefault(require_autoLinkHashtags());
  var _autoLinkUrlsCustom = _interopRequireDefault(require_autoLinkUrlsCustom());
  var _autoLinkUsernamesOrLists = _interopRequireDefault(require_autoLinkUsernamesOrLists());
  var _autoLinkWithJSON = _interopRequireDefault(require_autoLinkWithJSON());
  var _configs = _interopRequireDefault(require_configs());
  var _convertUnicodeIndices = _interopRequireDefault(require_convertUnicodeIndices2());
  var _extractCashtags = _interopRequireDefault(require_extractCashtags());
  var _extractCashtagsWithIndices = _interopRequireDefault(require_extractCashtagsWithIndices());
  var _extractEntitiesWithIndices = _interopRequireDefault(require_extractEntitiesWithIndices());
  var _extractHashtags = _interopRequireDefault(require_extractHashtags());
  var _extractHashtagsWithIndices = _interopRequireDefault(require_extractHashtagsWithIndices());
  var _extractHtmlAttrsFromOptions = _interopRequireDefault(require_extractHtmlAttrsFromOptions());
  var _extractMentions = _interopRequireDefault(require_extractMentions());
  var _extractMentionsOrListsWithIndices = _interopRequireDefault(require_extractMentionsOrListsWithIndices());
  var _extractMentionsWithIndices = _interopRequireDefault(require_extractMentionsWithIndices());
  var _extractReplies = _interopRequireDefault(require_extractReplies());
  var _extractUrls = _interopRequireDefault(require_extractUrls());
  var _extractUrlsWithIndices = _interopRequireDefault(require_extractUrlsWithIndices());
  var _getTweetLength = _interopRequireDefault(require_getTweetLength());
  var _getUnicodeTextLength = _interopRequireDefault(require_getUnicodeTextLength());
  var _hasInvalidCharacters = _interopRequireDefault(require_hasInvalidCharacters());
  var _hitHighlight = _interopRequireDefault(require_hitHighlight());
  var _htmlEscape = _interopRequireDefault(require_htmlEscape());
  var _isInvalidTweet = _interopRequireDefault(require_isInvalidTweet());
  var _isValidHashtag = _interopRequireDefault(require_isValidHashtag());
  var _isValidList = _interopRequireDefault(require_isValidList());
  var _isValidTweetText = _interopRequireDefault(require_isValidTweetText());
  var _isValidUrl = _interopRequireDefault(require_isValidUrl());
  var _isValidUsername = _interopRequireDefault(require_isValidUsername());
  var _linkTextWithEntity = _interopRequireDefault(require_linkTextWithEntity());
  var _linkToCashtag = _interopRequireDefault(require_linkToCashtag());
  var _linkToHashtag = _interopRequireDefault(require_linkToHashtag());
  var _linkToMentionAndList = _interopRequireDefault(require_linkToMentionAndList());
  var _linkToText = _interopRequireDefault(require_linkToText());
  var _linkToTextWithSymbol = _interopRequireDefault(require_linkToTextWithSymbol());
  var _linkToUrl = _interopRequireDefault(require_linkToUrl());
  var _modifyIndicesFromUTF16ToUnicode = _interopRequireDefault(require_modifyIndicesFromUTF16ToUnicode());
  var _modifyIndicesFromUnicodeToUTF = _interopRequireDefault(require_modifyIndicesFromUnicodeToUTF16());
  var _index = _interopRequireDefault(require_regexp());
  var _removeOverlappingEntities = _interopRequireDefault(require_removeOverlappingEntities());
  var _parseTweet = _interopRequireDefault(require_parseTweet());
  var _splitTags = _interopRequireDefault(require_splitTags());
  var _standardizeIndices = _interopRequireDefault(require_standardizeIndices());
  var _tagAttrs = _interopRequireDefault(require_tagAttrs());
  var _default = {
    autoLink: _autoLink["default"],
    autoLinkCashtags: _autoLinkCashtags["default"],
    autoLinkEntities: _autoLinkEntities["default"],
    autoLinkHashtags: _autoLinkHashtags["default"],
    autoLinkUrlsCustom: _autoLinkUrlsCustom["default"],
    autoLinkUsernamesOrLists: _autoLinkUsernamesOrLists["default"],
    autoLinkWithJSON: _autoLinkWithJSON["default"],
    configs: _configs["default"],
    convertUnicodeIndices: _convertUnicodeIndices["default"],
    extractCashtags: _extractCashtags["default"],
    extractCashtagsWithIndices: _extractCashtagsWithIndices["default"],
    extractEntitiesWithIndices: _extractEntitiesWithIndices["default"],
    extractHashtags: _extractHashtags["default"],
    extractHashtagsWithIndices: _extractHashtagsWithIndices["default"],
    extractHtmlAttrsFromOptions: _extractHtmlAttrsFromOptions["default"],
    extractMentions: _extractMentions["default"],
    extractMentionsOrListsWithIndices: _extractMentionsOrListsWithIndices["default"],
    extractMentionsWithIndices: _extractMentionsWithIndices["default"],
    extractReplies: _extractReplies["default"],
    extractUrls: _extractUrls["default"],
    extractUrlsWithIndices: _extractUrlsWithIndices["default"],
    getTweetLength: _getTweetLength["default"],
    getUnicodeTextLength: _getUnicodeTextLength["default"],
    hasInvalidCharacters: _hasInvalidCharacters["default"],
    hitHighlight: _hitHighlight["default"],
    htmlEscape: _htmlEscape["default"],
    isInvalidTweet: _isInvalidTweet["default"],
    isValidHashtag: _isValidHashtag["default"],
    isValidList: _isValidList["default"],
    isValidTweetText: _isValidTweetText["default"],
    isValidUrl: _isValidUrl["default"],
    isValidUsername: _isValidUsername["default"],
    linkTextWithEntity: _linkTextWithEntity["default"],
    linkToCashtag: _linkToCashtag["default"],
    linkToHashtag: _linkToHashtag["default"],
    linkToMentionAndList: _linkToMentionAndList["default"],
    linkToText: _linkToText["default"],
    linkToTextWithSymbol: _linkToTextWithSymbol["default"],
    linkToUrl: _linkToUrl["default"],
    modifyIndicesFromUTF16ToUnicode: _modifyIndicesFromUTF16ToUnicode["default"],
    modifyIndicesFromUnicodeToUTF16: _modifyIndicesFromUnicodeToUTF["default"],
    regexen: _index["default"],
    removeOverlappingEntities: _removeOverlappingEntities["default"],
    parseTweet: _parseTweet["default"],
    splitTags: _splitTags["default"],
    standardizeIndices: _standardizeIndices["default"],
    tagAttrs: _tagAttrs["default"]
  };
  exports.default = _default;
  module.exports = exports.default;
});

// packages/cms-theme-compile/src/safety.ts
import JSZip from "jszip";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  realpathSync,
  writeFileSync
} from "node:fs";
import { dirname, resolve, sep } from "node:path";
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array, separator = "|") {
  return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}

class Cached {
  constructor(getter) {
    this._getter = getter;
    this._value = undefined;
  }
  get value() {
    const getter = this._getter;
    if (getter !== undefined) {
      this._value = getter();
      this._getter = undefined;
    }
    return this._value;
  }
}
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, {
    get() {
      const value = getter();
      assignProp(this, key, value);
      return value;
    },
    enumerable: true,
    configurable: true
  });
}
function putProp(target, key, value) {
  if (key in target)
    assignProp(target, key, value);
  else
    target[key] = value;
}
function mirrorShape(target, source, keys, wrap) {
  const raw = sourceShape(source);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable)
      continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else
      putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc.enumerable)
      continue;
    if (desc.get)
      deferProp(target, key, () => source[key]);
    else
      putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint")
    return value.toString() + "n";
  if (typeof value === "string")
    return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== undefined && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-340282346638528860000000000000000000000, 340282346638528860000000000000000000000],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key])
      keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, {
    shape: newShape,
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({ type: "nonoptional", innerType: value }));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check))
      break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0)
      caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a;
  for (let i = start;i < issues.length; i++) {
    (_a = issues[i]).schema ?? (_a.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config) {
  var _a;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck"))
      (_a = iss).schema ?? (_a.schema = iss.inst);
    else
      iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : undefined;
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__")
      continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str))
    return units;
  let count = units;
  for (let i = 0;i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}
function members(proto, table) {
  for (const key in table) {
    const desc = Object.getOwnPropertyDescriptor(table, key);
    if (desc.get)
      Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else
      defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
function derived(computes, table) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table, key, {
      configurable: true,
      enumerable: true,
      get() {
        return own(this, key, compute(this));
      },
      set(value) {
        own(this, key, value);
      }
    });
  }
  return table;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      return this == null ? fn : own(this, key, fn.bind(this));
    },
    set(value) {
      own(this, key, value);
    }
  });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? undefined : proto;
}
var installing;
var broke = false;
var breaker = {
  configurable: true,
  get() {
    broke = true;
    return;
  }
};
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = undefined;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      Object.defineProperty(this, key, breaker);
      const outer = broke;
      broke = false;
      try {
        const value = compute(this);
        if (broke)
          delete this[key];
        else
          Object.defineProperty(this, key, { configurable: true, writable: true, value });
        broke = broke || outer;
        return value;
      } catch (err) {
        delete this[key];
        broke = broke || outer;
        throw err;
      }
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, value });
    }
  });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto)
    return;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      const desc = { configurable: true, writable: true, enumerable, value: undefined };
      Object.defineProperty(this, key, desc);
      desc.value = make(this);
      Object.defineProperty(this, key, desc);
      return desc.value;
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
    }
  });
}
var CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/core.js
var _a;
var _zodDesc = { value: undefined, enumerable: false };
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition;
      }
      try {
        return new Definition;
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition;
}
function $constructor(name, initializer, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = new Set;
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && new WeakSet;
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = undefined;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    if (initialized) {
      const own = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own;
      while (up && up !== ctorProto)
        up = Object.getPrototypeOf(up);
      const target = up ?? own;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto = _.prototype;
    for (const k in proto) {
      if (!Object.prototype.hasOwnProperty.call(proto, k))
        continue;
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = undefined;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp)
      pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/errors.js
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
var _messageDesc = {
  get: _getMessage,
  set: _setMessage,
  enumerable: true,
  configurable: true
};
var _issuesDesc = { value: undefined, enumerable: false };
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = undefined;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", {
      configurable: true,
      enumerable: false,
      get() {
        const value = () => this.message;
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
        return value;
      },
      set(value) {
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      }
    });
  }
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, undefined, {
  Parent: Error
});
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal)
                curr._errors.push(mapper(issue));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, {
                value: { _errors: [] },
                enumerable: true,
                writable: true,
                configurable: true
              });
            }
            const node = curr[el];
            if (terminal) {
              node._errors.push(mapper(issue));
            }
            curr = node;
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError;
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
      result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
function failure(Err, issues, ctx) {
  let error;
  return {
    success: false,
    get error() {
      if (!error) {
        error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
        issues = undefined;
        ctx = undefined;
      }
      return error;
    },
    set error(e) {
      error = e;
      issues = undefined;
      ctx = undefined;
    }
  };
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = (schema, value, _ctx) => {
  const validator = schema._zod.bag.validator;
  if (validator !== undefined) {
    if (validator(value) !== COMPILE_INVALID)
      return true;
    if (validator.definite === true && _ctx === undefined)
      return false;
  }
  return validateFallback(schema, value, _ctx);
};
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length === 0;
}
var validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length === 0;
};
var _encode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _encodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/regexes.js
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source) {
  return new RegExp(`^${source}$`);
}
var date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var _null = /^null$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== undefined;
};
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a, _b;
  $ZodCheck.init(inst, def);
  if (def.pattern)
    (_a = inst._zod).check ?? (_a.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join(`
`)}
};`);
    return factory(...Object.values(this.closed));
  }
}

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 6,
  patch: 7
};

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const defChecks = inst._zod.def.checks;
  const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      if (payload.memo)
        return payload;
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          attachSchema(payload.issues, currLen, inst);
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
}, {
  get "~standard"() {
    return hide(this, "~standard", standardProps(this));
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  }
});
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return {
    validate: (value) => {
      const ctx = { async: false };
      try {
        const r = inst._zod.run({ value, issues: [] }, ctx);
        if (!(r instanceof Promise))
          return toStandardResult(r, ctx);
      } catch (_) {}
      return validateAsync2(inst, value);
    },
    vendor: "zod",
    version: 1
  };
}
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = def.pattern ?? anyString;
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_) {}
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === undefined)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var URL_BAD_FORMAT = 1;
var URL_UNPARSEABLE = 2;
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function")
      return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function")
        return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
  hostname.lastIndex = 0;
  return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      const url = validateURL(trimmed, def);
      if (url === URL_BAD_FORMAT) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid URL format",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === URL_UNPARSEABLE) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === true) {
        payload.value = stripTabAndNewline(trimmed);
        return;
      }
      if (def.hostname && !urlHostnameOk(url, def.hostname)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid hostname",
          pattern: def.hostname.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      if (def.protocol && !urlProtocolOk(url, def.protocol)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid protocol",
          pattern: def.protocol.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  if (def.length !== undefined && (!Number.isInteger(def.length) || def.length < 1))
    throw new Error(`Invalid nanoid length: ${def.length}`);
  def.pattern ?? (def.pattern = def.length === undefined ? nanoid : nanoidOfLength(def.length));
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value))
    return false;
  return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidIPv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2)
    return false;
  const [address, prefix] = parts;
  if (!prefix)
    return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix)
    return false;
  if (prefixNum < 0 || prefixNum > 128)
    return false;
  return isValidIPv6(address);
}
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidCIDRv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64Charset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64urlCharset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : undefined : undefined;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodNull = /* @__PURE__ */ $constructor("$ZodNull", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _null;
  inst._zod.values = new Set([null]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input === null)
      return payload;
    payload.issues.push({
      expected: "null",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length)
    return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse(payload, ctx);
  };
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
    const proms = [];
    const abortEarly = ctx?.abortEarly;
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
        if (abortEarly && result.issues.length !== 0 && aborted(result))
          break;
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
  capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== undefined && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === undefined) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    allKeys,
    symbolKeys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen))
        break;
      seen = payload.issues.length;
    }
    if (keySet.has(key))
      continue;
    if (key === "__proto__") {
      if (t === "never")
        unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst,
      continue: true
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  const sh = desc?.get ? desc.get.raw : def.shape ?? {};
  if (sh) {
    const get = () => {
      const newSh = { ...sh };
      Object.defineProperty(def, "shape", { value: newSh });
      get.raw = newSh;
      return newSh;
    };
    get.raw = sh;
    Object.defineProperty(def, "shape", { get });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazyInternal(inst, "propValues", (zod) => {
    const shape = zod.def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
          assignProp(propValues, key, new Set);
        }
        for (const v of field.values)
          propValues[key].add(v);
        if (field.optin !== undefined)
          propValues[key].add(undefined);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
    const proms = [];
    const shape = value.shape;
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const key of value.allKeys) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      if (key === "__proto__")
        continue;
      const el = shape[key];
      const optin = el._zod.optin;
      const optout = el._zod.optout;
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
      } else {
        handlePropertyResult(r, payload, key, input, optin, optout);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const memo = globalConfig.memoizer;
  const generateFastpass = (shape) => {
    const normalized = _normalized.value;
    const syms = normalized.symbolKeys;
    const doc = new Doc(["payload", "ctx"], { shape, inst, memo, syms });
    const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    doc.write(`const input = payload.value;`);
    const ids = Object.create(null);
    let counter = 0;
    for (const key of normalized.allKeys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
    for (const key of normalized.allKeys) {
      if (key === "__proto__")
        continue;
      const id = ids[key];
      const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
      const isPresent = `${k} in input`;
      const schema = shape[key];
      const optin = schema?._zod?.optin;
      const isOptionalIn = optin !== undefined;
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(k)};`);
      if (isOptionalIn && isOptionalOut) {
        const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
        doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
        if (optin === "defaulted") {
          doc.write(`newResult[${k}] = ${id}.value;`);
        } else {
          doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
        }
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    return doc.compile();
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== undefined) ? "optional" : undefined);
  defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazyInternal(inst, "values", (zod) => {
    if (zod.def.options.every((o) => o._zod.values)) {
      return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    if (zod.def.options.every((o) => o._zod.pattern)) {
      const patterns = zod.def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
function discriminatorMap(def) {
  const map = new Map;
  for (const option of def.options) {
    const values = option._zod.propValues?.[def.discriminator];
    if (!values || values.size === 0)
      throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
    for (const value of values) {
      if (map.has(value)) {
        if (value !== undefined)
          throw new Error(`Duplicate discriminator value "${String(value)}"`);
        map.set(value, null);
      } else {
        map.set(value, option);
      }
    }
  }
  return map;
}
var $ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
  def.inclusive = false;
  $ZodUnion.init(inst, def);
  const _super = inst._zod.parse;
  defineLazyInternal(inst, "propValues", (zod) => {
    const propValues = {};
    let undefinedCount = 0;
    for (const option of zod.def.options) {
      const pv = option._zod.propValues;
      if (!pv || Object.keys(pv).length === 0)
        throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
      if (pv[zod.def.discriminator]?.has(undefined))
        undefinedCount++;
      for (const [k, v] of Object.entries(pv)) {
        if (!Object.prototype.hasOwnProperty.call(propValues, k)) {
          assignProp(propValues, k, new Set);
        }
        for (const val of v) {
          propValues[k].add(val);
        }
      }
    }
    if (!zod.def.unionFallback && undefinedCount > 1)
      propValues[zod.def.discriminator]?.delete(undefined);
    return propValues;
  });
  def.options.forEach((option, i) => {
    const propShape = rawShape(option._zod.def);
    if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) {
      throw new Error(`Invalid discriminated union option at index "${i}"`);
    }
  });
  const disc = cached(() => discriminatorMap(def));
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isObject(input)) {
      payload.issues.push({
        code: "invalid_type",
        expected: "object",
        input,
        inst
      });
      return payload;
    }
    const value = input?.[def.discriminator];
    const opt = disc.value.get(value);
    if (opt && (value !== undefined || ctx.direction !== "backward")) {
      return opt._zod.run(payload, ctx);
    }
    if (def.unionFallback || ctx.direction === "backward") {
      return _super(payload, ctx);
    }
    payload.issues.push({
      code: "invalid_union",
      errors: [],
      note: "No matching discriminator",
      discriminator: def.discriminator,
      options: Array.from(disc.value.keys()).filter((value) => disc.value.get(value) !== null),
      input,
      path: [def.discriminator],
      inst
    });
    return payload;
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__"))
      delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__")
        continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  const keyIssues = new Map;
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k))
        keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k))
        unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l"))
      result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r"))
      result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length)
      result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k))
        result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result))
      return result;
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values && !def.partial) {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      const recordKeys = new Set;
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          if (key === "__proto__")
            continue;
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          if (outKey === "__proto__")
            continue;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          if (def.mode === "loose") {
            if (key === "__proto__")
              continue;
            payload.value[key] = input[key];
          } else {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          }
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    } else {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      let unrecognized;
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else if (values) {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const outKey = keyResult.value;
        if (outKey === "__proto__")
          continue;
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[outKey] = result.value;
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  defineLazyInternal(inst, "pattern", (zod) => {
    const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
    return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  const values = new Set(def.values);
  inst._zod.values = values;
  defineLazyInternal(inst, "pattern", (zod) => {
    const vals = zod.def.values;
    return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  globalConfig.memoizer?.guard(inst);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? undefined : result.value;
  return payload;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  inst._zod.optout = "optional";
  defineLazyInternal(inst, "values", (zod) => {
    const values = zod.def.innerType._zod.values;
    return values ? new Set([...values, undefined]) : undefined;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === undefined) {
      if (def.innerType._zod.optin !== "defaulted")
        return payload;
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise)
        return result.then((result) => handleOptionalResult(payload, result));
      return handleOptionalResult(payload, result);
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazyInternal(inst, "values", (zod) => {
    return zod.def.innerType._zod.values ? new Set([...zod.def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => {
    const v = zod.def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo)
      payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({
    ...result,
    value: payload.value,
    error: {
      issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
    },
    input: payload.value
  });
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleCatchResult(payload, result, def, ctx));
    }
    return handleCatchResult(payload, result, def, ctx);
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  if (!payload.memo)
    payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/memoizer.js
class $ZodCyclicError extends Error {
  constructor() {
    super(`Cannot parse a reference cycle that closes through a transform`);
    this.name = "ZodCyclicError";
  }
}
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap;
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
function isRecursive(inst, stack, resolve) {
  const cached = recursive.get(inst);
  if (cached !== undefined)
    return cached ? PROVEN : NONE;
  if (stack.has(inst))
    return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve);
      if (answer > result)
        result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable)
        continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
      if (child > answer)
        answer = child;
    }
    return answer;
  };
  const merge = (answer) => {
    if (answer > result)
      result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge(raw ? shape(raw, true) : ASSUMED);
      check(def.catchall);
      break;
    }
    case "array":
      check(def.element);
      break;
    case "tuple":
      for (const el of def.items)
        check(el);
      check(def.rest);
      break;
    case "record":
    case "map":
      check(def.keyType);
      check(def.valueType);
      break;
    case "set":
      check(def.valueType);
      break;
    case "union":
      for (const el of def.options)
        check(el);
      break;
    case "intersection":
      check(def.left);
      check(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check(def.innerType);
      break;
    case "pipe":
      check(def.in);
      check(def.out);
      break;
    case "function":
      check(def.input);
      check(def.output);
      break;
    case "lazy": {
      const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : undefined);
      merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    case "template_literal":
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get)
          continue;
        const value = desc.value;
        if (!value || typeof value !== "object")
          continue;
        if (value._zod)
          check(value);
        else if (Array.isArray(value))
          for (const el of value)
            check(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED)
    recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = new WeakMap;
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
var handoff;
var open = [];
var memo = {
  alloc(_inst, payload, empty) {
    const bucket = handoff;
    if (!bucket)
      return empty;
    handoff = undefined;
    const entry = { value: empty, issues: null };
    bucket.set(payload.value, entry);
    open.push(entry);
    return empty;
  },
  guard(inst) {
    var _a;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value))
          throw new $ZodCyclicError;
        return base(payload, ctx);
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  },
  attach(inst) {
    var _a;
    let isRecursiveInst;
    let rechecked = false;
    let lastCtx;
    let lastBucket;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (isRecursiveInst === undefined) {
          const walked = isRecursive(inst, new Set, false);
          if (walked === NONE) {
            inst._zod.parse = base;
            if (inst._zod.run === wrapped)
              inst._zod.run = base;
            return base(payload, ctx);
          }
          if (walked === PROVEN || rechecked)
            isRecursiveInst = true;
          else
            rechecked = true;
        }
        const input = payload.value;
        if (!isRef(input))
          return base(payload, ctx);
        let state = ctx[STATE];
        if (!state) {
          state = { buckets: new WeakMap, backEdges: undefined };
          ctx[STATE] = state;
        }
        let bucket;
        if (lastCtx === ctx) {
          bucket = lastBucket;
        } else {
          bucket = bucketFor(state, inst);
          lastCtx = ctx;
          lastBucket = bucket;
        }
        const hit = bucket.get(input);
        if (hit) {
          payload.value = hit.value;
          if (hit.issues) {
            if (hit.issues.length)
              payload.issues.push(...cloneIssues(hit.issues));
          } else {
            payload.memo = true;
            state.backEdges ?? (state.backEdges = new WeakSet);
            state.backEdges.add(hit.value);
          }
          return payload;
        }
        handoff = bucket;
        const depth = open.length;
        const result = base(payload, ctx);
        handoff = undefined;
        const entry = open.length > depth ? open.pop() : undefined;
        if (result instanceof Promise) {
          return result.then((r) => {
            if (entry)
              entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
            return r;
          });
        }
        if (entry)
          entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
        return result;
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  }
};
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== undefined && isRef(value) && backEdges.has(value);
}
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/locales/en.js
var error = () => {
  const Sizable = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  };
  const TypeDictionary = {
    nan: "NaN"
  };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue.values.length === 1)
          return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
      case "too_big": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
        const sizing = getSizing(issue.origin);
        if (sizing)
          return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
        const sizing = getSizing(issue.origin);
        if (sizing) {
          return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with")
          return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes")
          return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex")
          return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue.origin}`;
      case "invalid_union":
        if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) {
          const opts = issue.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function en_default() {
  return {
    localeError: error()
  };
}
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/registries.js
var _a2;
class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
  if (def.checks)
    def.checks = [...def.checks];
  return def;
}
function _string(Class, params) {
  return new Class(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _number(Class, params) {
  return new Class(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
function _null2(Class, params) {
  return new Class({
    type: "null",
    ...normalizeParams(params)
  });
}
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
function _trim() {
  return _overwrite((input) => input.trim());
}
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
function _slugify() {
  return _overwrite((input) => slugify(input));
}
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        assignProp(target, key, source[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    sharedDefsExtractedFor: undefined,
    sharedEmitDoneFor: undefined,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: params?.external ?? undefined
  };
}
function handleUnrepresentable(schema, ctx, json, params, message) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message }) : ctx.unrepresentable;
  if (result === "any")
    return false;
  if (result === undefined || result === "throw")
    throw new Error(message);
  Object.assign(json, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = undefined;
  ctx.sharedEmitDoneFor = undefined;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    assignProps(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external)
    return;
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external)
    ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== undefined)
    return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object")
      return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type")
      return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string")
        return;
      if (!types.includes(member))
        types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = new Set(["type", "properties", "required", "additionalProperties"]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === undefined || extra === false || typeof extra !== "object" || extra === null)
    return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members) {
  const objects = [];
  for (const member of members) {
    if (typeof member !== "object" || member.type !== "object")
      return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key))
        return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required = new Set;
  for (const object of objects) {
    for (const key in object.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key))
        continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === undefined)
          continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part)))
          parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object.required ?? [])
      required.add(key);
  }
  const folded = { type: "object", properties };
  if (required.size)
    folded.required = [...required];
  if (objects.every((object) => object.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object of objects) {
      const constraint = undeclaredConstraint(object);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint)))
        constraints.push(constraint);
    }
    if (constraints.length === 1)
      folded.additionalProperties = constraints[0];
    else if (constraints.length > 1)
      folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json) {
  const allOf = json.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2)
    return;
  for (const key of FOLDABLE_KEYS)
    if (key in json)
      return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
    if (Object.keys(union).length !== 1)
      return;
    const rest = allOf.filter((m) => m !== union);
    const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b))
      return;
    folded = { [keyword]: branches };
  }
  if (!folded)
    return;
  delete json.allOf;
  assignProps(json, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        assignProps(schema, refSchema);
      }
      assignProps(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred)
      rewrite();
    if (ctx.intersections.length) {
      const carriers = new Map;
      for (const seen of ctx.seen.values()) {
        for (const json of [seen.schema, seen.def]) {
          const allOf = json?.allOf;
          if (!Array.isArray(allOf))
            continue;
          const existing = carriers.get(allOf);
          if (existing)
            existing.push(json);
          else
            carriers.set(allOf, [json]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json of carriers.get(allOf) ?? [])
          foldIntersection(json);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId)
          delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external)
    ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/json-schema-processors.js
var narrowMin = (agg, key, value) => {
  if (agg[key] === undefined || value > agg[key])
    agg[key] = value;
};
var narrowMax = (agg, key, value) => {
  if (agg[key] === undefined || value < agg[key])
    agg[key] = value;
};
var narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value))
    agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = new Set);
  agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int"))
    agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
};
var contributors = {
  greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
  less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
  multiple_of: (agg, def) => addDivisor(agg, def.value),
  number_format: formatContributor(NUMBER_FORMAT_RANGES),
  bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
  min_length: minContributor,
  max_length: maxContributor,
  length_equals: (agg, def) => narrowBoth(agg, def.length),
  min_size: minContributor,
  max_size: maxContributor,
  size_equals: (agg, def) => narrowBoth(agg, def.size),
  string_format: (agg, def) => {
    setFormat(agg, def.format);
    if (def.pattern)
      addPattern(agg, def.pattern);
    if (def.format === "base64" || def.format === "base64url")
      agg.contentEncoding = def.format;
    if (def.local || def.precision === -1)
      agg.laxFormat = true;
  },
  mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list)
    contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== undefined)
    narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== undefined)
    narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== undefined)
    narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== undefined)
    narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== undefined)
    addDivisor(agg, bag.multipleOf);
  if (bag.format !== undefined) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int"))
      agg.isInt = true;
  }
  if (bag.mime)
    intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? [])
    addPattern(agg, pattern);
  return agg;
}
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
};
var exactPatterns = new Map([
  [base64Charset, base64],
  [base64urlCharset, base64url]
]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time" || laxFormat) {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1)
      json.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json.allOf = [
        ...patternList.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = new Set;
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0)
        divisors.add(Math.abs(divisor));
      else
        handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first, ...rest] = divisors;
    if (first !== undefined)
      json.multipleOf = first;
    if (rest.length)
      json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var nullProcessor = (_schema, ctx, json, _params) => {
  if (ctx.target === "openapi-3.0") {
    json.type = "string";
    json.nullable = true;
    json.enum = [null];
  } else {
    json.type = "null";
  }
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  if (def.values.length === 0) {
    json.not = {};
    return;
  }
  const vals = [];
  for (const val of def.values) {
    if (val === undefined) {
      if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema"))
        return;
    } else if (typeof val === "bigint") {
      if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema"))
        return;
      vals.push(Number(val));
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {} else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
};
var customProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = processSchema(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json.type = "object";
  json.properties = {};
  for (const key in shape) {
    assignProp(json.properties, key, processSchema(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === undefined : field._zod.optout === undefined) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = processSchema(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = processSchema(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => ("allOf" in val) && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
  ctx.intersections.push(allOf);
};
function stringifyKeyNames(bySchema, json, visited) {
  if (json.$ref) {
    if (visited.has(json))
      return json;
    visited.add(json);
    const def = bySchema.get(json)?.def;
    if (!def)
      return json;
    const inlined = stringifyKeyNames(bySchema, def, visited);
    return inlined === def ? json : inlined;
  }
  for (const keyword of ["anyOf", "oneOf"]) {
    const branches = json[keyword];
    if (!Array.isArray(branches))
      continue;
    const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
    if (mapped.some((branch, i) => branch !== branches[i]))
      json = { ...json, [keyword]: mapped };
  }
  const types = Array.isArray(json.type) ? json.type : [json.type];
  const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
  const values = json.enum ?? (json.const !== undefined ? [json.const] : undefined);
  if (!numericType && !values?.some((v) => typeof v === "number"))
    return json;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
  if (rest.enum)
    rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
  else if (typeof rest.const === "number")
    rest.const = String(rest.const);
  if (!numericType)
    return rest;
  rest.type = "string";
  if (!values)
    rest.pattern = (types.includes("number") ? number : integer).source;
  return rest;
}
var pendingRecords = new WeakMap;
function rewriteKeyNames(ctx) {
  const bySchema = new Map;
  for (const entry of ctx.seen.values()) {
    if (entry.def && !bySchema.has(entry.schema))
      bySchema.set(entry.schema, entry);
  }
  const rewrites = new Map;
  for (const record of pendingRecords.get(ctx) ?? []) {
    const seen = ctx.seen.get(record);
    const names = (seen?.def ?? seen?.schema)?.propertyNames;
    if (!names || names === true || rewrites.has(names))
      continue;
    const rewritten = stringifyKeyNames(bySchema, names, new Set);
    if (rewritten !== names)
      rewrites.set(names, rewritten);
  }
  if (!rewrites.size)
    return;
  for (const entry of ctx.seen.values()) {
    for (const carrier of [entry.schema, entry.def]) {
      const rewritten = carrier && rewrites.get(carrier.propertyNames);
      if (rewritten)
        carrier.propertyNames = rewritten;
    }
  }
}
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const patterns = aggregateChecks(keyType).patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = processSchema(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
      let pending = pendingRecords.get(ctx);
      if (!pending) {
        pending = [];
        pendingRecords.set(ctx, pending);
        ctx.deferred.push(() => rewriteKeyNames(ctx));
      }
      pending.push(schema);
    }
    json.additionalProperties = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== undefined;
  if (keyValues && !def.partial && !omittableOnInput) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues.map(String);
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint")
      return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable)
    return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input")
    return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/errors.js
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, {
    configurable: true,
    enumerable: false,
    get() {
      const value = make(this);
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
      return value;
    },
    set(value) {
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
    }
  });
}
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto))
    return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self2) => (mapper) => formatError(self2, mapper));
  _lazyMethod(proto, "flatten", (self2) => (mapper) => flattenError(self2, mapper));
  _lazyMethod(proto, "addIssue", (self2) => (issue) => {
    self2.issues.push(issue);
    self2.message = JSON.stringify(self2.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self2) => (issues) => {
    self2.issues.push(...issues);
    self2.message = JSON.stringify(self2.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", {
    configurable: true,
    enumerable: false,
    get() {
      return this.issues.length === 0;
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, undefined, {
  Parent: Error
});

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/parse.js
var parse2 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
  if (!globalConfig.localeError)
    config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer)
    config({ memoizer: memoizer() });
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  _ensureDefaultLocale();
  $ZodType.init(inst, def);
  inst.def = def;
  inst.type = def.type;
  return inst;
}, {
  check(...chks) {
    const def = this.def;
    return this.clone(mergeDefs(def, {
      checks: [
        ...def.checks ?? [],
        ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
      ]
    }), { parent: true });
  },
  with(...chks) {
    return this.check(...chks);
  },
  clone(def, params) {
    return clone(this, def, params);
  },
  brand() {
    return this;
  },
  register(reg, meta) {
    reg.add(this, meta);
    return this;
  },
  refine(check, params) {
    return this.check(refine(check, params));
  },
  superRefine(refinement, params) {
    return this.check(superRefine(refinement, params));
  },
  overwrite(fn) {
    return this.check(_overwrite(fn));
  },
  optional() {
    return optional(this);
  },
  exactOptional() {
    return exactOptional(this);
  },
  nullable() {
    return nullable(this);
  },
  nullish() {
    return optional(nullable(this));
  },
  nonoptional(params) {
    return nonoptional(this, params);
  },
  array() {
    return array(this);
  },
  or(arg) {
    return union([this, arg]);
  },
  and(arg) {
    return intersection(this, arg);
  },
  transform(tx) {
    return pipe(this, transform(tx));
  },
  default(d) {
    return _default(this, d);
  },
  prefault(d) {
    return prefault(this, d);
  },
  catch(params) {
    return _catch(this, params);
  },
  pipe(target) {
    return pipe(this, target);
  },
  readonly() {
    return readonly(this);
  },
  describe(description) {
    const cl = this.clone();
    globalRegistry.add(cl, { description });
    return cl;
  },
  meta(...args) {
    if (args.length === 0)
      return globalRegistry.get(this);
    const cl = this.clone();
    globalRegistry.add(cl, args[0]);
    return cl;
  },
  isOptional() {
    return this.safeParse(undefined).success;
  },
  isNullable() {
    return this.safeParse(null).success;
  },
  apply(fn, ...args) {
    return args.length === 0 ? fn(this) : fn(this, ...args);
  },
  get "~standard"() {
    return hide(this, "~standard", {
      ...standardProps(this),
      jsonSchema: {
        input: createStandardJSONSchemaMethod(this, "input"),
        output: createStandardJSONSchemaMethod(this, "output")
      }
    });
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  },
  parse: function _parse(data, params) {
    return parse2(this, data, params, { callee: _parse });
  },
  parseAsync: async function _parseAsync(data, params) {
    return await parseAsync(this, data, params, { callee: _parseAsync });
  },
  safeParse(data, params) {
    return safeParse(this, data, params);
  },
  async safeParseAsync(data, params) {
    return safeParseAsync(this, data, params);
  },
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(value) {
    own(this, "spa", value);
  },
  validate(data, params) {
    return validate(this, data, params);
  },
  validateAsync(data, params) {
    return validateAsync(this, data, params);
  },
  encode: function _encode(data, params) {
    return encode(this, data, params, { callee: _encode });
  },
  decode: function _decode(data, params) {
    return decode(this, data, params, { callee: _decode });
  },
  encodeAsync: async function _encodeAsync(data, params) {
    return await encodeAsync(this, data, params, { callee: _encodeAsync });
  },
  decodeAsync: async function _decodeAsync(data, params) {
    return await decodeAsync(this, data, params, { callee: _decodeAsync });
  },
  safeEncode(data, params) {
    return safeEncode(this, data, params);
  },
  safeDecode(data, params) {
    return safeDecode(this, data, params);
  },
  async safeEncodeAsync(data, params) {
    return safeEncodeAsync(this, data, params);
  },
  async safeDecodeAsync(data, params) {
    return safeDecodeAsync(this, data, params);
  },
  toJSONSchema(params) {
    return createToJSONSchemaMethod(this, {})(params);
  },
  get description() {
    return globalRegistry.get(this)?.description;
  },
  get _def() {
    return this._zod.def;
  }
});
var _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /* @__PURE__ */ derived({
  format: (inst) => aggregateChecks(inst).format ?? null,
  minLength: (inst) => aggregateChecks(inst).minimum ?? null,
  maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
  regex(...args) {
    return this.check(_regex(...args));
  },
  includes(...args) {
    return this.check(_includes(...args));
  },
  startsWith(...args) {
    return this.check(_startsWith(...args));
  },
  endsWith(...args) {
    return this.check(_endsWith(...args));
  },
  min(...args) {
    return this.check(_minLength(...args));
  },
  max(...args) {
    return this.check(_maxLength(...args));
  },
  length(...args) {
    return this.check(_length(...args));
  },
  nonempty(...args) {
    return this.check(_minLength(1, ...args));
  },
  lowercase(params) {
    return this.check(_lowercase(params));
  },
  uppercase(params) {
    return this.check(_uppercase(params));
  },
  trim() {
    return this.check(_trim());
  },
  normalize(...args) {
    return this.check(_normalize(...args));
  },
  toLowerCase() {
    return this.check(_toLowerCase());
  },
  toUpperCase() {
    return this.check(_toUpperCase());
  },
  slugify() {
    return this.check(_slugify());
  }
}));
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
}, {
  email(params) {
    return this.check(_email(ZodEmail, params));
  },
  url(params) {
    return this.check(_url(ZodURL, params));
  },
  jwt(params) {
    return this.check(_jwt(ZodJWT, params));
  },
  emoji(params) {
    return this.check(_emoji2(ZodEmoji, params));
  },
  guid(params) {
    return this.check(_guid(ZodGUID, params));
  },
  uuid(params) {
    return this.check(_uuid(ZodUUID, params));
  },
  uuidv4(params) {
    return this.check(_uuidv4(ZodUUID, params));
  },
  uuidv6(params) {
    return this.check(_uuidv6(ZodUUID, params));
  },
  uuidv7(params) {
    return this.check(_uuidv7(ZodUUID, params));
  },
  nanoid(params) {
    return this.check(_nanoid(ZodNanoID, params));
  },
  cuid(params) {
    return this.check(_cuid(ZodCUID, params));
  },
  cuid2(params) {
    return this.check(_cuid2(ZodCUID2, params));
  },
  ulid(params) {
    return this.check(_ulid(ZodULID, params));
  },
  base64(params) {
    return this.check(_base64(ZodBase64, params));
  },
  base64url(params) {
    return this.check(_base64url(ZodBase64URL, params));
  },
  xid(params) {
    return this.check(_xid(ZodXID, params));
  },
  ksuid(params) {
    return this.check(_ksuid(ZodKSUID, params));
  },
  ipv4(params) {
    return this.check(_ipv4(ZodIPv4, params));
  },
  ipv6(params) {
    return this.check(_ipv6(ZodIPv6, params));
  },
  cidrv4(params) {
    return this.check(_cidrv4(ZodCIDRv4, params));
  },
  cidrv6(params) {
    return this.check(_cidrv6(ZodCIDRv6, params));
  },
  e164(params) {
    return this.check(_e164(ZodE164, params));
  },
  datetime(params) {
    return this.check(_isoDateTime(ZodISODateTime, params));
  },
  date(params) {
    return this.check(_isoDate(ZodISODate, params));
  },
  time(params) {
    return this.check(_isoTime(ZodISOTime, params));
  },
  duration(params) {
    return this.check(_isoDuration(ZodISODuration, params));
  }
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  inst.isFinite = true;
}, /* @__PURE__ */ derived({
  minValue: (inst) => {
    const { minimum, exclusiveMinimum } = aggregateChecks(inst);
    return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
  },
  maxValue: (inst) => {
    const { maximum, exclusiveMaximum } = aggregateChecks(inst);
    return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
  },
  isInt: (inst) => {
    const { isInt, multipleOf } = aggregateChecks(inst);
    return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
  },
  format: (inst) => aggregateChecks(inst).format ?? null
}, {
  gt(value, params) {
    return this.check(_gt(value, params));
  },
  gte(value, params) {
    return this.check(_gte(value, params));
  },
  min(value, params) {
    return this.check(_gte(value, params));
  },
  lt(value, params) {
    return this.check(_lt(value, params));
  },
  lte(value, params) {
    return this.check(_lte(value, params));
  },
  max(value, params) {
    return this.check(_lte(value, params));
  },
  int(params) {
    return this.check(int(params));
  },
  safe(params) {
    return this.check(int(params));
  },
  positive(params) {
    return this.check(_gt(0, params));
  },
  nonnegative(params) {
    return this.check(_gte(0, params));
  },
  negative(params) {
    return this.check(_lt(0, params));
  },
  nonpositive(params) {
    return this.check(_lte(0, params));
  },
  multipleOf(value, params) {
    return this.check(_multipleOf(value, params));
  },
  step(value, params) {
    return this.check(_multipleOf(value, params));
  },
  finite() {
    return this;
  }
}));
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodNull = /* @__PURE__ */ $constructor("ZodNull", (inst, def) => {
  $ZodNull.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullProcessor(inst, ctx, json, params);
});
function _null3(params) {
  return _null2(ZodNull, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
}, {
  min(n, params) {
    return this.check(_minLength(n, params));
  },
  nonempty(params) {
    return this.check(_minLength(1, params));
  },
  max(n, params) {
    return this.check(_maxLength(n, params));
  },
  length(n, params) {
    return this.check(_length(n, params));
  },
  unwrap() {
    return this.element;
  }
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  installLazyProp(inst, "shape", (self2) => self2._zod.def.shape, false);
}, {
  keyof() {
    return _enum(Object.keys(this._zod.def.shape));
  },
  catchall(catchall) {
    return this.clone(mergeDefs(this._zod.def, { catchall }));
  },
  passthrough() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  loose() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  strict() {
    return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
  },
  strip() {
    return this.clone(mergeDefs(this._zod.def, { catchall: undefined }));
  },
  extend(incoming) {
    return extend(this, incoming);
  },
  safeExtend(incoming) {
    return safeExtend(this, incoming);
  },
  merge(other) {
    return merge(this, other);
  },
  pick(mask) {
    return pick(this, mask);
  },
  omit(mask) {
    return omit(this, mask);
  },
  partial(...args) {
    return partial(ZodOptional, this, args[0]);
  },
  exactPartial(...args) {
    return partial(ZodExactOptional, this, args[0], "exactPartial");
  },
  required(...args) {
    return required(ZodNonOptional, this, args[0]);
  }
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("ZodDiscriminatedUnion", (inst, def) => {
  ZodUnion.init(inst, def);
  $ZodDiscriminatedUnion.init(inst, def);
});
function discriminatedUnion(discriminator, options, params) {
  return new ZodDiscriminatedUnion({
    type: "union",
    options,
    discriminator,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = [...inst._zod.values];
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
// shared-config/types/dist/products/synatra/workflowActions.js
var WORKFLOW_ACTION_FAILURE_KINDS = [
  "authentication",
  "configuration",
  "payload_invalid",
  "permission",
  "resource_missing",
  "rate_limited",
  "provider_transient",
  "network",
  "unknown"
];

// shared-config/types/dist/products/synatra/quotes.js
var QUOTE_PUBLISHED_SNAPSHOT_STATUSES = [
  "published",
  "sent",
  "viewed",
  "accepted"
];
var quotePublishedSnapshotStatusSchema = _enum(QUOTE_PUBLISHED_SNAPSHOT_STATUSES);
var quoteProviderSyncFailureSchema = object({
  failureKind: _enum(WORKFLOW_ACTION_FAILURE_KINDS),
  issueCode: string2().min(1),
  field: string2().min(1).optional(),
  failedAt: string2().min(1)
});
var lastSuccessfulSyncFields = {
  lastSyncedAt: string2().min(1).optional(),
  publicationId: string2().min(1).optional(),
  snapshotHash: string2().min(1).optional()
};
var quoteProviderSyncProjectionSchema = discriminatedUnion("quoteSyncStatus", [
  object({
    quoteSyncStatus: literal("synced"),
    quoteSyncFailure: _null3().optional(),
    lastSyncAttemptAt: string2().min(1).optional(),
    ...lastSuccessfulSyncFields
  }),
  object({
    quoteSyncStatus: literal("error"),
    quoteSyncFailure: quoteProviderSyncFailureSchema,
    lastSyncAttemptAt: string2().min(1),
    ...lastSuccessfulSyncFields
  })
]);
// shared-config/types/dist/products/synatra/social.js
var AN_SOCIAL_PLATFORMS = [
  "twitter",
  "linkedin",
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
  "pinterest",
  "threads",
  "google_business",
  "telegram"
];
var anSocialPlatformSchema = _enum(AN_SOCIAL_PLATFORMS);
var ZERNIO_PUBLISHING_PLATFORMS = ["facebook", "instagram", "twitter", "youtube", "tiktok"];
var zernioPublishingPlatformSchema = _enum(ZERNIO_PUBLISHING_PLATFORMS);
var SOCIAL_CONNECTION_PROVIDERS = [
  "native_meta",
  "native_linkedin",
  "socialapi"
];
var socialConnectionProviderSchema = _enum(SOCIAL_CONNECTION_PROVIDERS);
var SOCIAL_CONNECTION_STATUSES = [
  "connected",
  "reconnect_required",
  "disconnected",
  "migration_pending"
];
var socialConnectionStatusSchema = _enum(SOCIAL_CONNECTION_STATUSES);
var SOCIAL_PROVIDER_ADAPTERS = [
  "zernio",
  "native_meta",
  "native_linkedin"
];
var socialProviderAdapterSchema = _enum(SOCIAL_PROVIDER_ADAPTERS);
var SOCIAL_CONNECTION_LIFECYCLE_STATUSES = [
  "pending_authorization",
  "connected",
  "owner_departed",
  "owner_unresolved",
  "disconnected",
  "removed"
];
var socialConnectionLifecycleStatusSchema = _enum(SOCIAL_CONNECTION_LIFECYCLE_STATUSES);
var SOCIAL_CONNECTION_HEALTH_STATUSES = [
  "unknown",
  "healthy",
  "reconnect_required",
  "provider_error"
];
var socialConnectionHealthStatusSchema = _enum(SOCIAL_CONNECTION_HEALTH_STATUSES);
var SOCIAL_TARGET_KINDS = ["page", "profile", "channel"];
var socialTargetKindSchema = _enum(SOCIAL_TARGET_KINDS);
var SOCIAL_INVENTORY_STATUSES = [
  "available",
  "missing",
  "revoked"
];
var socialInventoryStatusSchema = _enum(SOCIAL_INVENTORY_STATUSES);
var SOCIAL_SELECTION_STATUSES = ["selected", "unselected"];
var socialSelectionStatusSchema = _enum(SOCIAL_SELECTION_STATUSES);
var SOCIAL_PLATFORM_DEFINITIONS = {
  facebook: {
    platform: "facebook",
    labelKey: "social.platform.facebook",
    canonicalSlug: "facebook",
    allowedProviders: ["native_meta", "socialapi"],
    providerPolicyKey: "an.social.provider.meta",
    enabled: true,
    enabledByDefault: true,
    connection: {
      enabled: true,
      providers: ["native_meta", "socialapi"],
      supportsReconnect: true
    },
    publishing: {
      enabled: true,
      providers: ["native_meta", "socialapi"],
      supportedPostTypes: [
        "text_post",
        "photo_post",
        "link_post",
        "video_post",
        "story_post"
      ],
      supportedMediaTypes: ["image", "video"],
      requiresMedia: false
    },
    analytics: { enabled: true, providers: ["native_meta", "socialapi"] }
  },
  instagram: {
    platform: "instagram",
    labelKey: "social.platform.instagram",
    canonicalSlug: "instagram",
    allowedProviders: ["native_meta", "socialapi"],
    enabled: true,
    enabledByDefault: true,
    connection: {
      enabled: true,
      providers: ["native_meta", "socialapi"],
      supportsReconnect: true
    },
    publishing: {
      enabled: true,
      providers: ["native_meta", "socialapi"],
      supportedPostTypes: [
        "feed_post",
        "carousel_post",
        "story_post",
        "reels_post"
      ],
      supportedMediaTypes: ["image", "video"],
      requiresMedia: true
    },
    analytics: { enabled: true, providers: ["native_meta", "socialapi"] }
  },
  linkedin: {
    platform: "linkedin",
    labelKey: "social.platform.linkedin",
    canonicalSlug: "linkedin",
    allowedProviders: ["native_linkedin"],
    enabled: true,
    enabledByDefault: true,
    connection: {
      enabled: true,
      providers: ["native_linkedin"],
      supportsReconnect: true
    },
    publishing: {
      enabled: true,
      providers: ["native_linkedin"],
      supportedPostTypes: [
        "text_post",
        "image_post",
        "document_post",
        "video_post",
        "article_post",
        "carousel_post",
        "poll_post"
      ],
      supportedMediaTypes: ["image", "video", "document"],
      requiresMedia: false
    },
    analytics: { enabled: true, providers: ["native_linkedin"] }
  },
  twitter: managedPublishingPlatform("twitter", ["text_post", "image_post", "video_post", "thread"], ["image", "video"], false),
  youtube: managedPublishingPlatform("youtube", ["video_post", "shorts"], ["video"], true),
  tiktok: managedPublishingPlatform("tiktok", ["video_post"], ["video"], true),
  pinterest: disabledPlatform("pinterest"),
  threads: disabledSocialApiPlatform("threads"),
  google_business: disabledSocialApiPlatform("google_business"),
  telegram: disabledSocialApiPlatform("telegram")
};
function managedPublishingPlatform(platform, supportedPostTypes, supportedMediaTypes, requiresMedia) {
  return {
    platform,
    labelKey: `social.platform.${platform}`,
    canonicalSlug: platform,
    allowedProviders: ["socialapi"],
    enabled: true,
    enabledByDefault: true,
    ...platform === "youtube" ? { providerPolicyKey: "an.social.provider.youtube" } : {},
    connection: { enabled: true, providers: ["socialapi"], supportsReconnect: true },
    publishing: { enabled: true, providers: ["socialapi"], supportedPostTypes, supportedMediaTypes, requiresMedia },
    analytics: { enabled: true, providers: ["socialapi"] }
  };
}
function disabledPlatform(platform) {
  return {
    platform,
    labelKey: `social.platform.${platform}`,
    canonicalSlug: platform,
    allowedProviders: [],
    enabled: false,
    enabledByDefault: false,
    connection: {
      enabled: false,
      providers: [],
      supportsReconnect: false
    },
    publishing: {
      enabled: false,
      providers: [],
      supportedPostTypes: [],
      supportedMediaTypes: [],
      requiresMedia: false
    },
    analytics: { enabled: false, providers: [] }
  };
}
function disabledSocialApiPlatform(platform) {
  return {
    ...disabledPlatform(platform),
    allowedProviders: ["socialapi"]
  };
}
var socialDeliveryTargetSnapshotSchema = object({
  accountId: string2().min(1),
  socialConnectionId: string2().min(1).optional(),
  connectionOwnerId: string2().min(1).optional(),
  authorizationGenerationAt: number2().finite().optional(),
  platform: anSocialPlatformSchema,
  connectionProvider: socialConnectionProviderSchema,
  connectionRevision: number2().int().nonnegative(),
  providerConfigId: string2().min(1).optional(),
  providerBrandId: string2().min(1).optional(),
  providerAccountId: string2().min(1).optional(),
  providerTargetId: string2().min(1).optional(),
  credentialId: string2().min(1).optional(),
  platformId: string2().min(1).optional(),
  providerIdentityKey: string2().min(1).optional(),
  nativeLinkedinProfileType: _enum(["member", "organization"]).optional(),
  nativeLinkedinProfileUrn: string2().min(1).optional(),
  nativeInstagramLinkedPageId: string2().min(1).optional()
});
// shared-config/types/dist/products/synatra/socialPublishing.js
var import_twitter_text = __toESM(require_dist2(), 1);
var socialPublishingSettingsSchema = object({
  twitter: object({
    replies: array(string2().trim().min(1).max(4000)).max(24).optional()
  }).strict().optional(),
  youtube: object({
    title: string2().trim().min(1).max(100),
    visibility: _enum(["public", "private", "unlisted"]),
    madeForKids: boolean2(),
    containsSyntheticMedia: boolean2(),
    choicesConfirmed: boolean2().optional(),
    categoryId: string2().regex(/^\d{1,3}$/).optional(),
    tags: array(string2().trim().min(1).max(100)).max(500).refine((tags) => tags.join(",").length <= 500, "YouTube tags must fit within 500 characters combined").optional()
  }).strict().optional(),
  tiktok: object({
    privacyLevel: string2().min(1).max(100),
    allowComment: boolean2(),
    allowDuet: boolean2(),
    allowStitch: boolean2(),
    commercialContentType: _enum(["none", "brand_organic", "brand_content"]),
    brandPartnerPromote: boolean2().optional(),
    isBrandOrganicPost: boolean2().optional(),
    videoMadeWithAi: boolean2().optional(),
    consentContentDigest: string2().regex(/^[a-f0-9]{64}$/).optional(),
    contentPreviewConfirmed: boolean2(),
    expressConsentGiven: boolean2()
  }).strict().optional()
}).strict();
var MANAGED_SOCIAL_VIDEO_MAX_BYTES = 5 * 1024 * 1024 * 1024;
var MANAGED_SOCIAL_INLINE_VIDEO_MAX_BYTES = 100 * 1024 * 1024;
// shared-config/types/dist/products/synatra/cmsLayout.js
var CMS_BACKGROUND_POSITIONS = [
  "TOP_LEFT",
  "TOP_CENTER",
  "TOP_RIGHT",
  "MIDDLE_LEFT",
  "MIDDLE_CENTER",
  "MIDDLE_RIGHT",
  "BOTTOM_LEFT",
  "BOTTOM_CENTER",
  "BOTTOM_RIGHT"
];
var CMS_BACKGROUND_SIZES = ["cover", "contain", "auto"];
var CMS_VERTICAL_ALIGNMENTS = [
  "TOP",
  "MIDDLE",
  "BOTTOM",
  "SPACE_BETWEEN"
];
var cmsBlockBackgroundImageSchema = object({
  url: string2(),
  assetId: string2().optional(),
  backgroundPosition: _enum(CMS_BACKGROUND_POSITIONS).optional(),
  backgroundSize: _enum(CMS_BACKGROUND_SIZES).optional()
});
var cmsBlockBackgroundVideoSchema = object({
  url: string2(),
  assetId: string2().optional()
});
var cmsBlockBackgroundOverlaySchema = object({
  color: string2(),
  opacity: number2().optional()
});
var cmsBlockBackgroundSchema = object({
  color: string2().optional(),
  image: cmsBlockBackgroundImageSchema.optional(),
  video: cmsBlockBackgroundVideoSchema.optional(),
  overlay: cmsBlockBackgroundOverlaySchema.optional()
});
var cmsBlockLayoutSchema = object({
  maxWidth: number2().optional(),
  padding: object({
    top: number2().optional(),
    bottom: number2().optional(),
    left: number2().optional(),
    right: number2().optional()
  }).optional(),
  margin: object({
    top: number2().optional(),
    bottom: number2().optional()
  }).optional(),
  verticalAlignment: _enum(CMS_VERTICAL_ALIGNMENTS).optional(),
  minHeight: number2().optional(),
  background: cmsBlockBackgroundSchema.optional()
});
var cmsLayoutDefaultsSchema = object({
  paddingTop: number2().optional(),
  paddingBottom: number2().optional(),
  paddingX: number2().optional(),
  maxWidth: number2().optional()
});

// shared-config/types/dist/products/synatra/cmsUrlSet.js
var MAX_EXPORT_PAGES = 1000;

// shared-config/types/dist/products/synatra/cmsVisual.js
var CMS_VISUAL_SECTION_SCHEMA_VERSION = 1;
var cmsVisualNodeKindSchema = _enum([
  "section",
  "div",
  "stack",
  "grid",
  "text",
  "image",
  "button"
]);
var optionalLengthString = string2().trim().max(80).optional();
var optionalColorString = string2().trim().max(80).optional();
var cmsVisualStyleSchema = object({
  display: _enum(["block", "flex", "grid", "inline-block"]).optional(),
  flexDirection: _enum(["row", "column"]).optional(),
  alignItems: _enum(["stretch", "flex-start", "center", "flex-end"]).optional(),
  justifyContent: _enum([
    "flex-start",
    "center",
    "flex-end",
    "space-between",
    "space-around"
  ]).optional(),
  gridTemplateColumns: string2().trim().max(120).optional(),
  gap: optionalLengthString,
  padding: optionalLengthString,
  paddingTop: optionalLengthString,
  paddingRight: optionalLengthString,
  paddingBottom: optionalLengthString,
  paddingLeft: optionalLengthString,
  margin: optionalLengthString,
  marginTop: optionalLengthString,
  marginRight: optionalLengthString,
  marginBottom: optionalLengthString,
  marginLeft: optionalLengthString,
  width: optionalLengthString,
  maxWidth: optionalLengthString,
  minHeight: optionalLengthString,
  background: optionalColorString,
  color: optionalColorString,
  fontFamily: string2().trim().max(120).optional(),
  fontSize: optionalLengthString,
  fontWeight: _enum(["300", "400", "500", "600", "700", "800", "900"]).optional(),
  lineHeight: optionalLengthString,
  textAlign: _enum(["left", "center", "right"]).optional(),
  border: string2().trim().max(120).optional(),
  borderRadius: optionalLengthString,
  overflow: _enum(["visible", "hidden", "clip"]).optional()
}).passthrough();
var cmsVisualResponsiveStyleSchema = object({
  base: cmsVisualStyleSchema.optional(),
  tablet: cmsVisualStyleSchema.optional(),
  mobile: cmsVisualStyleSchema.optional()
}).passthrough();
var cmsVisualNodeSchema = object({
  id: string2().trim().min(1).max(80),
  kind: cmsVisualNodeKindSchema,
  name: string2().trim().max(120).optional(),
  parentId: string2().trim().max(80).optional(),
  children: array(string2().trim().min(1).max(80)).max(80).optional(),
  styles: cmsVisualResponsiveStyleSchema.optional(),
  text: string2().max(20000).optional(),
  href: string2().trim().max(2048).optional(),
  assetId: string2().trim().max(160).optional(),
  assetUrl: string2().trim().max(4096).optional(),
  externalUrl: string2().trim().max(4096).optional(),
  alt: string2().max(500).optional()
}).passthrough();
var cmsVisualTreeSchema = object({
  rootId: string2().trim().min(1).max(80),
  nodes: record(string2().trim().min(1).max(80), cmsVisualNodeSchema)
}).superRefine((tree, ctx) => {
  if (!tree.nodes[tree.rootId]) {
    ctx.addIssue({
      code: "custom",
      message: "visualTree.rootId must reference an existing node.",
      path: ["rootId"]
    });
  }
  for (const [nodeId, node] of Object.entries(tree.nodes)) {
    if (node.id !== nodeId) {
      ctx.addIssue({
        code: "custom",
        message: "visualTree node id must match its record key.",
        path: ["nodes", nodeId, "id"]
      });
    }
    for (const childId of node.children ?? []) {
      if (!tree.nodes[childId]) {
        ctx.addIssue({
          code: "custom",
          message: `Child node ${childId} does not exist.`,
          path: ["nodes", nodeId, "children"]
        });
      }
    }
  }
});
var cmsCapturedElementChildSchema = discriminatedUnion("type", [
  object({
    type: literal("element"),
    nodeId: string2().trim().min(1).max(120)
  }),
  object({
    type: literal("text"),
    value: string2().max(20000)
  })
]);
var cmsCapturedElementFieldSchema = object({
  placeholder: string2().trim().min(1).max(120),
  key: string2().trim().min(1).max(160),
  type: _enum(["text", "href", "asset"]),
  attr: string2().trim().max(80).optional(),
  fieldKind: _enum(["text", "multiline"]).optional()
}).passthrough();
var cmsCapturedElementNodeSchema = object({
  id: string2().trim().min(1).max(120),
  tag: string2().trim().min(1).max(80),
  kind: string2().trim().min(1).max(80),
  name: string2().trim().max(160).optional(),
  parentId: string2().trim().max(120).optional(),
  children: array(string2().trim().min(1).max(120)).max(600).optional(),
  childNodes: array(cmsCapturedElementChildSchema).max(1200).optional(),
  attrs: record(string2().trim().min(1).max(120), string2().max(12000)).optional(),
  fields: array(cmsCapturedElementFieldSchema).max(80).optional(),
  locked: boolean2().optional(),
  runtime: boolean2().optional(),
  styles: cmsVisualResponsiveStyleSchema.optional()
}).passthrough();
var cmsCapturedElementTreeSchema = object({
  schemaVersion: literal(1),
  source: literal("captured-html").optional(),
  templateId: string2().trim().max(160).optional(),
  rootId: string2().trim().min(1).max(120),
  nodes: record(string2().trim().min(1).max(120), cmsCapturedElementNodeSchema)
}).superRefine((tree, ctx) => {
  if (!tree.nodes[tree.rootId]) {
    ctx.addIssue({
      code: "custom",
      message: "capturedElementTree.rootId must reference an existing node.",
      path: ["rootId"]
    });
  }
  for (const [nodeId, node] of Object.entries(tree.nodes)) {
    if (node.id !== nodeId) {
      ctx.addIssue({
        code: "custom",
        message: "capturedElementTree node id must match its record key.",
        path: ["nodes", nodeId, "id"]
      });
    }
    for (const childId of node.children ?? []) {
      if (!tree.nodes[childId]) {
        ctx.addIssue({
          code: "custom",
          message: `Child node ${childId} does not exist.`,
          path: ["nodes", nodeId, "children"]
        });
      }
    }
    for (const child of node.childNodes ?? []) {
      if (child.type === "element" && !tree.nodes[child.nodeId]) {
        ctx.addIssue({
          code: "custom",
          message: `Child node ${child.nodeId} does not exist.`,
          path: ["nodes", nodeId, "childNodes"]
        });
      }
    }
  }
});
var cmsVisualSectionBlockDataSchema = object({
  schemaVersion: literal(CMS_VISUAL_SECTION_SCHEMA_VERSION),
  visualTree: cmsVisualTreeSchema
}).passthrough();
var cmsVisualBreakpointSchema = _enum(["base", "tablet", "mobile"]);
var cmsVisualNodeIdSchema = string2().trim().min(1).max(120);
var cmsVisualFieldKeySchema = string2().trim().min(1).max(160);
var cmsVisualElementPatchSchema = object({
  name: string2().max(160).optional(),
  text: string2().max(20000).optional(),
  href: string2().trim().max(2048).optional(),
  assetId: string2().trim().max(160).optional(),
  assetUrl: string2().trim().max(4096).optional(),
  externalUrl: string2().trim().max(4096).optional(),
  alt: string2().max(500).optional()
}).passthrough();
var cmsVisualElementOperationSchema = discriminatedUnion("kind", [
  object({
    kind: literal("patchNode"),
    nodeId: cmsVisualNodeIdSchema,
    fieldKey: cmsVisualFieldKeySchema.optional(),
    patch: cmsVisualElementPatchSchema
  }),
  object({
    kind: literal("patchStyle"),
    nodeId: cmsVisualNodeIdSchema,
    breakpoint: cmsVisualBreakpointSchema,
    key: string2().trim().min(1).max(80),
    value: string2().max(500)
  }),
  object({
    kind: literal("moveNode"),
    nodeId: cmsVisualNodeIdSchema,
    targetNodeId: cmsVisualNodeIdSchema,
    position: _enum(["before", "after", "inside"]),
    restore: boolean2().optional()
  })
]);
var cmsVisualElementOperationsSchema = array(cmsVisualElementOperationSchema).min(1).max(50);
var VISUAL_CONTAINER_KINDS = new Set([
  "section",
  "div",
  "stack",
  "grid"
]);
var CAPTURED_VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);

// shared-config/types/dist/products/synatra/cmsNativeWebsite.js
var CMS_NATIVE_WEBSITE_SCHEMA_VERSION = 1;
var cmsNativeIdSchema = string2().trim().min(1).max(120);
var cmsNativeClassIdSchema = string2().trim().min(1).max(160);
var cmsNativeTagNameSchema = string2().trim().toLowerCase().max(40).regex(/^[a-z][a-z0-9-]*$/);
var cmsNativeBreakpointLengthSchema = string2().trim().max(80).regex(/^\d+(?:\.\d+)?(?:px|rem|em)$/);
var cmsNativeComponentKindSchema = _enum([
  "Page",
  "Section",
  "Container",
  "Stack",
  "Grid",
  "Text",
  "RichText",
  "Image",
  "Button",
  "Link",
  "Nav",
  "Dropdown",
  "Card",
  "CardList",
  "Accordion",
  "Tabs",
  "Video",
  "Form",
  "Embed",
  "Footer"
]);
var cmsNativeSourceSchema = object({
  url: string2().trim().max(4096).optional(),
  route: string2().trim().max(4096).optional(),
  selector: string2().trim().max(1000).optional(),
  platform: string2().trim().max(80).optional(),
  confidence: number2().min(0).max(1).optional()
}).passthrough();
var cmsNativeComponentNodeSchema = object({
  id: cmsNativeIdSchema,
  kind: cmsNativeComponentKindSchema,
  name: string2().trim().max(160).optional(),
  parentId: cmsNativeIdSchema.optional(),
  children: array(cmsNativeIdSchema).max(800).optional(),
  slots: record(string2().trim().min(1).max(80), array(cmsNativeIdSchema).max(400)).optional(),
  tagName: cmsNativeTagNameSchema.optional(),
  classNames: array(string2().trim().min(1).max(240)).max(120).optional(),
  attrs: record(string2().trim().min(1).max(160), string2().max(12000)).optional(),
  props: record(string2().trim().min(1).max(160), unknown()).optional(),
  repeaters: record(string2().trim().min(1).max(80), array(record(string2().trim().min(1).max(160), unknown())).max(100)).optional(),
  classRefs: array(cmsNativeClassIdSchema).max(80).optional(),
  styles: cmsVisualResponsiveStyleSchema.optional(),
  interactions: array(cmsNativeIdSchema).max(80).optional(),
  source: cmsNativeSourceSchema.optional()
}).passthrough();
var cmsNativeComponentTreeSchema = object({
  schemaVersion: literal(CMS_NATIVE_WEBSITE_SCHEMA_VERSION),
  rootId: cmsNativeIdSchema,
  nodes: record(cmsNativeIdSchema, cmsNativeComponentNodeSchema)
}).superRefine((tree, ctx) => {
  const entries = Object.entries(tree.nodes);
  if (entries.length > 1200) {
    ctx.addIssue({
      code: "custom",
      message: "native component trees are limited to 1200 nodes.",
      path: ["nodes"]
    });
  }
  if (!tree.nodes[tree.rootId]) {
    ctx.addIssue({
      code: "custom",
      message: "nativeTree.rootId must reference an existing node.",
      path: ["rootId"]
    });
  }
  const claimedParentByChild = new Map;
  const adjacency = new Map;
  for (const [nodeId, node] of entries) {
    if (node.id !== nodeId) {
      ctx.addIssue({
        code: "custom",
        message: "nativeTree node id must match its record key.",
        path: ["nodes", nodeId, "id"]
      });
    }
    if ("locked" in node || "runtime" in node) {
      ctx.addIssue({
        code: "custom",
        message: "native component nodes cannot be read-only runtime DOM; convert source behavior into editable components or interactions.",
        path: ["nodes", nodeId]
      });
    }
    const childIds = [
      ...node.children ?? [],
      ...Object.values(node.slots ?? {}).flat()
    ];
    adjacency.set(nodeId, childIds);
    for (const childId of childIds) {
      const child = tree.nodes[childId];
      if (!child) {
        ctx.addIssue({
          code: "custom",
          message: `Child node ${childId} does not exist.`,
          path: ["nodes", nodeId, "children"]
        });
        continue;
      }
      const existingParent = claimedParentByChild.get(childId);
      if (existingParent && existingParent !== nodeId) {
        ctx.addIssue({
          code: "custom",
          message: `Child node ${childId} is attached to multiple parents.`,
          path: ["nodes", nodeId, "children"]
        });
      }
      claimedParentByChild.set(childId, nodeId);
      if (child.parentId && child.parentId !== nodeId) {
        ctx.addIssue({
          code: "custom",
          message: `Child node ${childId} parentId does not match its parent.`,
          path: ["nodes", childId, "parentId"]
        });
      }
    }
  }
  const visiting = new Set;
  const visited = new Set;
  const visit = (nodeId) => {
    if (visiting.has(nodeId)) {
      ctx.addIssue({
        code: "custom",
        message: "native component tree cannot contain cycles.",
        path: ["nodes", nodeId]
      });
      return;
    }
    if (visited.has(nodeId))
      return;
    visiting.add(nodeId);
    for (const childId of adjacency.get(nodeId) ?? []) {
      if (tree.nodes[childId])
        visit(childId);
    }
    visiting.delete(nodeId);
    visited.add(nodeId);
  };
  if (tree.nodes[tree.rootId])
    visit(tree.rootId);
  for (const nodeId of Object.keys(tree.nodes)) {
    if (nodeId === tree.rootId)
      continue;
    if (!visited.has(nodeId)) {
      ctx.addIssue({
        code: "custom",
        message: `Node ${nodeId} is not reachable from nativeTree.rootId.`,
        path: ["nodes", nodeId]
      });
    }
  }
});
var cmsNativeStyleTokenSchema = object({
  id: cmsNativeClassIdSchema,
  name: string2().trim().min(1).max(160),
  type: _enum([
    "color",
    "font",
    "space",
    "radius",
    "shadow",
    "size",
    "duration",
    "easing",
    "breakpoint"
  ]),
  value: string2().trim().max(500),
  source: cmsNativeSourceSchema.optional()
}).passthrough();
var cmsNativeStyleClassSchema = object({
  id: cmsNativeClassIdSchema,
  name: string2().trim().min(1).max(160),
  styles: cmsVisualResponsiveStyleSchema.optional(),
  states: record(_enum(["hover", "focus", "active", "open"]), cmsVisualResponsiveStyleSchema).optional(),
  source: cmsNativeSourceSchema.optional()
}).passthrough();
var cmsNativeStyleGraphSchema = object({
  schemaVersion: literal(CMS_NATIVE_WEBSITE_SCHEMA_VERSION),
  tokens: record(cmsNativeClassIdSchema, cmsNativeStyleTokenSchema).optional(),
  classes: record(cmsNativeClassIdSchema, cmsNativeStyleClassSchema).optional(),
  breakpoints: object({
    tabletMax: cmsNativeBreakpointLengthSchema.optional(),
    mobileMax: cmsNativeBreakpointLengthSchema.optional()
  }).optional()
}).passthrough();
var cmsNativeInteractionSchema = object({
  id: cmsNativeIdSchema,
  kind: _enum([
    "dropdown",
    "mobileNav",
    "accordion",
    "tabs",
    "slider",
    "modal",
    "videoModal",
    "sticky",
    "scrollReveal",
    "hover",
    "custom"
  ]),
  nodeId: cmsNativeIdSchema.optional(),
  config: record(string2().trim().min(1).max(160), unknown()).optional(),
  source: cmsNativeSourceSchema.optional()
}).passthrough();
var cmsNativeSectionBlockDataSchema = object({
  schemaVersion: literal(CMS_NATIVE_WEBSITE_SCHEMA_VERSION),
  nativeTree: cmsNativeComponentTreeSchema,
  styleGraph: cmsNativeStyleGraphSchema.optional(),
  interactions: array(cmsNativeInteractionSchema).max(200).optional(),
  importSource: cmsNativeSourceSchema.optional()
}).passthrough();
var cmsWebsiteImportAssetSchema = object({
  id: string2().trim().max(160).optional(),
  sourceUrl: string2().trim().max(4096),
  assetId: string2().trim().max(160).optional(),
  publicUrl: string2().trim().max(4096).optional(),
  kind: _enum(["image", "video", "font", "stylesheet", "script", "other"]),
  title: string2().trim().max(500).optional(),
  alt: string2().max(500).optional()
}).passthrough();
var cmsWebsiteImportFindingSchema = object({
  severity: _enum(["info", "warning", "error"]),
  key: string2().trim().min(1).max(160),
  message: string2().trim().min(1).max(2000),
  route: string2().trim().max(4096).optional(),
  nodeId: string2().trim().max(120).optional()
}).passthrough();
var cmsWebsiteImportPageSchema = object({
  sourceUrl: string2().trim().max(4096),
  route: string2().trim().min(1).max(4096),
  title: string2().trim().max(500).optional(),
  seoTitle: string2().trim().max(500).optional(),
  seoDescription: string2().trim().max(1000).optional(),
  nativeTree: cmsNativeComponentTreeSchema,
  styleGraph: cmsNativeStyleGraphSchema.optional(),
  interactions: array(cmsNativeInteractionSchema).max(200).optional()
}).passthrough();
var cmsWebsiteImportIRSchema = object({
  schemaVersion: literal(CMS_NATIVE_WEBSITE_SCHEMA_VERSION),
  source: object({
    url: string2().trim().max(4096),
    platform: string2().trim().max(80).optional(),
    capturedAt: string2().trim().max(80).optional()
  }).passthrough(),
  pages: array(cmsWebsiteImportPageSchema).min(1).max(500),
  assets: array(cmsWebsiteImportAssetSchema).max(5000).optional(),
  findings: array(cmsWebsiteImportFindingSchema).max(2000).optional()
}).passthrough();
var cmsNativeComponentOperationSchema = discriminatedUnion("kind", [
  object({
    kind: literal("patchProps"),
    nodeId: cmsNativeIdSchema,
    name: string2().max(160).optional(),
    props: record(string2().trim().min(1).max(160), unknown()),
    unsetProps: array(string2().trim().min(1).max(160)).max(80).optional()
  }),
  object({
    kind: literal("patchStyle"),
    nodeId: cmsNativeIdSchema,
    breakpoint: cmsVisualBreakpointSchema,
    key: string2().trim().min(1).max(80),
    value: string2().max(500)
  }),
  object({
    kind: literal("moveNode"),
    nodeId: cmsNativeIdSchema,
    targetNodeId: cmsNativeIdSchema,
    position: _enum(["before", "after", "inside"])
  })
]);
var CMS_NATIVE_CONTAINER_KINDS = new Set([
  "Page",
  "Section",
  "Container",
  "Stack",
  "Grid",
  "Nav",
  "Dropdown",
  "Card",
  "CardList",
  "Accordion",
  "Tabs",
  "Form",
  "Footer"
]);
// shared-config/types/dist/products/synatra/cms.js
var CMS_THEME_MANIFEST_SCHEMA_VERSION = 1;
var CMS_SITE_THEME_SETTINGS_SCHEMA_VERSION = 1;
var CMS_STANDARD_BLOCK_TYPES = [
  "richText",
  "image",
  "gallery",
  "hero",
  "cta",
  "featureList",
  "testimonial",
  "pricing",
  "faq",
  "form",
  "columns",
  "divider",
  "spacer",
  "visualSection",
  "nativeSection",
  "blogIndex",
  "blogPost"
];
var CMS_STANDARD_EMAIL_BLOCK_TYPES = [
  "emailRichText",
  "emailHtml",
  "emailImage",
  "emailButton",
  "emailDivider",
  "emailSpacer",
  "emailColumns"
];
var CMS_ALL_SUPPORTED_BLOCK_TYPES = [
  ...CMS_STANDARD_BLOCK_TYPES,
  ...CMS_STANDARD_EMAIL_BLOCK_TYPES
];
var CMS_BLOCK_SURFACES = ["web", "email"];
var CMS_BLOCK_RENDERER_KINDS = ["theme", "standard"];
var CMS_EMAIL_BLOCK_CATEGORIES = [
  "content",
  "layout",
  "media",
  "commerce",
  "footer",
  "utility"
];
var CMS_EMAIL_ASSET_KINDS = ["image", "logo"];
var nonEmptyTrimmedString = string2().transform((value) => value.trim()).pipe(string2().min(1));
var optionalTrimmedString = string2().trim().optional().default("");
var cmsBlockSurfaceSchema = _enum(CMS_BLOCK_SURFACES);
var cmsBlockRendererKindSchema = _enum(CMS_BLOCK_RENDERER_KINDS);
var cmsEmailBlockCategorySchema = _enum(CMS_EMAIL_BLOCK_CATEGORIES);
var cmsEmailAssetKindSchema = _enum(CMS_EMAIL_ASSET_KINDS);
var cmsBlockRenderersSchema = object({
  web: cmsBlockRendererKindSchema.optional(),
  email: cmsBlockRendererKindSchema.optional()
});
var cmsEmailBlockCapabilitySchema = object({
  category: cmsEmailBlockCategorySchema.optional(),
  maxColumns: number2().int().min(1).max(3).optional(),
  supportsDynamicTokens: boolean2().optional(),
  requiresPlainTextFallback: boolean2().optional(),
  allowedAssetKinds: array(cmsEmailAssetKindSchema).optional(),
  warnings: array(string2().trim()).optional().default([])
});
var cmsBlockDataVersionSchema = number2().int().min(1).max(Number.MAX_SAFE_INTEGER);
var cmsBlockCapabilitySchema = object({
  surfaces: array(cmsBlockSurfaceSchema).min(1),
  renderers: cmsBlockRenderersSchema.optional(),
  email: cmsEmailBlockCapabilitySchema.optional(),
  dataVersion: cmsBlockDataVersionSchema.optional()
});
var CMS_BLOCK_CAPABILITY_MAX_ENTRY_BYTES = 8 * 1024;
var CMS_RESERVED_PLATFORM_BLOCK_TYPES = ["hero", "cta"];
function isCmsReservedPlatformBlockType(type) {
  return CMS_RESERVED_PLATFORM_BLOCK_TYPES.includes(type);
}
var cmsThemeCustomBlockPrimitiveFieldTypeSchema = _enum([
  "text",
  "textarea",
  "url",
  "image",
  "number",
  "boolean",
  "json",
  "select",
  "asset"
]);
var cmsThemeCustomBlockFieldTypeSchema = _enum([
  "text",
  "textarea",
  "url",
  "image",
  "number",
  "boolean",
  "json",
  "select",
  "asset",
  "array"
]);
var cmsThemeCustomBlockSelectOptionSchema = object({
  label: nonEmptyTrimmedString,
  value: nonEmptyTrimmedString
});
var cmsThemeCustomBlockItemFieldSchema = object({
  key: nonEmptyTrimmedString,
  label: nonEmptyTrimmedString,
  type: cmsThemeCustomBlockPrimitiveFieldTypeSchema,
  description: optionalTrimmedString,
  required: boolean2().optional().default(false),
  options: array(cmsThemeCustomBlockSelectOptionSchema).optional(),
  urlKey: string2().trim().optional(),
  assetIdKey: string2().trim().optional(),
  editSurface: _enum(["panel", "canvas"]).optional()
});
var cmsThemeCustomBlockFieldSchema = object({
  key: nonEmptyTrimmedString,
  label: nonEmptyTrimmedString,
  type: cmsThemeCustomBlockFieldTypeSchema,
  description: optionalTrimmedString,
  required: boolean2().optional().default(false),
  options: array(cmsThemeCustomBlockSelectOptionSchema).optional(),
  itemFields: array(cmsThemeCustomBlockItemFieldSchema).optional(),
  urlKey: string2().trim().optional(),
  assetIdKey: string2().trim().optional(),
  group: string2().trim().optional(),
  editSurface: _enum(["panel", "canvas"]).optional()
});
var cmsThemeCustomBlockSchema = object({
  type: nonEmptyTrimmedString,
  label: nonEmptyTrimmedString,
  description: optionalTrimmedString,
  group: optionalTrimmedString,
  defaultData: unknown().optional(),
  fields: array(cmsThemeCustomBlockFieldSchema).optional().default([]),
  surfaces: array(cmsBlockSurfaceSchema).min(1).optional(),
  renderers: cmsBlockRenderersSchema.optional(),
  email: cmsEmailBlockCapabilitySchema.optional()
});
function getCmsBlockSurfaces(block) {
  const surfaces = block.surfaces ?? [];
  if (surfaces.length === 0)
    return ["web"];
  return [...new Set(surfaces)];
}
function deriveCmsBlockCapability(block) {
  const surfaces = getCmsBlockSurfaces(block);
  const renderers = Object.fromEntries(surfaces.map((surface) => [surface, block.renderers?.[surface] ?? "theme"]));
  return {
    surfaces,
    renderers,
    ...surfaces.includes("email") && block.email ? { email: block.email } : {}
  };
}
function createCmsStandardBlockCapability() {
  return {
    surfaces: ["web"],
    renderers: { web: "standard" }
  };
}
var CMS_PLATFORM_RESERVED_BLOCK_DATA_VERSION = 2;
function createCmsReservedPlatformBlockCapability() {
  return {
    surfaces: ["web"],
    renderers: { web: "standard" },
    dataVersion: CMS_PLATFORM_RESERVED_BLOCK_DATA_VERSION
  };
}
var CMS_PACKAGELESS_BLOCK_CAPABILITIES = Object.freeze(Object.fromEntries(CMS_STANDARD_BLOCK_TYPES.map((type) => [
  type,
  isCmsReservedPlatformBlockType(type) ? createCmsReservedPlatformBlockCapability() : createCmsStandardBlockCapability()
])));
function createCmsStandardEmailBlockCapability(blockType) {
  const categories = {
    emailRichText: "content",
    emailHtml: "content",
    emailImage: "media",
    emailButton: "content",
    emailDivider: "utility",
    emailSpacer: "utility",
    emailColumns: "layout"
  };
  return {
    surfaces: ["email"],
    renderers: { email: "standard" },
    email: {
      category: categories[blockType],
      supportsDynamicTokens: blockType !== "emailImage",
      requiresPlainTextFallback: blockType === "emailHtml",
      warnings: [],
      ...blockType === "emailColumns" ? { maxColumns: 3 } : {},
      ...blockType === "emailImage" ? { allowedAssetKinds: ["image", "logo"] } : {}
    }
  };
}
var cmsLinkSchema = object({
  label: nonEmptyTrimmedString,
  href: nonEmptyTrimmedString
});
var cmsCtaSchema = object({
  label: nonEmptyTrimmedString,
  href: nonEmptyTrimmedString
});
var cmsFooterColumnSchema = object({
  heading: nonEmptyTrimmedString,
  links: array(cmsLinkSchema).default([])
});
var cmsMegaMenuLinkSchema = cmsLinkSchema.extend({
  description: optionalTrimmedString
});
var cmsMegaMenuFeatureSchema = object({
  imageUrl: optionalTrimmedString,
  eyebrow: optionalTrimmedString,
  title: optionalTrimmedString,
  ctaLabel: optionalTrimmedString,
  ctaHref: optionalTrimmedString
});
var cmsMegaMenuColumnSchema = object({
  heading: nonEmptyTrimmedString,
  links: array(cmsMegaMenuLinkSchema).optional(),
  feature: cmsMegaMenuFeatureSchema.optional(),
  cta: cmsLinkSchema.optional(),
  showAllHref: optionalTrimmedString,
  showAllLabel: optionalTrimmedString
});
var cmsMegaMenuSchema = object({
  columns: array(cmsMegaMenuColumnSchema).min(1)
});
var cmsHeaderLinkSchema = cmsLinkSchema.extend({
  children: array(cmsLinkSchema).optional(),
  megaMenu: cmsMegaMenuSchema.optional()
});
var cmsSiteThemeSettingsSchema = object({
  schemaVersion: literal(CMS_SITE_THEME_SETTINGS_SCHEMA_VERSION),
  headerLinks: array(cmsHeaderLinkSchema).min(1),
  headerPrimaryCta: cmsCtaSchema,
  headerSecondaryCta: cmsCtaSchema.optional(),
  footerColumns: array(cmsFooterColumnSchema).min(1),
  footerLegalText: nonEmptyTrimmedString,
  footerSecondaryText: optionalTrimmedString
});
var cmsThemeManifestSchema = object({
  themeSlug: nonEmptyTrimmedString,
  themeVersion: nonEmptyTrimmedString,
  schemaVersion: literal(CMS_THEME_MANIFEST_SCHEMA_VERSION),
  supportedBlockTypes: array(nonEmptyTrimmedString).min(1),
  customBlocks: array(cmsThemeCustomBlockSchema).optional().default([]),
  layoutDefaults: cmsLayoutDefaultsSchema.optional(),
  requiredSiteConfigVersion: number2().int().min(1)
});
function parseCmsThemeManifest(input) {
  return cmsThemeManifestSchema.parse(input);
}
var cmsMediaSourceTypeSchema = _enum(["asset", "external"]);
var cmsImageBlockDataSchema = object({
  sourceType: cmsMediaSourceTypeSchema,
  assetId: string2().optional(),
  externalUrl: string2().optional(),
  alt: string2().optional(),
  caption: string2().optional(),
  width: _enum(["sm", "md", "lg", "full"]).optional(),
  alignment: _enum(["left", "center", "right"]).optional()
}).passthrough();
var cmsGalleryItemSchema = object({
  sourceType: cmsMediaSourceTypeSchema,
  assetId: string2().optional(),
  externalUrl: string2().optional(),
  alt: string2().optional(),
  caption: string2().optional()
}).passthrough();
var CMS_BLOCK_ITEMS_MAX = 100;
var CMS_BLOCK_PLANS_MAX = 12;
var CMS_BLOCK_COLUMNS_MAX = 6;
var cmsGalleryBlockDataSchema = object({
  items: array(cmsGalleryItemSchema).max(CMS_BLOCK_ITEMS_MAX).optional(),
  layout: _enum(["grid2", "grid3", "masonry"]).optional()
}).passthrough();
var cmsBlockCtaSchema = object({
  label: string2().optional(),
  href: string2().optional(),
  variant: _enum(["primary", "secondary", "link"]).optional()
}).passthrough();
var CMS_HERO_CTAS_MAX = 4;
var CMS_CTA_BLOCK_CTAS_MAX = 2;
var cmsHeroBlockDataSchema = object({
  eyebrow: string2().optional(),
  headline: string2().optional(),
  subheadline: string2().optional(),
  ctas: array(cmsBlockCtaSchema).max(CMS_HERO_CTAS_MAX).optional(),
  ctaLabel: string2().optional(),
  ctaHref: string2().optional(),
  secondaryCtaLabel: string2().optional(),
  secondaryCtaHref: string2().optional(),
  secondaryCtaHidden: boolean2().optional(),
  backgroundMode: string2().optional(),
  alignment: _enum(["left", "center", "right"]).optional(),
  padding: _enum(["comfortable", "compact"]).optional()
}).passthrough();
var cmsCtaBlockDataSchema = object({
  headline: string2().optional(),
  body: string2().optional(),
  description: string2().optional(),
  ctas: array(cmsBlockCtaSchema).max(CMS_CTA_BLOCK_CTAS_MAX).optional(),
  buttonLabel: string2().optional(),
  buttonHref: string2().optional(),
  ctaLabel: string2().optional(),
  ctaHref: string2().optional(),
  emphasis: _enum(["dark", "brand", "light"]).optional()
}).passthrough();
var cmsFeatureItemSchema = object({
  title: string2(),
  description: string2().optional(),
  icon: string2().optional(),
  color: string2().optional()
}).passthrough();
var cmsFeatureListBlockDataSchema = object({
  sectionTitle: string2().optional(),
  intro: string2().optional(),
  items: array(cmsFeatureItemSchema).max(CMS_BLOCK_ITEMS_MAX).optional(),
  features: array(cmsFeatureItemSchema).max(CMS_BLOCK_ITEMS_MAX).optional()
}).passthrough();
var cmsTestimonialBlockDataSchema = object({
  quote: string2().optional(),
  author: string2().optional(),
  role: string2().optional(),
  company: string2().optional()
}).passthrough();
var cmsPricingPlanSchema = object({
  name: string2(),
  price: string2(),
  summary: string2().optional()
}).passthrough();
var cmsPricingBlockDataSchema = object({
  plans: array(cmsPricingPlanSchema).max(CMS_BLOCK_PLANS_MAX).optional()
}).passthrough();
var cmsFaqItemSchema = object({
  question: string2(),
  answer: string2()
}).passthrough();
var cmsFaqBlockDataSchema = object({
  items: array(cmsFaqItemSchema).max(CMS_BLOCK_ITEMS_MAX).optional()
}).passthrough();
var cmsFormBlockDataSchema = object({
  formId: string2().optional(),
  heading: string2().optional(),
  subheading: string2().optional()
}).passthrough();
var cmsColumnSchema = object({
  title: string2(),
  body: string2()
}).passthrough();
var cmsColumnsBlockDataSchema = object({
  columns: array(cmsColumnSchema).max(CMS_BLOCK_COLUMNS_MAX).optional()
}).passthrough();
var cmsRichTextBlockDataSchema = object({
  documentId: string2().optional()
}).passthrough();
var cmsDividerBlockDataSchema = object({
  style: _enum(["line", "soft", "accent"]).optional()
}).passthrough();
var cmsSpacerBlockDataSchema = object({
  size: _enum(["sm", "md", "lg", "xl"]).optional(),
  height: number2().optional()
}).passthrough();
var cmsVisualSectionBlockDataSchema2 = cmsVisualSectionBlockDataSchema;
var cmsNativeSectionBlockDataSchema2 = cmsNativeSectionBlockDataSchema;
var cmsBlogIndexResolvedPostSchema = object({
  contentItemId: string2(),
  cmsPageId: string2(),
  slug: string2(),
  fullPath: string2(),
  title: string2(),
  excerpt: string2().optional(),
  coverUrl: string2().optional(),
  coverAssetId: string2().optional(),
  authorLabel: string2().optional(),
  authorUserId: string2().optional(),
  publishedAt: number2().optional(),
  updatedAt: number2(),
  tags: array(string2()),
  readingTimeMinutes: number2().optional()
}).passthrough();
var cmsBlogIndexBlockDataSchema = object({
  pageSize: number2().int().min(1).max(50).optional(),
  basePath: string2().optional(),
  sortBy: _enum(["publishedAt", "updatedAt", "title"]).optional(),
  cardFields: array(string2()).optional(),
  contentTypes: array(string2()).optional(),
  locale: string2().optional(),
  timezone: string2().optional(),
  resolvedPosts: array(cmsBlogIndexResolvedPostSchema).max(50).optional(),
  pagination: object({
    currentPage: number2().int().min(1),
    pageSize: number2().int().min(1).max(50),
    totalItems: number2().int().min(0),
    totalPages: number2().int().min(1),
    previousPath: string2().nullable(),
    nextPath: string2().nullable(),
    pagePaths: array(object({
      page: number2().int().min(1),
      path: string2()
    })).max(MAX_EXPORT_PAGES)
  }).optional()
}).passthrough();
var cmsBlogPostBlockDataSchema = object({
  contentItemId: string2().optional(),
  cmsPageId: string2().optional(),
  postFields: array(string2()).optional(),
  locale: string2().optional(),
  timezone: string2().optional(),
  resolvedPost: object({
    contentItemId: string2(),
    cmsPageId: string2(),
    slug: string2(),
    fullPath: string2(),
    title: string2(),
    excerpt: string2().optional(),
    coverUrl: string2().optional(),
    coverAssetId: string2().optional(),
    authorLabel: string2().optional(),
    authorUserId: string2().optional(),
    publishedAt: number2().optional(),
    updatedAt: number2(),
    tags: array(string2()),
    readingTimeMinutes: number2().optional(),
    bodyHtml: string2().optional(),
    bodyDocumentId: string2().optional()
  }).passthrough().optional()
}).passthrough();
var cmsStandardBlockSchemas = {
  richText: cmsRichTextBlockDataSchema,
  image: cmsImageBlockDataSchema,
  gallery: cmsGalleryBlockDataSchema,
  hero: cmsHeroBlockDataSchema,
  cta: cmsCtaBlockDataSchema,
  featureList: cmsFeatureListBlockDataSchema,
  testimonial: cmsTestimonialBlockDataSchema,
  pricing: cmsPricingBlockDataSchema,
  faq: cmsFaqBlockDataSchema,
  form: cmsFormBlockDataSchema,
  columns: cmsColumnsBlockDataSchema,
  divider: cmsDividerBlockDataSchema,
  spacer: cmsSpacerBlockDataSchema,
  visualSection: cmsVisualSectionBlockDataSchema2,
  nativeSection: cmsNativeSectionBlockDataSchema2,
  blogIndex: cmsBlogIndexBlockDataSchema,
  blogPost: cmsBlogPostBlockDataSchema
};
var cmsStandardBlockSchemaMap = new Map(Object.entries(cmsStandardBlockSchemas));
var CMS_ASSET_PATH_PATTERN = "\\/assets\\/([A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?)";
var CMS_ASSET_PATH_RE = new RegExp(CMS_ASSET_PATH_PATTERN, "g");
// shared-config/types/dist/products/synatra/cmsBlockDefinitions.js
var CMS_STANDARD_BLOCK_DATA_VERSION = 1;
var CMS_CTA_ARRAY_BLOCK_DATA_VERSION = 2;
var CMS_BLOCK_CTA_VARIANTS = ["primary", "secondary", "link"];
var STRING_TYPES = new Set([
  "text",
  "textarea",
  "url"
]);
var f = {
  text: (key, label, extra) => ({ key, label, type: "text", ...extra }),
  textarea: (key, label, extra) => ({ key, label, type: "textarea", ...extra }),
  url: (key, label, extra) => ({ key, label, type: "url", ...extra }),
  number: (key, label, extra) => ({ key, label, type: "number", ...extra }),
  boolean: (key, label, extra) => ({ key, label, type: "boolean", ...extra }),
  select: (key, label, options, dflt, extra) => ({ key, label, type: "select", options, default: dflt, ...extra }),
  array: (key, label, itemFields, maxItems, extra) => ({ key, label, type: "array", itemFields, maxItems, ...extra }),
  req: (field) => ({ ...field, required: true })
};
var CTA_ITEM = [
  f.text("label", "Label", { placeholder: "Button label" }),
  f.url("href", "Link", { placeholder: "https://" }),
  f.select("variant", "Style", CMS_BLOCK_CTA_VARIANTS, undefined, {
    optionLabels: { primary: "Primary", secondary: "Secondary", link: "Text link" }
  })
];
var HERO = {
  type: "hero",
  version: CMS_CTA_ARRAY_BLOCK_DATA_VERSION,
  fields: [
    f.text("eyebrow", "Eyebrow", { editSurface: "canvas" }),
    f.text("headline", "Heading", { editSurface: "canvas" }),
    f.textarea("subheadline", "Subheading", { editSurface: "canvas" }),
    f.array("ctas", "Buttons", CTA_ITEM, 4, {
      group: "Buttons",
      itemLabel: "Button",
      defaultItem: { label: "Learn more", href: "", variant: "secondary" }
    }),
    f.text("ctaLabel", "Primary CTA label", { inspectorHidden: true }),
    f.url("ctaHref", "Primary CTA link", { inspectorHidden: true }),
    f.text("secondaryCtaLabel", "Secondary CTA label", { inspectorHidden: true }),
    f.url("secondaryCtaHref", "Secondary CTA link", { inspectorHidden: true }),
    f.boolean("secondaryCtaHidden", "Hide secondary CTA", { inspectorHidden: true }),
    f.text("backgroundMode", "Background"),
    f.select("alignment", "Alignment", ["left", "center", "right"], "center"),
    f.select("padding", "Padding", ["comfortable", "compact"], "comfortable")
  ]
};
var CTA = {
  type: "cta",
  version: CMS_CTA_ARRAY_BLOCK_DATA_VERSION,
  fields: [
    f.text("headline", "Heading", { editSurface: "canvas" }),
    f.textarea("body", "Body", { editSurface: "canvas" }),
    f.textarea("description", "Description", { inspectorHidden: true }),
    f.array("ctas", "Buttons", CTA_ITEM, 2, {
      group: "Buttons",
      itemLabel: "Button",
      defaultItem: { label: "Get started", href: "", variant: "primary" }
    }),
    f.text("buttonLabel", "Button label", { inspectorHidden: true }),
    f.url("buttonHref", "Button link", { inspectorHidden: true }),
    f.text("ctaLabel", "CTA label", { inspectorHidden: true }),
    f.url("ctaHref", "CTA link", { inspectorHidden: true }),
    f.select("emphasis", "Emphasis", ["dark", "brand", "light"], "dark")
  ]
};
var FEATURE_ITEM = [
  f.req(f.text("title", "Title", { placeholder: "Title" })),
  f.textarea("description", "Description", { placeholder: "Description" }),
  f.text("icon", "Icon", { inspectorHidden: true }),
  f.text("color", "Color", { inspectorHidden: true })
];
var FEATURE_LIST = {
  type: "featureList",
  version: CMS_STANDARD_BLOCK_DATA_VERSION,
  fields: [
    f.text("sectionTitle", "Section title", {
      group: "Section copy",
      placeholder: "Section title"
    }),
    f.textarea("intro", "Intro", { group: "Section copy", placeholder: "Intro copy" }),
    f.array("items", "Items", FEATURE_ITEM, 100, {
      group: "Feature items",
      itemLabel: "Feature",
      readAliases: ["features"],
      defaultItem: {
        title: "New feature",
        description: "Describe this feature.",
        color: "sky"
      }
    }),
    f.array("features", "Features", FEATURE_ITEM, 100, { inspectorHidden: true })
  ]
};
var TESTIMONIAL = {
  type: "testimonial",
  version: CMS_STANDARD_BLOCK_DATA_VERSION,
  fields: [
    f.text("author", "Author", { group: "Testimonial", placeholder: "Author" }),
    f.text("role", "Role", { group: "Testimonial", placeholder: "Role" }),
    f.text("company", "Company", { group: "Testimonial", placeholder: "Company" }),
    f.textarea("quote", "Quote", { group: "Testimonial", placeholder: "Quote" })
  ]
};
var PRICING = {
  type: "pricing",
  version: CMS_STANDARD_BLOCK_DATA_VERSION,
  fields: [
    f.array("plans", "Plans", [
      f.req(f.text("name", "Name", { placeholder: "Plan name" })),
      f.req(f.text("price", "Price", { placeholder: "$99" })),
      f.textarea("summary", "Summary", { placeholder: "Summary" })
    ], 12, {
      group: "Pricing plans",
      itemLabel: "Plan",
      defaultItem: { name: "New plan", price: "$99", summary: "Describe the plan." }
    })
  ]
};
var FAQ = {
  type: "faq",
  version: CMS_STANDARD_BLOCK_DATA_VERSION,
  fields: [
    f.array("items", "Questions", [
      f.req(f.text("question", "Question", { placeholder: "Question" })),
      f.req(f.textarea("answer", "Answer", { placeholder: "Answer" }))
    ], 100, {
      group: "FAQ items",
      itemLabel: "Question",
      defaultItem: { question: "New question", answer: "Add an answer." }
    })
  ]
};
var COLUMNS = {
  type: "columns",
  version: CMS_STANDARD_BLOCK_DATA_VERSION,
  fields: [
    f.array("columns", "Columns", [
      f.req(f.text("title", "Title", { placeholder: "Column title" })),
      f.req(f.textarea("body", "Body", { placeholder: "Column body" }))
    ], 6, {
      group: "Columns",
      itemLabel: "Column",
      defaultItem: { title: "New column", body: "Add supporting copy." }
    })
  ]
};
var DIVIDER = {
  type: "divider",
  version: CMS_STANDARD_BLOCK_DATA_VERSION,
  fields: [
    f.select("style", "Style", ["line", "soft", "accent"], "line", {
      group: "Divider",
      optionLabels: { soft: "Soft fade" }
    })
  ]
};
var SPACER = {
  type: "spacer",
  version: CMS_STANDARD_BLOCK_DATA_VERSION,
  fields: [
    f.select("size", "Size", ["sm", "md", "lg", "xl"], "md", {
      group: "Spacer",
      optionLabels: { sm: "Small", md: "Medium", lg: "Large", xl: "Extra large" }
    }),
    f.number("height", "Height", { inspectorHidden: true })
  ]
};
var STANDARD_BLOCK_EXAMPLE_DATA = {
  hero: {
    eyebrow: "Product CMS",
    headline: "Design and publish faster marketing pages",
    subheadline: "Compose polished pages directly in this workspace and keep your site content structured.",
    ctaLabel: "Get started",
    ctaHref: "#",
    secondaryCtaLabel: "See example",
    secondaryCtaHref: "#",
    alignment: "center",
    backgroundMode: "gradient",
    padding: "comfortable"
  },
  cta: {
    headline: "Ready to launch your next page?",
    body: "Create, edit, and publish from one workflow.",
    buttonLabel: "Start now",
    buttonHref: "#",
    emphasis: "dark"
  },
  featureList: {
    sectionTitle: "Why teams use this workspace",
    intro: "Build pages with reusable sections and structured content.",
    items: [
      {
        title: "Launch faster",
        description: "Spin up pages quickly with flexible sections.",
        color: "sky"
      },
      {
        title: "Edit with confidence",
        description: "Update copy, layout, and media without touching code.",
        color: "amber"
      },
      {
        title: "Stay on brand",
        description: "Keep your marketing pages aligned with your design system.",
        color: "violet"
      }
    ]
  },
  testimonial: {
    quote: "The workspace helped us launch faster and keep marketing moving.",
    author: "Ava Johnson",
    role: "Marketing Director",
    company: "Northstar Studio"
  },
  pricing: {
    plans: [
      { name: "Starter", price: "$49", summary: "Brochure site essentials" },
      { name: "Growth", price: "$149", summary: "More pages and integrations" },
      { name: "Scale", price: "$299", summary: "Advanced workflows and support" }
    ]
  },
  faq: {
    items: [
      {
        question: "How quickly can we launch?",
        answer: "Most brochure-style pages can be published after content and assets are approved."
      },
      {
        question: "Can marketing edit pages directly?",
        answer: "Yes. The CMS is designed so non-developers can maintain common page sections."
      }
    ]
  },
  columns: {
    columns: [
      { title: "Column one", body: "Add supporting copy for this section." },
      {
        title: "Column two",
        body: "Use columns for simple side-by-side layouts."
      }
    ]
  },
  divider: { style: "line" },
  spacer: { size: "md" }
};
var RAW_STANDARD_BLOCK_DEFINITIONS = [
  HERO,
  CTA,
  FEATURE_LIST,
  TESTIMONIAL,
  PRICING,
  FAQ,
  COLUMNS,
  DIVIDER,
  SPACER
];
var STANDARD_BLOCK_DEFINITIONS = RAW_STANDARD_BLOCK_DEFINITIONS.map((def) => ({
  ...def,
  exampleData: STANDARD_BLOCK_EXAMPLE_DATA[def.type]
}));
var STANDARD_BLOCK_DEFINITION_TYPES = STANDARD_BLOCK_DEFINITIONS.map((def) => def.type);
var DEFINITION_BY_TYPE = new Map(STANDARD_BLOCK_DEFINITIONS.map((def) => [def.type, def]));
// shared-config/types/dist/products/synatra/cmsBlockPublishGate.js
var STANDARD_BLOCK_TYPE_SET = new Set(CMS_STANDARD_BLOCK_TYPES);
// shared-config/types/dist/products/synatra/cmsBlockReadNormalizer.js
var VARIANTS = new Set(CMS_BLOCK_CTA_VARIANTS);
// shared-config/types/dist/products/synatra/emailCampaignPersonalization.js
var EMAIL_CAMPAIGN_MERGE_FIELDS = [
  {
    key: "{{contact.name}}",
    path: "contact.name",
    fallbackKey: "contactName",
    label: "Contact name",
    category: "contact",
    description: "Full name of the recipient"
  },
  {
    key: "{{contact.firstName}}",
    path: "contact.firstName",
    fallbackKey: "contactFirstName",
    label: "Contact first name",
    category: "contact",
    description: "First name of the recipient"
  },
  {
    key: "{{contact.email}}",
    path: "contact.email",
    fallbackKey: "contactEmail",
    label: "Contact email",
    category: "contact",
    description: "Email address of the recipient"
  },
  {
    key: "{{sender.name}}",
    path: "sender.name",
    label: "Sender name",
    category: "sender",
    description: "Campaign sender name"
  },
  {
    key: "{{sender.email}}",
    path: "sender.email",
    label: "Sender email",
    category: "sender",
    description: "Campaign sender email address"
  },
  {
    key: "{{date.today}}",
    path: "date.today",
    label: "Today's date",
    category: "date",
    description: "The campaign send date"
  }
];
var EMAIL_CAMPAIGN_FALLBACK_FIELDS = EMAIL_CAMPAIGN_MERGE_FIELDS.filter((field) => ("fallbackKey" in field));
var SUPPORTED_PATHS = new Set(EMAIL_CAMPAIGN_MERGE_FIELDS.map((field) => field.path));
var FIELD_BY_PATH = new Map(EMAIL_CAMPAIGN_MERGE_FIELDS.map((field) => [field.path, field]));
// packages/cms-theme-compile/src/safety.ts
var CMS_THEME_PACKAGE_MAX_COMPRESSED_BYTES = 25 * 1024 * 1024;
var CMS_THEME_PACKAGE_MAX_UNCOMPRESSED_BYTES = 150 * 1024 * 1024;
var CMS_THEME_PACKAGE_MAX_FILE_BYTES = 20 * 1024 * 1024;
var CMS_THEME_PACKAGE_MAX_FILE_COUNT = 3000;
var CMS_RENDERER_EXPORT_MAX_FILE_BYTES = CMS_THEME_PACKAGE_MAX_FILE_BYTES;
var CMS_RENDERER_EXPORT_MAX_FILE_COUNT = CMS_THEME_PACKAGE_MAX_FILE_COUNT + MAX_EXPORT_PAGES + 4;
var CMS_RENDERER_EXPORT_MAX_DECODED_BYTES = CMS_THEME_PACKAGE_MAX_UNCOMPRESSED_BYTES + CMS_THEME_PACKAGE_MAX_COMPRESSED_BYTES;
var CMS_RENDERER_EXPORT_MAX_RESPONSE_BYTES = 256 * 1024 * 1024;
var FORBIDDEN_PATH_SEGMENTS = new Set([
  "node_modules",
  "dist",
  ".astro",
  ".build-data",
  ".git"
]);
var REQUIRED_FILES = new Set([
  "package.json",
  "astro.config.mjs",
  "cms-theme.manifest.json",
  "src/layouts/BaseLayout.astro",
  "src/components/MarketingBlockRenderer.astro"
]);
var FORBIDDEN_PACKAGE_SCRIPTS = new Set([
  "preinstall",
  "install",
  "postinstall",
  "prepare",
  "prepack",
  "postpack"
]);
var ALLOWED_PACKAGE_DEPENDENCIES = new Set([
  "astro",
  "@astrojs/check",
  "typescript",
  "vitest"
]);
var ALLOWED_CONTENT_TYPES = new Set([
  "application/zip",
  "application/x-zip-compressed"
]);
var UNIX_FILE_TYPE_MASK = 61440;
var UNIX_REGULAR_FILE = 32768;
var UNIX_DIRECTORY = 16384;
var UNIX_SYMLINK = 40960;
var UNIX_DEVICE_LIKE_TYPES = new Map([
  [4096, "fifo"],
  [8192, "character device"],
  [24576, "block device"],
  [49152, "socket"]
]);

class CmsThemePackageValidationError extends Error {
  code = "CMS_THEME_PACKAGE_INVALID";
  statusCode = 400;
}
function validationError(message) {
  throw new CmsThemePackageValidationError(`Invalid theme package: ${message}`);
}
function normalizeContentType(contentType) {
  return (contentType ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
}
function getCmsThemePackageContentTypeValidationError(contentType) {
  const normalized = normalizeContentType(contentType);
  if (!normalized) {
    return "content type is required";
  }
  if (!ALLOWED_CONTENT_TYPES.has(normalized)) {
    return `content type "${contentType}" is not allowed`;
  }
  return null;
}
function getEntryUncompressedSize(entry) {
  const size = entry._data?.uncompressedSize;
  if (!Number.isFinite(size) || size === undefined || size < 0) {
    validationError(`cannot determine uncompressed size for "${entry.name}"`);
  }
  return size;
}
function getUnixFileType(entry) {
  const permissions = entry.unixPermissions;
  if (typeof permissions !== "number")
    return;
  const directType = permissions & UNIX_FILE_TYPE_MASK;
  if (directType !== 0)
    return directType;
  const shiftedType = permissions >> 16 & UNIX_FILE_TYPE_MASK;
  return shiftedType === 0 ? undefined : shiftedType;
}
function validateZipEntryFileType(entry) {
  const fileType = getUnixFileType(entry);
  if (fileType === undefined)
    return;
  if (fileType === UNIX_SYMLINK) {
    validationError(`zip path "${entry.name}" is a symlink`);
  }
  const deviceLikeType = UNIX_DEVICE_LIKE_TYPES.get(fileType);
  if (deviceLikeType) {
    validationError(`zip path "${entry.name}" is a ${deviceLikeType}`);
  }
  if (fileType !== UNIX_REGULAR_FILE && fileType !== UNIX_DIRECTORY) {
    validationError(`zip path "${entry.name}" has unsupported file type`);
  }
}
function normalizeZipPath(rawName) {
  const trimmed = rawName.trim();
  if (!trimmed)
    validationError("zip contains an empty path");
  if (trimmed.includes("\\")) {
    validationError(`zip path "${rawName}" uses backslashes`);
  }
  if (trimmed.startsWith("/") || /^[a-zA-Z]:/.test(trimmed)) {
    validationError(`zip path "${rawName}" is absolute`);
  }
  let normalized = trimmed.replace(/\/+/g, "/");
  while (normalized.startsWith("./")) {
    normalized = normalized.slice(2);
  }
  normalized = normalized.replace(/\/+$/g, "");
  if (!normalized)
    validationError(`zip path "${rawName}" is empty`);
  const segments = normalized.split("/");
  if (segments.some((segment) => !segment || segment === "." || segment === "..")) {
    validationError(`zip path "${rawName}" contains traversal segments`);
  }
  const forbidden = segments.find((segment) => FORBIDDEN_PATH_SEGMENTS.has(segment));
  if (forbidden) {
    validationError(`zip path "${rawName}" contains forbidden directory "${forbidden}"`);
  }
  return normalized;
}
async function readJsonEntry(filesByPath, path) {
  const file = filesByPath.get(path);
  if (!file)
    validationError(`missing required file "${path}"`);
  try {
    return JSON.parse(await file.async("string"));
  } catch {
    validationError(`"${path}" is not valid JSON`);
  }
}
function assertPlainRecord(value, path) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    validationError(`"${path}" must contain a JSON object`);
  }
}
function validatePackageJson(packageJson) {
  assertPlainRecord(packageJson, "package.json");
  const scripts = packageJson.scripts;
  if (scripts !== undefined) {
    assertPlainRecord(scripts, "package.json.scripts");
    for (const scriptName of Object.keys(scripts)) {
      if (FORBIDDEN_PACKAGE_SCRIPTS.has(scriptName)) {
        validationError(`package.json script "${scriptName}" is not allowed`);
      }
    }
  }
  for (const key of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies"
  ]) {
    const dependencies = packageJson[key];
    if (dependencies === undefined)
      continue;
    assertPlainRecord(dependencies, `package.json.${key}`);
    for (const dependencyName of Object.keys(dependencies)) {
      if (!ALLOWED_PACKAGE_DEPENDENCIES.has(dependencyName)) {
        validationError(`package dependency "${dependencyName}" is not allowed`);
      }
    }
  }
}
function assertExtractTargetInsideRoot(rootDir, relativePath) {
  const realRoot = realpathSync(rootDir);
  const targetPath = resolve(realRoot, relativePath);
  if (targetPath !== realRoot && !targetPath.startsWith(`${realRoot}${sep}`)) {
    validationError(`zip path "${relativePath}" escapes extraction root`);
  }
  return targetPath;
}
async function loadValidatedZip(args) {
  const contentTypeError = getCmsThemePackageContentTypeValidationError(args.contentType);
  if (contentTypeError) {
    validationError(contentTypeError);
  }
  if (args.buffer.byteLength > CMS_THEME_PACKAGE_MAX_COMPRESSED_BYTES) {
    validationError("compressed package is larger than 25 MB");
  }
  let zip;
  try {
    zip = await JSZip.loadAsync(args.buffer);
  } catch {
    validationError("zip archive could not be parsed");
  }
  const normalizedFileEntries = [];
  const seenPaths = new Set;
  const filesByPath = new Map;
  let uncompressedSizeBytes = 0;
  for (const entry of Object.values(zip.files)) {
    validateZipEntryFileType(entry);
    const normalizedPath = normalizeZipPath(entry.name);
    if (entry.dir)
      continue;
    if (seenPaths.has(normalizedPath)) {
      validationError(`zip contains duplicate path "${normalizedPath}"`);
    }
    seenPaths.add(normalizedPath);
    filesByPath.set(normalizedPath, entry);
    const fileSize = getEntryUncompressedSize(entry);
    if (fileSize > CMS_THEME_PACKAGE_MAX_FILE_BYTES) {
      validationError(`file "${normalizedPath}" is larger than 20 MB`);
    }
    uncompressedSizeBytes += fileSize;
    if (uncompressedSizeBytes > CMS_THEME_PACKAGE_MAX_UNCOMPRESSED_BYTES) {
      validationError("uncompressed package is larger than 150 MB");
    }
    normalizedFileEntries.push({ entry, path: normalizedPath });
  }
  if (normalizedFileEntries.length > CMS_THEME_PACKAGE_MAX_FILE_COUNT) {
    validationError("package contains more than 3000 files");
  }
  for (const requiredPath of REQUIRED_FILES) {
    if (!seenPaths.has(requiredPath)) {
      validationError(`missing required file "${requiredPath}"`);
    }
  }
  const manifest = parseCmsThemeManifest(await readJsonEntry(filesByPath, "cms-theme.manifest.json"));
  if (args.expectedThemeSlug && manifest.themeSlug !== args.expectedThemeSlug) {
    validationError(`theme manifest slug mismatch: expected "${args.expectedThemeSlug}" but found "${manifest.themeSlug}"`);
  }
  validatePackageJson(await readJsonEntry(filesByPath, "package.json"));
  const packageHash = `sha256:${createHash("sha256").update(args.buffer).digest("hex")}`;
  return {
    zip,
    normalizedFileEntries,
    filesByPath,
    result: {
      ok: true,
      validationStatus: "valid",
      packageHash,
      packageSizeBytes: args.buffer.byteLength,
      packageFileCount: normalizedFileEntries.length,
      uncompressedSizeBytes,
      manifest
    }
  };
}
async function validateCmsThemePackageBuffer(args) {
  const { result } = await loadValidatedZip(args);
  return result;
}
async function extractValidatedCmsThemePackage(args) {
  const { normalizedFileEntries, result } = await loadValidatedZip(args);
  if (args.expectedPackageHash && result.packageHash !== args.expectedPackageHash) {
    validationError(`package hash mismatch: expected ${args.expectedPackageHash} but found ${result.packageHash}`);
  }
  mkdirSync(args.destinationDir, { recursive: true });
  for (const { entry, path } of normalizedFileEntries) {
    const targetPath = assertExtractTargetInsideRoot(args.destinationDir, path);
    mkdirSync(dirname(targetPath), { recursive: true });
    writeFileSync(targetPath, await entry.async("nodebuffer"));
  }
  return result;
}
var __testOnly_cmsThemePackageSafety = {
  normalizeZipPath
};
// packages/cms-theme-compile/src/runtimeEntry.ts
import { existsSync, writeFileSync as writeFileSync2 } from "node:fs";
import { join } from "node:path";
var COMPILED_MANIFEST_NAME = "cms-theme.compiled.manifest.json";
var PLATFORM_RESERVED_DIR_NAME = "_platform";
function buildReservedBlockRouterSource() {
  return `---
import ReservedBlockRouter from "../../${PLATFORM_RESERVED_DIR_NAME}/standard-blocks/CmsReservedBlockRouter.astro";
import MarketingBlockRenderer from "./components/MarketingBlockRenderer.astro";

const { type, data } = Astro.props;
---

<ReservedBlockRouter type={type} data={data} themeRenderer={MarketingBlockRenderer} />
`;
}
function writeRuntimeEntry(themeDir) {
  const hasHeader = existsSync(join(themeDir, "src/components/SiteHeader.astro"));
  const hasFooter = existsSync(join(themeDir, "src/components/SiteFooter.astro"));
  const entryLines = [
    'export { default as blockRenderer } from "./CmsReservedBlockRouter.astro";',
    'export { default as baseLayout } from "./layouts/BaseLayout.astro";',
    ...hasHeader ? ['export { default as siteHeader } from "./components/SiteHeader.astro";'] : [],
    ...hasFooter ? ['export { default as siteFooter } from "./components/SiteFooter.astro";'] : [],
    'export { default as blockLayout } from "../../_shared/BlockLayout.astro";',
    'export { groupBlocksBySection } from "../../_shared/blockLayout";',
    'export { default as draftPage } from "./CmsRuntimeDraftPage.astro";',
    ""
  ];
  writeFileSync2(join(themeDir, "src/cms-runtime-entry.ts"), entryLines.join(`
`));
  writeFileSync2(join(themeDir, "src/CmsReservedBlockRouter.astro"), buildReservedBlockRouterSource());
  const draftImports = [
    'import BaseLayout from "./layouts/BaseLayout.astro";',
    ...hasHeader ? ['import SiteHeader from "./components/SiteHeader.astro";'] : [],
    ...hasFooter ? ['import SiteFooter from "./components/SiteFooter.astro";'] : [],
    'import CmsBlockRouter from "./CmsReservedBlockRouter.astro";',
    'import BlockLayout from "../../_shared/BlockLayout.astro";',
    'import { groupBlocksBySection } from "../../_shared/blockLayout";'
  ].join(`
`);
  const headerTag = hasHeader ? "<SiteHeader site={site as any} navigation={navigation as any} />" : "";
  const footerTag = hasFooter ? "<SiteFooter site={site as any} navigation={navigation as any} />" : "";
  writeFileSync2(join(themeDir, "src/CmsRuntimeDraftPage.astro"), `---
${draftImports}

const {
  bundle,
  mode = "publish",
  brandStyleTag = "",
  bridgeScript = "",
  formHandlerScript = "",
  devReloadScript = "",
} = Astro.props;

const { page, blocks, navigation } = bundle;
const site = bundle.site;
const layoutDefaults = bundle.layoutDefaults;
const sortedBlocks = [...blocks].sort((a, b) => a.displayOrder - b.displayOrder);
const sections = bundle.sections ?? [];
const blockGroups = groupBlocksBySection(sortedBlocks, sections);
const title = page.seoTitle || page.title || site.seoTitle || site.name;
const description = page.seoDescription || page.description || site.seoDescription || "";
const ogImage = page.seoImage || site.seoImage || site.brandSettings?.logoUrl;
const canonicalUrl = bundle.pagePath;
const isPreview = mode === "preview";
const hasPublicFormBlocks = blocks.some(
  (block) => block.type === "form" && typeof block.data?.formId === "string" && block.data.formId.length > 0,
);
const embeddedFormVars = bundle.brand?.embeddedFormVars;
const blockDataForRender = (block) =>
  block.type === "form" && embeddedFormVars
    ? { ...block.data, __cmsSiteEmbeddedFormVars: embeddedFormVars }
    : block.data;
---

<BaseLayout
  title={title}
  description={description}
  siteName={site.name}
  brand={site.brandSettings as any}
  ogImage={ogImage}
  siteOrigin={bundle.targetUrl}
  canonicalUrl={canonicalUrl}
  formHandler={!isPreview && hasPublicFormBlocks ? { apiOrigin: bundle.publicApiOrigin, tenantId: bundle.tenantId } : undefined}
>
  {/* BaseLayout's head styles have already been emitted. This body-positioned
      :root layer wins equal-specificity theme defaults by document order. */}
  {brandStyleTag ? <Fragment set:html={brandStyleTag} /> : null}
  ${headerTag}
  <main data-cms-preview-canvas={isPreview ? true : undefined}>
    {blockGroups.map((group) => (
      <BlockLayout layout={group.layout ?? undefined} defaults={layoutDefaults} sectionId={group.section?.id}>
        {group.blocks.map((block) => (
          isPreview ? (
            <div data-cms-block-id={block.id} data-cms-block-type={block.type}>
              <CmsBlockRouter type={block.type} data={blockDataForRender(block)} />
            </div>
          ) : (
            <CmsBlockRouter type={block.type} data={blockDataForRender(block)} />
          )
        ))}
      </BlockLayout>
    ))}
  </main>
  ${footerTag}

  {isPreview && formHandlerScript ? <Fragment set:html={formHandlerScript} /> : null}
  {isPreview && bridgeScript ? <Fragment set:html={bridgeScript} /> : null}
  {isPreview && devReloadScript ? <Fragment set:html={devReloadScript} /> : null}
</BaseLayout>
`);
}
function writeCompileScript(workRoot, themeDir, outputDir) {
  const scriptPath = join(workRoot, "compile-runtime.mjs");
  writeFileSync2(scriptPath, `import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const themeDir = ${JSON.stringify(themeDir)};
const outputDir = ${JSON.stringify(outputDir)};
const themeRequire = createRequire(path.join(themeDir, "package.json"));
const astroRoot = path.dirname(themeRequire.resolve("astro/package.json"));
const viteRoot = path.dirname(themeRequire.resolve("vite/package.json"));
const { default: astroPlugin } = await import(pathToFileURL(path.join(astroRoot, "dist/vite-plugin-astro/index.js")));
const { resolveConfig, createSettings } = await import(pathToFileURL(path.join(astroRoot, "dist/core/config/index.js")));
const { Logger } = await import(pathToFileURL(path.join(astroRoot, "dist/core/logger/core.js")));
const { nodeLogDestination } = await import(pathToFileURL(path.join(astroRoot, "dist/core/logger/node.js")));
const { build } = await import(pathToFileURL(path.join(viteRoot, "dist/node/index.js")));
const { astroConfig } = await resolveConfig({ root: themeDir, logLevel: "info", mode: "production" }, "build");
const settings = await createSettings(astroConfig, themeDir);
const logger = new Logger({ level: "info", dest: nodeLogDestination });
await build({
  root: themeDir,
  configFile: false,
  publicDir: false,
  plugins: [astroPlugin({ settings, logger })],
  build: {
    ssr: true,
    target: "node20",
    outDir: path.join(outputDir, "dist"),
    emptyOutDir: true,
    lib: {
      entry: path.join(themeDir, "src/cms-runtime-entry.ts"),
      formats: ["es"],
      fileName: () => "runtime.mjs",
    },
    rollupOptions: {
      external: [
        "astro",
        "astro/container",
        "astro/compiler-runtime",
        "astro/runtime/server/index.js",
        /^astro\\/runtime\\//,
      ],
      output: {
        format: "es",
        entryFileNames: "runtime.mjs",
        chunkFileNames: "chunks/[name]-[hash].mjs",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
  resolve: { preserveSymlinks: true },
});
`);
  return scriptPath;
}
// packages/cms-theme-compile/src/compile.ts
import { createHash as createHash2 } from "node:crypto";
import { execFile } from "node:child_process";
import {
  cpSync,
  existsSync as existsSync2,
  mkdirSync as mkdirSync2,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync as writeFileSync3
} from "node:fs";
import { tmpdir } from "node:os";
import { join as join2, resolve as resolve2 } from "node:path";
import { promisify } from "node:util";
import JSZip2 from "jszip";

// packages/cms-theme-compile/src/runtimeContract.ts
var LEGACY_COMPILED_THEME_RUNTIME_CONTRACT_VERSION = 1;
var COMPILED_THEME_RUNTIME_COMPILE_TARGET = 4;
var COMPILED_THEME_RUNTIME_MIN_SUPPORTED = LEGACY_COMPILED_THEME_RUNTIME_CONTRACT_VERSION;
var COMPILED_THEME_RUNTIME_LATEST_SUPPORTED = COMPILED_THEME_RUNTIME_COMPILE_TARGET;
var COMPILED_THEME_RUNTIME_BRAND_INJECTION_MIN = 2;
var COMPILED_THEME_RUNTIME_RESERVED_ROUTING_MIN = 3;
var COMPILED_THEME_RUNTIME_CANVAS_ANNOTATIONS_MIN = 4;
var CMS_PUBLISH_MIN_RUNTIME = COMPILED_THEME_RUNTIME_COMPILE_TARGET;
function isSupportedCompiledThemeRuntimeVersion(version) {
  return Number.isInteger(version) && version >= COMPILED_THEME_RUNTIME_MIN_SUPPORTED && version <= COMPILED_THEME_RUNTIME_LATEST_SUPPORTED;
}
function isPublishableCompiledThemeRuntimeVersion(version) {
  return isSupportedCompiledThemeRuntimeVersion(version) && version >= CMS_PUBLISH_MIN_RUNTIME;
}

// packages/cms-theme-compile/src/compile.ts
var execFileAsync = promisify(execFile);
var DEFAULT_STEP_TIMEOUT_MS = 120000;
function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const absolute = join2(dir, entry);
    const stat = statSync(absolute);
    if (stat.isDirectory()) {
      out.push(...walkFiles(absolute));
    } else if (stat.isFile()) {
      out.push(absolute);
    }
  }
  return out;
}
function hashDirectory(dir) {
  const hash = createHash2("sha256");
  for (const file of walkFiles(dir).sort()) {
    hash.update(file.slice(dir.length + 1));
    hash.update(readFileSync(file));
  }
  return `sha256:${hash.digest("hex")}`;
}
function buildBlockCapabilityManifest(themeManifest, supportedBlockTypes) {
  const customBlocksByType = new Map(themeManifest.customBlocks.map((block) => [block.type, block]));
  const standardBlockTypes = new Set(CMS_STANDARD_BLOCK_TYPES);
  const standardEmailBlockTypes = new Set(CMS_STANDARD_EMAIL_BLOCK_TYPES);
  const blockCapabilities = {};
  const supportedBlockTypesBySurface = {
    web: [],
    email: []
  };
  for (const blockType of supportedBlockTypes) {
    const customBlock = customBlocksByType.get(blockType);
    if (isCmsReservedPlatformBlockType(blockType)) {
      blockCapabilities[blockType] = createCmsReservedPlatformBlockCapability();
    } else if (customBlock) {
      blockCapabilities[blockType] = deriveCmsBlockCapability(customBlock);
    } else if (standardBlockTypes.has(blockType)) {
      blockCapabilities[blockType] = createCmsStandardBlockCapability();
    } else if (standardEmailBlockTypes.has(blockType)) {
      blockCapabilities[blockType] = createCmsStandardEmailBlockCapability(blockType);
    } else {
      blockCapabilities[blockType] = deriveCmsBlockCapability({});
    }
  }
  for (const [blockType, capability] of Object.entries(blockCapabilities)) {
    for (const surface of capability.surfaces) {
      supportedBlockTypesBySurface[surface].push(blockType);
    }
  }
  return { supportedBlockTypesBySurface, blockCapabilities };
}
async function zipDirectory(dir) {
  const zip = new JSZip2;
  for (const file of walkFiles(dir)) {
    const relativePath = file.slice(dir.length + 1).replace(/\\/g, "/");
    if (relativePath === "node_modules")
      continue;
    if (relativePath.startsWith("node_modules/"))
      continue;
    zip.file(relativePath, readFileSync(file));
  }
  return await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 9 }
  });
}
async function compileThemeSource(input) {
  const stepTimeout = input.stepTimeoutMs ?? DEFAULT_STEP_TIMEOUT_MS;
  const workRoot = mkdtempSync(join2(input.workRootBase ?? tmpdir(), "cms-theme-compile-"));
  try {
    const themesRoot = join2(workRoot, "repo-themes");
    const themeDir = join2(themesRoot, input.themeSlug);
    const outputDir = join2(workRoot, "compiled");
    mkdirSync2(themeDir, { recursive: true });
    mkdirSync2(outputDir, { recursive: true });
    const validation = await extractValidatedCmsThemePackage({
      buffer: input.sourceBuffer,
      destinationDir: themeDir,
      contentType: input.contentType ?? "application/zip",
      expectedThemeSlug: input.themeSlug,
      expectedPackageHash: input.packageHash
    });
    const siblingSharedDir = join2(themesRoot, "_shared");
    const bundledSharedDir = join2(themeDir, "_shared");
    if (existsSync2(bundledSharedDir)) {
      cpSync(bundledSharedDir, siblingSharedDir, { recursive: true });
    } else if (input.sharedBundleDir && existsSync2(join2(input.sharedBundleDir, "BlockLayout.astro"))) {
      cpSync(input.sharedBundleDir, siblingSharedDir, { recursive: true });
    }
    if (!existsSync2(join2(siblingSharedDir, "BlockLayout.astro"))) {
      throw new Error("Theme package must include _shared/ as a sibling-compatible bundle for runtime compilation");
    }
    const platformSharedSource = input.sharedBundleDir ? join2(input.sharedBundleDir, "standard-blocks") : undefined;
    if (!platformSharedSource || !existsSync2(join2(platformSharedSource, "CmsReservedBlockRouter.astro"))) {
      throw new Error("Compile host is missing the platform standard-blocks bundle required for reserved-type routing (check CMS_THEME_SHARED_DIR)");
    }
    cpSync(platformSharedSource, join2(themesRoot, PLATFORM_RESERVED_DIR_NAME, "standard-blocks"), { recursive: true });
    const platformCmsText = input.sharedBundleDir ? join2(input.sharedBundleDir, "CmsText.astro") : undefined;
    if (!platformCmsText || !existsSync2(platformCmsText)) {
      throw new Error("Compile host is missing the platform CmsText.astro required by standard-block inline editing (check CMS_THEME_SHARED_DIR)");
    }
    cpSync(platformCmsText, join2(themesRoot, PLATFORM_RESERVED_DIR_NAME, "CmsText.astro"));
    if (input.astroVersion) {
      const pkgPath = join2(themeDir, "package.json");
      if (existsSync2(pkgPath)) {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
        if (pkg.dependencies?.astro)
          pkg.dependencies.astro = input.astroVersion;
        if (pkg.devDependencies?.astro)
          pkg.devDependencies.astro = input.astroVersion;
        pkg.overrides = { ...pkg.overrides ?? {}, astro: input.astroVersion };
        writeFileSync3(pkgPath, JSON.stringify(pkg, null, 2));
      }
    }
    writeRuntimeEntry(themeDir);
    const compileScript = writeCompileScript(workRoot, themeDir, outputDir);
    await execFileAsync("bun", ["install", "--no-progress", "--ignore-scripts"], {
      cwd: themeDir,
      timeout: stepTimeout
    });
    await execFileAsync("bun", [compileScript], {
      cwd: themeDir,
      timeout: stepTimeout
    });
    if (existsSync2(join2(themeDir, "public"))) {
      cpSync(join2(themeDir, "public"), join2(outputDir, "public"), { recursive: true });
    } else {
      mkdirSync2(join2(outputDir, "public"), { recursive: true });
    }
    const runtimeHash = hashDirectory(join2(outputDir, "dist"));
    const supportedBlockTypes = [
      ...new Set([
        ...validation.manifest.supportedBlockTypes,
        ...CMS_STANDARD_BLOCK_TYPES,
        ...CMS_STANDARD_EMAIL_BLOCK_TYPES
      ])
    ];
    const blockCapabilityManifest = buildBlockCapabilityManifest(validation.manifest, supportedBlockTypes);
    const manifest = {
      schemaVersion: 1,
      runtimeContractVersion: COMPILED_THEME_RUNTIME_COMPILE_TARGET,
      compileShape: "vite-library-astro-plugin",
      theme: {
        id: input.themeId,
        slug: validation.manifest.themeSlug,
        name: validation.manifest.name ?? validation.manifest.themeSlug
      },
      sourcePackageHash: validation.packageHash,
      runtimeHash,
      runtimeEntry: "dist/runtime.mjs",
      runtimeExports: {
        blockRenderer: "blockRenderer",
        baseLayout: "baseLayout",
        siteHeader: "siteHeader",
        siteFooter: "siteFooter",
        blockLayout: "blockLayout",
        groupBlocksBySection: "groupBlocksBySection",
        draftPage: "draftPage"
      },
      supportedBlockTypes,
      ...blockCapabilityManifest,
      publicDir: "public"
    };
    writeFileSync3(join2(outputDir, COMPILED_MANIFEST_NAME), `${JSON.stringify(manifest, null, 2)}
`);
    const compiledZip = await zipDirectory(outputDir);
    const compiledHash = `sha256:${createHash2("sha256").update(compiledZip).digest("hex")}`;
    return {
      compiledZip,
      manifest,
      compiledHash,
      fileCount: walkFiles(outputDir).length,
      sizeBytes: compiledZip.byteLength
    };
  } finally {
    rmSync(resolve2(workRoot), { recursive: true, force: true });
  }
}
// packages/cms-theme-compile/src/compiledManifest.ts
var COMPILED_MANIFEST_REQUIRED_RUNTIME_EXPORTS = [
  "blockRenderer",
  "baseLayout",
  "blockLayout",
  "groupBlocksBySection",
  "draftPage"
];

class CompiledThemeManifestError extends Error {
  constructor(message) {
    super(message);
    this.name = "CompiledThemeManifestError";
  }
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isSafeRelativeManifestPath(value) {
  if (typeof value !== "string" || value.length === 0)
    return false;
  if (value.startsWith("/") || value.includes("\\") || value.includes("\x00")) {
    return false;
  }
  return !value.split("/").some((segment) => segment === "..");
}
function parseCompiledThemeManifestDocument(value) {
  if (!isRecord(value)) {
    throw new CompiledThemeManifestError("compiled theme manifest must be an object");
  }
  const rawVersion = value.runtimeContractVersion;
  const runtimeContractVersion = rawVersion === undefined ? LEGACY_COMPILED_THEME_RUNTIME_CONTRACT_VERSION : rawVersion;
  if (typeof runtimeContractVersion !== "number" || !Number.isInteger(runtimeContractVersion) || runtimeContractVersion < COMPILED_THEME_RUNTIME_MIN_SUPPORTED || runtimeContractVersion > COMPILED_THEME_RUNTIME_LATEST_SUPPORTED) {
    throw new CompiledThemeManifestError(`unsupported compiled theme runtime contract version: ${String(runtimeContractVersion)}`);
  }
  if (value.schemaVersion !== 1 || value.compileShape !== "vite-library-astro-plugin" || typeof value.sourcePackageHash !== "string" || typeof value.runtimeHash !== "string" || !isSafeRelativeManifestPath(value.runtimeEntry) || !isSafeRelativeManifestPath(value.publicDir) || !Array.isArray(value.supportedBlockTypes) || !value.supportedBlockTypes.every((item) => typeof item === "string") || !isRecord(value.theme) || typeof value.theme.id !== "string" || typeof value.theme.slug !== "string" || typeof value.theme.name !== "string" || !isRecord(value.runtimeExports)) {
    throw new CompiledThemeManifestError("compiled theme manifest failed structural validation");
  }
  if (!Object.values(value.runtimeExports).every((exportName) => typeof exportName === "string")) {
    throw new CompiledThemeManifestError("compiled theme manifest contains an invalid runtime export");
  }
  for (const name of COMPILED_MANIFEST_REQUIRED_RUNTIME_EXPORTS) {
    if (typeof value.runtimeExports[name] !== "string") {
      throw new CompiledThemeManifestError(`compiled theme manifest is missing runtime export ${name}`);
    }
  }
  const supportedBlockTypesBySurface = value.supportedBlockTypesBySurface;
  if (supportedBlockTypesBySurface !== undefined && (!isRecord(supportedBlockTypesBySurface) || !Object.entries(supportedBlockTypesBySurface).every(([surface, blockTypes]) => (surface === "web" || surface === "email") && Array.isArray(blockTypes) && blockTypes.every((blockType) => typeof blockType === "string")))) {
    throw new CompiledThemeManifestError("compiled theme manifest contains invalid surface block types");
  }
  if (value.blockCapabilities !== undefined && !isRecord(value.blockCapabilities)) {
    throw new CompiledThemeManifestError("compiled theme manifest contains invalid block capabilities");
  }
  const manifest = {
    schemaVersion: 1,
    runtimeContractVersion,
    compileShape: "vite-library-astro-plugin",
    theme: {
      id: value.theme.id,
      slug: value.theme.slug,
      name: value.theme.name
    },
    sourcePackageHash: value.sourcePackageHash,
    runtimeHash: value.runtimeHash,
    runtimeEntry: value.runtimeEntry,
    runtimeExports: value.runtimeExports,
    supportedBlockTypes: value.supportedBlockTypes,
    ...supportedBlockTypesBySurface === undefined ? {} : {
      supportedBlockTypesBySurface
    },
    ...value.blockCapabilities === undefined ? {} : {
      blockCapabilities: value.blockCapabilities
    },
    publicDir: value.publicDir
  };
  return { manifest, runtimeContractVersion };
}
// packages/brand-kit/src/webSafeFonts.ts
var WEB_SAFE_FONTS = [
  {
    id: "system",
    label: "System default",
    category: "sans",
    stack: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  {
    id: "arial",
    label: "Arial",
    category: "sans",
    stack: "Arial, Helvetica, sans-serif"
  },
  {
    id: "helvetica",
    label: "Helvetica",
    category: "sans",
    stack: '"Helvetica Neue", Helvetica, Arial, sans-serif'
  },
  {
    id: "verdana",
    label: "Verdana",
    category: "sans",
    stack: "Verdana, Geneva, sans-serif"
  },
  {
    id: "tahoma",
    label: "Tahoma",
    category: "sans",
    stack: "Tahoma, Geneva, sans-serif"
  },
  {
    id: "trebuchet",
    label: "Trebuchet MS",
    category: "sans",
    stack: '"Trebuchet MS", "Lucida Sans Unicode", "Lucida Grande", sans-serif'
  },
  {
    id: "georgia",
    label: "Georgia",
    category: "serif",
    stack: 'Georgia, "Times New Roman", Times, serif'
  },
  {
    id: "garamond",
    label: "Garamond (with fallback)",
    category: "serif",
    stack: 'Garamond, "EB Garamond", Georgia, serif'
  },
  {
    id: "ebgaramond",
    label: "EB Garamond",
    category: "serif",
    stack: '"EB Garamond", Garamond, Georgia, serif'
  },
  {
    id: "times",
    label: "Times New Roman",
    category: "serif",
    stack: '"Times New Roman", Times, serif'
  },
  {
    id: "courier",
    label: "Courier New",
    category: "mono",
    stack: '"Courier New", Courier, monospace'
  },
  {
    id: "lucida",
    label: "Lucida Console",
    category: "mono",
    stack: '"Lucida Console", Monaco, monospace'
  },
  {
    id: "inter",
    label: "Inter",
    category: "sans",
    stack: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    webfont: { source: "google", family: "Inter" }
  },
  {
    id: "roboto",
    label: "Roboto",
    category: "sans",
    stack: '"Roboto", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Roboto" }
  },
  {
    id: "opensans",
    label: "Open Sans",
    category: "sans",
    stack: '"Open Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Open Sans" }
  },
  {
    id: "lato",
    label: "Lato",
    category: "sans",
    stack: '"Lato", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Lato" }
  },
  {
    id: "montserrat",
    label: "Montserrat",
    category: "sans",
    stack: '"Montserrat", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Montserrat" }
  },
  {
    id: "poppins",
    label: "Poppins",
    category: "sans",
    stack: '"Poppins", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Poppins" }
  },
  {
    id: "worksans",
    label: "Work Sans",
    category: "sans",
    stack: '"Work Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Work Sans" }
  },
  {
    id: "dmsans",
    label: "DM Sans",
    category: "sans",
    stack: '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "DM Sans" }
  },
  {
    id: "nunito",
    label: "Nunito",
    category: "sans",
    stack: '"Nunito", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Nunito" }
  },
  {
    id: "raleway",
    label: "Raleway",
    category: "sans",
    stack: '"Raleway", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Raleway" }
  },
  {
    id: "spacegrotesk",
    label: "Space Grotesk",
    category: "sans",
    stack: '"Space Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "Space Grotesk" }
  },
  {
    id: "dotsans",
    label: "42dot Sans",
    category: "sans",
    stack: '"42dot Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "42dot Sans" }
  },
  {
    id: "clashgrotesk",
    label: "Clash Grotesk",
    category: "sans",
    stack: '"Clash Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "fontshare", family: "Clash Grotesk" }
  },
  {
    id: "tasaorbiter",
    label: "TASA Orbiter",
    category: "sans",
    stack: '"TASA Orbiter", system-ui, -apple-system, "Segoe UI", sans-serif',
    webfont: { source: "google", family: "TASA Orbiter" }
  },
  {
    id: "playfair",
    label: "Playfair Display",
    category: "serif",
    stack: '"Playfair Display", Georgia, "Times New Roman", serif',
    webfont: { source: "google", family: "Playfair Display" }
  },
  {
    id: "merriweather",
    label: "Merriweather",
    category: "serif",
    stack: '"Merriweather", Georgia, "Times New Roman", serif',
    webfont: { source: "google", family: "Merriweather" }
  },
  {
    id: "jetbrainsmono",
    label: "JetBrains Mono",
    category: "mono",
    stack: '"JetBrains Mono", "Courier New", Courier, monospace',
    webfont: { source: "google", family: "JetBrains Mono" }
  }
];
var BY_ID = new Map(WEB_SAFE_FONTS.map((f) => [f.id, f]));
// packages/brand-kit/src/surfaces.ts
var ROLE_SURFACE_MATRIX = {
  surface: {
    formEmbed: ["--cf-card-bg", "--cf-input-bg"],
    formHosted: ["--cf-bg", "--cf-card-bg", "--cf-input-bg"],
    cms: ["--bg-canvas"],
    shadcn: ["--background", "--card", "--popover"],
    quote: ["--paper"]
  },
  surfaceMuted: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-surface-muted"],
    shadcn: ["--muted"],
    quote: ["--bg"]
  },
  surfaceRaised: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-surface-raised"],
    shadcn: [],
    quote: []
  },
  border: {
    formEmbed: ["--cf-border"],
    formHosted: ["--cf-border"],
    cms: ["--brand-border"],
    shadcn: ["--border", "--input"],
    quote: ["--border"]
  },
  borderStrong: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-border-strong"],
    shadcn: [],
    quote: []
  },
  textPrimary: {
    formEmbed: ["--cf-fg"],
    formHosted: ["--cf-fg"],
    cms: ["--ink"],
    shadcn: ["--foreground", "--card-foreground", "--popover-foreground"],
    quote: ["--ink", "--text"]
  },
  textMuted: {
    formEmbed: ["--cf-muted"],
    formHosted: ["--cf-muted"],
    cms: ["--muted"],
    shadcn: ["--muted-foreground"],
    quote: ["--muted"]
  },
  textOnAction: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-on-primary"],
    shadcn: [],
    quote: []
  },
  actionPrimary: {
    formEmbed: ["--cf-primary"],
    formHosted: ["--cf-primary"],
    cms: ["--brand-primary"],
    shadcn: ["--primary", "--accent"],
    quote: ["--primary"]
  },
  actionPrimaryHover: {
    formEmbed: ["--cf-primary-hover"],
    formHosted: ["--cf-primary-hover"],
    cms: ["--brand-primary-hover"],
    shadcn: [],
    quote: ["--primary-dark"]
  },
  actionPrimaryText: {
    formEmbed: ["--cf-primary-fg"],
    formHosted: ["--cf-primary-fg"],
    cms: ["--brand-primary-fg"],
    shadcn: ["--primary-foreground", "--accent-foreground"],
    quote: ["--primary-fg"]
  },
  actionSecondary: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-action-secondary"],
    shadcn: ["--secondary"],
    quote: []
  },
  actionSecondaryText: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-action-secondary-fg"],
    shadcn: ["--secondary-foreground"],
    quote: []
  },
  focusRing: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-focus-ring"],
    shadcn: ["--ring"],
    quote: []
  },
  brandSecondary: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-secondary"],
    shadcn: [],
    quote: []
  },
  brandAccent: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-accent"],
    shadcn: [],
    quote: ["--peach"]
  }
};
var FONT_SURFACE_MATRIX = {
  headingFontStack: {
    formEmbed: [],
    formHosted: [],
    cms: ["--brand-heading-font"],
    shadcn: [],
    quote: []
  },
  bodyFontStack: {
    formEmbed: ["--cf-font"],
    formHosted: ["--cf-font"],
    cms: ["--brand-body-font"],
    shadcn: ["--form-font-family"],
    quote: []
  }
};
var SHADCN_VAR_KEYS = new Set([
  ...Object.values(ROLE_SURFACE_MATRIX).flatMap((row) => row.shadcn),
  ...Object.values(FONT_SURFACE_MATRIX).flatMap((row) => row.shadcn)
]);
// packages/cms-theme-compile/src/brandStyle.ts
var FONT_PROPERTIES = new Set([
  "--brand-heading-font",
  "--brand-body-font"
]);
var CMS_BRAND_STYLE_PROPERTIES = [
  ...new Set([
    ...Object.values(ROLE_SURFACE_MATRIX).flatMap((surfaces) => surfaces.cms),
    ...FONT_PROPERTIES
  ])
];
var WEB_SAFE_FONT_STACK_SET = new Set(WEB_SAFE_FONTS.map((font) => font.stack));
function safeCssValue(property, value) {
  if (typeof value !== "string" || value.trim().length === 0)
    return;
  const trimmed = value.trim();
  if (FONT_PROPERTIES.has(property)) {
    return WEB_SAFE_FONT_STACK_SET.has(trimmed) ? trimmed : undefined;
  }
  return /[;<>{}@\\()]|\/\*/.test(trimmed) ? undefined : trimmed;
}
function buildCmsBrandDeclarations(vars) {
  if (!vars)
    return "";
  const declarations = [];
  for (const property of CMS_BRAND_STYLE_PROPERTIES) {
    const value = safeCssValue(property, vars[property]);
    if (value !== undefined)
      declarations.push(`${property}:${value};`);
  }
  return declarations.join("");
}
function buildCmsBrandStyleTag(brand) {
  const declarations = buildCmsBrandDeclarations(brand?.cmsVars);
  return declarations ? `<style>:root{${declarations}}</style>` : "";
}
export {
  CMS_BRAND_STYLE_PROPERTIES,
  CMS_PUBLISH_MIN_RUNTIME,
  CMS_RENDERER_EXPORT_MAX_DECODED_BYTES,
  CMS_RENDERER_EXPORT_MAX_FILE_BYTES,
  CMS_RENDERER_EXPORT_MAX_FILE_COUNT,
  CMS_RENDERER_EXPORT_MAX_RESPONSE_BYTES,
  CMS_THEME_PACKAGE_MAX_COMPRESSED_BYTES,
  CMS_THEME_PACKAGE_MAX_FILE_BYTES,
  CMS_THEME_PACKAGE_MAX_FILE_COUNT,
  CMS_THEME_PACKAGE_MAX_UNCOMPRESSED_BYTES,
  COMPILED_MANIFEST_NAME,
  COMPILED_MANIFEST_REQUIRED_RUNTIME_EXPORTS,
  COMPILED_THEME_RUNTIME_BRAND_INJECTION_MIN,
  COMPILED_THEME_RUNTIME_CANVAS_ANNOTATIONS_MIN,
  COMPILED_THEME_RUNTIME_COMPILE_TARGET,
  COMPILED_THEME_RUNTIME_LATEST_SUPPORTED,
  COMPILED_THEME_RUNTIME_MIN_SUPPORTED,
  COMPILED_THEME_RUNTIME_RESERVED_ROUTING_MIN,
  CmsThemePackageValidationError,
  CompiledThemeManifestError,
  LEGACY_COMPILED_THEME_RUNTIME_CONTRACT_VERSION,
  PLATFORM_RESERVED_DIR_NAME,
  __testOnly_cmsThemePackageSafety,
  buildBlockCapabilityManifest,
  buildCmsBrandDeclarations,
  buildCmsBrandStyleTag,
  buildReservedBlockRouterSource,
  compileThemeSource,
  extractValidatedCmsThemePackage,
  getCmsThemePackageContentTypeValidationError,
  isPublishableCompiledThemeRuntimeVersion,
  isSafeRelativeManifestPath,
  isSupportedCompiledThemeRuntimeVersion,
  parseCompiledThemeManifestDocument,
  validateCmsThemePackageBuffer,
  writeCompileScript,
  writeRuntimeEntry
};
