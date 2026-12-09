import { createRequire } from 'module';

createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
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
  __defProp(target, "default", { value: mod, enumerable: true }) ,
  mod
));

// node_modules/inline-style-parser/cjs/index.js
var require_cjs = __commonJS({
  "node_modules/inline-style-parser/cjs/index.js"(exports, module) {
    var COMMENT_REGEX = /\/\*[^*]*\*+([^/*][^*]*\*+)*\//g;
    var NEWLINE_REGEX = /\n/g;
    var WHITESPACE_REGEX = /^\s*/;
    var PROPERTY_REGEX = /^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/;
    var COLON_REGEX = /^:\s*/;
    var VALUE_REGEX = /^((?:'(?:\\'|.)*?'|"(?:\\"|.)*?"|\([^)]*?\)|[^};])+)/;
    var SEMICOLON_REGEX = /^[;\s]*/;
    var TRIM_REGEX = /^\s+|\s+$/g;
    var NEWLINE = "\n";
    var FORWARD_SLASH = "/";
    var ASTERISK = "*";
    var EMPTY_STRING = "";
    var TYPE_COMMENT = "comment";
    var TYPE_DECLARATION = "declaration";
    function index2(style, options) {
      if (typeof style !== "string") {
        throw new TypeError("First argument must be a string");
      }
      if (!style) return [];
      options = options || {};
      var lineno = 1;
      var column = 1;
      function updatePosition(str) {
        var lines = str.match(NEWLINE_REGEX);
        if (lines) lineno += lines.length;
        var i2 = str.lastIndexOf(NEWLINE);
        column = ~i2 ? str.length - i2 : column + str.length;
      }
      function position3() {
        var start2 = { line: lineno, column };
        return function(node) {
          node.position = new Position(start2);
          whitespace2();
          return node;
        };
      }
      function Position(start2) {
        this.start = start2;
        this.end = { line: lineno, column };
        this.source = options.source;
      }
      Position.prototype.content = style;
      function error(msg) {
        var err = new Error(
          options.source + ":" + lineno + ":" + column + ": " + msg
        );
        err.reason = msg;
        err.filename = options.source;
        err.line = lineno;
        err.column = column;
        err.source = style;
        if (options.silent) ;
        else {
          throw err;
        }
      }
      function match(re2) {
        var m2 = re2.exec(style);
        if (!m2) return;
        var str = m2[0];
        updatePosition(str);
        style = style.slice(str.length);
        return m2;
      }
      function whitespace2() {
        match(WHITESPACE_REGEX);
      }
      function comments(rules) {
        var c2;
        rules = rules || [];
        while (c2 = comment()) {
          if (c2 !== false) {
            rules.push(c2);
          }
        }
        return rules;
      }
      function comment() {
        var pos = position3();
        if (FORWARD_SLASH != style.charAt(0) || ASTERISK != style.charAt(1)) return;
        var i2 = 2;
        while (EMPTY_STRING != style.charAt(i2) && (ASTERISK != style.charAt(i2) || FORWARD_SLASH != style.charAt(i2 + 1))) {
          ++i2;
        }
        i2 += 2;
        if (EMPTY_STRING === style.charAt(i2 - 1)) {
          return error("End of comment missing");
        }
        var str = style.slice(2, i2 - 2);
        column += 2;
        updatePosition(str);
        style = style.slice(i2);
        column += 2;
        return pos({
          type: TYPE_COMMENT,
          comment: str
        });
      }
      function declaration() {
        var pos = position3();
        var prop = match(PROPERTY_REGEX);
        if (!prop) return;
        comment();
        if (!match(COLON_REGEX)) return error("property missing ':'");
        var val = match(VALUE_REGEX);
        var ret = pos({
          type: TYPE_DECLARATION,
          property: trim(prop[0].replace(COMMENT_REGEX, EMPTY_STRING)),
          value: val ? trim(val[0].replace(COMMENT_REGEX, EMPTY_STRING)) : EMPTY_STRING
        });
        match(SEMICOLON_REGEX);
        return ret;
      }
      function declarations() {
        var decls = [];
        comments(decls);
        var decl;
        while (decl = declaration()) {
          if (decl !== false) {
            decls.push(decl);
            comments(decls);
          }
        }
        return decls;
      }
      whitespace2();
      return declarations();
    }
    function trim(str) {
      return str ? str.replace(TRIM_REGEX, EMPTY_STRING) : EMPTY_STRING;
    }
    module.exports = index2;
  }
});

// node_modules/style-to-object/cjs/index.js
var require_cjs2 = __commonJS({
  "node_modules/style-to-object/cjs/index.js"(exports) {
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = StyleToObject;
    var inline_style_parser_1 = __importDefault(require_cjs());
    function StyleToObject(style, iterator) {
      let styleObject = null;
      if (!style || typeof style !== "string") {
        return styleObject;
      }
      const declarations = (0, inline_style_parser_1.default)(style);
      const hasIterator = typeof iterator === "function";
      declarations.forEach((declaration) => {
        if (declaration.type !== "declaration") {
          return;
        }
        const { property, value } = declaration;
        if (hasIterator) {
          iterator(property, value, declaration);
        } else if (value) {
          styleObject = styleObject || {};
          styleObject[property] = value;
        }
      });
      return styleObject;
    }
  }
});

// node_modules/style-to-js/cjs/utilities.js
var require_utilities = __commonJS({
  "node_modules/style-to-js/cjs/utilities.js"(exports) {
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.camelCase = void 0;
    var CUSTOM_PROPERTY_REGEX = /^--[a-zA-Z0-9_-]+$/;
    var HYPHEN_REGEX = /-([a-z])/g;
    var NO_HYPHEN_REGEX = /^[^-]+$/;
    var VENDOR_PREFIX_REGEX = /^-(webkit|moz|ms|o|khtml)-/;
    var MS_VENDOR_PREFIX_REGEX = /^-(ms)-/;
    var skipCamelCase = function(property) {
      return !property || NO_HYPHEN_REGEX.test(property) || CUSTOM_PROPERTY_REGEX.test(property);
    };
    var capitalize = function(match, character) {
      return character.toUpperCase();
    };
    var trimHyphen = function(match, prefix) {
      return "".concat(prefix, "-");
    };
    var camelCase = function(property, options) {
      if (options === void 0) {
        options = {};
      }
      if (skipCamelCase(property)) {
        return property;
      }
      property = property.toLowerCase();
      if (options.reactCompat) {
        property = property.replace(MS_VENDOR_PREFIX_REGEX, trimHyphen);
      } else {
        property = property.replace(VENDOR_PREFIX_REGEX, trimHyphen);
      }
      return property.replace(HYPHEN_REGEX, capitalize);
    };
    exports.camelCase = camelCase;
  }
});

// node_modules/style-to-js/cjs/index.js
var require_cjs3 = __commonJS({
  "node_modules/style-to-js/cjs/index.js"(exports, module) {
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    var style_to_object_1 = __importDefault(require_cjs2());
    var utilities_1 = require_utilities();
    function StyleToJS(style, options) {
      var output = {};
      if (!style || typeof style !== "string") {
        return output;
      }
      (0, style_to_object_1.default)(style, function(property, value) {
        if (property && value) {
          output[(0, utilities_1.camelCase)(property, options)] = value;
        }
      });
      return output;
    }
    StyleToJS.default = StyleToJS;
    module.exports = StyleToJS;
  }
});

// node_modules/comma-separated-tokens/index.js
function stringify(values, options) {
  const settings = {};
  const input = values[values.length - 1] === "" ? [...values, ""] : values;
  return input.join(
    (settings.padRight ? " " : "") + "," + (settings.padLeft === false ? "" : " ")
  ).trim();
}

// node_modules/devlop/lib/default.js
function ok() {
}

// node_modules/estree-util-is-identifier-name/lib/index.js
var nameRe = /^[$_\p{ID_Start}][$_\u{200C}\u{200D}\p{ID_Continue}]*$/u;
var nameReJsx = /^[$_\p{ID_Start}][-$_\u{200C}\u{200D}\p{ID_Continue}]*$/u;
var emptyOptions = {};
function name(name2, options) {
  const settings = emptyOptions;
  const re2 = settings.jsx ? nameReJsx : nameRe;
  return re2.test(name2);
}

// node_modules/hast-util-whitespace/lib/index.js
var re = /[ \t\n\f\r]/g;
function whitespace(thing) {
  return typeof thing === "object" ? thing.type === "text" ? empty(thing.value) : false : empty(thing);
}
function empty(value) {
  return value.replace(re, "") === "";
}

// node_modules/property-information/lib/util/schema.js
var Schema = class {
  /**
   * @param {SchemaType['property']} property
   *   Property.
   * @param {SchemaType['normal']} normal
   *   Normal.
   * @param {Space | undefined} [space]
   *   Space.
   * @returns
   *   Schema.
   */
  constructor(property, normal, space) {
    this.normal = normal;
    this.property = property;
    if (space) {
      this.space = space;
    }
  }
};
Schema.prototype.normal = {};
Schema.prototype.property = {};
Schema.prototype.space = void 0;

// node_modules/property-information/lib/util/merge.js
function merge(definitions, space) {
  const property = {};
  const normal = {};
  for (const definition of definitions) {
    Object.assign(property, definition.property);
    Object.assign(normal, definition.normal);
  }
  return new Schema(property, normal, space);
}

// node_modules/property-information/lib/normalize.js
function normalize(value) {
  return value.toLowerCase();
}

// node_modules/property-information/lib/util/info.js
var Info = class {
  /**
   * @param {string} property
   *   Property.
   * @param {string} attribute
   *   Attribute.
   * @returns
   *   Info.
   */
  constructor(property, attribute) {
    this.attribute = attribute;
    this.property = property;
  }
};
Info.prototype.attribute = "";
Info.prototype.booleanish = false;
Info.prototype.boolean = false;
Info.prototype.commaOrSpaceSeparated = false;
Info.prototype.commaSeparated = false;
Info.prototype.defined = false;
Info.prototype.mustUseProperty = false;
Info.prototype.number = false;
Info.prototype.overloadedBoolean = false;
Info.prototype.property = "";
Info.prototype.spaceSeparated = false;
Info.prototype.space = void 0;

// node_modules/property-information/lib/util/types.js
var types_exports = {};
__export(types_exports, {
  boolean: () => boolean,
  booleanish: () => booleanish,
  commaOrSpaceSeparated: () => commaOrSpaceSeparated,
  commaSeparated: () => commaSeparated,
  number: () => number,
  overloadedBoolean: () => overloadedBoolean,
  spaceSeparated: () => spaceSeparated
});
var powers = 0;
var boolean = increment();
var booleanish = increment();
var overloadedBoolean = increment();
var number = increment();
var spaceSeparated = increment();
var commaSeparated = increment();
var commaOrSpaceSeparated = increment();
function increment() {
  return 2 ** ++powers;
}

// node_modules/property-information/lib/util/defined-info.js
var checks = (
  /** @type {ReadonlyArray<keyof typeof types>} */
  Object.keys(types_exports)
);
var DefinedInfo = class extends Info {
  /**
   * @constructor
   * @param {string} property
   *   Property.
   * @param {string} attribute
   *   Attribute.
   * @param {number | null | undefined} [mask]
   *   Mask.
   * @param {Space | undefined} [space]
   *   Space.
   * @returns
   *   Info.
   */
  constructor(property, attribute, mask, space) {
    let index2 = -1;
    super(property, attribute);
    mark(this, "space", space);
    if (typeof mask === "number") {
      while (++index2 < checks.length) {
        const check = checks[index2];
        mark(this, checks[index2], (mask & types_exports[check]) === types_exports[check]);
      }
    }
  }
};
DefinedInfo.prototype.defined = true;
function mark(values, key, value) {
  if (value) {
    values[key] = value;
  }
}

// node_modules/property-information/lib/util/create.js
function create(definition) {
  const properties = {};
  const normals = {};
  for (const [property, value] of Object.entries(definition.properties)) {
    const info = new DefinedInfo(
      property,
      definition.transform(definition.attributes || {}, property),
      value,
      definition.space
    );
    if (definition.mustUseProperty && definition.mustUseProperty.includes(property)) {
      info.mustUseProperty = true;
    }
    properties[property] = info;
    normals[normalize(property)] = property;
    normals[normalize(info.attribute)] = property;
  }
  return new Schema(properties, normals, definition.space);
}

// node_modules/property-information/lib/aria.js
var aria = create({
  properties: {
    ariaActiveDescendant: null,
    ariaAtomic: booleanish,
    ariaAutoComplete: null,
    ariaBusy: booleanish,
    ariaChecked: booleanish,
    ariaColCount: number,
    ariaColIndex: number,
    ariaColSpan: number,
    ariaControls: spaceSeparated,
    ariaCurrent: null,
    ariaDescribedBy: spaceSeparated,
    ariaDetails: null,
    ariaDisabled: booleanish,
    ariaDropEffect: spaceSeparated,
    ariaErrorMessage: null,
    ariaExpanded: booleanish,
    ariaFlowTo: spaceSeparated,
    ariaGrabbed: booleanish,
    ariaHasPopup: null,
    ariaHidden: booleanish,
    ariaInvalid: null,
    ariaKeyShortcuts: null,
    ariaLabel: null,
    ariaLabelledBy: spaceSeparated,
    ariaLevel: number,
    ariaLive: null,
    ariaModal: booleanish,
    ariaMultiLine: booleanish,
    ariaMultiSelectable: booleanish,
    ariaOrientation: null,
    ariaOwns: spaceSeparated,
    ariaPlaceholder: null,
    ariaPosInSet: number,
    ariaPressed: booleanish,
    ariaReadOnly: booleanish,
    ariaRelevant: null,
    ariaRequired: booleanish,
    ariaRoleDescription: spaceSeparated,
    ariaRowCount: number,
    ariaRowIndex: number,
    ariaRowSpan: number,
    ariaSelected: booleanish,
    ariaSetSize: number,
    ariaSort: null,
    ariaValueMax: number,
    ariaValueMin: number,
    ariaValueNow: number,
    ariaValueText: null,
    role: null
  },
  transform(_2, property) {
    return property === "role" ? property : "aria-" + property.slice(4).toLowerCase();
  }
});

// node_modules/property-information/lib/util/case-sensitive-transform.js
function caseSensitiveTransform(attributes, attribute) {
  return attribute in attributes ? attributes[attribute] : attribute;
}

// node_modules/property-information/lib/util/case-insensitive-transform.js
function caseInsensitiveTransform(attributes, property) {
  return caseSensitiveTransform(attributes, property.toLowerCase());
}

// node_modules/property-information/lib/html.js
var html = create({
  attributes: {
    acceptcharset: "accept-charset",
    classname: "class",
    htmlfor: "for",
    httpequiv: "http-equiv"
  },
  mustUseProperty: ["checked", "multiple", "muted", "selected"],
  properties: {
    // Standard Properties.
    abbr: null,
    accept: commaSeparated,
    acceptCharset: spaceSeparated,
    accessKey: spaceSeparated,
    action: null,
    allow: null,
    allowFullScreen: boolean,
    allowPaymentRequest: boolean,
    allowUserMedia: boolean,
    alpha: boolean,
    alt: null,
    as: null,
    async: boolean,
    autoCapitalize: null,
    autoComplete: spaceSeparated,
    autoFocus: boolean,
    autoPlay: boolean,
    blocking: spaceSeparated,
    capture: null,
    charSet: null,
    checked: boolean,
    cite: null,
    className: spaceSeparated,
    closedBy: null,
    colorSpace: null,
    cols: number,
    colSpan: number,
    command: null,
    commandFor: null,
    content: null,
    contentEditable: booleanish,
    controls: boolean,
    controlsList: spaceSeparated,
    coords: number | commaSeparated,
    crossOrigin: null,
    data: null,
    dateTime: null,
    decoding: null,
    default: boolean,
    defer: boolean,
    dir: null,
    dirName: null,
    disabled: boolean,
    download: overloadedBoolean,
    draggable: booleanish,
    encType: null,
    enterKeyHint: null,
    fetchPriority: null,
    form: null,
    formAction: null,
    formEncType: null,
    formMethod: null,
    formNoValidate: boolean,
    formTarget: null,
    headers: spaceSeparated,
    height: number,
    hidden: overloadedBoolean,
    high: number,
    href: null,
    hrefLang: null,
    htmlFor: spaceSeparated,
    httpEquiv: spaceSeparated,
    id: null,
    imageSizes: null,
    imageSrcSet: null,
    inert: boolean,
    inputMode: null,
    integrity: null,
    is: null,
    isMap: boolean,
    itemId: null,
    itemProp: spaceSeparated,
    itemRef: spaceSeparated,
    itemScope: boolean,
    itemType: spaceSeparated,
    kind: null,
    label: null,
    lang: null,
    language: null,
    list: null,
    loading: null,
    loop: boolean,
    low: number,
    manifest: null,
    max: null,
    maxLength: number,
    media: null,
    method: null,
    min: null,
    minLength: number,
    multiple: boolean,
    muted: boolean,
    name: null,
    nonce: null,
    noModule: boolean,
    noValidate: boolean,
    onAbort: null,
    onAfterPrint: null,
    onAuxClick: null,
    onBeforeMatch: null,
    onBeforePrint: null,
    onBeforeToggle: null,
    onBeforeUnload: null,
    onBlur: null,
    onCancel: null,
    onCanPlay: null,
    onCanPlayThrough: null,
    onChange: null,
    onClick: null,
    onClose: null,
    onContextLost: null,
    onContextMenu: null,
    onContextRestored: null,
    onCopy: null,
    onCueChange: null,
    onCut: null,
    onDblClick: null,
    onDrag: null,
    onDragEnd: null,
    onDragEnter: null,
    onDragExit: null,
    onDragLeave: null,
    onDragOver: null,
    onDragStart: null,
    onDrop: null,
    onDurationChange: null,
    onEmptied: null,
    onEnded: null,
    onError: null,
    onFocus: null,
    onFormData: null,
    onHashChange: null,
    onInput: null,
    onInvalid: null,
    onKeyDown: null,
    onKeyPress: null,
    onKeyUp: null,
    onLanguageChange: null,
    onLoad: null,
    onLoadedData: null,
    onLoadedMetadata: null,
    onLoadEnd: null,
    onLoadStart: null,
    onMessage: null,
    onMessageError: null,
    onMouseDown: null,
    onMouseEnter: null,
    onMouseLeave: null,
    onMouseMove: null,
    onMouseOut: null,
    onMouseOver: null,
    onMouseUp: null,
    onOffline: null,
    onOnline: null,
    onPageHide: null,
    onPageShow: null,
    onPaste: null,
    onPause: null,
    onPlay: null,
    onPlaying: null,
    onPopState: null,
    onProgress: null,
    onRateChange: null,
    onRejectionHandled: null,
    onReset: null,
    onResize: null,
    onScroll: null,
    onScrollEnd: null,
    onSecurityPolicyViolation: null,
    onSeeked: null,
    onSeeking: null,
    onSelect: null,
    onSlotChange: null,
    onStalled: null,
    onStorage: null,
    onSubmit: null,
    onSuspend: null,
    onTimeUpdate: null,
    onToggle: null,
    onUnhandledRejection: null,
    onUnload: null,
    onVolumeChange: null,
    onWaiting: null,
    onWheel: null,
    open: boolean,
    optimum: number,
    pattern: null,
    ping: spaceSeparated,
    placeholder: null,
    playsInline: boolean,
    popover: null,
    popoverTarget: null,
    popoverTargetAction: null,
    poster: null,
    preload: null,
    readOnly: boolean,
    referrerPolicy: null,
    rel: spaceSeparated,
    required: boolean,
    reversed: boolean,
    rows: number,
    rowSpan: number,
    sandbox: spaceSeparated,
    scope: null,
    scoped: boolean,
    seamless: boolean,
    selected: boolean,
    shadowRootClonable: boolean,
    shadowRootCustomElementRegistry: boolean,
    shadowRootDelegatesFocus: boolean,
    shadowRootMode: null,
    shadowRootSerializable: boolean,
    shape: null,
    size: number,
    sizes: null,
    slot: null,
    span: number,
    spellCheck: booleanish,
    src: null,
    srcDoc: null,
    srcLang: null,
    srcSet: null,
    start: number,
    step: null,
    style: null,
    tabIndex: number,
    target: null,
    title: null,
    translate: null,
    type: null,
    typeMustMatch: boolean,
    useMap: null,
    value: booleanish,
    width: number,
    wrap: null,
    writingSuggestions: null,
    // Legacy.
    // See: https://html.spec.whatwg.org/#other-elements,-attributes-and-apis
    align: null,
    // Several. Use CSS `text-align` instead,
    aLink: null,
    // `<body>`. Use CSS `a:active {color}` instead
    archive: spaceSeparated,
    // `<object>`. List of URIs to archives
    axis: null,
    // `<td>` and `<th>`. Use `scope` on `<th>`
    background: null,
    // `<body>`. Use CSS `background-image` instead
    bgColor: null,
    // `<body>` and table elements. Use CSS `background-color` instead
    border: number,
    // `<table>`. Use CSS `border-width` instead,
    borderColor: null,
    // `<table>`. Use CSS `border-color` instead,
    bottomMargin: number,
    // `<body>`
    cellPadding: null,
    // `<table>`
    cellSpacing: null,
    // `<table>`
    char: null,
    // Several table elements. When `align=char`, sets the character to align on
    charOff: null,
    // Several table elements. When `char`, offsets the alignment
    classId: null,
    // `<object>`
    clear: null,
    // `<br>`. Use CSS `clear` instead
    code: null,
    // `<object>`
    codeBase: null,
    // `<object>`
    codeType: null,
    // `<object>`
    color: null,
    // `<font>` and `<hr>`. Use CSS instead
    compact: boolean,
    // Lists. Use CSS to reduce space between items instead
    declare: boolean,
    // `<object>`
    event: null,
    // `<script>`
    face: null,
    // `<font>`. Use CSS instead
    frame: null,
    // `<table>`
    frameBorder: null,
    // `<iframe>`. Use CSS `border` instead
    hSpace: number,
    // `<img>` and `<object>`
    leftMargin: number,
    // `<body>`
    link: null,
    // `<body>`. Use CSS `a:link {color: *}` instead
    longDesc: null,
    // `<frame>`, `<iframe>`, and `<img>`. Use an `<a>`
    lowSrc: null,
    // `<img>`. Use a `<picture>`
    marginHeight: number,
    // `<body>`
    marginWidth: number,
    // `<body>`
    noResize: boolean,
    // `<frame>`
    noHref: boolean,
    // `<area>`. Use no href instead of an explicit `nohref`
    noShade: boolean,
    // `<hr>`. Use background-color and height instead of borders
    noWrap: boolean,
    // `<td>` and `<th>`
    object: null,
    // `<applet>`
    profile: null,
    // `<head>`
    prompt: null,
    // `<isindex>`
    rev: null,
    // `<link>`
    rightMargin: number,
    // `<body>`
    rules: null,
    // `<table>`
    scheme: null,
    // `<meta>`
    scrolling: booleanish,
    // `<frame>`. Use overflow in the child context
    standby: null,
    // `<object>`
    summary: null,
    // `<table>`
    text: null,
    // `<body>`. Use CSS `color` instead
    topMargin: number,
    // `<body>`
    valueType: null,
    // `<param>`
    version: null,
    // `<html>`. Use a doctype.
    vAlign: null,
    // Several. Use CSS `vertical-align` instead
    vLink: null,
    // `<body>`. Use CSS `a:visited {color}` instead
    vSpace: number,
    // `<img>` and `<object>`
    // Non-standard Properties.
    allowTransparency: null,
    autoCorrect: null,
    autoSave: null,
    credentialless: boolean,
    disablePictureInPicture: boolean,
    disableRemotePlayback: boolean,
    exportParts: commaSeparated,
    part: spaceSeparated,
    prefix: null,
    property: null,
    results: number,
    security: null,
    unselectable: null
  },
  space: "html",
  transform: caseInsensitiveTransform
});

// node_modules/property-information/lib/svg.js
var svg = create({
  attributes: {
    accentHeight: "accent-height",
    alignmentBaseline: "alignment-baseline",
    arabicForm: "arabic-form",
    baselineShift: "baseline-shift",
    capHeight: "cap-height",
    className: "class",
    clipPath: "clip-path",
    clipRule: "clip-rule",
    colorInterpolation: "color-interpolation",
    colorInterpolationFilters: "color-interpolation-filters",
    colorProfile: "color-profile",
    colorRendering: "color-rendering",
    crossOrigin: "crossorigin",
    dataType: "datatype",
    dominantBaseline: "dominant-baseline",
    enableBackground: "enable-background",
    fillOpacity: "fill-opacity",
    fillRule: "fill-rule",
    floodColor: "flood-color",
    floodOpacity: "flood-opacity",
    fontFamily: "font-family",
    fontSize: "font-size",
    fontSizeAdjust: "font-size-adjust",
    fontStretch: "font-stretch",
    fontStyle: "font-style",
    fontVariant: "font-variant",
    fontWeight: "font-weight",
    glyphName: "glyph-name",
    glyphOrientationHorizontal: "glyph-orientation-horizontal",
    glyphOrientationVertical: "glyph-orientation-vertical",
    hrefLang: "hreflang",
    horizAdvX: "horiz-adv-x",
    horizOriginX: "horiz-origin-x",
    horizOriginY: "horiz-origin-y",
    imageRendering: "image-rendering",
    letterSpacing: "letter-spacing",
    lightingColor: "lighting-color",
    markerEnd: "marker-end",
    markerMid: "marker-mid",
    markerStart: "marker-start",
    maskType: "mask-type",
    navDown: "nav-down",
    navDownLeft: "nav-down-left",
    navDownRight: "nav-down-right",
    navLeft: "nav-left",
    navNext: "nav-next",
    navPrev: "nav-prev",
    navRight: "nav-right",
    navUp: "nav-up",
    navUpLeft: "nav-up-left",
    navUpRight: "nav-up-right",
    onAbort: "onabort",
    onActivate: "onactivate",
    onAfterPrint: "onafterprint",
    onBeforePrint: "onbeforeprint",
    onBegin: "onbegin",
    onCancel: "oncancel",
    onCanPlay: "oncanplay",
    onCanPlayThrough: "oncanplaythrough",
    onChange: "onchange",
    onClick: "onclick",
    onClose: "onclose",
    onCopy: "oncopy",
    onCueChange: "oncuechange",
    onCut: "oncut",
    onDblClick: "ondblclick",
    onDrag: "ondrag",
    onDragEnd: "ondragend",
    onDragEnter: "ondragenter",
    onDragExit: "ondragexit",
    onDragLeave: "ondragleave",
    onDragOver: "ondragover",
    onDragStart: "ondragstart",
    onDrop: "ondrop",
    onDurationChange: "ondurationchange",
    onEmptied: "onemptied",
    onEnd: "onend",
    onEnded: "onended",
    onError: "onerror",
    onFocus: "onfocus",
    onFocusIn: "onfocusin",
    onFocusOut: "onfocusout",
    onHashChange: "onhashchange",
    onInput: "oninput",
    onInvalid: "oninvalid",
    onKeyDown: "onkeydown",
    onKeyPress: "onkeypress",
    onKeyUp: "onkeyup",
    onLoad: "onload",
    onLoadedData: "onloadeddata",
    onLoadedMetadata: "onloadedmetadata",
    onLoadStart: "onloadstart",
    onMessage: "onmessage",
    onMouseDown: "onmousedown",
    onMouseEnter: "onmouseenter",
    onMouseLeave: "onmouseleave",
    onMouseMove: "onmousemove",
    onMouseOut: "onmouseout",
    onMouseOver: "onmouseover",
    onMouseUp: "onmouseup",
    onMouseWheel: "onmousewheel",
    onOffline: "onoffline",
    onOnline: "ononline",
    onPageHide: "onpagehide",
    onPageShow: "onpageshow",
    onPaste: "onpaste",
    onPause: "onpause",
    onPlay: "onplay",
    onPlaying: "onplaying",
    onPopState: "onpopstate",
    onProgress: "onprogress",
    onRateChange: "onratechange",
    onRepeat: "onrepeat",
    onReset: "onreset",
    onResize: "onresize",
    onScroll: "onscroll",
    onSeeked: "onseeked",
    onSeeking: "onseeking",
    onSelect: "onselect",
    onShow: "onshow",
    onStalled: "onstalled",
    onStorage: "onstorage",
    onSubmit: "onsubmit",
    onSuspend: "onsuspend",
    onTimeUpdate: "ontimeupdate",
    onToggle: "ontoggle",
    onUnload: "onunload",
    onVolumeChange: "onvolumechange",
    onWaiting: "onwaiting",
    onZoom: "onzoom",
    overlinePosition: "overline-position",
    overlineThickness: "overline-thickness",
    paintOrder: "paint-order",
    panose1: "panose-1",
    pointerEvents: "pointer-events",
    referrerPolicy: "referrerpolicy",
    renderingIntent: "rendering-intent",
    shapeRendering: "shape-rendering",
    stopColor: "stop-color",
    stopOpacity: "stop-opacity",
    strikethroughPosition: "strikethrough-position",
    strikethroughThickness: "strikethrough-thickness",
    strokeDashArray: "stroke-dasharray",
    strokeDashOffset: "stroke-dashoffset",
    strokeLineCap: "stroke-linecap",
    strokeLineJoin: "stroke-linejoin",
    strokeMiterLimit: "stroke-miterlimit",
    strokeOpacity: "stroke-opacity",
    strokeWidth: "stroke-width",
    tabIndex: "tabindex",
    textAnchor: "text-anchor",
    textDecoration: "text-decoration",
    textRendering: "text-rendering",
    transformOrigin: "transform-origin",
    typeOf: "typeof",
    underlinePosition: "underline-position",
    underlineThickness: "underline-thickness",
    unicodeBidi: "unicode-bidi",
    unicodeRange: "unicode-range",
    unitsPerEm: "units-per-em",
    vAlphabetic: "v-alphabetic",
    vHanging: "v-hanging",
    vIdeographic: "v-ideographic",
    vMathematical: "v-mathematical",
    vectorEffect: "vector-effect",
    vertAdvY: "vert-adv-y",
    vertOriginX: "vert-origin-x",
    vertOriginY: "vert-origin-y",
    wordSpacing: "word-spacing",
    writingMode: "writing-mode",
    xHeight: "x-height",
    // These were camelcased in Tiny. Now lowercased in SVG 2
    playbackOrder: "playbackorder",
    timelineBegin: "timelinebegin"
  },
  properties: {
    about: commaOrSpaceSeparated,
    accentHeight: number,
    accumulate: null,
    additive: null,
    alignmentBaseline: null,
    alphabetic: number,
    amplitude: number,
    arabicForm: null,
    ascent: number,
    attributeName: null,
    attributeType: null,
    azimuth: number,
    bandwidth: null,
    baselineShift: null,
    baseFrequency: null,
    baseProfile: null,
    bbox: null,
    begin: null,
    bias: number,
    by: null,
    calcMode: null,
    capHeight: number,
    className: spaceSeparated,
    clip: null,
    clipPath: null,
    clipPathUnits: null,
    clipRule: null,
    color: null,
    colorInterpolation: null,
    colorInterpolationFilters: null,
    colorProfile: null,
    colorRendering: null,
    content: null,
    contentScriptType: null,
    contentStyleType: null,
    crossOrigin: null,
    cursor: null,
    cx: null,
    cy: null,
    d: null,
    dataType: null,
    defaultAction: null,
    descent: number,
    diffuseConstant: number,
    direction: null,
    display: null,
    dur: null,
    divisor: number,
    dominantBaseline: null,
    download: boolean,
    dx: null,
    dy: null,
    edgeMode: null,
    editable: null,
    elevation: number,
    enableBackground: null,
    end: null,
    event: null,
    exponent: number,
    externalResourcesRequired: null,
    fill: null,
    fillOpacity: number,
    fillRule: null,
    filter: null,
    filterRes: null,
    filterUnits: null,
    floodColor: null,
    floodOpacity: null,
    focusable: null,
    focusHighlight: null,
    fontFamily: null,
    fontSize: null,
    fontSizeAdjust: null,
    fontStretch: null,
    fontStyle: null,
    fontVariant: null,
    fontWeight: null,
    format: null,
    fr: null,
    from: null,
    fx: null,
    fy: null,
    g1: commaSeparated,
    g2: commaSeparated,
    glyphName: commaSeparated,
    glyphOrientationHorizontal: null,
    glyphOrientationVertical: null,
    glyphRef: null,
    gradientTransform: null,
    gradientUnits: null,
    handler: null,
    hanging: number,
    hatchContentUnits: null,
    hatchUnits: null,
    height: null,
    href: null,
    hrefLang: null,
    horizAdvX: number,
    horizOriginX: number,
    horizOriginY: number,
    id: null,
    ideographic: number,
    imageRendering: null,
    initialVisibility: null,
    in: null,
    in2: null,
    intercept: number,
    k: number,
    k1: number,
    k2: number,
    k3: number,
    k4: number,
    kernelMatrix: commaOrSpaceSeparated,
    kernelUnitLength: null,
    keyPoints: null,
    // SEMI_COLON_SEPARATED
    keySplines: null,
    // SEMI_COLON_SEPARATED
    keyTimes: null,
    // SEMI_COLON_SEPARATED
    kerning: null,
    lang: null,
    lengthAdjust: null,
    letterSpacing: null,
    lightingColor: null,
    limitingConeAngle: number,
    local: null,
    markerEnd: null,
    markerMid: null,
    markerStart: null,
    markerHeight: null,
    markerUnits: null,
    markerWidth: null,
    mask: null,
    maskContentUnits: null,
    maskType: null,
    maskUnits: null,
    mathematical: null,
    max: null,
    media: null,
    mediaCharacterEncoding: null,
    mediaContentEncodings: null,
    mediaSize: number,
    mediaTime: null,
    method: null,
    min: null,
    mode: null,
    name: null,
    navDown: null,
    navDownLeft: null,
    navDownRight: null,
    navLeft: null,
    navNext: null,
    navPrev: null,
    navRight: null,
    navUp: null,
    navUpLeft: null,
    navUpRight: null,
    numOctaves: null,
    observer: null,
    offset: null,
    onAbort: null,
    onActivate: null,
    onAfterPrint: null,
    onBeforePrint: null,
    onBegin: null,
    onCancel: null,
    onCanPlay: null,
    onCanPlayThrough: null,
    onChange: null,
    onClick: null,
    onClose: null,
    onCopy: null,
    onCueChange: null,
    onCut: null,
    onDblClick: null,
    onDrag: null,
    onDragEnd: null,
    onDragEnter: null,
    onDragExit: null,
    onDragLeave: null,
    onDragOver: null,
    onDragStart: null,
    onDrop: null,
    onDurationChange: null,
    onEmptied: null,
    onEnd: null,
    onEnded: null,
    onError: null,
    onFocus: null,
    onFocusIn: null,
    onFocusOut: null,
    onHashChange: null,
    onInput: null,
    onInvalid: null,
    onKeyDown: null,
    onKeyPress: null,
    onKeyUp: null,
    onLoad: null,
    onLoadedData: null,
    onLoadedMetadata: null,
    onLoadStart: null,
    onMessage: null,
    onMouseDown: null,
    onMouseEnter: null,
    onMouseLeave: null,
    onMouseMove: null,
    onMouseOut: null,
    onMouseOver: null,
    onMouseUp: null,
    onMouseWheel: null,
    onOffline: null,
    onOnline: null,
    onPageHide: null,
    onPageShow: null,
    onPaste: null,
    onPause: null,
    onPlay: null,
    onPlaying: null,
    onPopState: null,
    onProgress: null,
    onRateChange: null,
    onRepeat: null,
    onReset: null,
    onResize: null,
    onScroll: null,
    onSeeked: null,
    onSeeking: null,
    onSelect: null,
    onShow: null,
    onStalled: null,
    onStorage: null,
    onSubmit: null,
    onSuspend: null,
    onTimeUpdate: null,
    onToggle: null,
    onUnload: null,
    onVolumeChange: null,
    onWaiting: null,
    onZoom: null,
    opacity: null,
    operator: null,
    order: null,
    orient: null,
    orientation: null,
    origin: null,
    overflow: null,
    overlay: null,
    overlinePosition: number,
    overlineThickness: number,
    paintOrder: null,
    panose1: null,
    path: null,
    pathLength: number,
    patternContentUnits: null,
    patternTransform: null,
    patternUnits: null,
    phase: null,
    ping: spaceSeparated,
    pitch: null,
    playbackOrder: null,
    pointerEvents: null,
    points: null,
    pointsAtX: number,
    pointsAtY: number,
    pointsAtZ: number,
    preserveAlpha: null,
    preserveAspectRatio: null,
    primitiveUnits: null,
    propagate: null,
    property: commaOrSpaceSeparated,
    r: null,
    radius: null,
    referrerPolicy: null,
    refX: null,
    refY: null,
    rel: commaOrSpaceSeparated,
    rev: commaOrSpaceSeparated,
    renderingIntent: null,
    repeatCount: null,
    repeatDur: null,
    requiredExtensions: commaOrSpaceSeparated,
    requiredFeatures: commaOrSpaceSeparated,
    requiredFonts: commaOrSpaceSeparated,
    requiredFormats: commaOrSpaceSeparated,
    resource: null,
    restart: null,
    result: null,
    rotate: null,
    rx: null,
    ry: null,
    scale: null,
    seed: null,
    shapeRendering: null,
    side: null,
    slope: null,
    snapshotTime: null,
    specularConstant: number,
    specularExponent: number,
    spreadMethod: null,
    spacing: null,
    startOffset: null,
    stdDeviation: null,
    stemh: null,
    stemv: null,
    stitchTiles: null,
    stopColor: null,
    stopOpacity: null,
    strikethroughPosition: number,
    strikethroughThickness: number,
    string: null,
    stroke: null,
    strokeDashArray: commaOrSpaceSeparated,
    strokeDashOffset: null,
    strokeLineCap: null,
    strokeLineJoin: null,
    strokeMiterLimit: number,
    strokeOpacity: number,
    strokeWidth: null,
    style: null,
    surfaceScale: number,
    syncBehavior: null,
    syncBehaviorDefault: null,
    syncMaster: null,
    syncTolerance: null,
    syncToleranceDefault: null,
    systemLanguage: commaOrSpaceSeparated,
    tabIndex: number,
    tableValues: null,
    target: null,
    targetX: number,
    targetY: number,
    textAnchor: null,
    textDecoration: null,
    textRendering: null,
    textLength: null,
    timelineBegin: null,
    title: null,
    transformBehavior: null,
    type: null,
    typeOf: commaOrSpaceSeparated,
    to: null,
    transform: null,
    transformOrigin: null,
    u1: null,
    u2: null,
    underlinePosition: number,
    underlineThickness: number,
    unicode: null,
    unicodeBidi: null,
    unicodeRange: null,
    unitsPerEm: number,
    values: null,
    vAlphabetic: number,
    vMathematical: number,
    vectorEffect: null,
    vHanging: number,
    vIdeographic: number,
    version: null,
    vertAdvY: number,
    vertOriginX: number,
    vertOriginY: number,
    viewBox: null,
    viewTarget: null,
    visibility: null,
    width: null,
    widths: null,
    wordSpacing: null,
    writingMode: null,
    x: null,
    x1: null,
    x2: null,
    xChannelSelector: null,
    xHeight: number,
    y: null,
    y1: null,
    y2: null,
    yChannelSelector: null,
    z: null,
    zoomAndPan: null
  },
  space: "svg",
  transform: caseSensitiveTransform
});

// node_modules/property-information/lib/xlink.js
var xlink = create({
  properties: {
    xLinkActuate: null,
    xLinkArcRole: null,
    xLinkHref: null,
    xLinkRole: null,
    xLinkShow: null,
    xLinkTitle: null,
    xLinkType: null
  },
  space: "xlink",
  transform(_2, property) {
    return "xlink:" + property.slice(5).toLowerCase();
  }
});

// node_modules/property-information/lib/xmlns.js
var xmlns = create({
  attributes: { xmlnsxlink: "xmlns:xlink" },
  properties: { xmlnsXLink: null, xmlns: null },
  space: "xmlns",
  transform: caseInsensitiveTransform
});

// node_modules/property-information/lib/xml.js
var xml = create({
  properties: { xmlBase: null, xmlLang: null, xmlSpace: null },
  space: "xml",
  transform(_2, property) {
    return "xml:" + property.slice(3).toLowerCase();
  }
});

// node_modules/property-information/lib/hast-to-react.js
var hastToReact = {
  classId: "classID",
  dataType: "datatype",
  itemId: "itemID",
  strokeDashArray: "strokeDasharray",
  strokeDashOffset: "strokeDashoffset",
  strokeLineCap: "strokeLinecap",
  strokeLineJoin: "strokeLinejoin",
  strokeMiterLimit: "strokeMiterlimit",
  typeOf: "typeof",
  xLinkActuate: "xlinkActuate",
  xLinkArcRole: "xlinkArcrole",
  xLinkHref: "xlinkHref",
  xLinkRole: "xlinkRole",
  xLinkShow: "xlinkShow",
  xLinkTitle: "xlinkTitle",
  xLinkType: "xlinkType",
  xmlnsXLink: "xmlnsXlink"
};

// node_modules/property-information/lib/find.js
var cap = /[A-Z]/g;
var dash = /-[a-z]/g;
var valid = /^data[-\w.:]+$/i;
function find(schema, value) {
  const normal = normalize(value);
  let property = value;
  let Type = Info;
  if (normal in schema.normal) {
    return schema.property[schema.normal[normal]];
  }
  if (normal.length > 4 && normal.slice(0, 4) === "data" && valid.test(value)) {
    if (value.charAt(4) === "-") {
      const rest = value.slice(5).replace(dash, camelcase);
      property = "data" + rest.charAt(0).toUpperCase() + rest.slice(1);
    } else {
      const rest = value.slice(4);
      if (!dash.test(rest)) {
        let dashes = rest.replace(cap, kebab);
        if (dashes.charAt(0) !== "-") {
          dashes = "-" + dashes;
        }
        value = "data" + dashes;
      }
    }
    Type = DefinedInfo;
  }
  return new Type(property, value);
}
function kebab($0) {
  return "-" + $0.toLowerCase();
}
function camelcase($0) {
  return $0.charAt(1).toUpperCase();
}

// node_modules/property-information/index.js
var html2 = merge([aria, html, xlink, xmlns, xml], "html");
var svg2 = merge([aria, svg, xlink, xmlns, xml], "svg");

// node_modules/space-separated-tokens/index.js
function stringify2(values) {
  return values.join(" ").trim();
}

// node_modules/hast-util-to-jsx-runtime/lib/index.js
var import_style_to_js = __toESM(require_cjs3());
var pointStart = point("start");
function point(type) {
  return point3;
  function point3(node) {
    const point4 = node && node.position && node.position[type] || {};
    if (typeof point4.line === "number" && point4.line > 0 && typeof point4.column === "number" && point4.column > 0) {
      return {
        line: point4.line,
        column: point4.column,
        offset: typeof point4.offset === "number" && point4.offset > -1 ? point4.offset : void 0
      };
    }
  }
}

// node_modules/unist-util-stringify-position/lib/index.js
function stringifyPosition(value) {
  if (!value || typeof value !== "object") {
    return "";
  }
  if ("position" in value || "type" in value) {
    return position2(value.position);
  }
  if ("start" in value || "end" in value) {
    return position2(value);
  }
  if ("line" in value || "column" in value) {
    return point2(value);
  }
  return "";
}
function point2(point3) {
  return index(point3 && point3.line) + ":" + index(point3 && point3.column);
}
function position2(pos) {
  return point2(pos && pos.start) + "-" + point2(pos && pos.end);
}
function index(value) {
  return value && typeof value === "number" ? value : 1;
}

// node_modules/vfile-message/lib/index.js
var VFileMessage = class extends Error {
  /**
   * Create a message for `reason`.
   *
   * > 🪦 **Note**: also has obsolete signatures.
   *
   * @overload
   * @param {string} reason
   * @param {Options | null | undefined} [options]
   * @returns
   *
   * @overload
   * @param {string} reason
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns
   *
   * @overload
   * @param {string} reason
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns
   *
   * @overload
   * @param {string} reason
   * @param {string | null | undefined} [origin]
   * @returns
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {string | null | undefined} [origin]
   * @returns
   *
   * @param {Error | VFileMessage | string} causeOrReason
   *   Reason for message, should use markdown.
   * @param {Node | NodeLike | Options | Point | Position | string | null | undefined} [optionsOrParentOrPlace]
   *   Configuration (optional).
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (example:
   *   `'my-package:my-rule'` or `'my-rule'`).
   * @returns
   *   Instance of `VFileMessage`.
   */
  // eslint-disable-next-line complexity
  constructor(causeOrReason, optionsOrParentOrPlace, origin) {
    super();
    if (typeof optionsOrParentOrPlace === "string") {
      origin = optionsOrParentOrPlace;
      optionsOrParentOrPlace = void 0;
    }
    let reason = "";
    let options = {};
    let legacyCause = false;
    if (optionsOrParentOrPlace) {
      if ("line" in optionsOrParentOrPlace && "column" in optionsOrParentOrPlace) {
        options = { place: optionsOrParentOrPlace };
      } else if ("start" in optionsOrParentOrPlace && "end" in optionsOrParentOrPlace) {
        options = { place: optionsOrParentOrPlace };
      } else if ("type" in optionsOrParentOrPlace) {
        options = {
          ancestors: [optionsOrParentOrPlace],
          place: optionsOrParentOrPlace.position
        };
      } else {
        options = { ...optionsOrParentOrPlace };
      }
    }
    if (typeof causeOrReason === "string") {
      reason = causeOrReason;
    } else if (!options.cause && causeOrReason) {
      legacyCause = true;
      reason = causeOrReason.message;
      options.cause = causeOrReason;
    }
    if (!options.ruleId && !options.source && typeof origin === "string") {
      const index2 = origin.indexOf(":");
      if (index2 === -1) {
        options.ruleId = origin;
      } else {
        options.source = origin.slice(0, index2);
        options.ruleId = origin.slice(index2 + 1);
      }
    }
    if (!options.place && options.ancestors && options.ancestors) {
      const parent = options.ancestors[options.ancestors.length - 1];
      if (parent) {
        options.place = parent.position;
      }
    }
    const start2 = options.place && "start" in options.place ? options.place.start : options.place;
    this.ancestors = options.ancestors || void 0;
    this.cause = options.cause || void 0;
    this.column = start2 ? start2.column : void 0;
    this.fatal = void 0;
    this.file = "";
    this.message = reason;
    this.line = start2 ? start2.line : void 0;
    this.name = stringifyPosition(options.place) || "1:1";
    this.place = options.place || void 0;
    this.reason = this.message;
    this.ruleId = options.ruleId || void 0;
    this.source = options.source || void 0;
    this.stack = legacyCause && options.cause && typeof options.cause.stack === "string" ? options.cause.stack : "";
    this.actual = void 0;
    this.expected = void 0;
    this.note = void 0;
    this.url = void 0;
  }
};
VFileMessage.prototype.file = "";
VFileMessage.prototype.name = "";
VFileMessage.prototype.reason = "";
VFileMessage.prototype.message = "";
VFileMessage.prototype.stack = "";
VFileMessage.prototype.column = void 0;
VFileMessage.prototype.line = void 0;
VFileMessage.prototype.ancestors = void 0;
VFileMessage.prototype.cause = void 0;
VFileMessage.prototype.fatal = void 0;
VFileMessage.prototype.place = void 0;
VFileMessage.prototype.ruleId = void 0;
VFileMessage.prototype.source = void 0;

// node_modules/hast-util-to-jsx-runtime/lib/index.js
var own = {}.hasOwnProperty;
var emptyMap = /* @__PURE__ */ new Map();
var cap2 = /[A-Z]/g;
var tableElements = /* @__PURE__ */ new Set(["table", "tbody", "thead", "tfoot", "tr"]);
var tableCellElement = /* @__PURE__ */ new Set(["td", "th"]);
var docs = "https://github.com/syntax-tree/hast-util-to-jsx-runtime";
function toJsxRuntime(tree, options) {
  if (!options || options.Fragment === void 0) {
    throw new TypeError("Expected `Fragment` in options");
  }
  const filePath = options.filePath || void 0;
  let create2;
  if (options.development) {
    if (typeof options.jsxDEV !== "function") {
      throw new TypeError(
        "Expected `jsxDEV` in options when `development: true`"
      );
    }
    create2 = developmentCreate(filePath, options.jsxDEV);
  } else {
    if (typeof options.jsx !== "function") {
      throw new TypeError("Expected `jsx` in production options");
    }
    if (typeof options.jsxs !== "function") {
      throw new TypeError("Expected `jsxs` in production options");
    }
    create2 = productionCreate(filePath, options.jsx, options.jsxs);
  }
  const state = {
    Fragment: options.Fragment,
    ancestors: [],
    components: options.components || {},
    create: create2,
    elementAttributeNameCase: options.elementAttributeNameCase || "react",
    evaluater: options.createEvaluater ? options.createEvaluater() : void 0,
    filePath,
    ignoreInvalidStyle: options.ignoreInvalidStyle || false,
    passKeys: options.passKeys !== false,
    passNode: options.passNode || false,
    schema: options.space === "svg" ? svg2 : html2,
    stylePropertyNameCase: options.stylePropertyNameCase || "dom",
    tableCellAlignToStyle: options.tableCellAlignToStyle !== false
  };
  const result = one(state, tree, void 0);
  if (result && typeof result !== "string") {
    return result;
  }
  return state.create(
    tree,
    state.Fragment,
    { children: result || void 0 },
    void 0
  );
}
function one(state, node, key) {
  if (node.type === "element") {
    return element(state, node, key);
  }
  if (node.type === "mdxFlowExpression" || node.type === "mdxTextExpression") {
    return mdxExpression(state, node);
  }
  if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
    return mdxJsxElement(state, node, key);
  }
  if (node.type === "mdxjsEsm") {
    return mdxEsm(state, node);
  }
  if (node.type === "root") {
    return root(state, node, key);
  }
  if (node.type === "text") {
    return text(state, node);
  }
}
function element(state, node, key) {
  const parentSchema = state.schema;
  let schema = parentSchema;
  if (node.tagName.toLowerCase() === "svg" && parentSchema.space === "html") {
    schema = svg2;
    state.schema = schema;
  }
  state.ancestors.push(node);
  const type = findComponentFromName(state, node.tagName, false);
  const props = createElementProps(state, node);
  let children = createChildren(state, node);
  if (tableElements.has(node.tagName)) {
    children = children.filter(function(child) {
      return typeof child === "string" ? !whitespace(child) : true;
    });
  }
  addNode(state, props, type, node);
  addChildren(props, children);
  state.ancestors.pop();
  state.schema = parentSchema;
  return state.create(node, type, props, key);
}
function mdxExpression(state, node) {
  if (node.data && node.data.estree && state.evaluater) {
    const program = node.data.estree;
    const expression = program.body[0];
    ok(expression.type === "ExpressionStatement");
    return (
      /** @type {Child | undefined} */
      state.evaluater.evaluateExpression(expression.expression)
    );
  }
  crashEstree(state, node.position);
}
function mdxEsm(state, node) {
  if (node.data && node.data.estree && state.evaluater) {
    return (
      /** @type {Child | undefined} */
      state.evaluater.evaluateProgram(node.data.estree)
    );
  }
  crashEstree(state, node.position);
}
function mdxJsxElement(state, node, key) {
  const parentSchema = state.schema;
  let schema = parentSchema;
  if (node.name === "svg" && parentSchema.space === "html") {
    schema = svg2;
    state.schema = schema;
  }
  state.ancestors.push(node);
  const type = node.name === null ? state.Fragment : findComponentFromName(state, node.name, true);
  const props = createJsxElementProps(state, node);
  const children = createChildren(state, node);
  addNode(state, props, type, node);
  addChildren(props, children);
  state.ancestors.pop();
  state.schema = parentSchema;
  return state.create(node, type, props, key);
}
function root(state, node, key) {
  const props = {};
  addChildren(props, createChildren(state, node));
  return state.create(node, state.Fragment, props, key);
}
function text(_2, node) {
  return node.value;
}
function addNode(state, props, type, node) {
  if (typeof type !== "string" && type !== state.Fragment && state.passNode) {
    props.node = node;
  }
}
function addChildren(props, children) {
  if (children.length > 0) {
    const value = children.length > 1 ? children : children[0];
    if (value) {
      props.children = value;
    }
  }
}
function productionCreate(_2, jsx, jsxs) {
  return create2;
  function create2(_3, type, props, key) {
    const isStaticChildren = Array.isArray(props.children);
    const fn = isStaticChildren ? jsxs : jsx;
    return key ? fn(type, props, key) : fn(type, props);
  }
}
function developmentCreate(filePath, jsxDEV) {
  return create2;
  function create2(node, type, props, key) {
    const isStaticChildren = Array.isArray(props.children);
    const point3 = pointStart(node);
    return jsxDEV(
      type,
      props,
      key,
      isStaticChildren,
      {
        columnNumber: point3 ? point3.column - 1 : void 0,
        fileName: filePath,
        lineNumber: point3 ? point3.line : void 0
      },
      void 0
    );
  }
}
function createElementProps(state, node) {
  const props = {};
  let alignValue;
  let prop;
  for (prop in node.properties) {
    if (prop !== "children" && own.call(node.properties, prop)) {
      const result = createProperty(state, prop, node.properties[prop]);
      if (result) {
        const [key, value] = result;
        if (state.tableCellAlignToStyle && key === "align" && typeof value === "string" && tableCellElement.has(node.tagName)) {
          alignValue = value;
        } else {
          props[key] = value;
        }
      }
    }
  }
  if (alignValue) {
    const style = (
      /** @type {Style} */
      props.style || (props.style = {})
    );
    style[state.stylePropertyNameCase === "css" ? "text-align" : "textAlign"] = alignValue;
  }
  return props;
}
function createJsxElementProps(state, node) {
  const props = {};
  for (const attribute of node.attributes) {
    if (attribute.type === "mdxJsxExpressionAttribute") {
      if (attribute.data && attribute.data.estree && state.evaluater) {
        const program = attribute.data.estree;
        const expression = program.body[0];
        ok(expression.type === "ExpressionStatement");
        const objectExpression = expression.expression;
        ok(objectExpression.type === "ObjectExpression");
        const property = objectExpression.properties[0];
        ok(property.type === "SpreadElement");
        Object.assign(
          props,
          state.evaluater.evaluateExpression(property.argument)
        );
      } else {
        crashEstree(state, node.position);
      }
    } else {
      const name2 = attribute.name;
      let value;
      if (attribute.value && typeof attribute.value === "object") {
        if (attribute.value.data && attribute.value.data.estree && state.evaluater) {
          const program = attribute.value.data.estree;
          const expression = program.body[0];
          ok(expression.type === "ExpressionStatement");
          value = state.evaluater.evaluateExpression(expression.expression);
        } else {
          crashEstree(state, node.position);
        }
      } else {
        value = attribute.value === null ? true : attribute.value;
      }
      props[name2] = /** @type {Props[keyof Props]} */
      value;
    }
  }
  return props;
}
function createChildren(state, node) {
  const children = [];
  let index2 = -1;
  const countsByName = state.passKeys ? /* @__PURE__ */ new Map() : emptyMap;
  while (++index2 < node.children.length) {
    const child = node.children[index2];
    let key;
    if (state.passKeys) {
      const name2 = child.type === "element" ? child.tagName : child.type === "mdxJsxFlowElement" || child.type === "mdxJsxTextElement" ? child.name : void 0;
      if (name2) {
        const count = countsByName.get(name2) || 0;
        key = name2 + "-" + count;
        countsByName.set(name2, count + 1);
      }
    }
    const result = one(state, child, key);
    if (result !== void 0) children.push(result);
  }
  return children;
}
function createProperty(state, prop, value) {
  const info = find(state.schema, prop);
  if (value === null || value === void 0 || typeof value === "number" && Number.isNaN(value)) {
    return;
  }
  if (Array.isArray(value)) {
    value = info.commaSeparated ? stringify(value) : stringify2(value);
  }
  if (info.property === "style") {
    let styleObject = typeof value === "object" ? value : parseStyle(state, String(value));
    if (state.stylePropertyNameCase === "css") {
      styleObject = transformStylesToCssCasing(styleObject);
    }
    return ["style", styleObject];
  }
  return [
    state.elementAttributeNameCase === "react" && info.space ? hastToReact[info.property] || info.property : info.attribute,
    value
  ];
}
function parseStyle(state, value) {
  try {
    return (0, import_style_to_js.default)(value, { reactCompat: true });
  } catch (error) {
    if (state.ignoreInvalidStyle) {
      return {};
    }
    const cause = (
      /** @type {Error} */
      error
    );
    const message = new VFileMessage("Cannot parse `style` attribute", {
      ancestors: state.ancestors,
      cause,
      ruleId: "style",
      source: "hast-util-to-jsx-runtime"
    });
    message.file = state.filePath || void 0;
    message.url = docs + "#cannot-parse-style-attribute";
    throw message;
  }
}
function findComponentFromName(state, name2, allowExpression) {
  let result;
  if (!allowExpression) {
    result = { type: "Literal", value: name2 };
  } else if (name2.includes(".")) {
    const identifiers = name2.split(".");
    let index2 = -1;
    let node;
    while (++index2 < identifiers.length) {
      const prop = name(identifiers[index2]) ? { type: "Identifier", name: identifiers[index2] } : { type: "Literal", value: identifiers[index2] };
      node = node ? {
        type: "MemberExpression",
        object: node,
        property: prop,
        computed: Boolean(index2 && prop.type === "Literal"),
        optional: false
      } : prop;
    }
    result = node;
  } else {
    result = name(name2) && !/^[a-z]/.test(name2) ? { type: "Identifier", name: name2 } : { type: "Literal", value: name2 };
  }
  if (result.type === "Literal") {
    const name3 = (
      /** @type {string | number} */
      result.value
    );
    return own.call(state.components, name3) ? state.components[name3] : name3;
  }
  if (state.evaluater) {
    return state.evaluater.evaluateExpression(result);
  }
  crashEstree(state);
}
function crashEstree(state, place) {
  const message = new VFileMessage(
    "Cannot handle MDX estrees without `createEvaluater`",
    {
      ancestors: state.ancestors,
      place,
      ruleId: "mdx-estree",
      source: "hast-util-to-jsx-runtime"
    }
  );
  message.file = state.filePath || void 0;
  message.url = docs + "#cannot-handle-mdx-estrees-without-createevaluater";
  throw message;
}
function transformStylesToCssCasing(domCasing) {
  const cssCasing = {};
  let from;
  for (from in domCasing) {
    if (own.call(domCasing, from)) {
      cssCasing[transformStyleToCssCasing(from)] = domCasing[from];
    }
  }
  return cssCasing;
}
function transformStyleToCssCasing(from) {
  let to = from.replace(cap2, toDash);
  if (to.slice(0, 3) === "ms-") to = "-" + to;
  return to;
}
function toDash($0) {
  return "-" + $0.toLowerCase();
}
var l;
function S(n3) {
  return n3.children;
}
l = { __e: function(n3, l3, u3, t2) {
  for (var i2, r2, o2; l3 = l3.__; ) if ((i2 = l3.__c) && !i2.__) try {
    if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n3)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n3, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
  } catch (l4) {
    n3 = l4;
  }
  throw n3;
} }, "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);

// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var f2 = 0;
function u2(e2, t2, n3, o2, i2, u3) {
  t2 || (t2 = {});
  var a2, c2, p2 = t2;
  if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
  var l3 = { type: e2, props: p2, key: n3, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i2, __self: u3 };
  if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
  return l.vnode && l.vnode(l3), l3;
}

// node_modules/@quartz-community/recent-notes/dist/index.js
function formatDate(d2, locale = "en-US") {
  return d2.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit"
  });
}
function getDate(data) {
  const defaultDateType = data.defaultDateType;
  if (!defaultDateType) {
    return void 0;
  }
  const dates = data.dates;
  return dates?.[defaultDateType];
}
function byDateAndAlphabetical() {
  return (f12, f222) => {
    const f1Date = getDate(f12);
    const f2Date = getDate(f222);
    if (f1Date && f2Date) {
      return f2Date.getTime() - f1Date.getTime();
    } else if (f1Date && !f2Date) {
      return -1;
    } else if (!f1Date && f2Date) {
      return 1;
    }
    const f1Title = (f12.frontmatter?.title ?? "").toLowerCase();
    const f2Title = (f222.frontmatter?.title ?? "").toLowerCase();
    return f1Title.localeCompare(f2Title);
  };
}
function endsWith(s2, suffix) {
  return s2 === suffix || s2.endsWith("/" + suffix);
}
function isFolderPath(fplike) {
  return fplike.endsWith("/") || endsWith(fplike, "index") || endsWith(fplike, "index.md") || endsWith(fplike, "index.html");
}
function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}
var en_US_default = {
  components: {
    recentNotes: {
      title: "Recent Notes",
      seeRemainingMore: ({ remaining }) => `See ${remaining} more \u2192`
    }
  }
};
var ar_SA_default = {
  components: {
    recentNotes: {
      title: "\u0622\u062E\u0631 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0627\u062A",
      seeRemainingMore: ({ remaining }) => `\u062A\u0635\u0641\u062D ${remaining} \u0623\u0643\u062B\u0631 \u2192`
    }
  }
};
var ca_ES_default = {
  components: {
    recentNotes: {
      title: "Notes Recents",
      seeRemainingMore: ({ remaining }) => `Vegi ${remaining} m\xE9s \u2192`
    }
  }
};
var cs_CZ_default = {
  components: {
    recentNotes: {
      title: "Nejnov\u011Bj\u0161\xED pozn\xE1mky",
      seeRemainingMore: ({ remaining }) => `Zobraz ${remaining} dal\u0161\xEDch \u2192`
    }
  }
};
var de_DE_default = {
  components: {
    recentNotes: {
      title: "Zuletzt bearbeitete Seiten",
      seeRemainingMore: ({ remaining }) => `${remaining} weitere ansehen \u2192`
    }
  }
};
var en_GB_default = {
  components: {
    recentNotes: {
      title: "Recent Notes",
      seeRemainingMore: ({ remaining }) => `See ${remaining} more \u2192`
    }
  }
};
var es_ES_default = {
  components: {
    recentNotes: {
      title: "Notas Recientes",
      seeRemainingMore: ({ remaining }) => `Vea ${remaining} m\xE1s \u2192`
    }
  }
};
var fa_IR_default = {
  components: {
    recentNotes: {
      title: "\u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u0627\u062E\u06CC\u0631",
      seeRemainingMore: ({ remaining }) => `${remaining} \u06CC\u0627\u062F\u062F\u0627\u0634\u062A \u062F\u06CC\u06AF\u0631 \u2192`
    }
  }
};
var fi_FI_default = {
  components: {
    recentNotes: {
      title: "Viimeisimm\xE4t muistiinpanot",
      seeRemainingMore: ({ remaining }) => `N\xE4yt\xE4 ${remaining} lis\xE4\xE4 \u2192`
    }
  }
};
var fr_FR_default = {
  components: {
    recentNotes: {
      title: "Notes R\xE9centes",
      seeRemainingMore: ({ remaining }) => `Voir ${remaining} de plus \u2192`
    }
  }
};
var he_IL_default = {
  components: {
    recentNotes: {
      title: "\u05D4\u05E2\u05E8\u05D5\u05EA \u05D0\u05D7\u05E8\u05D5\u05E0\u05D5\u05EA",
      seeRemainingMore: ({ remaining }) => `\u05E2\u05D9\u05D9\u05DF \u05D1 ${remaining} \u05E0\u05D5\u05E1\u05E4\u05D9\u05DD \u2192`
    }
  }
};
var hu_HU_default = {
  components: {
    recentNotes: {
      title: "Legut\xF3bbi jegyzetek",
      seeRemainingMore: ({ remaining }) => `${remaining} tov\xE1bbi megtekint\xE9se \u2192`
    }
  }
};
var id_ID_default = {
  components: {
    recentNotes: {
      title: "Catatan Terbaru",
      seeRemainingMore: ({ remaining }) => `Lihat ${remaining} lagi \u2192`
    }
  }
};
var it_IT_default = {
  components: {
    recentNotes: {
      title: "Note recenti",
      seeRemainingMore: ({ remaining }) => remaining === 1 ? "Vedi 1 altra \u2192" : `Vedi altre ${remaining} \u2192`
    }
  }
};
var ja_JP_default = {
  components: {
    recentNotes: {
      title: "\u6700\u8FD1\u306E\u8A18\u4E8B",
      seeRemainingMore: ({ remaining }) => `\u3055\u3089\u306B${remaining}\u4EF6 \u2192`
    }
  }
};
var kk_KZ_default = {
  components: {
    recentNotes: {
      title: "\u0421\u043E\u04A3\u0493\u044B \u0436\u0430\u0437\u0431\u0430\u043B\u0430\u0440",
      seeRemainingMore: ({ remaining }) => `\u0422\u0430\u0493\u044B ${remaining} \u0436\u0430\u0437\u0431\u0430\u043D\u044B \u049B\u0430\u0440\u0430\u0443 \u2192`
    }
  }
};
var ko_KR_default = {
  components: {
    recentNotes: {
      title: "\uCD5C\uADFC \uAC8C\uC2DC\uAE00",
      seeRemainingMore: ({ remaining }) => `${remaining}\uAC74 \uB354\uBCF4\uAE30 \u2192`
    }
  }
};
var lt_LT_default = {
  components: {
    recentNotes: {
      title: "Naujausi U\u017Era\u0161ai",
      seeRemainingMore: ({ remaining }) => `Per\u017Ei\u016Br\u0117ti dar ${remaining} \u2192`
    }
  }
};
var nb_NO_default = {
  components: {
    recentNotes: {
      title: "Nylige notater",
      seeRemainingMore: ({ remaining }) => `Se ${remaining} til \u2192`
    }
  }
};
var nl_NL_default = {
  components: {
    recentNotes: {
      title: "Recente notities",
      seeRemainingMore: ({ remaining }) => `Zie ${remaining} meer \u2192`
    }
  }
};
var pl_PL_default = {
  components: {
    recentNotes: {
      title: "Najnowsze notatki",
      seeRemainingMore: ({ remaining }) => `Zobacz ${remaining} nastepnych \u2192`
    }
  }
};
var pt_BR_default = {
  components: {
    recentNotes: {
      title: "Notas recentes",
      seeRemainingMore: ({ remaining }) => `Veja mais ${remaining} \u2192`
    }
  }
};
var ro_RO_default = {
  components: {
    recentNotes: {
      title: "Noti\u021Be recente",
      seeRemainingMore: ({ remaining }) => `Vezi \xEEnc\u0103 ${remaining} \u2192`
    }
  }
};
var ru_RU_default = {
  components: {
    recentNotes: {
      title: "\u041D\u0435\u0434\u0430\u0432\u043D\u0438\u0435 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
      seeRemainingMore: ({ remaining }) => `\u041F\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u043E\u0441\u0442\u0430\u0432\u0448${getForm(remaining, "\u0443\u044E\u0441\u044F", "\u0438\u0435\u0441\u044F", "\u0438\u0435\u0441\u044F")} ${remaining} \u2192`
    }
  }
};
function getForm(number2, form1, form2, form5) {
  const remainder100 = number2 % 100;
  const remainder10 = remainder100 % 10;
  if (remainder100 >= 10 && remainder100 <= 20) return form5;
  if (remainder10 > 1 && remainder10 < 5) return form2;
  if (remainder10 == 1) return form1;
  return form5;
}
var th_TH_default = {
  components: {
    recentNotes: {
      title: "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14",
      seeRemainingMore: ({ remaining }) => `\u0E14\u0E39\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E35\u0E01 ${remaining} \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \u2192`
    }
  }
};
var tr_TR_default = {
  components: {
    recentNotes: {
      title: "Son Notlar",
      seeRemainingMore: ({ remaining }) => `${remaining} tane daha g\xF6r \u2192`
    }
  }
};
var uk_UA_default = {
  components: {
    recentNotes: {
      title: "\u041E\u0441\u0442\u0430\u043D\u043D\u0456 \u043D\u043E\u0442\u0430\u0442\u043A\u0438",
      seeRemainingMore: ({ remaining }) => `\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0449\u0435 ${remaining} \u2192`
    }
  }
};
var vi_VN_default = {
  components: {
    recentNotes: {
      title: "Ghi ch\xFA g\u1EA7n \u0111\xE2y",
      seeRemainingMore: ({ remaining }) => `Xem th\xEAm ${remaining} ghi ch\xFA \u2192`
    }
  }
};
var zh_CN_default = {
  components: {
    recentNotes: {
      title: "\u6700\u8FD1\u7684\u7B14\u8BB0",
      seeRemainingMore: ({ remaining }) => `\u67E5\u770B\u66F4\u591A${remaining}\u7BC7\u7B14\u8BB0 \u2192`
    }
  }
};
var zh_TW_default = {
  components: {
    recentNotes: {
      title: "\u6700\u8FD1\u7684\u7B46\u8A18",
      seeRemainingMore: ({ remaining }) => `\u67E5\u770B\u66F4\u591A ${remaining} \u7BC7\u7B46\u8A18 \u2192`
    }
  }
};
var locales = {
  "en-US": en_US_default,
  "ar-SA": ar_SA_default,
  "ca-ES": ca_ES_default,
  "cs-CZ": cs_CZ_default,
  "de-DE": de_DE_default,
  "en-GB": en_GB_default,
  "es-ES": es_ES_default,
  "fa-IR": fa_IR_default,
  "fi-FI": fi_FI_default,
  "fr-FR": fr_FR_default,
  "he-IL": he_IL_default,
  "hu-HU": hu_HU_default,
  "id-ID": id_ID_default,
  "it-IT": it_IT_default,
  "ja-JP": ja_JP_default,
  "kk-KZ": kk_KZ_default,
  "ko-KR": ko_KR_default,
  "lt-LT": lt_LT_default,
  "nb-NO": nb_NO_default,
  "nl-NL": nl_NL_default,
  "pl-PL": pl_PL_default,
  "pt-BR": pt_BR_default,
  "ro-RO": ro_RO_default,
  "ru-RU": ru_RU_default,
  "th-TH": th_TH_default,
  "tr-TR": tr_TR_default,
  "uk-UA": uk_UA_default,
  "vi-VN": vi_VN_default,
  "zh-CN": zh_CN_default,
  "zh-TW": zh_TW_default
};
function i18n(locale) {
  return locales[locale] || en_US_default;
}
var l2;
l2 = { __e: function(n22, l22, u3, t2) {
  for (var i2, r2, o2; l22 = l22.__; ) if ((i2 = l22.__c) && !i2.__) try {
    if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n22)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n22, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
  } catch (l3) {
    n22 = l3;
  }
  throw n22;
} }, "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);
var f22 = 0;
function u22(e2, t2, n22, o2, i2, u3) {
  t2 || (t2 = {});
  var a2, c2, p2 = t2;
  if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
  var l22 = { type: e2, props: p2, key: n22, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f22, __i: -1, __u: 0, __source: i2, __self: u3 };
  if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
  return l2.vnode && l2.vnode(l22), l22;
}
function simplifySlug(fp) {
  const res = stripSlashes(trimSuffix(fp, "index"), true);
  return res.length === 0 ? "/" : res;
}
function joinSegments(...args) {
  if (args.length === 0) {
    return "";
  }
  let joined = args.filter((segment) => segment !== "" && segment !== "/").map((segment) => stripSlashes(segment)).join("/");
  const first = args[0];
  const last = args[args.length - 1];
  if (first?.startsWith("/")) {
    joined = "/" + joined;
  }
  if (last?.endsWith("/")) {
    joined = joined + "/";
  }
  return joined;
}
function endsWith2(s2, suffix) {
  return s2 === suffix || s2.endsWith("/" + suffix);
}
function trimSuffix(s2, suffix) {
  if (endsWith2(s2, suffix)) {
    s2 = s2.slice(0, -suffix.length);
  }
  return s2;
}
function stripSlashes(s2, onlyStripPrefix) {
  if (s2.startsWith("/")) {
    s2 = s2.substring(1);
  }
  if (!onlyStripPrefix && s2.endsWith("/")) {
    s2 = s2.slice(0, -1);
  }
  return s2;
}
function simplifySlug2(fp) {
  return simplifySlug(fp);
}
function resolveRelative(current, target) {
  const simplified = simplifySlug2(target);
  const rootPath = pathToRoot(current);
  return joinSegments(rootPath, simplified);
}
function pathToRoot(slug2) {
  let rootPath = slug2.split("/").filter((x2) => x2 !== "").slice(0, -1).map((_2) => "..").join("/");
  if (rootPath.length === 0) {
    rootPath = ".";
  }
  return rootPath;
}
var recentNotes_default = ".recent-notes > h3 {\n  margin: 0.5rem 0 0 0;\n  font-size: 1rem;\n}\n.recent-notes > ul.recent-ul {\n  list-style: none;\n  margin-top: 1rem;\n  padding-left: 0;\n}\n.recent-notes > ul.recent-ul > li {\n  margin: 1rem 0;\n}\n.recent-notes > ul.recent-ul > li .section > .desc > h3 > a {\n  background-color: transparent;\n}\n.recent-notes > ul.recent-ul > li .section > .meta {\n  margin: 0 0 0.5rem 0;\n  opacity: 0.6;\n}";
function resolveDefaultDateType(data, cfg) {
  return data.defaultDateType ?? cfg.defaultDateType;
}
var withResolvedDateType = (data, cfg) => {
  const resolved = resolveDefaultDateType(data, cfg);
  if (!resolved) return data;
  return { ...data, defaultDateType: resolved };
};
function filterListedPages(pages) {
  return pages.filter((p2) => p2.unlisted !== true);
}
function isTagPageSlug(slug2) {
  if (!slug2) return false;
  return slug2 === "tags" || slug2 === "tags/index" || slug2.startsWith("tags/");
}
function isFolderPageSlug(slug2) {
  if (!slug2) return false;
  return isFolderPath(slug2);
}
var byDateAndAlphabeticalWithConfig = (cfg) => {
  const sortFn = byDateAndAlphabetical();
  return (f12, f222) => sortFn(
    withResolvedDateType(f12, cfg),
    withResolvedDateType(f222, cfg)
  );
};
var defaultOptions = (cfg) => ({
  limit: 3,
  linkToMore: false,
  showTags: true,
  hideTagPages: false,
  hideFolderPages: false,
  filter: () => true,
  sort: byDateAndAlphabeticalWithConfig(cfg)
});
var RecentNotes_default = ((userOpts) => {
  const RecentNotes = ({
    allFiles,
    fileData,
    displayClass,
    cfg
  }) => {
    const opts = { ...defaultOptions(cfg), ...userOpts };
    const pages = filterListedPages(allFiles).filter((p2) => !opts.hideTagPages || !isTagPageSlug(p2.slug)).filter((p2) => !opts.hideFolderPages || !isFolderPageSlug(p2.slug)).filter(opts.filter).sort(opts.sort);
    const remaining = Math.max(0, pages.length - opts.limit);
    const slug2 = fileData.slug;
    const locale = cfg.locale ?? "en-US";
    return /* @__PURE__ */ u22("div", { class: classNames(displayClass, "recent-notes"), children: [
      /* @__PURE__ */ u22("h3", { children: opts.title ?? i18n(locale).components.recentNotes.title }),
      /* @__PURE__ */ u22("ul", { class: "recent-ul", children: pages.slice(0, opts.limit).map((page) => {
        const title = page.frontmatter?.title ?? "Untitled";
        const tags = page.frontmatter?.tags ?? [];
        return /* @__PURE__ */ u22("li", { class: "recent-li", children: /* @__PURE__ */ u22("div", { class: "section", children: [
          /* @__PURE__ */ u22("div", { class: "desc", children: /* @__PURE__ */ u22("h3", { children: /* @__PURE__ */ u22("a", { href: resolveRelative(slug2, page.slug), class: "internal", children: title }) }) }),
          page.dates && getDate(withResolvedDateType(page, cfg)) && /* @__PURE__ */ u22("p", { class: "meta", children: /* @__PURE__ */ u22("time", { datetime: getDate(withResolvedDateType(page, cfg)).toISOString(), children: formatDate(getDate(withResolvedDateType(page, cfg)), locale) }) }),
          opts.showTags && /* @__PURE__ */ u22("ul", { class: "tags", children: tags.map((tag) => /* @__PURE__ */ u22("li", { children: /* @__PURE__ */ u22("a", { class: "internal tag-link", href: resolveRelative(slug2, `tags/${tag}`), children: tag }) })) })
        ] }) });
      }) }),
      opts.linkToMore && remaining > 0 && /* @__PURE__ */ u22("p", { children: /* @__PURE__ */ u22("a", { href: resolveRelative(slug2, opts.linkToMore), children: i18n(locale).components.recentNotes.seeRemainingMore({ remaining }) }) })
    ] });
  };
  RecentNotes.css = recentNotes_default;
  return RecentNotes;
});

// src/assets/gs-mark-luminous.svg
var gs_mark_luminous_default = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 782 900" preserveAspectRatio="xMidYMid meet" aria-label="Graph Society mark, constructed">
  <!--
    Animated construction sheet for gs-mark.
    1. Guides draw in: 0s to 2.4s (axes, cap/base, circles, radials, angle arcs, dimensions).
    2. Logo outline draws in from 1.2s (halfway through the guides), lasting 1.8s.
    3. Logo fill comes in at 2.4s (when the guides finish), lasting 0.9s.
    Dotted and dashed guides are revealed through an animated mask so their dot pattern stays intact.
  -->
  <style>
    .m { font-family: 'Cormorant Garamond', serif; font-style: italic; fill: #1b1b19; font-variant-numeric: oldstyle-nums; }
    .c { font-family: 'DM Sans', sans-serif; fill: #8b8a84; letter-spacing: .2em; font-weight: 400; }
    .n { font-family: 'DM Sans', sans-serif; fill: #8b8a84; font-size: 11.5px; letter-spacing: .01em; }
    .h { font-family: 'Cormorant Garamond', serif; fill: #1b1b19; }

    .draw {
      stroke-dasharray: 1 1; stroke-dashoffset: 1;
      animation: draw var(--dur, 1s) cubic-bezier(.65,0,.25,1) var(--delay, 0s) both;
    }
    .fade { opacity: 0; animation: fade var(--dur, .5s) ease-out var(--delay, 0s) both; }
    @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    @keyframes fade { from { opacity: 0; } to { opacity: 1; } }

    @media (prefers-reduced-motion: reduce) {
      .draw, .fade { animation: none; }
      .draw { stroke-dashoffset: 0; }
      .fade { opacity: 1; }
    }
  </style>
  <defs>
    <clipPath id="gs-clip" clipPathUnits="userSpaceOnUse"><rect x="-10" y="-1.2" width="700" height="61.2" /></clipPath>
    <g id="m-g" fill="none" stroke="currentColor">
      <path d="M26.03 20.36A22 22 0 0 0 24.53 63.31" />
      <path d="M33.97 63.64A22 22 0 0 0 52 42H30" />
    </g>
    <g id="m-s">
      <path d="M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75" fill="none" stroke="currentColor" />
      <circle cx="44" cy="9" r="4.4" fill="currentColor" />
      <circle cx="16" cy="75" r="4.4" fill="currentColor" />
    </g>
    <circle id="m-hub" cx="30" cy="42" r="5.2" fill="currentColor" />
    <g id="gs-mark"><use href="#m-g" xlink:href="#m-g" /><use href="#m-s" xlink:href="#m-s" /><use href="#m-hub" xlink:href="#m-hub" /></g>
    <mask id="rv0" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M142 230L744 230" fill="none" stroke="#fff" stroke-width="8" style="--delay:0.25s;--dur:1.0s" /></mask>
    <mask id="rv1" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M142 650L744 650" fill="none" stroke="#fff" stroke-width="8" style="--delay:0.35s;--dur:1.0s" /></mask>
    <mask id="rv2" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M450 286.00A154 154 0 1 1 450 594.00A154 154 0 1 1 450 286.00" fill="none" stroke="#fff" stroke-width="8" style="--delay:0.5s;--dur:1.1s" /></mask>
    <mask id="rv3" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M450 189.07A250.93 250.93 0 1 1 450 690.93A250.93 250.93 0 1 1 450 189.07" fill="none" stroke="#fff" stroke-width="8" style="--delay:0.6s;--dur:1.2s" /></mask>
    <mask id="rv4" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M572.6 151L327.4 729" fill="none" stroke="#fff" stroke-width="8" style="--delay:0.8s;--dur:0.8s" /></mask>
    <mask id="rv5" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M450 440L413.37 240.33" fill="none" stroke="#fff" stroke-width="8" style="--delay:0.9s;--dur:0.6s" /></mask>
    <mask id="rv6" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M443 636L437 804" fill="none" stroke="#fff" stroke-width="8" style="--delay:1.0s;--dur:0.6s" /></mask>
    <mask id="rv7" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M548 209L646 209" fill="none" stroke="#fff" stroke-width="8" style="--delay:1.1s;--dur:0.5s" /></mask>
    <mask id="rv8" maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="1040"><path class="draw" pathLength="1" d="M352 671L254 671" fill="none" stroke="#fff" stroke-width="8" style="--delay:1.1s;--dur:0.5s" /></mask>
  </defs>
  <g id="gs-lum-guides">
  <path class="draw" pathLength="1" d="M450 118L450 814.5" fill="none" stroke="#a7a69f" stroke-width="1" style="--delay:0.0s;--dur:1.0s" />
  <path class="draw" pathLength="1" d="M121 440L744 440" fill="none" stroke="#a7a69f" stroke-width="1" style="--delay:0.1s;--dur:1.0s" />
  <path d="M142 230L744 230" fill="none" stroke="#8b8a84" stroke-width="1.6" stroke-dasharray=".01 6" stroke-linecap="round" mask="url(#rv0)" />
  <path d="M142 650L744 650" fill="none" stroke="#8b8a84" stroke-width="1.6" stroke-dasharray=".01 6" stroke-linecap="round" mask="url(#rv1)" />
  <path d="M450 286.00A154 154 0 1 1 450 594.00A154 154 0 1 1 450 286.00" fill="none" stroke="#8b8a84" stroke-width="0.9" stroke-dasharray="5 4" mask="url(#rv2)" />
  <path d="M450 189.07A250.93 250.93 0 1 1 450 690.93A250.93 250.93 0 1 1 450 189.07" fill="none" stroke="#bcbbb4" stroke-width="1.15" stroke-dasharray=".01 3.6" stroke-linecap="round" mask="url(#rv3)" />
  <path d="M572.6 151L327.4 729" fill="none" stroke="#8b8a84" stroke-width="1.15" stroke-dasharray=".01 3.6" stroke-linecap="round" mask="url(#rv4)" />
  <path d="M450 440L413.37 240.33" fill="none" stroke="#8b8a84" stroke-width="1.15" stroke-dasharray=".01 3.6" stroke-linecap="round" mask="url(#rv5)" />
  <path d="M443 636L437 804" fill="none" stroke="#8b8a84" stroke-width="1.15" stroke-dasharray=".01 3.6" stroke-linecap="round" mask="url(#rv6)" />
  <path d="M548 209L646 209" fill="none" stroke="#bcbbb4" stroke-width="1.15" stroke-dasharray=".01 3.6" stroke-linecap="round" mask="url(#rv7)" />
  <path d="M352 671L254 671" fill="none" stroke="#bcbbb4" stroke-width="1.15" stroke-dasharray=".01 3.6" stroke-linecap="round" mask="url(#rv8)" />
  <path class="draw" pathLength="1" d="M485.54 356.23A91 91 0 0 0 450 349" fill="none" stroke="#1b1b19" stroke-width="0.8" style="--delay:1.3s;--dur:0.6s" />
  <path class="draw" pathLength="1" d="M507.4 440A57.4 57.4 0 0 0 439.64 383.54" fill="none" stroke="#1b1b19" stroke-width="0.8" style="--delay:1.35s;--dur:0.6s" />
  <path class="draw" pathLength="1" d="M484.31 359.13L486.77 353.33" fill="none" stroke="#1b1b19" stroke-width="0.8" style="--delay:1.75s;--dur:0.25s" />
  <path class="draw" pathLength="1" d="M450 352.15L450 345.85" fill="none" stroke="#1b1b19" stroke-width="0.8" style="--delay:1.75s;--dur:0.25s" />
  <path class="draw" pathLength="1" d="M436.88 807.27A367.5 367.5 0 0 0 450 807.5" fill="none" stroke="#1b1b19" stroke-width="0.8" style="--delay:1.45s;--dur:0.5s" />
  <path class="draw" pathLength="1" d="M450 491.8H501.8V450.85" fill="none" stroke="#1b1b19" stroke-width="0.8" style="--delay:1.5s;--dur:0.5s" />
  <path class="draw" pathLength="1" d="M422.21 262.2L445.5 262.2" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:1.6s;--dur:0.45s" />
  <path class="draw" pathLength="1" d="M422.21 257.2L422.21 267.2" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:1.9s;--dur:0.25s" />
  <path class="draw" pathLength="1" d="M445.5 257.2L445.5 267.2" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:1.9s;--dur:0.25s" />
  <path class="draw" pathLength="1" d="M639 209L639 230" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:1.8s;--dur:0.4s" />
  <path class="draw" pathLength="1" d="M635 209L643 209" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:2.1s;--dur:0.3s" />
  <path class="draw" pathLength="1" d="M635 230L643 230" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:2.1s;--dur:0.3s" />
  <path class="draw" pathLength="1" d="M261 650L261 671" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:1.8s;--dur:0.4s" />
  <path class="draw" pathLength="1" d="M257 650L265 650" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:2.1s;--dur:0.3s" />
  <path class="draw" pathLength="1" d="M257 671L265 671" fill="none" stroke="#8b8a84" stroke-width="0.8" style="--delay:2.1s;--dur:0.3s" />
  </g>
  <!-- 3. logo fill (opacity), sits under the outline -->
  <g id="gs-lum-fill" class="fade" style="--delay:2.4s;--dur:0.9s" transform="translate(240 146) scale(7)" color="#1b1b19" stroke-width="3.1"><use href="#gs-mark" xlink:href="#gs-mark" /></g>
  <!-- 2. logo outline -->
  <g id="gs-lum-outline" transform="translate(240 146) scale(7)" fill="none" stroke="#1b1b19" stroke-linejoin="round">
    <path class="draw" pathLength="1" stroke-width="0.16" style="--delay:1.2s;--dur:1.8s" d="M48.395 8.784L48.367 8.461L48.315 8.142L48.241 7.826L48.178 7.620L48.105 7.416L47.978 7.119L47.828 6.831L47.658 6.555L47.534 6.379L47.332 6.126L47.111 5.889L46.874 5.668L46.621 5.466L46.445 5.342L46.262 5.226L45.978 5.070L45.783 4.977L45.584 4.895L45.380 4.822L45.069 4.732L44.858 4.685L44.646 4.648L44.431 4.621L44.108 4.601L43.892 4.601L43.569 4.621L43.354 4.648L43.142 4.685L42.931 4.732L42.723 4.789L42.518 4.857L42.312 4.937L42.040 4.756L41.803 4.610L41.563 4.474L41.320 4.346L41.075 4.227L40.827 4.117L40.577 4.016L40.325 3.924L40.070 3.841L39.814 3.768L39.557 3.704L39.298 3.649L39.037 3.604L38.776 3.569L38.514 3.543L38.252 3.528L37.990 3.522L37.727 3.526L37.465 3.540L37.204 3.563L36.944 3.597L36.684 3.641L36.427 3.695L36.171 3.758L35.917 3.832L35.665 3.915L35.416 4.008L35.169 4.110L34.926 4.222L34.685 4.344L34.449 4.475L34.216 4.615L33.986 4.765L33.761 4.923L33.540 5.091L33.324 5.267L33.112 5.452L32.905 5.645L32.702 5.847L32.505 6.058L32.313 6.277L32.126 6.503L31.944 6.738L31.767 6.981L31.597 7.232L31.431 7.491L31.272 7.758L31.118 8.032L30.970 8.314L30.828 8.604L30.691 8.901L30.561 9.206L30.437 9.518L30.320 9.838L30.208 10.166L30.103 10.500L30.005 10.842L29.913 11.192L29.827 11.549L29.748 11.913L29.676 12.285L29.611 12.664L29.502 13.444L29.453 13.888L28.628 36.984L28.248 37.104L27.893 37.246L27.549 37.414L27.218 37.607L26.902 37.823L26.701 37.980L26.508 38.147L26.234 38.414L25.980 38.701L25.749 39.006L25.540 39.327L25.414 39.549L25.299 39.777L25.148 40.129L25.024 40.491L24.926 40.861L24.877 41.111L24.839 41.363L24.806 41.745L24.802 42.128L24.825 42.510L24.877 42.889L24.926 43.139L24.988 43.387L25.062 43.631L25.148 43.871L25.299 44.223L25.476 44.563L25.676 44.889L25.901 45.199L26.147 45.492L26.323 45.677L26.508 45.853L26.801 46.099L27.006 46.251L27.218 46.393L27.549 46.586L27.893 46.754L28.274 46.905L27.453 69.888L27.377 70.519L27.328 70.842L27.274 71.158L27.150 71.762L27.007 72.333L26.928 72.606L26.758 73.127L26.572 73.614L26.473 73.845L26.266 74.282L26.046 74.687L25.932 74.878L25.696 75.235L25.452 75.562L25.327 75.714L25.071 75.995L24.810 76.247L24.678 76.363L24.410 76.573L24.274 76.669L24.001 76.840L23.864 76.916L23.587 77.050L23.447 77.108L23.167 77.207L23.026 77.247L22.742 77.312L22.599 77.336L22.312 77.368L22.022 77.378L21.876 77.374L21.582 77.351L21.434 77.331L21.136 77.274L20.987 77.237L20.686 77.145L20.535 77.090L20.231 76.961L19.995 76.843L20.065 76.684L20.143 76.482L20.241 76.174L20.315 75.858L20.352 75.646L20.379 75.431L20.399 75.108L20.399 74.892L20.388 74.676L20.352 74.354L20.315 74.142L20.268 73.931L20.211 73.723L20.143 73.518L20.023 73.217L19.880 72.926L19.717 72.646L19.597 72.466L19.469 72.293L19.260 72.045L19.111 71.889L18.955 71.740L18.707 71.531L18.445 71.342L18.169 71.172L17.881 71.022L17.584 70.895L17.277 70.789L16.964 70.707L16.752 70.665L16.431 70.621L16.108 70.601L15.784 70.605L15.461 70.633L15.142 70.685L14.826 70.759L14.518 70.857L14.217 70.977L13.926 71.120L13.646 71.283L13.379 71.466L13.126 71.668L12.966 71.813L12.813 71.966L12.599 72.209L12.403 72.466L12.226 72.738L12.120 72.926L11.977 73.217L11.857 73.518L11.759 73.826L11.685 74.142L11.648 74.354L11.612 74.676L11.600 75.000L11.612 75.324L11.648 75.646L11.685 75.858L11.759 76.174L11.857 76.482L11.977 76.783L12.120 77.074L12.226 77.262L12.403 77.534L12.599 77.791L12.813 78.034L13.045 78.260L13.293 78.469L13.555 78.658L13.738 78.774L14.022 78.930L14.217 79.023L14.416 79.105L14.723 79.211L14.931 79.268L15.142 79.315L15.461 79.367L15.676 79.388L15.892 79.399L16.108 79.399L16.431 79.379L16.646 79.352L16.858 79.315L17.069 79.268L17.277 79.211L17.482 79.143L17.688 79.063L17.960 79.244L18.197 79.390L18.437 79.526L18.680 79.654L18.925 79.773L19.173 79.883L19.423 79.984L19.675 80.076L19.930 80.159L20.186 80.232L20.443 80.296L20.702 80.351L20.963 80.396L21.224 80.431L21.486 80.457L21.748 80.472L22.010 80.478L22.273 80.474L22.535 80.460L22.796 80.437L23.056 80.403L23.316 80.359L23.573 80.305L23.829 80.242L24.083 80.168L24.335 80.085L24.584 79.992L24.831 79.890L25.074 79.778L25.315 79.656L25.551 79.525L25.784 79.385L26.014 79.235L26.239 79.077L26.460 78.909L26.676 78.733L26.888 78.548L27.095 78.355L27.298 78.153L27.495 77.942L27.687 77.723L27.874 77.497L28.056 77.262L28.233 77.019L28.403 76.768L28.569 76.509L28.728 76.242L28.882 75.968L29.030 75.686L29.172 75.396L29.309 75.099L29.439 74.794L29.563 74.482L29.680 74.162L29.792 73.834L29.897 73.500L29.995 73.158L30.087 72.808L30.173 72.451L30.252 72.087L30.324 71.715L30.389 71.336L30.447 70.949L30.498 70.556L30.547 70.112L31.372 47.016L31.631 46.938L31.990 46.804L32.223 46.701L32.563 46.524L32.889 46.324L33.098 46.177L33.299 46.020L33.586 45.766L33.766 45.586L34.020 45.299L34.251 44.994L34.393 44.782L34.524 44.563L34.701 44.223L34.852 43.871L34.963 43.550L50.391 43.550L50.320 44.304L50.228 45.008L50.111 45.708L49.970 46.405L49.805 47.095L49.616 47.780L49.404 48.458L49.168 49.128L48.908 49.789L48.627 50.441L48.322 51.083L47.996 51.714L47.648 52.333L47.372 52.789L47.182 53.089L46.787 53.679L46.371 54.255L46.047 54.677L45.711 55.091L45.365 55.496L45.128 55.760L44.764 56.150L44.391 56.530L44.007 56.899L43.747 57.140L43.482 57.377L43.076 57.723L42.662 58.058L42.382 58.276L41.954 58.593L41.517 58.898L41.222 59.096L40.773 59.382L40.317 59.657L39.853 59.920L39.540 60.088L39.066 60.331L38.746 60.485L38.262 60.707L37.772 60.916L37.277 61.112L36.944 61.235L36.440 61.409L35.932 61.571L35.421 61.718L34.905 61.853L34.560 61.935L34.039 62.047L33.683 62.116L34.256 65.162L35.051 65.002L35.649 64.863L36.242 64.708L37.027 64.477L37.610 64.286L38.188 64.081L38.950 63.783L39.514 63.543L40.257 63.199L40.805 62.925L41.347 62.636L42.057 62.230L42.752 61.799L43.263 61.460L43.766 61.108L44.259 60.743L44.901 60.236L45.371 59.842L45.830 59.436L46.279 59.017L46.717 58.588L47.283 57.997L47.694 57.541L48.223 56.918L48.605 56.438L49.095 55.783L49.448 55.281L49.897 54.598L50.219 54.075L50.526 53.544L50.820 53.006L51.190 52.276L51.534 51.534L51.852 50.781L52.144 50.016L52.345 49.437L52.590 48.656L52.755 48.066L52.906 47.471L53.082 46.672L53.196 46.069L53.323 45.261L53.422 44.450L53.478 43.839L53.518 43.226L53.542 42.613L53.549 42.204L53.557 40.450L34.963 40.450L34.852 40.129L34.754 39.893L34.645 39.662L34.460 39.327L34.251 39.006L34.099 38.801L33.937 38.604L33.766 38.414L33.492 38.147L33.299 37.980L32.994 37.749L32.782 37.607L32.563 37.476L32.223 37.299L31.990 37.196L31.726 37.095L32.547 14.112L32.623 13.481L32.726 12.842L32.850 12.238L32.919 11.948L33.072 11.394L33.242 10.873L33.428 10.386L33.629 9.932L33.734 9.718L33.954 9.313L34.185 8.939L34.425 8.598L34.673 8.286L34.800 8.142L35.059 7.875L35.322 7.637L35.456 7.529L35.726 7.331L35.999 7.160L36.136 7.084L36.413 6.950L36.693 6.840L36.833 6.793L37.116 6.718L37.258 6.688L37.544 6.645L37.833 6.624L37.978 6.622L38.271 6.634L38.418 6.649L38.714 6.694L39.013 6.763L39.164 6.806L39.465 6.910L39.769 7.039L40.005 7.157L39.895 7.416L39.789 7.723L39.707 8.036L39.665 8.248L39.621 8.569L39.601 8.892L39.601 9.108L39.621 9.431L39.665 9.752L39.707 9.964L39.789 10.277L39.895 10.584L39.977 10.783L40.120 11.074L40.226 11.262L40.403 11.534L40.599 11.791L40.740 11.955L40.889 12.111L41.126 12.332L41.379 12.534L41.555 12.658L41.738 12.774L42.022 12.930L42.217 13.023L42.518 13.143L42.723 13.211L43.036 13.293L43.354 13.352L43.569 13.379L43.784 13.395L44.108 13.399L44.324 13.388L44.539 13.367L44.752 13.335L44.964 13.293L45.174 13.241L45.380 13.178L45.584 13.105L45.783 13.023L45.978 12.930L46.169 12.828L46.354 12.717L46.534 12.597L46.707 12.469L46.874 12.332L47.034 12.187L47.187 12.034L47.332 11.874L47.469 11.707L47.597 11.534L47.717 11.354L47.828 11.169L47.930 10.978L48.023 10.783L48.105 10.584L48.178 10.380L48.241 10.174L48.293 9.964L48.335 9.752L48.379 9.431L48.395 9.216L48.400 9.000Z" />
    <path class="draw" pathLength="1" stroke-width="0.16" style="--delay:1.2s;--dur:1.8s" d="M24.193 19.177L23.423 19.387L23.042 19.501L22.284 19.750L21.535 20.024L20.796 20.323L20.067 20.647L19.350 20.996L18.996 21.179L18.297 21.563L17.953 21.764L17.275 22.184L16.611 22.626L16.285 22.855L15.645 23.331L15.331 23.576L14.716 24.084L14.118 24.611L13.826 24.883L13.256 25.440L12.705 26.016L12.173 26.611L11.663 27.224L11.415 27.536L10.936 28.174L10.479 28.827L10.259 29.159L9.835 29.835L9.632 30.178L9.244 30.874L8.879 31.584L8.706 31.943L8.377 32.669L8.222 33.037L7.931 33.779L7.666 34.531L7.426 35.291L7.315 35.674L7.114 36.446L7.023 36.834L6.862 37.615L6.727 38.401L6.618 39.191L6.536 39.984L6.506 40.382L6.464 41.178L6.450 41.975L6.463 42.773L6.502 43.569L6.532 43.967L6.612 44.760L6.662 45.155L6.783 45.944L6.929 46.728L7.103 47.506L7.199 47.893L7.302 48.278L7.528 49.043L7.779 49.799L8.056 50.547L8.204 50.918L8.518 51.650L8.684 52.013L9.036 52.729L9.411 53.432L9.810 54.123L10.018 54.463L10.451 55.132L10.907 55.786L11.385 56.425L11.884 57.047L12.404 57.651L12.671 57.947L13.221 58.525L13.503 58.806L14.081 59.355L14.678 59.884L15.292 60.393L15.923 60.880L16.245 61.116L16.900 61.570L17.570 62.003L17.911 62.210L18.602 62.608L19.306 62.982L20.022 63.332L20.385 63.498L21.118 63.811L21.489 63.958L22.237 64.234L22.994 64.484L23.376 64.599L24.132 64.807L24.928 61.811L24.248 61.624L23.587 61.418L23.259 61.307L22.609 61.068L22.287 60.940L21.651 60.668L21.336 60.524L20.714 60.220L20.407 60.060L19.801 59.725L19.206 59.369L18.914 59.184L18.339 58.799L18.056 58.599L17.501 58.185L17.228 57.971L16.960 57.753L16.434 57.302L16.177 57.071L15.675 56.594L15.189 56.101L14.952 55.848L14.492 55.330L14.050 54.798L13.835 54.526L13.420 53.972L13.025 53.403L12.834 53.114L12.468 52.527L12.121 51.927L11.956 51.623L11.640 51.007L11.346 50.380L11.073 49.744L10.822 49.098L10.592 48.445L10.385 47.784L10.201 47.117L10.117 46.781L9.966 46.105L9.839 45.425L9.734 44.740L9.653 44.052L9.595 43.362L9.561 42.671L9.550 41.979L9.563 41.286L9.578 40.940L9.625 40.250L9.696 39.561L9.740 39.217L9.846 38.533L9.908 38.192L10.048 37.514L10.127 37.177L10.302 36.507L10.499 35.843L10.606 35.514L10.837 34.861L10.960 34.538L11.224 33.898L11.509 33.267L11.659 32.955L11.976 32.339L12.313 31.734L12.671 31.141L13.049 30.561L13.245 30.276L13.651 29.715L14.077 29.169L14.296 28.901L14.748 28.377L14.981 28.121L15.460 27.620L15.955 27.136L16.209 26.900L16.466 26.669L16.993 26.220L17.535 25.788L18.091 25.376L18.374 25.176L18.950 24.792L19.243 24.608L19.838 24.254L20.445 23.920L20.752 23.761L21.375 23.458L22.007 23.177L22.649 22.917L22.973 22.795L23.300 22.679L23.958 22.463L24.622 22.270L25.293 22.099L25.631 22.022L26.323 21.883L25.738 18.839L24.969 18.994Z" />
  </g>
  <g id="gs-lum-labels">
  <text style="--delay:0.95s;--dur:0.4s" class="c fade" x="758" y="234" font-size="11.5">CAP 60</text>
  <text style="--delay:1.05s;--dur:0.4s" class="c fade" x="758" y="654" font-size="11.5">BASE</text>
  <text style="--delay:0.85s;--dur:0.4s" class="c fade" x="758" y="444" font-size="11.5">MID 30</text>
  <text style="--delay:1.3s;--dur:0.4s" class="m fade" x="276.4" y="431" text-anchor="end" font-size="18">r = 22</text>
  <text style="--delay:1.45s;--dur:0.4s" class="m fade" x="214.85" y="314.97" text-anchor="end" font-size="18">\u03C1 = 35.85</text>
  <text style="--delay:1.65s;--dur:0.4s" class="m fade" x="478.88" y="331.5" font-size="16">\u03B8 = 23\xB0</text>
  <text style="--delay:1.7s;--dur:0.4s" class="m fade" x="515.51" y="410.17" font-size="17">\u03B1</text>
  <text style="--delay:1.75s;--dur:0.4s" class="m fade" x="444.4" y="827.8" text-anchor="end" font-size="16">\u03C6 = 2\xB0</text>
  <text style="--delay:1.95s;--dur:0.4s" class="m fade" x="433.86" y="253.2" text-anchor="middle" font-size="17">g</text>
  <text style="--delay:2.05s;--dur:0.4s" class="m fade" x="648" y="224.5" font-size="16">o</text>
  <text style="--delay:2.05s;--dur:0.4s" class="m fade" x="252" y="665.5" text-anchor="end" font-size="16">o</text>
  <text style="--delay:2.1s;--dur:0.4s" class="m fade" x="406.6" y="505.8" text-anchor="end" font-size="19">v<tspan font-size="11.8" dy="4.2">0</tspan></text>
  <text style="--delay:2.15s;--dur:0.4s" class="m fade" x="591.4" y="182.4" font-size="19">v<tspan font-size="11.8" dy="4.2">1</tspan></text>
  <text style="--delay:2.2s;--dur:0.4s" class="m fade" x="305.8" y="717.2" text-anchor="end" font-size="19">v<tspan font-size="11.8" dy="4.2">2</tspan></text>
  <text style="--delay:2.1s;--dur:0.4s" class="m fade" x="572.5" y="426" text-anchor="middle" font-size="18">e<tspan font-size="11.2" dy="4.0">0</tspan></text>
  <text style="--delay:2.15s;--dur:0.4s" class="m fade" x="430.4" y="359.5" text-anchor="end" font-size="18">e<tspan font-size="11.2" dy="4.0">1</tspan></text>
  <text style="--delay:2.2s;--dur:0.4s" class="m fade" x="469.6" y="548.5" font-size="18">e<tspan font-size="11.2" dy="4.0">2</tspan></text>
  </g>
</svg>
`;

// src/util/svg.ts
var PLATE_CLASSES = /* @__PURE__ */ new Set(["m", "c", "n", "h", "draw", "fade"]);
var stripSize = (svg3, attrs) => svg3.replace(
  /<svg\b([^>]*)>/,
  (_2, rest) => `<svg${rest.replace(/\s(width|height)="[^"]*"/g, "")} ${attrs}>`
);
function inlineSheet(raw, attrs) {
  const svg3 = raw.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<rect\b[^>]*fill="#f1f0ec"[^>]*\/>/i, "").replace(
    /class="([^"]*)"/g,
    (_2, cls) => `class="${cls.split(/\s+/).map((c2) => PLATE_CLASSES.has(c2) ? `gs-${c2}` : c2).join(" ")}"`
  );
  return stripSize(svg3, attrs);
}
var inlineLuminous = (raw) => inlineSheet(raw, 'class="gs-lum-sheet" aria-hidden="true" focusable="false"');
function inlineWordstack(raw) {
  return stripSize(
    raw,
    'class="gs-wordstack-svg" fill="currentColor" aria-hidden="true" focusable="false"'
  );
}
function wordstackPaths(raw) {
  return [...raw.matchAll(/\sd="([^"]+)"/g)].map((m2) => m2[1]);
}

// src/components/styles/construction.scss
var construction_default = 'html:has(.gs-lum) {\n  overflow: hidden;\n}\n\n.gs-lum {\n  --gs-lum-paper: #dedbd4;\n  --gs-lum-night: #181714;\n  --gs-lum-light: #efece7;\n  --gs-lum-ink: #181714;\n  --gs-lum-annot: #6b6863;\n  --gs-lum-carrot: #ff973f;\n  position: fixed;\n  inset: 0;\n  z-index: 100;\n  display: grid;\n  grid-template-rows: minmax(0, 1fr) auto;\n  background: var(--gs-lum-paper);\n  color: var(--gs-lum-ink);\n  transition: background-color 1.2s ease;\n}\n.gs-lum.n1 {\n  background: var(--gs-lum-night);\n}\n\n.gs-lum-stage {\n  position: relative;\n  min-height: 0;\n}\n\n.gs-lum-sheet-slot,\n.gs-lum-sheet {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  display: block;\n}\n\n.gs-lum-rays {\n  position: fixed;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  pointer-events: none;\n  mix-blend-mode: screen;\n  opacity: 0;\n  transition: opacity 1.8s ease;\n}\n.n3 .gs-lum-rays {\n  opacity: 1;\n}\n\n.gs-lum-sheet .gs-m,\n.gs-lum-sheet .gs-h {\n  font-family: var(--headerFont, "Cormorant Garamond"), Georgia, serif;\n  fill: var(--gs-lum-ink);\n}\n.gs-lum-sheet .gs-m {\n  font-style: italic;\n  font-variant-numeric: oldstyle-nums;\n}\n.gs-lum-sheet .gs-c,\n.gs-lum-sheet .gs-n {\n  font-family: var(--bodyFont, "DM Sans"), system-ui, sans-serif;\n  fill: var(--gs-lum-annot);\n}\n.gs-lum-sheet .gs-c {\n  letter-spacing: 0.2em;\n}\n.gs-lum-sheet .gs-n {\n  font-size: 11.5px;\n  letter-spacing: 0.01em;\n}\n.gs-lum-sheet .gs-draw {\n  stroke-dasharray: 1 1;\n  stroke-dashoffset: 1;\n  animation: gs-lum-draw var(--dur, 1s) cubic-bezier(0.65, 0, 0.25, 1) var(--delay, 0s) both;\n}\n.gs-lum-sheet .gs-fade {\n  opacity: 0;\n  animation: gs-lum-fade var(--dur, 0.5s) ease-out var(--delay, 0s) both;\n}\n.gs-lum-sheet #gs-lum-guides path {\n  transition: stroke 1.3s ease;\n}\n.gs-lum-sheet #gs-lum-labels text {\n  transition: fill 1.3s ease;\n}\n.gs-lum-sheet #gs-lum-fill {\n  transition: color 1.1s ease;\n}\n.gs-lum-sheet #gs-lum-outline path {\n  transition: stroke 1.1s ease;\n}\n.n2 .gs-lum-sheet #gs-lum-guides path {\n  stroke: var(--gs-lum-night);\n}\n.n2 .gs-lum-sheet #gs-lum-labels text {\n  fill: var(--gs-lum-night);\n}\n.n2 .gs-lum-sheet #gs-lum-fill {\n  color: var(--gs-lum-light);\n}\n.n2 .gs-lum-sheet #gs-lum-outline path {\n  stroke: var(--gs-lum-light);\n}\n\n.gs-lum-caption {\n  position: relative;\n  padding: 0 24px max(48px, env(safe-area-inset-bottom));\n  text-align: center;\n  transition: color 1.2s ease;\n}\n.n1 .gs-lum-caption {\n  color: var(--gs-lum-light);\n}\n\n.gs-lum-caption::before {\n  content: "";\n  display: block;\n  width: 120px;\n  height: 12px;\n  margin: 0 auto 18px;\n  background: repeating-linear-gradient(-45deg, var(--gs-lum-carrot) 0 5px, transparent 5px 10px);\n}\n\n.gs-lum-kicker {\n  margin: 0 0 12px;\n  font-family: var(--bodyFont, "DM Sans"), system-ui, sans-serif;\n  font-size: 11px;\n  letter-spacing: 0.2em;\n  text-transform: uppercase;\n  color: var(--gs-lum-annot);\n}\n\n.gs-lum-title {\n  margin: 0;\n  font-family: var(--headerFont, "Cormorant Garamond"), Georgia, serif;\n  font-size: clamp(28px, 4vw, 48px);\n  font-weight: 400;\n  line-height: 1.1;\n  color: inherit;\n}\n\n.gs-lum-back,\n.gs-lum-home {\n  position: fixed;\n  top: max(18px, env(safe-area-inset-top));\n  z-index: 1;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 8px 4px;\n  font: 11px/1 var(--bodyFont, "DM Sans"), system-ui, sans-serif;\n  letter-spacing: 0.2em;\n  text-transform: uppercase;\n  text-decoration: none;\n  color: var(--gs-lum-annot) !important;\n  background: none !important;\n  transition: color 0.3s ease;\n}\n.gs-lum-back svg,\n.gs-lum-home svg {\n  width: 16px;\n  height: 16px;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.4;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n  transition: transform 0.3s ease;\n}\n.gs-lum-back:hover,\n.gs-lum-home:hover {\n  color: var(--gs-lum-ink) !important;\n}\n.n1 .gs-lum-back:hover,\n.n1 .gs-lum-home:hover {\n  color: var(--gs-lum-light) !important;\n}\n.gs-lum-back:focus-visible,\n.gs-lum-home:focus-visible {\n  outline: 1px solid currentColor;\n  outline-offset: 3px;\n}\n\n.gs-lum-back {\n  left: max(20px, env(safe-area-inset-left));\n}\n.gs-lum-back:hover svg {\n  transform: translateX(-3px);\n}\n\n.gs-lum-home {\n  right: max(20px, env(safe-area-inset-right));\n}\n.gs-lum-home svg {\n  width: 18px;\n  height: 18px;\n}\n\n.gs-lum-replay {\n  position: fixed;\n  right: max(20px, env(safe-area-inset-right));\n  bottom: max(18px, env(safe-area-inset-bottom));\n  padding: 8px 12px;\n  font: 12px/1 var(--bodyFont, "DM Sans"), system-ui, sans-serif;\n  letter-spacing: 0.04em;\n  color: var(--gs-lum-annot);\n  background: none;\n  border: 1px solid currentColor;\n  border-radius: 0;\n  cursor: pointer;\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 0.6s ease, color 0.3s ease;\n}\n.n3 .gs-lum-replay {\n  opacity: 0.55;\n  pointer-events: auto;\n}\n.gs-lum-replay:hover {\n  opacity: 0.9;\n}\n.gs-lum-replay:focus-visible {\n  outline: 1px solid var(--gs-lum-light);\n  outline-offset: 3px;\n  opacity: 0.9;\n}\n\n@keyframes gs-lum-draw {\n  to {\n    stroke-dashoffset: 0;\n  }\n}\n@keyframes gs-lum-fade {\n  to {\n    opacity: 1;\n  }\n}\n@media (max-width: 600px) {\n  .gs-lum-caption {\n    padding-bottom: max(72px, env(safe-area-inset-bottom));\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .gs-lum,\n  .gs-lum-caption,\n  .gs-lum-rays,\n  .gs-lum-sheet * {\n    transition: none !important;\n  }\n  .gs-lum-sheet .gs-draw,\n  .gs-lum-sheet .gs-fade {\n    animation: none;\n  }\n  .gs-lum-sheet .gs-draw {\n    stroke-dashoffset: 0;\n  }\n  .gs-lum-sheet .gs-fade {\n    opacity: 1;\n  }\n}';

// src/components/scripts/construction.inline.ts
var construction_inline_default = 'var k={night:4,logo:4.8,rays:5.9},O=.55,K=["M26.03 20.36A22 22 0 0 0 24.53 63.31","M33.97 63.64A22 22 0 0 0 52 42H30","M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75"],z=[[44,9,4.4],[16,75,4.4],[30,42,5.2]],Y="attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }",V=`\n  precision highp float;\n  uniform sampler2D uMask;\n  uniform vec2  uRes;\n  uniform vec2  uLight;      // light position, uv (y up)\n  uniform float uTime;\n  uniform float uGain;\n  uniform vec2  uCenter;     // logo centre, canvas px\n  uniform float uSpan;       // logo size, canvas px\n  const int N = 72;\n\n  float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }\n\n  void main(){\n    vec2 uv = gl_FragCoord.xy / uRes;\n    float frame = floor(uTime * 24.0);\n    // per-pixel jitter: removes banding and gives the sand-grain texture\n    float j = hash(gl_FragCoord.xy + frame * 17.31);\n    vec2 delta = (uv - uLight) / float(N);\n    vec2 c = uv - delta * j;\n    float illum = 1.0, acc = 0.0;\n    for (int i = 0; i < N; i++) {\n      acc += texture2D(uMask, c).r * illum;\n      illum *= 0.986;\n      c -= delta;\n    }\n    float v = acc / float(N);\n    // inverse-square-ish bloom close to the source silhouette\n    float near = texture2D(uMask, uv).g;\n    float d = distance(gl_FragCoord.xy, uCenter) / uSpan;\n    float fall = 0.18 + 0.82 * exp(-d * 0.5);   // shafts thin out with distance\n    v = v * 3.9 * fall + near * 0.5;\n    v = 1.0 - exp(-v * 1.35);                 // soft tone map\n    float grain = hash(gl_FragCoord.yx * 1.37 + frame * 3.1);\n    v *= 0.72 + 0.56 * grain;                 // film grain inside the beams\n    v *= uGain;\n    gl_FragColor = vec4(vec3(v * 0.96, v * 0.955, v * 0.94), 1.0);\n  }`;function j(a){let e=a.getContext("webgl",{premultipliedAlpha:!1,antialias:!1,alpha:!1});if(!e)return null;try{let o=(n,P)=>{let d=e.createShader(n);if(e.shaderSource(d,P),e.compileShader(d),!e.getShaderParameter(d,e.COMPILE_STATUS))throw e.getShaderInfoLog(d);return d},u=e.createProgram();e.attachShader(u,o(e.VERTEX_SHADER,Y)),e.attachShader(u,o(e.FRAGMENT_SHADER,V)),e.linkProgram(u),e.useProgram(u),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let y=e.getAttribLocation(u,"p");e.enableVertexAttribArray(y),e.vertexAttribPointer(y,2,e.FLOAT,!1,0,0);let g=e.createTexture();e.bindTexture(e.TEXTURE_2D,g),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0);let s=n=>e.getUniformLocation(u,n);return{gl:e,prog:u,tex:g,u:{res:s("uRes"),light:s("uLight"),time:s("uTime"),gain:s("uGain"),center:s("uCenter"),span:s("uSpan")}}}catch(o){return console.warn(o),null}}var J=(a,e)=>{let o=(e-a)%(Math.PI*2);return o>Math.PI&&(o-=Math.PI*2),o<-Math.PI&&(o+=Math.PI*2),o};document.addEventListener("nav",()=>{let a=document.querySelector("[data-gs-construction]"),e=a?.querySelector(".gs-lum-sheet-slot"),o=a?.querySelector(".gs-lum-rays");if(!a||!e||!o)return;let u=window.matchMedia("(prefers-reduced-motion: reduce)").matches,y=e.innerHTML,g=j(o),s=document.createElement("canvas"),n=s.getContext("2d"),P=K.map(t=>new Path2D(t)),d=[],S=0,E=0,T=0,p={x:0,y:0},R=100;function x(){let t=a.getBoundingClientRect();E=t.width,T=t.height;let c=Math.min(window.devicePixelRatio||1,1.5);o.width=Math.round(E*c),o.height=Math.round(T*c);let i=a.querySelector("#gs-lum-fill")?.getScreenCTM();if(!i||(p={x:i.a*30+i.c*42+i.e-t.left,y:i.b*30+i.d*42+i.f-t.top},R=72*Math.hypot(i.a,i.b),!g))return;let l=.5;s.width=Math.round(E*l),s.height=Math.round(T*l),n.setTransform(1,0,0,1,0,0),n.fillStyle="#000",n.fillRect(0,0,s.width,s.height);let b=_=>{n.setTransform(i.a*l,i.b*l,i.c*l,i.d*l,(i.e-t.left)*l,(i.f-t.top)*l),n.strokeStyle=_,n.fillStyle=_,n.lineWidth=3.1,n.lineCap="butt",n.lineJoin="miter",P.forEach(h=>n.stroke(h));for(let[h,L,v]of z)n.beginPath(),n.arc(h,L,v,0,Math.PI*2),n.fill();n.setTransform(1,0,0,1,0,0)};n.globalCompositeOperation="lighter",n.filter=`blur(${Math.max(4,R*l*.09)}px)`,b("#00ff00"),n.filter="none",b("#ff0000"),n.globalCompositeOperation="source-over";let{gl:f,tex:m}=g;f.bindTexture(f.TEXTURE_2D,m),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,f.RGBA,f.UNSIGNED_BYTE,s),f.viewport(0,0,o.width,o.height)}let r={ang:Math.PI*.25,rad:.32,locked:!1,cursor:null},w=t=>{if(!a.classList.contains("n3"))return;let c=a.getBoundingClientRect();r.cursor={x:t.clientX-c.left,y:t.clientY-c.top},r.locked=!0},F=()=>{r.locked=!1},A=0,G=performance.now(),C=performance.now();function I(t){let c=Math.min(.05,(t-G)/1e3);G=t;let M=a.classList.contains("n3")?1:0;if(A+=(M-A)*(1-Math.exp(-c*(M?1.3:6))),g&&A>.002){let i=Math.min(E,T);if(r.locked&&r.cursor){let v=r.cursor.x-p.x,X=p.y-r.cursor.y,W=Math.atan2(X,v),q=Math.min(1,Math.hypot(v,X)/(.6*i)),N=1-Math.exp(-c*(u?20:5.5));r.ang+=J(r.ang,W)*N,r.rad+=(q-r.rad)*N}else if(!u){let v=(t-C)/1e3;r.ang+=O*(.75+.45*Math.sin(v*1.3))*c,r.rad+=(.45+.2*Math.sin(v*.7)-r.rad)*(1-Math.exp(-c*1.5))}let l=R*(.32+1.15*r.rad),b=p.x-Math.cos(r.ang)*l,f=p.y+Math.sin(r.ang)*l,{gl:m,prog:_,u:h}=g,L=o.width/E;m.useProgram(_),m.uniform2f(h.res,o.width,o.height),m.uniform2f(h.light,b/E,1-f/T),m.uniform1f(h.time,(t-C)/1e3),m.uniform1f(h.gain,A),m.uniform2f(h.center,p.x*L,(T-p.y)*L),m.uniform1f(h.span,R*L),m.drawArrays(m.TRIANGLES,0,3)}S=requestAnimationFrame(I)}function D(){d.forEach(clearTimeout),d=[],a.classList.remove("n1","n2","n3"),r.locked=!1,r.cursor=null,r.ang=Math.PI*.25,r.rad=.32,e.innerHTML=y,requestAnimationFrame(x);let t=(c,M)=>d.push(window.setTimeout(M,(u?.2:c)*1e3));t(k.night,()=>a.classList.add("n1")),t(k.logo,()=>a.classList.add("n2")),t(k.rays,()=>{x(),a.classList.add("n3"),C=performance.now()})}let U=a.querySelector(".gs-lum-back"),H=t=>{t.metaKey||t.ctrlKey||t.shiftKey||t.button!==0||window.history.length<=1||(t.preventDefault(),t.stopPropagation(),window.history.back())},B=a.querySelector(".gs-lum-replay");window.addEventListener("resize",x),window.addEventListener("pointermove",w,{passive:!0}),window.addEventListener("pointerdown",w,{passive:!0}),document.documentElement.addEventListener("pointerleave",F),B?.addEventListener("click",D),U?.addEventListener("click",H),x(),D(),S=requestAnimationFrame(I),window.addCleanup?.(()=>{d.forEach(clearTimeout),cancelAnimationFrame(S),window.removeEventListener("resize",x),window.removeEventListener("pointermove",w),window.removeEventListener("pointerdown",w),document.documentElement.removeEventListener("pointerleave",F),B?.removeEventListener("click",D),U?.removeEventListener("click",H),g?.gl.getExtension("WEBGL_lose_context")?.loseContext()})});\n';

// src/components/ConstructionView.tsx
var sheet = inlineLuminous(gs_mark_luminous_default);
var ConstructionView = ({ fileData }) => {
  const title = String(fileData.frontmatter?.title ?? "Graph Society");
  return /* @__PURE__ */ u2("main", { id: "main", class: "gs-lum", "data-gs-construction": true, children: [
    /* @__PURE__ */ u2("a", { class: "gs-lum-back", href: "/", "aria-label": "Back to the previous page", children: [
      /* @__PURE__ */ u2("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: /* @__PURE__ */ u2("path", { d: "M19 12H5M11 6l-6 6 6 6" }) }),
      /* @__PURE__ */ u2("span", { children: "Back" })
    ] }),
    /* @__PURE__ */ u2("a", { class: "gs-lum-home", href: "/", "aria-label": "Home", children: /* @__PURE__ */ u2("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: /* @__PURE__ */ u2("path", { d: "M4 11l8-7 8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" }) }) }),
    /* @__PURE__ */ u2("div", { class: "gs-lum-stage", children: [
      /* @__PURE__ */ u2("div", { class: "gs-lum-sheet-slot", dangerouslySetInnerHTML: { __html: sheet } }),
      /* @__PURE__ */ u2("canvas", { class: "gs-lum-rays", "aria-hidden": "true" })
    ] }),
    /* @__PURE__ */ u2("header", { class: "gs-lum-caption", children: [
      /* @__PURE__ */ u2("p", { class: "gs-lum-kicker", children: "This article is under construction." }),
      /* @__PURE__ */ u2("h1", { class: "gs-lum-title", children: title })
    ] }),
    /* @__PURE__ */ u2("button", { type: "button", class: "gs-lum-replay", children: "Replay" })
  ] });
};
ConstructionView.css = construction_default;
ConstructionView.afterDOMLoaded = construction_inline_default;
var ConstructionView_default = ConstructionView;

// src/assets/wordstack.svg
var wordstack_default = '<svg width="1765.5" height="685.97" version="1.1" viewBox="0 0 467.12 181.5" xml:space="preserve" xmlns="http://www.w3.org/2000/svg"><g transform="translate(-400.64 -199.16)"><g stroke-width="33.499" aria-label="GRAPHSOCIETY"><path d="m469.44 239.13v31.011q-12.634 11.715-27.68 11.715-8.1548 0-15.391-3.216-7.2359-3.3308-12.634-8.8439-5.3982-5.6279-8.6142-13.094-3.1011-7.5805-3.1011-16.08 0-8.4993 3.1011-16.08 3.216-7.5805 8.4993-13.208 5.3982-5.6279 12.519-8.8439 7.1211-3.3308 15.046-3.3308 7.6954 0 14.587 2.7565 7.0062 2.7566 11.256 7.0062l-4.2497 7.2359q-9.1885-8.8439-21.019-8.8439-6.4319 0-12.06 2.6417-5.6279 2.5268-9.8776 7.0062-4.1348 4.4794-6.5468 10.567-2.412 5.9725-2.412 12.749 0 6.8914 2.412 12.979 2.412 6.0874 6.5468 10.682 4.2497 4.4794 9.7628 7.1211 5.5131 2.6417 11.715 2.6417 5.5131 0 10.911-1.9526 5.3982-2.0674 8.6142-5.2834v-19.066h-18.147v-8.2696zm16.769 41.578v-80.399h31.126q5.7428 0 10.682 1.8377 4.9388 1.8377 8.4994 5.1685 3.6754 3.216 5.7428 7.6954 2.0674 4.3645 2.0674 9.533 0 5.0537-2.0674 9.533-2.0674 4.3645-5.7428 7.6954-3.5605 3.216-8.4994 5.0537-4.824 1.8377-10.567 1.8377h-2.5268l28.369 32.045h-11.486l-28.369-32.045h-8.6142v32.045zm8.6142-72.359v32.275h22.512q3.7902 0 7.1211-1.2634 3.4457-1.2634 5.8576-3.4457 2.5268-2.1823 3.9051-5.0537 1.4931-2.9862 1.4931-6.3171 0-3.4457-1.3783-6.4319-1.3783-2.9863-3.9051-5.1685-2.412-2.1823-5.7428-3.3308-3.3308-1.2634-7.3508-1.2634zm95.79 2.7565-14.816 37.443h29.633zm4.824-10.796 31.815 80.399h-9.0736l-9.533-24.12h-36.065l-9.533 24.12h-9.0736l31.815-80.399zm53.408 40.314h22.397q3.6754 0 7.0062-1.2634 3.3308-1.3783 5.8577-3.5605 2.5268-2.2971 4.02-5.1685 1.4931-2.9862 1.4931-6.2022 0-3.4457-1.3783-6.4319-1.3783-2.9862-3.9051-5.0537-2.412-2.1823-5.8576-3.4457-3.3308-1.2634-7.2359-1.2634h-22.397zm-8.6142-40.429h31.011q5.7428 0 10.682 1.8377 4.9388 1.8377 8.4993 5.1685 3.6754 3.216 5.7428 7.6954 2.0674 4.3645 2.0674 9.533 0 4.9388-2.1823 9.3033-2.1823 4.3645-5.8576 7.6954-3.6754 3.3308-8.6142 5.2834-4.824 1.9526-10.337 1.9526h-22.397v32.045h-8.6142zm124.16 32.275v-32.275h8.6142v80.514h-8.6142v-40.2h-41.693v40.2h-8.6142v-80.514h8.6142v32.275z"/><path d="m407.77 358.95q0.80399 2.7566 2.8714 5.1685 2.0674 2.412 4.9388 4.1348 2.9862 1.7228 6.5468 2.7565 3.6754 0.91885 7.5805 0.91885 4.2497 0 7.8102-1.1486 3.5605-1.2634 6.0874-3.3308 2.6417-2.0674 4.1348-4.9388 1.4931-2.8714 1.4931-6.2022 0-5.7428-4.7091-9.1885-4.5942-3.5605-15.276-5.8576-27.565-5.8577-27.565-22.512 0-4.5942 1.9526-8.3845 2.0674-3.9051 5.628-6.6616 3.5605-2.7566 8.4993-4.2497 4.9388-1.608 10.911-1.608 5.0537 0 9.4182 1.1486 4.4794 1.0337 8.0399 3.1011 3.5605 2.0674 5.9725 5.0537 2.5268 2.8714 3.6754 6.5468l-7.0062 3.216q-1.4931-4.7091-7.1211-7.6954-5.628-2.9862-13.208-2.9862-8.2696 0-13.323 3.4457-5.0537 3.3308-5.0537 8.8439 0 5.1685 5.1685 8.9588 5.2834 3.6754 16.424 6.0874 13.553 2.9862 19.87 8.3845 6.3171 5.2834 6.3171 13.898 0 5.1685-2.1823 9.7628-2.1823 4.4794-6.0874 7.8102-3.7902 3.216-9.0736 5.1685-5.1685 1.8377-11.141 1.8377-4.9388 0-9.533-1.2634-4.5942-1.3783-8.3845-3.7902t-6.6616-5.7428q-2.7565-3.3308-4.1348-7.4656zm130.48-19.755q0-6.8914-2.412-12.864-2.412-6.0874-6.5468-10.567-4.1348-4.4794-9.7628-7.1211-5.6279-2.6417-12.06-2.6417-6.4319 0-12.06 2.6417-5.6279 2.6417-9.7628 7.1211-4.1348 4.4794-6.5468 10.567-2.412 5.9725-2.412 12.864t2.412 12.979q2.412 5.9725 6.6616 10.452 4.2497 4.4794 9.8776 7.1211 5.628 2.6417 11.945 2.6417 6.4319 0 11.945-2.6417 5.628-2.6417 9.7628-7.1211 4.1348-4.4794 6.5468-10.452 2.412-6.0874 2.412-12.979zm-70.292 0.11486q0-8.6142 3.1011-16.195t8.4993-13.094q5.3982-5.628 12.634-8.8439 7.2359-3.3308 15.391-3.3308 8.1548 0 15.276 3.216 7.2359 3.216 12.519 8.8439 5.3982 5.6279 8.4994 13.208 3.1011 7.4656 3.1011 16.08t-3.1011 16.195q-3.1011 7.4656-8.4994 13.094-5.2834 5.6279-12.519 8.8439-7.1211 3.216-15.276 3.216-8.1548 0-15.391-3.216-7.2359-3.216-12.634-8.729-5.3982-5.628-8.4993-13.094-3.1011-7.5805-3.1011-16.195zm157.12 29.977q-4.7091 5.1685-12.175 8.2696-7.4656 3.1011-15.391 3.1011-7.9251 0-15.046-3.216-7.0062-3.3308-12.404-8.9588-5.2834-5.6279-8.4993-13.094-3.1011-7.5805-3.1011-16.08 0-8.4994 3.1011-16.08 3.216-7.5805 8.4993-13.208 5.3982-5.628 12.519-8.8439 7.1211-3.3308 15.161-3.3308 7.9251 0 15.161 3.216 7.3508 3.1011 12.175 8.3845l-5.7428 5.7428q-4.2497-4.3645-9.7628-6.6616-5.3982-2.412-11.486-2.412-6.4319 0-12.06 2.6417-5.628 2.5268-9.8776 7.0062-4.2497 4.4794-6.6616 10.567-2.412 5.9725-2.412 12.864t2.412 12.979q2.5268 5.9725 6.6616 10.567 4.2497 4.4794 9.8776 7.1211 5.7428 2.5268 12.06 2.5268 6.0874 0 11.486-2.2971 5.5131-2.2971 9.6479-6.6616zm24.464-70.292v80.399h-8.6142v-80.399zm20.559 80.399v-80.399h54.097v8.0399h-45.483v24.12h39.97v8.0399h-39.97v32.16h45.483v8.0399zm123.81-72.359h-25.728v72.359h-8.6142v-72.359h-25.728v-8.0399h60.07zm7.6954-8.0399h9.9925l22.971 37.213 23.201-37.213h9.9925l-28.944 46.402 0.11486 33.997h-8.6142l-0.11486-33.997z"/></g></g></svg>\n';

// src/components/styles/hairline.scss
var hairline_default = ".gs-plate {\n  --hairline-plate: var(--gs-steel);\n  --hairline-hi: var(--gs-carrot-ink);\n  --hairline-edge: var(--gs-graphite);\n  --hairline-mid: var(--gs-guide);\n  --hairline-lo: var(--gs-rule);\n  position: relative;\n  width: 100%;\n  margin: 0;\n  background: var(--gs-steel);\n}\n\n.gs-plate-stage {\n  aspect-ratio: 5/4;\n}\n\n.gs-plate-tag {\n  position: absolute;\n  z-index: 1;\n  font-family: var(--gs-mono);\n  font-size: 10.5px;\n  line-height: 1;\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  color: var(--gs-graphite);\n  pointer-events: none;\n}\n\n.gs-plate-tl,\n.gs-plate-tr {\n  top: clamp(14px, 3.4%, 20px);\n}\n\n.gs-plate > .gs-plate-tl {\n  color: var(--gs-signal-text);\n}\n\n.gs-plate-bl,\n.gs-plate-br {\n  bottom: clamp(14px, 3.4%, 20px);\n}\n\n.gs-plate-tl,\n.gs-plate-bl {\n  left: clamp(14px, 3%, 20px);\n}\n\n.gs-plate-tr,\n.gs-plate-br {\n  right: clamp(14px, 3%, 20px);\n}\n\n.gs-plate-br {\n  color: var(--gs-ink);\n  text-transform: none;\n  letter-spacing: 0.08em;\n}\n\n@media (max-width: 479px) {\n  .gs-plate-tag {\n    font-size: 9px;\n    letter-spacing: 0.1em;\n  }\n}";

// src/components/scripts/hairline-mount.inline.ts
var hairline_mount_inline_default = 'var d=new Map;function s(){for(let e of document.querySelectorAll("[data-gs-hairline]")){let n=d.get(e.dataset.gsHairline??""),t=e.querySelector("[data-gs-hairline-stage]"),r=e.querySelector("[data-gs-hairline-read]");if(!n||!t||e.dataset.gsHairlineMounted)continue;e.dataset.gsHairlineMounted="",HL.inject(document),t.setAttribute("data-hairline",n.name),t.setAttribute("role","img"),t.setAttribute("aria-label",n.means);let l=HL.mk("svg",{viewBox:"0 0 400 320","aria-hidden":"true"},t),i=r?.textContent??"",a="rest",u={get textContent(){return a},set textContent(o){a=o==null?"":String(o),r&&(r.textContent=a==="rest"?i:a)}},g=n.mount({stage:t,svg:l,read:u},n.range[1]);window.addCleanup?.(()=>{g.destroy(),t.removeAttribute("data-hairline"),r&&(r.textContent=i),delete e.dataset.gsHairlineMounted})}}typeof document<"u"&&(window.gsHairline=e=>{d.set(e.name,e)},document.addEventListener("nav",s),window.addCleanup?.(()=>document.removeEventListener("nav",s)));\n';

// raw-text:/home/jerlendds/Projects/graphsociety.org/graphcraft/src/components/hairline/kernel.js
var kernel_default = '/* hairline kernel sha256:8e2abcbdf63c7755195ee942c39e9c8ea6a539d1147e986dd1c153559121f075 */\n/*\n * HL: everything a figure may call. Read this index; the code under it is the\n * package\'s src/core, unchanged, and a figure should not need to read it.\n *\n * Every figure is drawn in a 400 \xD7 320 viewBox. World space is x/y on the\n * ground and z up. Plates are filled with the ground colour and painted back\n * to front, so a nearer one covers a farther one: append in that order. At\n * the default camera, Cam(45, 0.5, S), +x runs down to the right and +y down\n * to the left, so the corner with the largest x and y is nearest the viewer:\n * append by ascending x + y, from the far corner (smallest x and y) to it.\n *\n * Camera\n *   Cam(azDeg, k, S)                       a camera: azimuth in degrees, k = sin(elevation) (0.5 is the 2:1 view), S = scale\n *   fit(C, points, cx, cy)                 centres the box of [x, y, z] points on (cx, cy); call it once, before proj\n *                                          it only centres, it never scales: choose S by trying values, with the most extreme pose in points.\n *                                          The six figures use S 1.42 to 2.12; the boxes they fit come out 230 to 310 wide and 180 to 245 tall\n *   proj(C)                                returns P(x, y, z), which gives [sx, sy]\n *   unproj(C, sx, sy, z)                   the world [x, y] under a screen point, on the plane at height z\n *   facing(C)                              returns front(sample): whether a ring sample faces the camera\n * Rounded solids\n *   rrect(u0, v0, u1, v1, r, n)            a rounded rectangle, as a ring of samples {u, v, nu, nv}\n *   circ(R, n)                             a circle, as a ring\n *   rings(x0, y0, x1, y1, r, b)            [ring, inner]: a rounded footprint and its crease ring, inset by b\n *                                          r, the corner radius, is cut to half the shorter side. b, the crease\'s inset in world units\n *                                          (0.6 to 2.2 in the figures), must stay under half the shorter side or the crease turns inside out\n *   prism(P, front, ring, inner, z0, z1)   {sil, crease}: a solid standing from z0 to z1, as two path strings\n *   ringAt(P, ring, z)                     the ring\'s points, projected at height z\n *   run(ring, keep)                        the one cyclic run of samples that pass keep\n *   hull(points)                           the convex hull of screen points\n *   extremes(P, ring)                      [left, right, nearest] samples: where dashed drops fall from\n *   fillet(points, radii, n)               rounds every vertex of a closed polygon; returns the new points\n *                                          radii is an array, one radius per vertex, each cut to half its shorter edge; a single number gives NaN.\n *                                          n is the steps round each corner, default 4: each vertex becomes n + 1 points\n *   ghost(P, front, ring, z0, depth)       a reflection\'s path {d, y0, y1}; reflect() draws it for you\n * Paths and numbers\n *   poly(points)                           a closed path string\n *   open(points)                           an open polyline string\n *   seg(a, b)                              one segment between two screen points [sx, sy], as its own subpath; project world points with P first\n *   clamp(v, a, b)\n *   lerp(a, b, t)\n *   rad(deg)\n *   r2(n)                                  two decimals\n * The continuous clock: one spring per moving number\n *   spring(x, opts)                        at rest on x; write .t to retarget; opts {k, c, m, eps}, default k 100, c 18, m 1\n *   stepS(sp, dt)                          advances by dt seconds; returns whether it is still moving\n * The discrete clock: a 700ms tween on (.32, .72, 0, 1)\n *   tween(v, dur)                          at rest on v; dur defaults to 700 (ms)\n *   tset(tw, to, now, delay)               retargets from where it is, after delay ms: the stagger\n *                                          the same target again does nothing, so calling it on every pointer move is safe\n *   tval(tw, now)                          its value at now\n *   tdone(tw, now)                         whether it has landed\n *   bezier(x1, y1, x2, y2)                 a CSS cubic-bezier, as a function of progress\n *   EASE_LIFT                              the lift curve itself\n *   reducedMotion()                        true when the reader asked for less motion; springs and tweens already land at once\n *   setReducedMotion(on)                   the loop\'s business, not a figure\'s\n * Drawing\n *   mk(tag, attrs, parent)                 one svg element: the only way a figure makes a node\n *   solid(parent)                          {g, sil, cr}: a group holding a silhouette path and a crease path\n *   put(solid, paths)                      writes prism()\'s {sil, crease} into solid()\'s {sil, cr}: sil into sil, crease into cr\n *   flatDot(parent, C, r, cls)             a dot lying on the ground plane; cls is "dot", "dot m" or "dot off"\n *   place(el, point)                       moves a dot or a circle to [sx, sy]\n *   reflect(svg, parent, P, front, ring, z0, depth)   a fading mirror under a solid\n *   fade(svg, y0, y1, a0)                  a vertical fade, as a mask; returns the value for a mask attribute\n * Life\n *   register(stage, tick)                  joins the one frame loop; tick(dt in seconds, now in ms) returns true to ask for another frame; gives {wake, unregister}\n *   pointer(stage, handlers)               {move(point), down(point), leave()}, points in viewBox units; returns its disposer\n *   disposer()                             {add, on, dispose}: collects tear-down, so destroy is bag.dispose\n * The bench\'s business, not a figure\'s\n *   css(lightDark)\n *   inject(root)\n *\n * Classes, on path, polygon, ellipse and line. They are the whole palette; a\n * figure sets no colour, width or fill of its own.\n *     (none)   filled with the ground colour, medium stroke\n *     sil      the silhouette\'s stroke        hi    the bright stroke: the only highlight\n *     lo       the dim stroke                 nf    no fill        fo   fill only, no stroke\n *     dash     a dashed guide\n *     dot      a bright dot                   dot m   a medium dot     dot off   a dim dot\n */\nvar HL = (() => {\n  var __defProp = Object.defineProperty;\n  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;\n  var __getOwnPropNames = Object.getOwnPropertyNames;\n  var __hasOwnProp = Object.prototype.hasOwnProperty;\n  var __export = (target, all) => {\n    for (var name in all)\n      __defProp(target, name, { get: all[name], enumerable: true });\n  };\n  var __copyProps = (to, from, except, desc) => {\n    if (from && typeof from === "object" || typeof from === "function") {\n      for (let key of __getOwnPropNames(from))\n        if (!__hasOwnProp.call(to, key) && key !== except)\n          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });\n    }\n    return to;\n  };\n  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);\n\n  // packages/hairline/src/core/kernel.ts\n  var kernel_exports = {};\n  __export(kernel_exports, {\n    Cam: () => Cam,\n    EASE_LIFT: () => EASE_LIFT,\n    bezier: () => bezier,\n    circ: () => circ,\n    clamp: () => clamp,\n    css: () => css,\n    disposer: () => disposer,\n    extremes: () => extremes,\n    facing: () => facing,\n    fade: () => fade,\n    fillet: () => fillet,\n    fit: () => fit,\n    flatDot: () => flatDot,\n    ghost: () => ghost,\n    hull: () => hull,\n    inject: () => inject,\n    lerp: () => lerp,\n    mk: () => mk,\n    open: () => open,\n    place: () => place,\n    pointer: () => pointer,\n    poly: () => poly,\n    prism: () => prism,\n    proj: () => proj,\n    put: () => put,\n    r2: () => r2,\n    rad: () => rad,\n    reducedMotion: () => reducedMotion,\n    reflect: () => reflect,\n    register: () => register,\n    ringAt: () => ringAt,\n    rings: () => rings,\n    rrect: () => rrect,\n    run: () => run,\n    seg: () => seg,\n    setReducedMotion: () => setReducedMotion,\n    solid: () => solid,\n    spring: () => spring,\n    stepS: () => stepS,\n    tdone: () => tdone,\n    tset: () => tset,\n    tval: () => tval,\n    tween: () => tween,\n    unproj: () => unproj\n  });\n\n  // packages/hairline/src/core/iso.ts\n  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));\n  var lerp = (a, b, t) => a + (b - a) * t;\n  var rad = (d) => d * Math.PI / 180;\n  var r2 = (n) => Math.round(n * 100) / 100;\n  var poly = (pts) => "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L") + "Z";\n  var seg = (a, b) => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;\n  var open = (pts) => pts.length < 2 ? "" : "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L");\n  var Cam = (azDeg, k, S) => ({ az: rad(azDeg), k, S, ox: 0, oy: 0 });\n  function proj(C) {\n    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);\n    return (x, y, z) => {\n      const X = x * c - y * s, Y = x * s + y * c;\n      return [C.ox + C.S * X, C.oy + C.S * (Y * C.k - z * zf)];\n    };\n  }\n  function unproj(C, sx, sy, z) {\n    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);\n    const X = (sx - C.ox) / C.S, Y = ((sy - C.oy) / C.S + z * zf) / C.k;\n    return [X * c + Y * s, -X * s + Y * c];\n  }\n  function fit(C, pts, cx, cy) {\n    C.ox = 0;\n    C.oy = 0;\n    const P = proj(C);\n    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;\n    for (const p of pts) {\n      const q = P(p[0], p[1], p[2]);\n      a = Math.min(a, q[0]);\n      b = Math.max(b, q[0]);\n      c = Math.min(c, q[1]);\n      d = Math.max(d, q[1]);\n    }\n    C.ox = cx - (a + b) / 2;\n    C.oy = cy - (c + d) / 2;\n  }\n  function rrect(u0, v0, u1, v1, r, n = 4) {\n    r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));\n    const out = [];\n    for (const [cu, cv, a0] of [[u1 - r, v1 - r, 0], [u0 + r, v1 - r, 90], [u0 + r, v0 + r, 180], [u1 - r, v0 + r, 270]])\n      for (let k = 0; k <= n; k++) {\n        const a = rad(a0 + 90 * k / n), ca = Math.cos(a), sa = Math.sin(a);\n        out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });\n      }\n    return out;\n  }\n  function circ(R, n = 96) {\n    const out = [];\n    for (let k = 0; k < n; k++) {\n      const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);\n      out.push({ u: R * ca, v: R * sa, nu: ca, nv: sa });\n    }\n    return out;\n  }\n  function hull(input) {\n    const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n    const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);\n    const lo = [], up = [];\n    for (const p of pts) {\n      while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();\n      lo.push(p);\n    }\n    for (let i = pts.length - 1; i >= 0; i--) {\n      const p = pts[i];\n      while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();\n      up.push(p);\n    }\n    lo.pop();\n    up.pop();\n    return lo.concat(up);\n  }\n  var ringAt = (P, ring, z) => ring.map((q) => P(q.u, q.v, z));\n  var facing = (C) => {\n    const s = Math.sin(C.az), c = Math.cos(C.az);\n    return (q) => q.nu * s + q.nv * c >= -1e-6;\n  };\n  function run(ring, keep) {\n    const n = ring.length;\n    let s = -1;\n    for (let i = 0; i < n; i++) if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) {\n      s = i;\n      break;\n    }\n    if (s < 0) return keep(ring[0]) ? ring.slice() : [];\n    const out = [];\n    for (let k = 0; k < n && keep(ring[(s + k) % n]); k++) out.push(ring[(s + k) % n]);\n    return out;\n  }\n  function prism(P, front, ring, inner, z0, z1) {\n    return {\n      sil: poly(hull(ringAt(P, ring, z1).concat(ringAt(P, ring, z0)))),\n      crease: inner ? open(ringAt(P, run(inner, front), z1)) : ""\n    };\n  }\n  var rings = (x0, y0, x1, y1, r, b) => [\n    rrect(x0, y0, x1, y1, r),\n    rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.3, r - b))\n  ];\n  function extremes(P, ring) {\n    const pr = ring.map((q) => P(q.u, q.v, 0));\n    let a = 0, b = 0, c = 0;\n    pr.forEach((p, k) => {\n      if (p[0] < pr[a][0]) a = k;\n      if (p[0] > pr[b][0]) b = k;\n      if (p[1] > pr[c][1]) c = k;\n    });\n    return [ring[a], ring[b], ring[c]];\n  }\n  function fillet(pts, rs, n = 4) {\n    const m = pts.length, out = [];\n    for (let i = 0; i < m; i++) {\n      const a = pts[(i + m - 1) % m], p = pts[i], b = pts[(i + 1) % m];\n      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);\n      const t = Math.min(rs[i], la / 2, lb / 2);\n      const p1 = [p[0] + (a[0] - p[0]) / la * t, p[1] + (a[1] - p[1]) / la * t];\n      const p2 = [p[0] + (b[0] - p[0]) / lb * t, p[1] + (b[1] - p[1]) / lb * t];\n      for (let k = 0; k <= n; k++) {\n        const s = k / n, w = 1 - s;\n        out.push([w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0], w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1]]);\n      }\n    }\n    return out;\n  }\n  function ghost(P, front, ring, z0, depth) {\n    const f = run(ring, front), lowP = ringAt(P, f, z0 - depth);\n    return {\n      d: open(lowP) + [f[0], f[f.length - 1]].map((q) => seg(P(q.u, q.v, z0), P(q.u, q.v, z0 - depth))).join(""),\n      y0: Math.min(...ringAt(P, f, z0).map((p) => p[1])),\n      y1: Math.max(...lowP.map((p) => p[1])) + 2\n    };\n  }\n\n  // packages/hairline/src/core/motion.ts\n  var reduced = false;\n  var setReducedMotion = (on) => {\n    reduced = on;\n  };\n  var reducedMotion = () => reduced;\n  function spring(x, o = {}) {\n    return { x, v: 0, t: x, k: o.k ?? 100, c: o.c ?? 18, m: o.m ?? 1, eps: o.eps ?? 0.01 };\n  }\n  function stepS(sp, dt) {\n    if (reduced) {\n      sp.x = sp.t;\n      sp.v = 0;\n      return false;\n    }\n    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;\n    for (let i = 0; i < n; i++) {\n      const a = (-sp.k * (sp.x - sp.t) - sp.c * sp.v) / sp.m;\n      sp.v += a * h;\n      sp.x += sp.v * h;\n    }\n    if (Math.abs(sp.x - sp.t) < sp.eps && Math.abs(sp.v) < sp.eps * 10) {\n      sp.x = sp.t;\n      sp.v = 0;\n      return false;\n    }\n    return true;\n  }\n  function bezier(x1, y1, x2, y2) {\n    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;\n    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;\n    const X = (u) => ((ax * u + bx) * u + cx) * u;\n    const Y = (u) => ((ay * u + by) * u + cy) * u;\n    const dX = (u) => (3 * ax * u + 2 * bx) * u + cx;\n    return (t) => {\n      if (t <= 0) return 0;\n      if (t >= 1) return 1;\n      let u = t;\n      for (let i = 0; i < 8; i++) {\n        const e = X(u) - t;\n        if (Math.abs(e) < 1e-5) break;\n        const d = dX(u);\n        if (Math.abs(d) < 1e-6) break;\n        u -= e / d;\n      }\n      if (!(u >= 0 && u <= 1) || Math.abs(X(u) - t) > 1e-4) {\n        let lo = 0, hi = 1;\n        u = t;\n        for (let i = 0; i < 24; i++) {\n          if (X(u) < t) lo = u;\n          else hi = u;\n          u = (lo + hi) / 2;\n        }\n      }\n      return Y(u);\n    };\n  }\n  var EASE_LIFT = bezier(0.32, 0.72, 0, 1);\n  var tween = (v, dur = 700) => ({ from: v, to: v, t0: -1e9, dur });\n  var tval = (tw, now) => {\n    const p = clamp((now - tw.t0) / tw.dur, 0, 1);\n    return tw.from + (tw.to - tw.from) * (reduced ? 1 : EASE_LIFT(p));\n  };\n  var tset = (tw, to, now, delay) => {\n    if (tw.to === to) return;\n    tw.from = tval(tw, now);\n    tw.to = to;\n    tw.t0 = now + delay;\n  };\n  var tdone = (tw, now) => reduced || now >= tw.t0 + tw.dur;\n\n  // packages/hairline/src/core/stage.ts\n  var NS = "http://www.w3.org/2000/svg";\n  function mk(tag, attrs, parent) {\n    const e = document.createElementNS(NS, tag);\n    if (attrs) for (const k in attrs) e.setAttribute(k, String(attrs[k]));\n    if (parent) parent.appendChild(e);\n    return e;\n  }\n  function solid(parent) {\n    const g = mk("g", {}, parent);\n    return { g, sil: mk("path", { class: "sil" }, g), cr: mk("path", { class: "nf lo" }, g) };\n  }\n  var put = (el, s) => {\n    el.sil.setAttribute("d", s.sil);\n    el.cr.setAttribute("d", s.crease);\n  };\n  var flatDot = (parent, C, r, cls) => mk("ellipse", { rx: r2(r * C.S), ry: r2(r * C.S * C.k), class: cls }, parent);\n  var place = (el, q) => {\n    el.setAttribute("cx", String(r2(q[0])));\n    el.setAttribute("cy", String(r2(q[1])));\n  };\n  var fid = 0;\n  function fade(svg, y0, y1, a0 = 0.7) {\n    const id = "hl-fd" + ++fid, defs = mk("defs", {}, svg);\n    const lg = mk("linearGradient", { id: id + "g", gradientUnits: "userSpaceOnUse", x1: 0, y1: r2(y0), x2: 0, y2: r2(y1) }, defs);\n    mk("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": a0 }, lg);\n    mk("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 }, lg);\n    const m = mk("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 400, height: 320 }, defs);\n    mk("rect", { x: 0, y: 0, width: 400, height: 320, fill: `url(#${id}g)` }, m);\n    return `url(#${id})`;\n  }\n  function reflect(svg, parent, P, front, ring, z0, depth) {\n    const r = ghost(P, front, ring, z0, depth);\n    const gh = mk("g", { class: "ghost", mask: fade(svg, r.y0, r.y1) }, parent);\n    mk("path", { d: r.d }, gh);\n  }\n  var boards = [];\n  var byStage = /* @__PURE__ */ new Map();\n  var raf = 0;\n  var last = 0;\n  var io = null;\n  var rm = null;\n  function frame(now) {\n    const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));\n    last = now;\n    let any = false;\n    for (const b of boards.slice()) if (b.vis && b.awake) {\n      b.awake = !!b.tick(dt, now);\n      any = any || b.awake;\n    }\n    raf = any ? requestAnimationFrame(frame) : 0;\n  }\n  function wake(b) {\n    b.awake = true;\n    if (!raf) {\n      last = performance.now();\n      raf = requestAnimationFrame(frame);\n    }\n  }\n  var onMotion = () => {\n    setReducedMotion(!!rm?.matches);\n    boards.forEach(wake);\n  };\n  function start() {\n    if (io) return;\n    io = new IntersectionObserver((es) => {\n      for (const e of es) {\n        const b = byStage.get(e.target);\n        if (!b) continue;\n        b.vis = e.isIntersecting;\n        if (b.vis) wake(b);\n      }\n    }, { rootMargin: "80px" });\n    rm = matchMedia("(prefers-reduced-motion: reduce)");\n    setReducedMotion(rm.matches);\n    rm.addEventListener("change", onMotion);\n  }\n  function stop() {\n    if (raf) cancelAnimationFrame(raf);\n    raf = 0;\n    io?.disconnect();\n    io = null;\n    rm?.removeEventListener("change", onMotion);\n    rm = null;\n  }\n  function register(stage, tick) {\n    start();\n    const b = { stage, tick, vis: false, awake: true };\n    boards.push(b);\n    byStage.set(stage, b);\n    io.observe(stage);\n    tick(0, performance.now());\n    let gone = false;\n    return {\n      wake: () => {\n        if (!gone) wake(b);\n      },\n      unregister: () => {\n        if (gone) return;\n        gone = true;\n        boards = boards.filter((x) => x !== b);\n        if (byStage.get(stage) === b) {\n          byStage.delete(stage);\n          io?.unobserve(stage);\n        }\n        if (!boards.length) stop();\n      }\n    };\n  }\n  function pointer(stage, on) {\n    let tm = 0;\n    const pt = (e) => {\n      const r = stage.getBoundingClientRect();\n      return [(e.clientX - r.left) / r.width * 400, (e.clientY - r.top) / r.height * 320];\n    };\n    const move = (e) => {\n      clearTimeout(tm);\n      on.move(pt(e), e);\n    };\n    const down = (e) => {\n      clearTimeout(tm);\n      if (e.pointerType !== "mouse") stage.releasePointerCapture?.(e.pointerId);\n      if (on.down) on.down(pt(e), e);\n      else on.move(pt(e), e);\n    };\n    const leave = (e) => {\n      clearTimeout(tm);\n      tm = window.setTimeout(() => on.leave(e), e.pointerType === "mouse" ? 0 : 1400);\n    };\n    stage.addEventListener("pointermove", move);\n    stage.addEventListener("pointerdown", down);\n    stage.addEventListener("pointerleave", leave);\n    return () => {\n      clearTimeout(tm);\n      stage.removeEventListener("pointermove", move);\n      stage.removeEventListener("pointerdown", down);\n      stage.removeEventListener("pointerleave", leave);\n    };\n  }\n  function disposer() {\n    let fns = [];\n    return {\n      add: (fn) => {\n        fns.push(fn);\n      },\n      on: (target, type, fn, opts) => {\n        const h = fn;\n        target.addEventListener(type, h, opts);\n        fns.push(() => target.removeEventListener(type, h, opts));\n      },\n      dispose: () => {\n        const run2 = fns;\n        fns = [];\n        for (let i = run2.length - 1; i >= 0; i--) run2[i]();\n      }\n    };\n  }\n\n  // packages/hairline/src/core/styles.ts\n  var LIGHT = { plate: "#ffffff", hi: "#232327", edge: "#a4a4ac", mid: "#c3c3c9", lo: "#e0e0e4" };\n  var DARK = { plate: "#08090a", hi: "#d0d6e0", edge: "#5b5d64", mid: "#3e3e44", lo: "#29292d" };\n  var KEYS = ["plate", "hi", "edge", "mid", "lo"];\n  var vars = (p) => KEYS.map((k) => `--hl-${k}:var(--hairline-${k},${p[k]});`).join("");\n  var EASE = "cubic-bezier(0.5,0,0.1,1)";\n  var SVG = ":where([data-hairline]>svg)";\n  function css(lightDark) {\n    const both = Object.fromEntries(KEYS.map((k) => [k, `light-dark(${LIGHT[k]},${DARK[k]})`]));\n    return [\n      // the box, and the palette: light unless something below says otherwise\n      `:where([data-hairline]){display:block;position:relative;aspect-ratio:5/4;touch-action:pan-y;user-select:none;-webkit-user-select:none;--hl-sw:var(--hairline-stroke,0.9);${vars(LIGHT)}}`,\n      // the page\'s color-scheme\n      lightDark ? `:where([data-hairline]){${vars(both)}}` : "",\n      // an ancestor that says dark\n      `:where(.dark,[data-theme="dark"]) :where([data-hairline]){${vars(DARK)}}`,\n      // the figure\'s own theme option\n      `:where([data-hairline][data-hairline-theme="light"]){${vars(LIGHT)}}`,\n      `:where([data-hairline][data-hairline-theme="dark"]){${vars(DARK)}}`,\n      `:where([data-hairline]:focus-visible){outline:1.5px solid var(--hl-hi);outline-offset:2px}`,\n      `${SVG}{position:absolute;inset:0;width:100%;height:100%;display:block}`,\n      // Riffle\'s live region: read, not seen\n      `:where([data-hairline]>[data-hairline-live]){position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`,\n      // the drawing: plates are filled with the plate colour and painted back to front\n      `${SVG} :where(path,polygon,ellipse,line){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${EASE}}`,\n      `${SVG} :where(.nf){fill:none}`,\n      `${SVG} :where(.fo){stroke:none}`,\n      `${SVG} :where(.sil){stroke:var(--hl-edge)}`,\n      `${SVG} :where(.hi){stroke:var(--hl-hi)}`,\n      `${SVG} :where(.lo){stroke:var(--hl-lo)}`,\n      `${SVG} :where(.dash){stroke-dasharray:1 3}`,\n      `${SVG} :where(.dot){stroke:none;fill:var(--hl-hi);transition:fill 260ms ${EASE}}`,\n      `${SVG} :where(.dot.m){fill:var(--hl-edge)}`,\n      `${SVG} :where(.dot.off){fill:var(--hl-lo)}`,\n      `${SVG} :where(.ghost path){fill:none;stroke:var(--hl-mid)}`\n    ].join("");\n  }\n  var done = /* @__PURE__ */ new WeakSet();\n  function inject(root) {\n    if (done.has(root)) return;\n    done.add(root);\n    const doc = root.nodeType === 9 ? root : root.ownerDocument;\n    const win = doc.defaultView;\n    const text = css(!!win?.CSS?.supports?.("color", "light-dark(#000,#fff)"));\n    if (win && "adoptedStyleSheets" in root) {\n      try {\n        const sheet = new win.CSSStyleSheet();\n        sheet.replaceSync(text);\n        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];\n        return;\n      } catch {\n      }\n    }\n    const style = doc.createElement("style");\n    style.setAttribute("data-hairline-style", "");\n    style.textContent = text;\n    (root.nodeType === 9 ? doc.head ?? doc.documentElement : root).appendChild(style);\n  }\n  return __toCommonJS(kernel_exports);\n})();\n/* /hairline kernel */\n';

// raw-text:/home/jerlendds/Projects/graphsociety.org/graphcraft/src/components/hairline/gel.js
var gel_default = '/**\n * Gel: a glass tank of polymer gel with silver nanoparticles suspended through\n * its depth, five electrode pads on its floor. The pointer picks a pad; from\n * it a network grows particle to particle in curved filaments, hop by hop,\n * each particle lighting as a filament reaches it. The first route to touch\n * another pad conducts: it, and the two pads it joins, take the bright edge.\n * At rest, a network has already grown from one pad. The slider is the\n * reach, in hops.\n *\n * The tank is glass, so it is drawn last and unfilled: its outline, rim and\n * gel level lie over what is inside without hiding it.\n */\nconst {\n  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rings, ringAt, rrect,\n  tdone, tset, tval, tween, disposer, mk, place, pointer, put, register, solid,\n} = HL;\n\nconst W = 100, H = 58, R = 12, PB = 6, NP = 64, STEP = 60, PADS = [[16, 16], [84, 18], [50, 50], [18, 84], [82, 82]];\nconst REST_PAD = 3;\n\nfunction rng(seed) {\n  return () => {\n    seed = (seed + 0x6d2b79f5) | 0;\n    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);\n    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;\n    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;\n  };\n}\n\n/** Pads, then particles, each a world point; edges join each particle to its three nearest, and each pad to the nearest low ones. */\nfunction graph() {\n  const rand = rng(11), nodes = PADS.map(([x, y]) => ({ w: [x, y, 2], pad: true }));\n  while (nodes.length < PADS.length + NP) {\n    const w = [9 + rand() * (W - 18), 9 + rand() * (W - 18), 7 + rand() * (H - 18)];\n    if (nodes.some((n) => !n.pad && Math.hypot(n.w[0] - w[0], n.w[1] - w[1], n.w[2] - w[2]) < 8)) continue;\n    nodes.push({ w, pad: false, big: rand() < 0.2 });\n  }\n  const d = (a, b) => Math.hypot(nodes[a].w[0] - nodes[b].w[0], nodes[a].w[1] - nodes[b].w[1], nodes[a].w[2] - nodes[b].w[2]);\n  const adj = nodes.map(() => new Set()), parts = nodes.map((_, i) => i).filter((i) => !nodes[i].pad);\n  nodes.forEach((n, i) => {\n    const near = parts.filter((j) => j !== i).sort((a, b) => d(i, a) - d(i, b)).slice(0, n.pad ? 2 : 3);\n    for (const j of near) { adj[i].add(j); adj[j].add(i); }\n  });\n  return { nodes, adj, d };\n}\n\n/** The network grown from pad s within `hops`: each node sends up to two filaments to its nearest unreached neighbours. */\nfunction grow({ nodes, adj, d }, s, hops) {\n  const parent = new Map([[s, -1]]), depth = new Map([[s, 0]]), q = [s];\n  let target = -1;\n  while (q.length) {\n    const u = q.shift();\n    if ((nodes[u].pad && u !== s) || depth.get(u) >= hops) continue;\n    const next = [...adj[u]].filter((v) => !parent.has(v)).sort((a, b) => d(u, a) - d(u, b)).slice(0, 2);\n    for (const v of next) {\n      parent.set(v, u); depth.set(v, depth.get(u) + 1); q.push(v);\n      if (nodes[v].pad && target < 0) target = v;\n    }\n  }\n  const path = new Set();\n  for (let v = target; v >= 0; v = parent.get(v)) path.add(v);\n  return { s, parent, depth, target, path };\n}\n\nfunction mount({ stage, svg, read }, value) {\n  const bag = disposer();\n  let hops = Math.round(value), over = -1;\n  const C = Cam(45, 0.5, 1.72);\n  fit(C, [[-PB, -PB, -PB], [W + PB, W + PB, -PB], [W + PB, -PB, -PB], [-PB, W + PB, -PB], [0, 0, H]], 200, 166);\n  const P = proj(C), front = facing(C), G = graph(), g = mk("g", {}, svg);\n  const S = (n) => P(n.w[0], n.w[1], n.w[2]);\n\n  // the plinth, and the pads on the tank\'s floor\n  const [br, bi] = rings(-PB, -PB, W + PB, W + PB, R + 4, 2.2);\n  put(solid(g), prism(P, front, br, bi, -PB, 0));\n  const pads = PADS.map(([x, y]) => {\n    const [r, ri] = rings(x - 6, y - 6, x + 6, y + 6, 2.4, 1), el = solid(g);\n    put(el, prism(P, front, r, ri, 0, 2));\n    return el;\n  });\n\n  // every filament the gel could grow, as a curve from one node to the other; drawn only as far as it has grown\n  const edges = [], key = (a, b) => (a < b ? a + "-" + b : b + "-" + a), byKey = new Map();\n  const eg = mk("g", {}, g);\n  G.adj.forEach((set, a) => set.forEach((b) => {\n    if (byKey.has(key(a, b))) return;\n    const e = { a, b, from: a, to: b, el: mk("path", { class: "nf" }, eg), tw: tween(0), drawn: NaN, bend: (a * 7 + b * 13) % 2 ? 0.24 : -0.24 };\n    byKey.set(key(a, b), e); edges.push(e);\n  }));\n  const dots = G.nodes.map((n) => (n.pad ? null : mk("circle", { r: n.big ? 1.5 : 1, class: "dot off" }, g)));\n  G.nodes.forEach((n, i) => dots[i] && place(dots[i], S(n)));\n  const cls = G.nodes.map(() => "dot off");\n\n  // the glass, last and unfilled: outline, gel level and rim\n  const tank = rrect(0, 0, W, W, R, 8);\n  mk("path", { d: poly(hull(ringAt(P, tank, 0).concat(ringAt(P, tank, H)))), class: "nf sil" }, g);\n  mk("path", { d: poly(ringAt(P, rrect(1.5, 1.5, W - 1.5, W - 1.5, R - 1.5, 8), H - 6)), class: "nf lo" }, g);\n  mk("path", { d: poly(ringAt(P, tank, H)), class: "nf" }, g);\n\n  function curve(e, f) {\n    const A = S(G.nodes[e.from]), B = S(G.nodes[e.to]), dx = B[0] - A[0], dy = B[1] - A[1];\n    const c = [(A[0] + B[0]) / 2 - dy * e.bend, (A[1] + B[1]) / 2 + dx * e.bend], pts = [];\n    for (let k = 0; k <= 10; k++) {\n      const t = (k / 10) * f, u = 1 - t;\n      pts.push([u * u * A[0] + 2 * u * t * c[0] + t * t * B[0], u * u * A[1] + 2 * u * t * c[1] + t * t * B[1]]);\n    }\n    return open(pts);\n  }\n\n  let net = grow(G, REST_PAD, hops);\n  const B = register(stage, (_dt, now) => {\n    let moving = false;\n    for (const e of edges) {\n      const f = clamp(tval(e.tw, now), 0, 1);\n      if (f !== e.drawn) { e.drawn = f; e.el.setAttribute("d", f > 0.001 ? curve(e, f) : ""); }\n      if (!tdone(e.tw, now)) moving = true;\n    }\n    // a node lights once the filament into it has arrived\n    G.nodes.forEach((n, i) => {\n      const p = net.parent.get(i), e = p >= 0 && p !== undefined ? byKey.get(key(p, i)) : null;\n      const reached = p === -1 || (e && e.drawn > 0.98);\n      if (n.pad) { pads[i].sil.classList.toggle("hi", i === net.s || (!!reached && net.path.has(i))); return; }\n      const c = reached ? (net.path.has(i) ? "dot" : "dot m") : "dot off";\n      if (c !== cls[i]) { cls[i] = c; dots[i].setAttribute("class", c); }\n    });\n    return moving;\n  });\n  bag.add(B.unregister);\n\n  /** Grows the network from pad s, staggered outwards by hop; filaments outside it withdraw. */\n  function choose(s, force) {\n    if (s === over && !force) return;\n    over = s;\n    const src = s < 0 ? REST_PAD : s, now = performance.now();\n    net = grow(G, src, hops);\n    for (const e of edges) {\n      const pa = net.parent.get(e.b) === e.a ? e.a : net.parent.get(e.a) === e.b ? e.b : -1;\n      if (pa < 0) { tset(e.tw, 0, now, 0); e.el.setAttribute("class", "nf"); continue; }\n      if (e.drawn <= 0.001 || !(e.drawn >= 0)) { e.from = pa; e.to = pa === e.a ? e.b : e.a; }\n      tset(e.tw, 1, now, net.depth.get(pa) * STEP);\n      e.el.setAttribute("class", net.path.has(e.a) && net.path.has(e.b) ? "nf hi" : "nf");\n    }\n    read.textContent = s < 0 ? "rest" : net.target >= 0 ? `pad ${s + 1}\u2013${net.target + 1}` : `pad ${s + 1}`;\n    B.wake();\n  }\n\n  bag.add(pointer(stage, {\n    move: ([x, y]) => {\n      let best = -1, bd = 26;\n      PADS.forEach(([px, py], i) => { const q = P(px, py, 0), dd = Math.hypot(q[0] - x, q[1] - y); if (dd < bd) { bd = dd; best = i; } });\n      choose(best);\n    },\n    leave: () => choose(-1),\n  }));\n  bag.add(() => svg.replaceChildren());\n  choose(-1, true);\n\n  return {\n    set: (v) => { hops = Math.round(v); choose(over, true); },\n    destroy: bag.dispose,\n  };\n}\n\nhairline({\n  name: "gel",\n  means: "Silver nanoparticles suspended in a gel: from the pad under the pointer, a network of filaments grows until it reaches another pad.",\n  rules: [1, 2, 4, 6],\n  range: [3, 5, 8],\n  mount,\n});\n';

// raw-text:/home/jerlendds/Projects/graphsociety.org/graphcraft/src/components/hairline/readout.js
var readout_default = '/**\n * Readout: the output layer of a physical reservoir computer. A round dish of\n * polymer gel, dusted with silver nanoparticles, sits on a board; six wires\n * run from under it to six small readout channels. While the pointer is on the\n * figure, signals leave the gel at random, staggered times, course down the\n * wires and vanish into their channel, which takes the bright edge as it\n * reads. Off the figure, the pulses in flight land and the loop sleeps. The\n * slider is the mean gap between pulses, in ms.\n *\n * Pulses are born under the dish and die under a channel: both are opaque and\n * painted after the wires, so a pulse appears and vanishes by occlusion alone.\n */\nconst {\n  Cam, clamp, facing, fit, lerp, open, prism, proj, rings, rrect, seg,\n  tset, tval, tween, disposer, flatDot, mk, place, pointer, put, register, solid,\n} = HL;\n\nconst N = 6, GX = 30, GY = 40, GR = 30, GH = 8, BX = 120, BW = 11, BH = 8, PITCH = 15, Y0 = 5;\nconst WX0 = 36, WX1 = 72, WX2 = 102, WEND = BX + BW - 2, TRAIL = 12, PB = 5;\n\n/** A small seeded random, so the nanoparticles sit in the same places every time. */\nfunction rand(seed) {\n  let s = seed >>> 0;\n  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);\n}\n\n/** Wire i in world points: out of the gel, a smooth jog, then straight into channel i. */\nfunction wire(i) {\n  const ys = GY + (i - (N - 1) / 2) * 5.2, yb = Y0 + i * PITCH + BW / 2, pts = [];\n  for (let x = WX0; x <= WEND; x += 2) {\n    const t = clamp((x - WX1) / (WX2 - WX1), 0, 1), e = t * t * (3 - 2 * t);\n    pts.push([x, lerp(ys, yb, e)]);\n  }\n  const len = [0];\n  for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));\n  return { pts, len, L: len[len.length - 1] };\n}\n\n/** The world point at arc length s along a wire. */\nfunction at(w, s) {\n  s = clamp(s, 0, w.L);\n  let k = 1;\n  while (k < w.len.length - 1 && w.len[k] < s) k++;\n  const t = (s - w.len[k - 1]) / (w.len[k] - w.len[k - 1] || 1), a = w.pts[k - 1], b = w.pts[k];\n  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];\n}\n\nfunction mount({ stage, svg, read }, value) {\n  const bag = disposer();\n  let gap = value, over = false, next = 0, lit = 2;\n\n  const C = Cam(45, 0.5, 1.78);\n  fit(C, [[-4, -2, -PB], [140, 90, -PB], [140, -2, -PB], [-4, 90, -PB], [GX - GR, GY - GR, GH], [BX, Y0, BH]], 200, 166);\n  const P = proj(C), front = facing(C), g = mk("g", {}, svg);\n\n  // the board everything stands on\n  const [br, bi] = rings(-4, -2, 140, 90, 8, 2.2);\n  put(solid(g), prism(P, front, br, bi, -PB, 0));\n\n  // wires and their pulses lie on the board, painted before the dish and the channels that hide their ends\n  const wires = [], pulses = [];\n  for (let i = 0; i < N; i++) {\n    const w = wire(i);\n    wires.push(w);\n    mk("path", { d: open(w.pts.map((p) => P(p[0], p[1], 0))), class: "nf lo" }, g);\n  }\n  for (let i = 0; i < N; i++) {\n    const trail = mk("path", { class: "nf hi" }, g), dot = flatDot(g, C, 1.5, "dot");\n    pulses.push({ i, trail, dot, tw: tween(0), live: false, drawn: NaN });\n  }\n\n  // the dish of gel: a round wall, its lip as the crease, the meniscus a dim ring just inside\n  const dish = rrect(GX - GR, GY - GR, GX + GR, GY + GR, GR, 14), lip = rrect(GX - GR + 2.4, GY - GR + 2.4, GX + GR - 2.4, GY + GR - 2.4, GR - 2.4, 14);\n  put(solid(g), prism(P, front, dish, lip, 0, GH));\n  const men = rrect(GX - GR + 5, GY - GR + 5, GX + GR - 5, GY + GR - 5, GR - 5, 14);\n  mk("path", { d: open(men.map((q) => P(q.u, q.v, GH)).concat([P(men[0].u, men[0].v, GH)])), class: "nf lo" }, g);\n\n  // silver nanoparticles suspended in the gel: a scatter of dim grains, a few larger ones\n  const rnd = rand(7);\n  for (let k = 0; k < 90; k++) {\n    const x = GX + (rnd() * 2 - 1) * (GR - 7), y = GY + (rnd() * 2 - 1) * (GR - 7);\n    if (Math.hypot(x - GX, y - GY) > GR - 7) continue;\n    const big = rnd() < 0.12;\n    place(flatDot(g, C, big ? 0.8 : 0.45, big ? "dot m" : "dot off"), P(x, y, GH));\n  }\n\n  // the readout channels, far to near, each numbered by one dot in a 2 \xD7 3 grid on its lid\n  const boxes = [];\n  for (let i = 0; i < N; i++) {\n    const y0 = Y0 + i * PITCH, [r, ri] = rings(BX, y0, BX + BW, y0 + BW, 2.4, 0.9), el = solid(g);\n    put(el, prism(P, front, r, ri, 0, BH));\n    for (let k = 0; k < 6; k++) {\n      const cx = BX + BW / 2 + ((k % 2) - 0.5) * 3, cy = y0 + BW / 2 + (Math.floor(k / 2) - 1) * 2.8;\n      place(flatDot(el.g, C, 0.5, k === i ? "dot m" : "dot off"), P(cx, cy, BH));\n    }\n    boxes.push(el);\n  }\n  boxes[lit].sil.classList.add("hi");\n\n  /** Hands the bright edge to channel i. */\n  function light(i) {\n    if (i === lit) return;\n    boxes[lit].sil.classList.remove("hi");\n    boxes[i].sil.classList.add("hi");\n    lit = i;\n    read.textContent = "ch " + (i + 1);\n  }\n\n  function draw(p, f) {\n    if (f === p.drawn) return;\n    p.drawn = f;\n    const w = wires[p.i], s = f * (w.L + TRAIL), a = at(w, s - TRAIL), b = at(w, s), m = at(w, s - TRAIL / 2);\n    p.trail.setAttribute("d", seg(P(a[0], a[1], 0), P(m[0], m[1], 0)) + seg(P(m[0], m[1], 0), P(b[0], b[1], 0)));\n    place(p.dot, P(b[0], b[1], 0));\n  }\n\n  /** Sends a pulse down a quiet wire, chosen at random. */\n  function launch(now) {\n    const idle = pulses.filter((p) => !p.live);\n    if (!idle.length) return;\n    const p = idle[Math.floor(Math.random() * idle.length)];\n    p.live = true;\n    p.tw = tween(0);\n    tset(p.tw, 1, now, Math.random() * gap * 0.5);\n  }\n\n  const B = register(stage, (_dt, now) => {\n    if (over && now >= next) { launch(now); next = now + gap * (0.5 + Math.random()); }\n    let busy = false;\n    for (const p of pulses) {\n      const f = p.live ? tval(p.tw, now) : 0;\n      draw(p, f);\n      if (!p.live) continue;\n      if (f >= 1) { p.live = false; light(p.i); draw(p, 0); }\n      else busy = true;\n    }\n    return over || busy;\n  });\n  bag.add(B.unregister);\n\n  bag.add(pointer(stage, {\n    move: () => {\n      if (over) return;\n      over = true; next = performance.now();\n      read.textContent = "ch " + (lit + 1);\n      B.wake();\n    },\n    leave: () => { over = false; read.textContent = "rest"; B.wake(); },\n  }));\n  bag.add(() => svg.replaceChildren());\n  read.textContent = "rest";\n\n  return {\n    set: (v) => { gap = v; },\n    destroy: bag.dispose,\n  };\n}\n\nhairline({\n  name: "readout",\n  means: "Silver nanoparticles in a gel: under the pointer, signals leave at random and vanish into six readout channels.",\n  rules: [4, 5, 6, 7],\n  range: [520, 300, 140],\n  mount,\n});\n';

// raw-text:/home/jerlendds/Projects/graphsociety.org/graphcraft/src/components/hairline/feed.js
var feed_default = `/**
 * Feed: six input lines converge on a reservoir board. They arrive as dashed
 * leads from beyond its far edge, gather into a connector, and fan out as
 * traces across an etched well to the first column of a 6 \xD7 6 electrode
 * array. A signal runs down one feed, vanishes under the connector, comes out
 * on its trace, and enters the array, where it hops from electrode to
 * electrode, each one it leaves dimming behind it. Alone, the board feeds
 * itself on a random line; the pointer picks the line nearest it, whose trace
 * takes the bright edge and fires again and again. The slider is the hops per
 * signal.
 *
 * Paint and decay, fed down a line: a tween per signal, a decay per
 * electrode, and a hit test on the feeds' rest paths, which never move.
 */
const {
  Cam, clamp, facing, fit, lerp, open, prism, proj, rings, seg, unproj,
  tset, tval, tween, reducedMotion, disposer, flatDot, mk, place, pointer, put, register, solid,
} = HL;

const N = 6, PITCH = 8, GX = 54, GY = 35, WX = 74, WY = 55, WR = 33, BX1 = 114, BY1 = 108, PB = 5;
const FAR = -36, KX0 = 6, KX1 = 16, PIN = 4.4, STEP = 150, TAU = 450, GAP = 420, TRAIL = 12;
// Rest: a signal three hops into the array, its trail dimming behind it.
const REST = [[0, 2, 0.2], [1, 2, 0.4], [1, 3, 0.65], [2, 3, 1]];

const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/** Feed i's world y at x: a wide fan beyond the board, the connector's pin, then its row of the array. */
function yAt(i, x) {
  const far = WY + (i - (N - 1) / 2) * 20, pin = WY + (i - (N - 1) / 2) * PIN, row = GY + i * PITCH;
  if (x < KX0) return lerp(far, pin, smooth((x - FAR) / (KX0 - 10 - FAR)));
  return lerp(pin, row, smooth((x - KX1 - 4) / (GX - 10 - KX1 - 4)));
}

/** Feed i in world points, x from a to b, with its running length. */
function path(i, a, b) {
  const pts = [];
  for (let x = a; x <= b + 1e-6; x += 2) pts.push([x, yAt(i, x)]);
  const len = [0];
  for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return { pts, len, L: len[len.length - 1] };
}

/** The world point at length s along a path. */
function at(w, s) {
  s = clamp(s, 0, w.L);
  let k = 1;
  while (k < w.len.length - 1 && w.len[k] < s) k++;
  const t = (s - w.len[k - 1]) / (w.len[k] - w.len[k - 1] || 1), p = w.pts[k - 1], q = w.pts[k];
  return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let hops = Math.round(value), over = -1;

  const C = Cam(45, 0.5, 1.66);
  fit(C, [[FAR, WY - 50, 0], [FAR, WY + 50, 0], [0, 0, -PB], [BX1, BY1, -PB], [BX1, 0, -PB], [0, BY1, -PB]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const G = (p) => P(p[0], p[1], 0);

  // the board, and the well etched into it: two rings flush with its top
  const [br, bi] = rings(0, 0, BX1, BY1, 8, 2.2);
  put(solid(g), prism(P, front, br, bi, -PB, 0));
  for (const [r, cls] of [[WR, "nf"], [WR - 4, "nf lo"]]) {
    const ring = [];
    for (let k = 0; k <= 56; k++) ring.push(P(WX + r * Math.cos((k / 56) * Math.PI * 2), WY + r * Math.sin((k / 56) * Math.PI * 2), 0));
    mk("path", { d: open(ring), class: cls }, g);
  }
  // two mounting holes, in the corners the array leaves free
  for (const [x, y] of [[8, 8], [BX1 - 8, BY1 - 8]]) place(flatDot(g, C, 2.2, "dot off"), P(x, y, 0));

  // each feed: a dashed lead beyond the board, a trace across it, and the whole as one path for its signal
  const feeds = [];
  for (let i = 0; i < N; i++) {
    mk("path", { d: open(path(i, FAR, 0).pts.map(G)), class: "nf dash" }, g);
    const trace = mk("path", { d: open(path(i, 0, GX).pts.map(G)), class: "nf lo" }, g);
    feeds.push({ trace, w: path(i, FAR, GX) });
  }
  const trail = mk("path", { class: "nf hi" }, g), pulse = flatDot(g, C, 1.5, "dot");

  // the connector the feeds gather into, its six pins in a row on its lid
  const [kr, ki] = rings(KX0, WY - 15, KX1, WY + 15, 2.6, 1);
  const kel = solid(g);
  put(kel, prism(P, front, kr, ki, 0, 6));
  for (let i = 0; i < N; i++) place(flatDot(kel.g, C, 0.75, "dot m"), P((KX0 + KX1) / 2, WY + (i - (N - 1) / 2) * PIN, 6));
  const hidden = P((KX0 + KX1) / 2, WY, 0);

  // the array: one contact dot per electrode, and the hop just made as one bright segment under them
  const hop = mk("path", { class: "nf hi" }, g), els = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const dot = flatDot(g, C, 1.6, "dot off"), p = P(GX + j * PITCH, GY + i * PITCH, 0);
    place(dot, p);
    els.push({ i, j, p, dot, e: 0, cls: "dot off" });
  }
  const el = (i, j) => els[i * N + j];

  // the state of the one signal in flight: travelling a feed, walking the array, or a pause before the next
  let phase = "walk", feed = 2, sig = tween(0), head = null, prev = null, left = 0, last = 0, until = 0, drawn = NaN;

  function rest() {
    for (const e of els) e.e = 0;
    for (const [i, j, v] of REST) el(i, j).e = v;
    prev = el(1, 2); head = el(2, 3); phase = "walk"; left = 0; feed = 2;
  }
  rest();

  function launch(now) {
    feed = over >= 0 ? over : Math.floor(Math.random() * N);
    phase = "travel"; sig = tween(0); tset(sig, 1, now, 0);
  }
  function step() {
    const next = els.filter((e) => Math.abs(e.i - head.i) + Math.abs(e.j - head.j) === 1 && e !== prev);
    const forward = next.filter((e) => e.j > head.j);
    prev = head;
    const pool = forward.length && Math.random() < 0.55 ? forward : next;
    head = pool[Math.floor(Math.random() * pool.length)];
    head.e = 1;
  }
  function drawSignal(f) {
    if (f === drawn) return;
    drawn = f;
    if (f <= 0 || f >= 1) { trail.setAttribute("d", ""); place(pulse, hidden); return; }
    const w = feeds[feed].w, s = f * w.L;
    trail.setAttribute("d", open([at(w, s - TRAIL), at(w, s - TRAIL / 2), at(w, s)].map(G)));
    place(pulse, G(at(w, s)));
  }

  const B = register(stage, (dt, now) => {
    if (reducedMotion() && over < 0) { rest(); drawSignal(0); }
    else if (phase === "travel") {
      const f = tval(sig, now);
      drawSignal(f);
      if (f >= 1) { phase = "walk"; prev = null; head = el(feed, 0); head.e = 1; left = hops; last = now; }
    } else if (phase === "walk" && now - last >= STEP) {
      last = now;
      if (left-- > 0) step(); else { phase = "gap"; until = now + GAP; }
    } else if (phase === "gap" && now >= until) launch(now);
    for (const e of els) {
      if (!reducedMotion()) e.e *= Math.exp((-dt * 1000) / TAU);
      const cls = e === head && phase === "walk" ? "dot" : e.e > 0.22 ? "dot m" : "dot off";
      if (cls !== e.cls) { e.cls = cls; e.dot.setAttribute("class", cls); }
    }
    hop.setAttribute("d", prev && head && phase === "walk" ? seg(prev.p, head.p) : "");
    return !reducedMotion() || over >= 0;
  });
  bag.add(B.unregister);

  /** Picks feed a (-1 lets the board feed itself): its trace takes the bright edge. */
  function choose(a) {
    if (a === over) return;
    feeds.forEach((f, i) => f.trace.setAttribute("class", i === a ? "nf hi" : "nf lo"));
    over = a;
    read.textContent = a < 0 ? "rest" : "in " + (a + 1);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (q) => {
      const [x, y] = unproj(C, q[0], q[1], 0), cx = clamp(x, FAR, GX);
      let best = -1, d = 9;
      for (let i = 0; i < N; i++) if (Math.abs(yAt(i, cx) - y) < d && x > FAR - 6 && x < BX1) { d = Math.abs(yAt(i, cx) - y); best = i; }
      choose(best);
    },
    leave: () => choose(-1),
  }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return {
    set: (v) => { hops = Math.round(v); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "feed",
  means: "Six feed lines converge on an electrode array: signals run in, then hop from electrode to electrode, each dimming behind them.",
  rules: [1, 4, 5, 6],
  range: [2, 5, 9],
  mount,
});
`;

// src/components/HairlineFigure.tsx
var figureScript = (source) => `((hairline) => {
${source}
})(window.gsHairline);`;
var Plate = ({ name: name2, fig, title, caption, spec }) => /* @__PURE__ */ u2("figure", { class: "gs-plate", "data-gs-hairline": name2, children: [
  /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tl", children: fig }),
  /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tr", children: title }),
  /* @__PURE__ */ u2("div", { class: "gs-plate-stage", "data-gs-hairline-stage": true }),
  /* @__PURE__ */ u2("figcaption", { class: "gs-plate-tag gs-plate-bl", children: caption }),
  /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-br", "data-gs-hairline-read": true, "aria-live": "polite", children: spec })
] });
var ReservoirPlate = () => /* @__PURE__ */ u2(
  Plate,
  {
    name: "gel",
    fig: "Fig 1.2",
    title: "Reservoir",
    caption: "Ag nanoparticles in polymer gel",
    spec: "5 pads \xB7 3D"
  }
);
var ReadoutPlate = () => /* @__PURE__ */ u2(
  Plate,
  {
    name: "readout",
    fig: "Fig 1.3",
    title: "Readout",
    caption: "Six-channel readout",
    spec: "Ag \xB7 gel"
  }
);
var FeedPlate = () => /* @__PURE__ */ u2(Plate, { name: "feed", fig: "Fig 1.1", title: "Feed", caption: "Six-line input", spec: "6 \xD7 6 \xB7 electrodes" });
var HairlineFigures = ReservoirPlate;
HairlineFigures.css = hairline_default;
HairlineFigures.afterDOMLoaded = [
  kernel_default,
  hairline_mount_inline_default,
  figureScript(gel_default),
  figureScript(readout_default),
  figureScript(feed_default)
].join("\n;\n");
var HairlineFigure_default = HairlineFigures;

// src/components/Masthead.tsx
var navItems = [{ label: "Links", path: "links" }];
var landingNav = [
  { label: "Programme", href: "#programme" },
  { label: "Apparatus", href: "#apparatus" },
  { label: "About", href: "/about" },
  { label: "Chat", href: "/chat" }
];
var ledger = ["Strange systems department", "Fig 1.1\u20141.3", "Do not let the network escape"];
var [graphPath, societyPath] = wordstackPaths(wordstack_default);
var Glyph = () => /* @__PURE__ */ u2("svg", { class: "gs-glyph", viewBox: "5 2.5 50 80", "aria-hidden": "true", focusable: "false", children: [
  /* @__PURE__ */ u2("g", { fill: "none", stroke: "currentColor", "stroke-width": "3.1", children: [
    /* @__PURE__ */ u2("path", { d: "M26.03 20.36A22 22 0 0 0 24.53 63.31" }),
    /* @__PURE__ */ u2("path", { d: "M33.97 63.64A22 22 0 0 0 52 42H30" }),
    /* @__PURE__ */ u2("path", { d: "M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75" })
  ] }),
  /* @__PURE__ */ u2("g", { fill: "currentColor", children: [
    /* @__PURE__ */ u2("circle", { cx: "44", cy: "9", r: "4.4" }),
    /* @__PURE__ */ u2("circle", { cx: "16", cy: "75", r: "4.4" }),
    /* @__PURE__ */ u2("circle", { cx: "30", cy: "42", r: "5.2" })
  ] })
] });
var Wordline = () => /* @__PURE__ */ u2("svg", { class: "gs-wordline", viewBox: "401 198.6 875.2 83.8", "aria-hidden": "true", focusable: "false", children: [
  /* @__PURE__ */ u2("path", { d: graphPath }),
  /* @__PURE__ */ u2("path", { d: societyPath, transform: "translate(408.35 -98.69)" })
] });
var ThemeToggle = () => /* @__PURE__ */ u2(
  "button",
  {
    type: "button",
    class: "gs-theme-toggle",
    "data-gs-theme-toggle": true,
    "aria-label": "Dark mode",
    "aria-pressed": "false",
    children: /* @__PURE__ */ u2("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false", children: [
      /* @__PURE__ */ u2("mask", { id: "gs-theme-mask", children: [
        /* @__PURE__ */ u2("rect", { width: "24", height: "24", fill: "#fff" }),
        /* @__PURE__ */ u2("circle", { class: "gs-theme-cutout", cx: "12", cy: "12", r: "7.5", fill: "#000" })
      ] }),
      /* @__PURE__ */ u2("circle", { class: "gs-theme-core", cx: "12", cy: "12", r: "8.5", mask: "url(#gs-theme-mask)" }),
      /* @__PURE__ */ u2("g", { class: "gs-theme-rays", children: [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => /* @__PURE__ */ u2("line", { x1: "12", y1: "1.75", x2: "12", y2: "3.75", transform: `rotate(${deg} 12 12)` })) })
    ] })
  }
);
var UserButton = () => /* @__PURE__ */ u2(
  "button",
  {
    type: "button",
    class: "gs-user",
    "data-gs-clearance": true,
    "aria-label": "Clearance",
    "aria-haspopup": "dialog",
    "aria-expanded": "false",
    title: "Clearance",
    children: /* @__PURE__ */ u2(
      "svg",
      {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "1.5",
        "stroke-linecap": "round",
        "aria-hidden": "true",
        focusable: "false",
        children: [
          /* @__PURE__ */ u2("circle", { cx: "12", cy: "8.5", r: "3.5" }),
          /* @__PURE__ */ u2("path", { d: "M5.5 19.5c.9-3.5 3.5-5.4 6.5-5.4s5.6 1.9 6.5 5.4" })
        ]
      }
    )
  }
);
var Nav = ({ slug }) => /* @__PURE__ */ u2("nav", { class: "gs-nav", "aria-label": "Primary", children: navItems.map(({ label: label2, path }) => /* @__PURE__ */ u2("a", { href: `/${path}`, "aria-current": slug.startsWith(path) ? "page" : void 0, children: label2 })) });
var Masthead = ({ slug = "", landing = false }) => /* @__PURE__ */ u2(S, { children: [
  /* @__PURE__ */ u2("a", { class: "gs-skip", href: "#main", children: "Skip to content" }),
  landing ? /* @__PURE__ */ u2("header", { class: "gs-masthead gs-landing-bar", children: [
    /* @__PURE__ */ u2("nav", { class: "gs-nav", "aria-label": "Primary", children: landingNav.map(({ label: label2, href }) => /* @__PURE__ */ u2("a", { href, children: label2 })) }),
    /* @__PURE__ */ u2("p", { class: "gs-motto", children: "Strange systems for strange times." }),
    /* @__PURE__ */ u2(ThemeToggle, {})
  ] }) : /* @__PURE__ */ u2("header", { class: "gs-masthead", children: [
    /* @__PURE__ */ u2("div", { class: "gs-masthead-bar", children: [
      /* @__PURE__ */ u2("a", { class: "gs-brand", href: "/", "aria-label": "Graph Society \u2014 home", children: [
        /* @__PURE__ */ u2(Glyph, {}),
        /* @__PURE__ */ u2(Wordline, {})
      ] }),
      /* @__PURE__ */ u2(Nav, { slug }),
      /* @__PURE__ */ u2(ThemeToggle, {}),
      /* @__PURE__ */ u2(UserButton, {})
    ] }),
    /* @__PURE__ */ u2("div", { class: "gs-ledger", children: ledger.map((item) => /* @__PURE__ */ u2("span", { children: item }, item)) })
  ] })
] });

// src/components/styles/footer.scss
var footer_default = ".gs-sheet-footer {\n  margin: 0 !important;\n  opacity: 1;\n  border-top: 1px solid var(--gs-rule);\n}\n\n.gs-sheet-footer-inner {\n  --gs-footer-pad: clamp(24px, 4vh, 32px);\n  position: relative;\n  box-sizing: content-box;\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 32px;\n  width: calc(100% - 2 * clamp(16px, 3vw, 48px));\n  margin-inline: auto;\n  padding-block: var(--gs-footer-pad);\n  font: 400 10.5px/1.75 var(--gs-mono);\n  letter-spacing: 0.1em;\n  text-transform: uppercase;\n}\n.gs-sheet-footer-inner p {\n  margin: 0;\n  line-height: 1.75 !important;\n}\n\n.gs-back-top {\n  position: absolute;\n  top: -0.5px;\n  right: -12px;\n  transform: translateY(-50%);\n  padding-inline: 12px;\n  background: var(--gs-paper);\n  color: var(--gs-graphite);\n  line-height: 1.75;\n  text-decoration: none;\n  transition: color 0.2s;\n}\n.gs-back-top span {\n  display: inline-block;\n  margin-left: 4px;\n  transition: transform 0.2s ease;\n}\n.gs-back-top:hover, .gs-back-top:focus-visible {\n  color: var(--gs-ink);\n}\n.gs-back-top:hover span, .gs-back-top:focus-visible span {\n  transform: translateY(-2px);\n}\n\n.gs-barcode {\n  display: block;\n  width: calc(var(--gs-barcode-units) * 2px);\n  height: 46px;\n  margin-bottom: 18px;\n  fill: var(--gs-ink);\n  shape-rendering: crispEdges;\n}\n\n.gs-sheet-id p {\n  color: var(--gs-ink);\n}\n\n.gs-sheet-mark {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-end;\n}\n\n.gs-sheet-lockup {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  height: 46px;\n  margin-bottom: 18px;\n  color: var(--gs-ink);\n  background: none;\n  line-height: 0;\n}\n.gs-sheet-lockup .gs-glyph {\n  height: 46px;\n  width: auto;\n  transform: none;\n}\n.gs-sheet-lockup .gs-wordstack-svg {\n  display: block;\n  width: auto;\n  height: 36px;\n  overflow: visible;\n}\n\n.gs-sheet-stamp {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-end;\n  text-align: right;\n  color: var(--gs-graphite);\n}\n\n@media (max-width: 767px) {\n  .gs-sheet-footer-inner {\n    width: calc(100% - 44px);\n    flex-direction: column;\n    align-items: flex-start;\n  }\n  .gs-sheet-mark,\n  .gs-sheet-stamp {\n    align-items: flex-start;\n    text-align: left;\n  }\n}";

// src/components/SheetFooter.tsx
var wordstack = inlineWordstack(wordstack_default);
var CODE39 = {
  "0": "000110100",
  "1": "100100001",
  "2": "001100001",
  "3": "101100000",
  "4": "000110001",
  "5": "100110000",
  "6": "001110000",
  "7": "000100101",
  "8": "100100100",
  "9": "001100100",
  G: "000001101",
  S: "001000110",
  "-": "010000101",
  "*": "010010100"
};
var WIDE = 3;
function code39(text2) {
  const bars2 = [];
  let x2 = 0;
  for (const ch of `*${text2}*`) {
    [...CODE39[ch]].forEach((bit, k) => {
      const w2 = bit === "1" ? WIDE : 1;
      if (k % 2 === 0) bars2.push([x2, w2]);
      x2 += w2;
    });
    x2 += 1;
  }
  return { bars: bars2, width: x2 - 1 };
}
var SHEET = "GS-0001";
var { bars, width } = code39(SHEET);
var Barcode = () => /* @__PURE__ */ u2(
  "svg",
  {
    class: "gs-barcode",
    viewBox: `0 0 ${width} 32`,
    preserveAspectRatio: "none",
    style: `--gs-barcode-units: ${width}`,
    role: "img",
    "aria-label": `Barcode: ${SHEET}`,
    children: bars.map(([x2, w2]) => /* @__PURE__ */ u2("rect", { x: x2, width: w2, height: 32 }))
  }
);
var SheetFooter = () => /* @__PURE__ */ u2("footer", { class: "gs-sheet-footer", children: /* @__PURE__ */ u2("div", { class: "gs-sheet-footer-inner", children: [
  /* @__PURE__ */ u2("a", { class: "gs-back-top", href: "#top", children: [
    "Back to top ",
    /* @__PURE__ */ u2("span", { "aria-hidden": "true", children: "\u2191" })
  ] }),
  /* @__PURE__ */ u2("div", { class: "gs-sheet-id", children: [
    /* @__PURE__ */ u2(Barcode, {}),
    /* @__PURE__ */ u2("p", { children: [
      SHEET,
      " \xB7 graphsociety.org"
    ] })
  ] }),
  /* @__PURE__ */ u2("div", { class: "gs-sheet-mark", children: [
    /* @__PURE__ */ u2("a", { class: "gs-sheet-lockup", href: "/", "aria-label": "Graph Society home", children: [
      /* @__PURE__ */ u2(Glyph, {}),
      /* @__PURE__ */ u2("span", { class: "gs-wordstack", dangerouslySetInnerHTML: { __html: wordstack } })
    ] }),
    /* @__PURE__ */ u2("p", { class: "gs-sheet-stamp", children: [
      /* @__PURE__ */ u2("span", { children: "Do not scale drawing" }),
      /* @__PURE__ */ u2("span", { children: "Experimental systems lab" }),
      /* @__PURE__ */ u2("span", { children: "Change the graph, change the world" })
    ] })
  ] })
] }) });
var sheetFooterStyle = footer_default;

// src/components/SpecimenFigure.tsx
var SEED = 43;
function rng(seed) {
  return () => {
    seed = seed + 1831565813 | 0;
    let t2 = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t2 = t2 + Math.imul(t2 ^ t2 >>> 7, 61 | t2) ^ t2;
    return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
  };
}
var rand = rng(SEED);
var f1 = (n3) => Math.round(n3 * 10) / 10;
var CX = 340;
var RX = 232;
var RY = 74;
var RIM = 418;
var BASE = 486;
var GEL = 436;
var IN_RX = 221;
var IN_RY = 69;
var front = (cy, rx = RX, ry = RY) => `M${CX - rx} ${cy}A${rx} ${ry} 0 0 0 ${CX + rx} ${cy}`;
var wallHatch = (() => {
  let d2 = "";
  const N2 = 150;
  for (let i2 = 1; i2 < N2; i2++) {
    const th = i2 / N2 * Math.PI;
    const lit = Math.max(0, Math.cos(th - 0.55));
    if (i2 % 3 !== 0 && rand() < lit * 0.95) continue;
    if (i2 > N2 * 0.9 && i2 % 2) continue;
    const x2 = CX - RX * Math.cos(th);
    const s2 = RY * Math.sin(th);
    const top = RIM + s2 + 3 + lit * lit * 26;
    const bottom = BASE + s2 - 3;
    d2 += `M${f1(x2)} ${f1(top)}V${f1(bottom)}`;
  }
  return d2;
})();
var dots = (pts) => pts.map(([x2, y2]) => `M${f1(x2)} ${f1(y2)}h0`).join("");
var gelDots = (() => {
  const pts = [];
  while (pts.length < 900) {
    const a2 = rand() * Math.PI * 2;
    const r2 = Math.sqrt(rand());
    const x2 = Math.cos(a2) * r2;
    const y2 = Math.sin(a2) * r2;
    if (rand() > (y2 < 0 ? 0.9 : 0.45) * (0.4 + 0.6 * r2)) continue;
    pts.push([CX + x2 * (IN_RX - 6), GEL + y2 * (IN_RY - 5)]);
  }
  return dots(pts);
})();
var ROOTS = 4;
var nodes = [
  { x: -96, y: 10, z: 0, r: 9, parent: -1, depth: 0 },
  { x: -8, y: -18, z: 0, r: 11, parent: -1, depth: 0 },
  { x: 70, y: 22, z: 0, r: 8, parent: -1, depth: 0 },
  { x: 140, y: -6, z: 0, r: 7, parent: -1, depth: 0 }
];
var dist = (a2, b2) => Math.hypot(a2.x - b2.x, a2.y - b2.y, (a2.z - b2.z) * 0.9);
for (let tries = 0; nodes.length < 78 && tries < 8e3; tries++) {
  const p2 = Math.floor(rand() ** 0.85 * nodes.length);
  const parent = nodes[p2];
  const step = 26 + rand() * 22;
  const a2 = rand() * Math.PI * 2;
  const up = 0.45 + rand() * 0.55;
  const c2 = {
    x: parent.x + Math.cos(a2) * step * (1 - up * 0.6),
    y: parent.y + Math.sin(a2) * step * 0.5,
    z: parent.z + step * up
  };
  if (Math.abs(c2.x) > 215 - c2.z * 0.25 || Math.abs(c2.y) > 64 || c2.z > 300) continue;
  if (nodes.some((n3) => dist(n3, c2) < 25)) continue;
  const big = rand();
  nodes.push({ ...c2, r: 2.5 + big * big * 12, parent: p2, depth: parent.depth + 1 });
}
var edges = nodes.flatMap(
  (n3, i2) => n3.parent >= 0 ? [[n3.parent, i2]] : []
);
var linked = new Set(edges.map(([a2, b2]) => `${Math.min(a2, b2)}:${Math.max(a2, b2)}`));
nodes.forEach((n3, i2) => {
  const near = nodes.map((m2, j2) => [j2, dist(n3, m2)]).filter(([j2, d2]) => j2 !== i2 && d2 < 52).sort((a2, b2) => a2[1] - b2[1]);
  for (const [j2] of near.slice(0, 2)) {
    const key = `${Math.min(i2, j2)}:${Math.max(i2, j2)}`;
    if (linked.has(key) || rand() > 0.36) continue;
    linked.add(key);
    edges.push([i2, j2]);
  }
});
var screen = (n3) => ({
  sx: CX + n3.x + n3.y * 0.25,
  sy: GEL - n3.z - n3.y * 0.32
});
var bow = /* @__PURE__ */ new Map();
var curve = (a2, b2) => {
  const key = `${Math.min(a2, b2)}:${Math.max(a2, b2)}`;
  if (!bow.has(key)) bow.set(key, (rand() - 0.5) * 0.36);
  const k = bow.get(key) * (a2 < b2 ? 1 : -1);
  const p2 = screen(nodes[a2]);
  const q2 = screen(nodes[b2]);
  const mx = (p2.sx + q2.sx) / 2 - (q2.sy - p2.sy) * k;
  const my = (p2.sy + q2.sy) / 2 + (q2.sx - p2.sx) * k;
  return { p: p2, q: q2, mx, my };
};
var at = (c2, t2) => ({
  x: (1 - t2) ** 2 * c2.p.sx + 2 * (1 - t2) * t2 * c2.mx + t2 * t2 * c2.q.sx,
  y: (1 - t2) ** 2 * c2.p.sy + 2 * (1 - t2) * t2 * c2.my + t2 * t2 * c2.q.sy
});
var qlen = (c2) => {
  let len = 0;
  let prev = at(c2, 0);
  for (let t2 = 0.1; t2 <= 1.0001; t2 += 0.1) {
    const next = at(c2, t2);
    len += Math.hypot(next.x - prev.x, next.y - prev.y);
    prev = next;
  }
  return len;
};
var height = Math.max(...nodes.map((n3) => n3.depth));
var stages = Array.from({ length: height + 1 }, () => ({
  filament: "",
  beads: []
}));
for (const [a2, b2] of edges) {
  const c2 = curve(a2, b2);
  const stage = stages[Math.max(nodes[a2].depth, nodes[b2].depth)];
  stage.filament += `M${f1(c2.p.sx)} ${f1(c2.p.sy)}Q${f1(c2.mx)} ${f1(c2.my)} ${f1(c2.q.sx)} ${f1(c2.q.sy)}`;
  const n3 = Math.floor(qlen(c2) / 6.5);
  for (let i2 = 1; i2 < n3; i2++) {
    const pt = at(c2, i2 / n3);
    stage.beads.push([pt.x + (rand() - 0.5) * 1.6, pt.y + (rand() - 0.5) * 1.6]);
  }
}
var filaments = stages.map((st, d2) => ({ d: d2, filament: st.filament, beads: dots(st.beads) }));
var L2 = (() => {
  const v2 = [-0.5, -0.62, 0.6];
  const m2 = Math.hypot(...v2);
  return v2.map((c2) => c2 / m2);
})();
var spheres = nodes.map((n3, i2) => ({ ...screen(n3), r: n3.r, y: n3.y, depth: n3.depth, i: i2 })).sort((a2, b2) => b2.y - a2.y).map(({ sx, sy, r: r2, depth, i: i2 }) => {
  const pts = [];
  const count = Math.round(r2 * r2 * 3.4);
  for (let k = 0; k < count; k++) {
    const a2 = rand() * Math.PI * 2;
    const rr = Math.sqrt(rand()) * 0.94;
    const u3 = Math.cos(a2) * rr;
    const v2 = Math.sin(a2) * rr;
    const w2 = Math.sqrt(Math.max(0, 1 - u3 * u3 - v2 * v2));
    const lit = Math.max(0, u3 * L2[0] + v2 * L2[1] + w2 * L2[2]);
    if (rand() > (1 - lit) ** 1.35) continue;
    pts.push([sx + u3 * r2, sy + v2 * r2]);
  }
  return { sx, sy, r: r2, depth, at: i2, d: dots(pts) };
});
var PERIOD = 16;
var SPREAD = 5.2;
var edgeLen = /* @__PURE__ */ new Map();
var adj = nodes.map(() => []);
for (const [a2, b2] of edges) {
  const len = qlen(curve(a2, b2));
  edgeLen.set(`${Math.min(a2, b2)}:${Math.max(a2, b2)}`, len);
  adj[a2].push([b2, len]);
  adj[b2].push([a2, len]);
}
var ROOT_LAG = [0, 0.35, 0.7, 0.2];
var reach = nodes.map((_2, i2) => i2 < ROOTS ? ROOT_LAG[i2] * 120 : Infinity);
{
  const done = /* @__PURE__ */ new Set();
  while (done.size < nodes.length) {
    let u3 = -1;
    reach.forEach((d2, i2) => {
      if (!done.has(i2) && (u3 < 0 || d2 < reach[u3])) u3 = i2;
    });
    if (!Number.isFinite(reach[u3])) break;
    done.add(u3);
    for (const [v2, len] of adj[u3]) reach[v2] = Math.min(reach[v2], reach[u3] + len);
  }
}
var SPEED = Math.max(...reach.filter(Number.isFinite)) / SPREAD;
var arrive = reach.map((d2) => Number.isFinite(d2) ? d2 / SPEED : 0);
var sec = (t2) => `${Math.round(t2 * 100) / 100}s`;
var tips = nodes.map((n3, i2) => [i2, n3]).filter(([i2]) => !nodes.some((m2) => m2.parent === i2)).sort((a2, b2) => b2[1].z - a2[1].z).slice(0, 3).map(([i2]) => i2);
var mainRoute = /* @__PURE__ */ new Set();
for (const tip of tips)
  for (let i2 = tip; nodes[i2].parent >= 0; i2 = nodes[i2].parent) {
    const p2 = nodes[i2].parent;
    mainRoute.add(`${Math.min(i2, p2)}:${Math.max(i2, p2)}`);
  }
var energy = edges.map(([a2, b2]) => {
  const [from, to] = arrive[a2] <= arrive[b2] ? [a2, b2] : [b2, a2];
  const c2 = curve(from, to);
  const key = `${Math.min(a2, b2)}:${Math.max(a2, b2)}`;
  return {
    d: `M${f1(c2.p.sx)} ${f1(c2.p.sy)}Q${f1(c2.mx)} ${f1(c2.my)} ${f1(c2.q.sx)} ${f1(c2.q.sy)}`,
    delay: sec(arrive[from]),
    main: mainRoute.has(key)
  };
});
var travel = Math.ceil(SPEED * PERIOD);
var leftmost = nodes.filter((n3) => n3.z > 120).reduce((a2, b2) => screen(a2).sx < screen(b2).sx ? a2 : b2);
var leftAnchor = screen(leftmost);
var leftEdge = { x: leftAnchor.sx - leftmost.r - 3, y: leftAnchor.sy };
var signalAt = (() => {
  const route = [];
  for (let i2 = tips[0]; i2 >= 0; i2 = nodes[i2].parent) route.unshift(i2);
  const k = Math.min(route.length - 2, Math.floor(route.length / 2));
  const c2 = curve(route[k], route[k + 1]);
  return at(c2, 0.5);
})();
var roots = nodes.slice(0, ROOTS).map(screen);
var SpecimenFigure = ({ labelledBy }) => /* @__PURE__ */ u2(
  "svg",
  {
    class: "gs-specimen-svg",
    style: `--hops:${height};--period:${PERIOD}s;--travel:${travel}`,
    viewBox: "0 0 720 640",
    role: "img",
    "aria-labelledby": labelledBy,
    focusable: "false",
    children: [
      /* @__PURE__ */ u2("defs", { children: [
        /* @__PURE__ */ u2("filter", { id: "gs-specimen-glow", x: "-10%", y: "-10%", width: "120%", height: "120%", children: /* @__PURE__ */ u2("feGaussianBlur", { stdDeviation: "2.4" }) }),
        /* @__PURE__ */ u2("clipPath", { id: "gs-specimen-well", children: /* @__PURE__ */ u2("ellipse", { cx: CX, cy: RIM + 3, rx: IN_RX, ry: IN_RY }) })
      ] }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-guide", children: [
        /* @__PURE__ */ u2("path", { d: `M${CX - 290} ${GEL - 10}A290 290 0 0 1 ${CX + 290} ${GEL - 10}` }),
        /* @__PURE__ */ u2("path", { d: `M${CX} ${GEL - 318}v16M${CX - 8} ${GEL - 310}h16` }),
        /* @__PURE__ */ u2("path", { d: `M${CX - 206} ${GEL - 214}v12M${CX - 212} ${GEL - 208}h12` }),
        /* @__PURE__ */ u2("path", { d: `M${CX + 206} ${GEL - 214}v12M${CX + 200} ${GEL - 208}h12` })
      ] }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-dish", children: [
        /* @__PURE__ */ u2("path", { class: "gs-sp-hatch", d: wallHatch }),
        /* @__PURE__ */ u2("g", { "clip-path": "url(#gs-specimen-well)", children: [
          /* @__PURE__ */ u2("ellipse", { class: "gs-sp-thin", cx: CX, cy: GEL, rx: IN_RX - 1, ry: IN_RY - 1 }),
          /* @__PURE__ */ u2("path", { class: "gs-sp-stipple", d: gelDots })
        ] }),
        /* @__PURE__ */ u2("ellipse", { cx: CX, cy: RIM, rx: RX, ry: RY }),
        /* @__PURE__ */ u2("ellipse", { class: "gs-sp-thin", cx: CX, cy: RIM + 3, rx: IN_RX, ry: IN_RY }),
        /* @__PURE__ */ u2("path", { d: `${front(BASE)}M${CX - RX} ${RIM}V${BASE}M${CX + RX} ${RIM}V${BASE}` }),
        /* @__PURE__ */ u2("path", { class: "gs-sp-thin", d: front(BASE - 5, RX - 3, RY - 2) })
      ] }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-foot", children: roots.map((r2) => /* @__PURE__ */ u2("ellipse", { cx: f1(r2.sx), cy: f1(r2.sy + 2), rx: "22", ry: "6.5" })) }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-source", "aria-hidden": "true", children: roots.map((r2, i2) => /* @__PURE__ */ u2(
        "ellipse",
        {
          cx: f1(r2.sx),
          cy: f1(r2.sy + 2),
          rx: "22",
          ry: "6.5",
          style: `--delay:${sec(arrive[i2])}`
        }
      )) }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-net", children: [
        filaments.map((f3) => /* @__PURE__ */ u2("g", { class: "gs-sp-grow", style: `--hop:${f3.d}`, children: [
          /* @__PURE__ */ u2("path", { class: "gs-sp-filament", d: f3.filament }),
          /* @__PURE__ */ u2("path", { class: "gs-sp-bead", d: f3.beads })
        ] })),
        /* @__PURE__ */ u2("g", { class: "gs-sp-energy", "aria-hidden": "true", children: [
          /* @__PURE__ */ u2("g", { class: "gs-sp-glow", filter: "url(#gs-specimen-glow)", children: energy.map((e2) => /* @__PURE__ */ u2("path", { d: e2.d, style: `--delay:${e2.delay}` })) }),
          /* @__PURE__ */ u2("g", { class: "gs-sp-core", children: energy.map((e2) => /* @__PURE__ */ u2("path", { class: e2.main ? "gs-sp-main" : void 0, d: e2.d, style: `--delay:${e2.delay}` })) })
        ] }),
        spheres.map((s2) => /* @__PURE__ */ u2("g", { class: "gs-sp-grow gs-sp-particle", style: `--hop:${s2.depth}`, children: [
          /* @__PURE__ */ u2("circle", { cx: f1(s2.sx), cy: f1(s2.sy), r: f1(s2.r) }),
          /* @__PURE__ */ u2("path", { class: "gs-sp-stipple", d: s2.d })
        ] })),
        /* @__PURE__ */ u2("g", { class: "gs-sp-flare", "aria-hidden": "true", children: spheres.map((s2) => /* @__PURE__ */ u2(
          "circle",
          {
            cx: f1(s2.sx),
            cy: f1(s2.sy),
            r: f1(s2.r + 0.6),
            style: `--delay:${sec(arrive[s2.at])}`
          }
        )) })
      ] }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-dim", children: [
        /* @__PURE__ */ u2(
          "path",
          {
            d: `M${CX - RX - 30} ${RIM}V${BASE}M${CX - RX - 36} ${RIM}h12M${CX - RX - 36} ${BASE}h12`
          }
        ),
        /* @__PURE__ */ u2(
          "path",
          {
            d: `M${CX - RX} ${BASE + RY + 30}H${CX + RX}M${CX - RX} ${BASE + RY + 22}v16M${CX + RX} ${BASE + RY + 22}v16`
          }
        ),
        /* @__PURE__ */ u2(
          "path",
          {
            class: "gs-sp-guide",
            d: `M${CX - RX} ${BASE + 6}V${BASE + RY + 18}M${CX + RX} ${BASE + 6}V${BASE + RY + 18}`
          }
        )
      ] }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-num", children: [
        /* @__PURE__ */ u2("text", { x: CX - RX - 42, y: (RIM + BASE) / 2 + 4, "text-anchor": "end", children: "h" }),
        /* @__PURE__ */ u2("text", { x: CX, y: BASE + RY + 54, "text-anchor": "middle", children: "\u2300 60 mm" })
      ] }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-leader", children: [
        /* @__PURE__ */ u2(
          "path",
          {
            d: `M${f1(leftEdge.x)} ${f1(leftEdge.y)}L${f1(leftEdge.x - 40)} ${f1(leftEdge.y - 40)}H20`
          }
        ),
        /* @__PURE__ */ u2("circle", { cx: f1(leftEdge.x), cy: f1(leftEdge.y), r: "2" }),
        /* @__PURE__ */ u2("path", { d: `M${CX + 168} ${GEL + 28}L612 ${GEL + 74}H712` }),
        /* @__PURE__ */ u2("circle", { cx: CX + 168, cy: GEL + 28, r: "2" }),
        /* @__PURE__ */ u2(
          "path",
          {
            d: `M${f1(signalAt.x + 3)} ${f1(signalAt.y - 3)}L${f1(signalAt.x + 50)} ${f1(signalAt.y - 50)}H712`
          }
        ),
        /* @__PURE__ */ u2("circle", { cx: f1(signalAt.x), cy: f1(signalAt.y), r: "2" })
      ] }),
      /* @__PURE__ */ u2("g", { class: "gs-sp-label", children: [
        /* @__PURE__ */ u2("text", { x: "20", y: f1(leftEdge.y - 70), children: [
          /* @__PURE__ */ u2("tspan", { x: "20", children: "self-assembling" }),
          /* @__PURE__ */ u2("tspan", { x: "20", dy: "20", children: "nanoparticle network" })
        ] }),
        /* @__PURE__ */ u2("text", { x: "712", y: GEL + 94, "text-anchor": "end", children: "gel reservoir" }),
        /* @__PURE__ */ u2("text", { x: "712", y: f1(signalAt.y - 58), "text-anchor": "end", children: "20-50nm Ag particles" })
      ] })
    ]
  }
);

// src/components/styles/masthead.scss
var masthead_default = 'html:has(.gs-masthead) {\n  --gs-paper: #f3f1ec;\n  --gs-ink: #181714;\n  --gs-graphite: #5d5a55;\n  --gs-rule: #d0cec9;\n  --gs-annot: #7f7b75;\n  --gs-guide: #95928a;\n  --gs-dot: #b0aca4;\n  --gs-carrot: #ff973f;\n  --gs-carrot-ink: #ca5b00;\n  --gs-signal-text: #9d4600;\n  --gs-steel: #ccc8c0;\n  --gs-serif: var(--headerFont, "Cormorant Garamond"), Georgia, serif;\n  --gs-mono: var(--codeFont, "IBM Plex Mono"), ui-monospace, "SFMono-Regular", monospace;\n  --gs-gutter: clamp(16px, 2.6vw, 48px);\n  --gs-ease: cubic-bezier(0.65, 0, 0.25, 1);\n  color-scheme: light;\n  background: var(--gs-paper);\n}\n\nhtml[saved-theme=dark]:has(.gs-masthead) {\n  --gs-paper: #12110f;\n  --gs-ink: #efece7;\n  --gs-graphite: #a19e98;\n  --gs-rule: #2d2b28;\n  --gs-annot: #888680;\n  --gs-guide: #575550;\n  --gs-dot: #3e3d3a;\n  --gs-carrot-ink: #ff973f;\n  --gs-signal-text: #ff973f;\n  --gs-steel: #1f1e1b;\n  color-scheme: dark;\n}\n\nhtml:has(.gs-masthead) body {\n  background: var(--gs-paper) !important;\n  color: var(--gs-ink) !important;\n}\n\nhtml.gs-theming:has(.gs-masthead),\nhtml.gs-theming:has(.gs-masthead) body,\n:where(html.gs-theming:has(.gs-masthead)) body :where(*) {\n  transition: background-color 0.45s ease, border-color 0.45s ease, color 0.45s ease, fill 0.45s ease, stroke 0.45s ease;\n}\n\n.gs-masthead *,\n.gs-masthead *::before,\n.gs-masthead *::after {\n  box-sizing: border-box;\n}\n.gs-masthead a {\n  color: inherit !important;\n  font-weight: inherit !important;\n  text-decoration: none;\n}\n.gs-masthead :is(a, button):focus-visible {\n  outline: 1px solid var(--gs-ink);\n  outline-offset: 4px;\n}\n\n.gs-skip {\n  position: absolute;\n  top: 8px;\n  left: var(--gs-gutter);\n  z-index: 10;\n  padding: 8px 12px;\n  background: var(--gs-ink);\n  color: var(--gs-paper) !important;\n  font: 11px/1 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  transform: translateY(-200%);\n}\n.gs-skip:focus {\n  transform: none;\n}\n\n.gs-sr {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  white-space: nowrap;\n}\n\n.gs-masthead {\n  padding-inline: var(--gs-gutter);\n}\n\n.gs-masthead-bar {\n  display: flex;\n  align-items: center;\n  gap: clamp(20px, 3vw, 36px);\n  padding-block: clamp(18px, 2.4vw, 28px);\n}\n\n.gs-brand {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.4em;\n  margin-right: auto;\n  height: 26px;\n  font-size: 22px;\n}\n\n.gs-glyph {\n  height: 1.12em;\n  width: auto;\n  flex: none;\n  transform: translateY(-0.03em);\n}\n\n.gs-wordline {\n  height: 0.98em;\n  width: auto;\n  fill: currentColor;\n}\n\n.gs-nav {\n  display: flex;\n  align-items: center;\n  gap: clamp(20px, 2.6vw, 38px);\n}\n.gs-nav a {\n  position: relative;\n  font: 400 11px/1 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  color: var(--gs-graphite) !important;\n  transition: color 0.2s ease;\n}\n.gs-nav a::after {\n  content: "";\n  position: absolute;\n  left: 0;\n  right: 0.14em;\n  bottom: -6px;\n  height: 2px;\n  background: var(--gs-carrot);\n  transform: scaleX(0);\n  transform-origin: left;\n  transition: transform 0.35s var(--gs-ease);\n}\n.gs-nav a:hover {\n  color: var(--gs-ink) !important;\n}\n.gs-nav a:hover::after {\n  transform: scaleX(1);\n}\n\n.gs-ledger {\n  display: flex;\n  justify-content: space-between;\n  gap: 24px;\n  padding-block: 13px;\n  border-bottom: 2px solid transparent;\n  border-image: linear-gradient(90deg, var(--gs-carrot) 0 72px, var(--gs-ink) 72px 92px, var(--gs-rule) 92px) 0 0 2 0;\n  font: 400 10.5px/1.2 var(--gs-mono);\n  letter-spacing: 0.1em;\n  text-transform: uppercase;\n  color: var(--gs-graphite);\n}\n.gs-ledger span {\n  white-space: nowrap;\n}\n\n.gs-theme-toggle {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 32px;\n  height: 32px;\n  margin: 0 -6px 0 0;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: none;\n  color: var(--gs-graphite);\n  cursor: pointer;\n  transition: color 0.2s ease;\n}\n.gs-theme-toggle:hover {\n  color: var(--gs-ink);\n}\n.gs-theme-toggle svg {\n  width: 20px;\n  height: 20px;\n  overflow: visible;\n  transition: transform 0.6s var(--gs-ease);\n}\n.gs-theme-toggle .gs-theme-core {\n  fill: currentColor;\n  transform: scale(0.52);\n  transform-origin: 12px 12px;\n  transition: transform 0.6s var(--gs-ease);\n}\n.gs-theme-toggle .gs-theme-cutout {\n  transform: translate(13px, -11px);\n  transition: transform 0.6s var(--gs-ease);\n}\n.gs-theme-toggle .gs-theme-rays {\n  stroke: currentColor;\n  stroke-width: 1.5;\n  stroke-linecap: round;\n  transform-origin: 12px 12px;\n  transition: transform 0.6s var(--gs-ease), opacity 0.35s ease;\n}\n.gs-theme-toggle[aria-pressed=true] svg {\n  transform: translate(0.5px, -2.5px) rotate(-40deg);\n}\n.gs-theme-toggle[aria-pressed=true] .gs-theme-core {\n  transform: scale(1);\n}\n.gs-theme-toggle[aria-pressed=true] .gs-theme-cutout {\n  transform: translate(5px, -4px);\n}\n.gs-theme-toggle[aria-pressed=true] .gs-theme-rays {\n  opacity: 0;\n  transform: rotate(-90deg) scale(0.4);\n}\n\n@media (max-width: 1080px) {\n  .gs-ledger span:nth-child(3) {\n    display: none;\n  }\n}\n@media (max-width: 960px) {\n  .gs-masthead-bar {\n    flex-wrap: wrap;\n    row-gap: 18px;\n  }\n  .gs-brand {\n    font-size: 19px;\n  }\n  .gs-ledger span:nth-child(2) {\n    display: none;\n  }\n}\n@media (max-width: 420px) {\n  .gs-nav a {\n    font-size: 10px;\n    letter-spacing: 0.1em;\n  }\n  .gs-ledger span:nth-child(4) {\n    display: none;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  html:has(.gs-masthead) *,\n  html:has(.gs-masthead) {\n    transition: none !important;\n  }\n}';

// src/components/styles/home.scss
var home_default = '@charset "UTF-8";\nbody:has(.gs-home) #quartz-root {\n  max-width: none !important;\n  padding: 0;\n}\nbody:has(.gs-home) #quartz-body {\n  padding: 0;\n}\nbody:has(.gs-home) .center.minimal {\n  margin: 0;\n  padding: 0;\n  width: 100%;\n}\nbody:has(.gs-home) #quartz-root > footer,\nbody:has(.gs-home) #quartz-body > footer {\n  display: none;\n}\n\n.gs-home {\n  --gs-measure: 1440px;\n  --gs-home-gutter: clamp(20px, 4vw, 64px);\n  --gs-signal: var(--gs-carrot-ink);\n  --gs-sans: var(--bodyFont, "DM Sans"), system-ui, sans-serif;\n  --gs-section: clamp(88px, 13vh, 168px);\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  min-height: 100vh;\n  min-height: 100svh;\n  overflow: clip;\n  color: var(--gs-ink);\n  font-family: var(--gs-sans);\n  isolation: isolate;\n}\n.gs-home *,\n.gs-home *::before,\n.gs-home *::after {\n  box-sizing: border-box;\n}\n.gs-home :is(p, li, dd, dt, h2, h3) {\n  color: inherit !important;\n}\n.gs-home p {\n  margin: 0;\n}\n.gs-home a {\n  color: inherit !important;\n  font-weight: inherit !important;\n  text-decoration: none;\n}\n.gs-home :is(a, button):focus-visible {\n  outline: 1px solid var(--gs-ink);\n  outline-offset: 4px;\n}\n\n.gs-landing-bar {\n  position: relative;\n  z-index: 3;\n  display: flex;\n  align-items: center;\n  gap: clamp(20px, 3vw, 48px);\n  width: min(100% - 2 * var(--gs-home-gutter), var(--gs-measure));\n  height: 56px;\n  margin-inline: auto;\n  padding: 0;\n  border-bottom: 1px solid var(--gs-rule);\n}\n.gs-landing-bar .gs-nav a::after {\n  height: 1px;\n  background: var(--gs-ink);\n}\n.gs-landing-bar .gs-motto {\n  margin: 0 0 0 auto;\n  color: var(--gs-graphite) !important;\n  white-space: nowrap;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n.gs-landing-bar .gs-theme-toggle {\n  margin: 0 -6px 0 0;\n}\n\n.gs-doc {\n  flex: 1;\n  width: min(100% - 2 * var(--gs-home-gutter), var(--gs-measure));\n  margin-inline: auto;\n}\n\n.gs-front {\n  display: grid;\n  grid-template-columns: minmax(0, 21fr) minmax(0, 19fr) 56px;\n  gap: clamp(28px, 4vw, 72px);\n  align-items: start;\n  --gs-front-top: clamp(12px, 1.6vh, 20px);\n  --gs-front-bottom: clamp(16px, 2vh, 24px);\n  padding-block: var(--gs-front-top) var(--gs-front-bottom);\n}\n\n.gs-strip {\n  align-self: stretch;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  margin-block: calc(-1 * var(--gs-front-top)) calc(-1 * var(--gs-front-bottom));\n  color: color-mix(in oklab, var(--gs-ink) 60%, transparent);\n}\n.gs-strip svg {\n  flex: none;\n  display: block;\n  width: calc(100% + 16px);\n  height: auto;\n  overflow: visible;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1;\n  vector-effect: non-scaling-stroke;\n}\n.gs-strip svg * {\n  vector-effect: non-scaling-stroke;\n}\n\n.gs-strip-shaft {\n  position: relative;\n  flex: 1;\n  width: calc((100% + 16px) * 52 / 72);\n  border-inline: 1px solid currentColor;\n}\n.gs-strip-shaft::before {\n  content: "";\n  position: absolute;\n  inset: 0 3px;\n  background: color-mix(in oklab, var(--gs-ink) 78%, transparent);\n  mask: url("/static/art/strip-ink.png") center top/100% 330px repeat-y;\n  image-rendering: pixelated;\n  transform: scaleX(-1);\n  opacity: 0.6;\n}\nhtml[saved-theme=dark] .gs-strip-shaft::before {\n  mask-image: url("/static/art/strip-light.png");\n}\n\n.gs-front-copy {\n  container-type: inline-size;\n  padding-top: 8px;\n  animation: gs-rise 1.1s var(--gs-ease) 0.05s both;\n}\n\n.gs-lockup {\n  display: flex;\n  align-items: center;\n  gap: clamp(12px, 1.4vw, 20px);\n  margin: 0 !important;\n  font-size: clamp(64px, 6.4vw, 92px) !important;\n  line-height: 0;\n}\n.gs-lockup .gs-glyph {\n  height: 1em;\n  transform: none;\n}\n.gs-lockup .gs-wordstack-svg {\n  display: block;\n  width: auto;\n  height: 0.78em;\n  overflow: visible;\n}\n\n.gs-headline {\n  margin-top: clamp(28px, 4vh, 44px) !important;\n  font: 400 clamp(30px, 7.4cqi, 48px)/1.04 var(--gs-serif);\n  letter-spacing: -0.005em;\n  line-height: 1.04 !important;\n  text-wrap: balance;\n}\n.gs-headline::after {\n  content: "";\n  display: block;\n  width: 48px;\n  height: 1px;\n  margin-top: clamp(22px, 3vh, 32px);\n  background: var(--gs-ink);\n}\n\n.gs-lede {\n  max-width: 50ch;\n  margin-top: clamp(24px, 3.4vh, 32px) !important;\n  font-size: 17px;\n  line-height: 1.65 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n\n.gs-front-links {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 14px 32px;\n  margin-top: clamp(36px, 5vh, 52px);\n}\n.gs-front-links a {\n  padding-bottom: 6px;\n  border-bottom: 1px solid var(--gs-rule);\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  transition: border-color 0.3s var(--gs-ease);\n}\n.gs-front-links a:hover {\n  border-color: var(--gs-ink);\n}\n\n.gs-frontis {\n  position: relative;\n  margin: 0;\n  animation: gs-rise 1.3s var(--gs-ease) 0.2s both;\n}\n.gs-frontis figcaption {\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr);\n  gap: 16px;\n  max-width: 62ch;\n  margin: 12px 0 0 auto;\n  padding-top: 14px;\n  border-top: 1px solid var(--gs-rule);\n  font: 400 15px/1.5 var(--gs-serif);\n  color: var(--gs-graphite);\n}\n.gs-frontis figcaption em {\n  color: var(--gs-ink);\n}\n\n.gs-fig-no {\n  color: var(--gs-signal-text) !important;\n  white-space: nowrap;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 2.1;\n}\n\n.gs-specimen-svg {\n  display: block;\n  width: 100%;\n  height: auto;\n  overflow: visible;\n}\n.gs-specimen-svg :is(path, ellipse, circle) {\n  fill: none;\n  stroke: var(--gs-ink);\n  stroke-width: 1;\n}\n.gs-specimen-svg .gs-sp-thin,\n.gs-specimen-svg .gs-sp-hatch {\n  stroke-width: 0.55;\n}\n.gs-specimen-svg .gs-sp-hatch {\n  stroke: color-mix(in srgb, var(--gs-ink) 78%, var(--gs-paper));\n}\n.gs-specimen-svg .gs-sp-guide,\n.gs-specimen-svg .gs-sp-guide path {\n  stroke: var(--gs-guide);\n  stroke-width: 0.6;\n  stroke-dasharray: 3 4;\n}\n.gs-specimen-svg .gs-sp-foot ellipse {\n  stroke: var(--gs-graphite);\n  stroke-width: 0.55;\n  stroke-dasharray: 2 2.5;\n}\n.gs-specimen-svg .gs-sp-stipple,\n.gs-specimen-svg .gs-sp-bead {\n  stroke-linecap: round;\n  stroke-width: 1.3;\n}\n.gs-specimen-svg .gs-sp-bead {\n  stroke-width: 2.3;\n}\n.gs-specimen-svg .gs-sp-filament {\n  stroke-width: 0.6;\n}\n.gs-specimen-svg .gs-sp-net circle {\n  fill: var(--gs-paper);\n  stroke-width: 0.9;\n}\n.gs-specimen-svg .gs-sp-leader {\n  stroke-width: 0.7;\n}\n.gs-specimen-svg .gs-sp-leader circle {\n  fill: var(--gs-ink);\n  stroke: none;\n}\n.gs-specimen-svg .gs-sp-dim {\n  stroke-width: 0.8;\n}\n.gs-specimen-svg text {\n  fill: var(--gs-ink) !important;\n  stroke: none;\n}\n.gs-specimen-svg tspan {\n  fill: var(--gs-ink);\n}\n.gs-specimen-svg .gs-sp-label text {\n  font: 400 16px var(--gs-serif);\n  paint-order: stroke;\n  stroke: var(--gs-paper);\n  stroke-width: 6px;\n  stroke-linejoin: round;\n}\n.gs-specimen-svg .gs-sp-num text {\n  font: 400 12px var(--gs-mono);\n  letter-spacing: 0.08em;\n}\n.gs-specimen-svg .gs-sp-energy path {\n  stroke: var(--gs-signal);\n  stroke-linecap: round;\n  stroke-dasharray: var(--dash) 4000;\n  stroke-dashoffset: var(--dash);\n  animation: gs-energy var(--period) linear calc(var(--assembled) + var(--delay)) infinite both;\n}\n.gs-specimen-svg .gs-sp-glow path {\n  --dash: 22;\n  stroke-width: 3;\n  opacity: 0.16;\n}\n.gs-specimen-svg .gs-sp-core path {\n  --dash: 12;\n  stroke-width: 0.9;\n  opacity: 0.6;\n}\n.gs-specimen-svg .gs-sp-flare circle,\n.gs-specimen-svg .gs-sp-source ellipse {\n  fill: none;\n  stroke: var(--gs-signal);\n  stroke-width: 0.7;\n  opacity: 0;\n  transform-box: fill-box;\n  transform-origin: center;\n  animation: gs-flare var(--period) var(--gs-ease) calc(var(--assembled) + var(--delay)) infinite;\n}\n.gs-specimen-svg .gs-sp-source ellipse {\n  animation-name: gs-source;\n}\n.gs-specimen-svg {\n  --hop-step: 0.17s;\n  --assembled: calc(0.9s + var(--hops) * var(--hop-step) + 0.6s);\n}\n.gs-specimen-svg .gs-sp-grow {\n  animation: gs-assemble 0.9s var(--gs-ease) calc(0.6s + var(--hop) * var(--hop-step)) both;\n}\n.gs-specimen-svg .gs-sp-particle {\n  transform-box: fill-box;\n  transform-origin: center;\n  animation-name: gs-settle;\n}\n.gs-specimen-svg .gs-sp-foot {\n  animation: gs-assemble 0.9s var(--gs-ease) 0.4s both;\n}\n\n@keyframes gs-assemble {\n  from {\n    opacity: 0;\n  }\n}\n@keyframes gs-settle {\n  from {\n    opacity: 0;\n    transform: scale(0.55);\n  }\n}\n@keyframes gs-energy {\n  from {\n    stroke-dashoffset: calc(var(--dash) * 1px);\n  }\n  to {\n    stroke-dashoffset: calc((var(--dash) - var(--travel)) * 1px);\n  }\n}\n@keyframes gs-flare {\n  0% {\n    opacity: 0.45;\n    transform: scale(1);\n  }\n  5% {\n    opacity: 0;\n    transform: scale(1.35);\n  }\n  100% {\n    opacity: 0;\n    transform: scale(1.35);\n  }\n}\n@keyframes gs-source {\n  0% {\n    opacity: 0.3;\n    transform: scale(0.6);\n  }\n  8% {\n    opacity: 0;\n    transform: scale(1.25);\n  }\n  100% {\n    opacity: 0;\n    transform: scale(1.25);\n  }\n}\n.gs-define {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);\n  align-items: stretch;\n  border-block: 1px solid var(--gs-rule);\n}\n.gs-define > * {\n  --gs-cell-l: clamp(20px, 3vw, 48px);\n  --gs-cell-r: clamp(20px, 3vw, 48px);\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  padding: calc(clamp(32px, 5vh, 48px) + 22px) var(--gs-cell-r) clamp(32px, 5vh, 48px) var(--gs-cell-l);\n}\n.gs-define > * + * {\n  border-left: 1px solid var(--gs-rule);\n}\n.gs-define > :first-child {\n  --gs-cell-l: 0px;\n}\n.gs-define > :last-child {\n  --gs-cell-r: 0px;\n}\n.gs-define > * > .gs-plate-tag {\n  top: 16px;\n}\n.gs-define > * > .gs-plate-tl {\n  left: var(--gs-cell-l);\n}\n.gs-define > .gs-define-fig > .gs-plate-tl {\n  color: var(--gs-signal-text);\n}\n.gs-define > * > .gs-plate-tr {\n  right: var(--gs-cell-r);\n}\n.gs-define > .gs-define-verse {\n  align-items: flex-start;\n}\n\n.gs-formula {\n  font: 400 clamp(22px, 2vw, 30px)/1 var(--gs-serif);\n  line-height: 1 !important;\n  white-space: nowrap;\n}\n.gs-formula > span {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.28em;\n}\n.gs-formula .gs-glyph {\n  height: 1.7em;\n  transform: none;\n}\n.gs-formula i {\n  font-style: italic;\n}\n\n.gs-formula-brace {\n  font-size: 2.3em;\n  font-weight: 300;\n  line-height: 1;\n  transform: translateY(-0.06em);\n}\n\n.gs-formula-bar {\n  align-self: stretch;\n  width: 1px;\n  margin-inline: 0.1em 0.2em;\n  background: var(--gs-ink);\n}\n\n.gs-legend {\n  display: grid;\n  gap: 4px;\n  margin: 28px 0 0;\n  font: 400 17px/1.35 var(--gs-serif);\n}\n.gs-legend div {\n  display: flex;\n  gap: 0.6em;\n}\n.gs-legend dt {\n  font-style: italic;\n  white-space: nowrap;\n}\n.gs-legend dt::after {\n  content: "\u2009=";\n  font-style: normal;\n}\n.gs-legend dd {\n  margin: 0;\n  color: var(--gs-graphite) !important;\n}\n\n.gs-venn {\n  display: block;\n  width: 216px;\n  max-width: 100%;\n  margin-inline: auto;\n  overflow: visible;\n}\n.gs-venn circle {\n  fill: none;\n  stroke: var(--gs-ink);\n  stroke-width: 0.9;\n}\n.gs-venn .gs-venn-core {\n  fill: url(#gs-venn-hatch);\n  stroke: none;\n}\n.gs-venn pattern path {\n  stroke: var(--gs-ink);\n  stroke-width: 0.8;\n}\n.gs-venn text {\n  fill: var(--gs-ink) !important;\n  font: italic 400 20px var(--gs-serif);\n}\n\n.gs-formula-cap {\n  display: inline-flex;\n  align-items: center;\n  gap: inherit;\n  transition: color 0.2s ease;\n}\n\n.gs-legend [data-set] {\n  transition: color 0.2s ease;\n}\n\n.gs-venn .gs-venn-ring {\n  pointer-events: stroke;\n  transition: stroke 0.2s ease, stroke-width 0.2s ease;\n}\n.gs-venn .gs-venn-core {\n  pointer-events: fill;\n}\n.gs-venn text,\n.gs-venn pattern path {\n  transition: fill 0.2s ease, stroke 0.2s ease;\n}\n\n.gs-define:is(:has(.gs-legend [data-set=p]:hover),\n:has(.gs-venn-ring[data-set=p]:hover)) .gs-legend [data-set=p] {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-legend [data-set=p]:hover),\n:has(.gs-venn-ring[data-set=p]:hover)) .gs-venn-ring[data-set=p] {\n  stroke: var(--gs-signal);\n  stroke-width: 1.4;\n}\n.gs-define:is(:has(.gs-legend [data-set=p]:hover),\n:has(.gs-venn-ring[data-set=p]:hover)) .gs-venn text[data-set=p] {\n  fill: var(--gs-signal) !important;\n}\n\n.gs-define:is(:has(.gs-legend [data-set=u]:hover),\n:has(.gs-venn-ring[data-set=u]:hover)) .gs-legend [data-set=u] {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-legend [data-set=u]:hover),\n:has(.gs-venn-ring[data-set=u]:hover)) .gs-venn-ring[data-set=u] {\n  stroke: var(--gs-signal);\n  stroke-width: 1.4;\n}\n.gs-define:is(:has(.gs-legend [data-set=u]:hover),\n:has(.gs-venn-ring[data-set=u]:hover)) .gs-venn text[data-set=u] {\n  fill: var(--gs-signal) !important;\n}\n\n.gs-define:is(:has(.gs-legend [data-set=a]:hover),\n:has(.gs-venn-ring[data-set=a]:hover)) .gs-legend [data-set=a] {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-legend [data-set=a]:hover),\n:has(.gs-venn-ring[data-set=a]:hover)) .gs-venn-ring[data-set=a] {\n  stroke: var(--gs-signal);\n  stroke-width: 1.4;\n}\n.gs-define:is(:has(.gs-legend [data-set=a]:hover),\n:has(.gs-venn-ring[data-set=a]:hover)) .gs-venn text[data-set=a] {\n  fill: var(--gs-signal) !important;\n}\n\n.gs-define:is(:has(.gs-venn-core:hover), :has(.gs-formula-cap:hover)) .gs-formula-cap {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-venn-core:hover), :has(.gs-formula-cap:hover)) .gs-venn pattern path {\n  stroke: var(--gs-signal);\n}\n\n.gs-venn.is-armed .gs-venn-ring {\n  stroke-dasharray: 352;\n  stroke-dashoffset: 352;\n}\n.gs-venn.is-armed text,\n.gs-venn.is-armed .gs-venn-core {\n  opacity: 0;\n}\n.gs-venn.is-armed [data-set=p] {\n  --gs-ring-delay: 0s;\n}\n.gs-venn.is-armed [data-set=u] {\n  --gs-ring-delay: 0.5s;\n}\n.gs-venn.is-armed [data-set=a] {\n  --gs-ring-delay: 1s;\n}\n.gs-venn.is-armed.is-in .gs-venn-ring {\n  stroke-dashoffset: 0;\n  transition: stroke-dashoffset 1s cubic-bezier(0.65, 0, 0.35, 1) var(--gs-ring-delay), stroke 0.2s ease, stroke-width 0.2s ease;\n}\n.gs-venn.is-armed.is-in text {\n  opacity: 1;\n  transition: opacity 0.6s ease calc(var(--gs-ring-delay) + 0.5s), fill 0.2s;\n}\n.gs-venn.is-armed.is-in .gs-venn-core {\n  opacity: 1;\n  transition: opacity 0.8s ease 2s;\n}\n\n.gs-poem {\n  display: block;\n  padding: 0;\n  border: 0;\n  background: none;\n  color: inherit;\n  font: 400 clamp(17px, 1.35vw, 21px)/1.35 var(--gs-serif);\n  text-align: left;\n  cursor: pointer;\n}\n.gs-poem .gs-poem-verse {\n  display: block;\n  white-space: nowrap;\n}\n.gs-poem .tc-layer {\n  white-space: nowrap;\n}\n.gs-poem .gs-poem-verse + .gs-poem-verse {\n  margin-top: 0.4em;\n}\n.gs-poem .gs-poem-cite {\n  display: block;\n  margin-top: 16px;\n  color: var(--gs-graphite);\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n.gs-poem .gs-poem-cite cite {\n  font-style: normal;\n}\n.gs-poem .gs-poem-hint {\n  display: block;\n  margin-top: 8px;\n  color: var(--gs-graphite);\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  opacity: 0;\n  transition: opacity 0.4s var(--gs-ease);\n}\n.gs-poem:is(:hover, :focus-visible) .gs-poem-hint {\n  opacity: 1;\n}\n\n.gs-section {\n  padding-top: var(--gs-section);\n  scroll-margin-top: 0;\n}\n\n.gs-section + .gs-section {\n  margin-top: 0;\n}\n\n.gs-section-head {\n  display: grid;\n  grid-template-columns: minmax(0, 3fr) minmax(0, 6fr) minmax(0, 3fr);\n  column-gap: clamp(24px, 3vw, 48px);\n  margin-bottom: clamp(48px, 8vh, 88px);\n}\n.gs-section-head h2 {\n  grid-column: 2/-1;\n  max-width: 20ch;\n  margin: 0 !important;\n  font: 400 clamp(36px, 4vw, 60px)/1.04 var(--gs-serif) !important;\n  letter-spacing: -0.01em;\n  text-wrap: balance;\n}\n\n.gs-section-no {\n  grid-row: 1;\n  padding-top: 0.9em;\n  border-top: 1px solid var(--gs-carrot-ink);\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 1.4 !important;\n  align-self: start;\n  margin-top: 0.6em !important;\n}\n\n.gs-section-body {\n  grid-column: 2/-1;\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 24px clamp(24px, 3vw, 48px);\n  max-width: 900px;\n  margin-top: clamp(28px, 4vh, 40px);\n}\n.gs-section-body p {\n  font-size: 16.5px;\n  line-height: 1.65 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n\n.gs-note {\n  margin-top: 28px !important;\n  color: var(--gs-graphite) !important;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 1.7 !important;\n  letter-spacing: 0.08em;\n}\n.gs-note a {\n  border-bottom: 1px solid var(--gs-rule);\n}\n\n.gs-statement {\n  display: grid;\n  grid-template-columns: minmax(0, 3fr) minmax(0, 6fr) minmax(0, 3fr);\n  column-gap: clamp(24px, 3vw, 48px);\n  padding-top: var(--gs-section);\n}\n.gs-statement .gs-section-no {\n  grid-column: 1;\n}\n\n.gs-statement-text {\n  grid-column: 2/-1;\n  max-width: 31ch;\n  font: 400 clamp(30px, 3.3vw, 50px)/1.14 var(--gs-serif);\n  line-height: 1.14 !important;\n  letter-spacing: -0.012em;\n  text-wrap: pretty;\n}\n.gs-statement-text span {\n  color: color-mix(in srgb, var(--gs-ink) 42%, var(--gs-paper));\n}\n.gs-statement-text .gs-ink-word {\n  font-style: normal;\n  color: color-mix(in srgb, var(--gs-ink) var(--ink, 42%), var(--gs-paper));\n}\n\n.gs-ladder-key,\n.gs-programme > li {\n  display: grid;\n  grid-template-columns: minmax(0, 3fr) minmax(0, 6fr) minmax(0, 3fr);\n  column-gap: clamp(24px, 3vw, 48px);\n}\n\n.gs-ladder-key {\n  align-items: end;\n  padding-bottom: 14px;\n}\n.gs-ladder-key ol {\n  grid-column: 3;\n  display: grid;\n  grid-template-columns: repeat(5, minmax(0, 1fr));\n  gap: 4px;\n  align-items: stretch;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.gs-ladder-key li {\n  position: relative;\n  padding-top: 76px;\n  margin: 0;\n  line-height: 1 !important;\n}\n.gs-ladder-key span {\n  position: absolute;\n  left: 2px;\n  bottom: 18px;\n  white-space: nowrap;\n  transform: rotate(-45deg);\n  transform-origin: 0 100%;\n  color: var(--gs-graphite);\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 1;\n}\n.gs-ladder-key b {\n  display: block;\n  font: 400 10px/1 var(--gs-mono);\n  color: var(--gs-signal-text) !important;\n}\n\n.gs-programme {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  border-bottom: 1px solid var(--gs-rule);\n}\n.gs-programme > li {\n  margin: 0;\n  padding-block: clamp(26px, 4vh, 36px);\n  border-top: 1px solid var(--gs-rule);\n  line-height: inherit !important;\n}\n.gs-programme > li:first-child {\n  border-top-color: var(--gs-ink);\n}\n\n.gs-programme-id {\n  color: var(--gs-signal-text) !important;\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  padding-top: 0.5em;\n}\n\n.gs-programme-text h3 {\n  margin: 0 !important;\n  font: 500 clamp(22px, 1.8vw, 27px)/1.15 var(--gs-serif) !important;\n}\n.gs-programme-text p {\n  max-width: 60ch;\n  margin-top: 10px !important;\n  font-size: 16px;\n  line-height: 1.6 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n\n.gs-programme-next {\n  font-size: 14.5px !important;\n  color: var(--gs-graphite) !important;\n}\n.gs-programme-next span {\n  margin-right: 10px;\n  color: var(--gs-signal-text) !important;\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n\n.gs-programme-stage {\n  padding-top: 0.55em;\n}\n\n.gs-rungs {\n  display: grid;\n  grid-template-columns: repeat(5, minmax(0, 1fr));\n  gap: 4px;\n}\n.gs-rungs i {\n  height: 12px;\n  border: 1px solid var(--gs-rule);\n}\n.gs-rungs .is-reached {\n  border-color: var(--gs-ink);\n  background: var(--gs-ink);\n}\n.gs-rungs .is-next {\n  border: 1px dashed var(--gs-ink);\n}\n\n.gs-programme-rung {\n  display: block;\n  margin-top: 10px;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n\n.gs-programme.is-armed > li {\n  opacity: 0;\n  transform: translateY(22px);\n  transition: opacity 0.9s cubic-bezier(0.33, 0, 0.2, 1) var(--gs-in-delay, 0ms), transform 1.2s cubic-bezier(0.22, 1, 0.36, 1) var(--gs-in-delay, 0ms);\n}\n.gs-programme.is-armed .gs-rungs i {\n  opacity: 0.15;\n  transition: opacity 0.45s ease calc(var(--gs-in-delay, 0ms) + 600ms + var(--gs-rung, 0) * 90ms);\n}\n.gs-programme.is-armed.is-in > li {\n  opacity: 1;\n  transform: none;\n}\n.gs-programme.is-armed.is-in .gs-rungs i {\n  opacity: 1;\n}\n\n.gs-bench {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr) 40px minmax(0, 1fr);\n  align-items: start;\n  container-type: inline-size;\n}\n.gs-bench .gs-plate {\n  --gs-steel: color-mix(in srgb, var(--gs-ink) 3.5%, var(--gs-paper));\n  border: 1px solid var(--gs-rule);\n}\n\n.gs-bench.is-armed > .gs-bench-fig {\n  opacity: 0;\n  transform: translateY(28px);\n  transition: opacity 0.9s cubic-bezier(0.33, 0, 0.2, 1) var(--gs-in-delay, 0ms), transform 1.2s cubic-bezier(0.22, 1, 0.36, 1) var(--gs-in-delay, 0ms);\n}\n.gs-bench.is-armed > .gs-bench-arrow {\n  opacity: 0;\n  transition: opacity 0.6s ease calc(var(--gs-in-delay, 0ms) + 200ms);\n}\n.gs-bench.is-armed.is-in > * {\n  opacity: 1;\n  transform: none;\n}\n\n.gs-bench-arrow {\n  position: relative;\n  align-self: start;\n  margin-top: calc((100cqw - 80px) / 3 * 0.4);\n  height: 1px;\n  margin-inline: 8px;\n  background: var(--gs-ink);\n}\n.gs-bench-arrow::after {\n  content: "";\n  position: absolute;\n  right: 0;\n  top: 50%;\n  width: 6px;\n  height: 7px;\n  transform: translateY(-50%);\n  background: var(--gs-ink);\n  clip-path: polygon(0 0, 100% 50%, 0 100%);\n}\n\n.gs-caption {\n  max-width: 44ch;\n  margin-top: 18px !important;\n  font: 400 16px/1.5 var(--gs-serif);\n  line-height: 1.5 !important;\n  color: var(--gs-graphite) !important;\n}\n.gs-caption b {\n  font-weight: 600;\n  color: var(--gs-ink);\n}\n.gs-caption .gs-fig-no {\n  margin-right: 6px;\n}\n\n.gs-letters {\n  padding-bottom: var(--gs-section);\n}\n.gs-letters .gs-section-head h2 {\n  grid-column: 1/-1;\n  grid-row: 1;\n  justify-self: center;\n  text-align: center;\n}\n\n.gs-letters .gs-section-head {\n  margin-bottom: clamp(24px, 3.4vh, 40px);\n}\n\n.gs-portico {\n  --gs-pediment: clamp(56px, 6.4vw, 104px);\n  display: grid;\n  grid-template-columns: 72px minmax(0, 1fr) 72px;\n  grid-template-rows: auto auto;\n  border-bottom: 1px solid var(--gs-rule);\n}\n.gs-portico > .gs-columns {\n  grid-column: 2;\n  grid-row: 2;\n  align-self: stretch;\n  padding-block: clamp(32px, 5vh, 56px) clamp(28px, 4vh, 48px);\n  border-top: 0;\n}\n.gs-portico > .gs-columns > div:nth-child(n) {\n  padding-inline: clamp(20px, 2.6vw, 40px);\n}\n\n.gs-portico-roof {\n  grid-column: 1/-1;\n  grid-row: 1;\n  position: relative;\n  color: color-mix(in oklab, var(--gs-ink) 60%, transparent);\n}\n\n.gs-portico-pediment {\n  display: block;\n  width: 100%;\n  height: var(--gs-pediment);\n  overflow: visible;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1;\n}\n.gs-portico-pediment path {\n  vector-effect: non-scaling-stroke;\n}\n\n.gs-portico-tympanum {\n  position: absolute;\n  inset: 0 0 auto;\n  height: var(--gs-pediment);\n  clip-path: polygon(4.4% 100%, 50% 12%, 95.6% 100%);\n  background: color-mix(in oklab, var(--gs-ink) 78%, transparent);\n  mask: url("/static/art/roof-ink.png") center bottom/330px 56px repeat;\n  image-rendering: pixelated;\n  opacity: 0.6;\n}\nhtml[saved-theme=dark] .gs-portico-tympanum {\n  mask-image: url("/static/art/roof-light.png");\n}\n\n.gs-portico-beam {\n  position: relative;\n  display: block;\n  height: 26px;\n  border-block: 1px solid currentColor;\n}\n.gs-portico-beam::before, .gs-portico-beam::after {\n  content: "";\n  position: absolute;\n  inset-inline: 0;\n}\n.gs-portico-beam::before {\n  top: 4px;\n  height: 7px;\n  background: repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 12px);\n  border-bottom: 1px solid currentColor;\n}\n.gs-portico-beam::after {\n  bottom: 5px;\n  border-top: 1px solid currentColor;\n}\n\n.gs-portico > .gs-portico-col {\n  grid-row: 2;\n  grid-column: 3;\n  justify-self: center;\n  width: 56px;\n  margin-block: 0;\n}\n\n.gs-portico > .gs-portico-col-l {\n  grid-column: 1;\n}\n.gs-portico > .gs-portico-col-l .gs-strip-shaft::before {\n  transform: none;\n}\n\n.gs-columns {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  border-top: 1px solid var(--gs-ink);\n}\n.gs-columns > div {\n  display: flex;\n  flex-direction: column;\n  padding: 28px clamp(20px, 2.6vw, 40px) 8px;\n}\n.gs-columns > div:first-child {\n  padding-left: 0;\n}\n.gs-columns > div + div {\n  border-left: 1px solid var(--gs-rule);\n}\n.gs-columns h3 {\n  margin: 0 0 14px !important;\n  font: 500 26px/1.1 var(--gs-serif) !important;\n}\n.gs-columns p {\n  max-width: 40ch;\n  font-size: 16px;\n  line-height: 1.6 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n.gs-columns .gs-links {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px 28px;\n  margin-top: auto !important;\n  padding-top: 28px;\n}\n.gs-columns .gs-links a {\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--gs-rule);\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  transition: border-color 0.3s var(--gs-ease);\n}\n.gs-columns .gs-links a:hover {\n  border-color: var(--gs-ink);\n}\n\n.gs-write {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  text-align: center;\n  width: fit-content;\n  max-width: 100%;\n  margin: clamp(88px, 13vh, 160px) auto 0;\n}\n.gs-write a {\n  padding-bottom: 0.08em;\n  font: 400 clamp(40px, 5.4vw, 84px)/1 var(--gs-serif);\n  letter-spacing: -0.015em;\n  background: linear-gradient(var(--gs-ink), var(--gs-ink)) 0 100%/0 1px no-repeat, linear-gradient(var(--gs-rule), var(--gs-rule)) 0 100%/100% 1px no-repeat;\n  transition: background-size 0.6s var(--gs-ease);\n}\n.gs-write a .gs-write-icon {\n  width: 0.62em;\n  height: 0.62em;\n  margin-left: 0.12em;\n  vertical-align: 0.02em;\n  overflow: visible;\n  transform-origin: 50% 60%;\n}\n.gs-write a:is(:hover, :focus-visible) {\n  background-size: 100% 1px, 100% 1px;\n}\n.gs-write .gs-write-who {\n  margin-top: 24px !important;\n  color: var(--gs-graphite) !important;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n.gs-write .gs-write-rule {\n  align-self: stretch;\n  height: 1px;\n  margin: 22px 0 0;\n  border: 0;\n  background: var(--gs-rule);\n}\n.gs-write .gs-write-note {\n  margin-top: 20px !important;\n  font-size: 14px;\n  color: var(--gs-graphite) !important;\n}\n\n.gs-home .gs-sheet-footer-inner {\n  width: min(100% - 2 * var(--gs-home-gutter), var(--gs-measure));\n}\n\n@keyframes gs-rise {\n  from {\n    opacity: 0;\n    transform: translateY(8px);\n  }\n}\n@media (max-width: 1180px) {\n  .gs-landing-bar .gs-motto {\n    display: none;\n  }\n  .gs-landing-bar .gs-theme-toggle {\n    margin-left: auto;\n  }\n  .gs-define {\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  }\n  .gs-define > :nth-child(2) {\n    display: none;\n  }\n}\n@media (max-width: 1020px) {\n  .gs-front {\n    grid-template-columns: minmax(0, 1fr) 40px;\n  }\n  .gs-strip {\n    grid-column: 2;\n    grid-row: 1/span 2;\n  }\n  .gs-strip-shaft::before {\n    mask-size: 100% 236px;\n  }\n  .gs-front-copy,\n  .gs-frontis {\n    grid-column: 1;\n  }\n  .gs-section-head,\n  .gs-ladder-key,\n  .gs-programme > li,\n  .gs-statement,\n  .gs-statement-text {\n    grid-column: 1;\n  }\n  .gs-section-head,\n  .gs-statement,\n  .gs-programme > li {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-statement .gs-section-no {\n    justify-self: start;\n    margin-bottom: 28px !important;\n  }\n  .gs-section-head h2,\n  .gs-section-body {\n    grid-column: 1;\n  }\n  .gs-section-no {\n    justify-self: start;\n    margin-bottom: 28px !important;\n  }\n  .gs-section-head h2 {\n    grid-row: 2;\n  }\n  .gs-section-body {\n    grid-row: 3;\n  }\n  .gs-ladder-key {\n    display: none;\n  }\n  .gs-programme > li {\n    row-gap: 14px;\n  }\n  .gs-programme-stage {\n    max-width: 320px;\n  }\n  .gs-bench {\n    grid-template-columns: minmax(0, 1fr);\n    row-gap: 48px;\n  }\n  .gs-bench-arrow {\n    display: none;\n  }\n}\n@media (max-width: 860px) {\n  .gs-landing-bar .gs-nav {\n    flex: 1;\n    min-width: 0;\n    gap: 20px;\n    overflow-x: auto;\n  }\n  .gs-define {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-define > * {\n    --gs-cell-l: 0px;\n    --gs-cell-r: 0px;\n  }\n  .gs-define > * + * {\n    border-left: 0;\n    border-top: 1px solid var(--gs-rule);\n  }\n  .gs-section-body {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-columns {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-columns > div {\n    padding-inline: 0;\n    padding-bottom: 28px;\n  }\n  .gs-columns > div + div {\n    border-left: 0;\n    border-top: 1px solid var(--gs-rule);\n  }\n}\n@media (max-width: 620px) {\n  .gs-front {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-portico {\n    grid-template-columns: 0 minmax(0, 1fr) 0;\n  }\n  .gs-portico > .gs-columns > div:nth-child(n) {\n    padding-inline: 0;\n  }\n  .gs-strip {\n    display: none;\n  }\n  .gs-frontis {\n    grid-column: 1;\n  }\n  .gs-specimen-svg :is(.gs-sp-label, .gs-sp-leader, .gs-sp-num) {\n    display: none;\n  }\n  .gs-formula {\n    font-size: 19px;\n  }\n  .gs-poem .gs-poem-verse,\n  .gs-poem .tc-layer {\n    white-space: normal;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .gs-home * {\n    animation: none !important;\n  }\n  .gs-specimen-svg :is(.gs-sp-glow, .gs-sp-flare, .gs-sp-source) {\n    display: none;\n  }\n  .gs-specimen-svg .gs-sp-core path {\n    display: none;\n  }\n  .gs-specimen-svg .gs-sp-core path.gs-sp-main {\n    display: inline;\n    stroke-width: 1.2;\n    stroke-dasharray: none;\n    stroke-dashoffset: 0;\n  }\n}\nhtml:has(.gs-masthead) .gs-arrow {\n  color: var(--gs-carrot-ink);\n}';

// src/components/scripts/theme.inline.ts
var theme_inline_default = 'var a=document.documentElement,d=window.matchMedia("(prefers-color-scheme: dark)"),c=()=>{try{let e=localStorage.getItem("theme");return e==="light"||e==="dark"?e:null}catch{return null}},r=()=>a.getAttribute("saved-theme")==="dark"?"dark":"light",l=e=>{document.body?.classList.remove("theme-dark","theme-light"),document.body?.classList.add(`theme-${e}`),document.querySelectorAll("[data-gs-theme-toggle]").forEach(t=>t.setAttribute("aria-pressed",String(e==="dark")))},s=0,o=(e,t)=>{if(a.classList.add("gs-theming"),window.clearTimeout(s),s=window.setTimeout(()=>a.classList.remove("gs-theming"),600),a.setAttribute("saved-theme",e),t)try{localStorage.setItem("theme",e)}catch{}l(e),document.dispatchEvent(new CustomEvent("themechange",{detail:{theme:e}}))};a.setAttribute("saved-theme",c()??(d.matches?"dark":"light"));document.addEventListener("nav",()=>{l(r());let e=()=>o(r()==="dark"?"light":"dark",!0),t=n=>{c()||o(n.matches?"dark":"light",!1)};document.querySelectorAll("[data-gs-theme-toggle]").forEach(n=>{n.addEventListener("click",e),window.addCleanup?.(()=>n.removeEventListener("click",e))}),d.addEventListener("change",t),window.addCleanup?.(()=>d.removeEventListener("change",t))});\n';

// src/components/scripts/poem.inline.ts
var poem_inline_default = 'var a={stagger:22,duration:520,blur:8};document.addEventListener("nav",()=>{let o=[...document.querySelectorAll(".gs-poem .gs-poem-line")],m=window.gsTextCycler;if(o.length===0)return;let n=o[0].closest(".gs-poem"),h=o.map(e=>e.textContent?.trim()??""),i=!1,l=[],g=()=>{l.forEach(clearTimeout),c(),i=!i,o.forEach((t,s)=>{t.style.visibility="",t.textContent=i?t.dataset.english??h[s]:h[s]}),n.lang=i?"en":"la";let e=`Lines after Lucretius, De rerum natura. Translate to ${i?"Latin":"English"}`;n.setAttribute("aria-label",e),n.title=i?"Translate to Latin":"Translate to English"};n.addEventListener("click",g),window.addCleanup?.(()=>n.removeEventListener("click",g));let r=n.cloneNode(!0),d=()=>{let e=n.parentElement;if(!e)return;let t=getComputedStyle(e),s=e.clientWidth-parseFloat(t.paddingLeft)-parseFloat(t.paddingRight);r.style.cssText="position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:max-content;animation:none",e.appendChild(r);let y=Math.min(r.getBoundingClientRect().width,s);r.remove(),n.style.width=`${Math.ceil(y)}px`},p=!0,c=()=>{p=!1,n.style.width="",window.removeEventListener("resize",d)};if(!m)return;d(),document.fonts?.ready.then(()=>p&&d()),window.addEventListener("resize",d),o.forEach(e=>e.style.visibility="hidden");let u=900,w=0;for(let e of o){let t=e.textContent??"";l.push(window.setTimeout(()=>{e.style.visibility="";let s=m.reveal(e,a);l.push(window.setTimeout(()=>e.textContent=t,s+60))},u)),w=u+Array.from(t).length*a.stagger+a.duration+60,u+=Math.round((Array.from(t).length*a.stagger+a.duration)*.42)}l.push(window.setTimeout(c,w+50)),window.addCleanup?.(()=>{l.forEach(clearTimeout),c(),o.forEach(e=>e.style.visibility="")})});\n';

// src/components/scripts/programme.inline.ts
var programme_inline_default = 'document.addEventListener("nav",()=>{let e=document.querySelector(".gs-programme");if(!e||e.classList.contains("is-armed")||window.matchMedia("(prefers-reduced-motion: reduce)").matches||e.getBoundingClientRect().top<window.innerHeight*.85)return;[...e.querySelectorAll(":scope > li")].forEach((t,s)=>{t.style.setProperty("--gs-in-delay",`${280+s*220}ms`),t.querySelectorAll(".gs-rungs i").forEach((r,i)=>{r.style.setProperty("--gs-rung",String(i))})}),e.classList.add("is-armed");let n=new IntersectionObserver(t=>{t.some(s=>s.isIntersecting)&&(n.disconnect(),e.classList.add("is-in"))},{rootMargin:"0px 0px -28% 0px"});n.observe(e),window.addCleanup?.(()=>n.disconnect())});\n';

// src/components/scripts/bench.inline.ts
var bench_inline_default = 'document.addEventListener("nav",()=>{let e=document.querySelector(".gs-bench");if(!e||e.classList.contains("is-armed")||window.matchMedia("(prefers-reduced-motion: reduce)").matches||e.getBoundingClientRect().top<window.innerHeight)return;let i=0;for(let s of e.children){let n=s;n.classList.contains("gs-bench-fig")&&i++,n.style.setProperty("--gs-in-delay",`${120+Math.max(0,i-1)*200}ms`)}e.classList.add("is-armed");let t=new IntersectionObserver(s=>{s.some(n=>n.isIntersecting)&&(t.disconnect(),e.classList.add("is-in"))},{threshold:.5});t.observe(e),window.addCleanup?.(()=>t.disconnect())});\n';

// src/components/scripts/venn.inline.ts
var venn_inline_default = 'document.addEventListener("nav",()=>{let e=document.querySelector(".gs-venn");if(!e||e.classList.contains("is-armed")||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;e.classList.add("is-armed");let s=e.querySelector(".gs-venn-ring");s&&getComputedStyle(s).strokeDashoffset;let n=new IntersectionObserver(t=>{t.some(r=>r.isIntersecting)&&(n.disconnect(),requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add("is-in"))))},{threshold:.5});n.observe(e),window.addCleanup?.(()=>n.disconnect())});\n';

// src/components/scripts/statement.inline.ts
var statement_inline_default = 'document.addEventListener("nav",()=>{let i=document.querySelector(".gs-statement-text");if(!i||i.classList.contains("is-armed")||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let a=[];for(let o of[...i.childNodes]){if(o.nodeType!==Node.TEXT_NODE)break;let r=document.createDocumentFragment();for(let e of(o.textContent??"").split(/(\\s+)/)){if(!e)continue;if(/^\\s+$/.test(e)){r.append(e);continue}let s=document.createElement("i");s.className="gs-ink-word",s.textContent=e,a.push(s),r.append(s)}o.replaceWith(r)}if(a.length===0)return;i.classList.add("is-armed");let t=0,n=0,d=()=>{n=0;let o=window.innerHeight,r=i.getBoundingClientRect().top,e=Math.min(1,Math.max(0,(.92*o-r)/((.92-.42)*o)));if(e<=t&&t>0)return;t=Math.max(t,e);let s=a.length+3-1;a.forEach((l,p)=>{let u=Math.min(1,Math.max(0,(t*s-p)/3));l.style.setProperty("--ink",`${(42+58*u).toFixed(1)}%`)}),t>=1&&m()},c=()=>{n||(n=requestAnimationFrame(d))},m=()=>{window.removeEventListener("scroll",c),window.removeEventListener("resize",c),n&&cancelAnimationFrame(n),n=0};window.addEventListener("scroll",c,{passive:!0}),window.addEventListener("resize",c),d(),window.addCleanup?.(m)});\n';

// src/components/scripts/send.inline.ts
var send_inline_default = 'var b=(e,r,t)=>[e[0]+(r[0]-e[0])*t,e[1]+(r[1]-e[1])*t],o=(e,r,t=[])=>{let i=[0,...t,1],m=[];for(let s=1;s<i.length;s++){let l=b(e,r,i[s-1]),a=b(e,r,i[s]);m.push(...b(l,a,.3333333333333333),...b(l,a,.6666666666666666),...a)}return m},c=(e,...r)=>[...e,...r.flat()],q=[.47,.83,.94],D=[.7],B=[.25],C=[.43,.57],L=[20,12],x=[14,18],F=[14,6],v=[21,3],G=[14,21.3],w=[10,14],I=[2.7,10],E=[c(L,o(L,x,q),o(x,L,D),o(L,F,B),o(F,L)),c([4,12],o([4,12],[20,12],C)),c([8,12],o([8,12],[16,12]))],O=[c(v,o(v,G,q),o(G,w,D),o(w,I,B),o(I,v)),c(w,o(w,v,C)),c([13,11],o([13,11],[18,6]))],H=[c([12,2],[16.418,2,20,5.582,20,10],[20,12.774,17.347,15.831,15,18],o([15,18],[15,21]),[15,21.552,14.552,22,14,22],o([14,22],[10,22]),[9.448,22,9,21.552,9,21],o([9,21],[9,18]),[6.653,15.831,4,12.774,4,10],[4,5.582,7.582,2,12,2]),c([10,14],[8.31,9.288,9.076,5.803,10,2.398],o([10,2.398],[14,2.398]),[15.19,6.265,15.469,10.133,14,14]),c([5.5,14],o([5.5,14],[18.5,14]))],f=(e=0)=>String(Math.round(e*1e3)/1e3),V=e=>{let r=`M${f(e[0])} ${f(e[1])}`;for(let t=2;t<e.length;t+=6)r+=`C${f(e[t])} ${f(e[t+1])} ${f(e[t+2])} ${f(e[t+3])} ${f(e[t+4])} ${f(e[t+5])}`;return r};var W=1500,X=520,z=55,ne=e=>{let t=e-1,i=1+(1.15+1)*t*t*t+1.15*t*t;return e<1?1-Math.pow(1-e,4)*.35-(1-i)*.65:1};document.addEventListener("nav",()=>{let e=document.querySelector(".gs-write a"),r=e?.querySelector(".gs-write-icon"),t=r?[...r.querySelectorAll("path")]:[];if(!e||!r||t.length!==3)return;let i=window.matchMedia("(prefers-reduced-motion: reduce)"),m=E.map(n=>n.slice()),s=E,l=0,a=!1,P=[],k,A=()=>t.forEach((n,u)=>n.setAttribute("d",V(m[u]))),K=(n,u=null)=>{if(n===s)return;if(s=n,cancelAnimationFrame(l),i.matches){n.forEach((h,S)=>m[S]=h.slice()),A();return}let Q=m.map(h=>h.slice()),Z=performance.now(),T=h=>{let S=!1;for(let d=0;d<3;d++){let $=Math.min(Math.max((h-Z-d*z)/X,0),1);$<1&&(S=!0);let _=ne($),M=Q[d],ee=n[d],te=m[d];for(let p=0;p<M.length;p++)te[p]=M[p]+(ee[p]-M[p])*_}A(),S&&(l=requestAnimationFrame(T))};l=requestAnimationFrame(T),u&&r.animate(u,{duration:X+2*z,easing:"ease-out"})},U=[{transform:"none"},{transform:"skewX(-10deg) scale(1.08, 0.9)",offset:.35},{transform:"skewX(3deg) scale(0.97, 1.03)",offset:.7},{transform:"none"}],Y=[{transform:"none"},{transform:"skewX(8deg) scale(0.92, 1.06)",offset:.35},{transform:"none"}],j=[{transform:"none"},{transform:"scale(0.82, 1.12)",offset:.3},{transform:"scale(1.1, 0.94)",offset:.65},{transform:"none"}],N=()=>e.matches(":hover")||e.matches(":focus-visible"),g=()=>!a&&K(O,U),y=()=>!a&&!N()&&K(E,Y),R=n=>{n.defaultPrevented||n.button!==0||n.metaKey||n.ctrlKey||n.shiftKey||n.altKey||i.matches||(n.preventDefault(),!a&&(a=!0,e.classList.add("is-sending"),K(H,j),k=r.animate([{transform:"translate(0, 0) rotate(0)",opacity:1},{transform:"translate(0, -0.04em) rotate(-3deg)",opacity:1,offset:.18},{transform:"translate(0.06em, -0.6em) rotate(4deg) scale(0.9)",opacity:1,offset:.55},{transform:"translate(0.02em, -1.5em) rotate(-2deg) scale(0.7)",opacity:0}],{duration:W-480,delay:480,easing:"cubic-bezier(0.45, 0, 0.7, 1)",fill:"forwards"}),P.push(window.setTimeout(()=>{window.location.href=e.href,P.push(window.setTimeout(J,800))},W))))},J=()=>{a=!1,e.classList.remove("is-sending"),cancelAnimationFrame(l),k?.cancel(),s=N()?O:E,s.forEach((n,u)=>m[u]=n.slice()),A(),r.animate([{transform:"translateY(0.3em)",opacity:0},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})};e.addEventListener("pointerenter",g),e.addEventListener("pointerleave",y),e.addEventListener("focus",g),e.addEventListener("blur",y),e.addEventListener("click",R),window.addCleanup?.(()=>{e.removeEventListener("pointerenter",g),e.removeEventListener("pointerleave",y),e.removeEventListener("focus",g),e.removeEventListener("blur",y),e.removeEventListener("click",R),P.forEach(n=>window.clearTimeout(n)),cancelAnimationFrame(l),k?.cancel(),e.classList.remove("is-sending")})});\n';

// src/components/scripts/back-top.inline.ts
var back_top_inline_default = '{let e=t=>{if(!t.target?.closest?.(".gs-back-top")||t.button!==0||t.metaKey||t.ctrlKey||t.shiftKey)return;t.preventDefault(),t.stopPropagation();let o=window.matchMedia("(prefers-reduced-motion: reduce)").matches;window.scrollTo({top:0,left:0,behavior:o?"auto":"smooth"}),location.hash&&history.replaceState(history.state,"",location.pathname+location.search)};document.addEventListener("nav",()=>{document.addEventListener("click",e,{capture:!0}),window.addCleanup?.(()=>document.removeEventListener("click",e,{capture:!0}))})}\n';

// src/components/scripts/send-shapes.ts
var lerp = (a2, b2, t2) => [a2[0] + (b2[0] - a2[0]) * t2, a2[1] + (b2[1] - a2[1]) * t2];
var run = (a2, b2, cuts = []) => {
  const stops = [0, ...cuts, 1];
  const out = [];
  for (let i2 = 1; i2 < stops.length; i2++) {
    const p2 = lerp(a2, b2, stops[i2 - 1]);
    const q2 = lerp(a2, b2, stops[i2]);
    out.push(...lerp(p2, q2, 1 / 3), ...lerp(p2, q2, 2 / 3), ...q2);
  }
  return out;
};
var stroke = (start2, ...segs) => [...start2, ...segs.flat()];
var LEAD = [0.47, 0.83, 0.94];
var UNDER = [0.7];
var TRAIL = [0.25];
var SPINE = [0.43, 0.57];
var C2 = [20, 12];
var LO = [14, 18];
var UP = [14, 6];
var T2 = [21, 3];
var B2 = [14, 21.3];
var I2 = [10, 14];
var L3 = [2.7, 10];
var ARROW = [
  // the chevron, as a loop that runs out and back along each barb
  stroke(C2, run(C2, LO, LEAD), run(LO, C2, UNDER), run(C2, UP, TRAIL), run(UP, C2)),
  stroke([4, 12], run([4, 12], [20, 12], SPINE)),
  stroke([8, 12], run([8, 12], [16, 12]))
];
[
  stroke(T2, run(T2, B2, LEAD), run(B2, I2, UNDER), run(I2, L3, TRAIL), run(L3, T2)),
  stroke(I2, run(I2, T2, SPINE)),
  stroke([13, 11], run([13, 11], [18, 6]))
];
[
  stroke(
    [12, 2],
    [16.418, 2, 20, 5.582, 20, 10],
    // envelope, upper right
    [20, 12.774, 17.347, 15.831, 15, 18],
    // lower right, into the basket
    run([15, 18], [15, 21]),
    [15, 21.552, 14.552, 22, 14, 22],
    run([14, 22], [10, 22]),
    [9.448, 22, 9, 21.552, 9, 21],
    run([9, 21], [9, 18]),
    [6.653, 15.831, 4, 12.774, 4, 10],
    // lower left
    [4, 5.582, 7.582, 2, 12, 2]
    // upper left, back to the crown
  ),
  stroke(
    [10, 14],
    [8.31, 9.288, 9.076, 5.803, 10, 2.398],
    run([10, 2.398], [14, 2.398]),
    [15.19, 6.265, 15.469, 10.133, 14, 14]
  ),
  stroke([5.5, 14], run([5.5, 14], [18.5, 14]))
];
var n2 = (v2 = 0) => String(Math.round(v2 * 1e3) / 1e3);
var toD = (s2) => {
  let d2 = `M${n2(s2[0])} ${n2(s2[1])}`;
  for (let i2 = 2; i2 < s2.length; i2 += 6) {
    d2 += `C${n2(s2[i2])} ${n2(s2[i2 + 1])} ${n2(s2[i2 + 2])} ${n2(s2[i2 + 3])} ${n2(s2[i2 + 4])} ${n2(s2[i2 + 5])}`;
  }
  return d2;
};

// src/components/HomeHero.tsx
var wordstack2 = inlineWordstack(wordstack_default);
var ladder = ["Speculation", "Hypothesis", "Simulation", "Observation", "Demonstration"];
var Venn = () => /* @__PURE__ */ u2(
  "svg",
  {
    class: "gs-venn",
    viewBox: "14 6 212 182",
    role: "img",
    "aria-label": "Venn diagram of the physically possible, the unexplored and the conceptually absurd; their common intersection is shaded.",
    focusable: "false",
    children: [
      /* @__PURE__ */ u2("defs", { children: [
        /* @__PURE__ */ u2(
          "pattern",
          {
            id: "gs-venn-hatch",
            width: "4",
            height: "4",
            patternUnits: "userSpaceOnUse",
            patternTransform: "rotate(45)",
            children: /* @__PURE__ */ u2("path", { d: "M0 0V4" })
          }
        ),
        /* @__PURE__ */ u2("clipPath", { id: "gs-venn-p", children: /* @__PURE__ */ u2("circle", { cx: "92", cy: "74", r: "56" }) }),
        /* @__PURE__ */ u2("clipPath", { id: "gs-venn-u", children: /* @__PURE__ */ u2("circle", { cx: "148", cy: "74", r: "56" }) })
      ] }),
      /* @__PURE__ */ u2("g", { "clip-path": "url(#gs-venn-p)", children: /* @__PURE__ */ u2("g", { "clip-path": "url(#gs-venn-u)", children: /* @__PURE__ */ u2("circle", { class: "gs-venn-core", cx: "120", cy: "122", r: "56" }) }) }),
      /* @__PURE__ */ u2("circle", { class: "gs-venn-ring", "data-set": "p", cx: "92", cy: "74", r: "56" }),
      /* @__PURE__ */ u2("circle", { class: "gs-venn-ring", "data-set": "u", cx: "148", cy: "74", r: "56" }),
      /* @__PURE__ */ u2("circle", { class: "gs-venn-ring", "data-set": "a", cx: "120", cy: "122", r: "56" }),
      /* @__PURE__ */ u2("text", { "data-set": "p", x: "22", y: "34", children: "P" }),
      /* @__PURE__ */ u2("text", { "data-set": "u", x: "210", y: "34", children: "U" }),
      /* @__PURE__ */ u2("text", { "data-set": "a", x: "186", y: "178", children: "A" })
    ]
  }
);
var Rungs = ({ stage }) => /* @__PURE__ */ u2("span", { class: "gs-rungs", role: "img", "aria-label": `Evidence: ${ladder[stage]}`, children: ladder.map((_2, i2) => /* @__PURE__ */ u2("i", { class: i2 <= stage ? "is-reached" : i2 === stage + 1 ? "is-next" : void 0 })) });
var Column = ({ class: cls }) => /* @__PURE__ */ u2("span", { class: `gs-strip${cls ? ` ${cls}` : ""}`, "aria-hidden": "true", children: [
  /* @__PURE__ */ u2("svg", { class: "gs-strip-cap", viewBox: "0 0 72 36", children: [
    /* @__PURE__ */ u2("rect", { x: "0.5", y: "0.5", width: "71", height: "6" }),
    /* @__PURE__ */ u2("path", { d: "M2 6.5v2h68v-2" }),
    /* @__PURE__ */ u2("path", { d: "M4 8.5c0 5 2 9 7 9.5M68 8.5c0 5-2 9-7 9.5" }),
    /* @__PURE__ */ u2("path", { d: "M13 9.5h46" }),
    /* @__PURE__ */ u2("circle", { cx: "10", cy: "15", r: "5.5" }),
    /* @__PURE__ */ u2("circle", { cx: "10", cy: "15", r: "3" }),
    /* @__PURE__ */ u2("circle", { cx: "10", cy: "15", r: "0.9" }),
    /* @__PURE__ */ u2("circle", { cx: "62", cy: "15", r: "5.5" }),
    /* @__PURE__ */ u2("circle", { cx: "62", cy: "15", r: "3" }),
    /* @__PURE__ */ u2("circle", { cx: "62", cy: "15", r: "0.9" }),
    /* @__PURE__ */ u2("path", { d: "M15.5 16c6 6.5 35 6.5 41 0" }),
    /* @__PURE__ */ u2("path", { d: "M22 13.5c1.5 3.5 4.5 3.5 6 0M33 13.5c1.5 3.5 4.5 3.5 6 0M44 13.5c1.5 3.5 4.5 3.5 6 0" }),
    /* @__PURE__ */ u2("rect", { x: "8.5", y: "24.5", width: "55", height: "3", rx: "1.5" }),
    /* @__PURE__ */ u2("path", { d: "M10 27.5v8.5M62 27.5v8.5M10 31.5h52" })
  ] }),
  /* @__PURE__ */ u2("span", { class: "gs-strip-shaft" }),
  /* @__PURE__ */ u2("svg", { class: "gs-strip-base", viewBox: "0 0 72 32", children: [
    /* @__PURE__ */ u2("path", { d: "M10 0v3.5M62 0v3.5M8.5 3.5h55" }),
    /* @__PURE__ */ u2("rect", { x: "6.5", y: "3.5", width: "59", height: "5", rx: "2.5" }),
    /* @__PURE__ */ u2("path", { d: "M8.5 8.5c2.5 1.5 2.5 3.5 0 5M63.5 8.5c-2.5 1.5-2.5 3.5 0 5M10 11h52" }),
    /* @__PURE__ */ u2("rect", { x: "3.5", y: "13.5", width: "65", height: "6", rx: "3" }),
    /* @__PURE__ */ u2("rect", { x: "0.5", y: "19.5", width: "71", height: "12" }),
    /* @__PURE__ */ u2("path", { d: "M12 22v7M24 22v7M36 22v7M48 22v7M60 22v7" })
  ] })
] });
var HomeHero = ({ fileData }) => {
  const frontmatter = fileData.frontmatter;
  const programme = (fileData.programme ?? []).map((line) => ({
    ...line,
    stage: Math.min(line.stage, ladder.length - 1)
  }));
  const headline = frontmatter?.title ?? "Novelty, nanotech, and nonsense: the three stages of speculative engineering.";
  const lede = frontmatter?.description ?? frontmatter?.intro;
  return /* @__PURE__ */ u2("div", { class: "gs-home", children: [
    /* @__PURE__ */ u2(Masthead, { landing: true }),
    /* @__PURE__ */ u2("main", { id: "main", class: "gs-doc", children: [
      /* @__PURE__ */ u2("section", { class: "gs-front", "aria-labelledby": "gs-front-title", children: [
        /* @__PURE__ */ u2("div", { class: "gs-front-copy", children: [
          /* @__PURE__ */ u2("h1", { class: "gs-lockup", children: [
            /* @__PURE__ */ u2("span", { class: "gs-sr", children: "Graph Society" }),
            /* @__PURE__ */ u2(Glyph, {}),
            /* @__PURE__ */ u2("span", { class: "gs-wordstack", dangerouslySetInnerHTML: { __html: wordstack2 } })
          ] }),
          /* @__PURE__ */ u2("p", { class: "gs-headline", id: "gs-front-title", children: headline }),
          lede && /* @__PURE__ */ u2("p", { class: "gs-lede", children: lede }),
          /* @__PURE__ */ u2("nav", { class: "gs-front-links", "aria-label": "Start here", children: [
            /* @__PURE__ */ u2("a", { href: "#programme", children: [
              "The programme",
              " ",
              /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2193" })
            ] }),
            /* @__PURE__ */ u2("a", { href: "/now", children: [
              "Current work",
              " ",
              /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2192" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u2("figure", { class: "gs-frontis", children: [
          /* @__PURE__ */ u2(SpecimenFigure, { labelledBy: "gs-frontis-cap" }),
          /* @__PURE__ */ u2("figcaption", { id: "gs-frontis-cap", children: [
            /* @__PURE__ */ u2("span", { class: "gs-fig-no", children: "Fig. 0" }),
            /* @__PURE__ */ u2("span", { children: [
              "A self-assembling nanoparticle network grown",
              /* @__PURE__ */ u2("br", {}),
              "from a gel reservoir. Not to scale."
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u2(Column, {})
      ] }),
      /* @__PURE__ */ u2("section", { class: "gs-define", "aria-label": "Definition", children: [
        /* @__PURE__ */ u2("div", { class: "gs-define-set", children: [
          /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tl", children: "Def 0" }),
          /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tr", children: "Set" }),
          /* @__PURE__ */ u2(
            "p",
            {
              class: "gs-formula",
              "aria-label": "Graph Society is the set of x such that x is in P, U and A",
              children: /* @__PURE__ */ u2("span", { "aria-hidden": "true", children: [
                /* @__PURE__ */ u2(Glyph, {}),
                /* @__PURE__ */ u2("span", { class: "gs-formula-eq", children: "=" }),
                /* @__PURE__ */ u2("span", { class: "gs-formula-brace", children: "{" }),
                /* @__PURE__ */ u2("i", { children: "x" }),
                /* @__PURE__ */ u2("span", { class: "gs-formula-bar" }),
                /* @__PURE__ */ u2("i", { children: "x" }),
                "\xA0\u2208\xA0",
                /* @__PURE__ */ u2("span", { class: "gs-formula-cap", children: [
                  /* @__PURE__ */ u2("i", { children: "P" }),
                  "\xA0\u2229\xA0",
                  /* @__PURE__ */ u2("i", { children: "U" }),
                  "\xA0\u2229\xA0",
                  /* @__PURE__ */ u2("i", { children: "A" })
                ] }),
                /* @__PURE__ */ u2("span", { class: "gs-formula-brace", children: "}" })
              ] })
            }
          ),
          /* @__PURE__ */ u2("dl", { class: "gs-legend", children: [
            /* @__PURE__ */ u2("div", { "data-set": "p", children: [
              /* @__PURE__ */ u2("dt", { children: "P" }),
              /* @__PURE__ */ u2("dd", { children: "physically possible" })
            ] }),
            /* @__PURE__ */ u2("div", { "data-set": "u", children: [
              /* @__PURE__ */ u2("dt", { children: "U" }),
              /* @__PURE__ */ u2("dd", { children: "unexplored" })
            ] }),
            /* @__PURE__ */ u2("div", { "data-set": "a", children: [
              /* @__PURE__ */ u2("dt", { children: "A" }),
              /* @__PURE__ */ u2("dd", { children: "conceptually absurd" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u2("div", { class: "gs-define-fig", children: [
          /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tl", children: "Fig 0.1" }),
          /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tr", children: "P \u2229 U \u2229 A" }),
          /* @__PURE__ */ u2(Venn, {})
        ] }),
        /* @__PURE__ */ u2("div", { class: "gs-define-verse", children: [
          /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tl", children: "Epigraph" }),
          /* @__PURE__ */ u2("span", { class: "gs-plate-tag gs-plate-tr", children: "Book II" }),
          /* @__PURE__ */ u2(
            "button",
            {
              type: "button",
              class: "gs-poem",
              lang: "la",
              "aria-label": "Lines after Lucretius, De rerum natura. Translate to English",
              title: "Translate to English",
              children: [
                /* @__PURE__ */ u2("span", { class: "gs-poem-verse", children: /* @__PURE__ */ u2("span", { class: "gs-poem-line", "data-english": "Nothing changes without combination.", children: "Nec quicquam commutari sine conciliatu." }) }),
                /* @__PURE__ */ u2("span", { class: "gs-poem-verse", children: /* @__PURE__ */ u2(
                  "span",
                  {
                    class: "gs-poem-line",
                    "data-english": "It joins one thing to another and produces.",
                    children: "Inde aliis aliud coniungit et efficit."
                  }
                ) }),
                /* @__PURE__ */ u2("span", { class: "gs-poem-verse", children: /* @__PURE__ */ u2(
                  "span",
                  {
                    class: "gs-poem-line",
                    "data-english": "Thus motion ascends from first principles.",
                    children: "Sic a principiis ascendit motus."
                  }
                ) }),
                /* @__PURE__ */ u2("span", { class: "gs-poem-verse", children: /* @__PURE__ */ u2("span", { class: "gs-poem-line", "data-english": "Sensation from non-sentient things.", children: "Ex non sensibus sensus." }) }),
                /* @__PURE__ */ u2("span", { class: "gs-poem-cite", children: [
                  "After Lucretius, ",
                  /* @__PURE__ */ u2("cite", { children: "De rerum natura" }),
                  " II"
                ] }),
                /* @__PURE__ */ u2("span", { class: "gs-poem-hint", "aria-hidden": "true", children: "Select to translate" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u2("section", { class: "gs-statement", "aria-label": "Premise", children: [
        /* @__PURE__ */ u2("p", { class: "gs-section-no", children: "Premise" }),
        /* @__PURE__ */ u2("p", { class: "gs-statement-text", children: [
          "We study matter that computes: networks of particles that assemble themselves, conduct, and remember.",
          " ",
          /* @__PURE__ */ u2("span", { children: "The working bet is that some engineering problems are easier to grow than to design. The bet may be wrong. We test it in public, slowly." })
        ] })
      ] }),
      /* @__PURE__ */ u2("section", { class: "gs-section", id: "programme", "aria-labelledby": "gs-programme-title", children: [
        /* @__PURE__ */ u2("header", { class: "gs-section-head", children: [
          /* @__PURE__ */ u2("p", { class: "gs-section-no", children: "\xA7 1 \xB7 Programme" }),
          /* @__PURE__ */ u2("h2", { id: "gs-programme-title", children: "Every computation has a physics." }),
          /* @__PURE__ */ u2("div", { class: "gs-section-body", children: [
            /* @__PURE__ */ u2("p", { children: "Conventional computers keep the physics of their materials quiet, so engineers can design the logic elsewhere. We study the reverse: nanoparticle networks, gels, and self-assembled films whose own dynamics do the computing. We train only a readout. Otherwise we try not to interfere." }),
            /* @__PURE__ */ u2("p", { children: "Little of this is established. Each line of inquiry below shows the strongest evidence it has so far. Sometimes that evidence is only an argument. Each line also names the result that would advance it." })
          ] })
        ] }),
        /* @__PURE__ */ u2("div", { class: "gs-ladder-key", "aria-hidden": "true", children: [
          /* @__PURE__ */ u2("span", {}),
          /* @__PURE__ */ u2("span", {}),
          /* @__PURE__ */ u2("ol", { children: ladder.map((rung, i2) => /* @__PURE__ */ u2("li", { children: [
            /* @__PURE__ */ u2("span", { children: rung }),
            /* @__PURE__ */ u2("b", { children: i2 })
          ] })) })
        ] }),
        /* @__PURE__ */ u2("ol", { class: "gs-programme", children: programme.map(({ id, title, question, stage, next }) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "gs-programme-id", children: id }),
          /* @__PURE__ */ u2("div", { class: "gs-programme-text", children: [
            /* @__PURE__ */ u2("h3", { children: title }),
            /* @__PURE__ */ u2("p", { children: question }),
            /* @__PURE__ */ u2("p", { class: "gs-programme-next", children: [
              /* @__PURE__ */ u2("span", { children: "Next" }),
              " ",
              next
            ] })
          ] }),
          /* @__PURE__ */ u2("div", { class: "gs-programme-stage", children: [
            /* @__PURE__ */ u2(Rungs, { stage }),
            /* @__PURE__ */ u2("span", { class: "gs-programme-rung", children: ladder[stage] })
          ] })
        ] })) }),
        /* @__PURE__ */ u2("p", { class: "gs-note", children: "A line moves up one bar when its work is published." })
      ] }),
      /* @__PURE__ */ u2("section", { class: "gs-section", id: "apparatus", "aria-label": "Apparatus", children: [
        /* @__PURE__ */ u2("div", { class: "gs-bench", children: [
          /* @__PURE__ */ u2("div", { class: "gs-bench-fig", children: [
            /* @__PURE__ */ u2(FeedPlate, {}),
            /* @__PURE__ */ u2("p", { class: "gs-caption", children: [
              /* @__PURE__ */ u2("b", { children: "Feed." }),
              " Six input lines converge on a 6 x 6 microelectrode array. Point at the array to send a signal across it."
            ] })
          ] }),
          /* @__PURE__ */ u2("span", { class: "gs-bench-arrow", "aria-hidden": "true" }),
          /* @__PURE__ */ u2("div", { class: "gs-bench-fig", children: [
            /* @__PURE__ */ u2(ReservoirPlate, {}),
            /* @__PURE__ */ u2("p", { class: "gs-caption", children: [
              /* @__PURE__ */ u2("b", { children: "Reservoir." }),
              " Silver nanoparticles suspended in polymer gel over five electrode pads. Point at a pad: filaments grow until one route conducts."
            ] })
          ] }),
          /* @__PURE__ */ u2("span", { class: "gs-bench-arrow", "aria-hidden": "true" }),
          /* @__PURE__ */ u2("div", { class: "gs-bench-fig", children: [
            /* @__PURE__ */ u2(ReadoutPlate, {}),
            /* @__PURE__ */ u2("p", { class: "gs-caption", children: [
              /* @__PURE__ */ u2("b", { children: "Readout." }),
              " Pulses leave the gel along six wires into separate channels. Only this layer is trained."
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u2("p", { class: "gs-note", children: "Illustrative schematics, not simulated." })
      ] }),
      /* @__PURE__ */ u2("section", { class: "gs-section gs-letters", "aria-labelledby": "gs-letters-title", children: [
        /* @__PURE__ */ u2("header", { class: "gs-section-head", children: /* @__PURE__ */ u2("h2", { id: "gs-letters-title", children: "Research in public." }) }),
        /* @__PURE__ */ u2("div", { class: "gs-portico", children: [
          /* @__PURE__ */ u2("div", { class: "gs-portico-roof", "aria-hidden": "true", children: [
            /* @__PURE__ */ u2("span", { class: "gs-portico-tympanum" }),
            /* @__PURE__ */ u2("svg", { class: "gs-portico-pediment", viewBox: "0 0 1000 100", preserveAspectRatio: "none", children: [
              /* @__PURE__ */ u2("path", { d: "M0 100L500 0L1000 100Z" }),
              /* @__PURE__ */ u2("path", { d: "M36 100L500 9L964 100" })
            ] }),
            /* @__PURE__ */ u2("span", { class: "gs-portico-beam" })
          ] }),
          /* @__PURE__ */ u2(Column, { class: "gs-portico-col gs-portico-col-l" }),
          /* @__PURE__ */ u2("div", { class: "gs-columns", children: [
            /* @__PURE__ */ u2("div", { children: [
              /* @__PURE__ */ u2("h3", { children: "Read" }),
              /* @__PURE__ */ u2("p", { children: "Working notes and the current log are published as they are written, unfinished ones included. Some of it will prove wrong, and that part stays published too." }),
              /* @__PURE__ */ u2("p", { class: "gs-links", children: /* @__PURE__ */ u2("a", { href: "/now", children: [
                "Now",
                " ",
                /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2192" })
              ] }) })
            ] }),
            /* @__PURE__ */ u2("div", { children: [
              /* @__PURE__ */ u2("h3", { children: "Verify" }),
              /* @__PURE__ */ u2("p", { children: "Code, figures, and notes are open source so any results here can be checked against its method. A claim that cannot be reproduced counts as speculation." }),
              /* @__PURE__ */ u2("p", { class: "gs-links", children: [
                /* @__PURE__ */ u2("a", { href: "https://github.com/graphsociety", children: [
                  "GitHub",
                  " ",
                  /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
                ] }),
                /* @__PURE__ */ u2("a", { href: "/feed.xml", children: [
                  "RSS",
                  " ",
                  /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ u2("div", { children: [
              /* @__PURE__ */ u2("h3", { children: "Write" }),
              /* @__PURE__ */ u2("p", { children: "Researchers, laboratories, and funders of unconventional systems are welcome to reach out. Send questions, objections, or requests to collaborate." }),
              /* @__PURE__ */ u2("p", { class: "gs-links", children: [
                /* @__PURE__ */ u2("a", { href: "mailto:graphsociety@proton.me", children: [
                  "Email",
                  " ",
                  /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
                ] }),
                /* @__PURE__ */ u2("a", { href: "https://github.com/graphsociety/content", children: [
                  "Write articles for us",
                  /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ u2(Column, { class: "gs-portico-col" })
        ] }),
        /* @__PURE__ */ u2("div", { class: "gs-write", children: [
          /* @__PURE__ */ u2("a", { href: "mailto:graphsociety@proton.me", children: [
            "Write to Graph Society",
            " ",
            /* @__PURE__ */ u2(
              "svg",
              {
                class: "gs-write-icon",
                viewBox: "0 0 24 24",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.6",
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                "aria-hidden": "true",
                children: ARROW.map((stroke2) => /* @__PURE__ */ u2("path", { d: toD(stroke2) }))
              }
            )
          ] }),
          /* @__PURE__ */ u2("p", { class: "gs-write-who", children: "Researchers \xB7 Laboratories \xB7 Funders \xB7 Field builders \xB7 Writers" }),
          /* @__PURE__ */ u2("hr", { class: "gs-write-rule" }),
          /* @__PURE__ */ u2("p", { class: "gs-write-note", children: [
            "Unsolicited greetings are accepted and logged.",
            /* @__PURE__ */ u2("br", {}),
            "Correspondence need not have a purpose."
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u2(SheetFooter, {})
  ] });
};
HomeHero.css = [masthead_default, home_default, HairlineFigure_default.css, sheetFooterStyle].join("\n");
HomeHero.beforeDOMLoaded = theme_inline_default;
HomeHero.afterDOMLoaded = [
  HairlineFigure_default.afterDOMLoaded,
  poem_inline_default,
  programme_inline_default,
  bench_inline_default,
  venn_inline_default,
  statement_inline_default,
  send_inline_default,
  back_top_inline_default
].flat();
var HomeHero_default = HomeHero;

// src/components/styles/text-cycler.scss
var text_cycler_default = ".tc {\n  display: inline-grid;\n  font: inherit;\n  color: inherit;\n}\n\n.tc-layer {\n  grid-area: 1/1;\n  justify-self: var(--tc-align, start);\n  white-space: pre;\n}\n\n.tc-char {\n  display: inline-block;\n  white-space: pre;\n}\n\n.tc-sr {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip-path: inset(50%);\n  white-space: nowrap;\n}\n\n.tc-in .tc-char {\n  animation: tc-in var(--tc-duration, 420ms) cubic-bezier(0.25, 0.6, 0.3, 1) both;\n}\n\n.tc-out .tc-char {\n  animation: tc-out var(--tc-duration, 420ms) cubic-bezier(0.5, 0, 0.75, 0.4) both;\n}\n\n@keyframes tc-in {\n  from {\n    opacity: 0;\n    filter: blur(var(--tc-blur, 8px));\n  }\n  to {\n    opacity: 1;\n    filter: blur(0);\n  }\n}\n@keyframes tc-out {\n  from {\n    opacity: 1;\n    filter: blur(0);\n  }\n  to {\n    opacity: 0;\n    filter: blur(var(--tc-blur, 8px));\n  }\n}\n@keyframes tc-fade-in {\n  from {\n    opacity: 0;\n  }\n}\n@keyframes tc-fade-out {\n  to {\n    opacity: 0;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .tc-in .tc-char {\n    animation-name: tc-fade-in;\n  }\n  .tc-out .tc-char {\n    animation-name: tc-fade-out;\n  }\n}";

// src/components/scripts/text-cycler.inline.ts
var text_cycler_inline_default = 'var g={stagger:32,duration:420,blur:8},u=window.matchMedia("(prefers-reduced-motion: reduce)");function d(n,e,r){let s=document.createElement("span");return s.className=`tc-layer tc-${e}`,s.setAttribute("aria-hidden","true"),Array.from(n).forEach((c,a)=>{if(c===" "){s.append(" ");return}let t=document.createElement("span");t.className="tc-char",t.textContent=c,e!=="static"&&(t.style.animationDelay=`${a*r}ms`),s.appendChild(t)}),s}function h(n){if(n.classList.contains("tc"))return n;let e=n.querySelector(":scope > .tc");if(e)return e;let r=(n.textContent??"").trim(),s=document.createElement("span");s.className="tc",s.dataset.tcOrigin=r,s.dataset.tcText=r;let c=document.createElement("span");return c.className="tc-sr",c.textContent=r,s.append(c,d(r,"static",0)),n.replaceChildren(s),s}function p(n,e,r={}){let{stagger:s,duration:c,blur:a}={...g,...r},t=h(n);if(t.dataset.tcOrigin===void 0&&(t.dataset.tcOrigin=t.dataset.tcText??""),t.dataset.tcText===e)return;let o=u.matches?0:s;t.style.setProperty("--tc-duration",`${u.matches?200:c}ms`),t.style.setProperty("--tc-blur",`${a}px`),t.querySelectorAll(":scope > .tc-out").forEach(m=>m.remove());let i=t.querySelector(":scope > .tc-layer:not(.tc-out)"),l=t.dataset.tcText??"";i&&i.replaceWith(d(l,"out",o)),t.appendChild(d(e,"in",o)),t.dataset.tcText=e;let y=t.querySelector(":scope > .tc-sr");y&&(y.textContent=e);let E=Math.max(Array.from(l).length,Array.from(e).length),f=String(Number(t.dataset.tcGen??0)+1);t.dataset.tcGen=f,window.setTimeout(()=>{t.dataset.tcGen===f&&t.querySelectorAll(":scope > .tc-out").forEach(m=>m.remove())},E*o+c+50)}function T(n,e){let r=n.classList.contains("tc")?n:n.querySelector(":scope > .tc");r?.dataset.tcOrigin!==void 0&&p(n,r.dataset.tcOrigin,e)}function C(n,e={}){let{stagger:r,duration:s,blur:c}={...g,...e},a=h(n),t=a.dataset.tcText??"",o=u.matches?0:r,i=u.matches?200:s;return a.style.setProperty("--tc-duration",`${i}ms`),a.style.setProperty("--tc-blur",`${c}px`),a.querySelectorAll(":scope > .tc-layer").forEach(l=>l.remove()),a.appendChild(d(t,"in",o)),Array.from(t).length*o+i}var b={swap:p,restore:T,reveal:C};window.gsTextCycler=b;document.addEventListener("nav",()=>{let n=[];document.querySelectorAll(".tc[data-tc-words]").forEach(e=>{let r=[];try{r=JSON.parse(e.dataset.tcWords??"[]")}catch{return}if(r.length<2||e.dataset.tcPaused==="true")return;let s={stagger:Number(e.dataset.tcStagger)||void 0,duration:Number(e.dataset.tcDuration)||void 0,blur:Number(e.dataset.tcBlur)||void 0},c=0;n.push(window.setInterval(()=>{c=(c+1)%r.length,p(e,r[c]??"",s)},Number(e.dataset.tcInterval)||2e3))}),window.addCleanup?.(()=>n.forEach(clearInterval))});\n';

// src/components/TextCycler.tsx
var TextCycler = ({
  words,
  interval = 2e3,
  stagger = 32,
  duration = 420,
  blur = 8,
  paused = false,
  class: className = ""
}) => {
  const first = words[0] ?? "";
  return /* @__PURE__ */ u2(
    "span",
    {
      class: `tc ${className}`.trim(),
      "data-tc-words": JSON.stringify(words),
      "data-tc-interval": interval,
      "data-tc-stagger": stagger,
      "data-tc-duration": duration,
      "data-tc-blur": blur,
      "data-tc-paused": paused ? "true" : void 0,
      "data-tc-text": first,
      "data-tc-origin": first,
      "aria-live": "polite",
      children: [
        /* @__PURE__ */ u2("span", { class: "tc-sr", children: first }),
        /* @__PURE__ */ u2("span", { class: "tc-layer tc-static", "aria-hidden": "true", children: Array.from(first).map((ch) => /* @__PURE__ */ u2("span", { class: "tc-char", children: ch })) })
      ]
    }
  );
};
TextCycler.css = text_cycler_default;
TextCycler.afterDOMLoaded = text_cycler_inline_default;
var TextCycler_default = TextCycler;

// src/components/scripts/notes.inline.ts
var notes_inline_default = 'var d=e=>e.replace(/(^|\\/)index$/,"$1").replace(/^\\//,"")||"/";function a(e){let o=Object.entries(e),n=new Set(o.map(([t])=>d(t)));return{nodes:n.size,edges:o.reduce((t,[,r])=>t+(r.links??[]).filter(i=>n.has(d(i))).length,0)}}function s(){let e=document.querySelector(".notes-graph");e&&fetchData.then(o=>{if(!e.isConnected)return;let n=a(o),t=e.querySelector("[data-notes-graph-nodes]"),r=e.querySelector("[data-notes-graph-edges]");t&&(t.textContent=String(n.nodes)),r&&(r.textContent=String(n.edges))}).catch(()=>{})}document.addEventListener("nav",s);document.addEventListener("render",s);document.readyState!=="loading"?s():document.addEventListener("DOMContentLoaded",s,{once:!0});\n';

// src/components/LandingBody.tsx
var label = (text2) => /* @__PURE__ */ u2("span", { class: "label", children: text2 });
var LandingBody_default = ((options = {
  featuredLimit: 4,
  recentLimit: 6,
  showEditorial: true,
  enableInteraction: true
}) => {
  const ConnectionRecentNotes = RecentNotes_default({
    title: "Recent notes",
    limit: options.recentLimit,
    showTags: false,
    hideFolderPages: true,
    hideTagPages: true,
    filter: (file) => String(file.slug).startsWith("notes/") && file.frontmatter?.view === "article" && ![true, "true"].includes(file.frontmatter?.draft) && ![true, "true"].includes(file.frontmatter?.unlisted)
  });
  const LandingBody = (props) => {
    const { fileData, allFiles, tree } = props;
    const f3 = fileData.frontmatter;
    const view = f3.view ?? "article";
    if (view === "home") return HomeHero_default(props);
    if (view === "construction") return ConstructionView_default(props);
    toJsxRuntime(tree, {
      Fragment: S,
      jsx: u2,
      jsxs: u2,
      elementAttributeNameCase: "html",
      stylePropertyNameCase: "css"
    });
    if (view === "notes" || String(fileData.slug).startsWith("notes/")) {
      return /* @__PURE__ */ u2(S, { children: "todo..." });
    }
    return /* @__PURE__ */ u2("div", { class: "archive", children: [
      /* @__PURE__ */ u2(Masthead, { slug: String(fileData.slug) }),
      /* @__PURE__ */ u2("main", { id: "main", children: /* @__PURE__ */ u2("header", { class: "page-heading", children: [
        label(view === "article" ? `${f3.kind} / ${f3.maturity}` : "Graph Society / Archive"),
        /* @__PURE__ */ u2("h1", { children: f3.title }),
        /* @__PURE__ */ u2("p", { children: f3.description }),
        view === "article" && /* @__PURE__ */ u2("div", { class: "article-meta", children: [
          /* @__PURE__ */ u2("span", { children: [
            "STATUS // ",
            f3.maturity
          ] }),
          /* @__PURE__ */ u2("span", { children: [
            "UPDATED // ",
            String(f3.date).slice(0, 10)
          ] }),
          f3.stack && /* @__PURE__ */ u2("span", { children: [
            "STACK // ",
            f3.stack
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ u2("footer", { class: "site-footer", children: [
        /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("a", { class: "brand", href: "/", "aria-label": "Graph Society \u2014 home", children: [
            /* @__PURE__ */ u2(Glyph, {}),
            /* @__PURE__ */ u2(Wordline, {})
          ] }),
          /* @__PURE__ */ u2("p", { children: "Physical networks for stochastic computation." })
        ] }),
        /* @__PURE__ */ u2("div", { class: "footer-links", children: [
          /* @__PURE__ */ u2("a", { href: "https://github.com/graphsociety", children: [
            "GITHUB",
            " ",
            /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
          ] }),
          /* @__PURE__ */ u2("a", { href: "/feed.xml", children: [
            "RSS",
            " ",
            /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
          ] }),
          /* @__PURE__ */ u2("a", { href: "mailto:graphsociety@proton.me", children: [
            "EMAIL",
            " ",
            /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
          ] })
        ] })
      ] })
    ] });
  };
  LandingBody.css = [
    ConnectionRecentNotes.css,
    HomeHero_default.css,
    ConstructionView_default.css,
    TextCycler_default.css
  ].flat().join("\n");
  LandingBody.beforeDOMLoaded = HomeHero_default.beforeDOMLoaded;
  LandingBody.afterDOMLoaded = [
    notes_inline_default,
    HomeHero_default.afterDOMLoaded,
    ConstructionView_default.afterDOMLoaded,
    TextCycler_default.afterDOMLoaded,
    ...options.enableInteraction ? [
      /* script */
    ] : []
  ].flat();
  return LandingBody;
});

// src/components/scripts/graphsociety.inline.ts
var graphsociety_inline_default = 'var Lu=Object.defineProperty;var Tu=(n,e,s)=>e in n?Lu(n,e,{enumerable:!0,configurable:!0,writable:!0,value:s}):n[e]=s;var me=(n,e,s)=>Tu(n,typeof e!="symbol"?e+"":e,s);var dn=(()=>{var n=Object.defineProperty,e=Object.getOwnPropertyDescriptor,s=Object.getOwnPropertyNames,r=Object.prototype.hasOwnProperty,t=(v,H)=>{for(var B in H)n(v,B,{get:H[B],enumerable:!0})},a=(v,H,B,W)=>{if(H&&typeof H=="object"||typeof H=="function")for(let J of s(H))!r.call(v,J)&&J!==B&&n(v,J,{get:()=>H[J],enumerable:!(W=e(H,J))||W.enumerable});return v},c=v=>a(n({},"__esModule",{value:!0}),v),u={};t(u,{Cam:()=>D,EASE_LIFT:()=>Re,bezier:()=>ve,circ:()=>_,clamp:()=>h,css:()=>Ve,disposer:()=>et,extremes:()=>L,facing:()=>Te,fade:()=>Ae,fillet:()=>F,fit:()=>Y,flatDot:()=>T,ghost:()=>A,hull:()=>pe,inject:()=>Fe,lerp:()=>b,mk:()=>ge,open:()=>k,place:()=>K,pointer:()=>ie,poly:()=>M,prism:()=>ce,proj:()=>V,put:()=>ke,r2:()=>$,rad:()=>E,reducedMotion:()=>G,reflect:()=>Ke,register:()=>je,ringAt:()=>X,rings:()=>U,rrect:()=>S,run:()=>Se,seg:()=>x,setReducedMotion:()=>R,solid:()=>Ne,spring:()=>he,stepS:()=>fe,tdone:()=>at,tset:()=>Qe,tval:()=>Ge,tween:()=>Ye,unproj:()=>I});var h=(v,H,B)=>Math.max(H,Math.min(B,v)),b=(v,H,B)=>v+(H-v)*B,E=v=>v*Math.PI/180,$=v=>Math.round(v*100)/100,M=v=>"M"+v.map(H=>$(H[0])+" "+$(H[1])).join("L")+"Z",x=(v,H)=>`M${$(v[0])} ${$(v[1])}L${$(H[0])} ${$(H[1])}`,k=v=>v.length<2?"":"M"+v.map(H=>$(H[0])+" "+$(H[1])).join("L"),D=(v,H,B)=>({az:E(v),k:H,S:B,ox:0,oy:0});function V(v){let H=Math.cos(v.az),B=Math.sin(v.az),W=Math.sqrt(1-v.k*v.k);return(J,Q,$e)=>{let le=J*H-Q*B,Xe=J*B+Q*H;return[v.ox+v.S*le,v.oy+v.S*(Xe*v.k-$e*W)]}}function I(v,H,B,W){let J=Math.cos(v.az),Q=Math.sin(v.az),$e=Math.sqrt(1-v.k*v.k),le=(H-v.ox)/v.S,Xe=((B-v.oy)/v.S+W*$e)/v.k;return[le*J+Xe*Q,-le*Q+Xe*J]}function Y(v,H,B,W){v.ox=0,v.oy=0;let J=V(v),Q=1e9,$e=-1e9,le=1e9,Xe=-1e9;for(let $t of H){let ht=J($t[0],$t[1],$t[2]);Q=Math.min(Q,ht[0]),$e=Math.max($e,ht[0]),le=Math.min(le,ht[1]),Xe=Math.max(Xe,ht[1])}v.ox=B-(Q+$e)/2,v.oy=W-(le+Xe)/2}function S(v,H,B,W,J,Q=4){J=Math.max(0,Math.min(J,(B-v)/2,(W-H)/2));let $e=[];for(let[le,Xe,$t]of[[B-J,W-J,0],[v+J,W-J,90],[v+J,H+J,180],[B-J,H+J,270]])for(let ht=0;ht<=Q;ht++){let Gt=E($t+90*ht/Q),rn=Math.cos(Gt),tt=Math.sin(Gt);$e.push({u:le+J*rn,v:Xe+J*tt,nu:rn,nv:tt})}return $e}function _(v,H=96){let B=[];for(let W=0;W<H;W++){let J=W/H*Math.PI*2,Q=Math.cos(J),$e=Math.sin(J);B.push({u:v*Q,v:v*$e,nu:Q,nv:$e})}return B}function pe(v){let H=v.slice().sort((Q,$e)=>Q[0]-$e[0]||Q[1]-$e[1]),B=(Q,$e,le)=>($e[0]-Q[0])*(le[1]-Q[1])-($e[1]-Q[1])*(le[0]-Q[0]),W=[],J=[];for(let Q of H){for(;W.length>1&&B(W[W.length-2],W[W.length-1],Q)<=0;)W.pop();W.push(Q)}for(let Q=H.length-1;Q>=0;Q--){let $e=H[Q];for(;J.length>1&&B(J[J.length-2],J[J.length-1],$e)<=0;)J.pop();J.push($e)}return W.pop(),J.pop(),W.concat(J)}var X=(v,H,B)=>H.map(W=>v(W.u,W.v,B)),Te=v=>{let H=Math.sin(v.az),B=Math.cos(v.az);return W=>W.nu*H+W.nv*B>=-1e-6};function Se(v,H){let B=v.length,W=-1;for(let Q=0;Q<B;Q++)if(H(v[Q])&&!H(v[(Q+B-1)%B])){W=Q;break}if(W<0)return H(v[0])?v.slice():[];let J=[];for(let Q=0;Q<B&&H(v[(W+Q)%B]);Q++)J.push(v[(W+Q)%B]);return J}function ce(v,H,B,W,J,Q){return{sil:M(pe(X(v,B,Q).concat(X(v,B,J)))),crease:W?k(X(v,Se(W,H),Q)):""}}var U=(v,H,B,W,J,Q)=>[S(v,H,B,W,J),S(v+Q,H+Q,B-Q,W-Q,Math.max(.3,J-Q))];function L(v,H){let B=H.map($e=>v($e.u,$e.v,0)),W=0,J=0,Q=0;return B.forEach(($e,le)=>{$e[0]<B[W][0]&&(W=le),$e[0]>B[J][0]&&(J=le),$e[1]>B[Q][1]&&(Q=le)}),[H[W],H[J],H[Q]]}function F(v,H,B=4){let W=v.length,J=[];for(let Q=0;Q<W;Q++){let $e=v[(Q+W-1)%W],le=v[Q],Xe=v[(Q+1)%W],$t=Math.hypot($e[0]-le[0],$e[1]-le[1]),ht=Math.hypot(Xe[0]-le[0],Xe[1]-le[1]),Gt=Math.min(H[Q],$t/2,ht/2),rn=[le[0]+($e[0]-le[0])/$t*Gt,le[1]+($e[1]-le[1])/$t*Gt],tt=[le[0]+(Xe[0]-le[0])/ht*Gt,le[1]+(Xe[1]-le[1])/ht*Gt];for(let ct=0;ct<=B;ct++){let Et=ct/B,Tt=1-Et;J.push([Tt*Tt*rn[0]+2*Tt*Et*le[0]+Et*Et*tt[0],Tt*Tt*rn[1]+2*Tt*Et*le[1]+Et*Et*tt[1]])}}return J}function A(v,H,B,W,J){let Q=Se(B,H),$e=X(v,Q,W-J);return{d:k($e)+[Q[0],Q[Q.length-1]].map(le=>x(v(le.u,le.v,W),v(le.u,le.v,W-J))).join(""),y0:Math.min(...X(v,Q,W).map(le=>le[1])),y1:Math.max(...$e.map(le=>le[1]))+2}}var te=!1,R=v=>{te=v},G=()=>te;function he(v,H={}){return{x:v,v:0,t:v,k:H.k??100,c:H.c??18,m:H.m??1,eps:H.eps??.01}}function fe(v,H){if(te)return v.x=v.t,v.v=0,!1;let B=Math.max(1,Math.ceil(H*240)),W=H/B;for(let J=0;J<B;J++){let Q=(-v.k*(v.x-v.t)-v.c*v.v)/v.m;v.v+=Q*W,v.x+=v.v*W}return Math.abs(v.x-v.t)<v.eps&&Math.abs(v.v)<v.eps*10?(v.x=v.t,v.v=0,!1):!0}function ve(v,H,B,W){let J=3*v,Q=3*(B-v)-J,$e=1-J-Q,le=3*H,Xe=3*(W-H)-le,$t=1-le-Xe,ht=tt=>(($e*tt+Q)*tt+J)*tt,Gt=tt=>(($t*tt+Xe)*tt+le)*tt,rn=tt=>(3*$e*tt+2*Q)*tt+J;return tt=>{if(tt<=0)return 0;if(tt>=1)return 1;let ct=tt;for(let Et=0;Et<8;Et++){let Tt=ht(ct)-tt;if(Math.abs(Tt)<1e-5)break;let bn=rn(ct);if(Math.abs(bn)<1e-6)break;ct-=Tt/bn}if(!(ct>=0&&ct<=1)||Math.abs(ht(ct)-tt)>1e-4){let Et=0,Tt=1;ct=tt;for(let bn=0;bn<24;bn++)ht(ct)<tt?Et=ct:Tt=ct,ct=(Et+Tt)/2}return Gt(ct)}}var Re=ve(.32,.72,0,1),Ye=(v,H=700)=>({from:v,to:v,t0:-1e9,dur:H}),Ge=(v,H)=>{let B=h((H-v.t0)/v.dur,0,1);return v.from+(v.to-v.from)*(te?1:Re(B))},Qe=(v,H,B,W)=>{v.to!==H&&(v.from=Ge(v,B),v.to=H,v.t0=B+W)},at=(v,H)=>te||H>=v.t0+v.dur,Ot="http://www.w3.org/2000/svg";function ge(v,H,B){let W=document.createElementNS(Ot,v);if(H)for(let J in H)W.setAttribute(J,String(H[J]));return B&&B.appendChild(W),W}function Ne(v){let H=ge("g",{},v);return{g:H,sil:ge("path",{class:"sil"},H),cr:ge("path",{class:"nf lo"},H)}}var ke=(v,H)=>{v.sil.setAttribute("d",H.sil),v.cr.setAttribute("d",H.crease)},T=(v,H,B,W)=>ge("ellipse",{rx:$(B*H.S),ry:$(B*H.S*H.k),class:W},v),K=(v,H)=>{v.setAttribute("cx",String($(H[0]))),v.setAttribute("cy",String($(H[1])))},Me=0;function Ae(v,H,B,W=.7){let J="hl-fd"+ ++Me,Q=ge("defs",{},v),$e=ge("linearGradient",{id:J+"g",gradientUnits:"userSpaceOnUse",x1:0,y1:$(H),x2:0,y2:$(B)},Q);ge("stop",{offset:0,"stop-color":"#fff","stop-opacity":W},$e),ge("stop",{offset:1,"stop-color":"#fff","stop-opacity":0},$e);let le=ge("mask",{id:J,maskUnits:"userSpaceOnUse",x:0,y:0,width:400,height:320},Q);return ge("rect",{x:0,y:0,width:400,height:320,fill:`url(#${J}g)`},le),`url(#${J})`}function Ke(v,H,B,W,J,Q,$e){let le=A(B,W,J,Q,$e),Xe=ge("g",{class:"ghost",mask:Ae(v,le.y0,le.y1)},H);ge("path",{d:le.d},Xe)}var re=[],ze=new Map,We=0,Ze=0,De=null,wt=null;function z(v){let H=Math.min(.05,Math.max(0,(v-Ze)/1e3));Ze=v;let B=!1;for(let W of re.slice())W.vis&&W.awake&&(W.awake=!!W.tick(H,v),B=B||W.awake);We=B?requestAnimationFrame(z):0}function ne(v){v.awake=!0,We||(Ze=performance.now(),We=requestAnimationFrame(z))}var we=()=>{R(!!wt?.matches),re.forEach(ne)};function oe(){De||(De=new IntersectionObserver(v=>{for(let H of v){let B=ze.get(H.target);B&&(B.vis=H.isIntersecting,B.vis&&ne(B))}},{rootMargin:"80px"}),wt=matchMedia("(prefers-reduced-motion: reduce)"),R(wt.matches),wt.addEventListener("change",we))}function Oe(){We&&cancelAnimationFrame(We),We=0,De?.disconnect(),De=null,wt?.removeEventListener("change",we),wt=null}function je(v,H){oe();let B={stage:v,tick:H,vis:!1,awake:!0};re.push(B),ze.set(v,B),De.observe(v),H(0,performance.now());let W=!1;return{wake:()=>{W||ne(B)},unregister:()=>{W||(W=!0,re=re.filter(J=>J!==B),ze.get(v)===B&&(ze.delete(v),De?.unobserve(v)),re.length||Oe())}}}function ie(v,H){let B=0,W=le=>{let Xe=v.getBoundingClientRect();return[(le.clientX-Xe.left)/Xe.width*400,(le.clientY-Xe.top)/Xe.height*320]},J=le=>{clearTimeout(B),H.move(W(le),le)},Q=le=>{clearTimeout(B),le.pointerType!=="mouse"&&v.releasePointerCapture?.(le.pointerId),H.down?H.down(W(le),le):H.move(W(le),le)},$e=le=>{clearTimeout(B),B=window.setTimeout(()=>H.leave(le),le.pointerType==="mouse"?0:1400)};return v.addEventListener("pointermove",J),v.addEventListener("pointerdown",Q),v.addEventListener("pointerleave",$e),()=>{clearTimeout(B),v.removeEventListener("pointermove",J),v.removeEventListener("pointerdown",Q),v.removeEventListener("pointerleave",$e)}}function et(){let v=[];return{add:H=>{v.push(H)},on:(H,B,W,J)=>{let Q=W;H.addEventListener(B,Q,J),v.push(()=>H.removeEventListener(B,Q,J))},dispose:()=>{let H=v;v=[];for(let B=H.length-1;B>=0;B--)H[B]()}}}var xe={plate:"#ffffff",hi:"#232327",edge:"#a4a4ac",mid:"#c3c3c9",lo:"#e0e0e4"},be={plate:"#08090a",hi:"#d0d6e0",edge:"#5b5d64",mid:"#3e3e44",lo:"#29292d"},Le=["plate","hi","edge","mid","lo"],_e=v=>Le.map(H=>`--hl-${H}:var(--hairline-${H},${v[H]});`).join(""),Ue="cubic-bezier(0.5,0,0.1,1)",Pe=":where([data-hairline]>svg)";function Ve(v){let H=Object.fromEntries(Le.map(B=>[B,`light-dark(${xe[B]},${be[B]})`]));return[`:where([data-hairline]){display:block;position:relative;aspect-ratio:5/4;touch-action:pan-y;user-select:none;-webkit-user-select:none;--hl-sw:var(--hairline-stroke,0.9);${_e(xe)}}`,v?`:where([data-hairline]){${_e(H)}}`:"",`:where(.dark,[data-theme="dark"]) :where([data-hairline]){${_e(be)}}`,`:where([data-hairline][data-hairline-theme="light"]){${_e(xe)}}`,`:where([data-hairline][data-hairline-theme="dark"]){${_e(be)}}`,":where([data-hairline]:focus-visible){outline:1.5px solid var(--hl-hi);outline-offset:2px}",`${Pe}{position:absolute;inset:0;width:100%;height:100%;display:block}`,":where([data-hairline]>[data-hairline-live]){position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",`${Pe} :where(path,polygon,ellipse,line){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${Ue}}`,`${Pe} :where(.nf){fill:none}`,`${Pe} :where(.fo){stroke:none}`,`${Pe} :where(.sil){stroke:var(--hl-edge)}`,`${Pe} :where(.hi){stroke:var(--hl-hi)}`,`${Pe} :where(.lo){stroke:var(--hl-lo)}`,`${Pe} :where(.dash){stroke-dasharray:1 3}`,`${Pe} :where(.dot){stroke:none;fill:var(--hl-hi);transition:fill 260ms ${Ue}}`,`${Pe} :where(.dot.m){fill:var(--hl-edge)}`,`${Pe} :where(.dot.off){fill:var(--hl-lo)}`,`${Pe} :where(.ghost path){fill:none;stroke:var(--hl-mid)}`].join("")}var Ce=new WeakSet;function Fe(v){if(Ce.has(v))return;Ce.add(v);let H=v.nodeType===9?v:v.ownerDocument,B=H.defaultView,W=Ve(!!B?.CSS?.supports?.("color","light-dark(#000,#fff)"));if(B&&"adoptedStyleSheets"in v)try{let Q=new B.CSSStyleSheet;Q.replaceSync(W),v.adoptedStyleSheets=[...v.adoptedStyleSheets,Q];return}catch{}let J=H.createElement("style");J.setAttribute("data-hairline-style",""),J.textContent=W,(v.nodeType===9?H.head??H.documentElement:v).appendChild(J)}return c(u)})();var{Cam:Cu,circ:cl,clamp:Xr,disposer:Ru,extremes:Hu,facing:Au,fit:ju,lerp:Jr,mk:Rt,place:dl,pointer:Iu,poly:ml,prism:Zr,proj:qu,rad:ul,register:Ou,ringAt:pl,rings:Qr,seg:ds,spring:gl,stepS:fl,tdone:ei,tset:ti,tval:ni,tween:si,unproj:_u}=dn,Mn=140,Un=104,Vt=3,To=6,Co=20,Ps=13,ms=16,Nu=[30,22,38,18,27,24],oi=[116,92,124,104,82,110],us=17,hl=2.4,Ns=24,bl=28,xn=7,Bn=[92,Co+Ps+2],Pu=380,ri=n=>Co+n*Ps,yl=(n,e,s)=>n.map(r=>({u:r.u+e,v:r.v+s,nu:r.nu,nv:r.nv})),vl=(n,e,s,r)=>{let t=Math.cos(r),a=Math.sin(r);return n.map(c=>({u:e+c.u*t-c.v*a,v:s+c.u*a+c.v*t,nu:c.nu*t-c.nv*a,nv:c.nu*a+c.nv*t}))};function wl({stage:n,svg:e,read:s},r,t="idle"){let a=Ru(),c=r,u=Cu(45,.5,1.72);ju(u,[[0,0,0],[Mn,0,0],[0,Un,0],[Mn,Un,0],[Mn,0,Ns+18],[0,0,Ns+18],[Mn+us+bl-10,Un-12,Ns],[Mn-18,Un-12,Ns]],200,160);let h=qu(u),b=Au(u),E=Rt("g",{},e),[$,M]=Qr(0,0,Mn,Un,5,1.4),x=Zr(h,b,$,M,0,Vt);Rt("path",{d:x.sil,class:"sil"},E),Rt("path",{d:x.crease,class:"nf lo"},E);let k=[];for(let ge=0;ge<To;ge++){let Ne=ri(ge),ke=Rt("path",{class:"nf lo"},E),T=Rt("path",{class:"nf"},E),K=Rt("path",{class:"nf lo"},E),Me=Rt("circle",{r:1.1,class:"dot off"},E),[Ae]=Qr(ms-9,Ne-2.6,ms-4,Ne+2.6,1.2,.6);ke.setAttribute("d",ml(pl(h,Ae,Vt))),k.push({y:Ne,title:T,rule:K,end:Me,grow:si(0),last:-1})}let D=Rt("path",{class:"nf dash"},E),V=Rt("circle",{r:1.3,class:"dot m"},E),I=Rt("path",{class:"nf hi"},E),Y=Rt("path",{class:"nf lo"},E),S=Rt("path",{class:"nf lo"},E),_=Rt("path",{class:"sil"},E),pe=Rt("path",{class:"nf lo"},E),X=Rt("path",{class:"nf lo"},E),Te=cl(us,48),Se=cl(us-hl,48),[ce,U]=Qr(0,-xn/2,bl,xn/2,xn/2,1),L=ul(25),F=gl(Bn[0]),A=gl(Bn[1]),te=si(16),R=si(0),G=-1,he=!1,fe="",ve=Math.round((Bn[1]-Co)/Ps),Re={on:t==="empty",t0:1/0,row:-1,done:!1};function Ye(ge){Re.on=!1,Re.done=!0,ti(R,-90,ge,0),S.classList.remove("lo"),k.forEach(Ne=>Ne.end.classList.replace("off","m"))}function Ge(ge){let Ne=F.x,ke=A.x,T=Ns+ni(te,ge),K=ni(R,ge),Me=[Ne,ke,T,K].map(ie=>ie.toFixed(2)).join();if(k.forEach((ie,et)=>{let xe=ni(ie.grow,ge);if(Math.abs(xe-ie.last)<.001)return;ie.last=xe;let be=ms+Nu[et]*Xr(xe*1.6,0,1),Le=Jr(ms,oi[et],xe);ie.title.setAttribute("d",xe>0?ds(h(ms,ie.y,Vt),h(be,ie.y,Vt)):""),ie.rule.setAttribute("d",Le>be+2?ds(h(be+3,ie.y,Vt),h(Le,ie.y,Vt)):""),dl(ie.end,h(oi[et]+6,ie.y,Vt)),ie.end.setAttribute("visibility",xe>.98?"visible":"hidden")}),Me===fe)return;fe=Me;let Ae=yl(Te,Ne,ke),Ke=yl(Se,Ne,ke),re=Zr(h,b,Ae,Ke,T,T+2);I.setAttribute("d",re.sil),Y.setAttribute("d",ml(pl(h,Ke,T+2)));let ze=ul(K),We=us-hl-1;S.setAttribute("d",ds(h(Ne-We*Math.cos(ze),ke-We*Math.sin(ze),T+2),h(Ne+We*Math.cos(ze),ke+We*Math.sin(ze),T+2)));let[Ze,De]=Hu(h,Ae);D.setAttribute("d",ds(h(Ze.u,Ze.v,T),h(Ze.u,Ze.v,Vt))+ds(h(De.u,De.v,T),h(De.u,De.v,Vt))),dl(V,h(Ne,ke,Vt));let wt=Ne+(us+.5)*Math.cos(L),z=ke+(us+.5)*Math.sin(L),ne=Zr(h,b,vl(ce,wt,z,L),vl(U,wt,z,L),T,T+xn*.6);_.setAttribute("d",ne.sil),pe.setAttribute("d",ne.crease);let we=wt+6*Math.cos(L),oe=z+6*Math.sin(L),Oe=-Math.sin(L)*(xn/2-.6),je=Math.cos(L)*(xn/2-.6);X.setAttribute("d",ds(h(we-Oe,oe-je,T+xn*.6),h(we+Oe,oe+je,T+xn*.6)))}function Qe(ge,Ne){ge===G&&!Ne||(G=ge,k.forEach((ke,T)=>ke.title.classList.toggle("hi",T===ge)),I.classList.toggle("hi",ge<0),s.textContent=Ne??(ge<0?"rest":`row ${ge+1}`))}let at=Ou(n,(ge,Ne)=>{if(Re.on&&Ne>=Re.t0){let T=(Ne-Re.t0)/Pu,K=Math.floor(T);if(K>=To)Ye(Ne),F.t=Bn[0],A.t=Bn[1],Qe(-1,"0 found");else{let Me=T-K,Ae=ms+6,Ke=oi[K]-8;F.t=K%2?Jr(Ke,Ae,Me):Jr(Ae,Ke,Me),A.t=ri(K),K!==Re.row&&(Re.row>=0&&k[Re.row].end.classList.replace("off","m"),Re.row=K,Qe(K,`row ${K+1}\\xB70`))}}let ke=Re.on;return fl(F,ge)&&(ke=!0),fl(A,ge)&&(ke=!0),Ge(Ne),(!ei(te,Ne)||!ei(R,Ne))&&(ke=!0),k.forEach(T=>{ei(T.grow,Ne)||(ke=!0)}),ke});a.add(at.unregister);{let ge=performance.now();k.forEach((Ne,ke)=>ti(Ne.grow,1,ge,80+Math.abs(ke-ve)*c)),ti(te,0,ge,120),Re.t0=ge+80+To*c+420,at.wake()}a.add(Iu(n,{move:([ge,Ne])=>{let[ke,T]=_u(u,ge,Ne,Vt);if(ke<-10||ke>Mn+10||T<-10||T>Un+10)return Ot();he=!0,Re.on&&Ye(performance.now()),F.t=Xr(ke,18,Mn-18),A.t=Xr(T,12,Un-12);let K=Math.round((A.t-Co)/Ps);Qe(K>=0&&K<To&&Math.abs(A.t-ri(K))<Ps/2?K:-1),at.wake()},leave:Ot}));function Ot(){he&&(he=!1,F.t=Bn[0],A.t=Bn[1],Re.done?Qe(-1,"0 found"):Re.on||Qe(-1),at.wake())}return s.textContent=t==="empty"?"reading":"rest",a.add(()=>e.replaceChildren()),{set:ge=>{c=ge},destroy:a.dispose}}var{Cam:Du,circ:Uu,disposer:Bu,extremes:Fu,fit:zu,mk:Qt,poly:$l,pointer:Wu,prism:El,proj:Gu,facing:Ku,register:Vu,ringAt:Ml,rings:ii,seg:Ro,tdone:xl,tset:Ho,tval:Sl,tween:kl,unproj:Yu}=dn,zn=140,Wn=104,Fn=4,Xu=6,Ju=16,Zu=14,Ao=14,Qu=[34,22,30,18,27,24],ep=[118,96,124,104,86,112],qo=40,jo=7,Io=3,ai=zn/2,li=(qo+Wn-4)/2,ci=4.2,tp=n=>Ju+n*Zu,np=(n,e,s)=>n.map(r=>({u:r.u+e,v:r.v+s,nu:r.nu,nv:r.nv}));function Ll({stage:n,svg:e,read:s}){let r=Bu(),t=Du(45,.5,1.87);zu(t,[[0,0,0],[zn,0,0],[0,Wn,0],[zn,Wn,0],[0,qo,jo+20],[zn,Wn,jo+20]],200,160);let a=Gu(t),c=Ku(t),u=Qt("g",{},e),[h,b]=ii(0,0,zn,Wn,6,1.4),E=El(a,c,h,b,0,Fn);Qt("path",{d:E.sil,class:"sil"},u),Qt("path",{d:E.crease,class:"nf lo"},u);let $=[];for(let L=0;L<Xu;L++){let F=Qt("path",{class:L<2?"nf":"nf lo"},u),A=Qt("path",{class:"nf lo"},u);$.push({y:tp(L),title:F,rule:A,grow:kl(0),last:-1})}let M=Qt("path",{class:"nf dash"},u),x=Qt("path",{class:"sil"},u),k=Qt("path",{class:"nf lo"},u),D=Qt("path",{class:"nf lo"},u),V=Qt("path",{class:"nf lo"},u),[I,Y]=ii(4,qo,zn-4,Wn-4,5,1.2),S=np(Uu(ci,32),ai,li),[_]=ii(ai-1.6,li+ci-.6,ai+1.6,li+ci+7,1.4,.5),pe=kl(16),X="";function Te(L){$.forEach((he,fe)=>{let ve=Sl(he.grow,L);if(Math.abs(ve-he.last)<.001)return;he.last=ve;let Re=Ao+Qu[fe]*Math.min(1,ve*1.6),Ye=Ao+(ep[fe]-Ao)*ve;he.title.setAttribute("d",ve>0?Ro(a(Ao,he.y,Fn),a(Re,he.y,Fn)):""),he.rule.setAttribute("d",Ye>Re+2?Ro(a(Re+3,he.y,Fn),a(Ye,he.y,Fn)):"")});let F=jo+Sl(pe,L),A=F.toFixed(2);if(A===X)return;X=A;let te=El(a,c,I,Y,F,F+Io);x.setAttribute("d",te.sil),k.setAttribute("d",te.crease),D.setAttribute("d",$l(Ml(a,S,F+Io))),V.setAttribute("d",$l(Ml(a,_,F+Io)));let[R,G]=Fu(a,I);M.setAttribute("d",Ro(a(R.u,R.v,F),a(R.u,R.v,Fn))+Ro(a(G.u,G.v,F),a(G.u,G.v,Fn)))}let Se=Vu(n,(L,F)=>(Te(F),!xl(pe,F)||$.some(A=>!xl(A.grow,F))));r.add(Se.unregister);{let L=performance.now();$.forEach((F,A)=>Ho(F.grow,1,L,80+A*60)),Ho(pe,0,L,260),Se.wake()}let ce=0;r.add(Wu(n,{move:([L,F])=>{let[A,te]=Yu(t,L,F,jo+Io);if(!(A>0&&A<zn&&te>qo-6&&te<Wn))return U();if(D.classList.contains("hi"))return;D.classList.replace("lo","hi"),V.classList.replace("lo","hi"),s.textContent="latched";let G=performance.now(),he=++ce;Ho(pe,3,G,0),setTimeout(()=>{he===ce&&(Ho(pe,0,performance.now(),0),Se.wake())},180),Se.wake()},leave:U}));function U(){D.classList.contains("hi")&&(D.classList.replace("hi","lo"),V.classList.replace("hi","lo"),s.textContent="sealed")}return s.textContent="sealed",r.add(()=>e.replaceChildren()),{destroy:r.dispose}}var sp="A ruled index sheet under a reading glass: the glass reads the rows for the query.";function Tl(n,e,s){dn.inject(document),n.setAttribute("data-hairline","loupe"),n.setAttribute("role","img"),n.setAttribute("aria-label",sp);let r=dn.mk("svg",{viewBox:"0 0 400 320","aria-hidden":"true"},n),t="",c=wl({stage:n,svg:r,read:{get textContent(){return t},set textContent(u){t=u==null?"":String(u),e(t)}}},45,s);return()=>{c.destroy(),r.remove()}}var op="A ruled sheet in a tray, its title showing; a latched lid with a keyhole covers the rest.";function Cl(n,e){dn.inject(document),n.setAttribute("data-hairline","latch"),n.setAttribute("role","img"),n.setAttribute("aria-label",op);let s=dn.mk("svg",{viewBox:"0 0 400 320","aria-hidden":"true"},n),r="",a=Ll({stage:n,svg:s,read:{get textContent(){return r},set textContent(c){r=c==null?"":String(c),e(r)}}});return()=>{a.destroy(),s.remove()}}var rp=\'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>\',ip=45,Bt=(n,e,s="")=>{let r=document.createElement(n);return r.className=e,s&&(r.innerHTML=s),r},Oo=null;function ap(n){Oo??(Oo=document.createElement("canvas").getContext("2d"));let e=getComputedStyle(n),s=parseFloat(e.paddingLeft);if(!Oo)return s;Oo.font=`${e.fontWeight} ${e.fontSize} ${e.fontFamily}`;let r=n.clientWidth-parseFloat(e.paddingRight);return Math.min(s+Oo.measureText(n.value).width+4,r)}function lp(n){let e=n.querySelector(".search-container"),s=n.querySelector(".search-space"),r=n.querySelector(".search-bar"),t=n.querySelector(".search-layout");if(!e||!s||!r||!t)return;let a=Bt("span","gsn-search-icon",rp),c=Bt("span","gsn-search-count"),u=Bt("span","gsn-search-thread");u.innerHTML=\'<svg aria-hidden="true"><path pathLength="1"/></svg>\';let h=Bt("div","gsn-search-state"),b=Bt("div","gsn-search-figure"),E=Bt("p","gsn-search-title"),$=Bt("p","gsn-search-hint"),M=Bt("button","gsn-search-clear");M.type="button",M.textContent="Clear search",h.append(b,E,$,M);let x=Bt("div","gsn-search-foot"),k=Bt("span","gsn-search-read");x.append(k,Bt("span","gsn-search-keys","<kbd>\\u2191\\u2193</kbd> move <kbd>\\u21B5</kbd> open <kbd>esc</kbd> close")),s.prepend(a),s.append(c,u,h,x),s.classList.add("gsn-search-dressed");let D="closed",V=null,I=new Set,Y=ce=>{V?.();let U=Bt("div","gsn-search-figure");b.replaceWith(U),b=U,V=Tl(b,L=>k.textContent=`loupe \\xB7 ${L}`,ce)},S=()=>{let ce=s.getBoundingClientRect(),U=r.getBoundingClientRect(),L=b.getBoundingClientRect(),F=U.left-ce.left+ap(r),A=U.bottom-ce.top-14,te=L.left-ce.left+L.width*.56,R=L.top-ce.top+L.height*.34;u.querySelector("path").setAttribute("d",`M${F} ${A}L${te} ${R}`),u.classList.remove("run"),u.offsetWidth,u.classList.add("run")},_=()=>Array.from(t.querySelectorAll(".result-card:not(.no-match)")),pe=()=>{let ce=new Set,U=0;for(let L of _()){let F=L.id||L.getAttribute("href")||"";ce.add(F),!(I.has(F)||L.classList.contains("gsn-enter"))&&(L.style.setProperty("--gsn-delay",`${U++*ip}ms`),L.classList.add("gsn-enter"))}I=ce},X=()=>{let ce=r.value.trim(),U=e.classList.contains("active"),L=!!t.querySelector(".result-card.no-match"),F=_().length,A=U?ce?L?"empty":F?"results":D==="closed"?"idle":D:"idle":"closed";if(A==="results"?pe():I=new Set,c.textContent=A==="results"?`${String(F).padStart(2,"0")} found`:A==="empty"?"0 found":"",A==="empty"&&(E.textContent=`No results for \\u201C${ce}\\u201D`,$.textContent="Try fewer words, or filter by #tag."),A===D)return;let te=D;D=A,s.dataset.gsnMode=A,A==="idle"?(E.textContent="Search the notes",$.textContent="Titles, text and #tags. Move over the sheet to read it.",Y("idle")):A==="empty"?(Y("empty"),te!=="closed"&&requestAnimationFrame(S)):(V?.(),V=null,k.textContent=A==="results"?"":k.textContent)},Te=()=>{r.value="",r.dispatchEvent(new Event("input",{bubbles:!0})),r.focus()};M.addEventListener("click",Te),r.addEventListener("input",X);let Se=new MutationObserver(X);return Se.observe(e,{attributes:!0,attributeFilter:["class"]}),Se.observe(t,{childList:!0,subtree:!0}),X(),()=>{Se.disconnect(),r.removeEventListener("input",X),M.removeEventListener("click",Te),V?.();for(let ce of[a,c,u,h,x])ce.remove();s.classList.remove("gsn-search-dressed"),delete s.dataset.gsnMode}}function Rl(n){let e=Array.from(n.querySelectorAll(".search")).filter(s=>!s.querySelector(".gsn-search-dressed")).map(lp);return()=>e.forEach(s=>s?.())}var Gn=n=>1-Math.pow(1-n,3),cp=n=>1+2.2*Math.pow(n-1,3)+1.2*Math.pow(n-1,2),Sn=(n,e,s)=>Math.max(e,Math.min(s,n)),Yt=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,Kn=n=>n.replace(/[&<>"\']/g,e=>`&#${e.charCodeAt(0)};`);function dp(n,e){let s=[],r=new Map,t=(R,G,he,fe,ve="",Re=[])=>r.has(R)?r.get(R):(r.set(R,s.length),s.push({id:R,title:G,kind:he,page:fe,desc:ve,tags:Re,x:0,y:0,vx:0,vy:0,fixed:!1,r:3,deg:0,outs:0,ins:0,comp:0,btw:0,hop:0,born:0}),s.length-1),a=R=>R.startsWith("tags/")?"tag":R.endsWith("/index")?"folder":"note";for(let R of Object.values(n)){let G=(R.content??"").replace(/\\s+/g," ").trim();t(R.slug,R.title||R.slug,a(R.slug),!0,G,R.tags??[])}let c=new Map,u=(R,G,he)=>{if(R===G)return;let fe=R<G?`${R}|${G}`:`${G}|${R}`;c.has(fe)||c.set(fe,{a:R,b:G,rel:he})},h=R=>{let G=R.replace(/^\\.?\\/+|\\/+$/g,"").split("#")[0];return G===""&&(G="index"),r.has(G)?r.get(G):r.has(`${G}/index`)?r.get(`${G}/index`):-1},b=R=>{let G=`${R}/index`,he=R.split("/").pop().replace(/-/g," "),fe=t(G,he[0].toUpperCase()+he.slice(1),"folder",!1),ve=R.split("/").slice(0,-1).join("/");return ve&&u(b(ve),fe,"contains"),fe};for(let R of Object.values(n)){let G=r.get(R.slug);for(let fe of R.links??[]){let ve=h(fe);ve<0||ve===G||(s[G].outs++,s[ve].ins++,u(G,ve,"link"))}let he=R.slug.split("/");if(he.length>1){let fe=he.slice(0,R.slug.endsWith("/index")?-2:-1).join("/");fe&&u(b(fe),G,"contains")}for(let fe of R.tags??[]){let ve=t(`tags/${fe}`,`#${fe}`,"tag",!1);u(ve,G,"tag")}}let E=[...c.values()],$=s.map(()=>[]);for(let R of E)$[R.a].push(R.b),$[R.b].push(R.a);s.forEach((R,G)=>{R.deg=$[G].length,R.r=R.kind==="folder"?5+Math.sqrt(R.deg)*.9:2.2+Math.sqrt(R.deg)*1.25});let M=0,x=[];for(let R=0;R<s.length;R++){if(s[R].comp)continue;M++;let G=0,he=[R];for(s[R].comp=M;he.length;){let fe=he.pop();G++;for(let ve of $[fe])s[ve].comp||(s[ve].comp=M,he.push(ve))}x.push(G)}let k=x.indexOf(Math.max(...x))+1,D=$.map(R=>new Set(R)),V=0,I=0;$.forEach((R,G)=>{if(R.length<2)return;let he=0;for(let fe=0;fe<R.length;fe++)for(let ve=fe+1;ve<R.length;ve++)D[R[fe]].has(R[ve])&&he++;V+=he/(R.length*(R.length-1)/2),I++});let Y=s.length,S=new Float64Array(Y),_=0,pe=0,X=0;for(let R=0;R<Y;R++){let G=[],he=Array.from({length:Y},()=>[]),fe=new Float64Array(Y),ve=new Int32Array(Y).fill(-1);fe[R]=1,ve[R]=0;let Re=[R];for(let Ge=0;Ge<Re.length;Ge++){let Qe=Re[Ge];G.push(Qe);for(let at of $[Qe])ve[at]<0&&(ve[at]=ve[Qe]+1,Re.push(at)),ve[at]===ve[Qe]+1&&(fe[at]+=fe[Qe],he[at].push(Qe))}if(s[R].comp===k)for(let Ge of Re)Ge!==R&&(_=Math.max(_,ve[Ge]),pe+=ve[Ge],X++);let Ye=new Float64Array(Y);for(;G.length;){let Ge=G.pop();for(let Qe of he[Ge])Ye[Qe]+=fe[Qe]/fe[Ge]*(1+Ye[Ge]);Ge!==R&&(S[Ge]+=Ye[Ge])}}let Te=Y>2?1/((Y-1)*(Y-2)):1;s.forEach((R,G)=>R.btw=S[G]*Te);let Se=new Map;s.map((R,G)=>G).sort((R,G)=>S[G]-S[R]).forEach((R,G)=>Se.set(R,G+1));let ce=r.get(e)??r.get("index")??0,U=new Int32Array(Y).fill(-1);U[ce]=0;let L=[ce];for(let R=0;R<L.length;R++)for(let G of $[L[R]])U[G]<0&&(U[G]=U[L[R]]+1,L.push(G));let F=Math.max(...U)+1;s.forEach((R,G)=>R.hop=U[G]<0?F:U[G]);let te=[[0,0],[1,1],[2,2],[3,3],[4,7],[8,15],[16,31],[32,1/0]].map(([R,G])=>({label:R===G?String(R):G===1/0?`${R}+`:`${R}\\u2013${G}`,lo:R,hi:G,n:s.filter(he=>he.deg>=R&&he.deg<=G).length}));return{nodes:s,edges:E,adj:$,btwRank:Se,stats:{folders:s.filter(R=>R.kind==="folder").length,tags:s.filter(R=>R.kind==="tag").length,density:Y>1?2*E.length/(Y*(Y-1)):0,avgDeg:Y?2*E.length/Y:0,comps:M,largest:Math.max(...x),isolates:s.filter(R=>R.deg===0).length,clustering:I?V/I:0,diameter:_,avgPath:X?pe/X:0,hist:te}}}function mp(n){let e=Math.PI*(3-Math.sqrt(5));n.nodes.forEach((s,r)=>{let t=9*Math.sqrt(.5+r);s.x=t*Math.cos(r*e),s.y=t*Math.sin(r*e)})}function Hl(n,e){let s=n.nodes,r=s.length;for(let t=0;t<r;t++){let a=s[t];for(let c=t+1;c<r;c++){let u=s[c],h=u.x-a.x,b=u.y-a.y,E=h*h+b*b;if(E>16e4)continue;E<1&&(h=Math.random()-.5,b=Math.random()-.5,E=1);let $=-38*e/E;a.vx+=h*$,a.vy+=b*$,u.vx-=h*$,u.vy-=b*$}}for(let t of n.edges){let a=s[t.a],c=s[t.b],u=c.x+c.vx-a.x-a.vx,h=c.y+c.vy-a.y-a.vy,b=Math.sqrt(u*u+h*h)||1,E=Math.max(a.deg,c.deg),$=t.rel==="link"?54:t.rel==="tag"?40:22+Math.sqrt(E)*2.6,M=(b-$)/b*e*(1/Math.max(1,Math.min(a.deg,c.deg))),x=a.deg/(a.deg+c.deg||1);c.vx-=u*M*x,c.vy-=h*M*x,a.vx+=u*M*(1-x),a.vy+=h*M*(1-x)}for(let t of s){let a=t.deg===0?.06:.025;t.vx-=t.x*a*e,t.vy-=t.y*a*e,t.fixed&&(t.vx=0,t.vy=0),t.vx*=.6,t.vy*=.6,t.x+=t.vx,t.y+=t.vy}}function Ds(n){n=n.trim();let e=n.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(e){let r=e[1];return r.length===3&&(r=[...r].map(t=>t+t).join("")),[0,2,4].map(t=>parseInt(r.slice(t,t+2),16))}let s=n.match(/[\\d.]+/g);return s?[+s[0],+s[1],+s[2]]:[128,128,128]}var kn=(n,e,s)=>[n[0]+(e[0]-n[0])*s,n[1]+(e[1]-n[1])*s,n[2]+(e[2]-n[2])*s],It=(n,e=1)=>`rgb(${n[0]|0} ${n[1]|0} ${n[2]|0}${e<1?` / ${e.toFixed(3)}`:""})`,up={note:\'<path d="M8 6h16l8 8v22H8z"/><path d="M24 6v8h8" class="lo"/><path d="M13 20h14M13 25h14M13 30h9" class="lo"/>\',folder:\'<path d="M6 12h18l4 4h8v20H6z"/><path d="M10 8h14l4 4" class="lo"/><path d="M11 22h20M11 27h20M11 32h12" class="lo"/>\',tag:\'<path d="M6 8h15l14 14-13 13L8 21z"/><circle cx="13" cy="14" r="2.4" class="lo"/>\'},Al=(n,e=40)=>`<svg class="gsn-gp-glyph" viewBox="0 0 40 40" width="${e}" height="${e}" aria-hidden="true">${up[n]}</svg>`,pp={note:"Note",folder:"Folder",tag:"Tag"};function di(n,e=0){return n.toLocaleString("en-US",{minimumFractionDigits:e,maximumFractionDigits:e})}function jl(n){let{stage:e,aside:s,focus:r}=n,t=document.createElement("div");t.className="gsn-graph-view",t.innerHTML=\'<canvas aria-label="Global graph of every note" role="img"></canvas><div class="gsn-graph-hud"><span class="gsn-graph-hud-l">Global graph</span><span class="gsn-graph-hud-r"></span></div><p class="gsn-graph-hint">Drag to pan \\xB7 scroll to zoom \\xB7 click a node to select \\xB7 double-click to open</p>\',e.prepend(t);let a=t.querySelector("canvas"),c=t.querySelector(".gsn-graph-hud-r"),u=a.getContext("2d"),h=document.createElement("section");h.className="gsn-gp",h.setAttribute("aria-label","Graph details"),s.prepend(h);let b=null,E=!0,$=0,M=0,x=performance.now(),k=0,D=0,V=1,I={x:0,y:0,k:1},Y=null,S=!1,_=-1,pe=0,X=-1,Te=0,Se=0,ce=new Set,U="network",L=F();function F(){let z=getComputedStyle(e),ne=(Oe,je)=>z.getPropertyValue(Oe).trim()||je,we=Ds(ne("--gsn-bg","#f3f1ec")),oe=Ds(ne("--gsn-fg","#161616"));return{bg:we,fg:oe,muted:Ds(ne("--gsn-muted","#5a5853")),line:Ds(ne("--gsn-rule","#d0cec9")),accent:Ds(ne("--gsn-accent-ink","#ff973f")),sans:ne("--gsn-sans","sans-serif"),serif:ne("--gsn-serif","serif"),mono:ne("--codeFont","monospace")}}let A=(z,ne)=>[z*I.k+I.x,ne*I.k+I.y],te=(z,ne)=>[(z-I.x)/I.k,(ne-I.y)/I.k];function R(){let z=t.getBoundingClientRect();V=Math.min(2,window.devicePixelRatio||1),k=Math.max(1,z.width),D=Math.max(1,z.height),a.width=Math.round(k*V),a.height=Math.round(D*V),a.style.width=`${k}px`,a.style.height=`${D}px`,b&&!S&&(Y=null,Object.assign(I,G())),ve()}function G(){if(!b)return{...I};let z=1/0,ne=-1/0,we=1/0,oe=-1/0;for(let je of b.nodes)z=Math.min(z,je.x),ne=Math.max(ne,je.x),we=Math.min(we,je.y),oe=Math.max(oe,je.y);let Oe=Sn(Math.min((k-80)/(ne-z||1),(D-120)/(oe-we||1)),.2,2.4);return{k:Oe,x:k/2-(z+ne)/2*Oe,y:D/2-(we+oe)/2*Oe+10}}function he(z,ne=700){if(Yt())return Object.assign(I,z),ve();Y={from:{...I},to:z,t:performance.now(),dur:ne},ve()}function fe(z,ne){if(!b)return-1;let[we,oe]=te(z,ne),Oe=-1,je=1/0;return b.nodes.forEach((ie,et)=>{if(performance.now()<x+ie.born)return;let xe=Math.hypot(ie.x-we,ie.y-oe),be=ie.r+6/I.k;xe<be&&xe<je&&(je=xe,Oe=et)}),Oe}function ve(){!$&&E&&($=requestAnimationFrame(Re))}function Re(z){if($=0,!b)return;if(M>.004&&(Hl(b,M),M*=.985),Y){let Oe=Sn((z-Y.t)/Y.dur,0,1),je=Gn(Oe);I.x=Y.from.x+(Y.to.x-Y.from.x)*je,I.y=Y.from.y+(Y.to.y-Y.from.y)*je,I.k=Y.from.k+(Y.to.k-Y.from.k)*je,Oe>=1&&(Y=null)}let ne=X>=0?1:0;Se+=(ne-Se)*.12,Math.abs(ne-Se)<.002&&(Se=ne),Ge(z);let we=z<x+Ye+900,oe=M>.004||Y||Se!==ne||we||_>=0||X>=0;(oe&&!Yt()||oe&&(M>.004||Y||we))&&ve()}let Ye=0;function Ge(z){if(!b)return;let{nodes:ne,edges:we}=b,oe=z-x;u.setTransform(V,0,0,V,0,0),u.clearRect(0,0,k,D);let Oe=be=>Yt()?1:Sn((oe-be.born)/520,0,1),je=.5-.5*Math.cos((z-pe)/1600*Math.PI*2),ie=be=>be.deg===0?kn(L.fg,L.bg,.62):be.kind==="tag"?kn(L.fg,L.bg,.4):kn(L.fg,L.bg,.18),et=be=>X>=0&&be!==X&&!ce.has(be);u.lineWidth=1;for(let be of we){let Le=ne[be.a],_e=ne[be.b],[Ue,Pe]=Le.born<=_e.born?[Le,_e]:[_e,Le],Ve=Yt()?1:Sn((oe-Ue.born-140)/620,0,1);if(Ve<=0)continue;let[Ce,Fe]=A(Ue.x,Ue.y),[v,H]=A(Pe.x,Pe.y),B=Ce+(v-Ce)*Gn(Ve),W=Fe+(H-Fe)*Gn(Ve),J=X>=0&&(be.a===X||be.b===X),Q=_>=0&&(be.a===_||be.b===_),$e=be.rel==="link"?kn(L.line,L.fg,.35):L.line,le=1;J?$e=kn(L.accent,L.bg,.15):Q?$e=kn(L.line,L.fg,.7):X>=0&&(le=1-.75*Se),u.strokeStyle=It($e,le),u.setLineDash(be.rel==="contains"&&!J?[2,3]:[]),u.beginPath(),u.moveTo(Ce,Fe),u.lineTo(B,W),u.stroke()}if(u.setLineDash([]),X>=0&&!Yt()){let be=ne[X],[Le,_e]=A(be.x,be.y);b.adj[X].forEach((Ue,Pe)=>{let Ve=((z-Te)/2200+Pe*.13)%1,Ce=Gn(Ve),[Fe,v]=A(ne[Ue].x,ne[Ue].y);u.fillStyle=It(L.accent,Math.sin(Ve*Math.PI)*.9),u.beginPath(),u.arc(Le+(Fe-Le)*Ce,_e+(v-_e)*Ce,1.8,0,Math.PI*2),u.fill()})}let xe=[];ne.forEach((be,Le)=>{let _e=Oe(be);if(_e<=0)return;let[Ue,Pe]=A(be.x,be.y);if(Ue<-40||Pe<-40||Ue>k+40||Pe>D+40)return;let Ve=Yt()?1:cp(_e),Ce=Math.max(1.4,be.r*Math.sqrt(I.k))*Ve,Fe=ie(be),v=1;if(et(Le)&&(v=1-.7*Se),Le===_&&Le!==X&&(Fe=kn(Fe,L.accent,.28+.32*je)),Le===X&&(Fe=L.accent),_e<1&&!Yt()&&(u.strokeStyle=It(L.fg,(1-_e)*.25),u.beginPath(),u.arc(Ue,Pe,Ce+10*_e,0,Math.PI*2),u.stroke()),Le===_&&!Yt()){let W=(z-pe)/1600%1;u.strokeStyle=It(L.accent,(1-W)*.35),u.beginPath(),u.arc(Ue,Pe,Ce+3+14*Gn(W),0,Math.PI*2),u.stroke()}if(Le===X&&!Yt())for(let W of[0,380]){let J=(z-Te-W)/2400%1;z-Te-W<0||(u.strokeStyle=It(L.accent,(1-J)*.45),u.beginPath(),u.arc(Ue,Pe,Ce+4+26*Gn(J),0,Math.PI*2),u.stroke())}be.kind==="folder"?(u.fillStyle=It(L.bg,v),u.strokeStyle=It(Fe,v),u.lineWidth=Le===X?1.6:1.2,u.beginPath(),u.arc(Ue,Pe,Ce,0,Math.PI*2),u.fill(),u.stroke(),u.fillStyle=It(Fe,v),u.beginPath(),u.arc(Ue,Pe,Math.max(1.2,Ce*.32),0,Math.PI*2),u.fill()):be.kind==="tag"?(u.fillStyle=It(L.bg,v),u.strokeStyle=It(Fe,v),u.lineWidth=1.2,u.beginPath(),u.arc(Ue,Pe,Ce,0,Math.PI*2),u.fill(),u.stroke()):(u.fillStyle=It(Fe,v),u.beginPath(),u.arc(Ue,Pe,Ce,0,Math.PI*2),u.fill()),ce.has(Le)&&Se>0&&(u.strokeStyle=It(kn(L.accent,L.fg,.5),Se*.7),u.lineWidth=1,u.beginPath(),u.arc(Ue,Pe,Ce+3,0,Math.PI*2),u.stroke()),u.lineWidth=1;let H=be.kind==="folder"||be.deg>=6;if(Le===_||Le===X||ce.has(Le)||H&&I.k>.45||I.k>1.7){let W=Le===_||Le===X,J=W?1:ce.has(Le)?.95:Sn((I.k-(H?.45:1.7))*2.5,0,.85)*(et(Le)?1-.8*Se:1);xe.push([Ue,Pe+Ce+12,J*_e,be.title,W&&Le===X?L.accent:W?L.fg:L.muted,be.kind==="folder"?1:0,W])}}),u.textAlign="center",u.lineJoin="round";for(let[be,Le,_e,Ue,Pe,Ve,Ce]of xe){if(_e<=.02)continue;u.font=Ve?`italic 400 ${Ce?16:14}px ${L.serif}`:`${Ce?500:400} ${Ce?12:11}px ${L.sans}`;let Fe=Ue.length>34?Ue.slice(0,33)+"\\u2026":Ue;u.strokeStyle=It(L.bg,_e*.9),u.lineWidth=3,u.strokeText(Fe,be,Le),u.fillStyle=It(Pe,_e),u.fillText(Fe,be,Le)}u.lineWidth=1}function Qe(z){U=z,at()}function at(){if(!b){h.innerHTML=\'<p class="gsn-gp-loading">Reading the network\\u2026</p>\';return}let z=X>=0?b.nodes[X]:null;!z&&U!=="network"&&(U="network");let ne=(ie,et,xe=!1)=>`<button type="button" role="tab" data-gp-tab="${ie}" aria-selected="${U===ie}"${xe?" disabled":""}>${et}</button>`,we=`<div class="gsn-gp-tabs" role="tablist">${ne("node","Node",!z)}${ne("links","Links",!z)}${ne("network","Network")}<span class="gsn-gp-ink" aria-hidden="true"></span></div>`,oe="",Oe=0,je=ie=>`<div class="gsn-gp-in" style="--i:${Oe++}">${ie}</div>`;if(U==="network"){let ie=b.stats,et=b.nodes.filter(Ce=>Ce.page).length,xe=(Ce,Fe,v=0,H="")=>`<div class="gsn-gp-tile"><span class="gsn-gp-k">${Ce}</span><span class="gsn-gp-v" data-count="${Fe}" data-digits="${v}">${di(0,v)}</span>${H?`<span class="gsn-gp-u">${H}</span>`:""}</div>`;oe+=je(`<h3 class="gsn-gp-title">Network</h3><p class="gsn-gp-sub">${di(et)} notes \\xB7 ${ie.folders} folders \\xB7 ${ie.tags} tags</p>`),oe+=je(`<div class="gsn-gp-tiles">${xe("Nodes",b.nodes.length)}${xe("Edges",b.edges.length)}${xe("Avg degree",ie.avgDeg,2)}${xe("Density",ie.density*100,2,"%")}${xe("Clustering",ie.clustering,3)}${xe("Components",ie.comps)}${xe("Diameter",ie.diameter)}${xe("Avg path",ie.avgPath,2)}</div>`);let be=Math.max(...ie.hist.map(Ce=>Ce.n),1),Le=z?ie.hist.findIndex(Ce=>z.deg>=Ce.lo&&z.deg<=Ce.hi):-1,_e=100/ie.hist.length,Ue=ie.hist.map((Ce,Fe)=>{let v=Ce.n/be*56,H=60-v;return`<g class="gsn-gp-bar${Fe===Le?" on":""}" data-tip="degree ${Ce.label} \\xB7 ${Ce.n} node${Ce.n===1?"":"s"}" style="--i:${Fe}"><rect class="hit" x="${Fe*_e}" y="0" width="${_e}" height="60"/><path d="M${Fe*_e+1} 60V${H+Math.min(2,v)}q0 -2 2 -2h${_e-6}q2 0 2 2V60z"/></g>`}).join("");oe+=je(`<div class="gsn-gp-sect"><span class="gsn-gp-k">Degree</span><span class="gsn-gp-tip" aria-live="polite">nodes per bin</span></div><svg class="gsn-gp-hist" viewBox="0 0 100 60" preserveAspectRatio="none" role="img" aria-label="Degree distribution">${Ue}</svg><div class="gsn-gp-axis">${ie.hist.map(Ce=>`<span>${Ce.label}</span>`).join("")}</div>`);let Pe=b.nodes.map((Ce,Fe)=>[Ce,Fe]).sort((Ce,Fe)=>Fe[0].deg-Ce[0].deg).slice(0,6),Ve=Pe[0]?.[0].deg||1;oe+=je(`<div class="gsn-gp-sect"><span class="gsn-gp-k">Hubs</span><span class="gsn-gp-tip">by degree</span></div><ol class="gsn-gp-hubs">${Pe.map(([Ce,Fe],v)=>`<li style="--i:${v}"><button type="button" data-gp-select="${Fe}"><span class="t">${Kn(Ce.title)}</span><span class="m" style="--w:${(Ce.deg/Ve).toFixed(3)}"></span><span class="d">${Ce.deg}</span></button></li>`).join("")}</ol>`),oe+=je(`<p class="gsn-gp-note">${ie.isolates} isolated \\xB7 largest component ${ie.largest} of ${b.nodes.length}</p>`)}else if(z){let ie=X;if(U==="node"){let et=z.page?`/${z.id.replace(/\\/index$/,"/")}`:"no page",xe=z.desc?Kn(z.desc.length>260?z.desc.slice(0,259).trimEnd()+"\\u2026":z.desc):\'<span class="gsn-gp-dim">No text yet.</span>\';oe+=je(`<div class="gsn-gp-id">${Al(z.kind)}<div><h3 class="gsn-gp-title">${Kn(z.title)}</h3><p class="gsn-gp-sub">${pp[z.kind]} \\xB7 ${Kn(et)}</p></div></div>`),oe+=je(`<p class="gsn-gp-desc">${xe}</p>`),z.tags.length&&(oe+=je(`<div class="gsn-gp-tags">${z.tags.map(_e=>`<span>#${Kn(_e)}</span>`).join("")}</div>`));let be=b.btwRank.get(ie)??0,Le=b.nodes.filter(_e=>_e.comp===z.comp).length;oe+=je(`<div class="gsn-gp-tiles"><div class="gsn-gp-tile"><span class="gsn-gp-k">Degree</span><span class="gsn-gp-v" data-count="${z.deg}" data-digits="0">0</span></div><div class="gsn-gp-tile"><span class="gsn-gp-k">Links out \\xB7 in</span><span class="gsn-gp-v">${z.outs} \\xB7 ${z.ins}</span></div><div class="gsn-gp-tile"><span class="gsn-gp-k">Betweenness</span><span class="gsn-gp-v" data-count="${z.btw*100}" data-digits="2">0</span><span class="gsn-gp-u">%</span></div><div class="gsn-gp-tile"><span class="gsn-gp-k">Rank</span><span class="gsn-gp-v">#${be}</span><span class="gsn-gp-u">of ${b.nodes.length}</span></div><div class="gsn-gp-tile wide"><span class="gsn-gp-k">Component</span><span class="gsn-gp-v" data-count="${Le}" data-digits="0">0</span><span class="gsn-gp-u">nodes reachable</span></div></div>`),oe+=je(`<div class="gsn-gp-actions">${z.page?`<button type="button" class="gsn-gp-open" data-gp-open="${Kn(z.id)}">Open note <span aria-hidden="true">\\u2192</span></button>`:""}<button type="button" class="gsn-gp-clear" data-gp-clear>Clear</button></div>`)}else{let et=be=>{let Le=b.edges.find(_e=>_e.a===ie&&_e.b===be||_e.b===ie&&_e.a===be);return Le.rel==="contains"?Le.a===ie?"contains":"in folder":Le.rel==="tag"?Le.a===ie?"tags":"tagged":Le.a===ie?"links to":"linked from"},xe=[...b.adj[ie]].sort((be,Le)=>b.nodes[Le].deg-b.nodes[be].deg);oe+=je(`<div class="gsn-gp-sect"><span class="gsn-gp-k">Linked connections</span><span class="gsn-gp-tip">${xe.length}</span></div>`),oe+=je(xe.length?`<ul class="gsn-gp-links">${xe.map((be,Le)=>`<li style="--i:${Math.min(Le,14)}"><button type="button" data-gp-select="${be}">${Al(b.nodes[be].kind,18)}<span class="t">${Kn(b.nodes[be].title)}</span><span class="r">${et(be)}</span></button></li>`).join("")}</ul>`:\'<p class="gsn-gp-note">Nothing links here yet.</p>\')}}h.innerHTML=we+`<div class="gsn-gp-body" data-tab="${U}">${oe}</div>`,Ot(),ge()}function Ot(){let z=h.querySelector(".gsn-gp-ink"),ne=h.querySelector(\'[aria-selected="true"]\');!z||!ne||(z.style.transform=`translateX(${ne.offsetLeft}px)`,z.style.width=`${ne.offsetWidth}px`)}function ge(){let z=h.querySelectorAll("[data-count]"),ne=performance.now(),we=Yt()?0:900,oe=Oe=>{let je=we?Sn((Oe-ne)/we,0,1):1;z.forEach((ie,et)=>{let xe=Sn(je*1.25-et*.04,0,1);ie.textContent=di(+ie.dataset.count*Gn(xe),+(ie.dataset.digits??0))}),je<1&&E&&requestAnimationFrame(oe)};requestAnimationFrame(oe)}function Ne(z,ne){if(b){if(X=z,Te=performance.now(),ce=new Set(z>=0?b.adj[z]:[]),z>=0){if(U=U==="links"?"links":"node",ne){S=!0;let we=b.nodes[z],oe=Math.max(I.k,1.1);he({k:oe,x:k/2-we.x*oe,y:D/2-we.y*oe})}}else U="network";c.textContent=z>=0?`selected \\xB7 ${b.nodes[z].title}`:"",at(),ve()}}let ke=null,T=z=>{let ne=a.getBoundingClientRect();return[z.clientX-ne.left,z.clientY-ne.top]},K=z=>{let[ne,we]=T(z);if(ke){if(Math.hypot(ne-ke.x,we-ke.y)>3&&(ke.moved=!0),!ke.moved)return;if(ke.i>=0&&b){let Oe=b.nodes[ke.i],[je,ie]=te(ne,we);Oe.x=je,Oe.y=ie,Oe.fixed=!0,M=Math.max(M,.25)}else S=!0,I.x=ke.cx+(ne-ke.x),I.y=ke.cy+(we-ke.y),Y=null;ve();return}let oe=fe(ne,we);oe!==_&&(_=oe,pe=performance.now(),a.style.cursor=oe>=0?"pointer":"grab",c.textContent=oe>=0&&b?`${b.nodes[oe].title} \\xB7 degree ${b.nodes[oe].deg}`:X>=0&&b?`selected \\xB7 ${b.nodes[X].title}`:"",ve())},Me=z=>{if(z.button!==0)return;let[ne,we]=T(z);ke={i:fe(ne,we),x:ne,y:we,moved:!1,cx:I.x,cy:I.y},a.setPointerCapture(z.pointerId),a.style.cursor=(ke.i>=0,"grabbing")},Ae=z=>{if(!ke)return;let ne=ke;ke=null,a.style.cursor=_>=0?"pointer":"grab",ne.i>=0&&b&&(b.nodes[ne.i].fixed=!1),!ne.moved&&Ne(ne.i,!1)},Ke=()=>{ke||(_=-1,c.textContent=X>=0&&b?`selected \\xB7 ${b.nodes[X].title}`:"",ve())},re=z=>{z.preventDefault(),S=!0;let[ne,we]=T(z),oe=Sn(I.k*Math.exp(-z.deltaY*(z.deltaMode?.05:.0015)),.15,6);I.x=ne-(ne-I.x)*oe/I.k,I.y=we-(we-I.y)*oe/I.k,I.k=oe,Y=null,ve()},ze=z=>{let[ne,we]=T(z),oe=fe(ne,we);oe>=0&&b?.nodes[oe].page?n.open(b.nodes[oe].id):oe<0&&he(G())},We=z=>{let ne=z.target,we=ne.closest("[data-gp-tab]");if(we&&!we.disabled)return Qe(we.dataset.gpTab);let oe=ne.closest("[data-gp-select]");if(oe)return Ne(+oe.dataset.gpSelect,!0);let Oe=ne.closest("[data-gp-open]");if(Oe)return n.open(Oe.dataset.gpOpen);if(ne.closest("[data-gp-clear]"))return Ne(-1,!1)},Ze=z=>{let ne=z.target.closest(".gsn-gp-bar"),we=h.querySelector(".gsn-gp-sect .gsn-gp-tip");we&&h.querySelector(".gsn-gp-hist")?.contains(z.target)&&(we.textContent=ne?.dataset.tip??"nodes per bin");let oe=z.target.closest("[data-gp-select]"),Oe=oe?+oe.dataset.gpSelect:-1;Oe!==_&&(oe||_>=0)&&(_=Oe,pe=performance.now(),ve())},De=()=>{requestAnimationFrame(()=>{L=F(),ve()})};a.addEventListener("pointermove",K),a.addEventListener("pointerdown",Me),a.addEventListener("pointerup",Ae),a.addEventListener("pointerleave",Ke),a.addEventListener("wheel",re,{passive:!1}),a.addEventListener("dblclick",ze),h.addEventListener("click",We),h.addEventListener("pointerover",Ze),document.addEventListener("themechange",De);let wt=new ResizeObserver(R);return wt.observe(t),R(),at(),fetchData.then(z=>{if(!E)return;b=dp(z,r),mp(b);for(let oe=0,Oe=1;oe<160;oe++,Oe*=.985)Hl(b,Oe);M=.22;let ne=()=>Math.random()*60;b.nodes.forEach(oe=>oe.born=oe.hop*170+ne()),Ye=Math.max(...b.nodes.map(oe=>oe.born)),Object.assign(I,G());let we={...I};if(!Yt()){I.k=we.k*1.6;let oe=b.nodes.find(Oe=>Oe.hop===0);I.x=k/2-oe.x*I.k,I.y=D/2-oe.y*I.k,he(we,1800)}x=performance.now(),at(),ve()}).catch(()=>{h.innerHTML=\'<p class="gsn-gp-loading">The network could not be read.</p>\'}),{escape(){return X<0?!1:(Ne(-1,!1),!0)},destroy(){E=!1,cancelAnimationFrame($),wt.disconnect(),document.removeEventListener("themechange",De),t.remove(),h.remove()}}}var gp="http://www.w3.org/2000/svg",Il="gsn-local-graph-hops",fp=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,_o=n=>{let e=n.replace(/\\/index$/,"");return e==="index"?"":e},hp=n=>{let e=n.replace(/[^\\p{L}\\p{N}\\s]/gu,"").split(/\\s+/).filter(Boolean);return(e.length>1?e[0][0]+e[1][0]:(e[0]??"?").slice(0,2)).toUpperCase()};function bp(n,e){let s=new Map;for(let S in n)s.set(_o(S),n[S]);let r=_o(e),t=new Map,a=(S,_)=>{S!==_&&t.set(`${S}\\0${_}`,[S,_])};s.forEach((S,_)=>{for(let pe of S.links??[]){let X=_o(pe);s.has(X)&&a(_,X)}for(let pe of S.tags??[])a(_,_o(`tags/${pe}`))});let c=new Map,u=new Map;for(let[S,_]of t.values())(c.get(S)??c.set(S,new Set).get(S)).add(_),(c.get(_)??c.set(_,new Set).get(_)).add(S),(u.get(S)??u.set(S,new Set).get(S)).add(_);let h=S=>S.startsWith("tags/")?`#${S.slice(5)}`:s.get(S)?.title||S.split("/").pop().replace(/-/g," "),b=S=>[...c.get(S)??[]],E=b(r).sort((S,_)=>{let pe=S.startsWith("tags/"),X=_.startsWith("tags/");return pe!==X?pe?1:-1:h(S).localeCompare(h(_))}),$=[{id:r,title:h(r),tag:!1,hop:0,rel:"both",via:"",angle:0}];E.forEach((S,_)=>{let pe=u.get(r)?.has(S),X=u.get(S)?.has(r);$.push({id:S,title:h(S),tag:S.startsWith("tags/"),hop:1,rel:pe&&X?"both":pe?"out":"in",via:r,angle:-Math.PI/2+_/E.length*Math.PI*2})});let M=new Map($.map(S=>[S.id,S.angle])),x=new Set($.map(S=>S.id)),k=[];for(let S of E)for(let _ of b(S).sort()){if(x.has(_))continue;x.add(_);let pe=b(_).filter(Se=>E.includes(Se)),X=pe.reduce((Se,ce)=>Se+Math.cos(M.get(ce)),0),Te=pe.reduce((Se,ce)=>Se+Math.sin(M.get(ce)),0);k.push({id:_,title:h(_),tag:_.startsWith("tags/"),hop:2,rel:"both",via:S,angle:Math.atan2(Te,X)})}let D=k.slice(0,60).sort((S,_)=>S.angle-_.angle),V=Math.min(.22,Math.PI*2/Math.max(D.length,1));for(let S=0;S<24;S++)for(let _=0;_<D.length;_++){let pe=D[_],X=D[(_+1)%D.length],Te=X.angle-pe.angle;_===D.length-1&&(Te+=Math.PI*2),D.length>1&&Te<V&&(pe.angle-=(V-Te)/2,X.angle+=(V-Te)/2)}$.push(...D);let I=new Set($.map(S=>S.id)),Y=[...t.values()].filter(([S,_])=>I.has(S)&&I.has(_));return{nodes:$,edges:Y}}var St=(n,e,s)=>{let r=document.createElementNS(gp,n);for(let[t,a]of Object.entries(e))r.setAttribute(t,String(a));return s.append(r),r};function ql(n,e,s){let r=!0,t=0,a=[],c=document.createElement("div");c.className="gsn-lg",n.append(c);let u=localStorage.getItem(Il)==="2"?2:1;return fetchData.then(h=>{if(!r)return;let b=bp(h,e),E=b.nodes.some(T=>T.hop===2),$=b.nodes.length<2;E||(u=1),c.innerHTML=`\n      <svg viewBox="0 0 320 236" aria-hidden="${$}"><g class="world"></g></svg>\n      ${$?\'<p class="gsn-lg-empty">No links in or out yet.</p>\':""}\n      <div class="gsn-lg-tip" role="status" aria-live="polite" hidden><b></b><span></span></div>\n      <div class="gsn-lg-foot">\n        <span class="gsn-lg-key"><i class="k-out"></i>Links to</span>\n        <span class="gsn-lg-key"><i class="k-in"></i>Linked from</span>\n        <span class="gsn-lg-key"><i class="k-tag"></i>Tag</span>\n        <span class="gsn-lg-hops" role="group" aria-label="Hops shown">\n          <button type="button" data-hops="1" aria-pressed="${u===1}">1 hop</button>\n          <button type="button" data-hops="2" aria-pressed="${u===2}"${E?"":" disabled"}>2 hops</button>\n        </span>\n      </div>`,c.dataset.hops=String(u);let M=c.querySelector("svg"),x=M.querySelector(".world"),k=c.querySelector(".gsn-lg-tip");St("circle",{class:"ring r1",cx:160,cy:116,r:60},x),St("circle",{class:"ring r2",cx:160,cy:116,r:102},x),St("text",{class:"ring-label r1",x:106,y:119},x).textContent="1 hop",St("text",{class:"ring-label r2",x:64,y:119},x).textContent="2 hops";let D=St("g",{},x),V=St("g",{},x),I=performance.now(),Y=fp(),S=new Map,_=0,pe=0;for(let T of b.nodes){let K=T.hop===1?60:T.hop===2?102:0,Me=160+K*Math.cos(T.angle),Ae=116+K*Math.sin(T.angle),Ke=St("g",{class:`node h${T.hop} ${T.hop?T.rel:"centre"}${T.tag?" tag":""}`},T.hop?V:x),re=St("g",{class:"pip"},Ke);if(T.hop){Ke.setAttribute("tabindex","0"),Ke.setAttribute("role","link"),Ke.setAttribute("aria-label",T.title);let De=T.hop===1?1:.62;St("circle",{class:"hit",r:10},re),T.hop===1&&T.rel!=="out"&&!T.tag&&St("circle",{class:"halo",r:8.5},re),T.tag?St("rect",{class:"dot",x:-3.4*De,y:-3.4*De,width:6.8*De,height:6.8*De,transform:"rotate(45)"},re):St("circle",{class:"dot",r:4.5*De},re)}else St("circle",{class:"hit",r:20},re),St("circle",{class:"aura",r:19},re),St("circle",{class:"core",r:14.5},re),St("text",{y:3.6},re).textContent=hp(T.title);let ze=T.via?S.get(T.via)??null:null,We=T.hop===0?I:T.hop===1?I+140+_++*40:I+560+pe++*22,Ze={id:T.id,title:T.title,tag:T.tag,hop:T.hop,rel:T.rel,via:ze,angle:T.angle,hx:Me,hy:Ae,x:Y?Me:ze?.hx??160,y:Y?Ae:ze?.hy??116,vx:0,vy:0,born:Y?0:We,live:Y,el:Ke};S.set(T.id,Ze)}let X=[...S.values()],Te=X[0],Se=b.edges.map(([T,K])=>{let Me=S.get(T),Ae=S.get(K),Ke=Math.max(Me.hop,Ae.hop),ze=St("line",{class:`edge ${Me===Te||Ae===Te?"spoke":"chord"} h${Ke}${Ae===Te?" in":""}${Ae.tag?" to-tag":""}`},D);return{a:Me,b:Ae,rest:Math.hypot(Ae.hx-Me.hx,Ae.hy-Me.hy),el:ze}}),ce=0,U=0,L=0,F=0,A=null,te=null,R=0,G=()=>{x.setAttribute("transform",`translate(${ce.toFixed(2)} ${U.toFixed(2)})`);for(let T of X)T.el.setAttribute("transform",`translate(${T.x.toFixed(2)} ${T.y.toFixed(2)})`),T.el.classList.toggle("born",T.live);for(let T of Se)T.el.setAttribute("x1",T.a.x.toFixed(2)),T.el.setAttribute("y1",T.a.y.toFixed(2)),T.el.setAttribute("x2",T.b.x.toFixed(2)),T.el.setAttribute("y2",T.b.y.toFixed(2)),T.el.classList.toggle("born",T.a.live&&T.b.live);te&&Ye(te)},he=T=>{t=0;let K=Math.min((T-(R||T))/1e3,1/30);R=T;let Me=!!A;for(let re of X)re.live||(Me=!0,T<re.born?(re.x=re.via?.x??160,re.y=re.via?.y??116):re.live=!0);let Ae=new Map,Ke=(re,ze,We)=>{let Ze=Ae.get(re)??[0,0];Ze[0]+=ze,Ze[1]+=We,Ae.set(re,Ze)};for(let re of Se){if(!re.a.live||!re.b.live)continue;let ze=re.b.x-re.a.x,We=re.b.y-re.a.y,Ze=Math.hypot(ze,We)||.001,De=34*(Ze-re.rest)/Ze;Ke(re.a,De*ze,De*We),Ke(re.b,-De*ze,-De*We)}for(let re of X){if(!re.live||re===A?.node)continue;let[ze,We]=Ae.get(re)??[0,0];re.vx+=(70*(re.hx-re.x)-11*re.vx+ze)*K,re.vy+=(70*(re.hy-re.y)-11*re.vy+We)*K,re.x+=re.vx*K,re.y+=re.vy*K,(Math.abs(re.vx)+Math.abs(re.vy)>.4||Math.abs(re.hx-re.x)+Math.abs(re.hy-re.y)>.15)&&(Me=!0)}if(A&&!A.node||(L+=(-26*ce-8.5*L)*K,F+=(-26*U-8.5*F)*K,ce+=L*K,U+=F*K,(Math.abs(L)+Math.abs(F)>.4||Math.abs(ce)+Math.abs(U)>.15)&&(Me=!0)),!Me){for(let re of X)re.x=re.hx,re.y=re.hy,re.vx=re.vy=0;ce=U=L=F=0,R=0}G(),Me&&fe()},fe=()=>{!t&&r&&(t=requestAnimationFrame(he))},ve=T=>T.hop?T.hop===2?T.tag?`Tag on ${T.via.title}`:`Two hops away, by way of ${T.via.title}`:T.tag?"Tag on this note":T.rel==="both"?"Links here, and is linked from here":T.rel==="out"?"Linked from this note":"Links to this note":"This note",Re="",Ye=T=>{let K=c.getBoundingClientRect(),Me=T.el.getScreenCTM();if(!Me)return;let Ae=Me.e-K.left,Ke=Me.f-K.top,re=Math.hypot(Me.a,Me.b),ze=k.offsetWidth,We=k.offsetHeight,Ze=(T.hop?T.hop===1?7:5:20)*re+9,De=6,wt=X.filter(ie=>ie!==T&&ie.live&&!(u===1&&ie.hop===2)).map(ie=>{let et=ie.el.getScreenCTM();return{x:et.e-K.left,y:et.f-K.top,r:(ie.hop?7:20)*re}}),z={top:{l:Ae-ze/2,t:Ke-Ze-We},bottom:{l:Ae-ze/2,t:Ke+Ze},right:{l:Ae+Ze,t:Ke-We/2},left:{l:Ae-Ze-ze,t:Ke-We/2}},ne=T.x-160,we=T.y-116,oe="",Oe=1/0,je=z.top;for(let[ie,et]of Object.entries(z)){let xe={...et};ie==="top"||ie==="bottom"?xe.l=Math.max(De,Math.min(K.width-ze-De,xe.l)):xe.t=Math.max(De,Math.min(K.height-We-De,xe.t));let be=Math.max(0,De-xe.l)+Math.max(0,xe.l+ze-(K.width-De))+Math.max(0,De-xe.t)+Math.max(0,xe.t+We-(K.height-De)),Le=0;for(let Ve of wt){let Ce=Math.max(xe.l,Math.min(Ve.x,xe.l+ze)),Fe=Math.max(xe.t,Math.min(Ve.y,xe.t+We)),v=Math.hypot(Ve.x-Ce,Ve.y-Fe);v<Ve.r+3&&(Le+=Ve.r+3-v+6)}let _e=ie==="top"?-we:ie==="bottom"?we:ie==="right"?ne:-ne,Ue=T.hop?-_e/(Math.hypot(ne,we)||1):ie==="top"?-1:0,Pe=be*40+Le*4+Ue*6+(ie===Re?-4:0);Pe<Oe&&(Oe=Pe,oe=ie,je=xe)}Re=oe,k.dataset.side=oe,k.style.left=`${je.l}px`,k.style.top=`${je.t}px`,k.style.setProperty("--caret-x",`${Math.max(10,Math.min(ze-10,Ae-je.l))}px`),k.style.setProperty("--caret-y",`${Math.max(8,Math.min(We-8,Ke-je.t))}px`)},Ge=T=>{if(T!==te){if(te=T,c.querySelectorAll(".lit, .hover").forEach(K=>K.classList.remove("lit","hover")),c.classList.toggle("hovering",!!T),!T){k.hidden=!0,Re="";return}T.el.classList.add("lit","hover");for(let K of Se)K.a!==T&&K.b!==T||u===1&&(K.a.hop===2||K.b.hop===2)||(K.el.classList.add("lit"),(K.a===T?K.b:K.a).el.classList.add("lit"));k.querySelector("b").textContent=T.title,k.querySelector("span").textContent=ve(T),k.hidden=!1,Ye(T)}},Qe=T=>{let K=T?.closest?.(".node"),Me=K?X.find(Ae=>Ae.el===K)??null:null;return Me&&u===1&&Me.hop===2?null:Me},at=T=>{let K=M.getScreenCTM();if(!K)return{x:0,y:0};let Me=new DOMPoint(T.clientX,T.clientY).matrixTransform(K.inverse());return{x:Me.x,y:Me.y}},Ot=T=>{if(T.button!==0)return;let K=Qe(T.target),Me=at(T);A={node:K,px:Me.x,py:Me.y,sx:T.clientX,sy:T.clientY,moved:!1,id:T.pointerId,t:T.timeStamp,vx:0,vy:0},M.setPointerCapture(T.pointerId),c.classList.add("dragging"),K?K.vx=K.vy=0:(L=F=0,Ge(null)),fe()},ge=T=>{if(!A||T.pointerId!==A.id){Ge(Qe(T.target));return}let K=at(T),Me=K.x-A.px,Ae=K.y-A.py;!A.moved&&Math.hypot(T.clientX-A.sx,T.clientY-A.sy)>4&&(A.moved=!0);let Ke=Math.max((T.timeStamp-A.t)/1e3,1/240);A.vx=A.vx*.5+Me/Ke*.5,A.vy=A.vy*.5+Ae/Ke*.5,A.px=K.x,A.py=K.y,A.t=T.timeStamp,A.node?(A.node.x+=Me,A.node.y+=Ae):(ce+=Me,U+=Ae),fe()},Ne=T=>{if(!A||T.pointerId!==A.id)return;let K=A;A=null,c.classList.remove("dragging"),M.hasPointerCapture(T.pointerId)&&M.releasePointerCapture(T.pointerId);let Me=T.timeStamp-K.t<80,Ae=Me?K.vx:0,Ke=Me?K.vy:0;if(Y?(K.node&&(K.node.x=K.node.hx,K.node.y=K.node.hy),ce=U=0,G()):K.node?(K.node.vx=Ae,K.node.vy=Ke):(L=Ae,F=Ke),!K.moved&&K.node?.hop&&T.type==="pointerup"){Ge(null),s(K.node.id||"index");return}let re=document.elementFromPoint(T.clientX,T.clientY);Ge(re&&M.contains(re)?Qe(re):null),fe()};M.addEventListener("pointerdown",Ot),M.addEventListener("pointermove",ge),M.addEventListener("pointerup",Ne),M.addEventListener("pointercancel",Ne),M.addEventListener("pointerleave",()=>{A||Ge(null)});let ke=T=>{M.contains(T.target)||Ge(null)};document.addEventListener("pointerdown",ke,!0),a.push(()=>document.removeEventListener("pointerdown",ke,!0)),c.addEventListener("focusin",T=>{let K=Qe(T.target);K&&T.target.matches(":focus-visible")&&Ge(K)}),c.addEventListener("focusout",()=>Ge(null)),c.addEventListener("keydown",T=>{let K=Qe(T.target);K?.hop&&(T.key==="Enter"||T.key===" ")?(T.preventDefault(),s(K.id||"index")):T.key==="Escape"&&Ge(null)}),c.addEventListener("click",T=>{let K=T.target.closest("[data-hops]");!K||K.disabled||(u=Number(K.dataset.hops),localStorage.setItem(Il,String(u)),c.dataset.hops=String(u),c.querySelectorAll("[data-hops]").forEach(Me=>Me.setAttribute("aria-pressed",String(Me===K))),Ge(null))}),G(),fe()}),()=>{r=!1,cancelAnimationFrame(t);for(let h of a)h();c.remove()}}var pi="gsn-pins",Bs="gsn-explorer-order";var Wo=window.matchMedia("(prefers-reduced-motion: reduce)"),Pl=()=>Wo.matches?0:220,Go=(n,e)=>{try{let s=localStorage.getItem(n);return s?JSON.parse(s):e}catch{return e}},Ko=(n,e)=>{try{localStorage.setItem(n,JSON.stringify(e))}catch{}},ps=()=>document.getElementById("gsn-app"),Dl=document.documentElement,mi=(n,e,s)=>Math.min(s,Math.max(e,n)),Fs=n=>{n.offsetWidth},Do;function Ul(n){let e=decodeURI(new URL(n.href,window.location.href).pathname),s=document.body.dataset.basepath??"";return s&&e.startsWith(s)&&(e=e.slice(s.length)),e=e.replace(/^\\/+/,""),e===""?"index":e.endsWith("/")?`${e}index`:e}var gi=n=>{let e=n.dataset.folderpath??"";return e.endsWith("/index")?e:`${e}/index`};function yp(n){let e=n.querySelector(":scope > .folder-container");if(e){let r=gi(e),t=e.querySelector(".folder-title")?.textContent?.trim();return{slug:r,title:t||r.replace(/\\/index$/,""),folder:!0}}let s=n.querySelector(":scope > a[href]");return s?{slug:Ul(s),title:s.textContent?.trim()??""}:null}var Us=n=>{let e=n.querySelector(":scope > .folder-container");if(e)return`folder:${gi(e)}`;let s=n.querySelector(":scope > a[href]");return s?Ul(s):""},Bl=n=>{let e=n.closest("li")?.querySelector(":scope > .folder-container");return e?gi(e):""},gs=n=>[...n.children].filter(e=>e instanceof HTMLElement&&e.tagName==="LI"&&!e.classList.contains("overflow-end"));function vp(n){let e=[...n.childNodes].find(s=>s.nodeType===Node.TEXT_NODE&&s.textContent?.trim());if(e){let s=document.createRange();return s.selectNodeContents(e),s.getBoundingClientRect()}return(n.querySelector("span")??n).getBoundingClientRect()}function Fl(n,e,s){if(s.every((t,a)=>t===e[a]))return;let r=e[e.length-1].nextSibling;for(let t of s)n.insertBefore(t,r)}var zl=n=>n.querySelectorAll("ul.explorer-ul, .folder-outer > ul");function Ol(n){let e=Go(Bs,{});zl(n).forEach(s=>{let r=gs(s);if(r.length===0)return;r.forEach((u,h)=>{var b;return(b=u.dataset).gsnAt??(b.gsnAt=String(h))});let t=e[Bl(s)];if(!t)return;let a=new Map(t.map((u,h)=>[u,h])),c=r.filter(u=>a.has(Us(u))).sort((u,h)=>a.get(Us(u))-a.get(Us(h)));Fl(s,r,r.map(u=>a.has(Us(u))?c.shift():u))})}function wp(n){Ko(Bs,{}),zl(n).forEach(e=>{let s=gs(e);if(s.length===0)return;let r=t=>Number(t.dataset.gsnAt??0);Fl(e,s,[...s].sort((t,a)=>r(t)-r(a)))}),Uo(n)}function $p(n){let e=Go(Bs,{});e[Bl(n)]=gs(n).map(Us),Ko(Bs,e)}function Uo(n){let e=n.querySelector(".explorer-content");if(!e)return;let s=Object.keys(Go(Bs,{})).length>0,r=e.querySelector(":scope > .gsn-order-reset");if(!s)return r?.remove();r||(r=document.createElement("button"),r.type="button",r.className="gsn-order-reset",r.textContent="Reset order",r.title="Back to the explorer\'s own order",r.addEventListener("click",()=>wp(n)),e.querySelector(":scope > ul.explorer-ul")?.after(r))}var Vo=()=>Go(pi,[]).filter(n=>n&&typeof n.slug=="string"&&typeof n.title=="string"),Ep=\'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\';function Wl(n){let e=n.querySelector(".gsn-side");if(!e)return null;let s=e.querySelector(":scope > .gsn-pins");return s||(s=document.createElement("section"),s.className="gsn-pins",s.setAttribute("aria-label","Pinned"),s.innerHTML=\'<div class="gsn-pins-inner"><h2>Pinned</h2><div class="gsn-pins-list"><ul class="gsn-pins-ul"></ul><p class="gsn-pins-hint">Drop here to pin</p></div></div>\',e.append(s)),Bo(s),s}function Bo(n){let e=Vo(),s=n.querySelector(".gsn-pins-ul"),r=document.body.dataset.slug;s.replaceChildren(...e.map(t=>{let a=document.createElement("li"),c=document.createElement("a");c.href=Do.slugUrl(t.slug).href,c.dataset.slug=t.slug,c.title=`${t.title} (drag out to unpin)`,t.folder&&c.classList.add("gsn-pin-folder"),t.slug===r&&c.classList.add("active");let u=document.createElement("span");u.textContent=t.title,c.append(u);let h=document.createElement("button");return h.type="button",h.className="gsn-unpin",h.dataset.slug=t.slug,h.setAttribute("aria-label",`Unpin ${t.title}`),h.innerHTML=Ep,a.append(c,h),a})),n.classList.toggle("has-pins",e.length>0),Do.decorate(s)}function Mp(n,e){let s=Vo().filter(r=>r.slug!==n.slug);s.splice(mi(e,0,s.length),0,n),Ko(pi,s)}function Gl(n){Ko(pi,Vo().filter(e=>e.slug!==n))}document.addEventListener("click",n=>{let e=n.target?.closest("#gsn-app .gsn-unpin");if(!e)return;n.preventDefault(),Gl(e.dataset.slug??"");let s=e.closest(".gsn-pins");s&&Bo(s)});var xp="#gsn-app .explorer-content, #gsn-app .gsn-pins-list, #gsn-app .gsn-cm-posts",Sp="li > a, .folder-container, .gsn-cm-post",Dt=null;function kp(n){let e=n.querySelector(":scope > .gsn-glide");return e||(e=document.createElement("div"),e.className="gsn-glide",n.append(e),n.classList.add("gsn-glide-host")),e}function Lp(n,e){let s=kp(n),r=n.getBoundingClientRect(),t=e.getBoundingClientRect(),a=s.classList.contains("on");a||s.classList.add("jump"),s.style.transform=`translate3d(${t.left-r.left}px, ${t.top-r.top}px, 0)`,s.style.width=`${t.width}px`,s.style.height=`${t.height}px`,a||(Fs(s),s.classList.remove("jump"),s.classList.add("on"))}function Yo(n){n?.querySelector(":scope > .gsn-glide")?.classList.remove("on")}function Kl(n){let e=n instanceof Element?n:null,s=e?.closest(xp)??null;if(s!==Dt&&(Yo(Dt),Dt=s),!s||!e)return;let r=e.closest(Sp);r&&s.contains(r)&&Lp(s,r)}document.addEventListener("pointermove",n=>{Je||n.pointerType==="touch"||Kl(n.target)});document.addEventListener("pointerout",n=>{if(Je||!Dt)return;let e=n.relatedTarget;(!e||!Dt.contains(e))&&(Yo(Dt),Dt=null)});document.addEventListener("focusin",n=>{let e=n.target;!Je&&e.matches?.(":focus-visible")&&Kl(e)});document.addEventListener("focusout",()=>{!Je&&Dt&&!Dt.matches(":hover")&&(Yo(Dt),Dt=null)});var Pt=null,Je=null,Fo=!1;function Tp(n,e){if(!n.closest("#gsn-app")||n.closest(".gsn-x, .gsn-unpin"))return null;let s={pointerId:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==="touch",timer:0,armed:!1},r=n.closest(".gsn-tabs .gsn-tab"),t=r?.querySelector("[data-gsn-tab]");if(r&&t){let E=t.dataset.gsnTab,$=t.querySelector("span")??t,M=$.textContent?.trim()??E;return{...s,kind:"tab",source:r,label:$,item:{slug:E,title:M,folder:E.endsWith("/index")}}}let a=n.closest(".gsn-pins-ul > li"),c=a?.querySelector(":scope > a");if(a&&c){let E=Vo().find(M=>M.slug===c.dataset.slug),$=c.querySelector("span")??c;return E?{...s,kind:"pin",source:a,label:$,item:E}:null}let u=n.closest(".explorer-content li > a, .explorer-content .folder-container"),h=u?.parentElement,b=h?yp(h):null;if(u&&h&&b){let E=u.classList.contains("folder-container")?u.querySelector(".folder-title")??u:u;return{...s,kind:"row",source:h,label:E,item:b}}return null}document.addEventListener("pointerdown",n=>{if(Fo=!1,Je||(Xo(),n.button!==0||n.ctrlKey||n.metaKey||n.shiftKey||n.altKey))return;let e=Tp(n.target,n);e&&(Pt=e,e.touch&&(e.timer=window.setTimeout(()=>{e.armed=!0,Vl(e,e.x,e.y),navigator.vibrate?.(8)},380)))});function Xo(){Pt&&window.clearTimeout(Pt.timer),Pt=null}document.addEventListener("pointermove",n=>{if(Je){if(n.pointerId!==Je.pointerId)return;Je.x=n.clientX,Je.y=n.clientY,fi();return}if(!Pt||n.pointerId!==Pt.pointerId)return;let e=Math.hypot(n.clientX-Pt.x,n.clientY-Pt.y);Pt.touch?e>8&&Xo():e>5&&Vl(Pt,n.clientX,n.clientY)});document.addEventListener("pointerup",n=>{Je&&n.pointerId===Je.pointerId&&Ap(),Xo()});document.addEventListener("pointercancel",n=>{Je&&n.pointerId===Je.pointerId&&hi(),Xo()});document.addEventListener("keydown",n=>{Je&&n.key==="Escape"&&(n.preventDefault(),n.stopImmediatePropagation(),hi())},!0);document.addEventListener("click",n=>{Fo&&(Fo=!1,n.preventDefault(),n.stopImmediatePropagation())},!0);document.addEventListener("dragstart",n=>{n.target?.closest?.("#gsn-app .explorer-content, #gsn-app .gsn-pins, #gsn-app .gsn-tabs")&&n.preventDefault()});document.addEventListener("touchmove",n=>{(Je||Pt?.armed)&&n.preventDefault()},{passive:!1});document.addEventListener("contextmenu",n=>{(Je||Pt?.armed)&&n.preventDefault()});function Vl(n,e,s){Pt=null;let r=ps();if(!r)return;window.clearTimeout(n.timer);let t=vp(n.label),a=document.createElement("div");a.className="gsn-lift",a.textContent=n.item.title;let c=getComputedStyle(n.label);a.style.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} / ${c.lineHeight} ${c.fontFamily}`;let u=document.createElement("div");u.className="gsn-grab-ring",document.body.append(a,u);let h=t.left-10,b=t.top+t.height/2-a.offsetHeight/2,E=n.source.getBoundingClientRect().top;Je={kind:n.kind,item:n.item,source:n.source,pointerId:n.pointerId,x:e,y:s,offX:n.x-h,offY:n.y-b,text:t,textDy:t.top+t.height/2-E,ghost:a,ring:u,zone:null,scroller:r.querySelector(".gsn-side-scroll"),explorer:null,pins:null,strip:null,frame:0,done:!1},Fo=!0;try{r.setPointerCapture(n.pointerId)}catch{}if(window.getSelection()?.removeAllRanges(),Dl.classList.add("gsn-dragging"),Yo(Dt),Dt=null,a.style.transform=`translate3d(${h}px, ${b}px, 0)`,u.style.transform=`translate3d(${n.x}px, ${n.y}px, 0)`,Fs(a),a.classList.add("is-lifted"),u.classList.add("on"),n.kind==="row"){let M=n.source.parentElement,x=gs(M);Je.explorer={ul:M,items:x,from:x.indexOf(n.source),gap:ui(n.source),at:x.indexOf(n.source),tops:[],heights:[]},Cp()}let $=r.querySelector(".gsn-side > .gsn-pins")??Wl(r);if($&&($.style.top=`${r.querySelector(".gsn-side-head")?.offsetHeight??0}px`,n.kind==="pin")){let M=$.querySelector(".gsn-pins-ul"),x=gs(M);Je.pins={section:$,ul:M,items:x,from:x.indexOf(n.source),gap:ui(n.source),at:x.indexOf(n.source)}}n.kind==="tab"&&Xl(Je,!1),n.source.classList.add("gsn-drag-source"),n.kind==="tab"&&n.source.classList.add("gsn-drag-hidden"),fi(),Je.frame=requestAnimationFrame(Ql)}var ui=n=>{let e=getComputedStyle(n);return n.getBoundingClientRect().height+parseFloat(e.marginTop)+parseFloat(e.marginBottom)};function Cp(){let n=Je,e=n.explorer,s=n.scroller,r=s?s.scrollTop-s.getBoundingClientRect().top:0;e.items.forEach(t=>t.style.transform=""),e.tops=e.items.map(t=>t.getBoundingClientRect().top+r),e.heights=e.items.map(ui)}var Yl=n=>n.scroller?n.scroller.scrollTop-n.scroller.getBoundingClientRect().top:0;function No(n){let e=0;n.items.forEach((s,r)=>{if(r===n.from)return;let t=(e>=n.at?n.gap:0)-(n.from>=0&&r>n.from?n.gap:0);s.classList.add("gsn-shuffle"),s.style.transform=t?`translate3d(0, ${t}px, 0)`:"",e++})}function _l(n){if(n){for(let e of n.items)e.style.transition="none",e.style.transform="",e.classList.remove("gsn-shuffle");n.items[0]&&Fs(n.items[0]);for(let e of n.items)e.style.transition="";n.ul.style.paddingBottom=""}}function Rp(n,e){let s=document.elementFromPoint(n,e);return!s||!ps()?.contains(s)?null:s.closest(".gsn-tabs")?"tabs":s.closest(".gsn-pins")?"pins":s.closest(".gsn-side")?"side":null}function fi(){let n=Je;if(!n||n.done)return;if(n.ghost.style.transform=`translate3d(${n.x-n.offX}px, ${n.y-n.offY}px, 0)`,n.ring.style.transform=`translate3d(${n.x}px, ${n.y}px, 0)`,n.zone=Rp(n.x,n.y),n.zone==="pins"&&n.item.slug.startsWith("gsn:")&&(n.zone=null),n.zone==="tabs"){let r=n.strip??Xl(n,!0),t=r.bar.getBoundingClientRect(),a=Math.floor((n.x-t.left+r.bar.scrollLeft)/r.width);zo(r,mi(a,0,r.tabs.length),!0)}else n.strip&&(n.kind==="tab"?zo(n.strip,n.strip.home,!0):Zl(n));let e=ps()?.querySelector(".gsn-side > .gsn-pins");if(e?.classList.toggle("over",n.zone==="pins"),e&&e.classList.contains("has-pins"))e.classList.add("armed");else if(e){let r=n.scroller?.getBoundingClientRect(),t=!!r&&n.x>=r.left&&n.x<=r.right;if(!e.classList.contains("armed"))t&&n.y<r.top+56&&e.classList.add("armed");else if(n.zone!=="pins"){let a=Math.max(e.getBoundingClientRect().bottom,r?r.top+56:0);(!t||n.y>a+40)&&e.classList.remove("armed")}}if(n.zone==="pins"&&e){let r=e.querySelector(".gsn-pins-ul");n.pins??(n.pins={section:e,ul:r,items:gs(r),from:-1,gap:Hp(r),at:0});let t=n.pins,a=t.items.length-(t.from>=0?1:0),c=Math.floor((n.y-r.getBoundingClientRect().top)/t.gap);t.at=mi(c,0,a),No(t),t.from<0&&t.items.length>0&&(r.style.paddingBottom=`${t.gap}px`)}else if(n.pins){let r=n.pins;r.from>=0?(r.at=r.items.length-1,No(r)):(r.items.forEach(t=>t.style.transform=""),r.ul.style.paddingBottom="")}n.ghost.classList.toggle("is-unpin",n.kind==="pin"&&n.zone!=="pins"&&n.zone!=="tabs");let s=n.explorer;if(s){if(n.zone==="side"){let r=n.y+Yl(n),t=0;s.items.forEach((a,c)=>{c!==s.from&&s.tops[c]+s.heights[c]/2<r&&t++}),s.at=t}else s.at=s.from;No(s)}}var Hp=n=>n.firstElementChild?.offsetHeight||n.parentElement?.querySelector(".gsn-pins-hint")?.offsetHeight||31;function Xl(n,e){let s=ps().querySelector(".gsn-tabs"),r=[...s.querySelectorAll(":scope > .gsn-tab")],t=r.find(b=>b.querySelector("[data-gsn-tab]")?.dataset.gsnTab===n.item.slug)??null,a=(t??r[0])?.offsetWidth||200,c=r.filter(b=>b!==t),u=t?r.indexOf(t):c.length,h={bar:s,tabs:c,hidden:t,gap:null,at:u,home:u,width:a};return t?.classList.add("gsn-drag-hidden"),n.strip=h,zo(h,h.at,e,!0),h}function zo(n,e,s,r=!1){if(n.gap&&n.at===e&&!r)return;n.gap&&Jl(n.gap);let t=document.createElement("div");t.className="gsn-tab-gap",t.setAttribute("aria-hidden","true"),n.bar.insertBefore(t,n.tabs[e]??null);let a=`${n.width}px`;s&&!Wo.matches&&(t.style.flexBasis="0px",Fs(t)),t.style.flexBasis=a,n.gap=t,n.at=e}function Jl(n){if(Wo.matches)return n.remove();n.style.flexBasis="0px",n.addEventListener("transitionend",()=>n.remove(),{once:!0}),window.setTimeout(()=>n.remove(),400)}function Zl(n){let e=n.strip;e&&(e.gap&&Jl(e.gap),e.hidden?.classList.remove("gsn-drag-hidden"),n.strip=null)}function Ql(){let n=Je;if(!n||n.done)return;let e=!1,s=n.scroller;if(s&&(n.zone==="side"||n.kind==="row"&&n.zone===null)){let r=s.getBoundingClientRect();if(n.x>=r.left&&n.x<=r.right){let t=n.y<r.top+40?-(r.top+40-n.y):n.y>r.bottom-40?n.y-(r.bottom-40):0;if(t){let a=s.scrollTop;s.scrollTop+=Math.ceil(t/3),e=s.scrollTop!==a}}}if(n.zone==="tabs"&&n.strip){let r=n.strip.bar,t=r.getBoundingClientRect(),a=n.x<t.left+40?-(t.left+40-n.x):n.x>t.right-40?n.x-(t.right-40):0;if(a){let c=r.scrollLeft;r.scrollLeft+=Math.ceil(a/3),e||(e=r.scrollLeft!==c)}}e&&fi(),n.frame=requestAnimationFrame(Ql)}function Po(n,e,s,r){n.done=!0,cancelAnimationFrame(n.frame);let t=Pl();n.ghost.style.transition=`transform ${t}ms cubic-bezier(0.2, 0.7, 0.2, 1), background-color ${t}ms, box-shadow ${t}ms, opacity 160ms`,n.ghost.classList.add("is-landing"),n.ghost.style.transform=`translate3d(${e-10}px, ${s-n.ghost.offsetHeight/2}px, 0)`,n.ring.classList.remove("on"),window.setTimeout(()=>{r(),ec(n)},t)}function ec(n){Dl.classList.remove("gsn-dragging"),n.source.classList.remove("gsn-drag-source","gsn-drag-hidden"),Zl(n),_l(n.explorer),_l(n.pins),ps()?.querySelector(".gsn-side > .gsn-pins")?.classList.remove("armed","over"),n.ghost.classList.add("is-gone"),n.ring.remove(),window.setTimeout(()=>n.ghost.remove(),160);try{ps()?.releasePointerCapture(n.pointerId)}catch{}Je===n&&(Je=null)}function Nl(n){!n||Wo.matches||(n.classList.remove("gsn-landed"),Fs(n),n.classList.add("gsn-landed"),n.addEventListener("animationend",()=>n.classList.remove("gsn-landed"),{once:!0}))}function hi(){let n=Je;if(!n||n.done)return;n.kind==="tab"&&n.strip&&zo(n.strip,n.strip.home,!1),n.explorer&&(n.explorer.at=n.explorer.from,No(n.explorer));let e=n.kind==="tab"&&n.strip?nc(n.strip,n.strip.at):n.text.left,s=n.kind==="tab"&&n.strip?tc(n.strip):n.source.getBoundingClientRect().top+n.textDy;Po(n,e,s,()=>{})}var tc=n=>{let e=n.bar.getBoundingClientRect();return e.top+e.height/2},nc=(n,e)=>n.bar.getBoundingClientRect().left-n.bar.scrollLeft+e*n.width+16;function Ap(){let n=Je;if(!n||n.done)return;let{kind:e,item:s}=n;if(n.zone==="tabs"&&n.strip){let r=n.strip,t=r.at;Po(n,nc(r,t),tc(r),()=>{r.gap?.remove(),r.gap=null,Do.placeTab({slug:s.slug,title:s.title},t,e!=="tab")});return}if(n.zone==="pins"&&n.pins){let r=n.pins,t=r.at,a=r.ul.getBoundingClientRect(),c=r.from>=0?n.text.left:r.ul.querySelector("li > a > span")?.getBoundingClientRect().left??a.left+parseFloat(getComputedStyle(r.ul).paddingLeft)+29;Po(n,c,a.top+t*r.gap+r.gap/2,()=>{Mp({slug:s.slug,title:s.title,...s.folder?{folder:!0}:{}},t),Bo(r.section),r.items=[],Nl(r.ul.children[t]?.querySelector("a"))});return}if(e==="pin"){n.done=!0,cancelAnimationFrame(n.frame),n.ghost.classList.add("is-gone"),n.ring.classList.remove("on");let r=n.pins?.section;window.setTimeout(()=>{Gl(s.slug),n.pins&&(n.pins.items=[]),r&&Bo(r),ec(n)},Pl());return}if(e==="row"&&n.zone==="side"&&n.explorer){let r=n.explorer,t=Yl(n),a=r.items.filter((b,E)=>E!==r.from),c=b=>r.items.indexOf(b)>r.from?r.gap:0,u;if(a.length===0)u=r.tops[r.from];else if(r.at<a.length){let b=a[r.at];u=r.tops[r.items.indexOf(b)]-c(b)}else{let b=a[a.length-1],E=r.items.indexOf(b);u=r.tops[E]+r.heights[E]-c(b)}let h=r.at;Po(n,n.text.left,u-t+n.textDy,()=>{if(h===r.from)return;h<a.length?r.ul.insertBefore(n.source,a[h]):a[a.length-1].after(n.source),$p(r.ul);let b=r.ul.closest(".explorer");b&&Uo(b),Nl(n.source.querySelector(":scope > a, :scope > .folder-container"))});return}hi()}function sc(n){Do=n}function oc(n){Wl(n);let e=n.querySelector(".gsn-side .explorer");if(!e)return;let s={childList:!0,subtree:!0},r=new MutationObserver(()=>{Je||(r.disconnect(),Ol(e),Uo(e),r.observe(e,s))});Ol(e),Uo(e),r.observe(e,s),window.addCleanup?.(()=>r.disconnect())}var Ws="http://www.w3.org/2000/svg";var jp={k:650,zeta:1},rc=4,Ip=1600,ac=window.matchMedia("(prefers-reduced-motion: reduce)"),en=null,fs=null,Ks,Vs,Ln,bi=null,yi=null,vt=0,zs=0,Vn=0,Jo=!1,Yn=null,$i=0,vi=0,wi=0,Gs=0;function qp(){let n=document.createElementNS(Ws,"svg");return n.setAttribute("class","gsn-trace"),n.setAttribute("aria-hidden","true"),Ln=document.createElementNS(Ws,"g"),Ln.setAttribute("class","gsn-trace-ticks"),Ks=document.createElementNS(Ws,"path"),Ks.setAttribute("class","gsn-trace-fill"),Vs=document.createElementNS(Ws,"path"),Vs.setAttribute("class","gsn-trace-line"),n.append(Ln,Ks,Vs),n}var Op=()=>[...en.querySelectorAll(":scope > .gsn-tab, :scope > .gsn-tab-gap")],lc=n=>({l:n.offsetLeft,w:n.offsetWidth});function cc(){let n=en.querySelector(":scope > .gsn-tab.on"),e=n&&n.offsetWidth?n:null;return!e&&n&&(e=en.querySelector(":scope > .gsn-tab-gap")),e&&e.offsetWidth?lc(e):null}function _p(n){return Yn&&n<$i?Yn:(Yn=null,cc())}function Np(n,e,s,r,t){let a=r.k*(s-n)-2*r.zeta*Math.sqrt(r.k)*e;return e+=a*t,[n+e*t,e]}function ic(){let n=en.clientHeight,e=Op(),s=e.reduce((a,c)=>Math.max(a,c.offsetLeft+c.offsetWidth),en.clientWidth);fs.setAttribute("width",String(s)),fs.setAttribute("viewBox",`0 0 ${s} ${n}`);let r=n-.5,t=Jo&&Vn>=1;if(!t)Vs.setAttribute("d",`M0 ${r}H${s}`),Ks.setAttribute("d","");else{let a=vt+Vn,c=Math.min(1,Vn/2),u=Math.min(1,Math.max(0,vt)),h=1,b=`Q${vt} ${r} ${vt} ${r-u}V${4+c}Q${vt} 4 ${vt+c} 4H${a-c}Q${a} 4 ${a} ${4+c}V${r-h}Q${a} ${r} ${a+h} ${r}`;Vs.setAttribute("d",`M0 ${r}H${vt-u}${b}H${s}`),Ks.setAttribute("d",`M${vt-u} ${r}${b}V${n}H${vt-u}Z`)}for(;Ln.childElementCount>e.length;)Ln.lastElementChild.remove();for(;Ln.childElementCount<e.length;)Ln.appendChild(document.createElementNS(Ws,"line"));e.forEach((a,c)=>{let u=lc(a),h=u.l+u.w,b=Ln.children[c],E=t?Math.max(vt-1-h,h-vt-Vn-1,0):99;if(b.setAttribute("x1",String(h-.5)),b.setAttribute("x2",String(h-.5)),b.setAttribute("y1",String(n/2-5)),b.setAttribute("y2",String(n/2+5)),b.style.opacity=String(Math.min(1,E/14)),a.classList.contains("gsn-tab")){let $=t?Math.max(0,Math.min(h,vt+Vn)-Math.max(u.l,vt))/u.w:0;a.style.setProperty("--gsn-lit",$.toFixed(3))}})}function Pp(n){if(wi=0,!en||!en.isConnected)return;let e=Math.min(1/30,Gs?(n-Gs)/1e3:1/60);Gs=n;let s=_p(n);if(s&&(!Jo||ac.matches))[vt,zs,Vn]=[s.l,0,s.w],Jo=!0;else if(s){let t=Math.ceil(e/.004);for(let a=0;a<t;a++)[vt,zs]=Np(vt,zs,s.l,jp,e/t);Vn=s.w}ic();let r=!s||Math.abs(s.l-vt)<.2&&Math.abs(zs)<2;r&&s&&([vt,zs]=[s.l,0],ic()),!r||n<vi||Yn?hs():Gs=0}function hs(n=0){vi=Math.max(vi,performance.now()+n),wi||(wi=requestAnimationFrame(Pp))}function dc(n){if(n!==en&&(bi?.disconnect(),yi?.disconnect(),en=n,fs??(fs=qp()),bi=new MutationObserver(()=>hs(450)),bi.observe(n,{childList:!0}),yi=new ResizeObserver(()=>hs()),yi.observe(n)),n.classList.add("gsn-traced"),(fs.parentNode!==n||n.firstChild!==fs)&&n.prepend(fs),Yn){$i=1/0;let e=()=>{Yn=null,Gs=0,hs()};"requestIdleCallback"in window?requestIdleCallback(e,{timeout:80}):setTimeout(e,16)}hs()}function mc(n){if(!en||!Jo||ac.matches)return;let e=n.closest(".gsn-tab"),s=cc();!e||!s||e.classList.contains("on")||(Yn={l:s.l+(e.offsetLeft<s.l?-rc:rc),w:s.w},$i=performance.now()+Ip,hs())}var un=n=>Number(n.includes("\\u{1F44D}"))-Number(n.includes("\\u{1F44E}")),Ei=(n,e)=>[...n.filter(s=>s!=="\\u{1F44D}"&&s!=="\\u{1F44E}"),...e>0?["\\u{1F44D}"]:e<0?["\\u{1F44E}"]:[]],uc=["top","new","active","a\\u2013z"],pc=["top","new","old","replies"],mn=n=>(typeof n=="string"||typeof n=="number")&&Number(n)||0,Zo=class{constructor(e){me(this,"room",e);me(this,"last",0);me(this,"latest",0);me(this,"loading",!1);me(this,"more",!1);me(this,"creator","");me(this,"messages",new Map);me(this,"reactions",new Map)}addPage(e){for(let s of e.memberships??[]){for(let r of s.members??[])!this.creator&&r?.joined&&r.user?.user_id&&(this.creator=String(r.user.user_id));this.last=Math.max(this.last,mn(s.log_id))}for(let s of e.messages??[])this.addMessage(s);for(let s of e.reactions??[])this.addReactions(s);this.last=Math.max(this.last,mn(e.last_log_id))}addMessage(e){if(!e?.message_id)return;let s=String(e.message_id),r=mn(e.log_id)||mn(s),t=this.messages.get(s);t&&t.log>r||this.messages.set(s,{log:r,from:String(e.from?.user_id??""),text:typeof e.body?.text=="string"?e.body.text:"",raw:e,gone:!!e.deleted||String(e.room_id)!==this.room})}addReactions(e){let s=String(e?.message_id??""),r=mn(e?.log_id);for(let t of e?.reactions??[]){let a=t?.from?.user_id;a&&this.setReactions(s,String(a),Array.isArray(t.emojis)?t.emojis.map(String):[],r)}}setReactions(e,s,r,t){let a=this.reactions.get(e);a||this.reactions.set(e,a=new Map),!((a.get(s)?.log??0)>t)&&a.set(s,{log:t,emojis:r})}reactionsBy(e,s){return this.reactions.get(e)?.get(s)??{log:0,emojis:[]}}has(e){let s=this.messages.get(e);return!!s&&!s.gone}get opening(){let e;for(let[r,t]of this.messages)!t.gone&&(!e||mn(r)<mn(e))&&(e=r);let s=e&&this.messages.get(e);return s?{id:e,from:s.from,text:s.text,raw:s.raw}:void 0}get author(){return this.creator||this.opening?.from||""}get people(){let e=[...this.messages].filter(([,s])=>!s.gone&&s.from).sort(([s],[r])=>mn(s)-mn(r));return[...new Set([this.author,...e.map(([,s])=>s.from)])].filter(Boolean)}get comments(){let e=0;for(let r of this.messages.values())r.gone||e++;let s=this.opening;return s&&s.from===this.author?e-1:e}get points(){let e=this.opening;if(!e)return 0;let s=0;for(let r of this.reactions.get(e.id)?.values()??[])s+=un(r.emojis);return s}get ups(){let e=this.opening;if(!e)return 0;let s=0;for(let r of this.reactions.get(e.id)?.values()??[])r.emojis.includes("\\u{1F44D}")&&s++;return s}voteBy(e){let s=this.opening;return s?un(this.reactionsBy(s.id,e).emojis):0}};function Qo(n,e=Date.now()){if(!n)return"";let s=Math.max(0,Math.floor((e-n)/6e4)),r=(t,a)=>`${t} ${a}${t===1?"":"s"} ago`;return s<1?"just now":s<60?r(s,"minute"):s<1440?r(Math.floor(s/60),"hour"):s<43200?r(Math.floor(s/1440),"day"):s<525600?r(Math.floor(s/43200),"month"):r(Math.floor(s/525600),"year")}function Ys(n){let e=/^https?:\\/\\/(?:www\\.)?(\\S+?)\\/?$/.exec(n.trim());return e?e[1]:null}function gc(n){let e=n.trim();if(!e||/\\s/.test(e))return null;try{let s=new URL(/^[a-z][a-z\\d+.-]*:\\/\\//i.test(e)?e:`https://${e}`);return/^https?:$/.test(s.protocol)&&!s.username&&!s.password&&/\\.[a-z\\d-]{2,}$/i.test(s.hostname)?s.href:null}catch{return null}}function er(n){try{let e=new URL(n),s=e.hostname.replace(/^www\\./,""),r=e.pathname.split("/")[1];return/^(github|gitlab|codeberg)\\.(com|org)$/.test(s)&&r?`${s}/${r}`:s}catch{return""}}function fc(n,e,s,r="top"){let t=new Set(n.map(x=>x.id)),a=new Map;for(let x of n){let k=x.replyTo&&x.replyTo!==e&&x.replyTo!==x.id&&t.has(x.replyTo)?x.replyTo:"";a.set(k,[...a.get(k)??[],x])}let c=(x,k)=>(a.get(x)??[]).reduce((D,V)=>k.has(V.id)?D:(k.add(V.id),D+1+c(V.id,k)),0),u=new Map(n.map(x=>[x.id,c(x.id,new Set([x.id]))])),h={top:(x,k)=>k.points-x.points||x.at-k.at,new:(x,k)=>k.at-x.at,old:(x,k)=>x.at-k.at,replies:(x,k)=>(u.get(k.id)??0)-(u.get(x.id)??0)||k.points-x.points||x.at-k.at};for(let x of a.values())x.sort(h[r]);let b=[],E=new Set,$=(x,k,D)=>{let V=(a.get(x)??[]).filter(I=>!E.has(I.id));V.forEach((I,Y)=>{E.add(I.id);let S=s.has(I.id);if(b.push({comment:I,depth:D,parent:x,root:k,prev:V[Y-1]?.id??"",next:V[Y+1]?.id??"",folded:S,replies:c(I.id,new Set([I.id]))}),S)for(let _ of M(I.id))E.add(_);else $(I.id,k||I.id,D+1)})},M=x=>(a.get(x)??[]).flatMap(k=>[k.id,...M(k.id)]);return $("","",0),b}var mt=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),bc="[A-Za-z0-9_](?:[A-Za-z0-9_.+@:-]*[A-Za-z0-9_])?",tr=new RegExp(`(?<![A-Za-z0-9\\\\\\\\])@(${bc})`,"g"),yc=new RegExp(["(?<code>`)(?<codeText>[^`\\\\n]+)`","\\\\\\\\(?<escaped>[!-/:-@\\\\[-`{-~])","\\\\[\\\\[(?<wiki>[^\\\\]|#\\\\n]+)(?<wikiHash>#[^\\\\]|\\\\n]*)?(?:\\\\|(?<alias>[^\\\\]\\\\n]+))?\\\\]\\\\]","\\\\[(?<label>[^\\\\]\\\\n]+)\\\\]\\\\((?<href>https?:\\\\/\\\\/[^\\\\s)]+)\\\\)",`(?<url>https?:\\\\/\\\\/[^\\\\s<\\\\u200b]+[^\\\\s<\\\\u200b.,;:!?)\\\\]\'"])`,"(?<emoji>:[A-Za-z0-9_+-]+:)",`(?<![A-Za-z0-9])@(?<mention>${bc})`,"(?<bi>\\\\*\\\\*\\\\*)(?=\\\\S)(?<biText>[^\\\\n]*?\\\\S)\\\\*\\\\*\\\\*","(?<b>\\\\*\\\\*)(?=\\\\S)(?<bText>[^\\\\n]*?\\\\S)\\\\*\\\\*(?!\\\\*)","(?<u>__)(?=\\\\S)(?<uText>[^\\\\n]*?\\\\S)__","(?<s>~~)(?=\\\\S)(?<sText>[^\\\\n]*?\\\\S)~~","(?<i>\\\\*)(?=[^\\\\s*])(?<iText>[^\\\\n*]*?[^\\\\s*])\\\\*","(?<![\\\\w])(?<i2>_)(?=[^\\\\s_])(?<i2Text>[^\\\\n_]*?[^\\\\s_])_(?![\\\\w])"].join("|"),"g"),vc=null,Mi=n=>{vc=n},wc=null,$c=n=>{wc=n},Ec=null,xi=n=>{Ec=n},zt=n=>`<span class="md-m">${mt(n)}</span>`,Xs=(n,e,s,r,t)=>n==="edit"?`<span class="${s}">${zt(r)}${t}${zt(r)}</span>`:`<${e}>${t}</${e}>`;function Ft(n,e,s){let r="",t=0;for(let a of n.matchAll(yc)){let c=a.groups;if(r+=mt(n.slice(t,a.index)),t=a.index+a[0].length,c.code)r+=e==="edit"?`<span class="md-code">${zt("`")}${mt(c.codeText)}${zt("`")}</span>`:`<code>${mt(c.codeText)}</code>`;else if(c.escaped)r+=e==="edit"?`${zt("\\\\")}${mt(c.escaped)}`:mt(c.escaped);else if(c.wiki)r+=e==="edit"?`<span class="md-link">${mt(a[0])}</span>`:s?s({wiki:c.wiki+(c.wikiHash??""),alias:c.alias,raw:a[0]}):mt(c.alias??c.wiki);else if(c.label)r+=e==="edit"?`${zt("[")}<span class="md-label">${Ft(c.label,e)}</span>${zt("](")}<span class="md-url">${mt(c.href)}</span>${zt(")")}`:`<a href="${mt(c.href)}" target="_blank" rel="noopener noreferrer">${Ft(c.label,e)}</a>`;else if(c.url)r+=e==="edit"?wc?.(c.url)??`<span class="md-url">${mt(c.url)}</span>`:s?s({url:c.url,raw:a[0]}):`<a href="${mt(c.url)}" target="_blank" rel="noopener noreferrer">${mt(c.url)}</a>`;else if(c.emoji)r+=vc?.(c.emoji,e)??mt(c.emoji);else if(c.mention){let u=Ec?.(c.mention);r+=u?e==="edit"?`<span class="md-mention${u.me?" me":""}">${mt(a[0])}</span>`:`<span class="gsn-cm-mention${u.me?" me":""}" title="@${mt(c.mention)}">@${mt(u.name)}</span>`:mt(a[0])}else c.bi?r+=e==="edit"?`<span class="md-b md-i">${zt("***")}${Ft(c.biText,e,s)}${zt("***")}</span>`:`<strong><em>${Ft(c.biText,e,s)}</em></strong>`:c.b?r+=Xs(e,"strong","md-b","**",Ft(c.bText,e,s)):c.u?r+=Xs(e,"u","md-u","__",Ft(c.uText,e,s)):c.s?r+=Xs(e,"s","md-s","~~",Ft(c.sText,e,s)):c.i?r+=Xs(e,"em","md-i","*",Ft(c.iText,e,s)):c.i2&&(r+=Xs(e,"em","md-i","_",Ft(c.i2Text,e,s)))}return r+mt(n.slice(t))}var Dp=/^(#{1,3}) (?=\\S)/,Up=/^> ?/;function Tn(n,e,s){let r=Dp.exec(n);if(r){let a=r[1].length,c=Ft(n.slice(r[0].length),e,s);return e==="edit"?`<span class="md-h md-h${a}">${zt(r[0])}${c}</span>`:`<span class="md-h md-h${a}">${c}</span>`}let t=Up.exec(n);if(t&&n.startsWith(">")){let a=Ft(n.slice(t[0].length),e,s);return e==="edit"?`<span class="md-q">${zt(t[0])}${a}</span>`:`<span class="md-q">${a}</span>`}return Ft(n,e,s)}function Mc(n){return n.split(`\n`).map(e=>Tn(e,"edit")).join(`\n`)}var Bp=/^\\s*[-*+]\\s+(.*)$/,Fp=/^\\s*(\\d{1,9})[.)]\\s+(.*)$/,zp=n=>{let e=0;for(let s of n)if(s===" ")e+=1;else if(s==="	")e+=4;else break;return e};function Wp(n,e){let s="",r=[],t=a=>{let c=a.tag==="ol"&&a.start!==1?` start="${a.start}"`:"";s+=`<${a.tag}${c}>`,r.push({indent:a.indent,tag:a.tag})};for(let a of n){for(;r.length>1&&r[r.length-1].indent>a.indent;)s+=`</li></${r.pop().tag}>`;let c=r[r.length-1];c?a.indent>c.indent?t(a):a.tag!==c.tag?(s+=`</li></${r.pop().tag}>`,t({...a,indent:c.indent})):s+="</li>":t(a),s+=`<li>${e(a.text)}`}for(;r.length;)s+=`</li></${r.pop().tag}>`;return s}var Gp=/^[ \\t]*(`{3,}(?!`)|~{3,}(?!~))[ \\t]*([^\\r\\n]*)$/,hc=n=>`\n  <svg class="${n?"md-copy-check":"md-copy-icon"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n    <path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" />\n    <path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" />\n    ${n?\'<path d="M11 14l2 2l4 -4" />\':""}\n  </svg>`,Kp=\'<button type="button" class="md-code-toggle" data-cm="toggle-code" aria-expanded="true" aria-label="Collapse code"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6" /></svg></button>\',Vp=\'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></svg>\',Yp=`<span class="md-code-actions"><button type="button" data-cm="download-code" aria-label="Download code">${Vp}</button><button type="button" data-cm="copy-code" aria-label="Copy code">${hc(!1)}${hc(!0)}</button><span class="md-copy-status" role="status"></span></span>`,Si=n=>{let e=Gp.exec(n.trimEnd());if(!e||e[1][0]==="`"&&e[2].includes("`"))return null;let s=e[2].split(/\\s/,1)[0].toLowerCase();return{marker:e[1],language:s}},ki=(n,e)=>{let s=n.trim();return s.length>=e.length&&s===e[0].repeat(s.length)};function xc(n){let e=[],s=[],r="";for(let t of n.split(`\n`)){if(r)ki(t,r)&&(r="");else if(t.trim())r=Si(t)?.marker??"";else{s.length&&e.push(s.join(`\n`)),s=[];continue}s.push(t)}return s.length&&e.push(s.join(`\n`)),e}function Li(n){let e=[],s="";for(let r of n.split(`\n`)){if(s){ki(r,s)&&(s="");continue}if(s=Si(r)?.marker??"",!s)for(let t of r.matchAll(yc)){let a=t.groups;a.url||a.href?e.push(a.url||a.href):(a.biText||a.bText||a.uText||a.sText||a.iText||a.i2Text)&&e.push(...Li(a.biText||a.bText||a.uText||a.sText||a.iText||a.i2Text))}}return e}function Sc(n,e){let s="",r=[],t=[],a=()=>{r.length&&(s+=`<p>${r.map(h=>`<span class="md-line">${Tn(h,"view",e)||"<br />"}</span>`).join("")}</p>`),r=[]},c=()=>{t.length&&(s+=Wp(t,h=>Tn(h,"view",e))),t=[]},u=n.split(`\n`);for(let h=0;h<u.length;h++){let b=u[h],E=Si(b);if(E){a(),c();let x=[];for(;++h<u.length&&!ki(u[h],E.marker);)x.push(u[h]);let k=E.language?` data-code-language="${mt(E.language)}"`:"";s+=`<figure class="md-code-block"><figcaption><span class="md-code-label">${Kp}<span>${mt(E.language||"Code")}</span></span>${Yp}</figcaption><div class="md-code-fold"><div><pre class="md-pre"><code${k}>${mt(x.join(`\n`))}</code></pre></div></div></figure>`;continue}let $=Bp.exec(b),M=$?null:Fp.exec(b);if($||M){a(),t.push({indent:zp(b),tag:$?"ul":"ol",start:M?Number(M[1]):1,text:$?$[1]:M[2]});continue}if(t.length&&b.trim()&&/^\\s/.test(b)){t[t.length-1].text+=" "+b.trim();continue}c(),r.push(b)}return a(),c(),s}function Js(n,e){let s="",r=!1;for(let t of n.replace(/\\s+$/,"").split(`\n`)){let a=/^\\s*[-*+]\\s+(.*)$/.exec(t);if(a){r||(s+="<ul>"),r=!0,s+=`<li>${Tn(a[1],"view",e)}</li>`;continue}r&&(s+="</ul>"),r=!1,s+=`<span class="md-line">${Tn(t,"view",e)||"<br />"}</span>`}return s+(r?"</ul>":"")}var Xp={bash:"sh",sh:"sh",shell:"sh",zsh:"zsh",fish:"fish",console:"sh",powershell:"ps1",ps1:"ps1",bat:"bat",cmd:"bat",js:"js",javascript:"js",mjs:"mjs",cjs:"cjs",jsx:"jsx",ts:"ts",typescript:"ts",tsx:"tsx",py:"py",python:"py",rb:"rb",ruby:"rb",php:"php",pl:"pl",perl:"pl",lua:"lua",go:"go",golang:"go",rs:"rs",rust:"rs",c:"c",h:"h",cpp:"cpp","c++":"cpp",cc:"cc",hpp:"hpp",cs:"cs",csharp:"cs",java:"java",kt:"kt",kotlin:"kt",swift:"swift",scala:"scala",dart:"dart",zig:"zig",nim:"nim",hs:"hs",haskell:"hs",ml:"ml",ocaml:"ml",ex:"ex",elixir:"ex",erl:"erl",erlang:"erl",clj:"clj",clojure:"clj",lisp:"lisp",scheme:"scm",r:"r",julia:"jl",jl:"jl",m:"m",matlab:"m",html:"html",xml:"xml",svg:"svg",css:"css",scss:"scss",sass:"sass",less:"less",vue:"vue",svelte:"svelte",astro:"astro",json:"json",jsonc:"jsonc",json5:"json5",yaml:"yaml",yml:"yml",toml:"toml",ini:"ini",csv:"csv",tsv:"tsv",sql:"sql",graphql:"graphql",gql:"graphql",proto:"proto",md:"md",markdown:"md",mdx:"mdx",tex:"tex",latex:"tex",rst:"rst",dockerfile:"Dockerfile",docker:"Dockerfile",makefile:"Makefile",make:"Makefile",nix:"nix",tf:"tf",terraform:"tf",hcl:"hcl",diff:"diff",patch:"patch",vim:"vim",asm:"asm",wasm:"wat",wat:"wat",sol:"sol",solidity:"sol",txt:"txt",text:"txt"};function kc(n){let e=(n??"").trim().toLowerCase().split(/[\\s{]/)[0]??"",s=Xp[e]??"txt";return s==="Dockerfile"||s==="Makefile"?s:`snippet.${s}`}var nr=n=>n.notice?n.at:gt(n.id),Lc=50,Ti=n=>!!n?.guest,Jp=4,Zp=250,Qp=4,eg=6,tg=4e3,ng=30,Ci=n=>({kind:"link",title:n.title,url:n.url,...n.og?{og:{title:n.og.title,description:n.og.description,site_name:n.og.site,...n.image?{image:n.image}:{}}}:{}}),Tc=n=>Object.fromEntries(n.filter(e=>e.url&&e.og).map(e=>[e.url,{...Ci(e).og,...e.color?{color:e.color}:{},...e.imageEmbedId?{image_embed_id:e.imageEmbedId}:{},...e.imageEmbedIndex!==void 0?{image_embed_index:e.imageEmbedIndex}:{}}]));function sr(n,e){if(!Array.isArray(n?.embeds))return[];let s=n.embeds.filter(t=>t&&typeof t=="object").map((t,a)=>{let c=t.kind==="link"&&typeof t.url=="string"&&e&&Object.hasOwn(e,t.url)?e[t.url]:void 0,u=c&&typeof c=="object"?{...t,og:{...c,...t.og&&typeof t.og=="object"?t.og:{}}}:t,h=c,b=t.kind==="link"&&h&&(typeof h.image_embed_id=="string"?n.embeds.find(k=>k?.embed_id===h.image_embed_id):Number.isInteger(h.image_embed_index)?n.embeds[h.image_embed_index]:void 0),E=b?.kind==="upload"?b:void 0,$=E?.og?.image??u.og?.image,M=k=>typeof k=="string"&&k.trim()?k.trim():void 0,x=u.og&&typeof u.og=="object"?{title:M(u.og.title),description:M(u.og.description),site:M(u.og.site_name)}:void 0;return{color:typeof h?.color=="string"&&/^#[\\da-f]{6}$/i.test(h.color)?h.color:void 0,imageEmbedId:typeof E?.embed_id=="string"?E.embed_id:void 0,og:x&&(x.title||x.description)?x:void 0,output:typeof u.output=="string"?u.output:void 0,id:String(u.embed_id??a),kind:String(u.kind??""),title:typeof u.title=="string"?u.title:u.og?.title??"file",url:typeof u.url=="string"?u.url:void 0,image:$&&typeof $.url=="string"?{url:$.url,width:gt($.width)||void 0,height:gt($.height)||void 0,alt:$.alt}:void 0}}),r=new Set(s.filter(t=>t.kind==="link").map(t=>t.imageEmbedId));for(let t of s)t.kind==="upload"&&r.has(t.id)&&(t.previewImage=!0);return s}function sg(n){if(/^data:application\\/json[,;]/i.test(n))return!0;try{let e=new URL(n);if(e.protocol==="https:")return!0;let s=e.hostname.replace(/^\\[|\\]$/g,"");return e.protocol==="http:"&&(s==="localhost"||s.endsWith(".localhost")||s==="::1"||/^127\\./.test(s))}catch{return!1}}var Ri="gsn-apron",ar="gsn-apron-recent",og=12,rg="wss://graphsociety.org/ws";function Cc(n,e){let s=Array.isArray(n.removed)?n.removed:[],r=typeof n.avatar=="string"&&n.avatar?n.avatar:s.includes("avatar")?void 0:e?.avatar,t=n.ext&&typeof n.ext=="object"?typeof n.ext.bio=="string"?n.ext.bio:void 0:s.includes("ext")?void 0:e?.bio,a=Array.isArray(n.roles)?n.roles.filter(c=>typeof c=="string"&&c!==""):e?.roles;return{avatar:r,bio:t,roles:a?.length?a:void 0}}var gt=n=>(typeof n=="string"||typeof n=="number")&&Number(n)||0;function kt(){try{let e=JSON.parse(localStorage.getItem(Ri)??"null");if(e&&typeof e.url=="string"&&e.url)return{url:e.url,name:typeof e.name=="string"?e.name:"",...typeof e.token=="string"&&e.token?{token:e.token}:{}}}catch{}return{url:document.getElementById("gsn-app")?.dataset.gsnApron||rg,name:""}}function eo(){try{let n=JSON.parse(localStorage.getItem(ar)??"[]");return Array.isArray(n)?n.filter(e=>e&&typeof e.url=="string"&&e.url).map(e=>({url:e.url,title:typeof e.title=="string"?e.title:"",avatar:typeof e.avatar=="string"?e.avatar:"",starred:e.starred===!0,at:gt(e.at),...typeof e.token=="string"&&e.token?{token:e.token}:{}})).sort((e,s)=>Number(s.starred)-Number(e.starred)||s.at-e.at):[]}catch{return[]}}function Rc(n){let e=0,s=n.filter(r=>r.starred||++e<=og);try{localStorage.setItem(ar,JSON.stringify(s))}catch{}}function or(n,e){let s=eo(),r=s.find(a=>a.url===n),t={url:n,title:"",avatar:"",starred:!1,at:0,...r,...e};t.token||delete t.token,Rc([t,...s.filter(a=>a.url!==n)].sort((a,c)=>Number(c.starred)-Number(a.starred)||c.at-a.at))}function Hc(n){Rc(eo().filter(e=>e.url!==n))}function Zs(n){try{n?localStorage.setItem(Ri,JSON.stringify(n)):localStorage.removeItem(Ri)}catch{}}var Qs=n=>{let e=atob(n.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((n.length+3)%4));return Uint8Array.from(e,s=>s.charCodeAt(0)).buffer},bs=n=>{if(!n)return;let e="";for(let s of new Uint8Array(n))e+=String.fromCharCode(s);return btoa(e).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"")},rr=()=>window.PublicKeyCredential;function ig(n){return rr()?.parseCreationOptionsFromJSON?rr().parseCreationOptionsFromJSON(n):{...n,challenge:Qs(n.challenge),user:{...n.user,id:Qs(n.user.id)},excludeCredentials:(n.excludeCredentials??[]).map(e=>({...e,id:Qs(e.id)}))}}function ag(n){return rr()?.parseRequestOptionsFromJSON?rr().parseRequestOptionsFromJSON(n):{...n,challenge:Qs(n.challenge),allowCredentials:(n.allowCredentials??[]).map(e=>({...e,id:Qs(e.id)}))}}function lg(n){if(typeof n.toJSON=="function")return n.toJSON();let e=n.response,s={clientDataJSON:bs(e.clientDataJSON)};return"attestationObject"in e?(s.attestationObject=bs(e.attestationObject),s.transports=e.getTransports?.()??[]):(s.authenticatorData=bs(e.authenticatorData),s.signature=bs(e.signature),s.userHandle=bs(e.userHandle)),{id:n.id,rawId:bs(n.rawId),type:n.type,response:s,authenticatorAttachment:n.authenticatorAttachment??void 0,clientExtensionResults:n.getClientExtensionResults()}}function cg(n,e,s){let r=new URL(e).hostname,t=(s==="register"?n.rp?.id:n.rpId)||window.location.hostname;if(r!==t&&!r.endsWith(`.${t}`))throw new Error(`The server asked for passkeys of ${t}, which is not ${r}.`);return t}var Hi=class{constructor(){me(this,"status","connecting");me(this,"error","");me(this,"server","");me(this,"me",null);me(this,"canWrite",!0);me(this,"passkeys",!1);me(this,"info",null);me(this,"signedInWith","");me(this,"permissionsExt",!1);me(this,"commands",!1);me(this,"activity",!1);me(this,"typers",new Map);me(this,"typingListeners",new Set);me(this,"typingTimer",0);me(this,"typingSent",{room:"",at:0});me(this,"emoji",new Map);me(this,"emojiExt",!1);me(this,"emojiCatalogStatus","unavailable");me(this,"emojiCatalog",null);me(this,"notices",0);me(this,"authed",!1);me(this,"rooms",new Map);me(this,"users",new Map);me(this,"messages",new Map);me(this,"loading",new Set);me(this,"loadingOlder",new Set);me(this,"pages",new Map);me(this,"deleted",new Map);me(this,"tallies",new Map);me(this,"tallyQueue",[]);me(this,"tallying",0);me(this,"placed",new Map);me(this,"memberEvents",new Map);me(this,"memberSeen",new Set);me(this,"threadsLoaded",new Set);me(this,"sealed",new Set);me(this,"loadingThreads",new Set);me(this,"listeners",new Set);me(this,"arrivals",new Set);me(this,"ws",null);me(this,"pending",new Map);me(this,"seq",0);me(this,"ping",0);me(this,"retry",0);me(this,"retryTimer",0);me(this,"config",null);me(this,"active","");me(this,"queued",!1)}subscribe(e){return this.listeners.add(e),()=>{this.listeners.delete(e)}}onTyping(e){return this.typingListeners.add(e),()=>{this.typingListeners.delete(e)}}typingIn(e){let s=Date.now();return[...this.typers.get(e)??[]].filter(([,r])=>r.until>s).map(([r,t])=>({id:r,name:t.name}))}typing(e,s){let r=this.ws;if(!this.activity||!this.canWrite||!r||r.readyState!==WebSocket.OPEN)return;let t=this.typingSent;if(t.room&&(!s||t.room!==e)&&(r.send(JSON.stringify({method:"activity",params:{room_id:t.room,typing:0}})),this.typingSent={room:"",at:0}),!s||!e)return;let a=Date.now();this.typingSent.room===e&&a-this.typingSent.at<tg||(r.send(JSON.stringify({method:"activity",params:{room_id:e,typing:eg}})),this.typingSent={room:e,at:a})}typingOnlyIn(e){this.typingSent.room&&this.typingSent.room!==e&&this.typing(e,!1)}activityFrame(e){if(e.typing===void 0)return;let s=String(e.from?.user_id??"");if(!s||s===this.me?.id)return;let r=String(e.room_id??"general"),t=Math.min(ng,gt(e.typing)),a=this.typers.get(r);if(t>0){a||this.typers.set(r,a=new Map);let c=typeof e.from?.name=="string"&&e.from.name?e.from.name:this.users.get(s)?.name??s;a.set(s,{name:c,until:Date.now()+t*1e3})}else if(!a?.delete(s))return;this.typingChanged()}stopTyper(e,s){this.typers.get(e)?.delete(s)&&this.typingChanged()}typingChanged(){let e=Date.now(),s=1/0;for(let[r,t]of this.typers){for(let[a,c]of t)c.until<=e?t.delete(a):s=Math.min(s,c.until);t.size||this.typers.delete(r)}clearTimeout(this.typingTimer),s<1/0&&(this.typingTimer=window.setTimeout(()=>this.typingChanged(),s-e+20)),this.typingListeners.forEach(r=>r())}onArrive(e){return this.arrivals.add(e),()=>{this.arrivals.delete(e)}}changed(){this.queued||(this.queued=!0,queueMicrotask(()=>{this.queued=!1,this.listeners.forEach(e=>e())}))}connect(e){this.disconnect(!1),this.config=e,Zs(e),this.server=e.url,this.rooms.clear(),this.messages.clear(),this.loading.clear(),this.loadingOlder.clear(),this.pages.clear(),this.deleted.clear(),this.placed.clear(),this.tallies.clear(),this.tallyQueue=[],this.memberEvents.clear(),this.memberSeen.clear(),this.threadsLoaded.clear(),this.sealed.clear(),this.me=null,this.active="",this.open()}disconnect(e=!0){clearTimeout(this.retryTimer),clearInterval(this.ping),this.config=null,this.emojiExt=!1,this.clearEmojiCatalog();let s=this.ws;this.ws=null,s?.close(),this.failPending("Disconnected"),e&&Zs(null),this.status="offline",this.error="",this.rooms.clear(),this.users.clear(),this.messages.clear(),this.loading.clear(),this.loadingOlder.clear(),this.pages.clear(),this.deleted.clear(),this.placed.clear(),this.tallies.clear(),this.tallyQueue=[],this.memberEvents.clear(),this.memberSeen.clear(),this.threadsLoaded.clear(),this.sealed.clear(),this.me=null,this.changed()}switchServer(e){let s=kt(),r=eo().find(t=>t.url===e)?.token??(s.url===e?s.token:void 0);this.connect({url:e,name:this.me?.name??s.name,...r?{token:r}:{}})}ensure(){this.ws||this.config||this.connect(kt())}open(){let e=this.config;if(!e)return;let s;try{s=new WebSocket(e.url)}catch{this.status="offline",this.error=`Not a WebSocket URL: ${e.url}`,this.changed();return}this.ws=s,this.authed=!1,this.status="connecting",this.error="",this.changed(),s.onmessage=r=>{if(this.ws!==s)return;let t;try{t=JSON.parse(String(r.data))}catch{return}this.receive(t)},s.onclose=r=>{if(this.ws!==s)return;this.ws=null,clearInterval(this.ping),this.failPending("Connection closed"),this.typingSent={room:"",at:0},this.typers.size&&(this.typers.clear(),this.typingChanged()),this.status="offline",this.error||(this.error=r.reason||"The server closed the connection."),this.changed();let t=Math.min(3e4,1e3*2**this.retry++);this.retryTimer=window.setTimeout(()=>this.open(),t)},s.onerror=()=>{this.ws===s&&(this.error=`Could not reach ${e.url}`)}}failPending(e){for(let s of this.pending.values())s.reject(new Error(e));this.pending.clear()}call(e,s={}){let r=this.ws;if(!r||r.readyState!==WebSocket.OPEN)return Promise.reject(new Error("Not connected"));let t=`gsn-${Date.now().toString(36)}-${++this.seq}`;return new Promise((a,c)=>{this.pending.set(t,{resolve:a,reject:c}),r.send(JSON.stringify({method:e,id:t,params:s}))})}receive(e){if(e.id!==void 0&&!e.method){let r=this.pending.get(e.id);if(!r)return;if(this.pending.delete(e.id),e.error){let t=(e.error.code===-32001||e.error.code==="denied")&&/guest|sign in|read/i.test(e.error.message??"");t&&(this.canWrite=!1,this.changed()),r.reject(Object.assign(new Error(e.error.message),{guest:t}))}else r.resolve(e.result??{});return}let s=e.params??{};switch(e.method){case"server":return void this.signIn(s);case"room_update":return this.roomUpdate(s);case"message":return this.addMessages([s],!0);case"reactions":return this.addReactions([s]);case"activity":return this.activityFrame(s);case"user":for(let r of[s.you,s.new])r&&this.addUsers([r]);return s.you&&this.mergeYou(s.you),this.changed()}}async signIn(e){gt(e.apron)<10&&(this.error="This server speaks an older Apron protocol."),clearInterval(this.ping);let s=Math.max(5,gt(e.ping)||30)*1e3;this.ping=window.setInterval(()=>this.ws?.send(JSON.stringify({method:"ping"})),s);let r=u=>Array.isArray(u)?u.map(String):[],t=r(e.auth);this.info={title:typeof e.title=="string"?e.title:"",description:typeof e.description=="string"?e.description:"",welcome:typeof e.welcome=="string"?e.welcome:"",avatar:typeof e.avatar=="string"?e.avatar:"",auth:t,signup:Array.isArray(e.signup)?r(e.signup):t,apron:gt(e.apron)},this.config&&or(this.config.url,{title:this.info.title,avatar:this.info.avatar,at:Date.now(),token:this.config.token}),this.permissionsExt=r(e.capabilities).includes("ext:permissions"),this.commands=r(e.capabilities).includes("command"),this.emojiExt=r(e.capabilities).includes("ext:emoji"),this.activity=r(e.capabilities).includes("activity");let a=e.ext?.emoji?.catalog_url;if(this.emojiExt&&typeof a=="string"&&sg(a)?this.loadEmoji(a):this.clearEmojiCatalog(),this.passkeys=this.offers("webauthn"),this.authed)return this.changed();let c=this.config?.token;if(c&&t.includes("token"))try{return await this.afterAuth(await this.call("auth",this.named({scheme:"token",token:c})),"token")}catch{this.saveToken("")}if(!this.offers("guest")){this.status="offline",this.error="Sign in to this server: it does not offer guest access.",this.changed();return}try{await this.afterAuth(await this.call("auth",this.named({scheme:"guest"})),"guest")}catch(u){this.status="offline",this.error=u.message,this.changed()}}loadEmoji(e){if(e===this.emojiCatalog?.url)return;let s={url:e};this.emojiCatalog=s,this.emojiCatalogStatus="loading",this.changed(),fetch(e).then(r=>r.ok?r.json():Promise.reject(new Error(String(r.status)))).then(r=>{if(this.emojiCatalog!==s)return;if(!r||typeof r!="object"||Array.isArray(r))throw new Error("Invalid emoji catalog");let t=new Map;for(let[a,c]of Object.entries(r))!/^:[A-Za-z0-9_+-]+:$/.test(a)||typeof c?.url!="string"||t.set(a,{url:c.url,alt:typeof c.alt=="string"?c.alt:void 0,width:gt(c.width)||void 0,height:gt(c.height)||void 0,staticUrl:typeof c.static_url=="string"?c.static_url:void 0,category:typeof c.category=="string"?c.category:void 0,tags:Array.isArray(c.tags)?c.tags.map(String):[],hidden:c.hidden===!0});this.emoji=t,this.emojiCatalogStatus="ready",this.changed()}).catch(()=>{this.emojiCatalog===s&&(this.emojiCatalog=null,this.emojiCatalogStatus="error",this.changed())})}clearEmojiCatalog(){this.emojiCatalog=null,this.emojiCatalogStatus="unavailable",this.emoji.size&&(this.emoji=new Map)}offers(e){return!!this.info&&(this.info.auth.includes(e)||this.info.signup.includes(e))}named(e){let s=this.config?.name.trim();return s?{...e,name:s}:e}saveToken(e){if(!this.config)return;let{token:s,...r}=this.config;this.config=e?{...r,token:e}:r,Zs(this.config),or(this.config.url,{token:e,at:Date.now()})}async afterAuth(e,s){if(!e?.you)throw new Error("The server did not sign you in.");typeof e.token=="string"&&e.token&&this.saveToken(e.token),this.authed=!0,this.signedInWith=s,this.canWrite=!0;let r=e.you;this.me=null,this.addUsers([r]),this.mergeYou(r),this.rooms.clear(),this.messages.clear(),this.loading.clear(),this.loadingOlder.clear(),this.pages.clear(),this.deleted.clear(),this.placed.clear(),this.tallies.clear(),this.tallyQueue=[],this.memberEvents.clear(),this.memberSeen.clear(),this.threadsLoaded.clear(),this.sealed.clear();try{let t=await this.call("room_list",{members:!0});this.addUsers(t.users??[]),this.addRooms(t.joined??[],!0),this.addRooms(t.not_joined??[],!1),this.status="connected",this.error="",this.retry=0,this.rooms.has(this.active)&&this.load(this.active)}catch(t){this.status="offline",this.error=t.message}this.changed()}async signInToken(e){if(!this.offers("token"))throw new Error("This server does not take tokens.");let s=await this.call("auth",this.named({scheme:"token",token:e}));if(!s?.you)throw new Error("The server did not accept that token.");s.token||this.saveToken(e),await this.afterAuth(s,"token")}signInGuest(e){if(!this.config)return;let{token:s,...r}=this.config;this.connect({...r,name:e})}async signInPasskey(e,s=""){if(!this.passkeys)throw new Error("This server does not offer passkeys.");if(!window.PublicKeyCredential||!navigator.credentials)throw new Error("This browser cannot use passkeys here (they need https or localhost).");let r=await this.call("auth",{scheme:"webauthn",action:e,step:"begin",...e==="register"&&s.trim()?{name:s.trim()}:{}});if(typeof r?.challenge_id!="string"||!r.public_key)throw new Error("The server\'s passkey challenge was missing; try again.");let t=r.public_key,a=cg(t,this.server,e),c;try{c=e==="register"?await navigator.credentials.create({publicKey:ig(t)}):await navigator.credentials.get({publicKey:ag(t),mediation:"optional"})}catch(h){let b=h;if(b.name==="NotAllowedError")throw e==="register"?new Error("The passkey prompt was closed or timed out."):Object.assign(new Error(`No passkey for ${a} was used. If this key doesn\'t have one yet, create an account first.`),{code:"no-passkey"});let E=window.location.hostname;throw b.name==="SecurityError"&&E!==a&&!E.endsWith(`.${a}`)?new Error(`Passkeys for ${a} can\'t be used on ${E}. Sign in with a token from that server instead (try /invite-device there).`):new Error(b.message||"The passkey did not work.")}if(!c)throw new Error("No passkey was chosen.");let u=await this.call("auth",{scheme:"webauthn",action:e,step:"finish",challenge_id:r.challenge_id,credential:lg(c)});s.trim()&&this.config&&(this.config={...this.config,name:s.trim()},Zs(this.config)),await this.afterAuth(u,"webauthn")}addUsers(e){for(let s of e){if(!s?.user_id)continue;let r=String(s.user_id),t=this.users.get(r);this.users.set(r,{id:r,name:String(s.name??t?.name??r),status:typeof s.status=="string"?s.status:t?.status??"",...Cc(s,t)})}}mergeYou(e){let s=this.me,r=String(e.user_id??s?.id??"");if(!r)return;e.ext&&typeof e.ext=="object"&&(this.canWrite=!this.permissionsExt||e.ext.permissions?.write!==!1),this.me={id:r,name:String(e.name??s?.name??r),status:typeof e.status=="string"?e.status:s?.status??"online",...Cc(e,s??void 0)};let t=this.users.get(r);t&&this.users.set(r,{...t,name:this.me.name,avatar:this.me.avatar,bio:this.me.bio,roles:this.me.roles})}async updateProfile(e){let s={};e.name!==void 0&&(s.name=e.name),e.avatar!==void 0&&(s.avatar=e.avatar),e.status!==void 0&&(s.status=e.status),e.bio!==void 0&&(s.ext={bio:e.bio||null});let r=await this.call("me",s);r?.you&&this.mergeYou(r.you),e.name!==void 0&&this.config&&(this.config={...this.config,name:e.name},Zs(this.config)),this.changed()}addRooms(e,s){for(let r of e){if(!r?.room_id)continue;let t=String(r.room_id),a=this.rooms.get(t),c=a?.members??new Set;if(Array.isArray(r.members)){c.clear();for(let u of r.members)u?.user_id&&(c.add(String(u.user_id)),this.addUsers([u]))}this.rooms.set(t,{id:t,title:typeof r.title=="string"&&r.title.trim()?r.title:"Untitled",description:typeof r.description=="string"?r.description:"",parent:r.parent_room_id?String(r.parent_room_id):a?.parent,private:r.private===!0||!!a?.private,joined:s||!!a?.joined,latest:Math.max(gt(r.latest_log_id),a?.latest??0),unread:a?.unread??0,members:c,root:typeof r.ext?.gsn_root=="string"?r.ext.gsn_root:a?.root})}}addMemberEvents(e){for(let s of e){if(!s?.room_id||!Array.isArray(s.members))continue;let r=String(s.room_id),t=gt(s.log_id)||Date.now(),a=`${r}:${t}`;if(this.memberSeen.has(a))continue;this.memberSeen.add(a);let c={log:t,room:r,joined:[],left:[]};for(let h of s.members){let b=h?.user;if(!b?.user_id)continue;let E={id:String(b.user_id),name:String(b.name??b.user_id)};(h.joined?c.joined:c.left).push(E)}if(!c.joined.length&&!c.left.length)continue;let u=this.memberEvents.get(r)??[];u.push(c),u.sort((h,b)=>h.log-b.log),this.memberEvents.set(r,u)}}roomUpdate(e){this.addUsers(e.users??[]),this.addRooms(e.joined??[],!0),this.addRooms(e.updated??[],!1);for(let s of e.left??[]){let r=this.rooms.get(String(s.room_id));r&&(r.joined=!1)}this.addMemberEvents(e.memberships??[]);for(let s of e.memberships??[]){let r=this.rooms.get(String(s.room_id));if(r)for(let t of s.members??[]){let a=t?.user?.user_id;a&&(this.addUsers([t.user]),t.joined?r.members.add(String(a)):r.members.delete(String(a)))}}this.changed()}addMessages(e,s){for(let r of e){if(r?.from?.user_id==="~private"&&!r.message_id){this.notice(String(r.room_id??this.active),typeof r.body?.text=="string"?r.body.text:"",r.from);continue}if(!r?.message_id||!r.room_id)continue;let t=String(r.room_id),a=String(r.message_id),c=gt(r.log_id)||gt(r.message_id),u=this.placed.get(a);if(u&&u.room!==t&&u.log>c)continue;(!u||u.log<=c)&&this.placed.set(a,{room:t,log:c});let h;for(let[V,I]of this.messages){if(V===t)continue;let Y=I.findIndex(S=>S.id===a);Y>=0&&(h=I.splice(Y,1)[0])}let b=!!h||!!r.prev_room_id&&String(r.prev_room_id)!==t,E=s&&!b;E&&r.from?.user_id&&this.stopTyper(t,String(r.from.user_id));let $=this.messages.get(t),M=this.rooms.get(t);M&&(M.latest=Math.max(M.latest,gt(r.log_id))),r.from&&this.addUsers([r.from]);let x=$?$.findIndex(V=>V.id===a):-1;if(r.deleted){this.deleted.set(a,Math.max(c,this.deleted.get(a)??0)),$&&x>=0&&$.splice(x,1);continue}if((this.deleted.get(a)??0)>c||$&&x>=0&&$[x].log>c)continue;let k=$&&x>=0?$[x]:h,D={id:a,room:t,from:{id:String(r.from?.user_id??""),name:String(r.from?.name??r.from?.user_id??"")},at:k?.at??(gt(r.message_id)||gt(r.log_id)),text:typeof r.body?.text=="string"?r.body.text:"",replyTo:r.reply_to?.message_id?String(r.reply_to.message_id):void 0,reactions:k?.reactions??new Map,embeds:sr(r.body,r.ext?.gsn_link_previews),body:r.body&&typeof r.body=="object"?r.body:void 0,edited:k?k.edited||k.text!==(typeof r.body?.text=="string"?r.body.text:""):c>gt(r.message_id)&&!b&&!sr(r.body).length,log:c,reactionLog:k?.reactionLog??new Map};if(!$){E&&M&&M.unread++,E&&this.arrivals.forEach(V=>V(D));continue}x>=0?$[x]=D:(E&&this.arrivals.forEach(V=>V(D)),$.push(D),$.sort((V,I)=>nr(V)-nr(I)),E&&M&&t!==this.active&&D.from.id!==this.me?.id&&M.unread++)}this.changed()}addReactions(e){for(let s of e){for(let a of this.tallies.values())a.has(String(s.message_id))&&a.addReactions(s);let r=this.findMessage(String(s.message_id));if(!r)continue;let t=gt(s.log_id);for(let a of s.reactions??[]){let c=a?.from?.user_id;if(!c||(r.reactionLog.get(String(c))??0)>t)continue;r.reactionLog.set(String(c),t);let u=Array.isArray(a.emojis)?a.emojis.map(String):[];u.length?r.reactions.set(String(c),u):r.reactions.delete(String(c))}}this.changed()}findMessage(e){for(let s of this.messages.values()){let r=s.find(t=>t.id===e);if(r)return r}}get activeRoom(){return this.active}setActive(e){if(this.active=e,!e)return;let s=this.rooms.get(e);s&&s.unread&&(s.unread=0,this.changed()),this.messages.has(e)||this.load(e)}async loadThreads(e){if(!(this.status!=="connected"||this.threadsLoaded.has(e))){this.threadsLoaded.add(e),this.loadingThreads.add(e);try{let s=this.rooms.get(e);s&&!s.joined&&await this.joinOrRead(e);let r=await this.call("room_list",{parent_room_id:e,members:!0});this.addUsers(r.users??[]),this.addRooms(r.joined??[],!0),this.addRooms(r.not_joined??[],!1)}catch(s){Ti(s)?this.sealed.add(e):(this.threadsLoaded.delete(e),this.error=s.message)}finally{this.loadingThreads.delete(e)}this.changed()}}loadTallies(e){if(this.status==="connected"){for(let s of e){let r=this.tallies.get(s)??new Zo(s);this.tallies.set(s,r),!(r.loading||r.latest&&r.latest>=(this.rooms.get(s)?.latest??0))&&(r.loading=!0,this.tallyQueue.push(s))}for(;this.tallying<Jp&&this.tallyQueue.length;)this.readTally(this.tallyQueue.shift())}}async readTally(e){let s=this.tallies.get(e);if(!s)return;this.tallying++;let r=this.rooms.get(e)?.latest||1;try{for(let t=0;t<Qp;t++){let a=await this.call("history",{room_id:e,after:String(s.last+1),limit:Zp}),c=[...(a.memberships??[]).flatMap(u=>(u.members??[]).map(h=>h.user)),...(a.messages??[]).map(u=>u.from)];if(this.addUsers(c.filter(u=>u?.user_id&&!this.users.has(String(u.user_id)))),s.addPage(a),s.more=!!a.more,!a.more)break}}catch{}finally{s.latest=r,s.loading=!1,this.tallying--,this.tallyQueue.length&&this.readTally(this.tallyQueue.shift()),this.changed()}}async toggleVote(e,s){let r=this.tallies.get(e),t=r?.opening;if(!r||!t||!this.me)return;let a=this.me.id,{emojis:c,log:u}=r.reactionsBy(t.id,a),h=Ei(c,un(c)===s?0:s);await this.call("reactions",{message_id:t.id,emojis:h}),r.setReactions(t.id,a,h,u),this.changed()}async voteMessage(e,s){let r=this.findMessage(e);if(!r||!this.me)return;let t=this.me.id,a=r.reactions.get(t)??[],c=Ei(a,un(a)===s?0:s);await this.call("reactions",{message_id:e,emojis:c});let u=this.tallies.get(r.room);u?.setReactions(e,t,c,u.reactionsBy(e,t).log),this.changed()}addPage(e,s){this.addUsers((s.memberships??[]).flatMap(t=>(t.members??[]).map(a=>a.user))),this.addMemberEvents(s.memberships??[]),this.addMessages(s.messages??[],!1),this.addReactions(s.reactions??[]);let r=gt(s.first_log_id);this.pages.set(e,{before:r-1,more:!!s.more&&r>0})}frontier(e){let s=this.pages.get(e);return s?.more?s.before:0}hasOlder(e){return!!this.pages.get(e)?.more}async loadOlder(e){let s=this.pages.get(e);if(!(this.status!=="connected"||!s?.more||this.loadingOlder.has(e))){this.loadingOlder.add(e),this.changed();try{let r=await this.call("history",{room_id:e,before:String(s.before),limit:Lc});this.pages.get(e)===s&&this.addPage(e,r)}catch(r){this.error=r.message}finally{this.loadingOlder.delete(e),this.changed()}}}async joinOrRead(e){let s=this.rooms.get(e);try{await this.call("room_join",{room_id:e}),s&&(s.joined=!0)}catch(r){if(!Ti(r))throw r}}async load(e){if(!(this.status!=="connected"||this.loading.has(e)||this.sealed.has(e))){this.loading.add(e),this.changed();try{let s=this.rooms.get(e);s&&!s.joined&&await this.joinOrRead(e);let r=await this.call("history",{room_id:e,limit:Lc});this.messages.set(e,[]),this.addPage(e,r)}catch(s){Ti(s)?this.sealed.add(e):this.error=s.message}finally{this.loading.delete(e),this.changed()}}}notice(e,s,r){let t=this.messages.get(e);!t||!s||(t.push({id:`~private-${++this.notices}`,room:e,from:{id:"~private",name:String(r?.name??"Only you")},at:Date.now(),text:s,reactions:new Map,embeds:[],log:0,reactionLog:new Map,notice:!0}),t.sort((a,c)=>nr(a)-nr(c)),this.changed())}dismissNotice(e){for(let s of this.messages.values()){let r=s.findIndex(t=>t.notice&&t.id===e);if(!(r<0)){s.splice(r,1),this.changed();return}}}send(e,s,r,t=[],a=[]){return this.post("message",e,s,r,t,[],a)}command(e,s,r,t=[],a=[]){return this.post("command",e,s,r,t,a)}mentionsIn(e,s=[]){let r=e.replace(/```[\\s\\S]*?(```|$)|`[^`\\n]+`|https?:\\/\\/[^\\s\\u200b]+/g," ");return[...new Set([...s,...[...r.matchAll(tr)].map(t=>t[1]).filter(t=>this.users.has(t))])].slice(0,256)}async post(e,s,r,t,a=[],c=[],u=[]){let h=u.filter(k=>k.imageFile&&k.image),b=[...a,...h.map(k=>({file:k.imageFile,name:`Link preview.${k.imageFile.type.split("/")[1]||"png"}`}))];u=u.map(k=>{let D=h.indexOf(k);return D<0?k:{...k,imageEmbedIndex:a.length+D}});let E={text:r},$=this.mentionsIn(r,c);$.length&&(E.mentions=$),(b.length||u.length)&&(E.embeds=[...b.map(k=>({kind:"upload",title:k.name})),...u.map(Ci)]);let M=s?{room_id:s,body:E}:{body:E};u.length&&(M.ext={gsn_link_previews:Tc(u)}),t&&(M.reply_to={message_id:t});let x=await this.call(e,M);await this.writeFiles(b,x)}async writeFiles(e,s){let r=Array.isArray(s?.embeds)?s.embeds:[],t=[];if(await Promise.all(e.map(async(a,c)=>{let u=r[c]?.write_url;if(!u)return t.push(a.name);try{let h=await fetch(u,{method:"PUT",body:a.file,headers:a.file.type?{"Content-Type":a.file.type}:{}});h.ok||t.push(`${a.name} (${(await h.text()).trim()||h.status})`)}catch{t.push(a.name)}})),t.length)throw new Error(`Could not upload ${t.join(", ")}.`)}async toggleReaction(e,s){let r=this.findMessage(e),t=this.me;if(!r||!t)return!1;let a=r.reactions.get(t.id)??[],c=!a.includes(s),u=c?[...a,s]:a.filter(h=>h!==s);return await this.call("reactions",{message_id:e,emojis:u}),c}hasRole(e){return!!this.me?.roles?.includes(e)}get canModerate(){return this.hasRole("admin")||this.hasRole("moderator")}kick(e,s,r=""){let t=r.replace(/\\s+/g," ").trim();return this.command(e,`/kick @${s}${t?` ${t}`:""}`,void 0,[],[s])}async editMessage(e,s,r){let t=this.findMessage(e);if(!t||t.notice)return;let{mentions:a,og:c,...u}=t.body??{},h={...u,text:s},b=[];if(r){let x=Array.isArray(t.body?.embeds)?t.body.embeds:[];r=r.map(I=>({...I,imageEmbedId:t.embeds.find(Y=>Y.kind==="link"&&Y.url===I.url)?.imageEmbedId}));let k=new Set(t.embeds.filter(I=>I.previewImage).map(I=>I.id)),D=new Set(r.map(I=>I.imageEmbedId)),V=x.filter(I=>I.kind!=="link"&&(!k.has(I.embed_id)||D.has(I.embed_id)));r=r.map(I=>{if(I.imageEmbedId||!I.imageFile)return I;let Y=V.length+b.length;return b.push({file:I.imageFile,name:`Link preview.${I.imageFile.type.split("/")[1]||"png"}`}),{...I,imageEmbedIndex:Y}}),h.embeds=[...V,...b.map(I=>({kind:"upload",title:I.name})),...r.map(I=>{let Y=x.find(S=>S.kind==="link"&&S.url===I.url);return{...Ci(I),...Y?.embed_id?{embed_id:Y.embed_id}:{}}})]}let E=this.mentionsIn(s);E.length&&(h.mentions=E);let $={message_id:e,room_id:t.room,body:h};r&&($.ext={gsn_link_previews:r.length?Tc(r):null}),t.replyTo&&($.reply_to={message_id:t.replyTo});let M=await this.call("message",$);await this.writeFiles(b,M)}async removeEmbed(e,s){let r=this.findMessage(e);if(!r||r.notice)return;let t=r.embeds.find(h=>h.id===s);if(!t)return;if(t.kind==="link")return this.editMessage(e,r.text,r.embeds.filter(h=>h.kind==="link"&&h.id!==s));let{og:a,...c}=r.body??{text:r.text};c.embeds=(Array.isArray(r.body?.embeds)?r.body.embeds:[]).filter((h,b)=>String(h?.embed_id??b)!==s);let u={message_id:e,room_id:r.room,body:c};r.replyTo&&(u.reply_to={message_id:r.replyTo}),await this.call("message",u)}async moveMessage(e,s){let r=this.findMessage(e);if(!r||r.notice)throw new Error("That message is no longer here.");if(r.room===s)return;let{og:t,...a}=r.body??{text:r.text},c={message_id:e,room_id:s,body:a};r.replyTo&&(c.reply_to={message_id:r.replyTo}),await this.call("message",c)}async deleteMessage(e){let s=this.findMessage(e);!s||s.notice||await this.call("message",{message_id:e,room_id:s.room,deleted:!0})}setServerText(e,s){return this.command(this.active,`/server ${e}${s.trim()?` ${s.trim()}`:""}`)}setServerAvatar(e){return this.command(this.active,"/server avatar",void 0,e?[{file:e,name:e.name}]:[])}addEmoji(e,s){return this.command(this.active,`/emoji add ${e}`,void 0,[{file:s,name:s.name}])}removeEmoji(e){return this.command(this.active,`/emoji remove ${e}`)}async editRoom(e,s,r){await this.call("room_set",{room_id:e,title:s,description:r})}async leaveRoom(e){await this.call("room_leave",{room_id:e});let s=this.rooms.get(e);s&&(s.joined=!1),this.threadsLoaded.delete(e),this.changed()}async createRoom(e,s,r,t){let a={title:e};t&&(a.description=t),s&&(a.parent_room_id=s),s&&r&&(a.ext={gsn_root:r});let c=await this.call("room_set",a);return String(c.room_id)}},Ac="gsn-comms-mute";function jc(){try{return JSON.parse(localStorage.getItem(Ac)??"{}")??{}}catch{return{}}}function ir(n){let e=jc()[n]??0;return e===-1||e>Date.now()?e:0}function to(n){let e=p.rooms.get(n)?.parent;return!!ir(n)||!!e&&!!ir(e)}function Ai(n,e){let s=jc(),r=Date.now();for(let[t,a]of Object.entries(s))a!==-1&&a<=r&&delete s[t];e?s[n]=e:delete s[n];try{localStorage.setItem(Ac,JSON.stringify(s))}catch{}}var p=new Hi;var Ht=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),dg=\'<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\',mg={webauthn:"Passkey",token:"Token",guest:"Guest"},lr=null;function ys(){lr?.close();let n=document.createElement("dialog");n.className="gsn-cm-settings gsn-cm-modal gsn-cm-signin",n.setAttribute("aria-labelledby","gsn-cm-signin-title"),lr=n;let e=()=>["webauthn","token","guest"].filter(S=>!!p.info&&(p.info.auth.includes(S)||p.info.signup.includes(S))),s=()=>e().includes("webauthn"),r=()=>{let S=e();return S.length?S.includes("webauthn")?S:["webauthn",...S]:S},t="webauthn",a="login",c=!1,u="",h=!1,b={name:p.me?.name??kt().name,token:""},E=(()=>{try{return new URL(p.server||kt().url).host}catch{return p.server}})(),$=({url:S,wiki:_,alias:pe})=>S?`<a href="${Ht(S)}" target="_blank" rel="noopener noreferrer">${Ht(S)}</a>`:Ht(pe??_??""),M=()=>c?"Working\\u2026":t==="webauthn"?a==="login"?"Sign in with passkey":"Create account":t==="token"?"Sign in with token":"Continue as guest",x=()=>t==="webauthn"?a==="login"?`Each server has its own accounts: sign in with a passkey you saved for <code>${Ht(E)}</code>.`:p.signedInWith==="guest"?"Saves a passkey for this account, so you keep this name and what you posted.":`Creates an account on <code>${Ht(E)}</code> with a new passkey.`:t==="token"?"Paste a login token from this server, such as one from <code>/invite-device</code> in another client. It stays on this device.":p.canWrite?"No token needed; the server picks a guest identity.":"No token needed, but guests only read here: sign in with a passkey to post.",k=()=>{let S=p.info,_=r();_.length&&!_.includes(t)&&(t=_[0]);let pe=t==="webauthn"&&!s(),X=S?.title||E;n.innerHTML=`\n      <header>\n        <h2 id="gsn-cm-signin-title">Sign in</h2>\n        <button type="button" class="gsn-cm-settings-x" data-si="close" aria-label="Close">${dg}</button>\n      </header>\n      <form class="gsn-cm-settings-body" data-si-form>\n        <div class="gsn-cm-si-server">\n          ${S?.avatar?`<img src="${Ht(S.avatar)}" alt="" />`:`<span class="gsn-cm-si-av">${Ht(X.slice(0,1).toUpperCase())}</span>`}\n          <div><b>${Ht(X)}</b><code>${Ht(p.server||kt().url)}</code></div>\n          <button type="button" class="gsn-cm-set-link" data-si="change">Change</button>\n        </div>\n        ${S?.description?`<div class="gsn-cm-si-desc">${Js(S.description,$)}</div>`:""}\n        ${S?.welcome?`<div class="gsn-cm-si-welcome">${Js(S.welcome,$)}</div>`:""}\n        ${_.length?`<p class="gsn-cm-si-label">Sign in with</p>\n        <div class="gsn-cm-si-tabs" role="tablist">${_.map(Te=>`<button type="button" role="tab" aria-selected="${Te===t}" data-si-scheme="${Te}"${Te==="webauthn"&&!s()?\' class="off" title="Not offered to this site"\':""}>${mg[Te]}</button>`).join("")}</div>\n        ${pe?`<div class="gsn-cm-si-blocked">\n            <p><b>${Ht(E)} doesn\\u2019t offer passkeys to this site.</b> A passkey belongs to its server\\u2019s own domain, and this server only accepts passkey sign-in from its own web client.</p>\n            <ol>\n              <li>Sign in with your passkey in ${Ht(X)}\\u2019s own web client.</li>\n              <li>Send <code>/invite-device</code> there to get a login token.</li>\n              <li>Paste it under <b>Token</b> here. This device keeps you signed in after that.</li>\n            </ol>\n          </div>`:t==="webauthn"?`<div class="gsn-cm-si-cards">\n            <button type="button" data-si-action="login" aria-pressed="${a==="login"}"><b>Sign in</b><small>I have a passkey</small></button>\n            ${S?.signup.includes("webauthn")?`<button type="button" data-si-action="register" aria-pressed="${a==="register"}"><b>Create account</b><small>${p.signedInWith==="guest"?"Keeps this name and history":"I\\u2019m new here"}</small></button>`:""}\n          </div>\n          ${a==="register"?`<label class="gsn-cm-si-field"><span>Display name</span><input type="text" name="name" maxlength="64" autocomplete="nickname" value="${Ht(b.name)}" /></label>`:""}`:t==="token"?`<label class="gsn-cm-si-field"><span>Token</span><input type="password" name="token" autocomplete="off" spellcheck="false" required value="${Ht(b.token)}" /></label>`:`<label class="gsn-cm-si-field"><span>Display name <em>optional</em></span><input type="text" name="name" maxlength="64" autocomplete="nickname" value="${Ht(b.name)}" /></label>`}\n        ${pe?"":`<p class="gsn-cm-si-hint">${x()}</p>`}\n        ${u?`<p class="gsn-cm-set-note error" role="alert">${Ht(u)}${h&&S?.signup.includes("webauthn")&&a==="login"?\' <button type="button" class="gsn-cm-set-link" data-si-action="register">Create account</button>\':""}</p>`:""}\n        <div class="gsn-cm-si-foot">\n          <button type="button" class="gsn-cm-set-btn" data-si="close">Cancel</button>\n          ${pe?\'<button type="button" class="gsn-cm-set-btn primary" data-si-scheme="token">Use a token</button>\':`<button type="submit" class="gsn-cm-set-btn primary" ${c||p.status!=="connected"?"disabled":""}>${M()}</button>`}\n        </div>`:`<p class="gsn-cm-set-note error">${p.status==="connected"?"This server offers no sign-in this site supports.":"Not connected to the server yet."}</p>`}\n      </form>`},D=async()=>{c=!0,u="",h=!1,k();try{t==="webauthn"?await p.signInPasskey(a,b.name):t==="token"?await p.signInToken(b.token.trim()):p.signInGuest(b.name.trim()),n.close()}catch(S){c=!1,u=S.message||"That did not work.",h=S.code==="no-passkey",k()}};n.addEventListener("click",S=>{if(S.target===n)return n.close();let _=S.target.closest("[data-si], [data-si-scheme], [data-si-action]");!_||c||(_.dataset.siScheme?(t=_.dataset.siScheme,u="",k()):_.dataset.siAction?(a=_.dataset.siAction,u="",k(),n.querySelector(\'input[name="name"]\')?.focus()):_.dataset.si==="close"?n.close():_.dataset.si==="change"&&(n.close(),Xn("profile")))}),n.addEventListener("input",S=>{let _=S.target;_.name==="name"?b.name=_.value:_.name==="token"&&(b.token=_.value)}),n.addEventListener("submit",S=>{S.preventDefault(),!(t==="webauthn"&&!s())&&(c||D())}),n.addEventListener("keydown",S=>{S.key==="Escape"&&S.stopPropagation()}),n.addEventListener("close",()=>{lr===n&&(lr=null),Y(),n.remove()});let V=()=>JSON.stringify([p.info,p.status,p.signedInWith]),I=V(),Y=p.subscribe(()=>{c||V()===I||(I=V(),k())});k(),(document.getElementById("gsn-app")??document.body).append(n),n.showModal(),n.querySelector(\'[aria-selected="true"], [type="submit"]\')?.focus()}var Ic=()=>[["profile","Profile"],["notifications","Notifications"],["appearance","Appearance"],["history","History"],...p.emojiExt&&p.commands&&p.me?[["emoji","Emoji"]]:[],...p.hasRole("admin")&&p.commands?[["server","Server"]]:[]],qc=/^:[A-Za-z0-9_+-]{1,62}:$/,vs=250,ug=65536,ji="gsn-comms-notify",it=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),pg=n=>n.replace(/\\[\\[([^\\]|#]+)(?:#[^\\]|]*)?(?:\\|([^\\]]+))?\\]\\]/g,(e,s,r)=>r??s),gg=n=>[...n].reduce((e,s)=>e*31+s.charCodeAt(0)>>>0,7),_c=[["online","Online"],["dnd","Do not disturb"],["invisible","Invisible"],["","No status"]];function Ii(){if(p.status==="connecting")return{label:"Connecting\\u2026",dot:"connecting"};if(p.status!=="connected"||!p.me)return{label:"Offline",dot:"offline"};let n=p.me.status;return{label:_c.find(([s])=>s===n)?.[1]??"Online",dot:n==="online"?"connected":n==="dnd"?"dnd":"away"}}function Jn(n,e=""){let s=`--cm-h:${gg(n.id||n.name)%360}`;return n.avatar?`<span class="gsn-cm-av ${e}" style="${s}" aria-hidden="true"><img src="${it(n.avatar)}" alt="" referrerpolicy="no-referrer" /></span>`:`<span class="gsn-cm-av ${e}" style="${s}" aria-hidden="true">${it((n.name[0]??"?").toUpperCase())}</span>`}var Oc={on:!1,mentions:!0,replies:!0,private:!0,joined:!1,pausedUntil:0};function ws(){try{return{...Oc,...JSON.parse(localStorage.getItem(ji)??"{}")}}catch{return{...Oc}}}function cr(n){try{localStorage.setItem(ji,JSON.stringify(n))}catch{}}var Nc=()=>typeof Notification<"u",fg=()=>`${(document.body.dataset.basepath??"").replace(/\\/$/,"")}/chat`;function Pc(n,e,s){let r=new Notification(n,{body:e,tag:s});r.onclick=()=>{if(window.focus(),document.body.dataset.slug!=="chat"){let t=new URL(fg(),window.location.origin);window.spaNavigate?window.spaNavigate(t,!1):window.location.assign(t)}r.close()}}function hg(n,e){let s=p.me;if(!s||n.from.id===s.id)return!1;let r=p.rooms.get(n.room),t=r?.parent?p.rooms.get(r.parent):r;if(e.joined&&(r?.joined||t?.joined)||e.private&&(r?.private||t?.private)||e.replies&&n.replyTo&&p.findMessage(n.replyTo)?.from.id===s.id)return!0;if(e.mentions){let a=s.name.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&");if(new RegExp(`(^|[^\\\\w])@?${a}(?![\\\\w])`,"i").test(n.text))return!0}return!1}p.onArrive(n=>{let e=ws();if(!e.on||!Nc()||Notification.permission!=="granted"||e.pausedUntil>Date.now()||to(n.room)||p.me?.status==="dnd"||!document.hidden&&document.body.dataset.slug==="chat"&&p.activeRoom===n.room||!hg(n,e))return;let s=p.rooms.get(n.room),r=p.users.get(n.from.id)?.name??n.from.name;Pc(`${r}${s?` in ${s.title}`:""}`,pg(n.text).slice(0,200),n.id)});function bg(){try{let n=localStorage.getItem("theme");if(n==="light"||n==="dark")return n}catch{}return"system"}function yg(n){let e=n==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":n;try{n==="system"?localStorage.removeItem("theme"):localStorage.setItem("theme",n)}catch{}document.documentElement.setAttribute("saved-theme",e),document.dispatchEvent(new CustomEvent("themechange",{detail:{theme:e}}))}async function vg(n){let e=URL.createObjectURL(n);try{let s=new Image;s.src=e,await s.decode();for(let[r,t]of[[160,.86],[128,.8],[96,.72],[64,.65]]){let a=document.createElement("canvas");a.width=a.height=r;let c=a.getContext("2d"),u=Math.min(s.naturalWidth,s.naturalHeight);c.drawImage(s,(s.naturalWidth-u)/2,(s.naturalHeight-u)/2,u,u,0,0,r,r);let h=a.toDataURL("image/webp",t);if(h.startsWith("data:image/webp")||(h=a.toDataURL("image/jpeg",t)),h.length<=ug)return h}throw new Error("That image is too large even when shrunk.")}finally{URL.revokeObjectURL(e)}}var $s=null;function Dc(){$s?.close()}function Xn(n="profile"){Ic().some(([U])=>U===n)||(n="profile"),$s&&$s.close();let e=document.getElementById("gsn-app")??document.body,s=document.createElement("dialog");s.className="gsn-cm-settings",s.setAttribute("aria-labelledby","gsn-cm-settings-title"),$s=s;let r=p.me,t={name:r?.name??"",bio:r?.bio??"",avatar:r?.avatar??""},a="",c=!1,u=!1,h=n,b={title:p.info?.title??"",description:p.info?.description??"",avatar:null,preview:""},E=U=>{b.preview&&URL.revokeObjectURL(b.preview),b.avatar=U,b.preview=U?URL.createObjectURL(U):""},$={name:"",file:null,filter:""},M=()=>{s.innerHTML=`\n      <header>\n        <h2 id="gsn-cm-settings-title">Preferences</h2>\n        <button type="button" class="gsn-cm-settings-x" data-set="close" aria-label="Close">\n          <svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\n        </button>\n      </header>\n      <div class="gsn-cm-settings-grid">\n        <nav aria-label="Preferences">${Ic().map(([U,L])=>`<button type="button" data-set-section="${U}" aria-current="${U===h?"page":"false"}">${L}</button>`).join("")}</nav>\n        <div class="gsn-cm-settings-body">${pe()}</div>\n      </div>`},x=()=>{let L=s.querySelector(".gsn-cm-settings-body")?.scrollTop??0,F=document.activeElement,A=F&&s.contains(F)?["setInput","set","setSection","setCheck"].filter(G=>F.dataset[G]).map(G=>`[data-${G.replace(/[A-Z]/g,he=>"-"+he.toLowerCase())}="${F.dataset[G]}"]`)[0]:void 0;M();let te=s.querySelector(".gsn-cm-settings-body");te&&(te.scrollTop=L),((A?s.querySelector(A):null)??s).focus()},k=(U,L,F,A="")=>`<section class="gsn-cm-set-row"><div><h3>${U}</h3><p>${L}</p>${A}</div><div class="gsn-cm-set-ctl">${F}</div></section>`,D=()=>{let U=p.status==="connected"&&p.me,L=p.me,F=(()=>{try{return new URL(p.server||kt().url).host}catch{return p.server}})(),A=!!L&&(t.name!==L.name||t.bio!==(L.bio??"")||t.avatar!==(L.avatar??"")),te=L?.status??"online",R=k("Status","Others see you online, idle or offline as you come and go. Do not disturb also silences notifications here.",`<span class="gsn-cm-dot ${te==="online"?"connected":te==="dnd"?"dnd":"away"}"></span>\n       <select data-set-input="status" aria-label="Status" ${U?"":"disabled"}>${_c.map(([Re,Ye])=>`<option value="${Re}" ${Re===te?"selected":""}>${Ye}</option>`).join("")}</select>`),G={id:L?.id??"",name:t.name||L?.name||"?",avatar:t.avatar||void 0},he=`\n      <section class="gsn-cm-set-profile">\n        <div class="gsn-cm-set-avatar">\n          <label class="gsn-cm-set-upload" title="Upload an image">\n            ${Jn(G,"huge")}\n            <span>Upload</span>\n            <input type="file" accept="image/*" data-set-input="avatar-file" ${U?"":"disabled"} />\n          </label>\n          ${t.avatar?\'<button type="button" class="gsn-cm-set-link" data-set="avatar-remove">Remove</button>\':""}\n        </div>\n        <div class="gsn-cm-set-fields">\n          <label><span>Display name</span>\n            <input type="text" maxlength="40" data-set-input="name" value="${it(t.name)}" ${U?"":"disabled"} /></label>\n          ${L?`<p class="gsn-cm-set-hint">User ID assigned by server: <code>@${it(L.id)}</code></p>`:""}\n          <label><span>Bio <em class="${t.bio.length>vs?"over":""}">${t.bio.length}/${vs}</em></span>\n            <textarea rows="4" data-set-input="bio" ${U?"":"disabled"}>${it(t.bio)}</textarea></label>\n          <div class="gsn-cm-set-actions">\n            <button type="button" class="gsn-cm-set-btn primary" data-set="save" ${!U||!A||u||t.bio.length>vs?"disabled":""}>${u?"Saving\\u2026":"Save profile"}</button>\n            ${A?\'<button type="button" class="gsn-cm-set-btn" data-set="revert">Revert</button>\':""}\n            ${a?`<p class="gsn-cm-set-note ${c?"error":""}" role="status">${it(a)}</p>`:""}\n          </div>\n        </div>\n      </section>`,fe=k("Sign-in",U?p.signedInWith==="guest"?`You\'re a guest on ${it(F)}. Guests get a new user ID each time they connect; your display name is kept on this device.`:`Signed in to ${it(F)} with a ${p.signedInWith==="webauthn"?"passkey":"token"}. This device keeps a token to sign you back in.`:"Not connected. Connect to an Apron server to sign in.",U?`<button type="button" class="gsn-cm-set-btn" data-set="signin">${p.signedInWith==="guest"?"Sign in\\u2026":"Switch\\u2026"}</button>${p.signedInWith!=="guest"?\'<button type="button" class="gsn-cm-set-btn" data-set="signout">Sign out</button>\':""}`:""),ve=`\n      <section class="gsn-cm-set-row stack">\n        <div><h3>Server</h3><p>The Apron server this workspace connects to.</p></div>\n        <form class="gsn-cm-set-server" data-set-form="server">\n          <input type="url" name="server" required placeholder="wss://chat.example.org/ws" value="${it(p.server||kt().url)}" aria-label="Server URL" />\n          <button type="submit" class="gsn-cm-set-btn">${p.status==="connected"?"Reconnect":"Connect"}</button>\n          ${p.status!=="offline"?\'<button type="button" class="gsn-cm-set-btn" data-set="disconnect">Disconnect</button>\':""}\n        </form>\n        ${p.error&&p.status!=="connected"?`<p class="gsn-cm-set-note error">${it(p.error)}</p>`:""}\n      </section>`;return R+he+fe+ve},V=()=>{let U=ws();if(!Nc())return k("Notifications","This browser does not support notifications.","");let L=Notification.permission,F=U.pausedUntil>Date.now(),A=L==="denied"?`<p class="gsn-cm-set-state error">Blocked in this browser\'s site settings.</p>`:U.on&&L==="granted"?\'<p class="gsn-cm-set-state ok">On while this site is open in a tab.</p>\':\'<p class="gsn-cm-set-state">Off.</p>\',te=`<button type="button" role="switch" class="gsn-cm-switch" data-set="notify-toggle" aria-checked="${U.on&&L==="granted"}" aria-label="Notifications" ${L==="denied"?"disabled":""}><span></span></button>`,R=(he,fe)=>`<label class="gsn-cm-set-check"><input type="checkbox" data-set-check="${he}" ${U[he]?"checked":""} /><span>${fe}</span></label>`,G=F?new Date(U.pausedUntil).toLocaleString([],{weekday:"short",hour:"numeric",minute:"2-digit"}):"";return k("Notifications","",te,`${A}${U.on&&L==="granted"?\'<button type="button" class="gsn-cm-set-link" data-set="notify-test">Send a test notification</button>\':""}`)+k("Pause notifications",F?`Paused until ${it(G)}.`:"Silence notifications on this device for a while.",F?\'<button type="button" class="gsn-cm-set-btn" data-set="notify-resume">Resume</button>\':`<select data-set-input="pause" aria-label="Pause notifications">\n              <option value="">Pause\\u2026</option>\n              <option value="60">For 1 hour</option>\n              <option value="480">For 8 hours</option>\n              <option value="tomorrow">Until tomorrow</option>\n            </select>`)+`<section class="gsn-cm-set-row stack">\n        <div><h3>Notify me about</h3></div>\n        <div class="gsn-cm-set-checks">\n          ${R("mentions","Mentions of my name")}\n          ${R("replies","Replies to my messages")}\n          ${R("private","All messages in private rooms")}\n          ${R("joined","All messages in joined rooms")}\n        </div>\n        <p class="gsn-cm-set-hint">Messages in the room you\'re looking at don\'t notify.</p>\n      </section>`},I=()=>{let U=bg();return k("Mode","System follows your operating system\'s light or dark preference.",`<select data-set-input="mode" aria-label="Mode">${[["system","System"],["light","Light"],["dark","Dark"]].map(([L,F])=>`<option value="${L}" ${L===U?"selected":""}>${F}</option>`).join("")}</select>`)},Y=()=>{let U=[...p.messages.values()].reduce((L,F)=>L+F.length,0);return k("Export chats",`Saves what this page has loaded (${U} message${U===1?"":"s"}) as a .jsonl file.`,`<button type="button" class="gsn-cm-set-btn" data-set="export" ${U?"":"disabled"}>Export</button>`,\'<label class="gsn-cm-set-check plain"><input type="checkbox" data-set-input="export-private" /><span>Include private rooms</span></label>\')+k("Forget this device","Clears the saved server and display name, and notification settings.",\'<button type="button" class="gsn-cm-set-btn" data-set="forget">Forget</button>\')},S=()=>{let U=p.status==="connected"&&p.hasRole("admin"),L=p.info,F=b.preview||L?.avatar||"",A=b.title.trim()!==(L?.title??""),te=b.description.trim()!==(L?.description??"").trim();return`\n      <p class="gsn-cm-set-hint">As an admin you set how this server presents itself to every client. Clearing a value falls back to the one aprond was started with.</p>\n      <section class="gsn-cm-set-profile">\n        <div class="gsn-cm-set-avatar">\n          <label class="gsn-cm-set-upload" title="Upload an image (at least 256 pixels square)">\n            <span class="gsn-cm-av huge" style="--cm-h:210" aria-hidden="true">${/^(https?:|data:image\\/|blob:)/.test(F)?`<img src="${it(F)}" alt="" referrerpolicy="no-referrer" />`:it(((L?.title||"?").trim()[0]??"?").toUpperCase())}</span>\n            <span>Upload</span>\n            <input type="file" accept="image/*" data-set-input="server-avatar" ${U?"":"disabled"} />\n          </label>\n          ${b.avatar?`<button type="button" class="gsn-cm-set-link" data-set="server-avatar-save" ${u?"disabled":""}>Use this image</button>\n                 <button type="button" class="gsn-cm-set-link" data-set="server-avatar-revert">Cancel</button>`:L?.avatar?`<button type="button" class="gsn-cm-set-link" data-set="server-avatar-clear" ${u||!U?"disabled":""}>Remove</button>`:""}\n        </div>\n        <div class="gsn-cm-set-fields">\n          <label><span>Title</span>\n            <input type="text" maxlength="64" data-set-input="server-title" value="${it(b.title)}" ${U?"":"disabled"} /></label>\n          <label><span>Description <em>Markdown</em></span>\n            <textarea rows="5" maxlength="500" data-set-input="server-description" ${U?"":"disabled"}>${it(b.description)}</textarea></label>\n          <div class="gsn-cm-set-actions">\n            <button type="button" class="gsn-cm-set-btn primary" data-set="server-save" ${!U||u||!A&&!te?"disabled":""}>${u?"Saving\\u2026":"Save server"}</button>\n            ${A||te?\'<button type="button" class="gsn-cm-set-btn" data-set="server-revert">Revert</button>\':""}\n            ${a?`<p class="gsn-cm-set-note ${c?"error":""}" role="status">${it(a)}</p>`:""}\n          </div>\n        </div>\n      </section>`},_=()=>{let U=p.status==="connected"&&!!p.me,L=p.hasRole("admin"),F=$.name?`:${$.name.replace(/^:|:$/g,"")}:`:"",A=!!F&&p.emoji.has(F),te=qc.test(F),R=$.filter.trim().toLowerCase(),G=[...p.emoji.entries()].sort(([Re],[Ye])=>Re.localeCompare(Ye)),he=R?G.filter(([Re])=>Re.includes(R)):G,fe=`\n      <section class="gsn-cm-set-row stack">\n        <div><h3>${A?"Replace an emoji":"Add an emoji"}</h3>\n          <p>${L?"As an admin you can replace or remove any custom emoji.":"You can replace emoji you added. Only admins remove them."}</p></div>\n        <form class="gsn-cm-set-emoji-add" data-set-form="emoji">\n          <label class="gsn-cm-set-btn gsn-cm-set-file">${$.file?it($.file.name):"Choose image\\u2026"}\n            <input type="file" accept="image/*" data-set-input="emoji-file" ${U?"":"disabled"} /></label>\n          <input type="text" name="emoji-name" data-set-input="emoji-name" placeholder=":name:" spellcheck="false" autocomplete="off" maxlength="64" value="${it($.name)}" aria-label="Emoji name" ${U?"":"disabled"} />\n          <button type="submit" class="gsn-cm-set-btn primary" ${!U||u||!$.file||!te?"disabled":""}>${u?"Uploading\\u2026":A?"Replace":"Add"}</button>\n        </form>\n        ${F&&!te?\'<p class="gsn-cm-set-hint">A name is letters, digits, _, + and -, at most 62 characters.</p>\':""}\n        ${a?`<p class="gsn-cm-set-note ${c?"error":""}" role="status">${it(a)}</p>`:""}\n      </section>`,ve=G.length?`<section class="gsn-cm-set-row stack">\n          <div><h3>On this server <span class="gsn-cm-sub">/ ${G.length}</span></h3></div>\n          ${G.length>12?`<input type="search" class="gsn-cm-set-emoji-filter" data-set-input="emoji-filter" placeholder="Filter\\u2026" value="${it($.filter)}" aria-label="Filter emoji" />`:""}\n          <ul class="gsn-cm-set-emoji">${he.map(([Re,Ye])=>`<li>\n                <img src="${it(Ye.url)}" alt="${it(Ye.alt??Re)}" loading="lazy" referrerpolicy="no-referrer" />\n                <code>${it(Re)}</code>\n                <button type="button" class="gsn-cm-set-link" data-set="emoji-replace" data-key="${it(Re)}" ${U?"":"disabled"}>Replace</button>\n                ${L?`<button type="button" class="gsn-cm-set-link danger" data-set="emoji-remove" data-key="${it(Re)}" ${U&&!u?"":"disabled"}>Remove</button>`:""}\n              </li>`).join("")}</ul>\n          ${R&&!he.length?\'<p class="gsn-cm-set-hint">No emoji match.</p>\':""}\n        </section>`:\'<p class="gsn-cm-set-hint">No custom emoji yet.</p>\';return fe+ve},pe=()=>h==="profile"?D():h==="notifications"?V():h==="appearance"?I():h==="emoji"?_():h==="server"?S():Y(),X=async(U,L)=>{u=!0,a="",x();try{await U(),u=!1,Te(L)}catch(F){u=!1,Te(F.message||"The server refused that.",!0)}},Te=(U,L=!1)=>{a=U,c=L,x()},Se=()=>{let U=s.querySelector(\'[data-set-input="export-private"]\')?.checked,L=[];for(let[te,R]of p.messages){let G=p.rooms.get(te),he=G?.parent?p.rooms.get(G.parent):G;if(!(!U&&(G?.private||he?.private)))for(let fe of R)L.push(JSON.stringify({room_id:te,room:G?.title??"",parent_room_id:G?.parent??null,message_id:fe.id,at:new Date(fe.at).toISOString(),from:{user_id:fe.from.id,name:p.users.get(fe.from.id)?.name??fe.from.name},text:fe.text,reply_to:fe.replyTo??null,reactions:Object.fromEntries(fe.reactions)}))}let F=new Blob([L.join(`\n`)+`\n`],{type:"application/jsonl"}),A=document.createElement("a");A.href=URL.createObjectURL(F),A.download=`graphsociety-comms-${new Date().toISOString().slice(0,10)}.jsonl`,A.click(),setTimeout(()=>URL.revokeObjectURL(A.href),1e3)};s.tabIndex=-1,s.addEventListener("click",async U=>{if(U.target===s)return s.close();let L=U.target.closest("[data-set], [data-set-section]");if(!L||L.disabled)return;if(L.dataset.setSection){h=L.dataset.setSection,a="",M();return}let F=p.me;switch(L.dataset.set){case"close":return s.close();case"avatar-remove":return t.avatar="",x();case"revert":return t.name=F?.name??"",t.bio=F?.bio??"",t.avatar=F?.avatar??"",a="",x();case"save":{if(!F)return;let A={};t.name.trim()!==F.name&&(A.name=t.name.trim()),t.bio!==(F.bio??"")&&(A.bio=t.bio),t.avatar!==(F.avatar??"")&&(A.avatar=t.avatar),u=!0,x();try{await p.updateProfile(A),u=!1;let te=p.me;t.name=te?.name??t.name,t.bio=te?.bio??"",t.avatar=te?.avatar??"",Te("Saved.")}catch(te){u=!1,Te(te.message||"The server refused that.",!0)}return}case"disconnect":return p.disconnect(!1),x();case"signin":s.close(),ys();return;case"signout":return p.signInGuest(p.me?.name??kt().name),x();case"notify-toggle":{let A=ws();if(A.on&&Notification.permission==="granted")A.on=!1;else{let te=Notification.permission==="default"?await Notification.requestPermission():Notification.permission;A.on=te==="granted"}return cr(A),x()}case"notify-test":Pc("Graph Society","Notifications are on.");return;case"notify-resume":{let A=ws();return A.pausedUntil=0,cr(A),x()}case"server-save":{let A=p.info,te=b.title.trim(),R=b.description.trim();return X(async()=>{te!==(A?.title??"")&&await p.setServerText("title",te),R!==(A?.description??"").trim()&&await p.setServerText("description",R),b.title=p.info?.title??te,b.description=p.info?.description??R},"Saved. Every client now shows the change.")}case"server-revert":return b.title=p.info?.title??"",b.description=p.info?.description??"",a="",x();case"server-avatar-save":{let A=b.avatar;return A?X(async()=>{await p.setServerAvatar(A),E(null)},"Avatar uploaded."):void 0}case"server-avatar-revert":return E(null),x();case"server-avatar-clear":return X(()=>p.setServerAvatar(),"Avatar removed.");case"emoji-replace":$.name=L.dataset.key??"",a="",x(),s.querySelector(\'[data-set-input="emoji-file"]\')?.click();return;case"emoji-remove":{let A=L.dataset.key??"";return!A||!window.confirm(`Remove ${A} from this server? Messages that use it will show the text instead.`)?void 0:X(()=>p.removeEmoji(A),`Removed ${A}.`)}case"export":return Se();case"forget":try{localStorage.removeItem("gsn-apron"),localStorage.removeItem(ar),localStorage.removeItem(ji)}catch{}return Te("Forgotten on this device.")}}),s.addEventListener("input",U=>{let L=U.target,F=L.dataset.setInput;if(F==="name")t.name=L.value;else if(F==="bio"){t.bio=L.value;let A=s.querySelector(".gsn-cm-set-fields em");A&&(A.textContent=`${t.bio.length}/${vs}`,A.classList.toggle("over",t.bio.length>vs))}if(F==="server-title"||F==="server-description"){F==="server-title"?b.title=L.value:b.description=L.value;let A=p.info,te=b.title.trim()!==(A?.title??"")||b.description.trim()!==(A?.description??"").trim(),R=s.querySelector(\'[data-set="server-save"]\');R&&(R.disabled=!te||u);return}if(F==="emoji-name"||F==="emoji-filter"){F==="emoji-name"?$.name=L.value.trim():$.filter=L.value;let A=L.selectionStart??L.value.length;x(),s.querySelector(`[data-set-input="${F}"]`)?.setSelectionRange(A,A);return}if(F==="name"||F==="bio"){let A=p.me,te=s.querySelector(\'[data-set="save"]\'),R=!!A&&(t.name!==A.name||t.bio!==(A.bio??"")||t.avatar!==(A.avatar??""));te&&(te.disabled=!R||u||t.bio.length>vs)}}),s.addEventListener("change",async U=>{let L=U.target,F=L.dataset.setInput,A=L.dataset.setCheck;if(A){let te=ws();te[A]=L.checked,cr(te)}else if(F==="status")try{await p.updateProfile({status:L.value}),x()}catch(te){Te(te.message,!0)}else if(F==="avatar-file"){let te=L.files?.[0];if(!te)return;try{t.avatar=await vg(te),a="",x()}catch(R){Te(R.message||"Could not read that image.",!0)}}else if(F==="server-avatar")E(L.files?.[0]??null),a="",x();else if(F==="emoji-file"){let te=L.files?.[0]??null;$.file=te,te&&!$.name&&($.name=`:${te.name.replace(/\\.[^.]+$/,"").toLowerCase().replace(/[^a-z0-9_+-]+/g,"_").slice(0,62)}:`),a="",x()}else if(F==="mode")yg(L.value);else if(F==="pause"){let te=ws();if(L.value==="tomorrow"){let R=new Date;R.setDate(R.getDate()+1),R.setHours(8,0,0,0),te.pausedUntil=R.getTime()}else L.value&&(te.pausedUntil=Date.now()+Number(L.value)*6e4);cr(te),x()}}),s.addEventListener("submit",U=>{if(U.target.closest(\'[data-set-form="emoji"]\')){U.preventDefault();let te=`:${$.name.replace(/^:|:$/g,"")}:`,R=$.file;if(!R||!qc.test(te))return;let G=p.emoji.has(te);X(async()=>{await p.addEmoji(te,R),$.name="",$.file=null},`${G?"Replaced":"Added"} ${te}. It shows once the server publishes its catalog.`);return}let L=U.target.closest(\'[data-set-form="server"]\');if(!L)return;U.preventDefault();let F=L.elements.namedItem("server").value.trim();if(!F)return;let A=kt();p.connect({url:F,name:p.me?.name??A.name,...A.url===F&&A.token?{token:A.token}:{}}),x()}),s.addEventListener("keydown",U=>{U.key==="Escape"&&U.stopPropagation()});let ce=p.subscribe(()=>{if(!s.open)return;!(s.contains(document.activeElement)&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))&&!u&&x()});s.addEventListener("close",()=>{E(null),ce(),s.remove(),$s===s&&($s=null)}),M(),e.append(s),s.showModal(),s.querySelector(`[data-set-section="${h}"]`)?.focus()}var pt=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),no=n=>`<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true">${n}</svg>`,Es={chevron:no(\'<path d="M6 9l6 6 6-6"/>\'),copy:no(\'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>\'),check:no(\'<path d="M5 12.5l4.5 4.5L19 7.5"/>\'),star:no(\'<path d="M12 3.8l2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z"/>\'),close:no(\'<path d="M6 6l12 12M18 6L6 18"/>\')},mr=n=>{try{return new URL(n).host}catch{return n}},Fc=(n,e,s="")=>`<span class="gsn-cm-srv-av ${s}" aria-hidden="true">${/^(https?:|data:image\\/)/.test(e)?`<img src="${pt(e)}" alt="" referrerpolicy="no-referrer" />`:pt((n.trim()[0]??"?").toUpperCase())}</span>`,wg=({url:n,wiki:e,alias:s})=>n?`<a href="${pt(n)}" target="_blank" rel="noopener noreferrer">${pt(s??n)}</a>`:pt(s??e??""),Zn=()=>p.server||kt().url,Uc=()=>p.info?.title||mr(Zn()),Bc=()=>p.status==="connected"?{label:"Connected",dot:"connected"}:p.status==="connecting"?{label:"Connecting\\u2026",dot:"connecting"}:{label:"Offline",dot:"offline"};function zc(n){let e=document.createElement("button");e.type="button",e.className="gsn-cm-srv",e.setAttribute("aria-haspopup","dialog"),e.setAttribute("aria-expanded","false"),n.replaceChildren(e);let s=null,r=null,t=0,a="",c="",u=()=>{let S=mr(Zn()),{label:_,dot:pe}=Bc(),X=`\n      <span class="gsn-cm-srv-text">\n        <span class="gsn-cm-srv-name">Graph Society</span>\n        <span class="gsn-cm-srv-host">\n          <span class="gsn-cm-dot ${pe}" aria-hidden="true"></span>\n          <span class="gsn-cm-srv-host-name">${pt(S)}</span>\n        </span>\n      </span>\n      ${Es.chevron}`;e.setAttribute("aria-label",`Graph Society server menu, ${S}, ${_}`),X!==a&&(a=X,e.innerHTML=X)},h=()=>{let S=p.info,{label:_,dot:pe}=Bc(),X=p.me,Te=p.status==="connected"&&X;return`\n      <div class="gsn-cm-srv-head">\n        ${Fc(Uc(),S?.avatar??"","big")}\n        <div>\n          <h3 id="gsn-cm-srv-title">${pt(Uc())}</h3>\n          <p class="gsn-cm-srv-status"><span class="gsn-cm-dot ${pe}"></span>${_}<span aria-hidden="true">\\xB7</span>${pt(mr(Zn()))}</p>\n        </div>\n      </div>\n      ${S?.description&&p.status!=="offline"?`<div class="gsn-cm-srv-desc">${Js(S.description,wg)}</div>`:""}\n      ${Te?`<p class="gsn-cm-srv-who">${p.signedInWith==="guest"?"A guest as":"Signed in as"} <b>${pt(X.name)}</b><span aria-hidden="true">\\xB7</span><button type="button" data-srv="profile">Edit profile</button>${p.signedInWith==="guest"?\'<span aria-hidden="true">\\xB7</span><button type="button" data-srv="signin">Sign in</button>\':""}${p.hasRole("admin")&&p.commands?\'<span aria-hidden="true">\\xB7</span><button type="button" data-srv="server-settings">Server settings</button>\':""}</p>`:""}\n      ${p.error&&p.status!=="connected"?`<p class="gsn-cm-set-note error">${pt(p.error)}</p>`:""}\n      <div class="gsn-cm-srv-addr">\n        <span>Address</span>\n        <code>${pt(Zn())}</code>\n        <button type="button" data-srv="copy" aria-label="${t?"Copied":"Copy address"}" title="${t?"Copied":"Copy address"}">${t?Es.check:Es.copy}</button>\n      </div>\n      ${S?.apron&&p.status!=="offline"?`<p class="gsn-cm-srv-ver">Apron ${S.apron}</p>`:""}\n      <div class="gsn-cm-srv-foot">\n        <button type="button" class="gsn-cm-set-btn" data-srv="connect">Connect to another server\\u2026</button>\n        ${p.status==="offline"?\'<button type="button" class="gsn-cm-srv-act" data-srv="reconnect">Reconnect</button>\':\'<button type="button" class="gsn-cm-srv-act danger" data-srv="disconnect">Disconnect</button>\'}\n      </div>`},b=()=>{if(!s)return;let S=h();S!==c&&(c=S,s.innerHTML=S),E()},E=()=>{if(!s)return;let S=e.getBoundingClientRect(),_=Math.min(340,window.innerWidth-16);s.style.width=`${_}px`,s.style.left=`${Math.max(8,Math.min(S.left,window.innerWidth-_-8))}px`,s.style.top=`${S.bottom+6}px`},$=()=>{if(s)return;r?.remove();let S=s=document.createElement("div");s.className="gsn-cm-srv-pop opening",s.addEventListener("animationend",_=>{_.target===S.lastElementChild&&S.classList.remove("opening")}),s.setAttribute("role","dialog"),s.setAttribute("aria-labelledby","gsn-cm-srv-title"),s.tabIndex=-1,s.addEventListener("click",x),(document.getElementById("gsn-app")??document.body).append(s),c="",b(),e.setAttribute("aria-expanded","true"),s.focus({preventScroll:!0})},M=(S=!1)=>{if(!s)return;let _=s;s=null,_.classList.remove("opening"),_.classList.add("closing"),_.inert=!0,_.querySelector("#gsn-cm-srv-title")?.removeAttribute("id"),r=_;let pe=()=>{_.remove(),r===_&&(r=null)};matchMedia("(prefers-reduced-motion: reduce)").matches?pe():(_.addEventListener("animationend",pe,{once:!0}),window.setTimeout(pe,400)),clearTimeout(t),t=0,e.setAttribute("aria-expanded","false"),S&&e.focus()},x=S=>{switch(S.target.closest("[data-srv]")?.dataset.srv){case"copy":navigator.clipboard?.writeText(Zn()).then(()=>{clearTimeout(t),t=window.setTimeout(()=>{t=0,b()},1500),b()});return;case"profile":return M(),Xn("profile");case"signin":return M(),ys();case"server-settings":return M(),Xn("server");case"connect":return M(),Eg();case"disconnect":p.disconnect(!1);return;case"reconnect":p.switchServer(Zn());return}},k=()=>s?M():$();e.addEventListener("click",k);let D=S=>{let _=S.target;s&&!s.contains(_)&&!e.contains(_)&&M()},V=S=>{S.key!=="Escape"||!s||(S.stopPropagation(),M(!0))},I=()=>E();document.addEventListener("pointerdown",D,!0),document.addEventListener("keydown",V,!0),window.addEventListener("resize",I);let Y=p.subscribe(()=>{u(),b()});return u(),()=>{M(),r?.remove(),Y(),e.removeEventListener("click",k),document.removeEventListener("pointerdown",D,!0),document.removeEventListener("keydown",V,!0),window.removeEventListener("resize",I),n.replaceChildren()}}function $g(n){let e=n.trim();if(!e)throw new Error("Enter a server address.");/^[a-z][a-z0-9+.-]*:\\/\\//i.test(e)||(e=`wss://${e}`);let s=new URL(e);if(s.protocol==="https:"?s.protocol="wss:":s.protocol==="http:"&&(s.protocol="ws:"),s.protocol!=="wss:"&&s.protocol!=="ws:")throw new Error("Use a wss:// (or ws://) address.");return s.href}var dr=null;function Eg(){dr?.close();let n=document.createElement("dialog");n.className="gsn-cm-settings gsn-cm-modal gsn-cm-connect",n.setAttribute("aria-labelledby","gsn-cm-connect-title"),dr=n;let e=Zn(),s="",r=u=>{let h=u.url===p.server&&p.status==="connected",b=u.title||mr(u.url);return`<li>\n      <button type="button" class="gsn-cm-cn-pick" data-cn-pick="${pt(u.url)}" title="Connect to ${pt(b)}">\n        ${Fc(b,u.avatar)}\n        <span><b>${pt(b)}${h?"<em>Connected</em>":""}</b><code>${pt(u.url)}</code></span>\n      </button>\n      <button type="button" class="gsn-cm-cn-star" data-cn-star="${pt(u.url)}" aria-pressed="${u.starred}" aria-label="${u.starred?"Unstar":"Star"} ${pt(b)}" title="${u.starred?"Starred":"Star to keep at the top"}">${Es.star}</button>\n      <button type="button" class="gsn-cm-cn-x" data-cn-forget="${pt(u.url)}" aria-label="Forget ${pt(b)}" title="Forget">${Es.close}</button>\n    </li>`},t=()=>{let u=eo();n.innerHTML=`\n      <header>\n        <h2 id="gsn-cm-connect-title">Connect to a server</h2>\n        <button type="button" class="gsn-cm-settings-x" data-cn="close" aria-label="Close">${Es.close}</button>\n      </header>\n      <form class="gsn-cm-settings-body" data-cn-form>\n        <label class="gsn-cm-si-field"><span>Server</span>\n          <input type="text" name="server" inputmode="url" autocomplete="url" spellcheck="false" required placeholder="wss://chat.example.org/" value="${pt(e)}" /></label>\n        ${s?`<p class="gsn-cm-set-note error" role="alert">${pt(s)}</p>`:""}\n        <div class="gsn-cm-si-foot">\n          <button type="button" class="gsn-cm-set-btn" data-cn="close">Cancel</button>\n          <button type="submit" class="gsn-cm-set-btn primary">Continue</button>\n        </div>\n        ${u.length?`<h3 class="gsn-cm-cn-h">Recent</h3><ul class="gsn-cm-cn-recent">${u.map(r).join("")}</ul>`:""}\n      </form>`},a=u=>{n.close(),!(u===p.server&&p.status!=="offline")&&p.switchServer(u)};n.addEventListener("click",u=>{if(u.target===n)return n.close();let h=u.target.closest("[data-cn], [data-cn-pick], [data-cn-star], [data-cn-forget]");if(h){if(h.dataset.cn==="close")return n.close();if(h.dataset.cnPick)return a(h.dataset.cnPick);if(h.dataset.cnStar){or(h.dataset.cnStar,{starred:h.getAttribute("aria-pressed")!=="true"}),t(),n.querySelector(`[data-cn-star="${CSS.escape(h.dataset.cnStar)}"]`)?.focus();return}h.dataset.cnForget&&(Hc(h.dataset.cnForget),t(),n.querySelector(\'input[name="server"]\')?.focus())}}),n.addEventListener("input",u=>{let h=u.target;h.name==="server"&&(e=h.value)}),n.addEventListener("submit",u=>{u.preventDefault();try{a($g(e))}catch(h){s=h.message||"That is not a server address.",t(),n.querySelector(\'input[name="server"]\')?.focus()}}),n.addEventListener("keydown",u=>{u.key==="Escape"&&u.stopPropagation()}),n.addEventListener("close",()=>{dr===n&&(dr=null),n.remove()}),t(),(document.getElementById("gsn-app")??document.body).append(n),n.showModal();let c=n.querySelector(\'input[name="server"]\');c?.focus(),c?.select()}var tn=n=>n&&typeof n=="object"?n:{},At=n=>typeof n=="string"&&n?n:void 0;function Cn(n){if(typeof n!="string")return;let e=n.replace(/\\s+/g," ").trim();if(!e)return;let s=[...e];return s.length>200?`${s.slice(0,199).join("").trimEnd()}\\u2026`:e}function qi(n){if(typeof n=="string")return Cn(n.replace(/<!--[\\s\\S]*?(-->|$)/g," ").replace(/```[\\s\\S]*?(```|$)/g," ").replace(/!\\[[^\\]]*\\]\\([^)]*\\)/g," ").replace(/\\[([^\\]]*)\\]\\([^)]*\\)/g,"$1").replace(/<[^>]+>/g," ").replace(/^\\s{0,3}#{1,6}\\s.*$/gm," ").replace(/^\\s{0,3}(>|[-*+]|\\d+\\.)\\s+/gm,"").replace(/[`*_~]+/g,""))}var Mg={amp:"&",lt:"<",gt:">",quot:\'"\',apos:"\'",nbsp:" ",mdash:"\\u2014",ndash:"\\u2013",hellip:"\\u2026"};function Wc(n){return n.replace(/<br\\s*\\/?>/gi," ").replace(/<[^>]*>/g,"").replace(/&(#x[0-9a-f]+|#\\d+|[a-z]+);/gi,(e,s)=>{if(s[0]!=="#")return Mg[s.toLowerCase()]??e;let r=s[1]==="x"||s[1]==="X"?parseInt(s.slice(2),16):Number(s.slice(1));return r>0&&r<=1114111?String.fromCodePoint(r):e})}function xg(n){try{return n.pathname.split("/").filter(Boolean).map(decodeURIComponent)}catch{return}}var Gc=/^[A-Za-z0-9_.-]+$/,Sg=new Set(["about","apps","blog","collections","contact","customer-stories","enterprise","events","explore","features","login","marketplace","new","notifications","orgs","organizations","pricing","pulls","issues","search","security","settings","site","sponsors","topics","trending"]),kg={name:"GitHub",limited:[403,429],match(n){let[e,s,r,t]=n.pathname.split("/").filter(Boolean);if(!e||!s||!Gc.test(e)||!Gc.test(s)||Sg.has(e.toLowerCase()))return;let a=s.replace(/\\.git$/,""),c=`https://github.com/${e}/${a}`,u=`https://api.github.com/repos/${e}/${a}`,h={Accept:"application/vnd.github+json"},b=`GitHub \\xB7 ${e}/${a}`;if(r===void 0)return{url:c,api:u,headers:h,preview:Cg,fallback:{site_name:"GitHub",title:`${e}/${a}`}};if((r==="pull"||r==="issues")&&t&&/^\\d+$/.test(t)){let E=`${r==="pull"?"Pull request":"Issue"} #${t}`;return{url:`${c}/${r}/${t}`,api:`${u}/issues/${t}`,headers:h,preview:$=>Lg(b,t,$),fallback:{site_name:b,title:E}}}if(r==="commit"&&t&&/^[0-9a-f]{7,40}$/i.test(t)){let E=t.toLowerCase();return{url:`${c}/commit/${E}`,api:`${u}/commits/${E}`,headers:h,preview:$=>Tg(b,E,$),fallback:{site_name:b,title:`Commit ${E.slice(0,7)}`}}}}};function Lg(n,e,s){let r=At(s.title);if(!r)return;let t=tn(s.pull_request),a=Object.keys(t).length>0,c=a?At(t.merged_at)?"Merged":s.state==="closed"?"Closed":s.draft?"Draft":"Open":s.state==="closed"?s.state_reason==="not_planned"?"Closed as not planned":"Closed":"Open",u=At(tn(s.user).login),h=[`${a?"Pull request":"Issue"} #${e}`,c,u&&`by ${u}`].filter(Boolean).join(" \\xB7 "),b=qi(s.body);return{site_name:n,title:r,description:b?`${h} \\u2014 ${b}`:h}}function Tg(n,e,s){let r=tn(s.commit),t=At(r.message);if(!t)return;let[a,...c]=t.split(`\n`),u=At(tn(s.author).login)??At(tn(r.author).name),h=[`Commit ${e.slice(0,7)}`,u&&`by ${u}`].filter(Boolean).join(" \\xB7 "),b=qi(c.join(`\n`));return{site_name:n,title:a.trim(),description:b?`${h} \\u2014 ${b}`:h}}function Cg(n){let e=At(n.full_name);if(!e)return;let s=typeof n.stargazers_count=="number"&&n.stargazers_count>0?`\\u2605 ${n.stargazers_count.toLocaleString("en-US")}`:void 0,r=[At(n.language),s].filter(Boolean).join(" \\xB7 "),t=[qi(n.description),r].filter(Boolean).join(" \\u2014 ");return{site_name:"GitHub",title:e,...t?{description:t}:{}}}var Rg=/^[A-Za-z0-9_-]{11}$/,Kc={name:"YouTube",missing:[400,401,403,404],match(n){let[e,s]=n.pathname.split("/").filter(Boolean),r=n.hostname==="youtu.be"?e:e==="watch"?n.searchParams.get("v"):e==="shorts"||e==="live"||e==="embed"?s:void 0;if(!r||!Rg.test(r))return;let t=`https://www.youtube.com/watch?v=${r}`;return{url:t,api:`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(t)}`,preview(a){let c=At(a.title),u=At(a.author_name);return c?{site_name:u?`YouTube \\xB7 ${u}`:"YouTube",title:c}:void 0}}}},Hg=/^[A-Za-z0-9_]{1,15}$/,Vc={name:"X",missing:[400,403,404],match(n){let[e,s,r]=n.pathname.split("/").filter(Boolean);if(!e||!Hg.test(e)||s!=="status"||!r||!/^\\d{1,20}$/.test(r))return;let t=`https://x.com/${e.toLowerCase()}/status/${r}`,a=e.toLowerCase()!=="i";return{url:t,api:`https://publish.x.com/oembed?omit_script=1&dnt=true&url=${encodeURIComponent(t)}`,preview(c){let u=At(c.author_name),h=At(c.author_url)?.match(/\\/([A-Za-z0-9_]{1,15})$/)?.[1]??(a?e:void 0);if(!u&&!h)return;let b=At(c.html)??"",E=Cn(Wc(b.match(/<p\\b[^>]*>([\\s\\S]*?)<\\/p>/i)?.[1]??"")),$=Cn(Wc([...b.matchAll(/<a\\b[^>]*>([^<]*)<\\/a>/gi)].at(-1)?.[1]??""));return{site_name:$?`X \\xB7 ${$}`:"X",title:u&&h?`${u} (@${h})`:u??`@${h}`,...E?{description:E}:{}}},fallback:a?{site_name:"X",title:`Post by @${e}`}:void 0}}},Yc="https://public.api.bsky.app/xrpc",Ag=/^(did:[a-z]+:[A-Za-z0-9._:%-]+|[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+)$/,jg={name:"Bluesky",missing:[400,404],match(n){let[e,s,r,t]=n.pathname.split("/").filter(Boolean);if(e!=="profile"||!s||!Ag.test(s))return;let a=s.startsWith("did:")?s:s.toLowerCase(),c=`https://bsky.app/profile/${a}`;if(r===void 0)return{url:c,api:`${Yc}/app.bsky.actor.getProfile?actor=${encodeURIComponent(a)}`,preview:qg};if(r!=="post"||!t||!/^[A-Za-z0-9._:~-]{1,512}$/.test(t))return;let u=`at://${a}/app.bsky.feed.post/${t}`;return{url:`${c}/post/${t}`,api:`${Yc}/app.bsky.feed.getPostThread?depth=0&parentHeight=0&uri=${encodeURIComponent(u)}`,preview:Ig,fallback:a.startsWith("did:")?void 0:{site_name:"Bluesky",title:`Post by @${a}`}}}};function Xc(n){let e=Cn(n.displayName),s=At(n.handle);return e&&s?`${e} (@${s})`:e??(s&&`@${s}`)}function Ig(n){let e=tn(tn(n.thread).post),s=Xc(tn(e.author));if(!s||!Object.keys(tn(e.record)).length)return;let r=Cn(tn(e.record).text);return{site_name:"Bluesky",title:s,...r?{description:r}:{}}}function qg(n){let e=Xc(n);if(!e)return;let s=Cn(n.description);return{site_name:"Bluesky",title:e,...s?{description:s}:{}}}var Og={name:"Wikipedia",subdomains:!0,match(n){let e=n.hostname.match(/^([a-z][a-z0-9-]{1,20})\\.(?:m\\.)?wikipedia\\.org$/)?.[1],[s,...r]=xg(n)??[],t=r.join("/");if(!e||e==="www"||s!=="wiki"||!t||/^special:/i.test(t))return;let a=encodeURIComponent(t.replace(/ /g,"_"));return{url:`https://${e}.wikipedia.org/wiki/${a}`,api:`https://${e}.wikipedia.org/api/rest_v1/page/summary/${a}`,preview(c){let u=At(c.title);if(!u)return;let h=Cn(c.extract)??Cn(c.description);return{site_name:"Wikipedia",title:u,...h?{description:h}:{}}},fallback:{site_name:"Wikipedia",title:t.replace(/_/g," ")}}}},_g={"github.com":kg,"youtube.com":Kc,"youtu.be":Kc,"x.com":Vc,"twitter.com":Vc,"bsky.app":jg,"wikipedia.org":Og},Ng=new Set(["www","m","mobile","music"]);function ur(n,e=_g){let s=n.hostname.toLowerCase().split(".");for(let r=0;r<s.length-1;r++){let t=e[s.slice(r).join(".")];if(t)return t.subdomains||s.slice(0,r).every(a=>Ng.has(a))?t:void 0}}var Rn=n=>typeof n=="string"?n.replace(/[\\u0000-\\u001f\\u007f]/g," ").replace(/\\s+/g," ").trim().slice(0,4096):"",Jc=(n,e)=>{if(!(typeof n!="string"||!n.trim()))try{let s=new URL(n,e);return/^https?:$/.test(s.protocol)&&!s.username&&!s.password?s.href:void 0}catch{return}},pr=n=>typeof n=="string"&&/^#[\\da-f]{6}$/i.test(n)?n.toLowerCase():void 0;async function Pg(n){let e=n.headers.get("content-type")?.split(";")[0].trim().toLowerCase()??"";if(!n.ok||!/^image\\/(png|jpeg|gif|webp)$/.test(e)||!n.body)return;let s=2<<20;if(Number(n.headers.get("content-length"))>s){await n.body.cancel();return}let r=n.body.getReader(),t=[],a=0;try{for(;;){let{value:c,done:u}=await r.read();if(u)break;if(a+=c.length,a>s){await r.cancel();return}t.push(new Uint8Array(c))}return a?new Blob(t,{type:e}):void 0}finally{r.releaseLock()}}function Zc(n,e){if(!e||typeof e!="object")return;let s=Jc(e.url,n)??n,r=Rn(e.title),t=Rn(e.description);if(!r&&!t)return;let a=Jc(e.image?.url,s),c=u=>typeof u=="number"&&Number.isFinite(u)&&u>0&&u<=16384?u:void 0;return{id:`preview:${n}`,kind:"link",url:s,title:r||new URL(s).hostname,color:pr(e.theme_color)??pr(e.color)??pr(e.logo?.palette?.[0])??pr(e.image?.palette?.[0]),og:{title:r,description:t,site:Rn(e.publisher)||new URL(s).hostname},image:a?{url:a,width:c(e.image.width),height:c(e.image.height),alt:Rn(e.image.alt)}:void 0}}function fr(n){let e=new Set;for(let s of Li(n))if(s&&e.size<4)try{let r=new URL(s);(r.protocol==="https:"||r.protocol==="http:")&&!r.username&&!r.password&&(r.hash="",e.add(r.href))}catch{}return[...e]}var gr=class{constructor(e,s=(...r)=>globalThis.fetch(...r)){me(this,"changed",e);me(this,"request",s);me(this,"cache",new Map);me(this,"queue",[]);me(this,"active",0);me(this,"controller",new AbortController);me(this,"blockedUntil",new Map);me(this,"retryAfter",new Map);me(this,"pending",new Map);me(this,"imageBytes",0)}get(e,s){let r;try{r=new URL(s)}catch{return}let t=r.hostname.replace(/^\\[|\\]$/g,"").toLowerCase();if(!/^https?:$/.test(r.protocol)||r.username||r.password||t==="localhost"||t.endsWith(".localhost")||t.endsWith(".local")||!t.includes(".")&&!t.includes(":")||/^(?:0\\.|10\\.|127\\.|169\\.254\\.|192\\.168\\.|172\\.(?:1[6-9]|2\\d|3[01])\\.)/.test(t)||t==="::1"||t==="::"||t.includes(":")&&/^(?:fc|fd|fe[89ab]|::ffff:)/.test(t))return;let a=`${e}\n${s}`;this.retryAfter.has(a)&&Date.now()>=this.retryAfter.get(a)&&(this.cache.delete(a),this.retryAfter.delete(a));let c=this.cache.get(a);if(this.cache.has(a))return c??void 0;if(this.cache.size>=200||this.controller.signal.aborted)return;this.cache.set(a,null);let u,h=new Promise(x=>{u=x}),b,E=new Promise(x=>{b=x});this.pending.set(a,{promise:h,resolve:u,named:E,name:b});let $=ur(r),M=$?.match(r);this.queue.push(async()=>{try{let x=AbortSignal.any([this.controller.signal,AbortSignal.timeout(2e4)]),k;if(Date.now()>=(this.blockedUntil.get("Microlink")??0))try{let D=new URL("https://api.microlink.io");D.searchParams.set("url",s),D.searchParams.set("prerender","false"),D.searchParams.set("palette","true");let V=await this.request(D.href,{credentials:"omit",signal:x});if(V.status===429)this.blockedUntil.set("Microlink",Date.now()+10*6e4);else if(V.ok){let I=await V.json();I?.status==="success"?k=Zc(s,I.data):I?.code==="ERATE"&&this.blockedUntil.set("Microlink",Date.now()+10*6e4)}}catch{}if(!k&&Date.now()>=(this.blockedUntil.get("Jina")??0))try{let D=await this.request(`https://r.jina.ai/${s}`,{credentials:"omit",signal:x,headers:{accept:"application/json"}});if(D.status===429)this.blockedUntil.set("Jina",Date.now()+6e4);else if(D.ok){let I=(await D.json())?.data;I&&typeof I=="object"&&(k=Zc(s,{url:I.url,title:I.title,description:I.description}))}}catch{}if(!k?.og?.description&&M&&$&&Date.now()>=(this.blockedUntil.get($.name)??0))try{let D=await this.request(M.api,{credentials:"omit",signal:x,headers:M.headers});if(($.limited??[429]).includes(D.status))this.blockedUntil.set($.name,Date.now()+6e4);else if(D.ok){let V=M.preview(await D.json());V&&(k={...k,id:`preview:${s}`,kind:"link",url:k?.url??s,title:Rn(V.title)||k?.title||r.hostname,og:{...k?.og,title:Rn(V.title)||k?.og?.title,description:Rn(V.description)||k?.og?.description,site:Rn(V.site_name)||k?.og?.site}})}}catch{}if(k&&!this.controller.signal.aborted&&(this.cache.set(a,k),b(),this.changed(),k.image&&this.imageBytes<16<<20&&Date.now()>=(this.blockedUntil.get("Microlink")??0)))try{let D=new URL("https://api.microlink.io");D.searchParams.set("url",s),D.searchParams.set("prerender","false"),D.searchParams.set("palette","true"),D.searchParams.set("embed","image.url");let V=await Pg(await this.request(D.href,{credentials:"omit",signal:x}));V&&!this.controller.signal.aborted&&this.imageBytes+V.size<=16<<20&&(this.imageBytes+=V.size,k.imageFile=V,k.imagePreview=URL.createObjectURL(V))}catch{}}catch{}finally{this.cache.get(a)||this.retryAfter.set(a,Date.now()+6e4),this.pending.delete(a),b(),u(),this.controller.signal.aborted||this.changed()}}),this.pump()}async ready(e,s){let r=this.get(e,s);if(await this.pending.get(`${e}\n${s}`)?.promise,r)return this.get(e,s)??r;let t=new URL(s).hostname,c=ur(new URL(s))?.match(new URL(s))?.fallback??{title:t,site_name:t,description:s};return this.get(e,s)??{id:`preview:${s}`,kind:"link",url:s,title:t,og:{title:c.title,site:c.site_name,description:c.description}}}async title(e,s){this.get(e,s)||await this.pending.get(`${e}\n${s}`)?.named;let r=this.get(e,s);if(r)return r.og?.title??"";try{let t=new URL(s);return ur(t)?.match(t)?.fallback?.title??""}catch{return""}}pump(){for(;this.active<3&&this.queue.length;){let e=this.queue.shift();this.active++,e().finally(()=>{this.active--,this.pump()})}}dispose(){this.queue=[],this.controller.abort();for(let e of this.pending.values())e.name(),e.resolve();this.pending.clear();for(let e of this.cache.values())e?.imagePreview&&URL.revokeObjectURL(e.imagePreview);this.cache.clear()}};var nd="11.12.0",Dg=`static/highlightjs/core-${nd}.min.js`,Ug=`/static/vendor/highlightjs-${nd}/languages`,Bg=`\n1c abnf accesslog actionscript ada angelscript apache applescript arcade arduino armasm asciidoc\naspectj autohotkey autoit avrasm awk axapta bash basic bnf brainfuck c cal capnproto ceylon clean\nclojure clojure-repl cmake coffeescript coq cos cpp crmsh crystal csharp csp css d dart delphi\ndiff django dns dockerfile dos dsconfig dts dust ebnf elixir elm erb erlang erlang-repl excel fix\nflix fortran freedesktop fsharp gams gauss gcode gherkin glsl gml go golo gradle graphql groovy\nhaml handlebars haskell haxe hsp http hy inform7 ini irpf90 isbl java javascript jboss-cli json\njulia julia-repl kotlin lasso latex ldif leaf less lisp livecodeserver livescript llvm lsl lua\nmakefile markdown mathematica matlab maxima mel mercury mipsasm mizar mojolicious monkey\nmoonscript n1ql nestedtext nginx nim nix node-repl nsis objectivec ocaml openscad oxygene parser3\nperl pf pgsql php php-template pony powershell processing profile prolog properties protobuf\npuppet purebasic python python-repl q qml r reasonml rib roboconf routeros rsl ruby ruleslanguage\nrust sas scala scheme scilab scss shell smali smalltalk sml sqf sql stan stata step21 stylus\nsubunit swift taggerscript tap tcl thrift tp twig typescript vala vbnet vbscript vbscript-html\nverilog vhdl vim wasm wren x86asm xl xml xquery yaml zephir\n`,Fg=`\nactionscript as | angelscript asc | apache apacheconf | applescript osascript | arduino ino |\narmasm arm | asciidoc adoc | awk mawk nawk gawk | axapta x++ | bash sh zsh | brainfuck bf | c h |\ncapnproto capnp | clojure clj | cmake cmake.in | coffeescript coffee cson iced | cos cls |\ncpp hpp cc hh c++ h++ cxx hxx | crmsh crm pcmk | crystal cr | csharp cs |\ndelphi dpr dfm pas pascal | diff patch | django jinja | dns zone bind | dockerfile docker |\ndos bat batch cmd | dust dst | erlang erl | excel xls xlsx | fortran f90 f95 |\nfreedesktop desktop systemd | fsharp fs fsx fsi fsscript | gams gms | gauss gss | gcode nc |\ngo golang | golo gololang | graphql gql | handlebars hbs html.hbs html.handlebars | haskell hs |\nhaxe hx | http https | hy hylang | inform7 i7 | ini toml | java jsp | javascript js jsx node |\njson jsonc json5 | julia jl | kotlin kt kts ktm ktx | lasso ls lassoscript | latex tex |\nlivescript ls | lua pluto | makefile mk mak make | markdown md mkdown mkd | mathematica mma wl |\nmipsasm mips | moonscript moon | nginx nginxconf | nim nimrod |\nobjectivec mm objc obj-c obj-c++ objective-c++ | ocaml ml | openscad scad | perl pl pm |\npf pf.conf | pgsql postgres postgresql | powershell ps ps1 pwsh | protobuf proto | puppet pp |\npython py gyp | python-repl pycon | q k kdb | reasonml re | roboconf graph instances |\nruby rb gemspec podspec thor irb | rust rs | scilab sci | shell console | smalltalk st | sml ml |\nstan stanfuncs | step21 p21 step stp | stylus styl | tcl tk | twig craftcms |\ntypescript ts tsx mts cts | vbnet vb | vbscript vbs | verilog v | xl tao |\nxml html xhtml rss atom xjb xsd xsl plist svg | xquery xpath xq xqm | yaml yml | zephir zep\n`,Oi=new Map(Bg.trim().split(/\\s+/).map(n=>[n,n]));for(let n of Fg.trim().split("|")){let[e,...s]=n.trim().split(/\\s+/);for(let r of s)Oi.has(r)||Oi.set(r,e)}var Qc,ed=new Map,td=new WeakSet;function zg(n,e){let s=ed.get(n);return s||(Qc??(Qc=import(e).then(r=>r.default)),s=Promise.all([Qc,import(`${Ug}/${n}.min.js`)]).then(([r,t])=>(r.registerLanguage(n,t.default),r)),ed.set(n,s)),s}function sd(n,e){for(let s of n.querySelectorAll(".md-pre > code[data-code-language]")){if(td.has(s))continue;td.add(s);let r=Oi.get(s.dataset.codeLanguage);!r||!s.textContent||zg(r,e(Dg)).then(t=>{s.isConnected&&(s.innerHTML=t.highlight(s.textContent??"",{language:r}).value)}).catch(()=>{})}}var _i={empty:{wink:[14.99,10,15,10,15.01,10],mouth:[9,15,12,15,15,15],tongue:[10,15,10,15,14,15,14,15]},wink:{wink:[13.6,10.9,15,8.9,16.4,10.9],mouth:[8.6,14,12,14,15.4,14],tongue:[10,14.5,10,18.8,14,18.8,14,14.5]}},hr=["wink","mouth","tongue"],Wg=n=>Math.round(n*1e3)/1e3,rd=(n,e)=>{let s=e.map(Wg);return n==="tongue"?`M${s[0]} ${s[1]}C${s[2]} ${s[3]} ${s[4]} ${s[5]} ${s[6]} ${s[7]}`:`M${s[0]} ${s[1]}Q${s[2]} ${s[3]} ${s[4]} ${s[5]}`},Gg=0;function id(n=!1,e){let s=e?`gsn-face-${e.replace(/[^\\w-]/g,"_")}`:`gsn-face-${++Gg}`,r=_i[n?"wink":"empty"],t=\'style="fill:none;stroke:#000;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"\';return`<svg class="gsn-cm-i gsn-cm-face" viewBox="0 0 24 24" aria-hidden="true"${n?" data-wink":""}><mask id="${s}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" style="fill:#fff;stroke:none"/><path ${t} d="M8.99 10h.02"/>${hr.map(a=>`<path data-f="${a}" ${t} d="${rd(a,r[a])}"/>`).join("")}</mask><circle cx="12" cy="12" r="10" mask="url(#${s})" style="fill:currentColor;stroke:none"/></svg>`}var Kg=n=>{let s=n-1;return 1+(1.2+1)*s*s*s+1.2*s*s},od=new WeakMap;function Ni(n,e){if(!n?.classList.contains("gsn-cm-face"))return;let s=_i[e?"wink":"empty"],r=Object.fromEntries(hr.map($=>[$,n.querySelector(`[data-f="${$}"]`)])),t=od.get(n)??{frame:0,cur:structuredClone(_i[n.hasAttribute("data-wink")?"wink":"empty"])};od.set(n,t),cancelAnimationFrame(t.frame),n.toggleAttribute("data-wink",e);let a=()=>hr.forEach($=>r[$]?.setAttribute("d",rd($,t.cur[$])));if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return t.cur=structuredClone(s),a();let c=structuredClone(t.cur),u=e?{wink:0,mouth:50,tongue:110}:{tongue:0,mouth:40,wink:70},h=420,b=performance.now(),E=$=>{let M=!1;for(let x of hr){let k=Math.min(Math.max(($-b-u[x])/h,0),1);k<1&&(M=!0);let D=Kg(k),V=c[x],I=s[x];t.cur[x]=V.map((Y,S)=>Y+(I[S]-Y)*D)}a(),M&&(t.frame=requestAnimationFrame(E))};t.frame=requestAnimationFrame(E),n.animate(e?[{transform:"none"},{transform:"scale(1.12, 0.88) rotate(-6deg)",offset:.3},{transform:"scale(0.96, 1.05) rotate(4deg)",offset:.65},{transform:"rotate(-8deg)"}]:[{transform:"rotate(-8deg)"},{transform:"scale(0.92, 1.06)",offset:.4},{transform:"none"}],{duration:h+120,easing:"ease-out",fill:"forwards"})}var Vg=["\\u{1F44D}","\\u{1F602}","\\u{1F389}"],Pi=new Map;function ad(n,e){let s=/(?:^|[\\s([{"\']):([a-z0-9_+-]*)$/i.exec(n.slice(0,e));if(!s)return null;let r=/^[a-z0-9_+-]*:?/i.exec(n.slice(e))?.[0]??"";return{start:e-s[1].length-1,end:e+r.length,query:s[1].toLowerCase()}}function ld(n,e){let s=new Map;for(let r of e){let t=r.shortcode.toLowerCase(),a=(r.terms??[]).map(u=>u.toLowerCase()),c=t===n?0:t.startsWith(n)?1:a.some(u=>u.startsWith(n))?2:t.includes(n)||a.some(u=>u.includes(n))?3:1/0;c<(s.get(r.value)?.score??1/0)&&s.set(r.value,{score:c,suggestion:r})}return[...s.values()].sort((r,t)=>r.score-t.score).slice(0,8).map(({suggestion:r})=>r)}function cd(n){let e=Pi.get(n);if(!e){e=[];try{let s=JSON.parse(localStorage.getItem(n)??"[]");Array.isArray(s)&&(e=s.filter(r=>Array.isArray(r)&&typeof r[0]=="string"&&!!r[0]&&Number.isSafeInteger(r[1])&&r[1]>0).sort((r,t)=>t[1]-r[1]))}catch{}Pi.set(n,e)}return e}function dd(n,e){let s=cd(n).map(([r])=>r);return[...new Set([...s,...Vg])].filter(e).slice(0,3)}function md(n,e){let s=new Map(cd(n));s.set(e,(s.get(e)??0)+1);let r=[...s].sort((t,a)=>a[1]-t[1]);Pi.set(n,r);try{localStorage.setItem(n,JSON.stringify(r))}catch{}}function ud(n,e){let s=n.shadowRoot,r=s?.querySelector(\'.nav[role="tablist"]\');if(!s||!r)return!1;e&&s.querySelector("input.search")?.setAttribute("placeholder",e);let t=document.createElement("style");return t.textContent=`\n    .picker {\n      display: grid;\n      grid-template:\n        "pad pad" auto\n        "search search" auto\n        "rail panel" minmax(0, 1fr)\n        "rail favorites" auto / 46px minmax(0, 1fr);\n    }\n    .pad-top { grid-area: pad; }\n    .search-row {\n      grid-area: search;\n      gap: 10px;\n      padding: 12px 12px 12px 14px;\n      border-bottom: 1px solid var(--border-color);\n    }\n    /* A magnifier in the field, the field a sunk, rounded well that lights its edge on focus. */\n    .search-wrapper { position: relative; }\n    .search-wrapper::before {\n      content: "";\n      position: absolute;\n      inset-block: 0;\n      inset-inline-start: 11px;\n      width: 16px;\n      margin-block: auto;\n      height: 16px;\n      background: var(--input-placeholder-color);\n      -webkit-mask: var(--gsn-search-icon) center / contain no-repeat;\n      mask: var(--gsn-search-icon) center / contain no-repeat;\n      pointer-events: none;\n    }\n    input.search {\n      box-sizing: border-box;\n      height: 38px;\n      padding: 0 12px 0 35px;\n      border: 1px solid var(--border-color);\n      border-radius: 8px;\n      background: color-mix(in srgb, #000 22%, var(--background));\n      line-height: 36px;\n      transition: border-color 0.15s, box-shadow 0.15s;\n    }\n    input.search:hover { border-color: color-mix(in srgb, var(--input-font-color) 22%, var(--border-color)); }\n    input.search:focus {\n      outline: none;\n      border-color: color-mix(in srgb, var(--input-font-color) 45%, transparent);\n      box-shadow: 0 0 0 3px color-mix(in srgb, var(--input-font-color) 8%, transparent);\n    }\n    input.search::-webkit-search-cancel-button { filter: grayscale(1); opacity: 0.6; cursor: pointer; }\n    .skintone-button-wrapper { align-self: center; }\n    #skintone-button {\n      width: 38px;\n      height: 38px;\n      font-size: 1.5rem;\n      border-radius: 8px;\n    }\n    #skintone-button:hover { background: var(--button-hover-background); }\n    .tabpanel, .message { grid-area: panel; }\n    .favorites { grid-area: favorites; }\n    .indicator-wrapper { display: none; }\n    .nav {\n      grid-area: rail;\n      display: flex;\n      flex-direction: column;\n      align-items: stretch;\n      justify-content: flex-start;\n      overflow-y: auto;\n      scrollbar-width: thin;\n      padding-block: 6px;\n      gap: 2px;\n      border-inline-end: 1px solid var(--border-color);\n    }\n    .nav-button {\n      position: relative;\n      flex: 0 0 38px;\n      min-height: 0;\n      margin-inline: 4px;\n      border-radius: 6px;\n    }\n    .nav-button[aria-selected="true"] {\n      background: var(--button-active-background);\n    }\n    .nav-button { --outline-color: var(--gsn-muted); }\n  `,s.append(t),r.setAttribute("aria-orientation","vertical"),r.addEventListener("keydown",a=>{if(a.key!=="ArrowUp"&&a.key!=="ArrowDown")return;let c=a.target.closest(\'[role="tab"]\');if(!c)return;a.preventDefault(),(a.key==="ArrowUp"?c.previousElementSibling:c.nextElementSibling)?.focus()}),!0}function pd(n,e){let s=n.shadowRoot,r=e.querySelector(".gsn-cm-emoji-foot-glyph"),t=e.querySelector(".gsn-cm-emoji-foot-code");if(!s||!r||!t)return;let a="",c=async u=>{let h=u.target?.closest?.("button.emoji"),b=h?.id.slice(h.id.indexOf("-")+1);if(!b||b===a)return;a=b;let E=await n.database?.getEmojiByUnicodeOrName(b).catch(()=>null);if(a!==b)return;let $=E?.shortcodes?.length?E.shortcodes.map(M=>`:${M}:`).join(" "):E?.annotation??"";if(E?.url){let M=document.createElement("img");M.src=E.url,M.alt="",M.referrerPolicy="no-referrer",r.replaceChildren(M)}else r.textContent=h?.textContent??"";t.textContent=$,e.toggleAttribute("data-on",!0)};s.addEventListener("pointerover",c),s.addEventListener("focusin",c)}var gd="gsn-emoji-tab",so=null;try{so=localStorage.getItem(gd)}catch{}function fd(n){let e=n.shadowRoot;if(!e)return;let s=so===null,r=()=>{if(s)return;let a=e.querySelector(`.nav-button[data-group-id="${CSS.escape(so??"")}"]`);a&&(s=!0,t.disconnect(),a.getAttribute("aria-selected")!=="true"&&a.click())},t=new MutationObserver(r);s||(t.observe(e,{childList:!0,subtree:!0}),r(),setTimeout(()=>{s=!0,t.disconnect()},4e3)),e.addEventListener("click",a=>{let c=a.target?.closest?.(".nav-button");if(!(!c?.dataset.groupId||!a.isTrusted)){s=!0,t.disconnect(),so=c.dataset.groupId;try{localStorage.setItem(gd,so)}catch{}}})}function hd(n,e,s,r){let t,a=0,c=!1,u=matchMedia("(prefers-reduced-motion: reduce)"),h=e.closest("dialog");h?.addEventListener("pointerdown",()=>{c=!1},!0),h?.addEventListener("click",M=>{!c||M.detail===0||(c=!1,M.preventDefault(),M.stopImmediatePropagation())},!0);let b=M=>Array.from(n.children).filter(x=>x instanceof HTMLElement&&x.dataset.orderGroup===M),E=()=>{if(!t?.started)return;let{row:M,group:x,y:k,grab:D}=t,V=e.getBoundingClientRect(),I=36;k<V.top+I?e.scrollTop-=Math.min(14,(V.top+I-k)/3):k>V.bottom-I&&(e.scrollTop+=Math.min(14,(k-V.bottom+I)/3));let Y=b(x),S=n.getBoundingClientRect().top,_=k-D,pe=_+M.offsetHeight/2,X=Y.filter(Se=>Se!==M),Te=X.find(Se=>pe<S+Se.offsetTop+Se.offsetHeight/2)??X.at(-1)?.nextElementSibling??null;if(Te!==M&&Te!==M.nextElementSibling&&X.length){let Se=X.map(ce=>ce.getBoundingClientRect().top);n.insertBefore(M,Te),u.matches||X.forEach((ce,U)=>{ce.getAnimations().forEach(F=>F.cancel());let L=Se[U]-ce.getBoundingClientRect().top;Math.abs(L)>1&&ce.animate([{transform:`translateY(${L}px)`},{transform:"translateY(0)"}],{duration:200,easing:"cubic-bezier(.2,.75,.25,1)"})})}M.style.translate=`0 ${_-S-M.offsetTop}px`,a=requestAnimationFrame(E)},$=M=>{if(!t)return!1;let{pointer:x,row:k,group:D,started:V}=t,I=k.getBoundingClientRect().top-n.getBoundingClientRect().top-k.offsetTop;return t=void 0,cancelAnimationFrame(a),n.hasPointerCapture(x)&&n.releasePointerCapture(x),V&&(c=!M,n.classList.remove("dragging"),k.classList.remove("lifted"),k.style.translate="",M?r():s(D,b(D).map(Y=>Y.dataset.inquiryRow),k.dataset.inquiryRow,I)),V};return n.addEventListener("pointerdown",M=>{let k=M.target.closest("[data-inquiry-grip]")?.closest("[data-inquiry-row]");!k?.dataset.orderGroup||!M.isPrimary||M.button!==0||t||(t={pointer:M.pointerId,row:k,group:k.dataset.orderGroup,start:M.clientY,y:M.clientY,grab:M.clientY-k.getBoundingClientRect().top,started:!1},n.setPointerCapture(M.pointerId))}),n.addEventListener("pointermove",M=>{!t||t.pointer!==M.pointerId||(t.y=M.clientY,!(t.started||Math.abs(t.y-t.start)<4)&&(t.started=!0,n.classList.add("dragging"),t.row.classList.add("lifted"),E()))}),n.addEventListener("pointerup",M=>{t?.pointer===M.pointerId&&(t.y=M.clientY,cancelAnimationFrame(a),E(),$(!1))}),n.addEventListener("pointercancel",M=>{t?.pointer===M.pointerId&&$(!0)}),n.addEventListener("lostpointercapture",M=>{t?.pointer===M.pointerId&&$(!0)}),{get active(){return!!t},cancel:()=>$(!0)}}function bd(n,e,s){let r=n.indexOf(e),t=n.indexOf(s);return r<0||t<0?[s]:n.slice(Math.min(r,t),Math.max(r,t)+1)}function Di(n,e){let s=n.flatMap((r,t)=>e.has(r)?[t]:[]);return s.length?n.slice(s[0],s[s.length-1]+1):[]}var nn=228;function Ui(n){let s=(n.replace(/\\[\\[([^\\]|]+)(?:\\|([^\\]]+))?\\]\\]/g,(a,c,u)=>u??c).split(`\n`).map(a=>a.replace(/^\\s*(?:#{1,6}\\s+|>\\s*|[-*+]\\s+|\\d{1,9}[.)]\\s+)/,"").trim()).find(Boolean)??"").replace(/\\s+/g," ");if(s.length<=nn)return s||"Thread";let r=s.slice(0,nn-1),t=r.lastIndexOf(" ");return`${(t>nn/2?r.slice(0,t):r).replace(/[\\s.,;:!?\u2026-]+$/,"")}\\u2026`}var br=n=>String(n).padStart(2,"0"),Yg=n=>{let e=new Date(n);return`${e.getFullYear()}-${br(e.getMonth()+1)}-${br(e.getDate())} ${br(e.getHours())}:${br(e.getMinutes())}`};function yd(n,e){let{order:s,nameOf:r,find:t,gap:a}=e,c=new Map(s.map((b,E)=>[b,E])),u=[],h;for(let b of n){let E=h?(c.get(b.id)??0)-(c.get(h.id)??1/0)-1:0;E>0&&u.push(`[${E} message${E===1?"":"s"} omitted]`);let $=[],M=b.replyTo?t(b.replyTo):void 0,x=!!h&&E<=0&&h.from.id===b.from.id&&!b.replyTo&&b.at-h.at<a;if(!x){let D=r(b),V=b.from.id&&b.from.id!==D?` (@${b.from.id})`:"";$.push(`${D}${V} [${Yg(b.at)}]`)}if(M){let D=M.text.replace(/\\s+/g," ").trim()||"(attachment)";$.push(`> ${r(M)}: ${D.length>120?`${D.slice(0,120)}\\u2026`:D}`)}b.text&&$.push(b.text);for(let D of b.embeds){if(D.kind==="link"||D.previewImage)continue;let V=D.kind==="terminal"?void 0:D.url??D.image?.url;$.push(`[${D.kind==="terminal"?"terminal":"file"}: ${D.title||"untitled"}]${V?` ${V}`:""}`)}let k=$.join(`\n`);x&&u.length?u[u.length-1]+=`\n${k}`:u.push(k),h=b}return u.join(`\n\n`)}var Xg="/static/vendor/xterm-5.5.0/xterm.mjs",vd="/static/vendor/xterm-5.5.0/xterm.css";var wd=null,Jg=null,Zg=()=>Jg??(Jg=new Promise(n=>{let e=document.querySelector(`link[href="${vd}"]`);if(e?.sheet)return n();e||(e=document.createElement("link"),e.rel="stylesheet",e.href=vd,document.head.append(e)),e.addEventListener("load",()=>n(),{once:!0}),e.addEventListener("error",()=>n(),{once:!0})})),Md=n=>{let e=wd??(wd=import(Xg).catch(r=>{throw wd=null,r})),s=document.fonts.load(`12px ${n}`).catch(()=>{});return Promise.all([e,Zg(),s]).then(([r])=>r)},pn=new Map,$d=!1;function Qg(){$d||($d=!0,new MutationObserver(()=>{for(let n of pn.values())for(let e of n.screens)e.element&&(e.options.theme=kd(e.element))}).observe(document.documentElement,{attributes:!0,attributeFilter:["saved-theme"]}))}var Ms=new WeakMap,Qn=new Map,Ed=new Map,ef=17,xd=0,tf=n=>Math.max(1,Math.min(40,n.replace(/\\n+$/,"").split(`\n`).length))*(xd||ef);function oo(n,e){return typeof n.output=="string"?"Finished":n.url?e?"Live":"Unavailable":"Waiting to stream\\u2026"}var nf=n=>{if(n.length<=2097152)return n;let e=n.slice(-2097152),s=e.search(/[\\x00-\\x1f]/);return s>0?e.slice(s):e},Bi=(n,e)=>{if(e){n.text=nf(n.text+e);for(let s of n.screens)s.write(e)}},Sd=n=>{n.text="";for(let e of n.screens)e.reset()},Fi=(n,e)=>{n.status=e;for(let s of document.querySelectorAll(`[data-term-status="${CSS.escape(n.key)}"]`))s.textContent=e,s.closest(".gsn-cm-term")?.classList.toggle("live",e==="Live")};async function sf(n,e){let s=new AbortController;n.abort=s;try{let r=await fetch(e,{signal:s.signal,cache:"no-store"});if(!r.ok||!r.body)throw new Error(String(r.status));Sd(n),Fi(n,"Live");let t=new TextDecoder("utf-8",{ignoreBOM:!0}),a=r.body.getReader();for(;;){let{done:c,value:u}=await a.read();if(c)break;Bi(n,t.decode(u,{stream:!0}))}Bi(n,t.decode())}catch{if(s.signal.aborted)return}n.abort===s&&Fi(n,"Ended")}function of(n,e,s){let r=typeof e.output=="string"?`output:${e.output}`:e.url&&s?`url:${e.url}`:"",t=pn.get(n);return t&&t.source===r||(t?.abort?.abort(),t||(t={key:n,source:r,text:"",status:oo(e,s),screens:new Set},pn.set(n,t)),t.source=r,t.abort=void 0,Sd(t),Fi(t,oo(e,s)),typeof e.output=="string"?Bi(t,e.output):e.url&&s&&sf(t,e.url)),t}function kd(n){let e=getComputedStyle(n),s=(c,u)=>e.getPropertyValue(c).trim()||u,r=s("--gsn-fg","#e8e6e1"),t=c=>s(`--gsn-ansi-${c}`,r),a={red:t("red"),green:t("green"),yellow:t("yellow"),blue:t("blue"),magenta:t("magenta"),cyan:t("cyan")};return{...a,brightRed:a.red,brightGreen:a.green,brightYellow:a.yellow,brightBlue:a.blue,brightMagenta:a.magenta,brightCyan:a.cyan,black:t("black"),white:t("white"),brightBlack:t("bright-black"),brightWhite:t("bright-white"),background:"rgba(0, 0, 0, 0)",foreground:r,cursor:"rgba(0, 0, 0, 0)",cursorAccent:"rgba(0, 0, 0, 0)",selectionBackground:"rgba(128, 128, 128, 0.35)",selectionForeground:r}}var ro=n=>getComputedStyle(n).getPropertyValue("--codeFont").trim()||"ui-monospace, SFMono-Regular, Menlo, monospace";function Ld(n,e){let s=document.createElement("span");s.textContent="W".repeat(40),s.style.cssText=`position:absolute;visibility:hidden;white-space:pre;font-family:${e};font-size:100px`,n.append(s);let r=s.getBoundingClientRect().width;return s.remove(),r>0?r/4e3:.6}function Td(n,e,s,r){let t=Math.max(s,Math.min(r,Math.floor(n/(80*e)*4)/4));return{size:t,cols:Math.max(80,Math.floor(n/(t*e))-1)}}function Cd(n,e,{size:s,cols:r},t){return n.options.fontSize!==s&&(n.options.fontSize=s),n.cols===r?!1:(n.resize(r,40),n.write(`\\x1Bc${e.text}`,t),!0)}function rf(n){if(n.type==="alternate"||n.baseY>0)return 40;for(let e=39;e>0;e--){let s=n.getLine(e);if(s){if(s.translateToString(!0).trim())return e+1;for(let r=0;r<s.length;r++)if(!s.getCell(r)?.isBgDefault())return e+1}}return 1}function af(n){let e=[];for(let s=0;s<n.length;s++){let r=n.getLine(s);if(!r)continue;let t=n.getLine(s+1)?.isWrapped?r.translateToString(!0):r.translateToString(!0).trimEnd();r.isWrapped&&e.length?e[e.length-1]+=t:e.push(t)}for(;e.length&&!e[e.length-1];)e.pop();return e.join(`\n`)}function Rd(n,e,{size:s,cols:r},t){Qg();let a=new n.Terminal({cols:r,rows:40,disableStdin:!0,cursorBlink:!1,cursorStyle:"block",cursorInactiveStyle:"none",convertEol:!0,scrollback:t,linkHandler:{activate:()=>{},allowNonHttpProtocols:!1},allowTransparency:!0,fontFamily:ro(e),fontSize:s,lineHeight:1,theme:kd(e)});return a.open(e),a.textarea?.setAttribute("tabindex","-1"),a}function Hd(n,e,s){let r=[...n.querySelectorAll("[data-term-key]")],t=new Set;for(let a of r){let c=a.dataset.termKey,u=e(c);if(!u)continue;t.add(c);let h=of(c,u,!!u.url&&s(u.url));if(Ms.has(a))continue;a.addEventListener("wheel",E=>E.stopPropagation(),{capture:!0,passive:!0});let b=Qn.get(c);if(b&&!b.host.isConnected&&b.term.element){a.style.cssText=b.host.style.cssText,a.append(b.term.element),Ms.set(a,b.term),b.resize.unobserve(b.card),b.host=a,b.card=a.closest(".gsn-cm-term")??a,b.resize.observe(b.card),b.clip();continue}a.style.height=`${Ed.get(c)??tf(h.text)}px`,Ms.set(a,null),Md(ro(a)).then(E=>{if(!a.isConnected)return;let $=Ld(a,ro(a));a.style.visibility="hidden";let M=!1,x=a.closest(".gsn-cm-term")??a,k=()=>Td(Y.card.clientWidth-14,$,4,12),D=0,V=()=>{cancelAnimationFrame(D),D=requestAnimationFrame(()=>{let pe=Y.host,X=pe.querySelector(".xterm-screen"),Te=X?X.offsetHeight/40:0;if(Te){xd=Te;let Se=Math.ceil(Te*rf(S.buffer.active));Ed.set(c,Se);let ce=pe.closest(".gsn-cm-feed"),U=!!ce&&ce.scrollHeight-ce.scrollTop-ce.clientHeight<40;pe.style.height=`${Se}px`,ce&&U&&ce.scrollTo({top:ce.scrollHeight,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}M&&(pe.style.visibility="")})},I=new ResizeObserver(()=>{Cd(S,h,k(),V)||V()}),Y={host:a,card:x,term:null,resize:I,clip:V},S=Rd(E,a,k(),0);Y.term=S,Qn.set(c,Y),Ms.set(a,S),S.onWriteParsed(V),I.observe(x),h.screens.add(S),S.write(h.text,()=>{M=!0,V()});let _=new MutationObserver(()=>{Y.host.isConnected||(_.disconnect(),I.disconnect(),cancelAnimationFrame(D),Qn.get(c)===Y&&Qn.delete(c),pn.get(c)?.screens.delete(S),S.dispose())});_.observe(n,{childList:!0,subtree:!0})}).catch(()=>{Ms.delete(a),a.textContent="Could not load the terminal.",a.classList.add("failed")})}for(let[a,c]of pn)t.has(a)||(c.abort?.abort(),pn.delete(a))}async function Ad(n,e){let s=e.querySelector(`[data-term-key="${CSS.escape(n)}"]`),r=s?Ms.get(s):void 0,t=r?af(r.buffer.active):"";if(!t)return!1;try{return await navigator.clipboard.writeText(t),!0}catch{return!1}}function jd(n,e,s){let r=pn.get(n);if(!r)return;let t=document.createElement("dialog");t.className="gsn-cm-termview",t.setAttribute("aria-label",e||"Terminal"),t.innerHTML=`<header><b></b><span data-term-status="${n.replace(/"/g,"&quot;")}"></span><button type="button" data-close aria-label="Close" title="Close (Esc)">${s}</button></header><div class="gsn-cm-termview-stage"><div class="gsn-cm-termview-screen"></div></div>`,t.querySelector("b").textContent=e||"Terminal",t.querySelector("[data-term-status]").textContent=r.status,(document.getElementById("gsn-app")??document.body).append(t);let a=null,c=null;t.addEventListener("click",b=>{(b.target===t||b.target.closest("[data-close]"))&&t.close()}),t.addEventListener("close",()=>{c?.disconnect(),a&&(r.screens.delete(a),a.dispose()),t.remove()}),t.showModal();let u=t.querySelector(".gsn-cm-termview-stage"),h=t.querySelector(".gsn-cm-termview-screen");Md(ro(h)).then(b=>{if(!t.open)return;let E=Ld(h,ro(h)),$=Math.max(9,Qn.get(n)?.term.options.fontSize??12),M=()=>Td(u.clientWidth-24,E,$,$);a=Rd(b,h,M(),5e3),r.screens.add(a),a.write(r.text),c=new ResizeObserver(()=>{a&&Cd(a,r,M())}),c.observe(u)})}function Id(){for(let n of pn.values())n.abort?.abort();pn.clear();for(let n of Qn.values())n.resize.disconnect(),n.term.dispose();Qn.clear()}var cf=["chat","forum"],qd=10,Od=20<<20,_d=n=>n<1024?`${n} B`:n<1<<20?`${Math.round(n/1024)} KB`:`${(n/(1<<20)).toFixed(1)} MB`,zi=3,yr=()=>window.matchMedia("(pointer: coarse) and (not (any-pointer: fine))").matches,Nd=5*6e4,Wi=4,Pd=8,Dd=\'<path style="fill:currentColor;stroke:none" d="M12 2.81a1 1 0 0 1 0-1.41l.36-.36a1 1 0 0 1 1.41 0l9.2 9.2a1 1 0 0 1 0 1.4l-.7.7a1 1 0 0 1-1.3.13l-9.54-6.72a1 1 0 0 1-.08-1.58l1-1L12 2.8ZM12 21.2a1 1 0 0 1 0 1.41l-.35.35a1 1 0 0 1-1.41 0l-9.2-9.19a1 1 0 0 1 0-1.41l.7-.7a1 1 0 0 1 1.3-.12l9.54 6.72a1 1 0 0 1 .07 1.58l-1 1 .35.36ZM15.66 16.8a1 1 0 0 1-1.38.28l-8.49-5.66A1 1 0 1 1 6.9 9.76l8.49 5.65a1 1 0 0 1 .27 1.39ZM17.1 14.25a1 1 0 1 0 1.11-1.66L9.73 6.93a1 1 0 0 0-1.11 1.66l8.49 5.66Z"/>\',df={doc:\'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h4"/>\',out:\'<path d="M10 5H5v14h14v-5"/><path d="M13 4h7v7M20 4l-9 9"/>\',plus:\'<path d="M12 5v14M5 12h14"/>\',people:\'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2"/><path d="M15.5 5.8a3 3 0 0 1 0 5.4M17.5 14.2c1.6.7 2.7 2.4 3 4.8"/>\',send:\'<path d="M11.5 12H5.42M5.25 12.8l-1 3c-.55 1.64-.83 2.47-.63 2.97.17.44.54.77 1 .9.52.15 1.31-.21 2.89-.92l10.13-4.56c1.55-.7 2.32-1.04 2.56-1.52.2-.42.2-.91 0-1.33-.24-.48-1.01-.83-2.56-1.52L7.48 5.24c-1.57-.7-2.36-1.06-2.88-.92-.46.13-.82.46-1 .9-.2.5.08 1.33.62 2.97l1.03 3.09c.09.28.14.42.16.57.02.13.02.26 0 .39-.02.14-.07.28-.16.56Z"/>\',pen:\'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>\',gear:\'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>\',chevron:\'<path d="M6 9l6 6 6-6"/>\',addReaction:\'<path d="M20.985 12.528a9 9 0 1 0 -8.45 8.456"/><path d="M16 19h6"/><path d="M19 16v6"/><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M9.5 15c.658 .64 1.56 1 2.5 1s1.842 -.36 2.5 -1"/>\',reply:\'<path d="M10 8L5 12l5 4"/><path d="M5 12h9a5 5 0 0 1 5 5v1"/>\',thread:Dd,replyTo:\'<path d="M9 14l-4 -4l4 -4"/><path d="M5 10h11a4 4 0 1 1 0 8h-1"/>\',copyText:\'<path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>\',copyLink:\'<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>\',selectMessages:\'<path d="M9 12l2 2l4 -4"/><path d="M12 3c7.2 0 9 1.8 9 9c0 7.2 -1.8 9 -9 9c-7.2 0 -9 -1.8 -9 -9c0 -7.2 1.8 -9 9 -9"/>\',threadFrom:Dd,editMessage:\'<path style="fill:currentColor;stroke:none" d="M8 7a1 1 0 0 1 -1 1h-1a1 1 0 0 0 -1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1 -1v-1a1 1 0 0 1 2 0v1a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3h1a1 1 0 0 1 1 1"/><path style="fill:currentColor;stroke:none" d="M14.596 5.011l4.392 4.392l-6.28 6.303a1 1 0 0 1 -.708 .294h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 .294 -.708zm6.496 -2.103a3.097 3.097 0 0 1 .165 4.203l-.164 .18l-.693 .694l-4.387 -4.387l.695 -.69a3.1 3.1 0 0 1 4.384 0"/>\',trash:\'<path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>\',pin:\'<path d="M15 4.5l-4 4l-4 1.5l-1.5 1.5l7 7l1.5 -1.5l1.5 -4l4 -4"/><path d="M9 15l-4.5 4.5"/><path d="M14.5 4l5.5 5.5"/>\',hash:\'<path d="M9.5 4l-2 16M16.5 4l-2 16M4.5 9h16M3.5 15h16"/>\',lines:\'<path d="M5 7h14M5 12h14M5 17h9"/>\',search:\'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>\',keys:\'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>\',link:\'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>\',bellOff:\'<path d="M6.5 16.5h11l-1.5-2V10a4 4 0 0 0-6.6-3"/><path d="M8 10v4.5l-1.5 2M10.5 19.5a1.7 1.7 0 0 0 3 0M4 4l16 16"/>\',bell:\'<path d="M6.5 16.5h11l-1.5-2V10a4 4 0 0 0-8 0v4.5z"/><path d="M10.5 19.5a1.7 1.7 0 0 0 3 0"/>\',leave:\'<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>\',next:\'<path d="M9 6l6 6-6 6"/>\',back:\'<path d="M19 12H5M11 6l-6 6 6 6"/>\',more:\'<circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="12" r="1" fill="currentColor"/>\',clip:\'<path d="M16.5 7.5l-7 7a2.1 2.1 0 0 0 3 3l7.5-7.5a4 4 0 0 0-5.7-5.7l-7.5 7.5a6 6 0 0 0 8.5 8.5l6-6"/>\',smile:\'<circle cx="12" cy="12" r="8"/><path d="M8.8 14.2a4 4 0 0 0 6.4 0"/><circle cx="9.3" cy="10" r=".6" fill="currentColor"/><circle cx="14.7" cy="10" r=".6" fill="currentColor"/>\',copy:\'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>\',expand:\'<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>\',close:\'<path d="M6 6l12 12M18 6L6 18"/>\',terminal:\'<path d="M5 7l5 5l-5 5"/><path d="M12 19h7"/>\',eye:\'<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.75"/>\',at:\'<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0v-1.5a9 9 0 1 0 -5.5 8.28"/>\',messages:\'<path d="M21 14l-3 -3h-7a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1h9a1 1 0 0 1 1 1v10"/><path d="M14 15v2a1 1 0 0 1 -1 1h-7l-3 3v-10a1 1 0 0 1 1 -1h2"/>\',archive:\'<path d="M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10"/><path d="M10 12l4 0"/>\'},mf=\'<svg class="gsn-cm-pdf" viewBox="0 0 512 512" aria-hidden="true"><polygon fill="#B12A27" points="475.435,117.825 475.435,512 47.791,512 47.791,0.002 357.613,0.002 412.491,54.881"/><rect x="36.565" y="34.295" fill="#F2F2F2" width="205.097" height="91.768"/><g fill="#B12A27"><path d="M110.132,64.379c-0.905-2.186-2.111-4.146-3.769-5.804c-1.658-1.658-3.694-3.015-6.031-3.92c-2.412-0.98-5.126-1.432-8.141-1.432H69.651v58.195h11.383V89.481h11.157c3.015,0,5.729-0.452,8.141-1.432c2.337-0.905,4.372-2.261,6.031-3.92c1.659-1.658,2.865-3.543,3.769-5.804c0.829-2.186,1.282-4.523,1.282-6.935C111.413,68.902,110.961,66.565,110.132,64.379z M97.844,77.118c-1.508,1.432-3.618,2.186-6.181,2.186H81.034V63.323h10.629c2.563,0,4.674,0.754,6.181,2.261c1.432,1.432,2.186,3.392,2.186,5.804C100.031,73.726,99.277,75.686,97.844,77.118z"/><path d="M164.558,75.761c-0.075-2.035-0.151-3.844-0.377-5.503c-0.226-1.659-0.603-3.166-1.131-4.598c-0.528-1.357-1.206-2.714-2.111-3.92c-2.035-2.94-4.523-5.126-7.312-6.483c-2.865-1.357-6.257-2.035-10.252-2.035h-20.956v58.195h20.956c3.995,0,7.387-0.678,10.252-2.035c2.789-1.357,5.277-3.543,7.312-6.483c0.905-1.206,1.583-2.563,2.111-3.92c0.528-1.432,0.905-2.94,1.131-4.598c0.226-1.658,0.301-3.468,0.377-5.503c0.075-1.96,0.075-4.146,0.075-6.558C164.633,79.908,164.633,77.721,164.558,75.761z M153.175,88.2c0,1.734-0.151,3.091-0.302,4.297c-0.151,1.131-0.377,2.186-0.678,2.94c-0.301,0.829-0.754,1.583-1.281,2.261c-1.885,2.412-4.749,3.543-8.518,3.543h-8.669V63.323h8.669c3.769,0,6.634,1.206,8.518,3.618c0.528,0.678,0.98,1.357,1.281,2.186s0.528,1.809,0.678,3.015c0.151,1.131,0.302,2.563,0.302,4.221c0.075,1.659,0.075,3.694,0.075,5.955C153.251,84.581,153.251,86.541,153.175,88.2z"/><path d="M213.18,63.323V53.222h-38.37v58.195h11.383V87.823h22.992V77.646h-22.992V63.323H213.18z"/></g><polygon fill="#040000" opacity="0.08" points="475.435,117.825 475.435,512 47.791,512 47.791,419.581 247.705,219.667 259.54,207.832 266.098,201.273 277.029,190.343 289.995,177.377 412.491,54.881"/><polygon fill="#771B1B" points="475.435,117.836 357.599,117.836 357.599,0"/><path fill="#F2F2F2" d="M414.376,370.658c-2.488-4.372-5.88-8.518-10.101-12.287c-3.467-3.166-7.538-6.106-12.137-8.82c-18.544-10.93-45.003-16.207-80.961-16.207h-3.618c-1.96-1.809-3.995-3.618-6.106-5.503c-13.644-12.287-24.499-25.63-32.942-40.48c16.584-36.561,24.499-69.126,23.519-96.867c-0.151-4.674-0.829-9.046-2.035-13.117c-1.809-6.558-4.824-12.363-9.046-17.112c-0.075-0.075-0.075-0.075-0.151-0.151c-6.709-7.538-16.056-11.835-25.555-11.835c-9.574,0-18.393,4.146-24.801,11.76c-6.332,7.538-9.724,17.866-9.875,30.002c-0.226,18.544,1.281,36.108,4.448,52.315c0.301,1.282,0.528,2.563,0.829,3.844c3.166,14.7,7.84,28.645,13.87,41.611c-7.086,14.398-14.247,26.836-19.223,35.279c-3.769,6.408-7.915,13.117-12.212,19.826c-19.373,3.468-35.807,7.689-50.129,12.966c-19.373,7.011-34.902,16.056-46.059,26.836c-7.237,6.935-12.137,14.323-14.549,22.012c-2.563,7.915-2.412,15.83,0.452,22.916c2.638,6.558,7.387,12.061,13.72,15.83c1.508,0.905,3.091,1.658,4.749,2.337c4.825,1.96,10.101,3.015,15.604,3.015c12.74,0,25.856-5.503,36.937-15.378c20.655-18.469,41.988-48.169,54.577-66.94c10.327-1.583,21.559-2.94,34.224-4.297c14.926-1.508,28.118-2.412,40.104-2.865c3.694,3.317,7.237,6.483,10.629,9.498c18.846,16.81,33.168,28.947,46.134,37.465c0,0.075,0.075,0.075,0.151,0.075c5.126,3.392,10.026,6.181,14.926,8.443c5.503,2.563,11.081,3.92,16.81,3.92c7.237,0,14.021-2.186,19.675-6.181c5.729-4.146,9.875-10.101,11.76-16.81C420.18,387.694,418.899,378.724,414.376,370.658z M247.705,219.667c-1.055-9.348-1.508-19.072-1.357-29.324c0.151-9.724,3.694-16.283,8.895-16.283c3.92,0,8.066,3.543,9.95,10.327c0.528,2.035,0.905,4.372,0.98,7.01c0.151,3.166,0.075,6.483-0.075,9.875c-0.452,9.574-2.111,19.75-4.975,30.681c-1.734,7.011-3.995,14.323-6.784,21.936C251.173,243.186,248.911,231.803,247.705,219.667z M121.967,418.073c-1.282-3.166,0.151-9.272,7.991-16.81c11.986-11.458,30.756-20.504,56.914-27.364c-4.975,6.784-9.875,12.966-14.624,18.619c-7.237,8.744-14.172,16.132-20.429,21.71c-5.352,4.824-11.232,7.84-16.81,8.594c-0.98,0.151-1.96,0.226-2.94,0.226C127.168,423.049,123.173,421.089,121.967,418.073z M242.428,337.942l0.528-0.829l-0.829,0.151c0.151-0.377,0.377-0.754,0.603-1.055c3.166-5.352,7.161-12.212,11.458-20.127l0.377,0.829l0.98-2.035c3.166,4.523,6.634,8.971,10.252,13.267c1.734,2.035,3.543,3.995,5.352,5.955l-1.206,0.075l1.055,0.98c-3.091,0.226-6.332,0.528-9.574,0.829c-2.035,0.226-4.146,0.377-6.257,0.603C250.796,337.037,246.499,337.49,242.428,337.942z M369.297,384.98c-8.971-5.729-18.996-13.795-31.359-24.575c17.564,1.809,31.359,5.654,41.159,11.383c4.297,2.488,7.538,5.051,9.724,7.538c3.618,3.844,4.9,7.312,4.221,9.649c-0.603,2.337-3.241,3.92-6.483,3.92c-1.885,0-3.844-0.452-5.88-1.432c-3.468-1.658-7.086-3.694-10.93-6.181C369.598,385.282,369.448,385.131,369.297,384.98z"/></svg>\',Gd=(n,e="")=>e==="application/pdf"||/\\.pdf$/i.test(n),Ud=(n,e="")=>Gd(n,e)?mf:ae("doc"),ae=(n,e)=>n==="addReaction"?id(!1,e):`<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true">${df[n]}</svg>`,y=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),uf="/static/vendor/emoji-picker-element-1.29.1/index.js",Kd="/static/vendor/emoji-picker-element-data-1.8.0/en/emojibase/data.json",Bd=null,Vd=()=>Bd??(Bd=import(uf).catch(n=>{throw Bd=null,n})),pf,gf=async n=>{let{Database:e}=await Vd();return(await(pf??(pf=new e({dataSource:Kd}))).getEmojiBySearchQuery(n)).flatMap(({unicode:t,shortcodes:a=[],annotation:c="",tags:u=[]})=>t?(a.length?a:[c.replace(/\\s+/g,"_")]).filter(Boolean).map(h=>({value:t,shortcode:h,terms:[c,...u]})):[])},vr=n=>new Date(n).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});function ff(n){if(!n)return"";let e=Math.max(0,Math.round((Date.now()-n)/6e4));return e<1?"now":e<60?`${e}m`:e<1440?`${Math.round(e/60)}h`:e<10080?`${Math.round(e/1440)}d`:`${Math.round(e/10080)}w`}var Gi=n=>n==="online"||n==="dnd",hf=\'<br data-s="">\',Fd=n=>Mc(n)+(n===""||n.endsWith(`\n`)?hf:""),bf=n=>n.nodeName==="IMG"?n.getAttribute("data-cm-editor-emoji"):null,Ss=n=>bf(n)??(n.nodeType===Node.ELEMENT_NODE?n.getAttribute("data-cm-editor-atom"):null),Yd="\\u200B",xs=Yd,Ki=/https?:\\/\\/[^\\s\\u200b]*\\/(?:chat|communications)(?:\\.html)?\\/?#(?:m\\/[^/\\s\\u200b]+\\/|r\\/)[^/\\s\\u200b]+$/;function zd(n,e,s,r){let t=n.slice(0,e),a=n.slice(s);r&&a.startsWith(xs)&&Ki.test(t)&&(t+=xs,a=a.slice(1));let c=r&&!/^\\s/.test(r)&&Ki.test(t)?xs:"",u=a&&!/^[\\s\\u200b]/.test(a)&&Ki.test(t+c+r)?xs:"",h=t.length+c.length+r.length;return{draft:t+c+r+u+a,at:h}}var Xd=n=>n.nodeType===Node.ELEMENT_NODE&&n.hasAttribute("data-cm-caret");function yf(n,e){let s=e?n.lastChild:n.firstChild;for(;s?.nodeType===Node.ELEMENT_NODE&&s.nodeName!=="BR"&&Ss(s)===null;)s=e?s.lastChild:s.firstChild;return s}function Jd(n){let e=s=>{let r=s?n.lastChild:n.firstChild;if(r&&Xd(r))return r.firstChild;let t=yf(n,s);if(!t||Ss(t)===null)return null;let a=document.createElement("span");return a.setAttribute("data-cm-caret",""),a.textContent=Yd,s?n.append(a):n.prepend(a),a.firstChild};return{first:e(!1),last:e(!0)}}function Xi(n){let e="",s=null;if(n.nodeType===Node.ELEMENT_NODE){let a=n.lastChild;for(;a?.lastChild&&a.nodeName!=="BR";)a=a.lastChild;a?.nodeName==="BR"&&(s=a)}let r=[],t=a=>{for(let c of a.childNodes)c.nodeType===Node.TEXT_NODE?e+=c.data.replaceAll(xs,""):c.nodeName==="BR"?c!==s&&!c.hasAttribute("data-s")&&(e+=`\n`):c.nodeName==="IMG"||Ss(c)!==null?(e+=Ss(c)??"",c.nodeName!=="IMG"&&r.push(e.length)):(/^(DIV|P)$/.test(c.nodeName)&&e&&!e.endsWith(`\n`)&&(e+=`\n`),t(c))};t(n);for(let a of r.reverse())a<e.length&&!/\\s/.test(e[a])&&(e=e.slice(0,a)+xs+e.slice(a));return e}function Wd(n,e,s){let r=document.createRange();return r.selectNodeContents(n),r.setEnd(e,s),Xi(r.cloneContents()).length}function sn(n){let e=window.getSelection();if(!e?.rangeCount||!n.contains(e.anchorNode)||!n.contains(e.focusNode))return null;let s=Wd(n,e.anchorNode,e.anchorOffset),r=Wd(n,e.focusNode,e.focusOffset);return{start:Math.min(s,r),end:Math.max(s,r)}}function Vi(n,e,s=e){let r=Jd(n),t=r.last?Xi(n).length:-1,a=h=>{if(h<=0&&r.first)return[r.first,0];if(h>=t&&r.last)return[r.last,0];let b=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:M=>M.parentElement?.closest("[data-cm-editor-atom]")?NodeFilter.FILTER_REJECT:M.nodeType===Node.TEXT_NODE||Ss(M)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}),E=h,$=[n,0];for(let M=b.nextNode();M;M=b.nextNode())if(M.nodeType===Node.TEXT_NODE){let x=Xd(M.parentNode)?0:M.data.length;if(E<=x)return[M,E];E-=x,$=[M,x]}else{let x=M.parentNode,k=Array.from(x.childNodes).indexOf(M),D=Ss(M).length;if(E<=D)return[x,k+ +(E>D/2)];E-=D,$=[x,k+1]}return $},c=document.createRange();c.setStart(...a(e)),c.setEnd(...a(s));let u=window.getSelection();u?.removeAllRanges(),u?.addRange(c)}var Lt=null,Yi=new Set;typeof fetchData<"u"&&fetchData.then(n=>{Lt=n,Yi.forEach(e=>e())}).catch(()=>{});function io(n){if(!Lt)return null;let e=n.trim().split("#")[0].replace(/^\\/+|\\/+$/g,""),s=(document.body.dataset.basepath??"").replace(/^\\/+|\\/+$/g,"");if(s&&e.startsWith(s+"/")&&(e=e.slice(s.length+1)),e=e.replace(/\\.(md|html)$/,""),e===""&&(e="index"),Lt[e])return e;if(Lt[`${e}/index`])return`${e}/index`;let r=e.toLowerCase(),t=Object.keys(Lt);return t.find(a=>a.toLowerCase()===r)??t.find(a=>a.toLowerCase().endsWith("/"+r))??t.find(a=>Lt[a].title.toLowerCase()===r.replace(/-/g," "))??null}function vf(n){return(new DOMParser().parseFromString(Lt?.[n]?.content??"","text/html").documentElement.textContent??"").replace(/\\s+/g," ").trim().slice(0,400)}function Zd(n){try{let e=new URL(n,window.location.href);return e.origin===window.location.origin?io(decodeURIComponent(e.pathname)):null}catch{return null}}var Qd=/\\[\\[([^\\]|#]+)(?:#[^\\]|]*)?(?:\\|([^\\]]+))?\\]\\]|(https?:\\/\\/[^\\s<\\u200b]+[^\\s<\\u200b.,;:!?)\\]\'"])/g;function wf(n){let e=[];for(let s of n.matchAll(Qd)){let r=s[1]?io(s[1]):Zd(s[3]);r&&!e.includes(r)&&e.push(r)}return e}function em(n){let{panel:e,side:s,href:r}=n,t={room:"",timeline:"",view:"chat",forumQuery:"",forumSort:"top",itemReply:"",itemEdit:"",itemDrafts:new Map,itemFolded:new Set,commentSort:"top",itemError:"",peopleMore:!1,picker:!1,pickerQuery:"",draft:"",replyTo:"",adding:"",addDraft:"",sendError:"",files:[],cleared:null,away:!1,asideOpen:!1,moreFor:"",copied:"",confirmDelete:"",editing:"",stash:null,jump:null,renaming:"",descOpen:!1,roomMenu:"",search:null,select:null},a=()=>[...p.rooms.values()].filter(o=>!o.parent||!p.rooms.has(o.parent)),c=o=>[...p.rooms.values()].filter(i=>i.parent===o.id).sort((i,l)=>l.latest-i.latest),u=o=>[o,...c(o)],h=(o,i=o)=>p.users.get(o)?.name??i,b=o=>[o,...c(o)].flatMap(i=>p.messages.get(i.id)??[]).sort((i,l)=>i.at-l.at),E=null,$="",M=new Set,x=["pin","order"],k=new Map,D=()=>`gsn-chat-inquiries:${p.server||kt().url}`,V=()=>{let o=D(),i=k.get(o);if(!i){i=new Set;try{let l=JSON.parse(localStorage.getItem(o)??"[]");if(Array.isArray(l))for(let m of l)typeof m=="string"&&(m.startsWith("pin:")||m.startsWith("order:"))&&i.add(m)}catch{}k.set(o,i)}return i},I=(o,i)=>{let l=c(o),m=new Map(l.map(P=>[`pin:${P.id}`,P])),f=[...i].flatMap(P=>{let de=m.get(P);return de?[de]:[]}),d=l.filter(P=>!i.has(`pin:${P.id}`)),g=new Map([...i].map((P,de)=>[P,de])),w=X.get(Y(o.id))??[],j=pe(),q=Number.MAX_SAFE_INTEGER,C=(P,de)=>{let ye=P.indexOf(de);return ye<0?q:ye},O=new Map(l.map((P,de)=>[P.id,de]));return d.sort((P,de)=>(g.get(`order:${P.id}`)??q)-(g.get(`order:${de.id}`)??q)||C(w,P.id)-C(w,de.id)||C(j,P.id)-C(j,de.id)||O.get(P.id)-O.get(de.id)),{pin:f,order:d}},Y=o=>`${D()}\n${o}`,S=()=>`gsn-chat-recent:${p.server||kt().url}`,_=null,pe=()=>{let o=S();if(_?.key!==o){let i=[];try{let l=JSON.parse(localStorage.getItem(o)??"[]");Array.isArray(l)&&(i=l.filter(m=>typeof m=="string"))}catch{}_={key:o,ids:i}}return _.ids},X=new Map,Te=o=>{let i=c(o),l=new Set(i.map(j=>j.id)),m=pe(),f=j=>{let q=m.indexOf(j);return q<0?Number.MAX_SAFE_INTEGER:q},d=i.map((j,q)=>({id:j.id,i:q})).sort((j,q)=>f(j.id)-f(q.id)||j.i-q.i).map(({id:j})=>j),g=Y(o.id),w=(X.get(g)??[]).filter(j=>l.has(j));w.length?l.has(t.timeline)&&!w.includes(t.timeline)&&(w=[t.timeline,...w]):w=d.slice(0,zi),w=[...w,...d.filter(j=>!w.includes(j))].slice(0,zi),X.set(g,w)},Se=o=>{let i=pe();if(i[0]===o)return;let l=[o,...i.filter(m=>m!==o)].slice(0,50);_={key:S(),ids:l};try{localStorage.setItem(S(),JSON.stringify(l))}catch{}},ce="",U=()=>{let o=ce?p.rooms.get(ce):void 0;if(o){ce="";let d=o.parent&&p.rooms.has(o.parent)?o.parent:o.id;t.room!==d&&(t.forumQuery=""),t.room=d,M.delete(Y(t.room)),t.timeline=o.id}let i=t.jump?p.rooms.get(t.jump.room):void 0;i&&t.timeline!==i.id&&(t.room=i.parent&&p.rooms.has(i.parent)?i.parent:i.id,M.delete(Y(t.room)),t.timeline=i.id);let l=a(),m=p.rooms.get(t.room);if((!m||m.parent)&&(m=l.find(d=>d.joined)??l[0],t.room=m?.id??"",t.timeline=""),!m)return;p.loadThreads(m.id),t.view==="forum"&&p.loadTallies(c(m).map(d=>d.id)),u(m).some(d=>d.id===t.timeline)||(t.timeline=m.id),t.view==="item"&&t.timeline===m.id&&(t.view="forum"),t.view==="item"&&p.loadTallies([t.timeline]),p.setActive(t.view==="chat"||t.view==="item"?t.timeline:""),L()},L=()=>{if(ce||t.jump||!t.timeline)return;let o=t.view==="chat"?`#r/${encodeURIComponent(t.timeline)}`:t.view==="item"?`#item/${encodeURIComponent(t.timeline)}`:`#${t.view}/${encodeURIComponent(t.room)}`;window.location.hash!==o&&window.history.replaceState(window.history.state,"",o)},F=o=>o?\'<span class="gsn-cm-unread-dot"><span class="gsn-sr">Unread messages</span></span>\':"",A=(o,i)=>o.unread+(i?0:c(o).reduce((l,m)=>l+m.unread,0)),te=o=>o?`<span class="gsn-cm-inquiry-unread" aria-label="${o} unread messages">${o>99?"99+":o}</span>`:"",R=()=>{if(!n.me)return;let o=p.me,{label:i,dot:l}=Ii(),m=o?.name||kt().name||"Guest";n.me.innerHTML=`\n      <button type="button" class="gsn-cm-me" data-cm="settings" aria-haspopup="dialog" title="Preferences">\n        <span class="gsn-cm-me-av">${Jn({id:o?.id??m,name:m,avatar:o?.avatar})}<span class="gsn-cm-dot ${l}"></span></span>\n        <span class="gsn-cm-me-text"><b>${y(m)}</b><small>${y(i)}</small></span>\n        ${ae("gear")}\n        <span class="gsn-sr">Preferences</span>\n      </button>`},G=()=>{let o=p.rooms.get(t.room),i=V(),l=C=>{let O=C==="room"?"Room":"Inquiry";return t.adding===C?`<form class="gsn-cm-adder" data-cm-form="add"><input name="title" placeholder="${O} title" aria-label="New ${O.toLowerCase()} title" value="${y(t.addDraft)}" maxlength="${nn}" /></form>`:""},m=C=>{let O=c(C);O.some(N=>N.id===t.timeline)&&Se(t.timeline),O.some(N=>i.has(`pin:${N.id}`)||i.has(`order:${N.id}`))||Te(C);let de=I(C,i),ye=x.flatMap(N=>de[N]),He=ye.findIndex(N=>N.id===t.timeline),ee=He>=de.pin.length,se=Math.max(zi,de.pin.length+Number(ee));if(de.pin.length&&He>0){let[N]=ye.splice(He,1);ye.unshift(N)}let Ee=ye.slice(0,se),qe=ye.slice(se).reduce((N,Z)=>N+Z.unread,0);return`<div class="gsn-cm-room-contents">\n        ${st()?"":l("thread")}\n        <ul class="gsn-cm-inquiries">${Ee.map(N=>`<li>\n          <button type="button" class="gsn-cm-item${N.id===t.timeline?" on":""}" data-cm-thread="${y(N.id)}" aria-current="${N.id===t.timeline}">\n            <span class="gsn-cm-inquiry-mark" aria-hidden="true"></span>\n            <span class="gsn-cm-name">${ge(N.title)}</span>${te(N.unread)}\n          </button></li>`).join("")}</ul>\n        <button type="button" class="gsn-cm-inquiry-action" data-cm="inquiry-index" aria-haspopup="dialog">All ${ye.length} ${ye.length===1?"inquiry":"inquiries"} <span aria-hidden="true">\\u2192</span>${te(qe)}</button>\n      </div>`},f=C=>{let O=C.id===o?.id,P=O&&!M.has(Y(C.id)),de=`gsn-room-inquiries-${encodeURIComponent(C.id)}`;return`<li class="gsn-cm-room${O?" active":""}">\n        <div class="gsn-cm-room-row${t.timeline===C.id?" on":""}">\n          <button type="button" class="gsn-cm-room-toggle" data-cm="toggle-room" data-room="${y(C.id)}" aria-label="${P?"Collapse":"Expand"} ${y(C.title)}" aria-expanded="${P}"${O?` aria-controls="${de}"`:""}>${ae("chevron")}</button>\n          <button type="button" class="gsn-cm-item" data-cm-room="${y(C.id)}" aria-current="${t.timeline===C.id}"><span class="gsn-cm-name">${ge(C.title)}</span>${to(C.id)?`<span class="gsn-cm-muted" title="Muted">${ae("bellOff")}</span>`:""}<span class="gsn-cm-room-unread">${F(A(C,P))}</span></button>\n          ${st()?"":`<button type="button" class="gsn-cm-add" data-cm-add="thread" data-room="${y(C.id)}" aria-label="New inquiry in ${y(C.title)}" title="New inquiry" aria-expanded="${P&&t.adding==="thread"}">${ae("plus")}</button>`}\n        </div>\n        ${O?`<div id="${de}" class="gsn-cm-room-reveal" data-open="${P}"${P?"":" inert"}><div class="gsn-cm-room-reveal-clip">${m(C)}</div></div>`:""}\n      </li>`},d=C=>`<li><button type="button" class="gsn-cm-item away${C.id===o?.id?" on":""}" data-cm-room="${y(C.id)}" title="Open ${y(C.title)}"><span class="gsn-cm-name">${ge(C.title)}<small>${C.members.size} member${C.members.size===1?"":"s"}</small></span></button></li>`,g=a(),w=g.filter(C=>C.joined&&!C.private),j=g.filter(C=>C.joined&&C.private),q=g.filter(C=>!C.joined&&C.id!==o?.id);o&&!o.joined&&w.push(o),s.innerHTML=`\n      <section class="gsn-cm-sec">\n        <header>\n          <h3>Rooms</h3>\n          ${st()?"":`<button type="button" class="gsn-cm-add" data-cm-add="room" aria-label="New room" title="New room">${ae("plus")}</button>`}\n        </header>\n        ${l("room")}\n        <ul class="gsn-cm-rooms">${w.map(f).join("")||\'<li class="gsn-cm-quiet">No rooms yet.</li>\'}</ul>\n      </section>\n      ${j.length?`<section class="gsn-cm-sec"><header><h3>Private</h3></header><ul class="gsn-cm-rooms">${j.map(f).join("")}</ul></section>`:""}\n      ${q.length?`<section class="gsn-cm-sec"><header><h3>Other rooms</h3></header><ul class="gsn-cm-rooms">${q.map(d).join("")}</ul></section>`:""}`},he=(o,i,l)=>{let m=i.closest(".gsn-cm-room"),f=m?.querySelector(".gsn-cm-room-reveal");if(!f)return;f.dataset.open=String(l),f.inert=!l,i.setAttribute("aria-expanded",String(l)),i.setAttribute("aria-label",`${l?"Collapse":"Expand"} ${o.title}`);let d=m?.querySelector(".gsn-cm-room-unread");d&&(d.innerHTML=F(A(o,l))),!l&&t.adding==="thread"&&(t.adding="",t.addDraft="",f.querySelector(".gsn-cm-adder")?.remove(),m?.querySelector(\'[data-cm-add="thread"]\')?.setAttribute("aria-expanded","false"))},fe=o=>`\n    <a class="gsn-cm-card" href="${y(r(o))}">\n      ${ae("doc")}\n      <span><b>${y(Lt?.[o]?.title??o)}</b><small>${y(vf(o))}</small></span>\n      ${ae("out")}\n    </a>`,ve="https://github.com/graphsociety/content",Re=o=>{let i=o.split("#")[0].trim(),l=i.toLowerCase().replace(/^\\/+|\\/+$/g,"").replace(/\\.md$/,"").replace(/\\s+/g,"-")+".md",m=`${ve}/new/main?filename=${encodeURIComponent(l)}`;return`\n    <div class="gsn-cm-card missing">\n      ${ae("doc")}\n      <span><b>${y(i)}</b><small>This note doesn\'t exist yet.</small></span>\n      <a class="gsn-cm-card-act" href="${y(m)}" target="_blank" rel="noopener noreferrer" title="Write ${y(l)} in graphsociety/content">Create it${ae("plus")}</a>\n    </div>`},Ye=(o,i=!1)=>{let l=/\\/(?:chat|communications)(?:\\.html)?\\/?#(?:m\\/([^/\\s]+)\\/([^/\\s]+)|r\\/([^/\\s]+))$/.exec(o);if(!l)return"";let m="",f="";try{m=decodeURIComponent(l[1]??l[3]),f=l[2]?decodeURIComponent(l[2]):""}catch{return""}let d=p.rooms.get(m),g=d?.parent?p.rooms.get(d.parent):void 0,j=d?g?`${ae("hash")}<span>${y(g.title)}</span><span class="gsn-cm-ml-sep" aria-hidden="true">\\u203A</span>${ae("thread")}<span>${y(d.title)}</span>`:`${ae("hash")}<span>${y(d.title)}</span>`:`${ae("hash")}<span>unknown room</span>`,q=f?p.findMessage(f):void 0,C=f?q?`${h(q.from.id,q.from.name)}: ${q.text.replace(/\\s+/g," ").slice(0,120)}`:"Jump to message":d?`Go to ${g?`${g.title} \\u203A ${d.title}`:d.title}`:"Go to room",O=f?`${j}<span class="gsn-cm-ml-msg" aria-label="message">${ae("replyTo")}</span>`:j;if(i)return`<span class="gsn-cm-msglink" contenteditable="false" data-cm-editor-atom="${y(o)}" title="${y(C)}">${O}</span>`;let P=f?`${r("chat")}#m/${encodeURIComponent(m)}/${encodeURIComponent(f)}`:`${r("chat")}#r/${encodeURIComponent(m)}`;return`<a class="gsn-cm-msglink" href="${y(P)}" data-cm-goto="${y(m)}"${f?` data-id="${y(f)}"`:""} title="${y(C)}">${O}</a>`},Ge=o=>{let i=o.embeds[0];if(!i)return"";if(i.kind==="terminal")return`<span class="gsn-cm-quote-embed">${ae("terminal")}${y(i.title||"Terminal")}<span class="gsn-cm-quote-meta">${oo(i,!!i.url&&De(i.url))}</span></span>`;let l=i.og?.title||i.title;return l?y(l):"<i>Attachment</i>"},Qe=(o,i=90)=>{let l=o.replace(/\\s+/g," ").trim(),m="",f=i,d=0;for(let g of l.matchAll(/\\[\\[([^\\]|]+)(?:\\|([^\\]]+))?\\]\\]|https?:\\/\\/[^\\s\\u200b]+/g)){if(f<=0)break;let w=l.slice(d,g.index);if(m+=ge(w.slice(0,f)),f-=w.length,d=g.index+g[0].length,f<=0)break;if(g[1]){let q=(g[2]??g[1]).slice(0,f),C=O=>`<span class="gsn-cm-wiki-mark">${O}</span>`;m+=Lt===null||io(g[1])?`<span class="gsn-cm-wiki">${C("[[")}${y(q)}${C("]]")}</span>`:`<span class="gsn-cm-broken">${y(`[[${q}]]`)}</span>`,f-=q.length+4;continue}let j=Ye(g[0]);m+=j||y(g[0].slice(0,f)),f-=j?12:g[0].length}return f>0&&(m+=ge(l.slice(d).slice(0,f))),m},at=(o,i=!1)=>{let l=p.emoji.get(o);if(!l)return null;let m=l.staticUrl&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,f=l.width&&l.height?` style="aspect-ratio:${l.width}/${l.height}"`:"",d=i?` contenteditable="false" data-cm-editor-emoji="${y(o)}"`:"";return`<img class="gsn-cm-ce" src="${y(m?l.staticUrl:l.url)}" alt="${y(o)}" title="${y(l.alt??o)}" loading="lazy" referrerpolicy="no-referrer" draggable="false"${f}${d} />`};Mi((o,i)=>at(o,i==="edit")),$c(o=>Ye(o,!0)||null),xi(o=>{let i=p.users.get(o);return i?{name:i.name,me:i.id===p.me?.id}:null});let Ot=o=>at(o)??y(o),ge=o=>o.split(/(:[A-Za-z0-9_+-]+:)/).map((i,l)=>l%2?Ot(i):y(i)).join(""),Ne=o=>{let i=[],l=[],m=({wiki:d,raw:g,url:w})=>{if(d){let C=io(d);if(!C&&Lt){let P=d.split("#")[0].trim().toLowerCase();P&&!l.some(de=>de.split("#")[0].trim().toLowerCase()===P)&&l.push(d)}if(!C)return`<span class="gsn-cm-broken">${y(g)}</span>`;i.includes(C)||i.push(C);let O=P=>`<span class="gsn-cm-wiki-mark">${P}</span>`;return`<a class="gsn-cm-wiki" href="${y(r(C))}">${O("[[")}${y(g.slice(2,-2))}${O("]]")}</a>`}let j=Ye(w);if(j)return j;let q=Zd(w);return q&&!i.includes(q)&&i.push(q),q?`<a href="${y(r(q))}">${y(Lt?.[q]?.title??w)}</a>`:`<a href="${y(w)}" target="_blank" rel="noopener noreferrer">${y(w)}</a>`};return{html:xc(o).map(d=>Sc(d,m)).join(""),cards:i.map(fe).join("")+l.map(Re).join("")}},ke=(o,i)=>{let{html:l,cards:m}=Ne(o);return`<div class="gsn-cm-text">${i?Ce(l,i):l}</div>${m}`},T=o=>{try{let i=new URL(o,window.location.href),l=p.server?new URL(p.server.replace(/^ws/,"http")):null;return i.host===window.location.host||!!l&&i.host===l.host}catch{return!1}},K=o=>{let i;try{i=new URL(o)}catch{return null}let l=i.hostname.replace(/^(www|m|music)\\./,""),m="";if(l==="youtu.be"?m=i.pathname.slice(1).split("/")[0]:(l==="youtube.com"||l==="youtube-nocookie.com")&&(i.pathname==="/watch"?m=i.searchParams.get("v")??"":m=/^\\/(?:shorts|live|embed)\\/([^/]+)/.exec(i.pathname)?.[1]??""),!/^[\\w-]{11}$/.test(m))return null;let f=i.searchParams.get("t")??i.searchParams.get("start")??"",d=/^(?:(\\d+)h)?(?:(\\d+)m)?(?:(\\d+)s?)?$/.exec(f),g=d?Number(d[1]??0)*3600+Number(d[2]??0)*60+Number(d[3]??0):0;return{id:m,start:g}},Me=o=>{let i=new Set,l=[];for(let[m]of o.matchAll(/https?:\\/\\/[^\\s<>()\\]\\u200b]+/g)){let f=K(m);f&&!i.has(f.id)&&(i.add(f.id),l.push(f))}return l},Ae=new Map,Ke=o=>{if(Ae.has(o))return;Ae.set(o,null);let i=`https://www.youtube.com/watch?v=${o}`;fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(i)}`).then(l=>l.ok?l.json():null).then(l=>{!l||typeof l.title!="string"||(Ae.set(o,{title:l.title,author:typeof l.author_name=="string"?l.author_name:"",authorUrl:typeof l.author_url=="string"?l.author_url:""}),_t())}).catch(()=>{})},re=(o,i)=>{Ke(o.id);let l=Ae.get(o.id),m=`https://www.youtube.com/watch?v=${y(o.id)}${o.start?`&amp;t=${o.start}s`:""}`,f=l?.title??i??"";return`<div class="gsn-cm-yt">\n      <small>YouTube</small>\n      ${l?.author?l.authorUrl?`<a class="gsn-cm-yt-author" href="${y(l.authorUrl)}" target="_blank" rel="noopener noreferrer">${y(l.author)}</a>`:`<span class="gsn-cm-yt-author">${y(l.author)}</span>`:""}\n      ${f?`<a class="gsn-cm-yt-title" href="${m}" target="_blank" rel="noopener noreferrer">${y(f)}</a>`:""}\n      <div class="gsn-cm-yt-frame">\n        <img src="https://i.ytimg.com/vi/${y(o.id)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer" />\n        <span class="gsn-cm-yt-btns">\n          <button type="button" data-cm-yt="${y(o.id)}" data-start="${o.start}" aria-label="Play${f?` ${y(f)}`:" the video"}" title="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button>\n          <a href="${m}" target="_blank" rel="noopener noreferrer" aria-label="Open on YouTube" title="Open on YouTube">${ae("out")}</a>\n        </span>\n      </div>\n    </div>`},ze=o=>{let i=o.closest(".gsn-cm-yt-frame");if(!i)return;let l=new URLSearchParams({autoplay:"1",rel:"0"}),m=Number(o.dataset.start);m>0&&l.set("start",String(m));let f=document.createElement("iframe");f.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(o.dataset.cmYt)}?${l}`,f.title="YouTube video",f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen",f.allowFullscreen=!0,f.referrerPolicy="strict-origin-when-cross-origin",i.classList.add("playing"),i.replaceChildren(f)},We=(o,{showImage:i=!0}={})=>{let l=o.og,m=l.site;if(!m)try{m=new URL(o.url).hostname.replace(/^www\\./,"")}catch{}let f;i&&(o.imagePreview?.startsWith("blob:")?f={...o.image,url:o.imagePreview}:o.image&&T(o.image.url)&&(f=o.image));let d=o.color&&/^#[\\da-f]{6}$/i.test(o.color)?o.color:void 0;return`<a class="gsn-cm-og${f?" has-img":""}"${d?` style="--gsn-og-color:${d}"`:""} href="${y(o.url)}" target="_blank" rel="noopener noreferrer">\n      <span class="gsn-cm-og-text">\n        ${m?`<small>${y(m)}</small>`:""}\n        ${l.title?`<b>${y(l.title)}</b>`:""}\n        ${l.description?`<span class="gsn-cm-og-desc">${y(l.description)}</span>`:""}\n      </span>\n      ${f?`<img src="${y(f.url)}" alt="${y(f.alt??"")}"${f.width&&f.height?` width="${f.width}" height="${f.height}"`:""} loading="lazy" referrerpolicy="no-referrer" />`:""}\n    </a>`},Ze=o=>{let i=Me(o.embeds.filter(q=>q.kind==="link").map(q=>q.url??"").join(`\n`)),l=new Set(i.map(q=>q.id)),m=o.embeds.filter(q=>!q.previewImage&&!(q.kind!=="upload"&&q.url&&l.has(K(q.url)?.id??""))),f=q=>o.embeds.find(C=>C.url&&K(C.url)?.id===q)?.og?.title,d=p.me?.id,g=!st()&&!!d&&o.from.id===d&&!o.notice,w=(q,C)=>`<div class="gsn-cm-embed">${q}${g&&C?`<button type="button" class="gsn-cm-embed-x" data-cm-embed-remove="${y(o.id)}" data-embed="${y(C)}" aria-label="Remove embed" data-tip="Remove embed">${ae("close")}</button>`:""}</div>`,j=i.map(q=>w(re(q,f(q.id)),o.embeds.find(C=>C.kind==="link"&&C.url&&K(C.url)?.id===q.id)?.id)).join("")+m.map(q=>w(we(q,o),q.url?q.id:void 0)).join("");return j?`<div class="gsn-cm-embeds">${j}</div>`:""},De=o=>{try{return!!p.server&&new URL(o).host===new URL(p.server.replace(/^ws/,"http")).host}catch{return!1}},wt=(o,i)=>{let l=o.querySelector(".gsn-cm-term-scroll"),m=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(!l||m){o.classList.toggle("closed",i),i&&o.scrollIntoView({block:"nearest"});return}let f=l.getBoundingClientRect().height;for(let w of l.getAnimations())w.cancel();o.classList.remove("closed");let d=i?0:l.getBoundingClientRect().height,g=l.animate([{height:`${f}px`},{height:`${d}px`}],{duration:Math.min(320,140+Math.abs(d-f)*.3),easing:"cubic-bezier(0.22, 1, 0.36, 1)"});l.style.overflow="hidden",g.onfinish=()=>{l.style.overflow="",i&&(o.classList.add("closed"),o.scrollIntoView({block:"nearest",behavior:"smooth"}))}},z=new Set,ne=(o,i)=>{let l=`${i.id}:${o.id}`,m=oo(o,!!o.url&&De(o.url)),f=z.has(l);return`<div class="gsn-cm-term${m==="Live"?" live":""}${f?" closed":""}">\n      <header><button type="button" class="gsn-cm-term-fold" data-cm-term="fold" data-key="${y(l)}" aria-expanded="${!f}" aria-label="${f?"Show the output":"Hide the output"}" title="${f?"Show the output":"Hide the output"}">${ae("chevron")}</button><b>${y(o.title||"Terminal")}</b><span class="gsn-cm-term-status" data-term-status="${y(l)}">${m}</span><button type="button" data-cm-term="copy" data-key="${y(l)}" aria-label="Copy the output" title="Copy">${ae("copy")}</button><button type="button" data-cm-term="expand" data-key="${y(l)}" data-title="${y(o.title)}" aria-label="Show full screen" title="Expand">${ae("expand")}</button></header>\n      <div class="gsn-cm-term-scroll"><div class="gsn-cm-term-screen" data-term-key="${y(l)}"></div></div>\n    </div>`},we=(o,i)=>{if(o.kind==="terminal")return ne(o,i);if(o.kind==="link"&&o.url){let l=!o.og?.description||!o.image||!o.color?On.get(p.server,o.url):void 0;return We({...o,color:o.color??l?.color,image:o.image??l?.image,imagePreview:o.imageEmbedId?void 0:l?.imagePreview,og:{title:o.title,...o.og,...l?.og}})}if(o.kind!=="upload"&&o.url&&o.og)return We(o);if(!o.url)return`<div class="gsn-cm-file pending">${ae("clip")}<span>Uploading ${y(o.title)}\\u2026</span></div>`;if(o.image){let l=o.image.width??320,m=o.image.height??200;return`<a class="gsn-cm-shot" href="${y(o.url)}" target="_blank" rel="noopener noreferrer" title="${y(o.title)}"><img src="${y(o.image.url)}" alt="${y(o.image.alt??o.title)}" width="${l}" height="${m}" loading="lazy" referrerpolicy="no-referrer" style="aspect-ratio:${l}/${m};width:min(100%, ${Math.min(l,Math.round(320*l/m))}px)" /></a>`}return`<a class="gsn-cm-file${Gd(o.title)?" pdf":""}" href="${y(o.url)}" target="_blank" rel="noopener noreferrer">${Ud(o.title)}<span>${y(o.title)}</span>${ae("out")}</a>`},oe=o=>`<button type="button" class="gsn-cm-thread-chip" data-cm-thread="${y(o.id)}" title="Open the thread ${y(o.title)}"><span class="gsn-cm-thread-arrow" aria-hidden="true">\\u21B3</span><b>${ge(o.title)}</b>${o.unread?`<span class="gsn-cm-thread-new">${o.unread} new</span>`:""}<time>${y(ff(o.latest)||"")}</time></button>`,Oe=o=>{let i=new Date(o),l=new Date,m=new Date;return m.setDate(l.getDate()-1),i.toDateString()===l.toDateString()?"Today":i.toDateString()===m.toDateString()?"Yesterday":i.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric",...i.getFullYear()===l.getFullYear()?{}:{year:"numeric"}})},je=o=>{let i=[...new Map(o.map(l=>[l.id,l])).values()].map(l=>{let m=p.users.get(l.id)?.name??l.name;return`<b>${y(m)}</b>${m!==l.id?` <span>(@${y(l.id)})</span>`:""}`});if(i.length>Wi){let l=[...new Map(o.map(m=>[m.id,m])).values()].slice(Wi-1).map(m=>p.users.get(m.id)?.name??m.name);return`${i.slice(0,Wi-1).join(", ")} and <abbr title="${y(l.join(", "))}">${l.length} others</abbr>`}return i.length>1?`${i.slice(0,-1).join(", ")} and ${i.at(-1)}`:i[0]},ie=o=>{let i=new Map;for(let d of o){for(let g of d.joined){let w=i.get(g.id);i.set(g.id,{who:g,first:w?w.first:!0,last:!0})}for(let g of d.left){let w=i.get(g.id);i.set(g.id,{who:g,first:w?w.first:!1,last:!1})}}let l=[...i.values()].filter(d=>d.last&&d.first).map(d=>d.who),m=[...i.values()].filter(d=>!d.last&&!d.first).map(d=>d.who);return!l.length&&!m.length?"":`<p class="gsn-cm-event">${[l.length?`${je(l)} joined`:"",m.length?`${je(m)} left`:""].filter(Boolean).join(" \\xB7 ")}</p>`},et=(o,i)=>{let l=p.frontier(o),m=i.filter(ee=>ee.at>l),f=(p.memberEvents.get(o)??[]).filter(ee=>ee.log>l),d=p.rooms.get(o),g=new Set(m.map(ee=>ee.id)),w=new Map,j=[];for(let ee of d&&!d.parent?c(d):[])ee.root&&g.has(ee.root)?w.set(ee.root,[...w.get(ee.root)??[],ee]):(!ee.root||!i.some(se=>se.id===ee.root))&&j.push(ee);let q=ee=>Number(ee.id)>1e12?Number(ee.id):ee.latest,C=[...m.map(ee=>({at:ee.at,msg:ee})),...f.map(ee=>({at:ee.log,event:ee})),...j.filter(ee=>q(ee)>l).map(ee=>({at:q(ee),thread:ee}))].sort((ee,se)=>ee.at-se.at),O="",P="",de=[],ye=null,He=()=>{let ee=de.length?ie(de):"";ee&&(O+=ee,ye=null),de=[]};for(let ee of C){let se=new Date(ee.at).toDateString();if(se!==P&&(He(),P=se,ye=null,O+=`<p class="gsn-cm-day"><span>${y(Oe(ee.at))}</span></p>`),ee.event)de.push(ee.event);else if(ee.thread)He(),O+=`<div class="gsn-cm-threadline">${oe(ee.thread)}</div>`,ye=null;else{He();let Ee=ee.msg,qe=!!ye&&ye.from.id===Ee.from.id&&!Ee.replyTo&&Ee.at-ye.at<Nd;O+=H(Ee,qe),ye=Ee;let N=w.get(Ee.id);N&&(O+=`<div class="gsn-cm-threadline">${N.map(oe).join("")}</div>`,ye=null)}}return He(),O},xe=()=>`gsn-chat-reactions:${JSON.stringify([p.server,p.me?.id])}`,be=o=>{let i=p.emoji.get(o);return i?!i.hidden:!o.startsWith(":")},Le=(o,i)=>{if(!i)return;let l=xe();p.toggleReaction(o,i).then(m=>{m&&(md(l,i),_t())}).catch(En)},_e=(o,i)=>{let l=o.reactions.get(i)??[];return`<div class="gsn-cm-react-shortcuts" role="group" aria-label="Frequent reactions">${dd(xe(),be).map(f=>{let d=`React with ${p.emoji.get(f)?.alt??f}`;return`<button type="button" data-cm-react="${y(o.id)}" data-emoji="${y(f)}" aria-pressed="${l.includes(f)}" aria-label="${y(d)}" data-tip="${y(d)}">${Ot(f)}</button>`}).join("")}</div>`},Ue=(o,i,l,m)=>`<button type="button" role="menuitem" class="gsn-cm-act-icon" ${l} aria-label="${y(o)}" data-tip="${y(o)}">${ae(i,m)}</button>`,Pe=o=>{if(o.notice)return"";let i=p.me?.id??"",l=`Reply to ${h(o.from.id,o.from.name)}`;return t.moreFor===o.id?`<div class="gsn-cm-acts open" role="menu" aria-label="Message actions">\n        ${st()?"":`${Ue("Add reaction","addReaction",`data-cm-react-open="${y(o.id)}" aria-haspopup="dialog"`,`${o.id}-menu`)}\n        ${Ue("Start thread","threadFrom",`data-cm-thread-from="${y(o.id)}"`)}`}\n        ${Ue("Select messages","selectMessages",`data-cm-pick-from="${y(o.id)}"`)}\n        ${o.text?Ue(t.copied===`text:${o.id}`?"Copied":"Copy text","copyText",`data-cm-copy="${y(o.id)}"`):""}\n        ${Ue(t.copied===`link:${o.id}`?"Copied":"Copy link","copyLink",`data-cm-link="${y(o.id)}"`)}\n        ${!st()&&i&&o.from.id===i&&o.text?Ue("Edit message","editMessage",`data-cm-edit="${y(o.id)}"`):""}\n        ${!st()&&i&&o.from.id===i?t.confirmDelete===o.id?`<button type="button" role="menuitem" class="danger confirm" data-cm-delete="${y(o.id)}" aria-label="Confirm delete?" data-tip="Confirm delete?">Yes</button>`:Ue("Delete","trash",`data-cm-delete="${y(o.id)}"`).replace(\'class="gsn-cm-act-icon"\',\'class="gsn-cm-act-icon danger"\'):""}\n        ${st()?"":Ue(l,"replyTo",`data-cm-reply="${y(o.id)}"`)}\n      </div>`:st()?`<div class="gsn-cm-acts" role="toolbar" aria-label="Message actions">\n        <button type="button" data-cm-more="${y(o.id)}" aria-label="More actions" aria-haspopup="menu" aria-expanded="false" data-tip="More">${ae("more")}</button>\n      </div>`:`<div class="gsn-cm-acts" role="toolbar" aria-label="Message actions">\n        ${_e(o,i)}\n        <button type="button" class="gsn-cm-add-reaction" data-cm-react-open="${y(o.id)}" aria-haspopup="dialog" aria-label="Add reaction" data-tip="Add reaction">${ae("addReaction",`${o.id}-bar`)}</button>\n        <button type="button" class="gsn-cm-act-icon" data-cm-reply="${y(o.id)}" aria-label="${y(l)}" data-tip="${y(l)}">${ae("replyTo")}</button>\n        <button type="button" class="gsn-cm-act-icon" data-cm-thread-from="${y(o.id)}" aria-label="Create thread" data-tip="Create thread">${ae("threadFrom")}</button>\n        <button type="button" data-cm-more="${y(o.id)}" aria-label="More actions" aria-haspopup="menu" aria-expanded="false" data-tip="More">${ae("more")}</button>\n      </div>`},Ve=o=>{let i=e.querySelector(`[data-msg="${CSS.escape(o)}"] > .gsn-cm-acts`),l=p.findMessage(o);if(!i||!l)return Ie();i.parentElement&&os.delete(i.parentElement),i.outerHTML=Pe(l)},Ce=(o,i)=>{if(!i.edited)return o;let l=\'<span class="gsn-cm-edited" title="Edited">(edited)</span>\';return/<\\/p>$/.test(o)?o.replace(/<\\/p>$/,` ${l}</p>`):`${o}${l}`},Fe=o=>{let i=p.findMessage(o);!i||i.from.id!==p.me?.id||!i.text||(t.editing||(t.stash={draft:t.draft,replyTo:t.replyTo}),t.editing=o,t.draft=i.text,t.replyTo="",t.sendError="",Fr(),nt(),lt())},v=()=>{t.editing&&(t.editing="",t.draft=t.stash?.draft??"",t.replyTo=t.stash?.replyTo??"",t.stash=null,t.sendError="",Fr())},H=(o,i=!1)=>{if(o.notice)return`\n    <article class="gsn-cm-msg notice" data-msg="${y(o.id)}">\n      <header><b>System message to you</b><span class="gsn-cm-notice-end"><time datetime="${new Date(o.at).toISOString()}">${y(vr(o.at))}</time><button type="button" class="gsn-cm-notice-dismiss" data-cm-notice-dismiss="${y(o.id)}" aria-label="Dismiss system message" title="Dismiss">${ae("close")}</button></span></header>\n      ${o.text?ke(o.text):""}\n      <footer class="gsn-cm-notice-foot">${ae("eye")}<span>Only you can see this</span><span aria-hidden="true">\\xB7</span><button type="button" data-cm-notice-dismiss="${y(o.id)}">Dismiss message</button></footer>\n    </article>`;let l=p.me?.id??"",m=new Map;for(let w of o.reactions.values())for(let j of w)m.set(j,(m.get(j)??0)+1);let f=o.reactions.get(l)??[],d=o.replyTo?p.findMessage(o.replyTo):void 0,g=h(o.from.id,o.from.name);return`\n    <article class="gsn-cm-msg${i?" cont":""}${o.notice?" notice":""}${Sm(o.text)?" mentions-me":""}${t.editing===o.id?" editing":""}" data-msg="${y(o.id)}">\n      ${i?`<time class="gsn-cm-gutter" datetime="${new Date(o.at).toISOString()}">${y(vr(o.at).replace(/\\s?[AP]M$/i,""))}</time>`:Jn({id:o.from.id,name:g,avatar:p.users.get(o.from.id)?.avatar})}\n      <div class="gsn-cm-msg-main">\n        ${d?`<p class="gsn-cm-quote" data-cm-goto="${y(d.room)}" data-id="${y(d.id)}" title="Go to the message">${Jn({id:d.from.id,name:h(d.from.id,d.from.name),avatar:p.users.get(d.from.id)?.avatar},"sm")}<b>${y(h(d.from.id,d.from.name))}</b><span class="gsn-cm-quote-text">${Qe(d.text)||Ge(d)}</span></p>`:""}\n        ${i?"":`<header><b>${y(g)}</b>${Hr(o.from.id)}${g!==o.from.id&&o.from.id&&!o.from.id.startsWith("~")?`<span class="gsn-cm-handle">@${y(o.from.id)}</span>`:""}<time datetime="${new Date(o.at).toISOString()}">${y(vr(o.at))}</time></header>`}\n        ${o.text?ke(o.text,o):""}\n        ${Ze(o)}\n        ${m.size?`<p class="gsn-cm-reacts">${[...m].map(([w,j])=>`<button type="button" class="${f.includes(w)?"on":""}" data-cm-react="${y(o.id)}" data-emoji="${y(w)}" aria-pressed="${f.includes(w)}"${st()?\' aria-disabled="true"\':""} aria-label="${y(p.emoji.get(w)?.alt??w)} ${j}"><span class="gsn-cm-e">${Ot(w)}</span>${j}</button>`).join("")}${st()?"":`<button type="button" class="gsn-cm-react-add" data-cm-react-open="${y(o.id)}" aria-haspopup="dialog" aria-label="Add reaction" title="Add reaction">${ae("addReaction",`${o.id}-reacts`)}</button>`}</p>`:""}\n      </div>\n      ${Pe(o)}\n    </article>`},B=()=>{if(!t.picker)return"";let o=t.pickerQuery.trim().toLowerCase(),i=Lt?Object.entries(Lt).filter(([l,m])=>!o||m.title.toLowerCase().includes(o)||l.includes(o)).slice(0,8):[];return`<div class="gsn-cm-picker" role="dialog" aria-label="Link a note">\n      <input type="search" data-cm-picker-q placeholder="Find a note\\u2026" aria-label="Find a note" value="${y(t.pickerQuery)}" />\n      <ul>${i.length?i.map(([l,m])=>`<li><button type="button" data-cm-pick="${y(l)}">${ae("doc")}<span>${y(m.title)}</span><small>${y(l)}</small></button></li>`).join(""):`<li class="gsn-cm-quiet">${Lt?"No notes match.":"Loading notes\\u2026"}</li>`}</ul>\n    </div>`},W=o=>{let i=p.rooms.get(t.timeline)??o,l=p.messages.get(i.id),m=i===o?o.title:i.title;t.editing&&p.findMessage(t.editing)?.room!==i.id&&v();let f=t.replyTo?p.findMessage(t.replyTo):void 0,d=p.status!=="connected";return`<div class="gsn-cm-body gsn-cm-feed${l&&p.loadingOlder.has(i.id)?" loading-older":""}" aria-live="polite" aria-busy="${l?p.loadingOlder.has(i.id):!0}">${l?l.length?`<p class="gsn-cm-older${p.loadingOlder.has(i.id)?" loading":""}" aria-live="polite">${p.loadingOlder.has(i.id)?"Loading earlier messages\\u2026":p.hasOlder(i.id)?"":`The beginning of <em>${ge(m)}</em>.`}</p>${et(i.id,l)}`:`<p class="gsn-cm-quiet">No transmissions in <em>${ge(m)}</em> yet.${st()?"":" Start one below."}</p>`:p.sealed.has(i.id)?Ra("room"):`<p class="gsn-cm-quiet">${p.status==="connected"?"Loading\\u2026":"Waiting for the connection\\u2026"}</p>`}</div>\n    ${Q()}\n    ${t.select?Tt(t.select):st()?Mm():qm(m,f,d)}`},J=2,Q=()=>`<div class="gsn-cm-present${t.away?" shown":""}"${t.away?"":" inert"}><div class="gsn-cm-present-bar"><button type="button" data-cm="present">Jump to present</button></div></div>`,$e=o=>{let i=o.clientHeight>0&&o.scrollHeight-o.scrollTop-o.clientHeight>o.clientHeight*J;if(i===t.away)return;t.away=i;let l=e.querySelector(".gsn-cm-present");l&&(!i&&l.contains(document.activeElement)&&bt()?.focus({preventScroll:!0}),l.classList.toggle("shown",i),l.toggleAttribute("inert",!i))},le=(o,i)=>{let l=Math.max(0,Math.min(i,o.scrollHeight-o.clientHeight)),m=l-o.scrollTop;if(!(Math.abs(m)<1)){if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){o.scrollTop=l;return}Math.abs(m)>o.clientHeight*3&&(o.scrollTop=l-Math.sign(m)*o.clientHeight*1.5),o.scrollTo({top:l,behavior:"smooth"})}},Xe=o=>le(o,o.scrollHeight),$t=null,ht=()=>{let o=e.querySelector(".gsn-cm-feed");if(!o)return;Xe(o);let i=performance.now()+1500,l=window.visualViewport,m=!1,f=()=>{m=!0,$t===f&&($t=null),o.removeEventListener("scrollend",d),o.removeEventListener("touchstart",f),o.removeEventListener("wheel",f),o.removeEventListener("pointerdown",f),l?.removeEventListener("resize",d)};$t?.(),$t=f;let d=()=>{if(m||!o.isConnected||performance.now()>i)return f();o.scrollHeight-o.clientHeight-o.scrollTop>2&&Xe(o)};o.addEventListener("scrollend",d),o.addEventListener("touchstart",f,{passive:!0}),o.addEventListener("wheel",f,{passive:!0}),o.addEventListener("pointerdown",f,{passive:!0}),l?.addEventListener("resize",d),setTimeout(()=>{!m&&o.isConnected&&o.scrollHeight-o.clientHeight-o.scrollTop>2&&Xe(o),f()},1500)},Gt=o=>{let i=o?.closest?.(".gsn-cm-feed > .gsn-cm-msg:not(.notice)");return i&&e.contains(i)?i:null},rn="a, button, input, textarea, select, label, summary, video, audio, iframe, .gsn-cm-term-screen",tt=o=>{let i=Gt(o.target);return!i||o.button!==0||o.ctrlKey||o.metaKey||o.altKey?null:t.select||o.shiftKey&&!o.target.closest(rn)?i:null},ct=()=>[...e.querySelectorAll(".gsn-cm-feed > .gsn-cm-msg:not(.notice)")].map(o=>o.dataset.msg??""),Et=o=>ct().flatMap(i=>{let l=o.ids.has(i)?p.findMessage(i):void 0;return l?[l]:[]}),Tt=o=>{let i=o.ids.size,l=Di(ct(),o.ids).length,m=p.rooms.get(t.room),f=jn(),d=!st()&&p.status==="connected",g=[...o.ids].some(P=>p.findMessage(P)?.from.id!==p.me?.id),w=g?\' aria-disabled="true" title="You can only move your own messages"\':"",j=m?c(m).filter(P=>P.id!==f?.id):[],q=m&&f&&f.id!==m.id?m:void 0,C=(P,de,ye)=>`<button type="button" role="menuitem" data-cm="sel-move" data-room="${y(P.id)}" title="${y(ye)}">${ae(de)}<span>${ge(ye)}</span></button>`,O=`<span class="gsn-cm-sel-pop">\n        <button type="button" class="gsn-cm-set-btn" data-cm="sel-menu" aria-haspopup="menu" aria-expanded="${o.menu}"${w}>Move to thread${ae("chevron")}</button>\n        ${o.menu&&!g?`<div class="gsn-cm-sel-menu" role="menu" aria-label="Move to thread">${q?C(q,"hash",`Back to ${q.title}`):""}${j.map(P=>C(P,"thread",P.title)).join("")}</div>`:""}\n      </span>`;return`<div class="gsn-cm-selbar" role="toolbar" aria-label="Selected messages" tabindex="-1">\n      <p class="gsn-cm-sel-info"><b role="status">${i} message${i===1?"":"s"} selected</b>${l>i&&!o.moving?\'<button type="button" data-cm="sel-between">Select between</button>\':""}${o.error?`<span class="gsn-cm-sel-error" role="alert">${y(o.error)}</span>`:""}</p>\n      <div class="gsn-cm-sel-acts">${o.moving?`<span class="gsn-cm-sel-moving" role="status">Moving ${o.moving} message${o.moving===1?"":"s"}\\u2026</span>`:`<button type="button" class="gsn-cm-set-btn quiet" data-cm="sel-cancel">Cancel</button>\n        <button type="button" class="gsn-cm-set-btn" data-cm="sel-copy">${o.copied?"Copied":"Copy to clipboard"}</button>\n        ${d&&(j.length||q)?O:""}\n        ${d&&m?`<button type="button" class="gsn-cm-set-btn primary" data-cm="sel-new"${w}>New thread</button>`:""}`}</div>\n    </div>`},bn=()=>{let o=document.activeElement;if(!o||!e.contains(o))return"";if(o.dataset.cmCheck)return`[data-cm-check="${CSS.escape(o.dataset.cmCheck)}"]`;if(!o.closest(".gsn-cm-selbar"))return"";let i=o.dataset.room?`[data-room="${CSS.escape(o.dataset.room)}"]`:"";return o.dataset.cm?`.gsn-cm-selbar [data-cm="${o.dataset.cm}"]${i}`:".gsn-cm-selbar"},xr=o=>{if(!o||!t.select)return;(e.querySelector(o)??e.querySelector(".gsn-cm-selbar"))?.focus({preventScroll:!0})},ia=()=>{let o=e.querySelector(".gsn-cm-feed");if(!o)return;let i=t.select;o.setAttribute("aria-live",i?"off":"polite"),o.classList.toggle("selecting",!!i);for(let l of o.querySelectorAll(":scope > .gsn-cm-msg:not(.notice)")){let m=l.dataset.msg??"",f=!!i?.ids.has(m),d=l.querySelector(":scope > .gsn-cm-check");if(l.classList.toggle("picked",f),!i){d?.remove();continue}if(!d){let g=p.findMessage(m);d=document.createElement("button"),d.className="gsn-cm-check",d.setAttribute("type","button"),d.setAttribute("role","checkbox"),d.dataset.cmCheck=m,d.setAttribute("aria-label",g?`Message from ${h(g.from.id,g.from.name)}, ${vr(g.at)}`:"Message"),d.innerHTML=\'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>\',l.prepend(d)}d.setAttribute("aria-checked",String(f))}},yn=()=>{let o=e.querySelector(".gsn-cm-selbar");if(!t.select||!o)return Ie();let i=bn();o.outerHTML=Tt(t.select),ia(),xr(i)},aa=o=>{t.select={ids:new Set([o]),last:o,menu:!1,moving:0,copied:!1,error:""},t.moreFor="",t.picker=!1,cn(),window.getSelection()?.removeAllRanges(),Ie(),xr(".gsn-cm-selbar")},go=()=>{t.select&&(t.select=null,Ie(),yr()||lt())},vm=(o,i)=>{let l=t.select;if(!l)return aa(o);if(!l.moving){if(l.menu=!1,l.error="",l.ids.has(o)){if(l.ids.delete(o),!l.ids.size)return go();l.last===o&&(l.last=[...l.ids][l.ids.size-1])}else{for(let m of i?bd(ct(),l.last,o):[o])l.ids.add(m);l.last=o}yn()}},wm=o=>{let i=t.select;if(!i)return;if(!o||t.view!=="chat"){t.select=null;return}let l=p.messages.get(t.timeline);if(!l||i.moving)return;let m=new Set(l.map(f=>f.id));for(let f of i.ids)m.has(f)||i.ids.delete(f);i.ids.size?i.ids.has(i.last)||(i.last=[...i.ids][i.ids.size-1]):t.select=null},$m=o=>{let i=yd(Et(o),{order:ct(),nameOf:l=>h(l.from.id,l.from.name),find:l=>p.findMessage(l),gap:Nd});ko(i).then(()=>{o.copied=!0,o.error="",t.select===o&&yn(),window.setTimeout(()=>{o.copied=!1,t.select===o&&yn()},1500)}).catch(()=>{o.error="Could not copy to the clipboard.",t.select===o&&yn()})},la=async(o,i,l)=>{o.moving=i.length,o.menu=!1,o.error="",t.select===o&&yn();let m=await Promise.allSettled(i.map(d=>p.moveMessage(d,l))),f=i.filter((d,g)=>m[g].status==="rejected");if(o.moving=0,f.length){let g=m.find(w=>w.status==="rejected")?.reason?.message;o.ids=new Set(f),o.last=f[f.length-1],o.error=`${f.length} of ${i.length} couldn\\u2019t be moved${g?`: ${g}`:"."}`,t.select===o&&nt()}else t.select===o&&go();return!f.length},Em=o=>{let i=p.rooms.get(t.room),l=Et(o);if(!i||!l.length)return;let m=p.server,f=l.length;ss("New thread",`<form class="gsn-cm-edit-room">\n      <p>${f===1?"1 message moves":`${f} messages move`} into a new thread in <b>${y(i.title)}</b>.</p>\n      <label><span>Title</span><input type="text" name="title" required maxlength="${nn}" value="${y(Ui(l[0].text))}" /></label>\n      <p class="gsn-cm-error" role="alert" hidden></p>\n      <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Create thread</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>\n    </form>`,d=>{d.setAttribute("aria-label","New thread");let g=d.querySelector("form"),w=g.querySelector("input");w.focus(),w.select(),g.addEventListener("submit",async j=>{j.preventDefault();let q=w.value.trim();if(!q)return;let C=g.querySelector(\'[type="submit"]\'),O=g.querySelector(\'[role="alert"]\');C.disabled=!0,O.hidden=!0;let P="";try{if(p.server!==m||t.select!==o)throw new Error("The selection changed.");P=await p.createRoom(q,i.id)}catch(He){O.textContent=He.message,O.hidden=!1,C.disabled=!1;return}d.close();let de=t.timeline;!await la(o,l.map(He=>He.id),P)||p.server!==m||t.timeline!==de||t.view!=="chat"||(p.rooms.has(P)?an(P):(ce=P,_t()))})})},ca=o=>{let i=t.select;o.key!=="Escape"||!i||t.roomMenu||Ct||document.querySelector("dialog[open], .search-container.active")||o.target?.closest?.("input, textarea, .gsn-cm-aside")||(o.preventDefault(),o.stopPropagation(),i.menu?(i.menu=!1,yn(),e.querySelector(\'[data-cm="sel-menu"]\')?.focus({preventScroll:!0})):i.moving||go())},da=o=>{o.shiftKey&&tt(o)&&o.preventDefault(),o.target.closest?.(\'[data-cm="present"]\')&&o.preventDefault()},st=()=>p.status==="connected"&&!p.canWrite,Mm=()=>`<div class="gsn-cm-readonly" role="note">\n      <p>${p.signedInWith==="guest"?"You\\u2019re reading as a guest. Sign in to post, react, join rooms, and start threads.":"This account can only read here."}</p>\n      <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>\n    </div>`,vn=o=>p.commands&&/^\\/(?!\\/)/.test(o.trimStart()),xm=()=>{let o=e.querySelector(".gsn-cm-composer");if(!o)return;let i=vn(t.draft);if(o.classList.contains("command")===i)return;o.classList.toggle("command",i);let l=o.querySelector(".gsn-cm-send");l?.setAttribute("aria-label",i?"Run command":"Transmit"),l?.setAttribute("title",i?"Run command":"Transmit")},Sm=o=>{let i=p.me?.id;return!!i&&o.includes(`@${i}`)&&[...o.matchAll(tr)].some(l=>l[1]===i)},ot=null,Sr=-1,km=8,ut=null,kr=-1,fo,ma="",Lm=[{value:"\\u{1F44D}",shortcode:"thumbsup",terms:["+1","thumbs_up"]},{value:"\\u{1F602}",shortcode:"joy",terms:["laugh"]},{value:"\\u{1F389}",shortcode:"tada",terms:["party"]}],Tm=o=>{let i=o.toLowerCase(),l=p.rooms.get(t.timeline),m=l?.parent?p.rooms.get(l.parent):void 0,f=new Set([...l?.members??[],...m?.members??[]]),d=[];for(let g of p.users.values()){if(!g.id||g.id.startsWith("~"))continue;let w=g.name.toLowerCase(),j=g.id.toLowerCase(),q=!i||w.startsWith(i)||j.startsWith(i)?0:w.includes(i)||j.includes(i)?1:-1;q<0||d.push({u:g,rank:q*4+(f.has(g.id)?0:2)+(g.id===p.me?.id?1:0)})}return d.sort((g,w)=>g.rank-w.rank||g.u.name.localeCompare(w.u.name)).slice(0,km).map(g=>g.u)},Cm=()=>{let o=bt();if(!o||st()||document.activeElement!==o)return null;let i=sn(o);if(!i||i.start!==i.end)return null;let l=/(?:^|[^A-Za-z0-9])@([A-Za-z0-9_.+@:-]{0,64})$/.exec(t.draft.slice(0,i.end));if(!l)return Sr=-1,null;let m=i.end-l[1].length-1;if(m===Sr)return null;let f=Tm(l[1]);if(!f.length)return null;let d=ot&&ot.start===m?f.findIndex(g=>g.id===ot.items[ot.index]?.id):-1;return{start:m,end:i.end,items:f,index:Math.max(0,d)}},Rm=()=>ot?`<ul class="gsn-cm-mentions" id="gsn-cm-mentions" data-cm-suggestions role="listbox" aria-label="Mention someone">${ot.items.map((o,i)=>`<li role="option" id="gsn-cm-mention-${i}" aria-selected="${i===ot.index}" data-cm-mention="${y(o.id)}">${Jn(o)}<b>${y(o.name)}</b><small>@${y(o.id)}</small>${i===ot.index?"<kbd>Tab</kbd>":""}</li>`).join("")}</ul>`:"",Hm=()=>{let o=bt();if(!o||document.activeElement!==o||!t.editing&&vn(t.draft))return null;let i=sn(o),l=i&&i.start===i.end?ad(t.draft,i.end):null;if(!l)return kr=-1,null;if(l.start===kr)return null;if(fo?.query!==l.query){let g={query:l.query,items:[]};fo=g,l.query&&gf(l.query).then(w=>{fo===g&&(g.items=w,Hs())}).catch(()=>{})}let m=[...p.emoji].flatMap(([g,w])=>w.hidden?[]:[{value:g,shortcode:g.slice(1,-1),terms:[...w.tags,w.alt??""]}]),f=ld(l.query,[...m,...fo.items,...Lm]);if(!f.length)return null;let d=ut?.start===l.start&&ut.query===l.query&&ut.index?ut.items[ut.index]?.value:void 0;return{...l,items:f,index:Math.max(0,f.findIndex(({value:g})=>g===d))}},Am=()=>ut?`<ul class="gsn-cm-mentions gsn-cm-emoji-suggestions" id="gsn-cm-emoji-suggestions" data-cm-suggestions role="listbox" aria-label="Emoji matching :${y(ut.query)}">${ut.items.map(({value:o,shortcode:i},l)=>`<li role="option" id="gsn-cm-emoji-suggestion-${l}" aria-selected="${l===ut.index}" data-cm-emoji-suggestion="${y(o)}"><span class="gsn-cm-emoji-suggestion-icon">${Ot(o)}</span><small>:${y(i)}:</small>${l===ut.index?"<kbd>Tab</kbd>":""}</li>`).join("")}</ul>`:"",Lr=()=>{let o=e.querySelector(".gsn-cm-composer"),i=bt();if(!o)return;let l=o.querySelector("[data-cm-suggestions]"),m=Rm()||Am(),f=l?ma!==m:!!m;if(l&&!m?l.remove():f&&(l?l.outerHTML=m:o.insertAdjacentHTML("afterbegin",m)),ma=m,!ot&&!ut){i?.removeAttribute("aria-controls"),i?.removeAttribute("aria-activedescendant"),i?.setAttribute("aria-expanded","false");return}i?.setAttribute("aria-controls",ot?"gsn-cm-mentions":"gsn-cm-emoji-suggestions"),i?.setAttribute("aria-expanded","true"),i?.setAttribute("aria-activedescendant",ot?`gsn-cm-mention-${ot.index}`:`gsn-cm-emoji-suggestion-${ut.index}`),f&&o.querySelector(\'[data-cm-suggestions] [aria-selected="true"]\')?.scrollIntoView({block:"nearest"})},Hs=()=>{ot=Cm(),ut=ot?null:Hm(),Lr()},ua=o=>{if(!ot)return;let i=t.draft.slice(ot.end),l=`@${o}${i.startsWith(" ")?"":" "}`;t.draft=t.draft.slice(0,ot.start)+l+i;let m=ot.start+l.length+(i.startsWith(" ")?1:0);ot=null,Zt(m),$n(m,!1)},pa=o=>{if(!ut)return;let{start:i,end:l}=ut;t.draft=t.draft.slice(0,i)+o+t.draft.slice(l),ut=null;let m=i+o.length;Zt(m),$n(m,!1)},ga=()=>{let o=p.typingIn(t.timeline).map(l=>`<b>${y(h(l.id,l.name))}</b>`);return o.length?o.length>3?"Several people are typing\\u2026":`<span class="gsn-cm-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>${o.length===1?o[0]:`${o.slice(0,-1).join(", ")} and ${o[o.length-1]}`} ${o.length===1?"is":"are"} typing\\u2026`:""},jm=()=>{let o=e.querySelector(".gsn-cm-typing");if(!o)return;let i=ga();o.dataset.html!==i&&(o.dataset.html=i,o.innerHTML=i)},Im=()=>p.typing(t.timeline,t.draft.trim()!==""&&!vn(t.draft)&&!t.editing),ho=new Set,Tr=()=>{let o=vn(t.draft)&&!t.editing?[]:fr(t.draft.replace(/https?:\\/\\/[^\\s\\u200b]+/g,i=>Ye(i)?"":i));for(let i of ho)o.includes(i)||ho.delete(i);return o.filter(i=>!ho.has(i))},fa=()=>Tr().map(o=>{let i=On.get(p.server,o)??{id:o,kind:"link",title:new URL(o).hostname,url:o,og:{title:new URL(o).hostname,description:o}};return`<div class="gsn-cm-draft-link">${We(i,{showImage:!1})}<button type="button" class="gsn-cm-att-x" data-cm-link-remove="${y(o)}" aria-label="Remove link preview for ${y(i.title)}" title="Remove preview">${ae("close")}</button></div>`}).join(""),Cr=()=>{let o=e.querySelector("[data-cm-link-previews]");if(!o)return;let i=fa();o.innerHTML!==i&&(o.innerHTML=i)},Rr=0,qm=(o,i,l)=>`\n    <form class="gsn-cm-composer${vn(t.draft)&&!t.editing?" command":""}${t.editing?" editing":""}" data-cm-form="send">\n      <p class="gsn-cm-typing" aria-live="polite">${ga()}</p>\n      ${t.editing?`<p class="gsn-cm-replying editing">${ae("pen")}Editing message<span class="gsn-cm-hint"><kbd>Esc</kbd> cancel \\xB7 <kbd>Enter</kbd> save</span><button type="button" data-cm="cancel-edit" aria-label="Cancel editing">${ae("close")}</button></p>`:""}\n      ${i?`<p class="gsn-cm-replying">${ae("replyTo")}Replying to <b>${y(h(i.from.id,i.from.name))}</b><button type="button" data-cm="cancel-reply" aria-label="Cancel reply">${ae("close")}</button></p>`:""}\n      ${t.sendError?`<p class="gsn-cm-error" role="alert">${y(t.sendError)}</p>`:""}\n      <div class="gsn-cm-attachment-trays">\n      <div class="gsn-cm-link-tray" data-cm-link-previews aria-label="Link previews" aria-live="polite">${fa()}</div>\n      ${t.files.length?`<ul class="gsn-cm-tray" aria-label="Attachments">${t.files.map(m=>`<li class="gsn-cm-att">\n              <button type="button" class="gsn-cm-att-x" data-cm-att-remove="${m.key}" aria-label="Remove ${y(m.name)}" title="Remove">${ae("close")}</button>\n              ${m.preview?`<button type="button" class="gsn-cm-att-thumb" data-cm-att-view="${m.key}" aria-label="View ${y(m.name)}" title="View"><img src="${m.preview}" alt="" /></button>`:`<span class="gsn-cm-att-thumb">${Ud(m.name,m.file.type)}</span>`}\n              ${t.renaming===m.key?`<input name="att-name" data-cm-att="${m.key}" value="${y(m.name)}" aria-label="File name" maxlength="120" />`:`<b title="${y(m.name)}">${y(m.name)}</b>`}\n              <span class="gsn-cm-att-meta">${_d(m.file.size)}${t.renaming===m.key?"":` \\xB7 <button type="button" data-cm-att-rename="${m.key}">${ae("pen")}Rename</button>`}</span>\n            </li>`).join("")}</ul>`:""}\n      <div class="gsn-cm-restore-slot" aria-live="polite">${qa()}</div>\n      </div>\n      <div class="gsn-cm-row">\n        <button type="button" data-cm="attach" aria-label="Attach files" title="Attach files (or paste an image)">${ae("clip")}</button>\n        <input type="file" multiple hidden data-cm-files />\n        <span class="gsn-cm-pop gsn-cm-picker-slot">${B()}</span>\n        <span class="gsn-cm-cmd-tag" aria-hidden="true">Command</span>\n        <div class="gsn-cm-editor${t.draft?"":" empty"}" data-cm-editor contenteditable="${l?"false":"true"}" role="textbox" aria-autocomplete="list" aria-multiline="true" aria-disabled="${l}" spellcheck="true" autocapitalize="sentences" enterkeyhint="${yr()?"enter":"send"}" data-placeholder="Compose a message\\u2026" aria-label="Message ${y(o)}">${Fd(t.draft)}</div>\n        <span class="gsn-cm-pop">\n          <button type="button" data-cm="emoji" aria-label="Emoji" aria-haspopup="dialog">${ae("smile")}</button>\n        </span>\n        <button type="submit" class="gsn-cm-send" aria-label="${vn(t.draft)?"Run command":"Transmit"}" title="${vn(t.draft)?"Run command":"Transmit"}" ${l?"disabled":""}>${ae("send")}<span class="gsn-cm-run">Run</span></button>\n      </div>\n    </form>`,ha=["admin","moderator"],Hr=o=>[...(o===p.me?.id?p.me.roles:p.users.get(o)?.roles)??[]].sort((l,m)=>(ha.indexOf(l)+1||99)-(ha.indexOf(m)+1||99)||l.localeCompare(m)).map(l=>`<span class="gsn-cm-role" data-role="${y(l)}" title="${y(l)}">${y(l==="moderator"?"mod":l)}</span>`).join(""),Om=o=>{let i=[...o.members].map(C=>p.users.get(C)??{id:C,name:C,status:""});i.sort((C,O)=>Number(Gi(O.status))-Number(Gi(C.status)));let l=t.peopleMore?i:i.slice(0,Pd),m=p.canModerate&&p.commands&&p.status==="connected",f=i.length-Pd,d=t.view==="item"?p.rooms.get(t.timeline):void 0,g=[];if(t.view!=="forum")for(let C of d&&d!==o?p.messages.get(d.id)??[]:b(o))for(let O of wf(C.text))g.includes(O)||g.push(O);let w=(C,O)=>`\n      <section class="gsn-cm-linked gsn-cm-facts">\n        <header><h3>${C}</h3></header>\n        <ul>${O.map(P=>`<li>${P}</li>`).join("")}</ul>\n      </section>`,j=g.length?`<ul class="gsn-cm-notes">${g.map(C=>`<li><a href="${y(r(C))}">${ae("doc")}<span>${y(Lt?.[C]?.title??C)}</span></a></li>`).join("")}</ul>`:\'<p class="gsn-cm-quiet">None yet.</p>\',q;if(t.view==="forum"){let C=c(o),O=C.flatMap(P=>p.tallies.get(P.id)??[]);q=w("This forum",[qn(C.length,"inquiry","inquiries"),...O.length?[qn(O.reduce((P,de)=>P+de.comments,0),"comment","comments",O.some(P=>P.more)),qn(new Set(O.flatMap(P=>P.people)).size,"person","people")]:[]])}else if(d&&d!==o){let C=p.tallies.get(d.id);q=`${w("This inquiry",[`opened ${_r(In(d))}`,...C?[qn(C.comments,"comment","comments",C.more),qn(C.people.length,"person","people")]:[]])}\n      <section class="gsn-cm-linked gsn-cm-linked-under">\n        <header><h3>Linked notes</h3></header>\n        ${j}\n      </section>`}else q=`\n      <section class="gsn-cm-linked">\n        <header><h3>Linked notes</h3>\n          <button type="button" class="gsn-cm-add" data-cm="picker" aria-label="Link a note" title="Link a note">${ae("plus")}</button></header>\n        ${j}\n      </section>`;return`\n      <section>\n        <header><h3>Participants <span class="gsn-cm-sub">/ ${i.length}</span></h3></header>\n        <ul class="gsn-cm-people">${l.map(C=>`<li class="${Gi(C.status)?"online":""}"><button type="button" class="gsn-cm-person" data-cm-profile="${y(C.id)}" aria-haspopup="dialog" aria-expanded="${$===C.id}" title="View ${y(C.name)}\'s profile">${(O=>`<span class="gsn-cm-dot ${y(O.dot)}" title="${y(O.label)}"></span>`)(Ua(C.id,C.status))}<span class="gsn-cm-person-name">${y(C.name)}</span>${C.id===p.me?.id?\' <span class="gsn-cm-you">(you)</span>\':""}</button>${Hr(C.id)}${m&&C.id!==p.me?.id?`<button type="button" class="gsn-cm-kick" data-cm="kick-ask" data-user="${y(C.id)}" data-room="${y(o.id)}" aria-label="Remove ${y(C.name)} from ${y(o.title)}" title="Remove from ${y(o.title)}">${ae("close")}</button>`:""}</li>`).join("")}</ul>\n        ${f>0?`<button type="button" class="gsn-cm-more" data-cm="people-more">${t.peopleMore?"Fewer":`+ ${f} more\\u2026`}</button>`:""}\n      </section>${q}`},Ut={id:"\\u2014",title:"Chat",description:"No rooms yet. Create one with the + beside Rooms.",private:!1,joined:!1,latest:0,unread:0,members:new Set},jn=()=>p.rooms.get(t.timeline)??p.rooms.get(t.room),ba=o=>(o.split(`\n`).find(i=>i.trim())??"").replace(/\\[\\[([^\\]|#]+)(?:#[^\\]|]*)?(?:\\|([^\\]]+))?\\]\\]/g,(i,l,m)=>m??l).replace(/\\[([^\\]]+)\\]\\((https?:[^)]+)\\)/g,"$1").replace(/^\\s*(#{1,3}|>|[-*+]|\\d+[.)])\\s+/,"").replace(/(:[A-Za-z0-9_+-]+:)|\\*\\*\\*|\\*\\*|__|~~|\\*|_|`/g,(i,l)=>l??"").trim(),_m=o=>{let i=({wiki:f,alias:d,url:g})=>{if(f){let w=io(f);return w?`<a href="${y(r(w))}">${y(d??Lt?.[w]?.title??f)}</a>`:y(d??f)}return Ye(g)||`<a href="${y(g)}" target="_blank" rel="noopener noreferrer">${y(g)}</a>`},l="",m=!1;for(let f of o.replace(/\\s+$/,"").split(`\n`)){let d=/^\\s*[-*+]\\s+(.*)$/.exec(f);if(d){m||(l+="<ul>"),m=!0,l+=`<li>${Tn(d[1],"view",i)}</li>`;continue}m&&(l+="</ul>"),m=!1,l+=`<span class="md-line">${Tn(f,"view",i)||"<br />"}</span>`}return l+(m?"</ul>":"")},Nm=()=>{let o=jn()?.description.trim()??"";return o?`<button type="button" class="gsn-cm-peek" data-cm="desc" aria-expanded="${t.descOpen}" aria-controls="gsn-cm-desc" title="${t.descOpen?"Hide the description":"Show the description"}">${ge(ba(o))}</button>\n      <button type="button" class="gsn-cm-desc-btn${t.descOpen?" on":""}" data-cm="desc" aria-expanded="${t.descOpen}" aria-controls="gsn-cm-desc">${ae("lines")}<span>Description</span></button>`:\'<span class="gsn-cm-peek"></span>\'},Pm=()=>{let o=jn();return!t.descOpen||!o?.description.trim()?"":`<section class="gsn-cm-desc" id="gsn-cm-desc" aria-label="Description of ${y(o.title)}">\n      ${ae("lines")}\n      <div class="gsn-cm-desc-body">${_m(o.description)}</div>\n      <button type="button" class="gsn-cm-desc-x" data-cm="desc" aria-label="Hide the description" title="Hide">${ae("close")}</button>\n    </section>`},Dm=[["For 15 minutes",15],["For 1 hour",60],["For 8 hours",480],["For 24 hours",1440],["Until I turn it back on",-1]],Um=o=>o===-1?"Muted":`Muted until ${new Date(o).toLocaleString([],{weekday:"short",hour:"numeric",minute:"2-digit"})}`,Bm=()=>{let o=jn();if(!o)return"";let i=ir(o.id),l=!i&&to(o.id),m=(d,g,w,j="",q="")=>`<button type="button" role="menuitem" data-cm="${d}" ${q}>${ae(g)}<span>${w}</span>${j}</button>`,f=t.roomMenu==="mute"?`<div class="gsn-cm-room-menu" role="menu" aria-label="Mute ${y(o.title)}">\n          <button type="button" role="menuitem" class="gsn-cm-menu-back" data-cm="room-menu-back">${ae("reply")}<span>Mute ${y(o.title)}</span></button>\n          ${Dm.map(([d,g])=>`<button type="button" role="menuitem" data-cm="mute" data-min="${g}"><span>${d}</span></button>`).join("")}\n        </div>`:t.roomMenu?`<div class="gsn-cm-room-menu" role="menu" aria-label="Room actions">\n          ${m("search","search","Search local history","<kbd>Ctrl+F</kbd>")}\n          ${m("shortcuts","keys","Keyboard shortcuts","<kbd>?</kbd>")}\n          ${m("room-link","link",t.copied===`room:${o.id}`?"Copied":o.parent?"Copy link to thread":"Copy link to room")}\n          ${i?m("unmute","bell",o.parent?"Unmute thread":"Unmute room",`<small>${y(Um(i))}</small>`):l?m("mute-menu","bellOff","Mute thread",`<small>Room muted</small>${ae("next")}`,\'aria-haspopup="menu"\'):m("mute-menu","bellOff",o.parent?"Mute thread":"Mute room",ae("next"),\'aria-haspopup="menu"\')}\n          ${st()?"":m("edit-room","pen",o.parent?"Edit thread":"Edit room")}\n          ${o.joined?t.roomMenu==="leave"?m("leave","leave",`Leave ${y(o.title)}?`,"<small>Click again</small>",\'class="danger"\'):m("leave-ask","leave",o.parent?"Leave thread":"Leave room","",\'class="danger"\'):""}\n        </div>`:"";return`<span class="gsn-cm-room-more">\n      <button type="button" class="gsn-cm-icon-btn${t.roomMenu?" on":""}" data-cm="room-menu" aria-haspopup="menu" aria-expanded="${!!t.roomMenu}" aria-label="More room actions" title="More">${ae("more")}</button>\n      ${f}\n    </span>`},ya=()=>{let o=(t.search??"").trim().toLowerCase(),i=p.messages.get(t.timeline)??[];if(!o)return`<p class="gsn-cm-quiet">Searching ${i.length} loaded message${i.length===1?"":"s"} on this device.</p>`;let l=i.filter(d=>d.text.toLowerCase().includes(o)||h(d.from.id,d.from.name).toLowerCase().includes(o)),m=d=>{let g=d.replace(/\\s+/g," "),w=g.toLowerCase().indexOf(o);if(w<0)return y(g.slice(0,140));let j=Math.max(0,w-50);return`${j?"\\u2026":""}${y(g.slice(j,w))}<mark>${y(g.slice(w,w+o.length))}</mark>${y(g.slice(w+o.length,w+o.length+90))}`},f=p.hasOlder(t.timeline)?`<button type="button" class="gsn-cm-more" data-cm="search-older" ${p.loadingOlder.has(t.timeline)?"disabled":""}>${p.loadingOlder.has(t.timeline)?"Loading\\u2026":"Search earlier messages too"}</button>`:"";return`<p class="gsn-cm-search-n">${l.length} result${l.length===1?"":"s"} in ${i.length} loaded messages</p>\n      <ul>${l.slice(-60).reverse().map(d=>`<li><button type="button" data-cm-found="${y(d.id)}"><b>${y(h(d.from.id,d.from.name))}</b><time>${y(new Date(d.at).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}))}</time><span>${m(d.text)}</span></button></li>`).join("")}</ul>${f}`},Fm=()=>t.search===null?"":`<div class="gsn-cm-search" role="search">\n      <label>${ae("search")}<input type="search" name="search" placeholder="Search ${y(jn()?.title??"")}\\u2026" aria-label="Search local history" value="${y(t.search)}" autocomplete="off" /></label>\n      <button type="button" class="gsn-cm-desc-x" data-cm="search-close" aria-label="Close search" title="Close (Esc)">${ae("close")}</button>\n      <div class="gsn-cm-search-results">${ya()}</div>\n    </div>`,va=()=>{t.roomMenu="",t.search===null&&(t.search=""),Ie();let o=e.querySelector(\'.gsn-cm-search input[name="search"]\');o?.focus(),o?.select()},zm=o=>new URL(`${r("chat")}#r/${encodeURIComponent(o.id)}`,window.location.origin).href,ss=(o,i,l)=>{let m=document.createElement("dialog");return m.className="gsn-cm-settings gsn-cm-modal",m.innerHTML=`<header><h2>${y(o)}</h2><button type="button" class="gsn-cm-settings-x" data-modal="close" aria-label="Close">${ae("close")}</button></header><div class="gsn-cm-settings-body">${i}</div>`,m.addEventListener("click",f=>{(f.target===m||f.target.closest(\'[data-modal="close"]\'))&&m.close()}),m.addEventListener("close",()=>m.remove()),(document.getElementById("gsn-app")??document.body).append(m),m.showModal(),l?.(m),m},an=(o,i=!0)=>{let l=p.rooms.get(o);if(!l)return;let m=l.parent&&p.rooms.has(l.parent)?l.parent:l.id;t.room!==m&&(t.forumQuery=""),v(),ce="",t.jump=null,t.view="chat",t.room=m,M.delete(Y(t.room)),t.timeline=o,t.asideOpen=!1,t.replyTo="",nt(),i&&(n.closeDrawer?.(),lt())},Ar=o=>{if(!p.rooms.get(o))return;t.room!==o&&(t.forumQuery=""),v(),ce="",t.jump=null,t.view="forum",t.room=o,M.delete(Y(o)),t.timeline=o,t.itemReply="",t.itemEdit="",t.asideOpen=!1,t.replyTo="",t.search=null,t.roomMenu="";let l=`#forum/${encodeURIComponent(o)}`;window.location.hash!==l&&window.history.pushState(window.history.state,"",l),nt(),n.closeDrawer?.()},jr=o=>{if(!t.room||t.view===o&&t.timeline===t.room)return;if(o==="chat"&&t.view==="item"&&t.timeline!==t.room)return window.history.pushState(window.history.state,"",`#r/${encodeURIComponent(t.timeline)}`),an(t.timeline);if(o==="forum"&&t.view==="chat"&&t.timeline!==t.room&&p.rooms.has(t.timeline))return As(t.timeline);v(),ce="",t.jump=null,t.view=o,t.timeline=t.room,t.replyTo="",t.asideOpen=!1,t.descOpen=!1,t.search=null,t.roomMenu="";let i=`#${o==="chat"?"r":o}/${encodeURIComponent(t.room)}`;window.location.hash!==i&&window.history.pushState(window.history.state,"",i),nt(),e.querySelector(`[data-room-view="${o}"]`)?.focus({preventScroll:!0})},As=o=>{let i=p.rooms.get(o);if(!i||!i.parent)return an(o);v(),ce="",t.jump=null,t.view="item",t.room=p.rooms.has(i.parent)?i.parent:i.id,t.timeline=o,t.itemReply="",t.itemEdit="",t.itemError="",t.replyTo="",t.asideOpen=!1,t.search=null,t.roomMenu="";let l=`#item/${encodeURIComponent(o)}`;window.location.hash!==l&&window.history.pushState(window.history.state,"",l),nt(),e.querySelector(".gsn-cm-forum")?.scrollTo(0,0),n.closeDrawer?.()},Wm=2e3,Ir=new Map,Gm=o=>{let i=p.server,l=Y(o.id),m=Ir.get(l)??{title:"",link:"",text:""};Ir.set(l,m),ss("Submit an inquiry",`<form class="gsn-cm-submit-form" novalidate>\n      <label class="gsn-cm-submit-title">\n        <span>Title</span><output data-left="title"></output>\n        <input type="text" name="title" maxlength="${nn}" autocomplete="off" placeholder="What is the question?" aria-describedby="gsn-cm-submit-error" />\n      </label>\n      <label>\n        <span>Link <em>optional</em></span><output data-link-state aria-live="polite"></output>\n        <span class="gsn-cm-submit-link">${ae("link")}<input type="text" name="link" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://" aria-describedby="gsn-cm-submit-error" /></span>\n      </label>\n      <label>\n        <span>Context <em>optional</em></span><output data-left="text"></output>\n        <textarea name="text" rows="4" placeholder="What you know, what you tried, what would settle it"></textarea>\n        <small>**bold**, *italic*, [[note]] and links work here.</small>\n      </label>\n      <section class="gsn-cm-submit-preview" aria-label="How it will be listed">\n        <h3>In the forum</h3>\n        <div data-preview></div>\n      </section>\n      <p class="gsn-cm-error" id="gsn-cm-submit-error" role="alert" hidden></p>\n      <div class="gsn-cm-submit-foot">\n        <p><kbd>Ctrl</kbd> + <kbd>Enter</kbd></p>\n        <button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button>\n        <button type="submit" class="gsn-cm-set-btn primary">Submit</button>\n      </div>\n    </form>`,f=>{f.classList.add("gsn-cm-submit"),f.setAttribute("aria-label","Submit an inquiry"),f.querySelector("h2").insertAdjacentHTML("afterbegin",`<small>${y(o.title)} / Forum</small>`);let d=f.querySelector("form"),g=d.querySelector(\'[name="title"]\'),w=d.querySelector(\'[name="link"]\'),j=d.querySelector(\'[name="text"]\'),q=d.querySelector(\'[type="submit"]\'),C=d.querySelector(\'[role="alert"]\'),O=d.querySelector("[data-link-state]");g.value=m.title,w.value=m.link,j.value=m.text;let P="",de=0,ye=0,He=()=>gc(w.value),ee=()=>Wm-(He()?He().length+2:0),se=(Z,ue,Be)=>{let rt=d.querySelector(`[data-left="${Z}"]`);rt.textContent=ue>Be*.75?String(Be-ue):"",rt.classList.toggle("over",ue>Be)},Ee=()=>{Object.assign(m,{title:g.value,link:w.value,text:j.value}),se("title",g.value.length,nn),se("text",j.value.trim().length,ee()),q.disabled=!g.value.trim();let Z=He()&&new URL(He()).host!==window.location.host?er(He()):"",ue=p.me;d.querySelector("[data-preview]").innerHTML=`\n          <p class="gsn-cm-submit-row-title"><b${g.value.trim()?"":\' class="empty"\'}>${ge(g.value.trim()||"Your title")}</b>${Z?` <span>${y(Z)}${ae("out")}</span>`:""}</p>\n          ${ue?`<p class="gsn-cm-submit-row-meta"><span>0 points by <b>${y(ue.name)}</b></span><span>just now</span><span>0 comments</span></p>`:""}`},qe=(Z,ue)=>{C.textContent=Z,C.hidden=!Z;for(let Be of[g,w,j])Be.setAttribute("aria-invalid",String(!!Z&&Be===ue));ue?.focus()},N=()=>{clearTimeout(ye);let Z=++de,ue=He(),Be=!g.value.trim()||g.value===P;O.textContent=w.value.trim()?ue?"":"Not a web address":"",!(!ue||!Be)&&(ye=window.setTimeout(async()=>{O.textContent="Reading the page\\u2026";let rt=await On.title(i,ue).catch(()=>"");Z!==de||!f.open||(O.textContent="",!(!rt||rt===new URL(ue).hostname||g.value.trim()&&g.value!==P)&&(P=g.value=rt.slice(0,nn),O.textContent="Title from the page",Ee()))},500))};g.addEventListener("paste",Z=>{let ue=Z.clipboardData?.getData("text/plain").trim()??"";w.value||g.value.trim()||!/^https?:\\/\\/\\S+$/.test(ue)||(Z.preventDefault(),w.value=ue,Ee(),N())}),w.addEventListener("input",N),d.addEventListener("input",()=>{qe(""),Ee()}),d.addEventListener("keydown",Z=>{Z.key==="Enter"&&(Z.ctrlKey||Z.metaKey)&&(Z.preventDefault(),d.requestSubmit())}),f.addEventListener("close",()=>{clearTimeout(ye),de++,!m.title.trim()&&!m.link.trim()&&!m.text.trim()&&Ir.delete(l)}),d.addEventListener("submit",async Z=>{if(Z.preventDefault(),d.ariaBusy==="true")return;let ue=g.value.trim(),Be=He(),rt=j.value.trim();if(!ue)return qe("It needs a title.",g);if(w.value.trim()&&!Be)return qe("That link is not a web address.",w);if(rt.length>ee())return qe(`The context is ${rt.length-ee()} characters too long.`,j);let dt=Mt=>{d.ariaBusy=String(Mt),q.disabled=Mt,q.textContent=Mt?"Submitting\\u2026":"Submit"};dt(!0),qe("");try{if(p.server!==i)throw new Error("The active server changed.");let Mt=[Be,rt].filter(Boolean).join(`\n\n`),jt=Mt||ue,Dn=await Promise.all(fr(jt).map(cs=>On.ready(i,cs)));if(p.server!==i)throw new Error("The active server changed.");let xt=await p.createRoom(ue,o.id,void 0,Mt);Object.assign(m,{title:"",link:"",text:""});let yt;if(await p.send(xt,jt,void 0,[],Dn).catch(cs=>yt=cs),f.close(),p.server!==i||t.room!==o.id)return;let Nt=t.view!=="chat",ls=yt&&!/^Could not upload/.test(yt.message)?`The inquiry was made, but its first message was not sent: ${yt.message||"the server refused"}`:"";ls&&!Nt&&(t.draft||(t.draft=jt),t.sendError=ls),p.rooms.has(xt)?Nt?As(xt):an(xt):(ce=xt,t.view=Nt?"item":"chat"),ls&&Nt&&(t.itemDrafts.get("")||t.itemDrafts.set("",jt),t.itemReply="",t.itemError=ls,Ie()),p.rooms.has(xt)||_t()}catch(Mt){dt(!1),qe(Mt.message||"That did not go through.")}}),Ee(),N(),g.focus()})},bo,Km=o=>{let i=D(),l=V(),m=`Inquiries in ${o.title}`,f=ss(m,\'<input class="gsn-cm-inquiry-search" type="search" placeholder="Search inquiries\\u2026" aria-label="Search inquiries" /><ul class="gsn-cm-inquiry-index"></ul>\');f.setAttribute("aria-label",m),bo=f;let d=f.querySelector("input"),g=f.querySelector("ul"),w=()=>I(o,l),j=se=>se.title.toLocaleLowerCase().includes(d.value.trim().toLocaleLowerCase()),q="",C=()=>{if(ye.active)return;let se=w(),Ee=x.map(qe=>se[qe].filter(j).map(N=>`<li data-inquiry-row="${y(N.id)}" data-order-group="${qe}">\n        <button type="button" class="gsn-cm-inquiry-grip" data-inquiry-grip aria-label="Reorder ${y(N.title)}" aria-keyshortcuts="ArrowUp ArrowDown" title="Drag to reorder, or use the arrow keys"><svg viewBox="0 0 12 16" aria-hidden="true"><path d="M4 4h.01M8 4h.01M4 8h.01M8 8h.01M4 12h.01M8 12h.01"/></svg></button>\n        <button type="button" class="gsn-cm-inquiry-open" data-inquiry="${y(N.id)}">${ge(N.title)}</button>\n        ${te(N.unread)}\n        <button type="button" class="gsn-cm-inquiry-pin" data-inquiry="${y(N.id)}" data-inquiry-pin aria-label="Pin ${y(N.title)}" aria-pressed="${l.has(`pin:${N.id}`)}" title="${l.has(`pin:${N.id}`)?"Unpin from sidebar":"Pin to sidebar"}">${ae("pin")}</button>\n      </li>`).join("")).join("")||`<li class="gsn-cm-quiet">${d.value.trim()?"No matching inquiries.":"No inquiries yet."}</li>`;Ee!==q&&(g.innerHTML=q=Ee)},O=()=>{try{localStorage.setItem(i,JSON.stringify([...l]))}catch{}G()},P=se=>g.querySelector(`[data-inquiry-row="${CSS.escape(se)}"] [data-inquiry-grip]`),de=(se,Ee)=>{let qe=w()[se].map(dt=>dt.id),N=new Set(qe),Z=Ee.filter(dt=>N.has(dt)),ue=new Set(Z),Be=0,rt=qe.map(dt=>ue.has(dt)?Z[Be++]:dt);for(let dt of rt)l.delete(`${se}:${dt}`);for(let dt of rt)l.add(`${se}:${dt}`);O()},ye=hd(g,f.querySelector(".gsn-cm-settings-body"),(se,Ee,qe,N)=>{de(se,Ee),C();let Z=P(qe);Z?.focus({preventScroll:!0}),matchMedia("(prefers-reduced-motion: reduce)").matches||Z?.parentElement?.animate([{translate:`0 ${N}px`},{translate:"0 0"}],{duration:200,easing:"cubic-bezier(.2,.75,.25,1)"})},()=>{q="",C()});f.addEventListener("cancel",se=>{ye.cancel()&&se.preventDefault()});let He=!1,ee=p.subscribe(()=>{D()!==i?f.close():C()});d.addEventListener("input",C),g.addEventListener("keydown",se=>{if(se.key!=="ArrowUp"&&se.key!=="ArrowDown")return;let qe=se.target.closest("[data-inquiry-grip]")?.closest("[data-inquiry-row]"),N=qe?.dataset.inquiryRow,Z=qe?.dataset.orderGroup;if(!N||!Z||ye.active)return;se.preventDefault();let ue=w()[Z].filter(j).map(dt=>dt.id),Be=ue.indexOf(N),rt=Be+(se.key==="ArrowUp"?-1:1);Be<0||rt<0||rt>=ue.length||([ue[Be],ue[rt]]=[ue[rt],ue[Be]],de(Z,ue),C(),P(N)?.focus())}),g.addEventListener("click",se=>{let Ee=se.target.closest("button[data-inquiry]"),qe=Ee?.dataset.inquiry;if(!Ee||!qe)return;if(!Ee.hasAttribute("data-inquiry-pin")){He=!0,f.close(),t.view==="chat"?an(qe):As(qe);return}let N=`pin:${qe}`;l.delete(N)||l.add(N),O(),C(),g.querySelector(`[data-inquiry="${CSS.escape(qe)}"][data-inquiry-pin]`)?.focus()}),f.addEventListener("close",()=>{ye.cancel(),ee(),bo===f&&(bo=void 0),!He&&D()===i&&s.querySelector(\'[data-cm="inquiry-index"]\')?.focus()}),C(),d.focus()},wa=(o,i,l)=>{let m=document.createElement("dialog");m.className="gsn-cm-lightbox",m.setAttribute("aria-label",i);let f=l?`<a class="gsn-cm-lightbox-x gsn-cm-lightbox-open" href="${y(o)}" target="_blank" rel="noopener noreferrer" aria-label="Open the original in a new tab" title="Open original">${ae("out")}</a>`:"";m.innerHTML=`${f}<button type="button" class="gsn-cm-lightbox-x" data-modal="close" aria-label="Close" title="Close (Esc)">${ae("close")}</button><img src="${y(o)}" alt="${y(i)}" referrerpolicy="no-referrer" />`;let d=m.querySelector("img"),g=1,w=0,j=0,q=!1,C=null,O=()=>{d.style.transform=`translate(${w}px, ${j}px) scale(${g})`,d.classList.toggle("zoomed",g>1.001)},P=()=>{let Z=d.naturalWidth,ue=d.naturalHeight;if(!Z||!ue)return;let Be=Math.min(innerWidth*.8/Z,innerHeight*.7/ue);d.style.width=`${Math.round(Z*Be)}px`,d.style.height=`${Math.round(ue*Be)}px`};d.complete&&P(),d.addEventListener("load",P),addEventListener("resize",P);let de=l?.matches("a.gsn-cm-shot")?[...e.querySelectorAll(".gsn-cm-feed a.gsn-cm-shot, .gsn-cm-item a.gsn-cm-shot")]:[],ye=l?de.indexOf(l):-1,He=document.createElement("button"),ee=document.createElement("button");ye>=0&&de.length>1&&(He.type=ee.type="button",He.className="gsn-cm-lightbox-nav prev",ee.className="gsn-cm-lightbox-nav next",He.setAttribute("aria-label","Earlier image"),ee.setAttribute("aria-label","Later image"),He.title="Earlier image (\\u2190)",ee.title="Later image (\\u2192)",He.innerHTML=\'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>\',ee.innerHTML=\'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>\',m.append(He,ee));let se=m.appendChild(document.createElement("p"));se.className="gsn-cm-lightbox-count";let Ee=()=>{He.hidden=ye<=0,ee.hidden=ye<0||ye>=de.length-1,se.hidden=ye<0||de.length<2,se.textContent=`${ye+1} / ${de.length}`},qe=Z=>{let ue=de[ye+Z];if(!ue)return;ye+=Z,l=ue;let Be=ue.querySelector("img")?.alt||ue.title;g=1,w=j=0,O(),d.alt=Be,d.src=ue.href,m.setAttribute("aria-label",Be),m.querySelector(".gsn-cm-lightbox-open")?.setAttribute("href",ue.href),Ee()};Ee(),He.addEventListener("click",()=>qe(-1)),ee.addEventListener("click",()=>qe(1)),m.addEventListener("keydown",Z=>{if(Z.key==="ArrowLeft")qe(-1);else if(Z.key==="ArrowRight")qe(1);else return;Z.preventDefault()}),d.addEventListener("pointerdown",Z=>{Z.button===0&&(Z.preventDefault(),C={id:Z.pointerId,x:Z.clientX,y:Z.clientY,tx:w,ty:j},q=!1,d.setPointerCapture(Z.pointerId),d.classList.add("grabbing"))}),d.addEventListener("pointermove",Z=>{if(!C||Z.pointerId!==C.id)return;let ue=Z.clientX-C.x,Be=Z.clientY-C.y;Math.hypot(ue,Be)>3&&(q=!0),w=C.tx+ue,j=C.ty+Be,O()});let N=Z=>{!C||Z.pointerId!==C.id||(C=null,d.classList.remove("grabbing"))};d.addEventListener("pointerup",N),d.addEventListener("pointercancel",N),m.addEventListener("wheel",Z=>{Z.preventDefault();let ue=Math.min(8,Math.max(.5,g*Math.exp(-Z.deltaY*(Z.deltaMode===1?.05:.0015)))),Be=d.getBoundingClientRect(),rt=Be.left+Be.width/2,dt=Be.top+Be.height/2,Mt=ue/g;w+=(Z.clientX-rt)*(1-Mt),j+=(Z.clientY-dt)*(1-Mt),g=ue,O()},{passive:!1}),d.addEventListener("dblclick",()=>{g=1,w=j=0,d.classList.add("easing"),O(),setTimeout(()=>d.classList.remove("easing"),260)}),m.addEventListener("click",Z=>{if(q){q=!1;return}Z.target.closest("img, .gsn-cm-lightbox-open, .gsn-cm-lightbox-nav, .gsn-cm-lightbox-count")||m.close()}),m.addEventListener("close",()=>{removeEventListener("resize",P),m.remove(),l?.isConnected?l.focus({preventScroll:!0}):lt()}),(document.getElementById("gsn-app")??document.body).append(m),m.showModal()},Vm=[["Enter","Send the message"],["Shift + Enter","New line"],["Ctrl + B / I / U","Bold, italic, underline"],["Ctrl + Z / Shift + Ctrl + Z","Undo, redo in the message box"],["Ctrl + F","Search local history"],["Shift + Click","Select messages; again to select up to another"],["?","Keyboard shortcuts"],["Esc","Close a menu, the search, a selection or a reply; then leave Chat"]],$a=()=>ss("Keyboard shortcuts",`<dl class="gsn-cm-keys">${Vm.map(([o,i])=>`<dt>${o.split(" / ").map(l=>l.split(" + ").map(m=>`<kbd>${y(m)}</kbd>`).join(" + ")).join(" / ")}</dt><dd>${y(i)}</dd>`).join("")}</dl>\n      <p>On a touch keyboard, Enter starts a new line; send with the arrow button.</p>`),Ym=o=>ss(o.parent?"Edit thread":"Edit room",`<form class="gsn-cm-edit-room">\n        <label><span>Title</span><input type="text" name="title" maxlength="${nn}" required value="${y(o.title)}" /></label>\n        <label><span>Description <em>Markdown: **bold**, *italic*, [[note]], links, "- " lists</em></span><textarea name="description" rows="6" maxlength="2000">${y(o.description)}</textarea></label>\n        <p class="gsn-cm-error" role="alert" hidden></p>\n        <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Save</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>\n      </form>`,i=>{let l=i.querySelector("form");l.querySelector(\'[name="title"]\')?.focus(),l.addEventListener("submit",m=>{m.preventDefault();let f=new FormData(l),d=String(f.get("title")??"").trim();if(!d)return;let g=l.querySelector(\'[type="submit"]\');g.disabled=!0,g.textContent="Saving\\u2026",p.editRoom(o.id,d,String(f.get("description")??"").trim()).then(()=>i.close()).catch(w=>{let j=l.querySelector(".gsn-cm-error");j.hidden=!1,j.textContent=w.message||"The server did not accept the change.",g.disabled=!1,g.textContent="Save"})})}),Xm=(o,i)=>{let l=h(i,p.users.get(i)?.name??i);return ss(`Remove ${l}`,`<form class="gsn-cm-edit-room">\n        <p>Removes <b>${y(l)}</b> <span class="gsn-cm-handle">@${y(i)}</span> from <b>${y(o.title)}</b>. Everyone in it sees a notice; they can join again unless the room is private.</p>\n        <label><span>Reason <em>optional, shown in the notice</em></span><input type="text" name="reason" maxlength="200" autocomplete="off" /></label>\n        <p class="gsn-cm-error" role="alert" hidden></p>\n        <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Remove</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>\n      </form>`,m=>{let f=m.querySelector("form");f.querySelector(\'[name="reason"]\')?.focus(),f.addEventListener("submit",d=>{d.preventDefault();let g=f.querySelector(\'[type="submit"]\');g.disabled=!0,g.textContent="Removing\\u2026",p.kick(o.id,i,String(new FormData(f).get("reason")??"")).then(()=>m.close()).catch(w=>{let j=f.querySelector(".gsn-cm-error");j.hidden=!1,j.textContent=w.message||"The server did not remove them.",g.disabled=!1,g.textContent="Remove"})})})},Jm=()=>{t.roomMenu&&(t.roomMenu="",Ie())},os=new WeakMap,Zm=4e3,yo=0,Qm=1500,rs=null,vo=()=>{yo=0,rs=null},qr=(o,i)=>{let l=i.getBoundingClientRect(),m=o.getBoundingClientRect();return o.scrollTop+l.top-m.top-Math.max((o.clientHeight-l.height)/2,16)},eu=(o,i)=>{let l=new Map;for(let m of o?.children??[]){let f=os.get(m);if(f===void 0)continue;let d=l.get(f);d?d.push(m):l.set(f,[m])}for(let m of[...i.children]){let f=m.outerHTML,d=l.get(f)?.shift();d?(m.replaceWith(d),os.set(d,f)):os.set(m,f)}},tu=(o,i)=>{let l=i.parentElement;if(!l||l.parentElement!==e||!l.classList.contains("gsn-cm-main"))return!1;let m=document.createElement("div");m.innerHTML=o;let f=m.querySelector(".gsn-cm-feed"),d=f?.parentElement;if(!f||!d||d.parentElement!==m||!d.classList.contains("gsn-cm-main"))return!1;let g=new Map;for(let O of i.children){let P=os.get(O);if(P===void 0)continue;let de=g.get(P);de?de.push(O):g.set(P,[O])}let w=[...f.children].map(O=>{let P=O.outerHTML,de=g.get(P)?.shift();return os.set(de??O,P),de??O}),j=new Set(w);for(let O of[...i.childNodes])j.has(O)||O.remove();let q=i.firstChild;for(let O of w)O===q?q=q.nextSibling:i.insertBefore(O,q);for(let O of f.getAttributeNames())i.setAttribute(O,f.getAttribute(O));for(let O of i.getAttributeNames())f.hasAttribute(O)||i.removeAttribute(O);let C=(O,P,de,ye)=>{for(let se of[...O.childNodes])se!==P&&se.remove();let He=[...de.childNodes],ee=He.indexOf(ye);P.before(...He.slice(0,ee)),P.after(...He.slice(ee+1))};C(l,i,d,f);for(let O of d.getAttributeNames())l.setAttribute(O,d.getAttribute(O));return C(e,l,m,d),!0},Ea=null,nu=()=>{let o=t.view==="chat"?"chat":"forum",i=Ea??o;return Ea=o,i!==o&&requestAnimationFrame(()=>{let l=e.querySelector(".gsn-cm-room-views");l&&(l.offsetWidth,l.dataset.at=o)}),`<nav class="gsn-cm-room-views" aria-label="Room views" data-at="${i}">\n    ${cf.map(l=>{let m=l===o,f=l[0].toUpperCase()+l.slice(1),g=t.timeline!==t.room&&p.rooms.has(t.timeline)&&(l==="chat"&&t.view==="item"||l==="forum"&&t.view==="chat")?t.timeline:t.room;return`<a href="#${l==="chat"?"r":g===t.room?l:"item"}/${encodeURIComponent(g)}" data-room-view="${l}"${m?\' aria-current="page"\':""}>${f}</a>`}).join("")}\n  </nav>`},Ma=new Set,In=o=>Number(o.id)>1e12?Number(o.id):o.latest,su=o=>{let i=p.tallies.get(o.id)?.opening,l=[o.title,o.description,i?.text??""].join(`\n`),m=fr(l).find(d=>new URL(d).host!==window.location.host),f=i?sr(i.raw?.body,i.raw?.ext?.gsn_link_previews).filter(d=>d.kind==="link"&&d.og):[];return{url:m,card:f.find(d=>d.url===m)??(m?f[0]:void 0)}},xa=o=>ba(o.split(`\n`).filter(i=>!Ys(i)).join(`\n`)),Sa=o=>{let{url:i,card:l}=su(o),m=Ys(o.title),f=l?.og?.title&&l.og.title!==new URL(l.url??i).hostname?l.og.title:"",d=m&&f||m||o.title,g=p.tallies.get(o.id)?.opening?.text.trim()??"",w=xa(o.description)||(g===o.title.trim()?"":xa(g))||f&&l?.og?.description||"";return{url:i,card:l,title:d,excerpt:w===d||Ys(w)?"":w}},qn=(o,i,l=`${i}s`,m=!1)=>`${o}${m?"+":""} ${o===1&&!m?i:l}`,ka=o=>{let i=c(o),l=O=>`<p class="gsn-cm-quiet">${O}</p>`;if(!i.length)return l(p.loadingThreads.has(o.id)?"Loading inquiries\\u2026":`Nothing here yet.${st()?"":" Submit the first inquiry."}`);let m=Y(o.id),f=O=>p.tallies.get(O.id);if(i.every(O=>f(O)?.latest)&&Ma.add(m),t.forumSort==="top"&&!Ma.has(m)&&p.status==="connected")return l("Loading inquiries\\u2026");let d=new Map(i.map(O=>[O.id,Sa(O)])),g=O=>f(O)?.ups??0;i.sort({top:(O,P)=>g(P)-g(O)||In(P)-In(O),new:(O,P)=>In(P)-In(O),active:(O,P)=>P.latest-O.latest,"a\\u2013z":(O,P)=>d.get(O.id).title.localeCompare(d.get(P.id).title,void 0,{sensitivity:"base",numeric:!0})}[t.forumSort]);let w=t.forumQuery.trim().toLocaleLowerCase().split(/\\s+/).filter(Boolean),j=V(),q=p.status==="connected"&&!st(),C=i.flatMap((O,P)=>{let{url:de,card:ye,title:He}=d.get(O.id),ee=`${He} ${O.title} ${O.description}`.toLocaleLowerCase();if(!w.every(yt=>ee.includes(yt)))return[];let se=f(O),Ee=y(O.id),qe=`#item/${encodeURIComponent(O.id)}`,N=p.me&&se?.voteBy(p.me.id)||0,Z=q&&!!se?.opening,ue=se?.points??0,Be=se?.comments??0,rt=j.has(`pin:${O.id}`),dt=(yt,Nt)=>`<time datetime="${new Date(yt).toISOString()}" title="${y(new Date(yt).toLocaleString())}">${y(Nt)}</time>`,Mt=In(O),jt=()=>{let yt=N===1,Nt=Z?yt?"Take back your vote":`Upvote (${"\\u{1F44D}"} on its first message)`:se?.opening?"Sign in to vote":"Nothing to vote on until its first message";return`<button type="button" class="gsn-cm-post-vote" data-cm="forum-vote" data-vote="1" data-room="${Ee}" data-cm-fk="vote:1:${Ee}" aria-pressed="${yt}" aria-label="Upvote ${y(He)}" title="${Nt}"${Z?"":\' aria-disabled="true"\'}><svg viewBox="5 7 14 8" aria-hidden="true"><path d="M18 14l-6 -6l-6 6h12"/></svg></button>`},Dn=[[se?.opening?`<span class="gsn-cm-post-score">${Or(ue)}</span>`:"",se?.author?`by <b>${y(h(se.author))}</b>`:""].filter(Boolean).join(" "),...Mt?[dt(Mt,Qo(Mt))]:[],`<a href="${qe}" data-cm-topic="${Ee}" class="gsn-cm-post-comments" data-cm-fk="comments:${Ee}" title="Open the inquiry">${qn(Be,"comment","comments",se?.more)}</a>`,`<button type="button" data-cm="forum-pin" data-room="${Ee}" data-cm-fk="pin:${Ee}" aria-pressed="${rt}" title="${rt?"Unpin from sidebar":"Pin to sidebar"}">${rt?"unpin":"pin"}</button>`],xt=ye?.image&&T(ye.image.url)?ye.image:void 0;return[`<li class="gsn-cm-post${N?" voted":""}${O.unread?" unread":""}">\n        <span class="gsn-cm-post-rank" aria-hidden="true">${String(P+1).padStart(2,"0")}</span>\n        <div class="gsn-cm-post-votes">${jt()}</div>\n        <div class="gsn-cm-post-main">\n          <p class="gsn-cm-post-title">${de?`<a href="${y(de)}" target="_blank" rel="noopener noreferrer" data-cm-fk="title:${Ee}">${ge(He)}</a>`:`<a href="${qe}" data-cm-topic="${Ee}" data-cm-fk="title:${Ee}">${ge(He)}</a>`}${de?` <a class="gsn-cm-post-site" href="${y(de)}" target="_blank" rel="noopener noreferrer" data-cm-fk="site:${Ee}">${y(er(de))}${ae("out")}</a>`:""}</p>\n          <p class="gsn-cm-post-meta">${Dn.map(yt=>`<span>${yt}</span>`).join("")}</p>\n        </div>\n        ${xt?`<img class="gsn-cm-post-thumb" src="${y(xt.url)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`:""}\n        <div class="gsn-cm-post-talk">\n          <small>${O.unread?`<span class="gsn-cm-post-new">${O.unread>99?"99+":O.unread} new</span>`:O.latest?dt(O.latest,Qo(O.latest)):""}</small>\n        </div>\n      </li>`]});return C.length?`<ol class="gsn-cm-posts">${C.join("")}</ol>`:l("No inquiries match your search.")},ou=()=>`<div class="gsn-cm-forum-sorts" role="group" aria-label="Order">${uc.map(o=>`<button type="button" data-cm="forum-sort" data-sort="${o}" data-cm-fk="sort:${o}" aria-pressed="${t.forumSort===o}">${o==="a\\u2013z"?"A\\u2013Z":o[0].toUpperCase()+o.slice(1)}</button>`).join("")}</div>\n      <label class="gsn-cm-forum-search">${ae("search")}<input type="search" name="forum-query" aria-label="Search inquiries" placeholder="Search\\u2026" value="${y(t.forumQuery)}" /></label>\n      ${p.status==="connected"&&!st()?`<button type="button" class="gsn-cm-forum-submit" data-cm="new-inquiry" data-cm-fk="submit" aria-label="Submit an inquiry" title="Submit an inquiry">${ae("plus")}<span>Submit</span></button>`:""}`,ru=o=>`<section class="gsn-cm-forum" aria-label="Forum">\n      <div class="gsn-cm-topic-results">${ka(o)}</div>\n    </section>`,La=o=>{let i=0;for(let l of o.reactions.values())i+=un(l);return i},Or=o=>`${o<0?`\\u2212${-o}`:o} point${Math.abs(o)===1?"":"s"}`,_r=o=>`<time datetime="${new Date(o).toISOString()}" title="${y(new Date(o).toLocaleString())}">${y(Qo(o))}</time>`,Ta=(o,i)=>{let l=!!o&&p.status==="connected"&&!st()&&!!p.me,m=!!o&&!!p.me&&un(o.reactions.get(p.me.id)??[])===1,f=l?m?"Take back your vote":"Upvote":o?"Sign in to vote":"Nothing to vote on yet";return`<button type="button" class="gsn-cm-post-vote" data-cm="item-vote" data-id="${y(o?.id??"")}" data-vote="1" data-cm-fk="ivote:1:${y(o?.id??"")}" aria-pressed="${m}" aria-label="Upvote ${y(i)}" title="${f}"${l?"":\' aria-disabled="true"\'}><svg viewBox="5 7 14 8" aria-hidden="true"><path d="M18 14l-6 -6l-6 6h12"/></svg></button>`},Ca=(o,i)=>{if(p.status!=="connected"||st())return"";let l=t.itemDrafts.get(o)??"";return`<div class="gsn-cm-item-form">\n      <textarea name="item-reply:${y(o)}" rows="${o?4:6}" aria-label="${y(i)}" placeholder="${o?"Reply\\u2026":"Add a comment\\u2026"}">${y(l)}</textarea>\n      ${t.itemError&&t.itemReply===o?`<p class="gsn-cm-item-error" role="alert">${y(t.itemError)}</p>`:""}\n      <p class="gsn-cm-item-actions"><button type="button" class="gsn-cm-item-send" data-cm="item-send" data-id="${y(o)}">${o?"reply":"add comment"}</button>${o?\'<button type="button" data-cm="item-cancel">cancel</button>\':""}<small>${navigator.platform.startsWith("Mac")?"\\u2318":"Ctrl"}+Enter</small></p>\n    </div>`},wo=()=>{let o=t.itemEdit;t.itemEdit="",t.itemError="",t.itemDrafts.delete(`edit:${o}`),Ie(),e.querySelector(`[data-cm-fk="edit:${CSS.escape(o)}"]`)?.focus({preventScroll:!0})},iu=o=>{let i=y(o.id),l=t.itemDrafts.get(`edit:${o.id}`)??o.text;return`<div class="gsn-cm-item-form">\n      <textarea name="item-edit:${i}" rows="4" aria-label="Edit your comment">${y(l)}</textarea>\n      ${t.itemError&&t.itemEdit===o.id?`<p class="gsn-cm-item-error" role="alert">${y(t.itemError)}</p>`:""}\n      <p class="gsn-cm-item-actions"><button type="button" class="gsn-cm-item-send" data-cm="item-save" data-id="${i}">save</button><button type="button" data-cm="item-edit-cancel">cancel</button><small>${navigator.platform.startsWith("Mac")?"\\u2318":"Ctrl"}+Enter</small></p>\n    </div>`},au=o=>{let i=p.rooms.get(t.timeline),l=N=>`<p class="gsn-cm-quiet">${N}</p>`,m=N=>`<section class="gsn-cm-forum gsn-cm-item" aria-label="Inquiry">${N}</section>`;if(!i||i===o)return m(l("This inquiry is not here."));let f=p.messages.get(i.id),d=!f||p.hasOlder(i.id),g=(f??[]).filter(N=>!N.notice),w=d?void 0:g[0],{url:j,title:q}=Sa(i),O=p.tallies.get(i.id)?.author||w?.from.id||"",P=w?La(w):0,de=d?[]:g.slice(1),ye=V().has(`pin:${i.id}`),He=[i.description,w?.text??""].map(N=>N.trim()).filter((N,Z,ue)=>N&&N!==i.title.trim()&&!Ys(N)&&ue.indexOf(N)===Z),ee=[`<span>${[w?`<span class="gsn-cm-post-score">${Or(P)}</span>`:"",O?`by <b>${y(h(O))}</b>`:""].filter(Boolean).join(" ")}</span>`,`<span>${_r(In(i))}</span>`,d?"":`<span>${qn(de.length,"comment","comments")}</span>`,`<span><a href="#r/${encodeURIComponent(i.id)}" title="Read it as a chat">chat</a></span>`,`<span><button type="button" data-cm="forum-pin" data-room="${y(i.id)}" data-cm-fk="pin:${y(i.id)}" aria-pressed="${ye}" title="${ye?"Unpin from sidebar":"Pin to sidebar"}">${ye?"unpin":"pin"}</button></span>`].filter(N=>N&&N!=="<span></span>"),se=st()?`<aside class="gsn-cm-item-guest" aria-label="Commenting">\n          <div class="gsn-cm-sealed-slot" data-cm-sealed></div>\n          <div class="gsn-cm-item-guest-text">\n            <p class="gsn-cm-sealed-read" aria-hidden="true">latch \\xB7 ${y(Nr)}</p>\n            <p class="gsn-cm-sealed-hint">Guests can read this inquiry. Sign in with a passkey to comment.</p>\n            <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>\n          </div>\n        </aside>`:"",Ee=`<article class="gsn-cm-item-story${w&&p.me&&un(w.reactions.get(p.me.id)??[])?" voted":""}">\n      <div class="gsn-cm-post-votes">${Ta(w,q)}</div>\n      <div class="gsn-cm-item-main">\n        <h3 class="gsn-cm-post-title">${j?`<a href="${y(j)}" target="_blank" rel="noopener noreferrer">${ge(q)}</a> <a class="gsn-cm-post-site" href="${y(j)}" target="_blank" rel="noopener noreferrer">${y(er(j))}${ae("out")}</a>`:`<span>${ge(q)}</span>`}</h3>\n        <p class="gsn-cm-post-meta">${ee.join("")}</p>\n      </div>\n      <div class="gsn-cm-item-main gsn-cm-item-body">\n        ${He.map(N=>ke(N)).join("")}\n        ${w?Ze(w):""}\n        ${se||Ca("",`Comment on ${q}`)}\n      </div>\n    </article>`;if(!f&&p.sealed.has(i.id))return m(Ee.replace(se,"")+Ra("inquiry"));if(d)return m(Ee+l(p.status==="connected"?"Loading comments\\u2026":"Waiting for the connection\\u2026"));let qe=fc(de.map(N=>({id:N.id,replyTo:N.replyTo,at:N.at,points:La(N),m:N})),w?.id??"",t.itemFolded,t.commentSort).map(({comment:{m:N,points:Z},depth:ue,parent:Be,root:rt,prev:dt,next:Mt,folded:jt,replies:Dn})=>{let xt=y(N.id),yt=h(N.from.id,N.from.name),Nt=(cs,ku)=>cs?`<span><button type="button" data-cm="item-goto" data-id="${y(cs)}">${ku}</button></span>`:"",ls=[`<span><b${N.from.id===O?\' class="op" title="Asked this"\':""}>${y(yt)}</b></span>`,`<span>${_r(N.at)}</span>`,N.edited?\'<span class="gsn-cm-edited" title="Edited">(edited)</span>\':"",Z?`<span>${Or(Z)}</span>`:"",Nt(ue>1?rt:"","root"),Nt(Be,"parent"),Nt(dt,"prev"),Nt(Mt,"next"),`<span><button type="button" class="gsn-cm-item-fold" data-cm="item-fold" data-id="${xt}" data-cm-fk="fold:${xt}" aria-expanded="${!jt}" title="${jt?"Show":"Hide"} this comment${Dn?" and its replies":""}">${jt?`[+${Dn+1}]`:"[\\u2013]"}</button></span>`].filter(Boolean);return`<div class="gsn-cm-item-comment${jt?" folded":""}${ue?" nested":""}${Dn&&!jt?" has-replies":""}" data-cm-item="${xt}" style="--depth:${Math.min(ue,12)}">\n        ${jt?"<span></span>":`<div class="gsn-cm-post-votes">${Ta(N,`${yt}\'s comment`)}</div>`}\n        <div class="gsn-cm-item-main">\n          <p class="gsn-cm-post-meta">${ls.join("")}</p>\n          ${jt?"":`${t.itemEdit===N.id?iu(N):N.text?ke(N.text):""}${Ze(N)}\n          ${t.itemReply===N.id?Ca(N.id,`Reply to ${yt}`):t.itemEdit!==N.id&&p.status==="connected"&&!st()?`<p class="gsn-cm-item-actions"><button type="button" data-cm="item-reply" data-id="${xt}" data-cm-fk="reply:${xt}">reply</button>${p.me&&N.from.id===p.me.id&&N.text?`<button type="button" data-cm="item-edit" data-id="${xt}" data-cm-fk="edit:${xt}">edit</button>`:""}</p>`:""}`}\n        </div>\n      </div>`});return m(Ee+(qe.length?`<section class="gsn-cm-item-comments" aria-label="Comments"><div class="gsn-cm-item-comments-head"><h4>Comments <span>/ ${de.length}</span></h4><div class="gsn-cm-item-sorts" role="group" aria-label="Order comments">${pc.map(N=>`<button type="button" data-cm="comment-sort" data-sort="${N}" data-cm-fk="comment-sort:${N}" aria-pressed="${t.commentSort===N}">${N}</button>`).join("")}</div></div>${qe.join("")}</section>`:`<section class="gsn-cm-item-comments" aria-label="Comments"><h4>Comments <span>/ 0</span></h4>${l(`None yet.${st()?"":" Add the first one above."}`)}</section>`))},Ra=o=>`<div class="gsn-cm-sealed">\n      <div class="gsn-cm-sealed-slot" data-cm-sealed></div>\n      <p class="gsn-cm-sealed-read" aria-hidden="true">latch \\xB7 ${y(Nr)}</p>\n      <p class="gsn-cm-sealed-title">Sealed to guests</p>\n      <p class="gsn-cm-sealed-hint">Guests cannot open this ${o}. Sign in with a passkey to join it.</p>\n      <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>\n    </div>`,js=null,Nr="sealed",lu=()=>{let o=e.querySelector("[data-cm-sealed]");o&&(js||(js=document.createElement("div"),js.className="gsn-cm-sealed-figure",Cl(js,i=>{Nr=i;let l=e.querySelector(".gsn-cm-sealed-read");l&&(l.textContent=`latch \\xB7 ${i}`)})),o.replaceWith(js))},Ie=()=>{let o=p.rooms.get(t.room)??Ut;Ut.description=p.status==="connected"?"No rooms yet. Create one with the + beside Rooms.":p.status==="connecting"?"Connecting to the Apron server\\u2026":"Not connected to the Apron server.";let i=document.activeElement,l=i&&e.contains(i)&&/^(INPUT|TEXTAREA)$/.test(i.tagName)?i.name||(i.hasAttribute("data-cm-picker-q")?"picker":""):"",m=l?i.selectionStart:null,f=bn(),d=i&&e.contains(i)?i.dataset.cmFk:void 0,g=e.dataset.view===t.view&&e.dataset.room===t.room&&(t.view!=="item"||e.dataset.line===t.timeline)?e.querySelector(".gsn-cm-forum")?.scrollTop??0:0,w=bt(),j=w&&w.contains(document.activeElement)?sn(w)??wn:null,q=w?.scrollTop??0,C=e.querySelector(".gsn-cm-feed"),O=!C||!C.clientHeight||performance.now()<yo||C.scrollHeight-C.scrollTop-C.clientHeight<40,P=null;if(C&&!O){let N=C.getBoundingClientRect().top;for(let Z of C.querySelectorAll(".gsn-cm-msg")){let ue=Z.getBoundingClientRect();if(ue.bottom>N){P={id:Z.dataset.msg??"",offset:ue.top-N};break}}}let de=C?.scrollTop??0,ye=e.dataset.line===t.timeline;ye||(t.descOpen=!1,t.search=null,t.roomMenu="",t.away=!1),wm(ye);let He=`\n      <div class="gsn-cm-main">\n        <header class="gsn-cm-head">\n          <div class="gsn-cm-tabs"><h2>${t.view==="chat"&&t.timeline&&t.timeline!==o.id&&p.rooms.has(t.timeline)?`<button type="button" class="gsn-cm-back" data-cm="thread-back" aria-label="Back to ${y(o.title)}" title="Back to ${y(o.title)}">${ae("back")}</button>`:t.view==="item"&&o!==Ut?`<a class="gsn-cm-back" href="#forum/${encodeURIComponent(o.id)}" data-room-view="forum" aria-label="Back to the forum" title="Back to the forum">${ae("back")}</a>`:""}<span class="gsn-cm-pip"></span><span>${ge(o.title)}</span>${t.view==="chat"&&t.timeline&&t.timeline!==o.id&&p.rooms.has(t.timeline)?`<span class="gsn-cm-sub">/ ${ge(p.rooms.get(t.timeline).title)}</span>`:t.view==="forum"&&o!==Ut?\'<span class="gsn-cm-sub">/ Forum</span>\':t.view==="item"&&o!==Ut?`<a class="gsn-cm-sub" href="#forum/${encodeURIComponent(o.id)}" data-room-view="forum" title="Back to the forum">/ Forum</a>`:""}</h2>${o===Ut?"":t.view==="chat"?Nm():ou()}${o===Ut?"":`<button type="button" class="gsn-cm-aside-toggle" data-cm="aside" aria-controls="gsn-cm-aside" aria-expanded="${t.asideOpen}" aria-label="Participants and linked notes" title="Participants and linked notes">${ae("people")}<span>${o.members.size}</span></button>`}${o===Ut?"":nu()}${o===Ut?"":Bm()}</div>\n        </header>\n        ${o===Ut||t.view!=="chat"?"":Pm()+Fm()}\n        ${o===Ut?`<div class="gsn-cm-body"><p class="gsn-cm-quiet">${y(o.description)}</p>${p.status==="offline"?\'<p class="gsn-cm-quiet"><button type="button" class="gsn-cm-more" data-cm="settings">Server settings\\u2026</button></p>\':""}</div>`:t.view==="chat"?W(o):t.view==="item"?au(o):ru(o)}\n      </div>\n      <div class="gsn-cm-scrim" data-cm="aside-close" aria-hidden="true"></div>\n      <aside class="gsn-cm-aside" id="gsn-cm-aside" aria-label="Room details">${o===Ut?"":Om(o)}</aside>`,ee=ye&&C?.isConnected?tu(He,C):null;ee||(e.innerHTML=He),e.dataset.line=t.timeline,e.dataset.view=t.view,e.dataset.room=t.room,e.classList.toggle("aside-open",t.asideOpen);let se=e.querySelector(".gsn-cm-feed"),Ee=e.querySelector(".gsn-cm-forum");if(Ee&&(Ee.scrollTop=g),se&&!ee&&eu(ye?C:null,se),lu(),ia(),sd(e,r),Hd(e,N=>{let Z=N.indexOf(":"),ue=p.findMessage(N.slice(0,Z))?.embeds.find(Be=>Be.id===N.slice(Z+1));return ue?.kind==="terminal"?ue:void 0},De),se){if(ye&&performance.now()<yo)Xe(se);else if(!ye||O)se.scrollTop=se.scrollHeight;else{ee||(se.scrollTop=de);let Z=P?se.querySelector(`[data-msg="${CSS.escape(P.id)}"]`):null,ue=Z&&P?Z.getBoundingClientRect().top-se.getBoundingClientRect().top-P.offset:0;Math.abs(ue)>=1&&(se.scrollTop+=ue)}(se.scrollTop<Ha||se.scrollHeight<=se.clientHeight+4)&&Dr(),$e(se);let N=t.jump;if(N&&N.room===t.timeline&&p.messages.has(N.room)){let Z=se.querySelector(`[data-msg="${CSS.escape(N.id)}"]`);if(Z){t.jump=null,N.glide&&ye?(rs={id:N.id,until:performance.now()+Qm},le(se,qr(se,Z))):se.scrollTop=qr(se,Z),Z.classList.remove("flash"),Z.offsetWidth,Z.classList.add("flash");let ue=()=>Z.classList.remove("flash");Z.addEventListener("animationend",ue,{once:!0}),window.setTimeout(ue,2600)}else p.hasOlder(N.room)&&N.tries<40?p.loadingOlder.has(N.room)||(N.tries++,p.loadOlder(N.room)):t.jump=null}else if(rs){let Z=ye?se.querySelector(`[data-msg="${CSS.escape(rs.id)}"]`):null;!Z||performance.now()>rs.until?rs=null:le(se,qr(se,Z))}}if(l){let N=l==="picker"?e.querySelector("[data-cm-picker-q]"):e.querySelector(`:is(input, textarea)[name="${l}"]`);N?.focus(),N&&m!==null&&N.type!=="url"&&N.setSelectionRange(m,m)}xr(f),d&&e.querySelector(`[data-cm-fk="${CSS.escape(d)}"]`)?.focus({preventScroll:!0}),t.view==="item"&&p.hasOlder(t.timeline)&&!p.loadingOlder.has(t.timeline)&&p.loadOlder(t.timeline);let qe=bt();qe&&(qe.scrollTop=q,Jd(qe),j&&(qe.focus({preventScroll:!0}),Vi(qe,Math.min(j.start,t.draft.length),Math.min(j.end,t.draft.length)))),Hs()},Ha=400,cu=250,Aa=0,Pr=0,$o=0,Dr=()=>{let o=t.timeline;if(!o||!p.hasOlder(o)||p.loadingOlder.has(o))return;let i=Aa+cu-Date.now();if(i>0){clearTimeout(Pr),Pr=window.setTimeout(Dr,i);return}Aa=Date.now(),p.loadOlder(o)},ja=o=>{let i=o.target;!i.classList?.contains("gsn-cm-feed")||$o||($o=requestAnimationFrame(()=>{$o=0,i.isConnected&&(i.scrollTop<Ha&&Dr(),$e(i))}))},Is=0,nt=()=>{if(cancelAnimationFrame(Is),Is=0,qs){Ur=!0;return}U(),p.typingOnlyIn(t.view==="chat"?t.timeline:"");let o=s.contains(document.activeElement)&&document.activeElement?.tagName==="INPUT";G(),R(),o&&s.querySelector(".gsn-cm-adder input")?.focus(),Ie()},_t=()=>{Is||(Is=requestAnimationFrame(nt))},On=new gr(()=>{Cr(),_t()}),bt=()=>e.querySelector(".gsn-cm-composer [data-cm-editor]"),wn=null,qs=!1,Ur=!1,lt=()=>{let o=bt();o&&(o.focus({preventScroll:!0}),Vi(o,t.draft.length),wn={start:t.draft.length,end:t.draft.length})},Ia=o=>o.split(/\\s+/).filter(Boolean).length,qa=()=>{let o=t.cleared;if(!o||t.editing)return"";let i=Ia(o.text);return`<div class="gsn-cm-restore"><button type="button" class="gsn-cm-restore-go" data-cm="restore-draft">Restore</button><span>${i} word${i===1?"":"s"} removed</span><button type="button" class="gsn-cm-restore-x" data-cm="restore-dismiss" aria-label="Dismiss" title="Dismiss">${ae("close")}</button></div>`},Eo=(o=!1)=>{let i=e.querySelector(".gsn-cm-restore-slot");i&&(i.innerHTML=qa(),o&&i.firstElementChild?.classList.add("enter"))},Br=o=>{if(t.editing||o===t.draft)return;let i=t.draft,l=0;for(;l<o.length&&l<i.length&&o[l]===i[l];)l++;let m=0;for(;m<o.length-l&&m<i.length-l&&o[o.length-1-m]===i[i.length-1-m];)m++;let f=o.slice(l,o.length-m);Ia(f)>=3&&f.trim().length>=o.trim().length/2?(t.cleared={text:o},Eo(!0)):t.cleared&&i.includes(t.cleared.text.trim())&&(t.cleared=null,Eo())},du=()=>{let o=t.cleared;if(!o)return;let i=t.draft;t.draft=o.text,t.cleared=i.trim()?{text:i}:null,t.sendError="",lt(),Zt(t.draft.length),$n(t.draft.length,!1),Eo(!0)},Kt=[{text:"",caret:0,at:0}],_n=0,$n=(o,i)=>{let l=Date.now();Kt.length=_n+1;let m=Kt[_n];i&&l-m.at<600&&_n>0?(m.text=t.draft,m.caret=o,m.at=l):(Kt.push({text:t.draft,caret:o,at:l}),Kt.length>200&&Kt.shift(),_n=Kt.length-1)},Fr=()=>{Kt.length=0,Kt.push({text:t.draft,caret:t.draft.length,at:0}),_n=0},Zt=(o,i=o)=>{let l=bt();if(!l)return;let m=l.scrollTop;l.innerHTML=Fd(t.draft),l.classList.toggle("empty",t.draft===""),xm(),Im(),l.scrollTop=m,Vi(l,o,i),wn={start:o,end:i},Hs(),clearTimeout(Rr),Rr=window.setTimeout(Cr,400);let f=window.getSelection(),d=f?.rangeCount?f.getRangeAt(0).getBoundingClientRect():null,g=l.getBoundingClientRect();d&&d.height&&(d.bottom>g.bottom?l.scrollTop+=d.bottom-g.bottom+4:d.top<g.top&&(l.scrollTop-=g.top-d.top+4))},Mo=(o,i=!1)=>{let l=bt();if(!l)return;let m=sn(l)??wn??{start:t.draft.length,end:t.draft.length},f=t.draft,d=zd(t.draft,m.start,m.end,o);t.draft=d.draft,t.sendError="",Zt(d.at),$n(d.at,i),Br(f)},mu=o=>{let i=bt(),l=i&&sn(i);if(!i||!l)return;let{start:m,end:f}=l,d=t.draft.slice(m-o.length,m),g=t.draft.slice(f,f+o.length);d===o&&g===o?(t.draft=t.draft.slice(0,m-o.length)+t.draft.slice(m,f)+t.draft.slice(f+o.length),Zt(m-o.length,f-o.length)):(t.draft=t.draft.slice(0,m)+o+t.draft.slice(m,f)+o+t.draft.slice(f),Zt(m+o.length,f+o.length)),$n(wn.end,!1)},Oa=o=>{let i=_n+o;if(i<0||i>=Kt.length)return;_n=i;let l=t.draft;t.draft=Kt[i].text,Zt(Kt[i].caret),Br(l)},_a=()=>{let o=bt();if(!o||qs)return;let i=[...o.querySelectorAll("img:not([data-cm-editor-emoji])")];i.length&&(Promise.all(i.map(async(d,g)=>{try{let w=await(await fetch(d.src)).blob(),j=(w.type.split("/")[1]||"png").replace("jpeg","jpg");return new File([w],`image${g?`-${g+1}`:""}.${j}`,{type:w.type})}catch{return null}})).then(d=>_s(d.filter(g=>!!g))),i.forEach(d=>d.remove()));let l=sn(o),m=t.draft;t.draft=Xi(o),t.sendError="";let f=Math.min(l?.end??t.draft.length,t.draft.length);Zt(f),$n(f,!0),Br(m)},Na=o=>{t.asideOpen=o,e.classList.toggle("aside-open",o),e.querySelector(".gsn-cm-aside-toggle")?.setAttribute("aria-expanded",String(o))},En=o=>{t.sendError=o.message||"That did not go through.",_t()},Ct=null,ln=null,zr,Pa=0,cn=()=>{Ct&&(Ct.remove(),Ct=ln=null,zr?.(),zr=void 0,document.removeEventListener("pointerdown",Da,!0),window.removeEventListener("resize",So),window.visualViewport?.removeEventListener("resize",So),e.removeEventListener("wheel",xo),e.removeEventListener("touchmove",xo))},xo=o=>{o.target?.closest?.(".gsn-cm-feed")&&o.preventDefault()},Da=o=>{let i=o.target;Ct?.contains(i)||i.closest?.(\'[data-cm="emoji"], [data-cm-react-open]\')||cn()},So=()=>{if(!Ct||ln===null)return;let o=ln?e.querySelector(`[data-msg="${CSS.escape(ln)}"]`):null,i=ln?o?.querySelector(".gsn-cm-acts [data-cm-react-open]")??o?.querySelector(".gsn-cm-acts")??null:e.querySelector(\'[data-cm="emoji"]\');i?Wr(i.getBoundingClientRect()):cn()},Wr=o=>{if(!Ct)return;let{width:i,height:l}=Ct.getBoundingClientRect();if(ln&&o.left-i-8>=8){Ct.style.left=`${o.left-i-8}px`,Ct.style.top=`${Math.max(8,Math.min(o.top-32,window.innerHeight-l-8))}px`;return}let m=Math.min(o.right-i,window.innerWidth-i-8),f=o.top-l-8>=8?o.top-l-8:Math.min(o.bottom+8,window.innerHeight-l-8);Ct.style.left=`${Math.max(8,m)}px`,Ct.style.top=`${Math.max(8,f)}px`},Gr,Kr=()=>$?e.querySelector(`[data-cm-profile="${CSS.escape($)}"]`):null,uu={online:["Online","connected"],dnd:["Do not disturb","dnd"],idle:["Idle","away"]},Ua=(o,i)=>{if(o===p.me?.id)return Ii();let[l,m]=uu[i]??["Offline","off"];return{label:l,dot:m}},pu=o=>{let i=o===p.me?.id,l=(i?p.me:p.users.get(o))??{id:o,name:o,status:""},m=h(o,l.name),{label:f,dot:d}=Ua(o,l.status),g=l.bio?.trim(),w=[...p.rooms.values()].filter(C=>!C.parent&&C.members.has(o)),j=!st()&&!!bt(),q=!o.startsWith("~");return`\n      <header>\n        <span class="gsn-cm-profile-av">${Jn({...l,name:m})}<span class="gsn-cm-dot ${y(d)}" title="${y(f)}"></span></span>\n        <div class="gsn-cm-profile-id">\n          <h3><b>${y(m)}</b>${i?\' <span class="gsn-cm-you">(you)</span>\':""}${Hr(o)}</h3>\n          ${q?`<p class="gsn-cm-profile-handle"><span>@${y(o)}</span><button type="button" data-profile="copy" aria-label="Copy @${y(o)}" title="Copy handle">${ae("copy")}</button></p>`:""}\n          <p class="gsn-cm-profile-status">${y(f)}</p>\n        </div>\n        <button type="button" class="gsn-cm-profile-close" data-profile="close" aria-label="Close profile" title="Close">${ae("close")}</button>\n      </header>\n      ${g?`<div class="gsn-cm-profile-bio">${ke(g)}</div>`:""}\n      ${w.length?`<p class="gsn-cm-profile-rooms">Member of ${w.map(C=>`<b>${ge(C.title)}</b>`).join(", ")}</p>`:""}\n      ${j&&q?`<footer><button type="button" data-profile="mention">${ae("at")}<span>Mention</span></button></footer>`:""}`},Vr=()=>{if(!E)return;let o=Kr();if(!o)return Nn();let i=o.getBoundingClientRect(),{width:l,height:m}=E.getBoundingClientRect(),f=i.left-l-16,d=f>=8?f:Math.min(i.left,window.innerWidth-l-8),g=f>=8?Math.min(i.top-12,window.innerHeight-m-8):Math.min(i.bottom+8,window.innerHeight-m-8);E.style.left=`${Math.max(8,d)}px`,E.style.top=`${Math.max(8,g)}px`},Ba=()=>{if(!E)return;let o=pu($);if(E.dataset.html===o)return;E.dataset.html=o;let i=document.activeElement?.dataset.profile;E.innerHTML=o,i&&E.querySelector(`[data-profile="${i}"]`)?.focus(),Vr()},Fa=o=>{let i=o.target;E?.contains(i)||i.closest?.("[data-cm-profile]")||Nn()},za=o=>{o.key!=="Escape"||!E||(o.preventDefault(),o.stopPropagation(),Nn(!0))};function Nn(o=!1){if(!E)return;let i=Kr();E.remove(),E=null,$="",Gr?.(),Gr=void 0,document.removeEventListener("pointerdown",Fa,!0),document.removeEventListener("keydown",za,!0),window.removeEventListener("resize",Vr),i?.setAttribute("aria-expanded","false"),o&&i?.focus({preventScroll:!0})}let gu=o=>{let i=bt();if(!i)return;let l=Math.min(sn(i)?.end??wn?.end??t.draft.length,t.draft.length),m=t.draft.slice(0,l),f=t.draft.slice(l),d=`${m&&!/\\s$/.test(m)?" ":""}@${o}${f.startsWith(" ")?"":" "}`;t.draft=m+d+f,Nn(),Ie();let g=bt();g?.focus({preventScroll:!0});let w=l+d.length+(f.startsWith(" ")?1:0);g&&Zt(w),$n(w,!1)},fu=o=>{let i=$===o;if(Nn(),i)return;$=o;let l=document.createElement("div");l.className="gsn-cm-profile",l.setAttribute("role","dialog"),l.setAttribute("aria-label",`Profile of ${h(o)}`),l.tabIndex=-1,E=l,(e.closest("#gsn-app")??document.body).append(l),Ba(),Kr()?.setAttribute("aria-expanded","true"),l.addEventListener("click",m=>{let f=m.target.closest("[data-profile]")?.dataset.profile;if(f==="close")Nn(!0);else if(f==="mention")gu($);else if(f==="copy"){let d=m.target.closest("[data-profile]");navigator.clipboard?.writeText(`@${$}`).then(()=>{d.title="Copied",d.classList.add("copied"),window.setTimeout(()=>{d.title="Copy handle",d.classList.remove("copied")},1200)})}}),Gr=p.subscribe(()=>requestAnimationFrame(Ba)),document.addEventListener("pointerdown",Fa,!0),document.addEventListener("keydown",za,!0),window.addEventListener("resize",Vr),l.focus({preventScroll:!0})},hu=o=>{let i=ln;if(cn(),i===null||!o)return;if(i){Le(i,o);return}let l=Math.min(Pa,t.draft.length),m=zd(t.draft,l,l,o);t.draft=m.draft,Ie();let f=bt();f?.focus({preventScroll:!0}),f&&Zt(m.at),$n(m.at,!1)},Wa=(o,i)=>{let l=ln===i;if(cn(),l)return;let m=bt();Pa=(m&&sn(m)?.end)??wn?.end??t.draft.length,ln=i;let f=o.querySelector("svg.gsn-cm-face");f&&(Ni(f,!0),window.setTimeout(()=>Ni(f,!1),800));let d=o.getBoundingClientRect(),g=i?p.findMessage(i):void 0,w=(g?.text??"").replace(Qd,(ee,se,Ee)=>Ee??se??ee),j=document.createElement("div");j.className="gsn-cm-emoji-pop",j.setAttribute("role","dialog"),j.setAttribute("aria-label",g?"React with an emoji":"Insert an emoji"),j.innerHTML=`<div class="gsn-cm-emoji-zoom">${g?`<p class="gsn-cm-emoji-head">React to <b>${y(h(g.from.id,g.from.name))}</b> <span>\\u201C${y(w.slice(0,80))}\\u201D</span></p>`:""}\n    <div class="gsn-cm-emoji-body">\n      <div class="gsn-cm-emoji-standard"><p class="gsn-cm-quiet">Loading emoji\\u2026</p></div>\n    </div>\n    <p class="gsn-cm-emoji-foot" aria-hidden="true"><span class="gsn-cm-emoji-foot-glyph"></span><span class="gsn-cm-emoji-foot-code"></span></p></div>`;let q=j.querySelector(".gsn-cm-emoji-standard"),C,O=window.matchMedia("(prefers-reduced-motion: reduce)").matches,P=()=>{C&&(C.customEmoji=[...p.emoji].filter(([,ee])=>!ee.hidden).map(([ee,se])=>{let Ee=ee.slice(1,-1);return{name:Ee,shortcodes:[Ee,...se.tags],url:O&&se.staticUrl?se.staticUrl:se.url,category:se.category||"Server"}}))},de,ye=p.server,He=()=>{if(p.server!==ye)return cn();de!==p.emoji&&(de=p.emoji,P())};j.addEventListener("keydown",ee=>{ee.key==="Escape"&&(ee.stopPropagation(),cn(),i?(o.isConnected?o:e.querySelector(`[data-cm-react-open="${CSS.escape(i)}"]`))?.focus({preventScroll:!0}):lt())}),(e.closest("#gsn-app")??document.body).append(j),Ct=j,zr=p.subscribe(He),Wr(d),document.addEventListener("pointerdown",Da,!0),e.addEventListener("wheel",xo,{passive:!1}),e.addEventListener("touchmove",xo,{passive:!1}),window.addEventListener("resize",So),window.visualViewport?.addEventListener("resize",So),Vd().then(()=>{if(Ct!==j)return;let ee=document.createElement("emoji-picker");ee.setAttribute("data-source",Kd),C=ee,de=p.emoji,P(),ee.addEventListener("emoji-click",se=>{let Ee=se.detail;hu(Ee.unicode??(Ee.name?`:${Ee.name}:`:""))}),q.replaceChildren(ee),ud(ee,g?"Find the perfect reaction":"Find the perfect emoji"),pd(ee,j.querySelector(".gsn-cm-emoji-foot")),fd(ee),Wr(d),yr()||requestAnimationFrame(()=>{Ct===j&&ee.shadowRoot?.querySelector("input")?.focus()})}).catch(()=>{let ee=q.querySelector(".gsn-cm-quiet");ee&&(ee.textContent="Could not load the emoji picker.")})},bu=o=>new URL(`${r("chat")}#m/${encodeURIComponent(o.room)}/${encodeURIComponent(o.id)}`,window.location.origin).href,Os=0,ko=async o=>{if(window.isSecureContext&&navigator.clipboard)return navigator.clipboard.writeText(o);let i=document.createElement("textarea");i.value=o,i.setAttribute("readonly",""),i.style.cssText="position:fixed;top:0;left:0;opacity:0;pointer-events:none",document.body.append(i),i.select(),i.setSelectionRange(0,o.length);let l=document.execCommand("copy");if(i.remove(),!l)throw new Error("copy refused")},Ga=(o,i)=>{ko(o).then(()=>{let l=i.slice(i.indexOf(":")+1);t.copied=i,Ve(l),clearTimeout(Os),Os=window.setTimeout(()=>{t.copied="",t.moreFor="",Ve(l)},900)}).catch(()=>En(new Error("Could not copy to the clipboard.")))},yu=async o=>{let i=o.closest(".md-code-block")?.querySelector(".md-pre > code"),l=o.parentElement?.querySelector(".md-copy-status");if(!i||!l)return;try{await ko(i.textContent??"")}catch{En(new Error("Could not copy to the clipboard."));return}if(!o.isConnected)return;for(let d of l.getAnimations())d.cancel();o.dataset.copied="",l.textContent="Copied";let m=matchMedia("(prefers-reduced-motion: reduce)").matches?"0 0":"0 -16px",f=l.animate([{opacity:1,translate:"0 0",offset:0},{opacity:1,translate:"0 0",offset:.06,easing:"cubic-bezier(0.22, 1, 0.36, 1)"},{opacity:0,translate:m,offset:.26},{opacity:0,translate:m,offset:1}],3e3);f.onfinish=()=>{delete o.dataset.copied,l.textContent=""}},Ka=o=>{if(t.roomMenu&&!o.target.closest?.(".gsn-cm-room-more")&&Jm(),t.select?.menu&&!o.target.closest?.(".gsn-cm-sel-pop")&&(t.select.menu=!1,e.querySelector(".gsn-cm-sel-menu")?.remove(),e.querySelector(\'[data-cm="sel-menu"]\')?.setAttribute("aria-expanded","false")),!t.moreFor||o.target.closest?.(".gsn-cm-acts.open, [data-cm-more]"))return;let i=t.moreFor;t.moreFor="",Ve(i)},Yr=()=>{let o=/^#(r|threads|forum|item)\\/([^/]+)$/.exec(window.location.hash),i=/^#m\\/([^/]+)\\/([^/]+)$/.exec(window.location.hash);try{if(o)ce=decodeURIComponent(o[2]),t.view=o[1]==="r"?"chat":o[1]==="item"?"item":"forum",t.jump=null;else if(i)ce="",t.view="chat",t.jump={room:decodeURIComponent(i[1]),id:decodeURIComponent(i[2]),tries:0};else return}catch{return}v(),t.moreFor="",_t()},vu=(o,i)=>{let l=jn();if(l)switch(o){case"room-menu":t.roomMenu=t.roomMenu?"":"open",Ie(),e.querySelector(".gsn-cm-room-menu button")?.focus({preventScroll:!0});return;case"room-menu-back":t.roomMenu="open",Ie(),e.querySelector(\'.gsn-cm-room-menu [data-cm="mute-menu"]\')?.focus({preventScroll:!0});return;case"search":return t.view!=="chat"&&jr("chat"),va();case"shortcuts":t.roomMenu="",Ie(),$a();return;case"room-link":ko(zm(l)).then(()=>{t.copied=`room:${l.id}`,Ie(),clearTimeout(Os),Os=window.setTimeout(()=>{t.copied="",t.roomMenu="",Ie()},900)}).catch(()=>En(new Error("Could not copy to the clipboard.")));return;case"mute-menu":t.roomMenu="mute",Ie(),e.querySelector(\'.gsn-cm-room-menu [data-cm="mute"]\')?.focus({preventScroll:!0});return;case"mute":{let m=Number(i.dataset.min);Ai(l.id,m===-1?-1:Date.now()+m*6e4),t.roomMenu="",nt();return}case"unmute":Ai(l.id,0),t.roomMenu="",nt();return;case"edit-room":t.roomMenu="",Ie(),Ym(l);return;case"leave-ask":t.roomMenu="leave",Ie(),e.querySelector(\'.gsn-cm-room-menu [data-cm="leave"]\')?.focus({preventScroll:!0});return;case"leave":{t.roomMenu="";let m=l.parent&&p.rooms.has(l.parent)?l.parent:"";p.leaveRoom(l.id).then(()=>{if(m)t.timeline=m;else{let f=a().find(d=>d.joined&&d.id!==l.id);t.room=f?.id??"",t.timeline=f?.id??""}nt()}).catch(En),nt();return}}},wu=(o,i)=>{let l=t.select;if(!(!l||l.moving))switch(o){case"sel-cancel":return go();case"sel-between":for(let m of Di(ct(),l.ids))l.ids.add(m);return yn();case"sel-copy":return $m(l);case"sel-menu":l.menu=!l.menu,yn(),l.menu&&e.querySelector(".gsn-cm-sel-menu button")?.focus({preventScroll:!0});return;case"sel-move":return void la(l,Et(l).map(m=>m.id),i.dataset.room??"");case"sel-new":return Em(l)}},Va=o=>{let i=tt(o);if(i){o.preventDefault(),o.stopPropagation(),vm(i.dataset.msg??"",o.shiftKey);return}let l=o.target?.closest("[data-room-view], [data-cm-topic]");if(l){if(o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||o.button!==0)return;if(o.preventDefault(),o.stopPropagation(),l.dataset.roomView)jr(l.dataset.roomView);else if(l.dataset.cmTopic){let g=l.dataset.cmTopic;p.rooms.has(g)&&As(g)}return}let m=o.target?.closest("a.gsn-cm-shot");if(m&&o.button===0&&!o.metaKey&&!o.ctrlKey&&!o.shiftKey&&!o.altKey){let g=m.querySelector("img");o.preventDefault(),o.stopPropagation(),wa(m.href,g?.alt||m.title,m);return}o.target?.closest(\'a[target="_blank"]\')&&o.stopPropagation();let f=o.target?.closest("[data-cm], [data-cm-room], [data-cm-thread], [data-cm-reply], [data-cm-thread-from], [data-cm-react], [data-cm-react-open], [data-cm-att-remove], [data-cm-link-remove], [data-cm-att-rename], [data-cm-att-view], [data-cm-yt], [data-cm-term], [data-cm-more], [data-cm-select], [data-cm-pick-from], [data-cm-link], [data-cm-add], [data-cm-pick], [data-cm-copy], [data-cm-delete], [data-cm-edit], [data-cm-goto], [data-cm-found], [data-cm-notice-dismiss], [data-cm-profile], [data-cm-embed-remove]");if(!f||f.getAttribute("aria-disabled")==="true")return;let d=f.dataset;if(d.cm?.startsWith("sel-")){wu(d.cm,f);return}if(d.cmPickFrom){aa(d.cmPickFrom);return}if(d.cm==="toggle-code"){let g=f.closest(".md-code-block");if(!g)return;let w=g.toggleAttribute("data-collapsed");f.setAttribute("aria-expanded",String(!w)),f.setAttribute("aria-label",w?"Expand code":"Collapse code");return}if(d.cm==="download-code"){let g=f.closest(".md-code-block")?.querySelector(".md-pre > code");if(!g)return;let w=new Blob([g.textContent??""],{type:"text/plain;charset=utf-8"}),j=URL.createObjectURL(w),q=document.createElement("a");q.href=j,q.download=kc(g.dataset.codeLanguage),document.body.append(q),q.click(),q.remove(),setTimeout(()=>URL.revokeObjectURL(j),0);return}if(d.cm==="copy-code"){yu(f);return}if(d.cm==="new-inquiry"){let g=p.rooms.get(t.room);g&&Gm(g);return}if(d.cm==="restore-draft"){du();return}if(d.cm==="restore-dismiss"){t.cleared=null,Eo(),lt();return}if(d.cm==="present"){ht();return}if(d.cm==="thread-back"){if(!t.room)return;window.history.pushState(window.history.state,"",`#r/${encodeURIComponent(t.room)}`),an(t.room,!1);return}if(d.cm==="item-vote"){p.voteMessage(d.id??"",d.vote==="-1"?-1:1).catch(g=>{f.title=g.message||"That vote did not go through."});return}if(d.cm==="item-fold"){let g=d.id??"";t.itemFolded.delete(g)||t.itemFolded.add(g),Ie();return}if(d.cm==="item-reply"){t.itemReply=d.id??"",t.itemEdit="",t.itemError="",Ie(),e.querySelector(`textarea[name="item-reply:${CSS.escape(t.itemReply)}"]`)?.focus();return}if(d.cm==="item-edit"){t.itemEdit=d.id??"",t.itemReply="",t.itemError="",Ie();let g=e.querySelector(`textarea[name="item-edit:${CSS.escape(t.itemEdit)}"]`);g?.focus(),g?.setSelectionRange(g.value.length,g.value.length);return}if(d.cm==="item-edit-cancel"){wo();return}if(d.cm==="item-save"){let g=d.id??"",w=p.findMessage(g),j=(t.itemDrafts.get(`edit:${g}`)??w?.text??"").trim();if(!w||f.getAttribute("aria-busy")==="true")return;if(!j&&!w.embeds.length){t.itemError="A comment needs some text. To remove it, use Delete in its menu.",Ie();return}if(j===w.text.trim()){wo();return}f.setAttribute("aria-busy","true"),t.itemError="",p.editMessage(g,j).then(()=>{t.itemDrafts.delete(`edit:${g}`),t.itemEdit===g?wo():Ie()}).catch(q=>{t.itemEdit=g,t.itemError=`Couldn\'t save that edit: ${q?.message||"the server refused"}`,Ie()});return}if(d.cm==="item-cancel"){let g=t.itemReply;t.itemReply="",t.itemError="",Ie(),e.querySelector(`[data-cm-fk="reply:${CSS.escape(g)}"]`)?.focus({preventScroll:!0});return}if(d.cm==="item-goto"){let g=e.querySelector(`[data-cm-item="${CSS.escape(d.id??"")}"]`);g?.scrollIntoView({block:"start",behavior:"smooth"}),g?.querySelector(".gsn-cm-item-fold")?.focus({preventScroll:!0});return}if(d.cm==="item-send"){let g=d.id??"",w=(t.itemDrafts.get(g)??"").trim(),j=t.timeline;if(!w||f.getAttribute("aria-busy")==="true")return;f.setAttribute("aria-busy","true"),t.itemError="",p.send(j,w,g||void 0).then(()=>{t.itemDrafts.delete(g),t.itemReply===g&&(t.itemReply=""),Ie()}).catch(q=>{t.itemReply=g,t.itemError=q.message||"That comment did not go through.",Ie()});return}if(d.cm==="comment-sort"){t.commentSort=d.sort,Ie(),e.querySelector(`[data-cm-fk="comment-sort:${CSS.escape(t.commentSort)}"]`)?.focus({preventScroll:!0});return}if(d.cm==="forum-sort"){t.forumSort=d.sort,t.view==="item"?Ar(t.room):Ie();return}if(d.cm==="forum-vote"){p.toggleVote(d.room??"",d.vote==="-1"?-1:1).catch(g=>{f.title=g.message||"That vote did not go through."});return}if(d.cm==="forum-pin"){let g=V(),w=`pin:${d.room}`;g.delete(w)||g.add(w);try{localStorage.setItem(D(),JSON.stringify([...g]))}catch{}nt();return}if(t.moreFor&&f.closest(".gsn-cm-acts.open")&&!d.cmCopy&&!d.cmLink&&!d.cmDelete&&(t.moreFor=""),d.cmDelete||(t.confirmDelete=""),d.cm&&d.cm.startsWith("room-menu")||["search","shortcuts","room-link","mute-menu","mute","unmute","edit-room","leave-ask","leave"].includes(d.cm??"")){vu(d.cm,f);return}if(d.cmFound){t.jump={room:t.timeline,id:d.cmFound,tries:0},_t();return}if(d.cm==="desc"){t.descOpen=!t.descOpen,Ie();return}if(d.cm==="search-close"){t.search=null,Ie(),lt();return}if(d.cm==="search-older"){p.loadOlder(t.timeline);return}if(d.cmGoto){o.preventDefault(),o.stopPropagation(),$t?.();let g=d.id===void 0?`#r/${encodeURIComponent(d.cmGoto)}`:`#m/${encodeURIComponent(d.cmGoto)}/${encodeURIComponent(d.id)}`;window.location.hash!==g&&window.history.pushState(window.history.state,"",g),t.view="chat",d.id===void 0?(t.jump=null,ce=d.cmGoto):t.jump={room:d.cmGoto,id:d.id,tries:0,glide:!0},t.asideOpen=!1,_t()}else if(d.cm==="toggle-room"&&d.room){let g=p.rooms.get(d.room);if(!g)return;let w=Y(d.room),j=`[data-cm="toggle-room"][data-room="${CSS.escape(d.room)}"]`;if(d.room!==t.room){t.adding="",an(d.room,!1);let q=s.querySelector(j);q&&(he(g,q,!1),q.closest(".gsn-cm-room")?.getBoundingClientRect(),he(g,q,!0),q.focus())}else{let q=M.delete(w);q||M.add(w),he(g,f,q),f.focus()}}else if(d.cmRoom||d.cmThread)d.cmRoom&&d.cmRoom!==t.room&&(t.adding=""),t.view!=="chat"?d.cmThread?As(d.cmThread):Ar(d.cmRoom):an(d.cmRoom??d.cmThread);else if(d.cmReply)t.replyTo=d.cmReply,nt(),lt();else if(d.cmThreadFrom){let g=p.findMessage(d.cmThreadFrom),w=p.rooms.get(t.room);if(!g||!w)return;p.createRoom(Ui(g.text),w.id,g.id).then(j=>{t.timeline=j,t.replyTo=g.id,nt(),lt()}).catch(En)}else if(d.cmMore){let g=t.moreFor;t.moreFor=g===d.cmMore?"":d.cmMore,g&&g!==d.cmMore&&Ve(g),Ve(d.cmMore),e.querySelector(".gsn-cm-acts.open button")?.focus({preventScroll:!0})}else if(d.cmEdit)t.moreFor="",Fe(d.cmEdit);else if(d.cm==="cancel-edit")v(),nt(),lt();else if(d.cmEmbedRemove){let g=d.cmEmbedRemove,w=p.findMessage(g);p.removeEmbed(g,d.embed??"").catch(j=>{w&&p.notice(w.room,`Couldn\'t remove that embed: ${j?.message||"the server refused"}`)})}else if(d.cmDelete){let g=d.cmDelete;if(t.confirmDelete!==g){t.confirmDelete=g,Ve(g),e.querySelector(`[data-cm-delete="${CSS.escape(g)}"]`)?.focus({preventScroll:!0});return}let w=p.findMessage(g);t.confirmDelete="",t.moreFor="",Ve(g),p.deleteMessage(g).catch(j=>{w&&p.notice(w.room,`Couldn\'t delete that message: ${j?.message||"the server refused"}`)})}else if(d.cmCopy){let g=p.findMessage(d.cmCopy);g&&Ga(g.text,`text:${g.id}`)}else if(d.cmLink){let g=p.findMessage(d.cmLink);g&&Ga(bu(g),`link:${g.id}`)}else if(d.cmSelect){Ie();let g=e.querySelector(`[data-msg="${CSS.escape(d.cmSelect)}"] .gsn-cm-text`);if(g){let w=document.createRange();w.selectNodeContents(g);let j=window.getSelection();j?.removeAllRanges(),j?.addRange(w)}}else if(d.cmReact)Le(d.cmReact,d.emoji??"");else if(d.cmReactOpen){(!f.isConnected||f.closest(".gsn-cm-acts.open"))&&Ie();let g=f.isConnected?f:e.querySelector(`[data-cm-react-open="${CSS.escape(d.cmReactOpen)}"]`)??f;Wa(g,d.cmReactOpen)}else if(d.cmPick)t.picker=!1,t.pickerQuery="",t.draft=`${t.draft}${t.draft&&!t.draft.endsWith(" ")?" ":""}[[${d.cmPick}]] `,nt(),lt();else if(d.cmAdd){let g=d.cmAdd==="thread"?d.room:void 0,w=g!==void 0&&g!==t.room;t.adding=!w&&t.adding===d.cmAdd?"":d.cmAdd,t.addDraft="",w?an(g,!1):(g&&t.adding&&M.delete(Y(g)),nt());let j=s.querySelector(".gsn-cm-adder input");j?.closest(".gsn-cm-adder")?.classList.add("opening");let q=`[data-cm-add="${CSS.escape(d.cmAdd)}"]`,C=s.querySelector(g?q+`[data-room="${CSS.escape(g)}"]`:q);(j??C)?.focus()}else if(d.cm==="inquiry-index"){let g=p.rooms.get(t.room);g&&Km(g)}else if(d.cm==="kick-ask"){let g=p.rooms.get(d.room??"");g&&d.user&&Xm(g,d.user)}else if(d.cm==="people-more")t.peopleMore=!t.peopleMore,Ie();else if(d.cm==="emoji")t.picker=!1,Ie(),Wa(e.querySelector(\'[data-cm="emoji"]\')??f,"");else if(d.cm==="picker")t.select=null,t.picker=!t.picker,cn(),nt(),e.querySelector("[data-cm-picker-q]")?.focus();else if(d.cmProfile)fu(d.cmProfile);else if(d.cmNoticeDismiss)p.dismissNotice(d.cmNoticeDismiss),lt();else if(d.cm==="cancel-reply")t.replyTo="",Ie(),lt();else if(d.cm==="attach")e.querySelector("[data-cm-files]")?.click();else if(d.cmLinkRemove)ho.add(d.cmLinkRemove),Cr(),lt();else if(d.cmAttRemove){let g=t.files.find(w=>w.key===d.cmAttRemove);g?.preview&&URL.revokeObjectURL(g.preview),t.files=t.files.filter(w=>w!==g),Ie(),lt()}else if(d.cmTerm==="copy")Ad(d.key??"",e).then(g=>{f.classList.toggle("done",g),f.title=g?"Copied":"Nothing to copy",window.setTimeout(()=>{f.classList.remove("done"),f.title="Copy"},1200)});else if(d.cmTerm==="expand")jd(d.key??"",d.title??"",ae("close"));else if(d.cmTerm==="fold"){let g=d.key??"",w=!z.has(g);w?z.add(g):z.delete(g);let j=f.closest(".gsn-cm-term"),q=w?"Show the output":"Hide the output";f.setAttribute("aria-expanded",String(!w)),f.setAttribute("aria-label",q),f.title=q,j&&wt(j,w)}else if(d.cmYt)ze(f);else if(d.cmAttView){let g=t.files.find(w=>w.key===d.cmAttView);g?.preview&&wa(g.preview,g.name)}else if(d.cmAttRename){t.renaming=d.cmAttRename,Ie();let g=e.querySelector(\'input[name="att-name"]\');g?.focus();let w=g?.value.lastIndexOf(".")??-1;g?.setSelectionRange(0,w>0?w:g.value.length)}else d.cm==="aside"||d.cm==="aside-close"?Na(d.cm==="aside"?!t.asideOpen:!1):d.cm==="settings"?Xn():d.cm==="signin"&&ys()},$u=0,_s=o=>{let i=[];for(let m of o){if(t.files.length>=qd){t.sendError=`At most ${qd} files in one message.`;break}let f=m.name||`pasted.${(m.type.split("/")[1]||"bin").replace("jpeg","jpg")}`;t.files.push({key:`f${++$u}`,file:m,name:f,preview:m.type.startsWith("image/")?URL.createObjectURL(m):void 0}),i.push(f)}t.files.reduce((m,f)=>m+f.file.size,0)>Od&&(t.sendError=`Files over ${_d(Od)} in one message may be refused.`),i.length&&(Ie(),lt())},Ya=o=>{let i=o.target;if(!i.closest?.(".gsn-cm-composer"))return;let l=[...o.clipboardData?.files??[]];if(l.length){o.preventDefault(),_s(l);return}if(i.closest?.("[data-cm-editor]")){o.preventDefault();let m=(o.clipboardData?.getData("text/plain")??"").replace(/\\r\\n?/g,`\n`);m&&Mo(m)}},is=o=>{let i=o.target.closest?.(".gsn-cm-composer");!i||!o.dataTransfer?.types.includes("Files")||(o.preventDefault(),i.classList.toggle("dropping",o.type==="dragover"),o.type==="drop"&&_s([...o.dataTransfer.files]))},Xa=o=>{let i=t.files.find(m=>m.key===o.dataset.cmAtt),l=o.value.trim();i&&l&&(i.name=l),t.renaming="",Ie(),lt()},Ja=o=>{let i=o.target;i.hasAttribute("data-cm-files")&&i.files?.length&&(_s([...i.files]),i.value="")},Za=o=>{let i=o.target;if(i.hasAttribute?.("data-cm-editor"))_a();else if(i.name==="forum-query"){if(t.forumQuery=i.value,t.view==="item"){Ar(t.room);let f=e.querySelector(\'[name="forum-query"]\');f?.focus(),f?.setSelectionRange(f.value.length,f.value.length);return}let l=p.rooms.get(t.room),m=e.querySelector(".gsn-cm-topic-results");l&&m&&(m.innerHTML=ka(l))}else if(i.name?.startsWith("item-reply:"))t.itemDrafts.set(i.name.slice(11),i.value);else if(i.name?.startsWith("item-edit:"))t.itemDrafts.set(`edit:${i.name.slice(10)}`,i.value);else if(i.name==="title"&&i.closest(".gsn-cm-adder"))t.addDraft=i.value;else if(i.name==="search"&&i.closest(".gsn-cm-search")){t.search=i.value;let l=e.querySelector(".gsn-cm-search-results");l&&(l.innerHTML=ya())}else i.hasAttribute("data-cm-picker-q")&&(t.pickerQuery=i.value,Ie())},Qa=o=>{let i=o.target.closest("[data-cm-form]");if(!i)return;o.preventDefault();let l=i.dataset.cmForm;if(l==="send"&&t.editing){let m=t.editing,f=t.draft.trim(),d=Tr().map(j=>On.ready(p.server,j)),g=p.findMessage(m);if(!f&&!g?.embeds.length)return t.sendError="A message needs some text. To remove it, use Delete in its menu.",nt();let w=t.timeline;p.typing(w,!1),v(),nt(),lt(),g&&Promise.all(d).then(j=>p.editMessage(m,f,j)).catch(j=>{p.notice(w,`Couldn\'t save that edit: ${j?.message||"the server refused"}`)});return}if(l==="send"){let m=t.draft.trim(),f=t.files,d=Tr().map(P=>On.ready(p.server,P));if(!m&&!f.length)return;let g=t.replyTo||void 0,w=t.timeline;t.draft="",t.cleared=null,p.typing(w,!1),Fr(),t.replyTo="",t.picker=!1,t.files=[],t.renaming="",t.sendError="";let j=()=>f.forEach(P=>P.preview&&URL.revokeObjectURL(P.preview)),q=f.map(P=>({file:P.file,name:P.name})),C=vn(m),O=p.commands&&m.startsWith("//")?m.slice(1):m;(C?p.command(w,m,g,q):Promise.all(d).then(P=>p.send(w,O,g,q,P))).then(j).catch(P=>{if(C&&!/^Could not upload/.test(P.message)){t.draft=m,t.replyTo=g??"",t.files=f,p.notice(w,`${m.split(/\\s/)[0]}: ${P.message||"That did not go through."}`),nt();return}/^Could not upload/.test(P.message)?j():(t.draft=m,t.replyTo=g??"",t.files=f),En(P)}),yo=performance.now()+Zm,nt(),lt()}else if(l==="add"){let m=t.addDraft.trim(),f=t.adding==="thread"?t.room:void 0,d=t.adding;if(t.adding="",t.addDraft="",!m)return nt();p.createRoom(m,f).then(g=>{t.view="chat",d==="room"?(t.room=g,t.forumQuery="",t.timeline="",M.delete(Y(g))):t.timeline=g,nt(),n.closeDrawer?.(),lt()}).catch(En)}},el=o=>{let i=o.target;if(i.hasAttribute?.("data-cm-editor")){if(o.isComposing)return;let m=o.ctrlKey||o.metaKey,f=ot??ut;if(f&&!m&&!o.altKey){let g=f.items.length;if(o.key==="ArrowDown"||o.key==="ArrowUp"){o.preventDefault(),f.index=(f.index+(o.key==="ArrowDown"?1:g-1))%g,Lr();return}if(!o.shiftKey&&(o.key==="Tab"||o.key==="Enter")){o.preventDefault(),ot?ua(ot.items[ot.index].id):ut&&pa(ut.items[ut.index].value);return}if(o.key==="Escape"){o.preventDefault(),o.stopPropagation(),ot?Sr=ot.start:kr=f.start,ot=null,ut=null,Lr();return}}if(o.key==="ArrowUp"&&!m&&!o.shiftKey&&!o.altKey&&!t.draft&&!t.editing&&!t.files.length){let g=(p.messages.get(t.timeline)??[]).findLast(w=>w.from.id===p.me?.id&&w.text&&!w.notice);if(g&&!st()){o.preventDefault(),Fe(g.id);return}}if(o.key==="Enter"){o.preventDefault(),o.shiftKey||yr()?Mo(`\n`):i.closest("form")?.requestSubmit();return}let d=o.key.toLowerCase();if(m&&!o.altKey&&(d==="z"||d==="y")){o.preventDefault(),Oa(d==="y"||o.shiftKey?1:-1);return}if(m&&!o.altKey&&!o.shiftKey&&(d==="b"||d==="i"||d==="u")){o.preventDefault(),mu(d==="b"?"**":d==="i"?"*":"__");return}}if(i.name==="att-name"){o.key==="Enter"?(o.preventDefault(),Xa(i)):o.key==="Escape"&&(o.stopPropagation(),t.renaming="",Ie(),lt());return}let l=i.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(i.tagName??"");if((o.ctrlKey||o.metaKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="f"&&(t.view==="forum"||t.view==="item")){o.preventDefault(),e.querySelector(\'[name="forum-query"]\')?.focus();return}if((o.ctrlKey||o.metaKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="f"&&t.view==="chat"&&jn()){o.preventDefault(),va();return}if(o.key==="?"&&!l&&!o.ctrlKey&&!o.metaKey&&!o.altKey){o.preventDefault(),$a();return}if(i.name==="search"&&i.closest?.(".gsn-cm-search")&&o.key==="Enter"){o.preventDefault(),e.querySelector(".gsn-cm-search [data-cm-found]")?.click();return}if((i.name?.startsWith("item-reply:")||i.name?.startsWith("item-edit:"))&&o.key==="Enter"&&(o.ctrlKey||o.metaKey)&&!o.altKey){o.preventDefault(),i.closest(".gsn-cm-item-form")?.querySelector(\'[data-cm="item-send"], [data-cm="item-save"]\')?.click();return}if(o.key==="Escape"){if(t.view==="item"&&!t.roomMenu){if(o.stopPropagation(),t.itemEdit)wo();else if(t.itemReply){let m=t.itemReply;t.itemReply="",t.itemError="",Ie(),e.querySelector(`[data-cm-fk="reply:${CSS.escape(m)}"]`)?.focus({preventScroll:!0})}else jr("forum");return}if(t.roomMenu){o.stopPropagation(),t.roomMenu=t.roomMenu==="mute"?"open":"",Ie(),t.roomMenu||e.querySelector(\'[data-cm="room-menu"]\')?.focus({preventScroll:!0});return}if(t.search!==null){o.stopPropagation(),t.search=null,Ie(),lt();return}if(t.descOpen){o.stopPropagation(),t.descOpen=!1,Ie();return}if(t.asideOpen){o.stopPropagation(),Na(!1),e.querySelector(".gsn-cm-aside-toggle")?.focus();return}if(t.moreFor){o.stopPropagation();let m=t.moreFor;t.moreFor="",Ve(m),e.querySelector(`[data-msg="${CSS.escape(m)}"] [data-cm-more]`)?.focus({preventScroll:!0});return}if(t.picker||t.adding||t.replyTo||t.editing){if(o.stopPropagation(),t.picker)t.picker=!1;else if(t.editing){v(),nt(),lt();return}else t.adding?t.adding="":t.replyTo="";nt()}}},tl=o=>{if(!o.target.hasAttribute?.("data-cm-editor"))return;let i=o.inputType;i==="historyUndo"||i==="historyRedo"?(o.preventDefault(),Oa(i==="historyUndo"?-1:1)):i.startsWith("format")?o.preventDefault():i==="insertParagraph"||i==="insertLineBreak"?(o.preventDefault(),Mo(`\n`)):(i==="insertFromPaste"||i==="insertFromDrop"||i==="insertReplacementText")&&o.dataTransfer?.files.length&&(o.preventDefault(),_s([...o.dataTransfer.files]))},nl=o=>{o.target.hasAttribute?.("data-cm-editor")&&(qs=!0)},sl=o=>{o.target.hasAttribute?.("data-cm-editor")&&(qs=!1,_a(),Ur&&(Ur=!1,_t()))},ol=()=>{let o=bt();if(!o||qs)return;let i=sn(o);i&&(wn=i),Hs()},rl=o=>{let i=o.target.closest?.("[data-cm-mention], [data-cm-emoji-suggestion]");!i||!e.contains(i)||(o.preventDefault(),i.dataset.cmMention?ua(i.dataset.cmMention):i.dataset.cmEmojiSuggestion&&pa(i.dataset.cmEmojiSuggestion))},Lo=o=>{let i=bt(),l=window.getSelection();if(!i||!o.clipboardData||!i.contains(o.target)||!l?.rangeCount)return;let m=l.getRangeAt(0);if(!Array.from(i.querySelectorAll("[data-cm-editor-emoji], [data-cm-editor-atom]")).some(d=>m.intersectsNode(d)))return;let f=sn(i);!f||f.start===f.end||(o.preventDefault(),o.clipboardData.setData("text/plain",t.draft.slice(f.start,f.end)),o.type==="cut"&&Mo(""))},il=o=>{let i=o.target;if(i.hasAttribute?.("data-cm-editor")&&queueMicrotask(Hs),i.name==="att-name"&&t.renaming===i.dataset.cmAtt&&Xa(i),i.closest?.(".gsn-cm-adder")){if(o.relatedTarget?.closest?.("[data-cm-add]"))return;setTimeout(()=>{let m=s.querySelector(".gsn-cm-adder input");!t.adding||!m||document.activeElement===m||t.addDraft.trim()||(t.adding="",t.addDraft="",G())},0)}},Pn=window.visualViewport,as=()=>{if(!Pn)return;let o=e.querySelector(".gsn-cm-feed"),i=!!o&&o.scrollHeight-o.scrollTop-o.clientHeight<60,l=window.innerHeight-Pn.height>80,m=document.documentElement;l?m.style.setProperty("--gsn-vv-h",`${Math.round(Pn.height)}px`):m.style.removeProperty("--gsn-vv-h"),m.classList.toggle("gsn-keyboard",l),l&&(window.scrollY||document.scrollingElement?.scrollTop)&&window.scrollTo(0,0),o&&i&&requestAnimationFrame(()=>o.scrollTop=o.scrollHeight)};Pn?.addEventListener("resize",as),Pn?.addEventListener("scroll",as);let al=o=>{o.target.hasAttribute?.("data-cm-editor")&&(setTimeout(as,50),setTimeout(as,350))};e.addEventListener("focusin",al);let Eu=p.subscribe(_t),Mu=p.onTyping(jm),xu=n.server?zc(n.server):()=>{};Yi.add(_t);let Su=window.setInterval(()=>G(),6e4),ll=[e,s,...n.me?[n.me]:[]];for(let o of ll)o.addEventListener("click",Va),o.addEventListener("input",Za),o.addEventListener("submit",Qa),o.addEventListener("keydown",el),o===e&&o.addEventListener("scroll",ja,!0),o.addEventListener("paste",Ya),o.addEventListener("change",Ja),o.addEventListener("dragover",is),o.addEventListener("dragleave",is),o.addEventListener("drop",is),o.addEventListener("focusout",il),o.addEventListener("beforeinput",tl),o.addEventListener("compositionstart",nl),o.addEventListener("compositionend",sl);return document.addEventListener("pointerdown",Ka,!0),document.addEventListener("selectionchange",ol),document.addEventListener("keydown",ca,!0),e.addEventListener("mousedown",rl),e.addEventListener("mousedown",da),e.addEventListener("copy",Lo),e.addEventListener("cut",Lo),e.addEventListener("wheel",vo,{passive:!0}),e.addEventListener("touchstart",vo,{passive:!0}),window.addEventListener("hashchange",Yr),Yr(),p.ensure(),nt(),()=>{bo?.close(),On.dispose(),clearTimeout(Rr),Eu(),Mu(),xu(),document.removeEventListener("keydown",ca,!0),e.removeEventListener("mousedown",rl),e.removeEventListener("mousedown",da),e.removeEventListener("copy",Lo),e.removeEventListener("cut",Lo),e.removeEventListener("wheel",vo),e.removeEventListener("touchstart",vo),Mi(null),xi(null),p.typing("",!1),Yi.delete(_t),clearInterval(Su),cancelAnimationFrame(Is);for(let o of ll)o.removeEventListener("click",Va),o.removeEventListener("input",Za),o.removeEventListener("submit",Qa),o.removeEventListener("keydown",el),o.removeEventListener("scroll",ja,!0),o.removeEventListener("paste",Ya),o.removeEventListener("change",Ja),o.removeEventListener("dragover",is),o.removeEventListener("dragleave",is),o.removeEventListener("drop",is),o.removeEventListener("focusout",il),o.removeEventListener("beforeinput",tl),o.removeEventListener("compositionstart",nl),o.removeEventListener("compositionend",sl);cn(),Nn(),Dc(),Id(),e.classList.remove("aside-open"),clearTimeout(Os),document.removeEventListener("pointerdown",Ka,!0),Pn?.removeEventListener("resize",as),Pn?.removeEventListener("scroll",as),e.removeEventListener("focusin",al),document.documentElement.style.removeProperty("--gsn-vv-h"),document.documentElement.classList.remove("gsn-keyboard"),document.removeEventListener("selectionchange",ol),window.removeEventListener("hashchange",Yr),clearTimeout(Pr),cancelAnimationFrame($o),t.files.forEach(o=>o.preview&&URL.revokeObjectURL(o.preview)),n.me&&(n.me.innerHTML=""),p.setActive(""),e.innerHTML="",s.innerHTML="",delete e.dataset.line}}var Jt="gsn-tabs",ea="gsn-tab-active",nm="gsn-side",$f=12,Ef=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.4 1.4 0 0 1 0 2l-6.1 6.1a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/></svg>\',Xt="gsn:graph",Mf=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M14 15a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M9 17l5 -1.5"/><path d="M6.5 8.5l7.81 5.37"/><path d="M7 7l8 -1"/></svg>\',xf=n=>n==="tags"||n.startsWith("tags/"),Sf=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="18" r="2"/><circle cx="7" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><path d="M7 8v8M7 8a4 4 0 0 0 4 4h4"/></svg>\',kf=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 4a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M11 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M21 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M5.058 18.306l2.88 -4.606"/><path d="M10.061 10.303l2.877 -4.604"/><path d="M10.065 13.705l2.876 4.6"/><path d="M15.063 5.7l2.881 4.61"/></svg>\',Lf=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/></svg>\',Tf=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l2.757 -7.351a1 1 0 0 1 .936 -.649h12.307a1 1 0 0 1 .986 1.164l-.996 5.211a2 2 0 0 1 -1.964 1.625h-14.026a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v2"/></svg>\',Cf=n=>n.endsWith("/index"),lo=n=>{try{let e=JSON.parse(qt()?.dataset[n]??"[]");return Array.isArray(e)?e:[]}catch{return[]}},ft=document.documentElement,An=window.matchMedia("(max-width: 760px)"),Rf=window.matchMedia("(prefers-color-scheme: dark)"),na=window.matchMedia("(prefers-reduced-motion: reduce)"),Ls=(n,e)=>{try{let s=localStorage.getItem(n);return s?JSON.parse(s):e}catch{return e}},Hn=(n,e)=>{try{localStorage.setItem(n,JSON.stringify(e))}catch{}},qt=()=>document.getElementById("gsn-app");try{for(let n of Object.keys(localStorage))/-checkbox-\\d+$/.test(n)&&localStorage.removeItem(n)}catch{}function hn(n){let e=document.body.dataset.basepath??"",s=n==="index"?"":n;return s.endsWith("/index")&&(s=s.slice(0,-5)),new URL(`${e}/${s}`,window.location.origin)}function ns(n){window.spaNavigate?window.spaNavigate(n,!1):window.location.assign(n)}var sm=()=>!!document.querySelector(".gs-home, [data-gs-construction]");function om(n){let e=Ls(Jt,[]),s=e.filter(r=>r?.slug!==n);s.length!==e.length&&Hn(Jt,s)}function Hf(){let n=document.body.dataset.slug;if(!n)return;if(sm()||n===oa){om(n);return}let s=(document.querySelector(".gsn-note .article-title")?.textContent||document.title).trim(),r=Ls(Jt,[]).filter(c=>c&&typeof c.slug=="string"),t=Ls(ea,null),a=r.findIndex(c=>c.slug===n);if(a>=0)r[a].title=s;else{let c=r.findIndex(u=>u.slug===t);c<0?r.push({slug:n,title:s}):r.splice(c+1,0,{slug:n,title:s})}for(;r.length>$f;){let c=r.findIndex(u=>u.slug!==n);r.splice(c,1)}Hn(Jt,r),Hn(ea,n),Ts(r,n)}function Ts(n,e){let s=document.querySelector("#gsn-app .gsn-tabs");if(!s)return;let r=document.createDocumentFragment(),t=new Set(lo("gsnGit")),a=new Set(lo("gsnSkillsFullscreen")),c=new Set(lo("gsnLinks"));for(let h of n){let b=h.slug===e,E=document.createElement("div");E.className=b?"gsn-tab on":"gsn-tab",E.setAttribute("role","presentation");let $=document.createElement("button");$.className="gsn-t",$.setAttribute("role","tab"),$.setAttribute("aria-selected",String(b)),$.dataset.gsnTab=h.slug,h.slug===Xt?$.insertAdjacentHTML("beforeend",Mf):xf(h.slug)?$.insertAdjacentHTML("beforeend",Ef):t.has(h.slug)?$.insertAdjacentHTML("beforeend",Sf):a.has(h.slug)?$.insertAdjacentHTML("beforeend",kf):c.has(h.slug)?$.insertAdjacentHTML("beforeend",Lf):Cf(h.slug)&&$.insertAdjacentHTML("beforeend",Tf);let M=document.createElement("span");if(M.textContent=h.title,$.appendChild(M),E.appendChild($),n.length>1){let x=document.createElement("button");x.className="gsn-x",x.dataset.gsnClose=h.slug,x.setAttribute("aria-label",`Close ${h.title}`),x.innerHTML=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\',E.appendChild(x)}r.appendChild(E)}s.replaceChildren(r),dc(s);let u=s.querySelector(".gsn-tab.on");if(u){let h=u.offsetLeft-s.offsetLeft;h<s.scrollLeft?s.scrollLeft=h:h+u.offsetWidth>s.scrollLeft+s.clientWidth&&(s.scrollLeft=h+u.offsetWidth-s.clientWidth)}}function Af(n){let e=Ls(Jt,[]);if(n===Xt){let t=e.filter(a=>a.slug!==Xt);Hn(Jt,t),mo(),Ts(t,document.body.dataset.slug??"");return}if(e.filter(t=>t.slug!==Xt).length<=1)return;let s=e.findIndex(t=>t.slug===n);if(s<0)return;e.splice(s,1),Hn(Jt,e);let r=document.body.dataset.slug;if(n===r){let t=c=>c.filter(u=>u.slug!==Xt),a=t(e.slice(0,s)).pop()??t(e.slice(s))[0];Hn(ea,a.slug),ns(hn(a.slug))}else Ts(e,sa())}function jf(n,e,s){let r=Ls(Jt,[]).filter(c=>c&&typeof c.slug=="string"),t=r.filter(c=>c.slug!==n.slug);t.splice(Math.min(e,t.length),0,r.find(c=>c.slug===n.slug)??n),Hn(Jt,t);let a=document.body.dataset.slug??"";s&&n.slug===Xt?Cs():s&&n.slug!==a?ns(hn(n.slug)):Ts(t,sa())}var Wt=null,sa=()=>Wt?Xt:document.body.dataset.slug??"",rm=()=>Ls(Jt,[]).filter(n=>n&&typeof n.slug=="string");function Cs(){let n=qt(),e=n?.querySelector(".gsn-stage");if(!n||!e)return;lm(!1);let s=rm();if(!s.some(r=>r.slug===Xt)){let r=s.findIndex(t=>t.slug===document.body.dataset.slug);s.splice(r<0?s.length:r+1,0,{slug:Xt,title:"Global graph"}),Hn(Jt,s)}if(!Wt){let r=e.querySelector(":scope > .gsn-aside"),t=!r;r||(r=document.createElement("aside"),r.className="gsn-aside",e.append(r));let a=r;n.classList.add("graph-tab");let c=jl({stage:e,aside:a,focus:document.body.dataset.slug??"index",open:u=>ns(hn(u))});Wt={escape:c.escape,destroy:()=>{c.destroy(),t&&a.remove()}}}Ts(s,Xt)}function mo(){Wt&&(Wt.destroy(),Wt=null,qt()?.classList.remove("graph-tab"),Ts(rm(),sa()))}function If(n){Wt=null,n.classList.remove("graph-tab"),window.addCleanup?.(()=>{Wt?.destroy(),Wt=null})}document.addEventListener("click",n=>{n.target?.closest?.("#gsn-app .global-graph-icon")&&(n.preventDefault(),n.stopImmediatePropagation(),Cs())},!0);var Ji=null;document.addEventListener("nav",()=>{Ji?.(),Ji=null;let n=document.querySelector("#gsn-app .graph > .graph-outer"),e=document.body.dataset.slug;!n||!e||(Ji=ql(n,e,s=>ns(hn(s))))});sc({slugUrl:hn,placeTab:jf,decorate:fm});var oa="chat",im="gsn-comms-back",co=null,po=()=>document.body.dataset.slug===oa,ao=0,Zi=0,es=0;function Qi(){let n=qt()?.querySelector("[data-gsn-comms-icon]"),e=n?.getAttribute("data-chat"),s=n?.getAttribute("data-back");if(!n||!e||!s)return;let r=/-?\\d*\\.?\\d+/g,t=s.match(r).map(Number),a=0,c=e.replace(r,u=>{let h=Number(u);return String(h+(t[a++]-h)*ao)});n.setAttribute("d",c)}function Er(n){let e=qt()?.querySelector(\'[data-gsn-action="comms"]\');e?.setAttribute("aria-pressed",String(n));let s=n?"Back":"Chat";e?.setAttribute("aria-label",s),e?.setAttribute("title",s);let r=n?1:0;if(Qi(),na.matches){cancelAnimationFrame(es),es=0,ao=Zi=r,Qi();return}if(r===Zi&&es||(Zi=r,cancelAnimationFrame(es),es=0,ao===r))return;let t=ao,a,c=0,u=h=>{c+=Math.min(h-(a??h),32),a=h;let b=Math.min(1,c/280),E=b*b*(3-2*b);ao=t+(r-t)*E,Qi(),es=b<1?requestAnimationFrame(u):0};es=requestAnimationFrame(u)}function qf(){if(!po()){try{sessionStorage.setItem(im,window.location.href)}catch{}Er(!0),ns(hn(oa))}}function am(){let n="";try{n=sessionStorage.getItem(im)??""}catch{}let e=hn("index");try{let s=new URL(n);s.origin===window.location.origin&&(e=s)}catch{}Er(!1),ns(e)}function lm(n){let e=qt();if(!e||e.classList.contains("comms")===n)return;n&&mo(),co?.(),co=null;let s=e.querySelector("#gsn-comms"),r=e.querySelector(".gsn-comms-side");e.classList.toggle("comms",n),s?.toggleAttribute("hidden",!n),n&&s&&r&&(co=em({panel:s,side:r,me:e.querySelector(".gsn-comms-me"),server:e.querySelector(".gsn-comms-server"),href:t=>hn(t).pathname,closeDrawer:()=>wr(!1)})),Er(n),n&&(e.querySelector(".gsn-side-scroll")?.scrollTo({top:0}),wr(!1))}function Of(){let n=qt();if(n){if(An.matches){wr(!n.classList.contains("drawer"));return}gn(!ft.classList.contains("gsn-noside"))}}function gn(n){ft.classList.toggle("gsn-noside",n);try{localStorage.setItem(nm,n?"closed":"open")}catch{}Rs(),ra()}var cm="gsn-side-w",dm=272,Mr=200,mm=560,_f=120,Nf=420;function ks(){let n=parseFloat(ft.style.getPropertyValue("--gsn-side-w"));return Number.isFinite(n)?n:dm}function uo(){let n=document.querySelector("#gsn-app .gsn-rail")?.offsetWidth??56;return Math.max(Mr,Math.min(mm,window.innerWidth-n-Nf))}function ts(n,e){let s=Math.round(Math.min(uo(),Math.max(Mr,n)));if(ft.style.setProperty("--gsn-side-w",`${s}px`),e)try{localStorage.setItem(cm,String(s))}catch{}ra()}function ra(){let n=document.querySelector("#gsn-app .gsn-side-resize");if(!n)return;let e=ft.classList.contains("gsn-noside");n.setAttribute("aria-valuenow",String(e?0:ks())),n.setAttribute("aria-valuemin","0"),n.setAttribute("aria-valuemax",String(uo()))}var fn=null;document.addEventListener("pointerdown",n=>{let e=n.target?.closest("#gsn-app .gsn-side-resize");if(!e||An.matches||n.button!==0)return;n.preventDefault();let s=document.querySelector("#gsn-app .gsn-side");fn={pointer:n.pointerId,left:s?.getBoundingClientRect().left??56,moved:!1},e.setPointerCapture(n.pointerId),ft.classList.add("gsn-resizing")});document.addEventListener("pointermove",n=>{if(!fn||n.pointerId!==fn.pointer)return;let e=n.clientX-fn.left;fn.moved=!0,e<_f?ft.classList.contains("gsn-noside")||gn(!0):(ft.classList.contains("gsn-noside")&&gn(!1),ts(e,!1))});var um=n=>{!fn||n.pointerId!==fn.pointer||(fn.moved&&!ft.classList.contains("gsn-noside")&&ts(ks(),!0),fn=null,ft.classList.remove("gsn-resizing"))};document.addEventListener("pointerup",um);document.addEventListener("pointercancel",um);document.addEventListener("dblclick",n=>{!n.target?.closest("#gsn-app .gsn-side-resize")||An.matches||(ft.classList.contains("gsn-noside")&&gn(!1),ts(dm,!0))});document.addEventListener("keydown",n=>{if(!n.target?.closest?.("#gsn-app .gsn-side-resize")||An.matches)return;let e=n.shiftKey?48:16,s=ft.classList.contains("gsn-noside");switch(n.key){case"ArrowLeft":if(s)break;ks()-e<Mr?gn(!0):ts(ks()-e,!0);break;case"ArrowRight":s?gn(!1):ts(ks()+e,!0);break;case"Enter":case" ":gn(!s);break;case"Home":gn(!0);break;case"End":s&&gn(!1),ts(uo(),!0);break;default:return}n.preventDefault()});window.addEventListener("resize",()=>{An.matches||ks()<=uo()||ts(uo(),!1)});function Rs(){let n=An.matches?!!qt()?.classList.contains("drawer"):!ft.classList.contains("gsn-noside"),e=po(),s=document.querySelector(\'#gsn-app .gsn-rail [data-gsn-action="side"]\');s?.setAttribute("aria-pressed",String(n));let r=e?n?"Close sidebar":"Open sidebar":"Explorer";s?.setAttribute("title",r),s?.setAttribute("aria-label",e?r:"Toggle explorer");let t=document.querySelector("#gsn-app .gsn-burger");t?.setAttribute("aria-expanded",String(n));let a=e?"sidebar":"explorer";t?.setAttribute("aria-label",n?`Close ${a}`:`Open ${a}`)}function wr(n){let e=qt();!e||e.classList.contains("drawer")===n||(e.classList.toggle("drawer",n),Rs())}var Pf=24,Df=48,on=null;document.addEventListener("touchstart",n=>{on=null;let e=qt();if(!e||!An.matches||n.touches.length!==1)return;let{clientX:s,clientY:r}=n.touches[0],t=e.classList.contains("drawer");(t||s<=Pf)&&(on={x:s,y:r,open:t})},{passive:!0});document.addEventListener("touchmove",n=>{if(!on||ft.classList.contains("gsn-dragging"))return;let e=n.touches[0].clientX-on.x,s=n.touches[0].clientY-on.y;Math.max(Math.abs(e),Math.abs(s))<10||(Math.abs(s)>Math.abs(e)?on=null:Math.abs(e)>=Df&&(on.open===e<0&&wr(!on.open),on=null))},{passive:!0});document.addEventListener("touchend",()=>on=null,{passive:!0});function pm(){document.querySelector(\'#gsn-app [data-gsn-action="reader"]\')?.setAttribute("aria-pressed",String(ft.getAttribute("reader-mode")==="on"))}document.addEventListener("readermodechange",pm);try{ft.classList.toggle("gsn-noside",localStorage.getItem(nm)==="closed");let n=Number(localStorage.getItem(cm));n>=Mr&&n<=mm&&ft.style.setProperty("--gsn-side-w",`${n}px`)}catch{}function Uf(){return ft.getAttribute("saved-theme")==="dark"?"dark":"light"}function gm(n,e){if(ft.setAttribute("saved-theme",n),e)try{localStorage.setItem("theme",n)}catch{}document.dispatchEvent(new CustomEvent("themechange",{detail:{theme:n}}))}Rf.addEventListener("change",n=>{let e=null;try{e=localStorage.getItem("theme")}catch{}e||gm(n.matches?"dark":"light",!1)});function Bf(n){n.querySelectorAll(".folder-container").forEach(e=>{let s=e.parentElement?.querySelector(":scope > .folder-outer > ul");if(!s)return;let r=s.querySelectorAll(":scope > li:not(.overflow-end)").length,t=e.querySelector(":scope > .gsn-count");t||(t=document.createElement("span"),t.className="gsn-count",e.appendChild(t)),t.textContent!==String(r)&&(t.textContent=String(r))})}function fm(n){let e=document.body.dataset.basepath??"",s=[["gsn-construction",new Set(lo("gsnConstruction").map(r=>`${e}/${r}`))],["gsn-git",new Set(lo("gsnGit").map(r=>`${e}/${r}`))],["gsn-skill-tree",new Set([`${e}/skill-tree`])],["gsn-quotes",new Set([`${e}/quotes`])],["gsn-links",new Set([`${e}/links`])],["gsn-about",new Set([`${e}/about`])],["gsn-now",new Set([`${e}/now`])]];n.querySelectorAll("li > a[href]").forEach(r=>{let t=decodeURI(new URL(r.href,window.location.href).pathname).replace(/\\/$/,"");for(let[a,c]of s){let u=c.has(t);r.classList.contains(a)!==u&&r.classList.toggle(a,u)}})}function Ff(n,e){let s=document.body.dataset.slug??"",r=e.querySelector("li > a.active")??(s.endsWith("/index")?e.querySelector(`.folder-container[data-folderpath="${CSS.escape(s)}"]`):null);if(!r)return!1;let t=n.querySelector(".gsn-side-scroll");if(!t||t.clientHeight===0)return!0;let a=t.getBoundingClientRect(),c=r.getBoundingClientRect();return(c.top<a.top||c.bottom>a.bottom)&&(t.scrollTop+=c.top-a.top-(a.height-c.height)/2),!0}document.addEventListener("click",n=>{let e=qt();if(!e)return;let s=n.target;if(!s)return;let r=s.closest("[data-gsn-action]");if(r&&e.contains(r)){switch(n.stopImmediatePropagation(),r.dataset.gsnAction){case"search":e.querySelector(".search-button")?.click();break;case"graph":Cs();break;case"reader":e.querySelector(".gsn-side .readermode")?.click();break;case"side":Of();break;case"comms":po()?am():qf();break;case"theme":gm(Uf()==="dark"?"light":"dark",!0);break}return}let t=s.closest("[data-gsn-close]");if(t){n.stopPropagation(),Af(t.dataset.gsnClose);return}let a=s.closest("[data-gsn-tab]");if(a){let c=a.dataset.gsnTab;c===Xt?Cs():c!==document.body.dataset.slug?(mc(a),ns(hn(c))):mo();return}});document.addEventListener("wheel",n=>{let e=n.target?.closest("#gsn-app .gsn-tabs");if(!e||e.scrollWidth<=e.clientWidth)return;let s=Math.abs(n.deltaX)>Math.abs(n.deltaY)?n.deltaX:n.deltaY;s&&(n.preventDefault(),e.scrollLeft+=n.deltaMode===WheelEvent.DOM_DELTA_LINE?s*40:s)},{passive:!1});document.addEventListener("keydown",n=>{let e=qt();if(!e)return;let s=document.activeElement,r=!!s&&(/^(input|textarea|select)$/i.test(s.tagName)||s.isContentEditable);if(n.key==="Escape"){if(e.classList.remove("drawer"),Rs(),document.querySelector("dialog[open]"))return;if(e.classList.contains("comms")&&!e.querySelector(".search-container.active")){window.history.length>1?window.history.back():am();return}Wt&&!e.querySelector(".search-container.active")&&!r&&(Wt.escape()||mo());return}let t=n.key.toLowerCase(),a=(n.ctrlKey||n.metaKey)&&!n.shiftKey&&!n.altKey;if(po()&&(a&&(t==="k"||t==="g")||!n.ctrlKey&&!n.metaKey&&!n.altKey&&(t==="/"||t==="g"))){n.stopImmediatePropagation();return}if(t==="g"&&a){n.preventDefault(),n.stopImmediatePropagation(),Cs();return}r||n.metaKey||n.ctrlKey||n.altKey||(n.key==="/"?(n.preventDefault(),e.querySelector(".search-button")?.click()):t==="g"&&(Wt?mo():Cs()))});An.addEventListener("change",()=>{qt()?.classList.remove("drawer"),Rs()});var zf=\'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>\';function Wf(n){n.querySelectorAll(".gsn-aside .note-properties-row").forEach((e,s)=>{let r=e.querySelector(".note-properties-key"),t=e.querySelector(".note-properties-value");if(!r||!t||r.querySelector(".gsn-prop-toggle"))return;let a=document.createElement("div");a.className="gsn-prop-inner",a.append(...t.childNodes),t.append(a),t.id||(t.id=`gsn-prop-value-${s}`);let c=document.createElement("button");c.type="button",c.className="gsn-prop-toggle",c.setAttribute("aria-expanded","true"),c.setAttribute("aria-controls",t.id),c.append(...r.childNodes),c.insertAdjacentHTML("beforeend",zf),r.append(c)})}document.addEventListener("click",n=>{let e=n.target?.closest("#gsn-app .gsn-prop-toggle");if(!e)return;let s=e.getAttribute("aria-expanded")!=="false";e.setAttribute("aria-expanded",String(!s)),e.closest(".note-properties-row")?.classList.toggle("collapsed",s)});function Gf(n){let e=n.querySelector(".gsn-scroll"),s=n.querySelector(".gsn-aside");if(!e||!s)return;let r=[...s.querySelectorAll(".toc-content a[data-for]")].map(h=>({link:h,heading:document.getElementById(h.dataset.for)})).filter(h=>!!h.heading);if(r.length===0)return;let t=null,a=0,c=()=>{if(a=0,Kf(e,r),s.scrollHeight<=s.clientHeight||getComputedStyle(s).overflowY==="visible")return;let h=e.getBoundingClientRect().top+96,b=r[0];for(let x of r)if(x.heading.getBoundingClientRect().top<=h)b=x;else break;if(e.scrollTop+e.clientHeight>=e.scrollHeight-2&&(b=r[r.length-1]),b.link===t)return;t=b.link;let E=s.getBoundingClientRect(),$=b.link.getBoundingClientRect(),M=E.height/4;($.top<E.top+M||$.bottom>E.bottom-M)&&s.scrollTo({top:s.scrollTop+$.top-E.top-(E.height-$.height)/2,behavior:na.matches?"auto":"smooth"})},u=()=>{a||(a=requestAnimationFrame(c))};e.addEventListener("scroll",u,{passive:!0}),u(),window.addCleanup?.(()=>{e.removeEventListener("scroll",u),cancelAnimationFrame(a)})}function Kf(n,e){let s=n.getBoundingClientRect().top,r=n.scrollHeight-n.clientHeight,t=r>0?Math.min(1,n.scrollTop/r):1,a=n.scrollTop+96+(n.clientHeight-96)*t**3,c=e.map(u=>u.heading.getBoundingClientRect().top-s+n.scrollTop);e.forEach((u,h)=>{let b=c[h],E=h+1<c.length?c[h+1]:n.scrollHeight,$=Math.max(0,Math.min(1,(a-b)/Math.max(1,E-b))),M=u.link.parentElement;M.style.setProperty("--gsn-fill",$.toFixed(4)),M.classList.toggle("gsn-read",$>0)})}document.addEventListener("click",n=>{let s=n.target?.closest("#gsn-app .gsn-side button.desktop-explorer")?.closest(".explorer"),r=s?.closest(".gsn-side-scroll");if(!s||!r||s.classList.contains("collapsed"))return;let t=s.getBoundingClientRect().top-r.getBoundingClientRect().top+r.scrollTop;r.scrollTop>t&&(r.scrollTop=t)},!0);var $r=()=>window.gsTextCycler,hm="Under construction",tm=600,Vf=1200,Yf=hm.length*32+420,ta=new WeakMap,bm=n=>n instanceof Element?n.closest("#gsn-app .explorer a.gsn-construction"):null,ym=n=>{ta.get(n)?.forEach(e=>window.clearTimeout(e)),ta.delete(n)};document.addEventListener("pointerover",n=>{let e=bm(n.target);!e||e.contains(n.relatedTarget)||(ym(e),e.classList.add("gsn-construction-live"),ta.set(e,[window.setTimeout(()=>{$r()?.swap(e,hm),e.classList.add("gsn-caution")},tm),window.setTimeout(()=>{$r()?.restore(e),e.classList.remove("gsn-caution")},tm+Yf+Vf)]))});document.addEventListener("pointerout",n=>{let e=bm(n.target);!e||e.contains(n.relatedTarget)||(ym(e),$r()?.restore(e),e.classList.remove("gsn-caution"))});function Xf(n){let e=n.querySelector(".gsn-copy"),s=n.querySelector("[data-gsn-copy-source]"),r=n.querySelector(".gsn-copy-label"),t=n.querySelector(".gsn-copy-status");if(!e||!s||!r||!t)return;let a,c=!1,u=b=>{clearTimeout(a),t.textContent=b,e.style.setProperty("--copy-label-width",`${b.length+1}ch`),e.classList.add("is-confirmed");let E=$r();E?(E.swap(r,""),E.swap(r,b)):r.textContent=b,a=window.setTimeout(()=>{c||(E?E.restore(r):r.textContent="",e.classList.remove("is-confirmed"),t.textContent="")},2e3+(na.matches?200:b.length*32+420))},h=async()=>{e.disabled=!0;try{let b=JSON.parse(s.textContent??"null");if(typeof b!="string")throw new Error("Missing article Markdown");await navigator.clipboard.writeText(b),c||u("Copied!")}catch{c||u("Copy failed")}finally{c||(e.disabled=!1)}};e.addEventListener("click",h),window.addCleanup?.(()=>{c=!0,clearTimeout(a),e.removeEventListener("click",h)})}document.addEventListener("nav",()=>{let n=qt();if(!n){let t=document.body.dataset.slug;t&&sm()&&om(t);return}n.classList.remove("drawer"),n.classList.remove("comms"),co?.(),co=null,n.querySelector("#gsn-comms")?.setAttribute("hidden",""),n.querySelector(\'[data-gsn-action="comms"]\')?.setAttribute("aria-pressed","false"),Rs(),ra(),pm(),Hf(),Wf(n),Gf(n),Xf(n),If(n),oc(n),window.addCleanup?.(Rl(n)),po()?lm(!0):Er(!1),window.location.hash||n.querySelectorAll(".gsn-stage, .gsn-scroll").forEach(t=>t.scrollTop=0);let e=()=>{n.classList.contains("drawer")&&(n.classList.remove("drawer"),Rs())},s=n.querySelector(".gsn-work");s?.addEventListener("pointerdown",e),window.addCleanup?.(()=>s?.removeEventListener("pointerdown",e));let r=n.querySelector(".gsn-side .explorer");if(r){let t=0,a=!1,c=()=>{t||(t=requestAnimationFrame(()=>{t=0,Bf(r),fm(r),a||(a=Ff(n,r))}))},u=new MutationObserver(c);u.observe(r,{childList:!0,subtree:!0}),c(),window.addCleanup?.(()=>{u.disconnect(),cancelAnimationFrame(t)})}});\n';

// src/components/scripts/graphsociety-theme.inline.ts
var graphsociety_theme_inline_default = 'var t=document.documentElement,r=e=>{try{return localStorage.getItem(e)}catch{return null}};if(!t.hasAttribute("saved-theme")){let e=r("theme"),n=e==="light"||e==="dark"?e:window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";t.setAttribute("saved-theme",n)}t.classList.toggle("gsn-noside",r("gsn-side")==="closed");var s=Number(r("gsn-side-w"));s>=200&&s<=560&&t.style.setProperty("--gsn-side-w",`${s}px`);\n';

// src/components/GraphSocietyShell.tsx
var GraphSocietyShell = () => null;
GraphSocietyShell.beforeDOMLoaded = graphsociety_theme_inline_default;
GraphSocietyShell.afterDOMLoaded = graphsociety_inline_default;
var GraphSocietyShell_default = (() => GraphSocietyShell);

export { GraphSocietyShell_default as GraphSocietyShell, HomeHero_default as HomeHero, LandingBody_default as LandingBody, TextCycler };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map