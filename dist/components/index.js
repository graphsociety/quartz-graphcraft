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
    /* @__PURE__ */ u2("p", { class: "gs-motto", children: "Do not let the network escape." }),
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
var footer_default = ".gs-sheet-footer {\n  border-top: 1px solid var(--gs-rule);\n}\n\n.gs-sheet-footer-inner {\n  box-sizing: content-box;\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 32px;\n  width: calc(100% - 2 * clamp(16px, 3vw, 48px));\n  margin-inline: auto;\n  padding-block: clamp(36px, 6vh, 48px) clamp(40px, 7vh, 56px);\n  font: 400 10.5px/1.75 var(--gs-mono);\n  letter-spacing: 0.1em;\n  text-transform: uppercase;\n}\n.gs-sheet-footer-inner p {\n  margin: 0;\n  line-height: 1.75 !important;\n}\n\n.gs-barcode {\n  display: block;\n  width: calc(var(--gs-barcode-units) * 2px);\n  height: 46px;\n  margin-bottom: 18px;\n  fill: var(--gs-ink);\n  shape-rendering: crispEdges;\n}\n\n.gs-sheet-id p {\n  color: var(--gs-ink);\n}\n\n.gs-sheet-stamp {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-end;\n  text-align: right;\n  color: var(--gs-graphite);\n}\n\n@media (max-width: 767px) {\n  .gs-sheet-footer-inner {\n    width: calc(100% - 44px);\n    flex-direction: column;\n    align-items: flex-start;\n  }\n  .gs-sheet-stamp {\n    align-items: flex-start;\n    text-align: left;\n  }\n}";

// src/components/SheetFooter.tsx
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
  /* @__PURE__ */ u2("div", { class: "gs-sheet-id", children: [
    /* @__PURE__ */ u2(Barcode, {}),
    /* @__PURE__ */ u2("p", { children: [
      SHEET,
      " \xB7 graphsociety.org"
    ] })
  ] }),
  /* @__PURE__ */ u2("p", { class: "gs-sheet-stamp", children: [
    /* @__PURE__ */ u2("span", { children: "Graph Society" }),
    /* @__PURE__ */ u2("span", { children: "Experimental computing institution" }),
    /* @__PURE__ */ u2("span", { children: "Do not scale drawing" })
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
var masthead_default = 'html:has(.gs-masthead) {\n  --gs-paper: #dedbd4;\n  --gs-ink: #181714;\n  --gs-graphite: #5d5a55;\n  --gs-rule: #c3bfb6;\n  --gs-annot: #7f7b75;\n  --gs-guide: #95928a;\n  --gs-dot: #b0aca4;\n  --gs-carrot: #ff973f;\n  --gs-carrot-ink: #ca5b00;\n  --gs-signal-text: #9d4600;\n  --gs-steel: #ccc8c0;\n  --gs-serif: var(--headerFont, "Cormorant Garamond"), Georgia, serif;\n  --gs-mono: var(--codeFont, "IBM Plex Mono"), ui-monospace, "SFMono-Regular", monospace;\n  --gs-gutter: clamp(16px, 2.6vw, 48px);\n  --gs-ease: cubic-bezier(0.65, 0, 0.25, 1);\n  color-scheme: light;\n  background: var(--gs-paper);\n}\n\nhtml[saved-theme=dark]:has(.gs-masthead) {\n  --gs-paper: #12110f;\n  --gs-ink: #efece7;\n  --gs-graphite: #a19e98;\n  --gs-rule: #2d2b28;\n  --gs-annot: #888680;\n  --gs-guide: #575550;\n  --gs-dot: #3e3d3a;\n  --gs-carrot-ink: #ff973f;\n  --gs-signal-text: #ff973f;\n  --gs-steel: #1f1e1b;\n  color-scheme: dark;\n}\n\nhtml:has(.gs-masthead) body {\n  background: var(--gs-paper) !important;\n  color: var(--gs-ink) !important;\n}\n\nhtml.gs-theming:has(.gs-masthead),\nhtml.gs-theming:has(.gs-masthead) body,\n:where(html.gs-theming:has(.gs-masthead)) body :where(*) {\n  transition: background-color 0.45s ease, border-color 0.45s ease, color 0.45s ease, fill 0.45s ease, stroke 0.45s ease;\n}\n\n.gs-masthead *,\n.gs-masthead *::before,\n.gs-masthead *::after {\n  box-sizing: border-box;\n}\n.gs-masthead a {\n  color: inherit !important;\n  font-weight: inherit !important;\n  text-decoration: none;\n}\n.gs-masthead :is(a, button):focus-visible {\n  outline: 1px solid var(--gs-ink);\n  outline-offset: 4px;\n}\n\n.gs-skip {\n  position: absolute;\n  top: 8px;\n  left: var(--gs-gutter);\n  z-index: 10;\n  padding: 8px 12px;\n  background: var(--gs-ink);\n  color: var(--gs-paper) !important;\n  font: 11px/1 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  transform: translateY(-200%);\n}\n.gs-skip:focus {\n  transform: none;\n}\n\n.gs-sr {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  white-space: nowrap;\n}\n\n.gs-masthead {\n  padding-inline: var(--gs-gutter);\n}\n\n.gs-masthead-bar {\n  display: flex;\n  align-items: center;\n  gap: clamp(20px, 3vw, 36px);\n  padding-block: clamp(18px, 2.4vw, 28px);\n}\n\n.gs-brand {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.4em;\n  margin-right: auto;\n  height: 26px;\n  font-size: 22px;\n}\n\n.gs-glyph {\n  height: 1.12em;\n  width: auto;\n  flex: none;\n  transform: translateY(-0.03em);\n}\n\n.gs-wordline {\n  height: 0.98em;\n  width: auto;\n  fill: currentColor;\n}\n\n.gs-nav {\n  display: flex;\n  align-items: center;\n  gap: clamp(20px, 2.6vw, 38px);\n}\n.gs-nav a {\n  position: relative;\n  font: 400 11px/1 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  color: var(--gs-graphite) !important;\n  transition: color 0.2s ease;\n}\n.gs-nav a::after {\n  content: "";\n  position: absolute;\n  left: 0;\n  right: 0.14em;\n  bottom: -6px;\n  height: 2px;\n  background: var(--gs-carrot);\n  transform: scaleX(0);\n  transform-origin: left;\n  transition: transform 0.35s var(--gs-ease);\n}\n.gs-nav a:hover {\n  color: var(--gs-ink) !important;\n}\n.gs-nav a:hover::after {\n  transform: scaleX(1);\n}\n\n.gs-ledger {\n  display: flex;\n  justify-content: space-between;\n  gap: 24px;\n  padding-block: 13px;\n  border-bottom: 2px solid transparent;\n  border-image: linear-gradient(90deg, var(--gs-carrot) 0 72px, var(--gs-ink) 72px 92px, var(--gs-rule) 92px) 0 0 2 0;\n  font: 400 10.5px/1.2 var(--gs-mono);\n  letter-spacing: 0.1em;\n  text-transform: uppercase;\n  color: var(--gs-graphite);\n}\n.gs-ledger span {\n  white-space: nowrap;\n}\n\n.gs-theme-toggle {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 32px;\n  height: 32px;\n  margin: 0 -6px 0 0;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: none;\n  color: var(--gs-graphite);\n  cursor: pointer;\n  transition: color 0.2s ease;\n}\n.gs-theme-toggle:hover {\n  color: var(--gs-ink);\n}\n.gs-theme-toggle svg {\n  width: 20px;\n  height: 20px;\n  overflow: visible;\n  transition: transform 0.6s var(--gs-ease);\n}\n.gs-theme-toggle .gs-theme-core {\n  fill: currentColor;\n  transform: scale(0.52);\n  transform-origin: 12px 12px;\n  transition: transform 0.6s var(--gs-ease);\n}\n.gs-theme-toggle .gs-theme-cutout {\n  transform: translate(13px, -11px);\n  transition: transform 0.6s var(--gs-ease);\n}\n.gs-theme-toggle .gs-theme-rays {\n  stroke: currentColor;\n  stroke-width: 1.5;\n  stroke-linecap: round;\n  transform-origin: 12px 12px;\n  transition: transform 0.6s var(--gs-ease), opacity 0.35s ease;\n}\n.gs-theme-toggle[aria-pressed=true] svg {\n  transform: translate(0.5px, -2.5px) rotate(-40deg);\n}\n.gs-theme-toggle[aria-pressed=true] .gs-theme-core {\n  transform: scale(1);\n}\n.gs-theme-toggle[aria-pressed=true] .gs-theme-cutout {\n  transform: translate(5px, -4px);\n}\n.gs-theme-toggle[aria-pressed=true] .gs-theme-rays {\n  opacity: 0;\n  transform: rotate(-90deg) scale(0.4);\n}\n\n@media (max-width: 1080px) {\n  .gs-ledger span:nth-child(3) {\n    display: none;\n  }\n}\n@media (max-width: 960px) {\n  .gs-masthead-bar {\n    flex-wrap: wrap;\n    row-gap: 18px;\n  }\n  .gs-brand {\n    font-size: 19px;\n  }\n  .gs-ledger span:nth-child(2) {\n    display: none;\n  }\n}\n@media (max-width: 420px) {\n  .gs-nav a {\n    font-size: 10px;\n    letter-spacing: 0.1em;\n  }\n  .gs-ledger span:nth-child(4) {\n    display: none;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  html:has(.gs-masthead) *,\n  html:has(.gs-masthead) {\n    transition: none !important;\n  }\n}';

// src/components/styles/home.scss
var home_default = '@charset "UTF-8";\nbody:has(.gs-home) #quartz-root {\n  max-width: none !important;\n  padding: 0;\n}\nbody:has(.gs-home) #quartz-body {\n  padding: 0;\n}\nbody:has(.gs-home) .center.minimal {\n  margin: 0;\n  padding: 0;\n  width: 100%;\n}\nbody:has(.gs-home) #quartz-root > footer,\nbody:has(.gs-home) #quartz-body > footer {\n  display: none;\n}\n\n.gs-home {\n  --gs-measure: 1440px;\n  --gs-home-gutter: clamp(20px, 4vw, 64px);\n  --gs-signal: var(--gs-carrot-ink);\n  --gs-sans: var(--bodyFont, "DM Sans"), system-ui, sans-serif;\n  --gs-section: clamp(88px, 13vh, 168px);\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  min-height: 100vh;\n  min-height: 100svh;\n  overflow: clip;\n  color: var(--gs-ink);\n  font-family: var(--gs-sans);\n  isolation: isolate;\n}\n.gs-home *,\n.gs-home *::before,\n.gs-home *::after {\n  box-sizing: border-box;\n}\n.gs-home :is(p, li, dd, dt, h2, h3) {\n  color: inherit !important;\n}\n.gs-home p {\n  margin: 0;\n}\n.gs-home a {\n  color: inherit !important;\n  font-weight: inherit !important;\n  text-decoration: none;\n}\n.gs-home :is(a, button):focus-visible {\n  outline: 1px solid var(--gs-ink);\n  outline-offset: 4px;\n}\n\n.gs-landing-bar {\n  position: relative;\n  z-index: 3;\n  display: flex;\n  align-items: center;\n  gap: clamp(20px, 3vw, 48px);\n  width: min(100% - 2 * var(--gs-home-gutter), var(--gs-measure));\n  height: 56px;\n  margin-inline: auto;\n  padding: 0;\n  border-bottom: 1px solid var(--gs-rule);\n}\n.gs-landing-bar .gs-nav a::after {\n  height: 1px;\n  background: var(--gs-ink);\n}\n.gs-landing-bar .gs-motto {\n  margin: 0 0 0 auto;\n  color: var(--gs-graphite) !important;\n  white-space: nowrap;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n.gs-landing-bar .gs-theme-toggle {\n  margin: 0 -6px 0 0;\n}\n\n.gs-doc {\n  flex: 1;\n  width: min(100% - 2 * var(--gs-home-gutter), var(--gs-measure));\n  margin-inline: auto;\n}\n\n.gs-front {\n  display: grid;\n  grid-template-columns: minmax(0, 21fr) minmax(0, 19fr) 56px;\n  gap: clamp(28px, 4vw, 72px);\n  align-items: start;\n  --gs-front-top: clamp(12px, 1.6vh, 20px);\n  --gs-front-bottom: clamp(16px, 2vh, 24px);\n  padding-block: var(--gs-front-top) var(--gs-front-bottom);\n}\n\n.gs-strip {\n  align-self: stretch;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  margin-block: calc(-1 * var(--gs-front-top)) calc(-1 * var(--gs-front-bottom));\n  color: color-mix(in oklab, var(--gs-ink) 60%, transparent);\n}\n.gs-strip svg {\n  flex: none;\n  display: block;\n  width: calc(100% + 16px);\n  height: auto;\n  overflow: visible;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1;\n  vector-effect: non-scaling-stroke;\n}\n.gs-strip svg * {\n  vector-effect: non-scaling-stroke;\n}\n\n.gs-strip-shaft {\n  position: relative;\n  flex: 1;\n  width: calc((100% + 16px) * 52 / 72);\n  border-inline: 1px solid currentColor;\n}\n.gs-strip-shaft::before {\n  content: "";\n  position: absolute;\n  inset: 0 3px;\n  background: color-mix(in oklab, var(--gs-ink) 78%, transparent);\n  mask: url("/static/art/strip-ink.png") center top/100% 330px repeat-y;\n  image-rendering: pixelated;\n  transform: scaleX(-1);\n  opacity: 0.6;\n}\nhtml[saved-theme=dark] .gs-strip-shaft::before {\n  mask-image: url("/static/art/strip-light.png");\n}\n\n.gs-front-copy {\n  container-type: inline-size;\n  padding-top: 8px;\n  animation: gs-rise 1.1s var(--gs-ease) 0.05s both;\n}\n\n.gs-lockup {\n  display: flex;\n  align-items: center;\n  gap: clamp(12px, 1.4vw, 20px);\n  margin: 0 !important;\n  font-size: clamp(64px, 6.4vw, 92px) !important;\n  line-height: 0;\n}\n.gs-lockup .gs-glyph {\n  height: 1em;\n  transform: none;\n}\n.gs-lockup .gs-wordstack-svg {\n  display: block;\n  width: auto;\n  height: 0.78em;\n  overflow: visible;\n}\n\n.gs-headline {\n  margin-top: clamp(28px, 4vh, 44px) !important;\n  font: 400 clamp(30px, 7.4cqi, 48px)/1.04 var(--gs-serif);\n  letter-spacing: -0.005em;\n  line-height: 1.04 !important;\n  text-wrap: balance;\n}\n.gs-headline::after {\n  content: "";\n  display: block;\n  width: 48px;\n  height: 1px;\n  margin-top: clamp(22px, 3vh, 32px);\n  background: var(--gs-ink);\n}\n\n.gs-lede {\n  max-width: 50ch;\n  margin-top: clamp(24px, 3.4vh, 32px) !important;\n  font-size: 17px;\n  line-height: 1.65 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n\n.gs-front-links {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 14px 32px;\n  margin-top: clamp(36px, 5vh, 52px);\n}\n.gs-front-links a {\n  padding-bottom: 6px;\n  border-bottom: 1px solid var(--gs-rule);\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  transition: border-color 0.3s var(--gs-ease);\n}\n.gs-front-links a:hover {\n  border-color: var(--gs-ink);\n}\n\n.gs-frontis {\n  position: relative;\n  margin: 0;\n  animation: gs-rise 1.3s var(--gs-ease) 0.2s both;\n}\n.gs-frontis figcaption {\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr);\n  gap: 16px;\n  max-width: 62ch;\n  margin: 12px 0 0 auto;\n  padding-top: 14px;\n  border-top: 1px solid var(--gs-rule);\n  font: 400 15px/1.5 var(--gs-serif);\n  color: var(--gs-graphite);\n}\n.gs-frontis figcaption em {\n  color: var(--gs-ink);\n}\n\n.gs-fig-no {\n  color: var(--gs-signal-text) !important;\n  white-space: nowrap;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 2.1;\n}\n\n.gs-specimen-svg {\n  display: block;\n  width: 100%;\n  height: auto;\n  overflow: visible;\n}\n.gs-specimen-svg :is(path, ellipse, circle) {\n  fill: none;\n  stroke: var(--gs-ink);\n  stroke-width: 1;\n}\n.gs-specimen-svg .gs-sp-thin,\n.gs-specimen-svg .gs-sp-hatch {\n  stroke-width: 0.55;\n}\n.gs-specimen-svg .gs-sp-hatch {\n  stroke: color-mix(in srgb, var(--gs-ink) 78%, var(--gs-paper));\n}\n.gs-specimen-svg .gs-sp-guide,\n.gs-specimen-svg .gs-sp-guide path {\n  stroke: var(--gs-guide);\n  stroke-width: 0.6;\n  stroke-dasharray: 3 4;\n}\n.gs-specimen-svg .gs-sp-foot ellipse {\n  stroke: var(--gs-graphite);\n  stroke-width: 0.55;\n  stroke-dasharray: 2 2.5;\n}\n.gs-specimen-svg .gs-sp-stipple,\n.gs-specimen-svg .gs-sp-bead {\n  stroke-linecap: round;\n  stroke-width: 1.3;\n}\n.gs-specimen-svg .gs-sp-bead {\n  stroke-width: 2.3;\n}\n.gs-specimen-svg .gs-sp-filament {\n  stroke-width: 0.6;\n}\n.gs-specimen-svg .gs-sp-net circle {\n  fill: var(--gs-paper);\n  stroke-width: 0.9;\n}\n.gs-specimen-svg .gs-sp-leader {\n  stroke-width: 0.7;\n}\n.gs-specimen-svg .gs-sp-leader circle {\n  fill: var(--gs-ink);\n  stroke: none;\n}\n.gs-specimen-svg .gs-sp-dim {\n  stroke-width: 0.8;\n}\n.gs-specimen-svg text {\n  fill: var(--gs-ink) !important;\n  stroke: none;\n}\n.gs-specimen-svg tspan {\n  fill: var(--gs-ink);\n}\n.gs-specimen-svg .gs-sp-label text {\n  font: 400 16px var(--gs-serif);\n  paint-order: stroke;\n  stroke: var(--gs-paper);\n  stroke-width: 6px;\n  stroke-linejoin: round;\n}\n.gs-specimen-svg .gs-sp-num text {\n  font: 400 12px var(--gs-mono);\n  letter-spacing: 0.08em;\n}\n.gs-specimen-svg .gs-sp-energy path {\n  stroke: var(--gs-signal);\n  stroke-linecap: round;\n  stroke-dasharray: var(--dash) 4000;\n  stroke-dashoffset: var(--dash);\n  animation: gs-energy var(--period) linear calc(var(--assembled) + var(--delay)) infinite both;\n}\n.gs-specimen-svg .gs-sp-glow path {\n  --dash: 22;\n  stroke-width: 3;\n  opacity: 0.16;\n}\n.gs-specimen-svg .gs-sp-core path {\n  --dash: 12;\n  stroke-width: 0.9;\n  opacity: 0.6;\n}\n.gs-specimen-svg .gs-sp-flare circle,\n.gs-specimen-svg .gs-sp-source ellipse {\n  fill: none;\n  stroke: var(--gs-signal);\n  stroke-width: 0.7;\n  opacity: 0;\n  transform-box: fill-box;\n  transform-origin: center;\n  animation: gs-flare var(--period) var(--gs-ease) calc(var(--assembled) + var(--delay)) infinite;\n}\n.gs-specimen-svg .gs-sp-source ellipse {\n  animation-name: gs-source;\n}\n.gs-specimen-svg {\n  --hop-step: 0.17s;\n  --assembled: calc(0.9s + var(--hops) * var(--hop-step) + 0.6s);\n}\n.gs-specimen-svg .gs-sp-grow {\n  animation: gs-assemble 0.9s var(--gs-ease) calc(0.6s + var(--hop) * var(--hop-step)) both;\n}\n.gs-specimen-svg .gs-sp-particle {\n  transform-box: fill-box;\n  transform-origin: center;\n  animation-name: gs-settle;\n}\n.gs-specimen-svg .gs-sp-foot {\n  animation: gs-assemble 0.9s var(--gs-ease) 0.4s both;\n}\n\n@keyframes gs-assemble {\n  from {\n    opacity: 0;\n  }\n}\n@keyframes gs-settle {\n  from {\n    opacity: 0;\n    transform: scale(0.55);\n  }\n}\n@keyframes gs-energy {\n  from {\n    stroke-dashoffset: calc(var(--dash) * 1px);\n  }\n  to {\n    stroke-dashoffset: calc((var(--dash) - var(--travel)) * 1px);\n  }\n}\n@keyframes gs-flare {\n  0% {\n    opacity: 0.45;\n    transform: scale(1);\n  }\n  5% {\n    opacity: 0;\n    transform: scale(1.35);\n  }\n  100% {\n    opacity: 0;\n    transform: scale(1.35);\n  }\n}\n@keyframes gs-source {\n  0% {\n    opacity: 0.3;\n    transform: scale(0.6);\n  }\n  8% {\n    opacity: 0;\n    transform: scale(1.25);\n  }\n  100% {\n    opacity: 0;\n    transform: scale(1.25);\n  }\n}\n.gs-define {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);\n  align-items: stretch;\n  border-block: 1px solid var(--gs-rule);\n}\n.gs-define > * {\n  --gs-cell-l: clamp(20px, 3vw, 48px);\n  --gs-cell-r: clamp(20px, 3vw, 48px);\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  padding: calc(clamp(32px, 5vh, 48px) + 22px) var(--gs-cell-r) clamp(32px, 5vh, 48px) var(--gs-cell-l);\n}\n.gs-define > * + * {\n  border-left: 1px solid var(--gs-rule);\n}\n.gs-define > :first-child {\n  --gs-cell-l: 0px;\n}\n.gs-define > :last-child {\n  --gs-cell-r: 0px;\n}\n.gs-define > * > .gs-plate-tag {\n  top: 16px;\n}\n.gs-define > * > .gs-plate-tl {\n  left: var(--gs-cell-l);\n}\n.gs-define > .gs-define-fig > .gs-plate-tl {\n  color: var(--gs-signal-text);\n}\n.gs-define > * > .gs-plate-tr {\n  right: var(--gs-cell-r);\n}\n.gs-define > .gs-define-verse {\n  align-items: flex-start;\n}\n\n.gs-formula {\n  font: 400 clamp(22px, 2vw, 30px)/1 var(--gs-serif);\n  line-height: 1 !important;\n  white-space: nowrap;\n}\n.gs-formula > span {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.28em;\n}\n.gs-formula .gs-glyph {\n  height: 1.7em;\n  transform: none;\n}\n.gs-formula i {\n  font-style: italic;\n}\n\n.gs-formula-brace {\n  font-size: 2.3em;\n  font-weight: 300;\n  line-height: 1;\n  transform: translateY(-0.06em);\n}\n\n.gs-formula-bar {\n  align-self: stretch;\n  width: 1px;\n  margin-inline: 0.1em 0.2em;\n  background: var(--gs-ink);\n}\n\n.gs-legend {\n  display: grid;\n  gap: 4px;\n  margin: 28px 0 0;\n  font: 400 17px/1.35 var(--gs-serif);\n}\n.gs-legend div {\n  display: flex;\n  gap: 0.6em;\n}\n.gs-legend dt {\n  font-style: italic;\n  white-space: nowrap;\n}\n.gs-legend dt::after {\n  content: "\u2009=";\n  font-style: normal;\n}\n.gs-legend dd {\n  margin: 0;\n  color: var(--gs-graphite) !important;\n}\n\n.gs-venn {\n  display: block;\n  width: 216px;\n  max-width: 100%;\n  margin-inline: auto;\n  overflow: visible;\n}\n.gs-venn circle {\n  fill: none;\n  stroke: var(--gs-ink);\n  stroke-width: 0.9;\n}\n.gs-venn .gs-venn-core {\n  fill: url(#gs-venn-hatch);\n  stroke: none;\n}\n.gs-venn pattern path {\n  stroke: var(--gs-ink);\n  stroke-width: 0.8;\n}\n.gs-venn text {\n  fill: var(--gs-ink) !important;\n  font: italic 400 20px var(--gs-serif);\n}\n\n.gs-formula-cap {\n  display: inline-flex;\n  align-items: center;\n  gap: inherit;\n  transition: color 0.2s ease;\n}\n\n.gs-legend [data-set] {\n  transition: color 0.2s ease;\n}\n\n.gs-venn .gs-venn-ring {\n  pointer-events: stroke;\n  transition: stroke 0.2s ease, stroke-width 0.2s ease;\n}\n.gs-venn .gs-venn-core {\n  pointer-events: fill;\n}\n.gs-venn text,\n.gs-venn pattern path {\n  transition: fill 0.2s ease, stroke 0.2s ease;\n}\n\n.gs-define:is(:has(.gs-legend [data-set=p]:hover),\n:has(.gs-venn-ring[data-set=p]:hover)) .gs-legend [data-set=p] {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-legend [data-set=p]:hover),\n:has(.gs-venn-ring[data-set=p]:hover)) .gs-venn-ring[data-set=p] {\n  stroke: var(--gs-signal);\n  stroke-width: 1.4;\n}\n.gs-define:is(:has(.gs-legend [data-set=p]:hover),\n:has(.gs-venn-ring[data-set=p]:hover)) .gs-venn text[data-set=p] {\n  fill: var(--gs-signal) !important;\n}\n\n.gs-define:is(:has(.gs-legend [data-set=u]:hover),\n:has(.gs-venn-ring[data-set=u]:hover)) .gs-legend [data-set=u] {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-legend [data-set=u]:hover),\n:has(.gs-venn-ring[data-set=u]:hover)) .gs-venn-ring[data-set=u] {\n  stroke: var(--gs-signal);\n  stroke-width: 1.4;\n}\n.gs-define:is(:has(.gs-legend [data-set=u]:hover),\n:has(.gs-venn-ring[data-set=u]:hover)) .gs-venn text[data-set=u] {\n  fill: var(--gs-signal) !important;\n}\n\n.gs-define:is(:has(.gs-legend [data-set=a]:hover),\n:has(.gs-venn-ring[data-set=a]:hover)) .gs-legend [data-set=a] {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-legend [data-set=a]:hover),\n:has(.gs-venn-ring[data-set=a]:hover)) .gs-venn-ring[data-set=a] {\n  stroke: var(--gs-signal);\n  stroke-width: 1.4;\n}\n.gs-define:is(:has(.gs-legend [data-set=a]:hover),\n:has(.gs-venn-ring[data-set=a]:hover)) .gs-venn text[data-set=a] {\n  fill: var(--gs-signal) !important;\n}\n\n.gs-define:is(:has(.gs-venn-core:hover), :has(.gs-formula-cap:hover)) .gs-formula-cap {\n  color: var(--gs-signal);\n}\n.gs-define:is(:has(.gs-venn-core:hover), :has(.gs-formula-cap:hover)) .gs-venn pattern path {\n  stroke: var(--gs-signal);\n}\n\n.gs-venn.is-armed .gs-venn-ring {\n  stroke-dasharray: 352;\n  stroke-dashoffset: 352;\n}\n.gs-venn.is-armed text,\n.gs-venn.is-armed .gs-venn-core {\n  opacity: 0;\n}\n.gs-venn.is-armed [data-set=p] {\n  --gs-ring-delay: 0s;\n}\n.gs-venn.is-armed [data-set=u] {\n  --gs-ring-delay: 0.5s;\n}\n.gs-venn.is-armed [data-set=a] {\n  --gs-ring-delay: 1s;\n}\n.gs-venn.is-armed.is-in .gs-venn-ring {\n  stroke-dashoffset: 0;\n  transition: stroke-dashoffset 1s cubic-bezier(0.65, 0, 0.35, 1) var(--gs-ring-delay), stroke 0.2s ease, stroke-width 0.2s ease;\n}\n.gs-venn.is-armed.is-in text {\n  opacity: 1;\n  transition: opacity 0.6s ease calc(var(--gs-ring-delay) + 0.5s), fill 0.2s;\n}\n.gs-venn.is-armed.is-in .gs-venn-core {\n  opacity: 1;\n  transition: opacity 0.8s ease 2s;\n}\n\n.gs-poem {\n  display: block;\n  padding: 0;\n  border: 0;\n  background: none;\n  color: inherit;\n  font: 400 clamp(17px, 1.35vw, 21px)/1.35 var(--gs-serif);\n  text-align: left;\n  cursor: pointer;\n}\n.gs-poem .gs-poem-verse {\n  display: block;\n  white-space: nowrap;\n}\n.gs-poem .tc-layer {\n  white-space: nowrap;\n}\n.gs-poem .gs-poem-verse + .gs-poem-verse {\n  margin-top: 0.4em;\n}\n.gs-poem .gs-poem-cite {\n  display: block;\n  margin-top: 16px;\n  color: var(--gs-graphite);\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n.gs-poem .gs-poem-cite cite {\n  font-style: normal;\n}\n.gs-poem .gs-poem-hint {\n  display: block;\n  margin-top: 8px;\n  color: var(--gs-graphite);\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  opacity: 0;\n  transition: opacity 0.4s var(--gs-ease);\n}\n.gs-poem:is(:hover, :focus-visible) .gs-poem-hint {\n  opacity: 1;\n}\n\n.gs-section {\n  padding-top: var(--gs-section);\n  scroll-margin-top: 0;\n}\n\n.gs-section + .gs-section {\n  margin-top: 0;\n}\n\n.gs-section-head {\n  display: grid;\n  grid-template-columns: minmax(0, 3fr) minmax(0, 6fr) minmax(0, 3fr);\n  column-gap: clamp(24px, 3vw, 48px);\n  margin-bottom: clamp(48px, 8vh, 88px);\n}\n.gs-section-head h2 {\n  grid-column: 2/-1;\n  max-width: 20ch;\n  margin: 0 !important;\n  font: 400 clamp(36px, 4vw, 60px)/1.04 var(--gs-serif) !important;\n  letter-spacing: -0.01em;\n  text-wrap: balance;\n}\n\n.gs-section-no {\n  grid-row: 1;\n  padding-top: 0.9em;\n  border-top: 1px solid var(--gs-carrot-ink);\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 1.4 !important;\n  align-self: start;\n  margin-top: 0.6em !important;\n}\n\n.gs-section-body {\n  grid-column: 2/-1;\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 24px clamp(24px, 3vw, 48px);\n  max-width: 900px;\n  margin-top: clamp(28px, 4vh, 40px);\n}\n.gs-section-body p {\n  font-size: 16.5px;\n  line-height: 1.65 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n\n.gs-note {\n  margin-top: 28px !important;\n  color: var(--gs-graphite) !important;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 1.7 !important;\n  letter-spacing: 0.08em;\n}\n.gs-note a {\n  border-bottom: 1px solid var(--gs-rule);\n}\n\n.gs-statement {\n  display: grid;\n  grid-template-columns: minmax(0, 3fr) minmax(0, 6fr) minmax(0, 3fr);\n  column-gap: clamp(24px, 3vw, 48px);\n  padding-top: var(--gs-section);\n}\n.gs-statement .gs-section-no {\n  grid-column: 1;\n}\n\n.gs-statement-text {\n  grid-column: 2/-1;\n  max-width: 31ch;\n  font: 400 clamp(30px, 3.3vw, 50px)/1.14 var(--gs-serif);\n  line-height: 1.14 !important;\n  letter-spacing: -0.012em;\n  text-wrap: pretty;\n}\n.gs-statement-text span {\n  color: color-mix(in srgb, var(--gs-ink) 42%, var(--gs-paper));\n}\n\n.gs-ladder-key,\n.gs-programme > li {\n  display: grid;\n  grid-template-columns: minmax(0, 3fr) minmax(0, 6fr) minmax(0, 3fr);\n  column-gap: clamp(24px, 3vw, 48px);\n}\n\n.gs-ladder-key {\n  align-items: end;\n  padding-bottom: 14px;\n}\n.gs-ladder-key ol {\n  grid-column: 3;\n  display: grid;\n  grid-template-columns: repeat(5, minmax(0, 1fr));\n  gap: 4px;\n  align-items: stretch;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.gs-ladder-key li {\n  position: relative;\n  padding-top: 76px;\n  margin: 0;\n  line-height: 1 !important;\n}\n.gs-ladder-key span {\n  position: absolute;\n  left: 2px;\n  bottom: 18px;\n  white-space: nowrap;\n  transform: rotate(-45deg);\n  transform-origin: 0 100%;\n  color: var(--gs-graphite);\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  line-height: 1;\n}\n.gs-ladder-key b {\n  display: block;\n  font: 400 10px/1 var(--gs-mono);\n  color: var(--gs-signal-text) !important;\n}\n\n.gs-programme {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  border-bottom: 1px solid var(--gs-rule);\n}\n.gs-programme > li {\n  margin: 0;\n  padding-block: clamp(26px, 4vh, 36px);\n  border-top: 1px solid var(--gs-rule);\n  line-height: inherit !important;\n}\n.gs-programme > li:first-child {\n  border-top-color: var(--gs-ink);\n}\n\n.gs-programme-id {\n  color: var(--gs-signal-text) !important;\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  padding-top: 0.5em;\n}\n\n.gs-programme-text h3 {\n  margin: 0 !important;\n  font: 500 clamp(22px, 1.8vw, 27px)/1.15 var(--gs-serif) !important;\n}\n.gs-programme-text p {\n  max-width: 60ch;\n  margin-top: 10px !important;\n  font-size: 16px;\n  line-height: 1.6 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n\n.gs-programme-next {\n  font-size: 14.5px !important;\n  color: var(--gs-graphite) !important;\n}\n.gs-programme-next span {\n  margin-right: 10px;\n  color: var(--gs-signal-text) !important;\n  font: 400 10px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n\n.gs-programme-stage {\n  padding-top: 0.55em;\n}\n\n.gs-rungs {\n  display: grid;\n  grid-template-columns: repeat(5, minmax(0, 1fr));\n  gap: 4px;\n}\n.gs-rungs i {\n  height: 12px;\n  border: 1px solid var(--gs-rule);\n}\n.gs-rungs .is-reached {\n  border-color: var(--gs-ink);\n  background: var(--gs-ink);\n}\n.gs-rungs .is-next {\n  border: 1px dashed var(--gs-ink);\n}\n\n.gs-programme-rung {\n  display: block;\n  margin-top: 10px;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n\n.gs-programme.is-armed > li {\n  opacity: 0;\n  transform: translateY(22px);\n  transition: opacity 0.9s cubic-bezier(0.33, 0, 0.2, 1) var(--gs-in-delay, 0ms), transform 1.2s cubic-bezier(0.22, 1, 0.36, 1) var(--gs-in-delay, 0ms);\n}\n.gs-programme.is-armed .gs-rungs i {\n  opacity: 0.15;\n  transition: opacity 0.45s ease calc(var(--gs-in-delay, 0ms) + 600ms + var(--gs-rung, 0) * 90ms);\n}\n.gs-programme.is-armed.is-in > li {\n  opacity: 1;\n  transform: none;\n}\n.gs-programme.is-armed.is-in .gs-rungs i {\n  opacity: 1;\n}\n\n.gs-bench {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr) 40px minmax(0, 1fr);\n  align-items: start;\n  container-type: inline-size;\n}\n.gs-bench .gs-plate {\n  --gs-steel: color-mix(in srgb, var(--gs-ink) 3.5%, var(--gs-paper));\n  border: 1px solid var(--gs-rule);\n}\n\n.gs-bench.is-armed > .gs-bench-fig {\n  opacity: 0;\n  transform: translateY(28px);\n  transition: opacity 0.9s cubic-bezier(0.33, 0, 0.2, 1) var(--gs-in-delay, 0ms), transform 1.2s cubic-bezier(0.22, 1, 0.36, 1) var(--gs-in-delay, 0ms);\n}\n.gs-bench.is-armed > .gs-bench-arrow {\n  opacity: 0;\n  transition: opacity 0.6s ease calc(var(--gs-in-delay, 0ms) + 200ms);\n}\n.gs-bench.is-armed.is-in > * {\n  opacity: 1;\n  transform: none;\n}\n\n.gs-bench-arrow {\n  position: relative;\n  align-self: start;\n  margin-top: calc((100cqw - 80px) / 3 * 0.4);\n  height: 1px;\n  margin-inline: 8px;\n  background: var(--gs-ink);\n}\n.gs-bench-arrow::after {\n  content: "";\n  position: absolute;\n  right: 0;\n  top: 50%;\n  width: 6px;\n  height: 7px;\n  transform: translateY(-50%);\n  background: var(--gs-ink);\n  clip-path: polygon(0 0, 100% 50%, 0 100%);\n}\n\n.gs-caption {\n  max-width: 44ch;\n  margin-top: 18px !important;\n  font: 400 16px/1.5 var(--gs-serif);\n  line-height: 1.5 !important;\n  color: var(--gs-graphite) !important;\n}\n.gs-caption b {\n  font-weight: 600;\n  color: var(--gs-ink);\n}\n.gs-caption .gs-fig-no {\n  margin-right: 6px;\n}\n\n.gs-letters {\n  padding-bottom: var(--gs-section);\n}\n.gs-letters .gs-section-head h2 {\n  grid-column: 1/-1;\n  grid-row: 1;\n  justify-self: center;\n  text-align: center;\n}\n\n.gs-letters .gs-section-head {\n  margin-bottom: clamp(24px, 3.4vh, 40px);\n}\n\n.gs-portico {\n  --gs-pediment: clamp(56px, 6.4vw, 104px);\n  display: grid;\n  grid-template-columns: 72px minmax(0, 1fr) 72px;\n  grid-template-rows: auto auto;\n  border-bottom: 1px solid var(--gs-rule);\n}\n.gs-portico > .gs-columns {\n  grid-column: 2;\n  grid-row: 2;\n  align-self: stretch;\n  padding-block: clamp(32px, 5vh, 56px) clamp(28px, 4vh, 48px);\n  border-top: 0;\n}\n.gs-portico > .gs-columns > div:nth-child(n) {\n  padding-inline: clamp(20px, 2.6vw, 40px);\n}\n\n.gs-portico-roof {\n  grid-column: 1/-1;\n  grid-row: 1;\n  position: relative;\n  color: color-mix(in oklab, var(--gs-ink) 60%, transparent);\n}\n\n.gs-portico-pediment {\n  display: block;\n  width: 100%;\n  height: var(--gs-pediment);\n  overflow: visible;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1;\n}\n.gs-portico-pediment path {\n  vector-effect: non-scaling-stroke;\n}\n\n.gs-portico-tympanum {\n  position: absolute;\n  inset: 0 0 auto;\n  height: var(--gs-pediment);\n  clip-path: polygon(4.4% 100%, 50% 12%, 95.6% 100%);\n  background: color-mix(in oklab, var(--gs-ink) 78%, transparent);\n  mask: url("/static/art/roof-ink.png") center bottom/330px 56px repeat;\n  image-rendering: pixelated;\n  opacity: 0.6;\n}\nhtml[saved-theme=dark] .gs-portico-tympanum {\n  mask-image: url("/static/art/roof-light.png");\n}\n\n.gs-portico-beam {\n  position: relative;\n  display: block;\n  height: 26px;\n  border-block: 1px solid currentColor;\n}\n.gs-portico-beam::before, .gs-portico-beam::after {\n  content: "";\n  position: absolute;\n  inset-inline: 0;\n}\n.gs-portico-beam::before {\n  top: 4px;\n  height: 7px;\n  background: repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 12px);\n  border-bottom: 1px solid currentColor;\n}\n.gs-portico-beam::after {\n  bottom: 5px;\n  border-top: 1px solid currentColor;\n}\n\n.gs-portico > .gs-portico-col {\n  grid-row: 2;\n  grid-column: 3;\n  justify-self: center;\n  width: 56px;\n  margin-block: 0;\n}\n\n.gs-portico > .gs-portico-col-l {\n  grid-column: 1;\n}\n.gs-portico > .gs-portico-col-l .gs-strip-shaft::before {\n  transform: none;\n}\n\n.gs-columns {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  border-top: 1px solid var(--gs-ink);\n}\n.gs-columns > div {\n  display: flex;\n  flex-direction: column;\n  padding: 28px clamp(20px, 2.6vw, 40px) 8px;\n}\n.gs-columns > div:first-child {\n  padding-left: 0;\n}\n.gs-columns > div + div {\n  border-left: 1px solid var(--gs-rule);\n}\n.gs-columns h3 {\n  margin: 0 0 14px !important;\n  font: 500 26px/1.1 var(--gs-serif) !important;\n}\n.gs-columns p {\n  max-width: 40ch;\n  font-size: 16px;\n  line-height: 1.6 !important;\n  color: color-mix(in srgb, var(--gs-ink) 82%, var(--gs-paper)) !important;\n}\n.gs-columns .gs-links {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px 28px;\n  margin-top: auto !important;\n  padding-top: 28px;\n}\n.gs-columns .gs-links a {\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--gs-rule);\n  font: 400 11px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n  transition: border-color 0.3s var(--gs-ease);\n}\n.gs-columns .gs-links a:hover {\n  border-color: var(--gs-ink);\n}\n\n.gs-write {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  text-align: center;\n  width: fit-content;\n  max-width: 100%;\n  margin: clamp(88px, 13vh, 160px) auto 0;\n}\n.gs-write a {\n  padding-bottom: 0.08em;\n  font: 400 clamp(40px, 5.4vw, 84px)/1 var(--gs-serif);\n  letter-spacing: -0.015em;\n  background: linear-gradient(var(--gs-ink), var(--gs-ink)) 0 100%/0 1px no-repeat, linear-gradient(var(--gs-rule), var(--gs-rule)) 0 100%/100% 1px no-repeat;\n  transition: background-size 0.6s var(--gs-ease);\n}\n.gs-write a .gs-write-icon {\n  width: 0.62em;\n  height: 0.62em;\n  margin-left: 0.12em;\n  vertical-align: 0.02em;\n  overflow: visible;\n  transform-origin: 50% 60%;\n}\n.gs-write a:is(:hover, :focus-visible) {\n  background-size: 100% 1px, 100% 1px;\n}\n.gs-write .gs-write-who {\n  margin-top: 24px !important;\n  color: var(--gs-graphite) !important;\n  font: 400 10.5px/1.4 var(--gs-mono);\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  font-variant-numeric: tabular-nums;\n}\n.gs-write .gs-write-rule {\n  align-self: stretch;\n  height: 1px;\n  margin: 22px 0 0;\n  border: 0;\n  background: var(--gs-rule);\n}\n.gs-write .gs-write-note {\n  margin-top: 20px !important;\n  font-size: 14px;\n  color: var(--gs-graphite) !important;\n}\n\n.gs-home .gs-sheet-footer-inner {\n  width: min(100% - 2 * var(--gs-home-gutter), var(--gs-measure));\n}\n\n@keyframes gs-rise {\n  from {\n    opacity: 0;\n    transform: translateY(8px);\n  }\n}\n@media (max-width: 1180px) {\n  .gs-landing-bar .gs-motto {\n    display: none;\n  }\n  .gs-landing-bar .gs-theme-toggle {\n    margin-left: auto;\n  }\n  .gs-define {\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  }\n  .gs-define > :nth-child(2) {\n    display: none;\n  }\n}\n@media (max-width: 1020px) {\n  .gs-front {\n    grid-template-columns: minmax(0, 1fr) 40px;\n  }\n  .gs-strip {\n    grid-column: 2;\n    grid-row: 1/span 2;\n  }\n  .gs-strip-shaft::before {\n    mask-size: 100% 236px;\n  }\n  .gs-front-copy,\n  .gs-frontis {\n    grid-column: 1;\n  }\n  .gs-section-head,\n  .gs-ladder-key,\n  .gs-programme > li,\n  .gs-statement,\n  .gs-statement-text {\n    grid-column: 1;\n  }\n  .gs-section-head,\n  .gs-statement,\n  .gs-programme > li {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-statement .gs-section-no {\n    justify-self: start;\n    margin-bottom: 28px !important;\n  }\n  .gs-section-head h2,\n  .gs-section-body {\n    grid-column: 1;\n  }\n  .gs-section-no {\n    justify-self: start;\n    margin-bottom: 28px !important;\n  }\n  .gs-section-head h2 {\n    grid-row: 2;\n  }\n  .gs-section-body {\n    grid-row: 3;\n  }\n  .gs-ladder-key {\n    display: none;\n  }\n  .gs-programme > li {\n    row-gap: 14px;\n  }\n  .gs-programme-stage {\n    max-width: 320px;\n  }\n  .gs-bench {\n    grid-template-columns: minmax(0, 1fr);\n    row-gap: 48px;\n  }\n  .gs-bench-arrow {\n    display: none;\n  }\n}\n@media (max-width: 860px) {\n  .gs-landing-bar .gs-nav {\n    flex: 1;\n    min-width: 0;\n    gap: 20px;\n    overflow-x: auto;\n  }\n  .gs-define {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-define > * {\n    --gs-cell-l: 0px;\n    --gs-cell-r: 0px;\n  }\n  .gs-define > * + * {\n    border-left: 0;\n    border-top: 1px solid var(--gs-rule);\n  }\n  .gs-section-body {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-columns {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-columns > div {\n    padding-inline: 0;\n    padding-bottom: 28px;\n  }\n  .gs-columns > div + div {\n    border-left: 0;\n    border-top: 1px solid var(--gs-rule);\n  }\n}\n@media (max-width: 620px) {\n  .gs-front {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .gs-portico {\n    grid-template-columns: 0 minmax(0, 1fr) 0;\n  }\n  .gs-portico > .gs-columns > div:nth-child(n) {\n    padding-inline: 0;\n  }\n  .gs-strip {\n    display: none;\n  }\n  .gs-frontis {\n    grid-column: 1;\n  }\n  .gs-specimen-svg :is(.gs-sp-label, .gs-sp-leader, .gs-sp-num) {\n    display: none;\n  }\n  .gs-formula {\n    font-size: 19px;\n  }\n  .gs-poem .gs-poem-verse,\n  .gs-poem .tc-layer {\n    white-space: normal;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .gs-home * {\n    animation: none !important;\n  }\n  .gs-specimen-svg :is(.gs-sp-glow, .gs-sp-flare, .gs-sp-source) {\n    display: none;\n  }\n  .gs-specimen-svg .gs-sp-core path {\n    display: none;\n  }\n  .gs-specimen-svg .gs-sp-core path.gs-sp-main {\n    display: inline;\n    stroke-width: 1.2;\n    stroke-dasharray: none;\n    stroke-dashoffset: 0;\n  }\n}\nhtml:has(.gs-masthead) .gs-arrow {\n  color: var(--gs-carrot-ink);\n}';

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

// src/components/scripts/send.inline.ts
var send_inline_default = 'var b=(e,r,t)=>[e[0]+(r[0]-e[0])*t,e[1]+(r[1]-e[1])*t],o=(e,r,t=[])=>{let i=[0,...t,1],m=[];for(let s=1;s<i.length;s++){let l=b(e,r,i[s-1]),a=b(e,r,i[s]);m.push(...b(l,a,.3333333333333333),...b(l,a,.6666666666666666),...a)}return m},c=(e,...r)=>[...e,...r.flat()],q=[.47,.83,.94],D=[.7],B=[.25],C=[.43,.57],L=[20,12],x=[14,18],F=[14,6],v=[21,3],G=[14,21.3],w=[10,14],I=[2.7,10],E=[c(L,o(L,x,q),o(x,L,D),o(L,F,B),o(F,L)),c([4,12],o([4,12],[20,12],C)),c([8,12],o([8,12],[16,12]))],O=[c(v,o(v,G,q),o(G,w,D),o(w,I,B),o(I,v)),c(w,o(w,v,C)),c([13,11],o([13,11],[18,6]))],H=[c([12,2],[16.418,2,20,5.582,20,10],[20,12.774,17.347,15.831,15,18],o([15,18],[15,21]),[15,21.552,14.552,22,14,22],o([14,22],[10,22]),[9.448,22,9,21.552,9,21],o([9,21],[9,18]),[6.653,15.831,4,12.774,4,10],[4,5.582,7.582,2,12,2]),c([10,14],[8.31,9.288,9.076,5.803,10,2.398],o([10,2.398],[14,2.398]),[15.19,6.265,15.469,10.133,14,14]),c([5.5,14],o([5.5,14],[18.5,14]))],f=(e=0)=>String(Math.round(e*1e3)/1e3),V=e=>{let r=`M${f(e[0])} ${f(e[1])}`;for(let t=2;t<e.length;t+=6)r+=`C${f(e[t])} ${f(e[t+1])} ${f(e[t+2])} ${f(e[t+3])} ${f(e[t+4])} ${f(e[t+5])}`;return r};var W=1500,X=520,z=55,ne=e=>{let t=e-1,i=1+(1.15+1)*t*t*t+1.15*t*t;return e<1?1-Math.pow(1-e,4)*.35-(1-i)*.65:1};document.addEventListener("nav",()=>{let e=document.querySelector(".gs-write a"),r=e?.querySelector(".gs-write-icon"),t=r?[...r.querySelectorAll("path")]:[];if(!e||!r||t.length!==3)return;let i=window.matchMedia("(prefers-reduced-motion: reduce)"),m=E.map(n=>n.slice()),s=E,l=0,a=!1,P=[],k,A=()=>t.forEach((n,u)=>n.setAttribute("d",V(m[u]))),K=(n,u=null)=>{if(n===s)return;if(s=n,cancelAnimationFrame(l),i.matches){n.forEach((h,S)=>m[S]=h.slice()),A();return}let Q=m.map(h=>h.slice()),Z=performance.now(),T=h=>{let S=!1;for(let d=0;d<3;d++){let $=Math.min(Math.max((h-Z-d*z)/X,0),1);$<1&&(S=!0);let _=ne($),M=Q[d],ee=n[d],te=m[d];for(let p=0;p<M.length;p++)te[p]=M[p]+(ee[p]-M[p])*_}A(),S&&(l=requestAnimationFrame(T))};l=requestAnimationFrame(T),u&&r.animate(u,{duration:X+2*z,easing:"ease-out"})},U=[{transform:"none"},{transform:"skewX(-10deg) scale(1.08, 0.9)",offset:.35},{transform:"skewX(3deg) scale(0.97, 1.03)",offset:.7},{transform:"none"}],Y=[{transform:"none"},{transform:"skewX(8deg) scale(0.92, 1.06)",offset:.35},{transform:"none"}],j=[{transform:"none"},{transform:"scale(0.82, 1.12)",offset:.3},{transform:"scale(1.1, 0.94)",offset:.65},{transform:"none"}],N=()=>e.matches(":hover")||e.matches(":focus-visible"),g=()=>!a&&K(O,U),y=()=>!a&&!N()&&K(E,Y),R=n=>{n.defaultPrevented||n.button!==0||n.metaKey||n.ctrlKey||n.shiftKey||n.altKey||i.matches||(n.preventDefault(),!a&&(a=!0,e.classList.add("is-sending"),K(H,j),k=r.animate([{transform:"translate(0, 0) rotate(0)",opacity:1},{transform:"translate(0, -0.04em) rotate(-3deg)",opacity:1,offset:.18},{transform:"translate(0.06em, -0.6em) rotate(4deg) scale(0.9)",opacity:1,offset:.55},{transform:"translate(0.02em, -1.5em) rotate(-2deg) scale(0.7)",opacity:0}],{duration:W-480,delay:480,easing:"cubic-bezier(0.45, 0, 0.7, 1)",fill:"forwards"}),P.push(window.setTimeout(()=>{window.location.href=e.href,P.push(window.setTimeout(J,800))},W))))},J=()=>{a=!1,e.classList.remove("is-sending"),cancelAnimationFrame(l),k?.cancel(),s=N()?O:E,s.forEach((n,u)=>m[u]=n.slice()),A(),r.animate([{transform:"translateY(0.3em)",opacity:0},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})};e.addEventListener("pointerenter",g),e.addEventListener("pointerleave",y),e.addEventListener("focus",g),e.addEventListener("blur",y),e.addEventListener("click",R),window.addCleanup?.(()=>{e.removeEventListener("pointerenter",g),e.removeEventListener("pointerleave",y),e.removeEventListener("focus",g),e.removeEventListener("blur",y),e.removeEventListener("click",R),P.forEach(n=>window.clearTimeout(n)),cancelAnimationFrame(l),k?.cancel(),e.classList.remove("is-sending")})});\n';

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
var wordstack = inlineWordstack(wordstack_default);
var ladder = ["Speculation", "Hypothesis", "Simulation", "Observation", "Demonstration"];
var programme = [
  {
    id: "R-01",
    title: "Physical reservoirs",
    question: "Can a self-assembled network of silver nanoparticles in a conductive polymer gel serve as the fixed, nonlinear reservoir of a reservoir computer?",
    stage: 1,
    next: "Bench measurements of fading memory and nonlinearity."
  },
  {
    id: "R-02",
    title: "Growth as programming",
    question: "Can fields applied during growth steer the network's topology, so that its architecture becomes an experimental variable rather than an accident?",
    stage: 0,
    next: "A growth model that predicts something checkable."
  },
  {
    id: "R-03",
    title: "Substrate models",
    question: "What do memristive graph models predict about a reservoir's memory capacity before anything is grown?",
    stage: 1,
    next: "Simulations with stated parameters and published code."
  },
  {
    id: "R-04",
    title: "Minimal readout",
    question: "How few channels, and how little training, does a physical reservoir need before its output is useful?",
    stage: 0,
    next: "A task, a baseline, and a number to beat."
  }
];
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
            /* @__PURE__ */ u2("span", { class: "gs-wordstack", dangerouslySetInnerHTML: { __html: wordstack } })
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
        /* @__PURE__ */ u2("p", { class: "gs-note", children: "A line moves up one rung only when its work is published here with its method." })
      ] }),
      /* @__PURE__ */ u2("section", { class: "gs-section", id: "apparatus", "aria-label": "Apparatus", children: [
        /* @__PURE__ */ u2("div", { class: "gs-bench", children: [
          /* @__PURE__ */ u2("div", { class: "gs-bench-fig", children: [
            /* @__PURE__ */ u2(FeedPlate, {}),
            /* @__PURE__ */ u2("p", { class: "gs-caption", children: [
              /* @__PURE__ */ u2("b", { children: "Feed." }),
              " Six input lines converge on a 6 \xD7 6 microelectrode array. Point at the array to send a signal across it."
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
              /* @__PURE__ */ u2("p", { children: "Code, figures, and apparatus notes are open, so any result here can be checked against its method. A claim that cannot be reproduced from what is published counts as speculation." }),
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
              /* @__PURE__ */ u2("p", { children: "Researchers, laboratories, and funders in unconventional physical learning systems are welcome to write. Send questions, objections, or requests to collaborate." }),
              /* @__PURE__ */ u2("p", { class: "gs-links", children: /* @__PURE__ */ u2("a", { href: "mailto:graphsociety@proton.me", children: [
                "Email",
                " ",
                /* @__PURE__ */ u2("span", { class: "gs-arrow", "aria-hidden": "true", children: "\u2197" })
              ] }) })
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
  send_inline_default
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
  enableInteraction: true,
  showIntro: false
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
var graphsociety_inline_default = 'var Pm=Object.defineProperty;var Dm=(n,e,s)=>e in n?Pm(n,e,{enumerable:!0,configurable:!0,writable:!0,value:s}):n[e]=s;var de=(n,e,s)=>Dm(n,typeof e!="symbol"?e+"":e,s);var cn=(()=>{var n=Object.defineProperty,e=Object.getOwnPropertyDescriptor,s=Object.getOwnPropertyNames,r=Object.prototype.hasOwnProperty,t=(y,R)=>{for(var P in R)n(y,P,{get:R[P],enumerable:!0})},a=(y,R,P,B)=>{if(R&&typeof R=="object"||typeof R=="function")for(let V of s(R))!r.call(y,V)&&V!==P&&n(y,V,{get:()=>R[V],enumerable:!(B=e(R,V))||B.enumerable});return y},l=y=>a(n({},"__esModule",{value:!0}),y),d={};t(d,{Cam:()=>W,EASE_LIFT:()=>Te,bezier:()=>pe,circ:()=>O,clamp:()=>f,css:()=>rt,disposer:()=>Ve,extremes:()=>M,facing:()=>ye,fade:()=>je,fillet:()=>D,fit:()=>ne,flatDot:()=>k,ghost:()=>A,hull:()=>be,inject:()=>Ke,lerp:()=>b,mk:()=>Ce,open:()=>L,place:()=>K,pointer:()=>ie,poly:()=>x,prism:()=>Me,proj:()=>G,put:()=>Re,r2:()=>w,rad:()=>$,reducedMotion:()=>z,reflect:()=>ze,register:()=>He,ringAt:()=>X,rings:()=>N,rrect:()=>S,run:()=>Le,seg:()=>C,setReducedMotion:()=>T,solid:()=>_e,spring:()=>fe,stepS:()=>ge,tdone:()=>at,tset:()=>qe,tval:()=>Be,tween:()=>Ze,unproj:()=>I});var f=(y,R,P)=>Math.max(R,Math.min(P,y)),b=(y,R,P)=>y+(R-y)*P,$=y=>y*Math.PI/180,w=y=>Math.round(y*100)/100,x=y=>"M"+y.map(R=>w(R[0])+" "+w(R[1])).join("L")+"Z",C=(y,R)=>`M${w(y[0])} ${w(y[1])}L${w(R[0])} ${w(R[1])}`,L=y=>y.length<2?"":"M"+y.map(R=>w(R[0])+" "+w(R[1])).join("L"),W=(y,R,P)=>({az:$(y),k:R,S:P,ox:0,oy:0});function G(y){let R=Math.cos(y.az),P=Math.sin(y.az),B=Math.sqrt(1-y.k*y.k);return(V,J,ve)=>{let ae=V*R-J*P,Je=V*P+J*R;return[y.ox+y.S*ae,y.oy+y.S*(Je*y.k-ve*B)]}}function I(y,R,P,B){let V=Math.cos(y.az),J=Math.sin(y.az),ve=Math.sqrt(1-y.k*y.k),ae=(R-y.ox)/y.S,Je=((P-y.oy)/y.S+B*ve)/y.k;return[ae*V+Je*J,-ae*J+Je*V]}function ne(y,R,P,B){y.ox=0,y.oy=0;let V=G(y),J=1e9,ve=-1e9,ae=1e9,Je=-1e9;for(let Ht of R){let gt=V(Ht[0],Ht[1],Ht[2]);J=Math.min(J,gt[0]),ve=Math.max(ve,gt[0]),ae=Math.min(ae,gt[1]),Je=Math.max(Je,gt[1])}y.ox=P-(J+ve)/2,y.oy=B-(ae+Je)/2}function S(y,R,P,B,V,J=4){V=Math.max(0,Math.min(V,(P-y)/2,(B-R)/2));let ve=[];for(let[ae,Je,Ht]of[[P-V,B-V,0],[y+V,B-V,90],[y+V,R+V,180],[P-V,R+V,270]])for(let gt=0;gt<=J;gt++){let Ft=$(Ht+90*gt/J),xt=Math.cos(Ft),Qe=Math.sin(Ft);ve.push({u:ae+V*xt,v:Je+V*Qe,nu:xt,nv:Qe})}return ve}function O(y,R=96){let P=[];for(let B=0;B<R;B++){let V=B/R*Math.PI*2,J=Math.cos(V),ve=Math.sin(V);P.push({u:y*J,v:y*ve,nu:J,nv:ve})}return P}function be(y){let R=y.slice().sort((J,ve)=>J[0]-ve[0]||J[1]-ve[1]),P=(J,ve,ae)=>(ve[0]-J[0])*(ae[1]-J[1])-(ve[1]-J[1])*(ae[0]-J[0]),B=[],V=[];for(let J of R){for(;B.length>1&&P(B[B.length-2],B[B.length-1],J)<=0;)B.pop();B.push(J)}for(let J=R.length-1;J>=0;J--){let ve=R[J];for(;V.length>1&&P(V[V.length-2],V[V.length-1],ve)<=0;)V.pop();V.push(ve)}return B.pop(),V.pop(),B.concat(V)}var X=(y,R,P)=>R.map(B=>y(B.u,B.v,P)),ye=y=>{let R=Math.sin(y.az),P=Math.cos(y.az);return B=>B.nu*R+B.nv*P>=-1e-6};function Le(y,R){let P=y.length,B=-1;for(let J=0;J<P;J++)if(R(y[J])&&!R(y[(J+P-1)%P])){B=J;break}if(B<0)return R(y[0])?y.slice():[];let V=[];for(let J=0;J<P&&R(y[(B+J)%P]);J++)V.push(y[(B+J)%P]);return V}function Me(y,R,P,B,V,J){return{sil:x(be(X(y,P,J).concat(X(y,P,V)))),crease:B?L(X(y,Le(B,R),J)):""}}var N=(y,R,P,B,V,J)=>[S(y,R,P,B,V),S(y+J,R+J,P-J,B-J,Math.max(.3,V-J))];function M(y,R){let P=R.map(ve=>y(ve.u,ve.v,0)),B=0,V=0,J=0;return P.forEach((ve,ae)=>{ve[0]<P[B][0]&&(B=ae),ve[0]>P[V][0]&&(V=ae),ve[1]>P[J][1]&&(J=ae)}),[R[B],R[V],R[J]]}function D(y,R,P=4){let B=y.length,V=[];for(let J=0;J<B;J++){let ve=y[(J+B-1)%B],ae=y[J],Je=y[(J+1)%B],Ht=Math.hypot(ve[0]-ae[0],ve[1]-ae[1]),gt=Math.hypot(Je[0]-ae[0],Je[1]-ae[1]),Ft=Math.min(R[J],Ht/2,gt/2),xt=[ae[0]+(ve[0]-ae[0])/Ht*Ft,ae[1]+(ve[1]-ae[1])/Ht*Ft],Qe=[ae[0]+(Je[0]-ae[0])/gt*Ft,ae[1]+(Je[1]-ae[1])/gt*Ft];for(let dt=0;dt<=P;dt++){let Mt=dt/P,jt=1-Mt;V.push([jt*jt*xt[0]+2*jt*Mt*ae[0]+Mt*Mt*Qe[0],jt*jt*xt[1]+2*jt*Mt*ae[1]+Mt*Mt*Qe[1]])}}return V}function A(y,R,P,B,V){let J=Le(P,R),ve=X(y,J,B-V);return{d:L(ve)+[J[0],J[J.length-1]].map(ae=>C(y(ae.u,ae.v,B),y(ae.u,ae.v,B-V))).join(""),y0:Math.min(...X(y,J,B).map(ae=>ae[1])),y1:Math.max(...ve.map(ae=>ae[1]))+2}}var Q=!1,T=y=>{Q=y},z=()=>Q;function fe(y,R={}){return{x:y,v:0,t:y,k:R.k??100,c:R.c??18,m:R.m??1,eps:R.eps??.01}}function ge(y,R){if(Q)return y.x=y.t,y.v=0,!1;let P=Math.max(1,Math.ceil(R*240)),B=R/P;for(let V=0;V<P;V++){let J=(-y.k*(y.x-y.t)-y.c*y.v)/y.m;y.v+=J*B,y.x+=y.v*B}return Math.abs(y.x-y.t)<y.eps&&Math.abs(y.v)<y.eps*10?(y.x=y.t,y.v=0,!1):!0}function pe(y,R,P,B){let V=3*y,J=3*(P-y)-V,ve=1-V-J,ae=3*R,Je=3*(B-R)-ae,Ht=1-ae-Je,gt=Qe=>((ve*Qe+J)*Qe+V)*Qe,Ft=Qe=>((Ht*Qe+Je)*Qe+ae)*Qe,xt=Qe=>(3*ve*Qe+2*J)*Qe+V;return Qe=>{if(Qe<=0)return 0;if(Qe>=1)return 1;let dt=Qe;for(let Mt=0;Mt<8;Mt++){let jt=gt(dt)-Qe;if(Math.abs(jt)<1e-5)break;let Tn=xt(dt);if(Math.abs(Tn)<1e-6)break;dt-=jt/Tn}if(!(dt>=0&&dt<=1)||Math.abs(gt(dt)-Qe)>1e-4){let Mt=0,jt=1;dt=Qe;for(let Tn=0;Tn<24;Tn++)gt(dt)<Qe?Mt=dt:jt=dt,dt=(Mt+jt)/2}return Ft(dt)}}var Te=pe(.32,.72,0,1),Ze=(y,R=700)=>({from:y,to:y,t0:-1e9,dur:R}),Be=(y,R)=>{let P=f((R-y.t0)/y.dur,0,1);return y.from+(y.to-y.from)*(Q?1:Te(P))},qe=(y,R,P,B)=>{y.to!==R&&(y.from=Be(y,P),y.to=R,y.t0=P+B)},at=(y,R)=>Q||R>=y.t0+y.dur,_t="http://www.w3.org/2000/svg";function Ce(y,R,P){let B=document.createElementNS(_t,y);if(R)for(let V in R)B.setAttribute(V,String(R[V]));return P&&P.appendChild(B),B}function _e(y){let R=Ce("g",{},y);return{g:R,sil:Ce("path",{class:"sil"},R),cr:Ce("path",{class:"nf lo"},R)}}var Re=(y,R)=>{y.sil.setAttribute("d",R.sil),y.cr.setAttribute("d",R.crease)},k=(y,R,P,B)=>Ce("ellipse",{rx:w(P*R.S),ry:w(P*R.S*R.k),class:B},y),K=(y,R)=>{y.setAttribute("cx",String(w(R[0]))),y.setAttribute("cy",String(w(R[1])))},Ee=0;function je(y,R,P,B=.7){let V="hl-fd"+ ++Ee,J=Ce("defs",{},y),ve=Ce("linearGradient",{id:V+"g",gradientUnits:"userSpaceOnUse",x1:0,y1:w(R),x2:0,y2:w(P)},J);Ce("stop",{offset:0,"stop-color":"#fff","stop-opacity":B},ve),Ce("stop",{offset:1,"stop-color":"#fff","stop-opacity":0},ve);let ae=Ce("mask",{id:V,maskUnits:"userSpaceOnUse",x:0,y:0,width:400,height:320},J);return Ce("rect",{x:0,y:0,width:400,height:320,fill:`url(#${V}g)`},ae),`url(#${V})`}function ze(y,R,P,B,V,J,ve){let ae=A(P,B,V,J,ve),Je=Ce("g",{class:"ghost",mask:je(y,ae.y0,ae.y1)},R);Ce("path",{d:ae.d},Je)}var se=[],Ge=new Map,Ye=0,tt=0,We=null,vt=null;function F(y){let R=Math.min(.05,Math.max(0,(y-tt)/1e3));tt=y;let P=!1;for(let B of se.slice())B.vis&&B.awake&&(B.awake=!!B.tick(R,y),P=P||B.awake);Ye=P?requestAnimationFrame(F):0}function te(y){y.awake=!0,Ye||(tt=performance.now(),Ye=requestAnimationFrame(F))}var we=()=>{T(!!vt?.matches),se.forEach(te)};function oe(){We||(We=new IntersectionObserver(y=>{for(let R of y){let P=Ge.get(R.target);P&&(P.vis=R.isIntersecting,P.vis&&te(P))}},{rootMargin:"80px"}),vt=matchMedia("(prefers-reduced-motion: reduce)"),T(vt.matches),vt.addEventListener("change",we))}function Oe(){Ye&&cancelAnimationFrame(Ye),Ye=0,We?.disconnect(),We=null,vt?.removeEventListener("change",we),vt=null}function He(y,R){oe();let P={stage:y,tick:R,vis:!1,awake:!0};se.push(P),Ge.set(y,P),We.observe(y),R(0,performance.now());let B=!1;return{wake:()=>{B||te(P)},unregister:()=>{B||(B=!0,se=se.filter(V=>V!==P),Ge.get(y)===P&&(Ge.delete(y),We?.unobserve(y)),se.length||Oe())}}}function ie(y,R){let P=0,B=ae=>{let Je=y.getBoundingClientRect();return[(ae.clientX-Je.left)/Je.width*400,(ae.clientY-Je.top)/Je.height*320]},V=ae=>{clearTimeout(P),R.move(B(ae),ae)},J=ae=>{clearTimeout(P),ae.pointerType!=="mouse"&&y.releasePointerCapture?.(ae.pointerId),R.down?R.down(B(ae),ae):R.move(B(ae),ae)},ve=ae=>{clearTimeout(P),P=window.setTimeout(()=>R.leave(ae),ae.pointerType==="mouse"?0:1400)};return y.addEventListener("pointermove",V),y.addEventListener("pointerdown",J),y.addEventListener("pointerleave",ve),()=>{clearTimeout(P),y.removeEventListener("pointermove",V),y.removeEventListener("pointerdown",J),y.removeEventListener("pointerleave",ve)}}function Ve(){let y=[];return{add:R=>{y.push(R)},on:(R,P,B,V)=>{let J=B;R.addEventListener(P,J,V),y.push(()=>R.removeEventListener(P,J,V))},dispose:()=>{let R=y;y=[];for(let P=R.length-1;P>=0;P--)R[P]()}}}var xe={plate:"#ffffff",hi:"#232327",edge:"#a4a4ac",mid:"#c3c3c9",lo:"#e0e0e4"},le={plate:"#08090a",hi:"#d0d6e0",edge:"#5b5d64",mid:"#3e3e44",lo:"#29292d"},ke=["plate","hi","edge","mid","lo"],Ne=y=>ke.map(R=>`--hl-${R}:var(--hairline-${R},${y[R]});`).join(""),De="cubic-bezier(0.5,0,0.1,1)",Ue=":where([data-hairline]>svg)";function rt(y){let R=Object.fromEntries(ke.map(P=>[P,`light-dark(${xe[P]},${le[P]})`]));return[`:where([data-hairline]){display:block;position:relative;aspect-ratio:5/4;touch-action:pan-y;user-select:none;-webkit-user-select:none;--hl-sw:var(--hairline-stroke,0.9);${Ne(xe)}}`,y?`:where([data-hairline]){${Ne(R)}}`:"",`:where(.dark,[data-theme="dark"]) :where([data-hairline]){${Ne(le)}}`,`:where([data-hairline][data-hairline-theme="light"]){${Ne(xe)}}`,`:where([data-hairline][data-hairline-theme="dark"]){${Ne(le)}}`,":where([data-hairline]:focus-visible){outline:1.5px solid var(--hl-hi);outline-offset:2px}",`${Ue}{position:absolute;inset:0;width:100%;height:100%;display:block}`,":where([data-hairline]>[data-hairline-live]){position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",`${Ue} :where(path,polygon,ellipse,line){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${De}}`,`${Ue} :where(.nf){fill:none}`,`${Ue} :where(.fo){stroke:none}`,`${Ue} :where(.sil){stroke:var(--hl-edge)}`,`${Ue} :where(.hi){stroke:var(--hl-hi)}`,`${Ue} :where(.lo){stroke:var(--hl-lo)}`,`${Ue} :where(.dash){stroke-dasharray:1 3}`,`${Ue} :where(.dot){stroke:none;fill:var(--hl-hi);transition:fill 260ms ${De}}`,`${Ue} :where(.dot.m){fill:var(--hl-edge)}`,`${Ue} :where(.dot.off){fill:var(--hl-lo)}`,`${Ue} :where(.ghost path){fill:none;stroke:var(--hl-mid)}`].join("")}var Se=new WeakSet;function Ke(y){if(Se.has(y))return;Se.add(y);let R=y.nodeType===9?y:y.ownerDocument,P=R.defaultView,B=rt(!!P?.CSS?.supports?.("color","light-dark(#000,#fff)"));if(P&&"adoptedStyleSheets"in y)try{let J=new P.CSSStyleSheet;J.replaceSync(B),y.adoptedStyleSheets=[...y.adoptedStyleSheets,J];return}catch{}let V=R.createElement("style");V.setAttribute("data-hairline-style",""),V.textContent=B,(y.nodeType===9?R.head??R.documentElement:y).appendChild(V)}return l(d)})();var{Cam:Um,circ:Ua,clamp:jr,disposer:Fm,extremes:Bm,facing:Wm,fit:zm,lerp:Ir,mk:Tt,place:Fa,pointer:Gm,poly:Ba,prism:qr,proj:Km,rad:Wa,register:Vm,ringAt:za,rings:_r,seg:os,spring:Ga,stepS:Ka,tdone:Or,tset:Nr,tval:Pr,tween:Dr,unproj:Ym}=cn,bn=140,On=104,Vt=3,go=6,po=20,As=13,rs=16,Xm=[30,22,38,18,27,24],Ur=[116,92,124,104,82,110],is=17,Va=2.4,Rs=24,Ya=28,yn=7,Nn=[92,po+As+2],Jm=380,Fr=n=>po+n*As,Xa=(n,e,s)=>n.map(r=>({u:r.u+e,v:r.v+s,nu:r.nu,nv:r.nv})),Ja=(n,e,s,r)=>{let t=Math.cos(r),a=Math.sin(r);return n.map(l=>({u:e+l.u*t-l.v*a,v:s+l.u*a+l.v*t,nu:l.nu*t-l.nv*a,nv:l.nu*a+l.nv*t}))};function Za({stage:n,svg:e,read:s},r,t="idle"){let a=Fm(),l=r,d=Um(45,.5,1.72);zm(d,[[0,0,0],[bn,0,0],[0,On,0],[bn,On,0],[bn,0,Rs+18],[0,0,Rs+18],[bn+is+Ya-10,On-12,Rs],[bn-18,On-12,Rs]],200,160);let f=Km(d),b=Wm(d),$=Tt("g",{},e),[w,x]=_r(0,0,bn,On,5,1.4),C=qr(f,b,w,x,0,Vt);Tt("path",{d:C.sil,class:"sil"},$),Tt("path",{d:C.crease,class:"nf lo"},$);let L=[];for(let Ce=0;Ce<go;Ce++){let _e=Fr(Ce),Re=Tt("path",{class:"nf lo"},$),k=Tt("path",{class:"nf"},$),K=Tt("path",{class:"nf lo"},$),Ee=Tt("circle",{r:1.1,class:"dot off"},$),[je]=_r(rs-9,_e-2.6,rs-4,_e+2.6,1.2,.6);Re.setAttribute("d",Ba(za(f,je,Vt))),L.push({y:_e,title:k,rule:K,end:Ee,grow:Dr(0),last:-1})}let W=Tt("path",{class:"nf dash"},$),G=Tt("circle",{r:1.3,class:"dot m"},$),I=Tt("path",{class:"nf hi"},$),ne=Tt("path",{class:"nf lo"},$),S=Tt("path",{class:"nf lo"},$),O=Tt("path",{class:"sil"},$),be=Tt("path",{class:"nf lo"},$),X=Tt("path",{class:"nf lo"},$),ye=Ua(is,48),Le=Ua(is-Va,48),[Me,N]=_r(0,-yn/2,Ya,yn/2,yn/2,1),M=Wa(25),D=Ga(Nn[0]),A=Ga(Nn[1]),Q=Dr(16),T=Dr(0),z=-1,fe=!1,ge="",pe=Math.round((Nn[1]-po)/As),Te={on:t==="empty",t0:1/0,row:-1,done:!1};function Ze(Ce){Te.on=!1,Te.done=!0,Nr(T,-90,Ce,0),S.classList.remove("lo"),L.forEach(_e=>_e.end.classList.replace("off","m"))}function Be(Ce){let _e=D.x,Re=A.x,k=Rs+Pr(Q,Ce),K=Pr(T,Ce),Ee=[_e,Re,k,K].map(ie=>ie.toFixed(2)).join();if(L.forEach((ie,Ve)=>{let xe=Pr(ie.grow,Ce);if(Math.abs(xe-ie.last)<.001)return;ie.last=xe;let le=rs+Xm[Ve]*jr(xe*1.6,0,1),ke=Ir(rs,Ur[Ve],xe);ie.title.setAttribute("d",xe>0?os(f(rs,ie.y,Vt),f(le,ie.y,Vt)):""),ie.rule.setAttribute("d",ke>le+2?os(f(le+3,ie.y,Vt),f(ke,ie.y,Vt)):""),Fa(ie.end,f(Ur[Ve]+6,ie.y,Vt)),ie.end.setAttribute("visibility",xe>.98?"visible":"hidden")}),Ee===ge)return;ge=Ee;let je=Xa(ye,_e,Re),ze=Xa(Le,_e,Re),se=qr(f,b,je,ze,k,k+2);I.setAttribute("d",se.sil),ne.setAttribute("d",Ba(za(f,ze,k+2)));let Ge=Wa(K),Ye=is-Va-1;S.setAttribute("d",os(f(_e-Ye*Math.cos(Ge),Re-Ye*Math.sin(Ge),k+2),f(_e+Ye*Math.cos(Ge),Re+Ye*Math.sin(Ge),k+2)));let[tt,We]=Bm(f,je);W.setAttribute("d",os(f(tt.u,tt.v,k),f(tt.u,tt.v,Vt))+os(f(We.u,We.v,k),f(We.u,We.v,Vt))),Fa(G,f(_e,Re,Vt));let vt=_e+(is+.5)*Math.cos(M),F=Re+(is+.5)*Math.sin(M),te=qr(f,b,Ja(Me,vt,F,M),Ja(N,vt,F,M),k,k+yn*.6);O.setAttribute("d",te.sil),be.setAttribute("d",te.crease);let we=vt+6*Math.cos(M),oe=F+6*Math.sin(M),Oe=-Math.sin(M)*(yn/2-.6),He=Math.cos(M)*(yn/2-.6);X.setAttribute("d",os(f(we-Oe,oe-He,k+yn*.6),f(we+Oe,oe+He,k+yn*.6)))}function qe(Ce,_e){Ce===z&&!_e||(z=Ce,L.forEach((Re,k)=>Re.title.classList.toggle("hi",k===Ce)),I.classList.toggle("hi",Ce<0),s.textContent=_e??(Ce<0?"rest":`row ${Ce+1}`))}let at=Vm(n,(Ce,_e)=>{if(Te.on&&_e>=Te.t0){let k=(_e-Te.t0)/Jm,K=Math.floor(k);if(K>=go)Ze(_e),D.t=Nn[0],A.t=Nn[1],qe(-1,"0 found");else{let Ee=k-K,je=rs+6,ze=Ur[K]-8;D.t=K%2?Ir(ze,je,Ee):Ir(je,ze,Ee),A.t=Fr(K),K!==Te.row&&(Te.row>=0&&L[Te.row].end.classList.replace("off","m"),Te.row=K,qe(K,`row ${K+1}\\xB70`))}}let Re=Te.on;return Ka(D,Ce)&&(Re=!0),Ka(A,Ce)&&(Re=!0),Be(_e),(!Or(Q,_e)||!Or(T,_e))&&(Re=!0),L.forEach(k=>{Or(k.grow,_e)||(Re=!0)}),Re});a.add(at.unregister);{let Ce=performance.now();L.forEach((_e,Re)=>Nr(_e.grow,1,Ce,80+Math.abs(Re-pe)*l)),Nr(Q,0,Ce,120),Te.t0=Ce+80+go*l+420,at.wake()}a.add(Gm(n,{move:([Ce,_e])=>{let[Re,k]=Ym(d,Ce,_e,Vt);if(Re<-10||Re>bn+10||k<-10||k>On+10)return _t();fe=!0,Te.on&&Ze(performance.now()),D.t=jr(Re,18,bn-18),A.t=jr(k,12,On-12);let K=Math.round((A.t-po)/As);qe(K>=0&&K<go&&Math.abs(A.t-Fr(K))<As/2?K:-1),at.wake()},leave:_t}));function _t(){fe&&(fe=!1,D.t=Nn[0],A.t=Nn[1],Te.done?qe(-1,"0 found"):Te.on||qe(-1),at.wake())}return s.textContent=t==="empty"?"reading":"rest",a.add(()=>e.replaceChildren()),{set:Ce=>{l=Ce},destroy:a.dispose}}var{Cam:Zm,circ:Qm,disposer:eu,extremes:tu,fit:nu,mk:Qt,poly:Qa,pointer:su,prism:ec,proj:ou,facing:ru,register:iu,ringAt:tc,rings:Br,seg:fo,tdone:nc,tset:ho,tval:sc,tween:oc,unproj:au}=cn,Dn=140,Un=104,Pn=4,cu=6,lu=16,du=14,bo=14,mu=[34,22,30,18,27,24],uu=[118,96,124,104,86,112],wo=40,yo=7,vo=3,Wr=Dn/2,zr=(wo+Un-4)/2,Gr=4.2,gu=n=>lu+n*du,pu=(n,e,s)=>n.map(r=>({u:r.u+e,v:r.v+s,nu:r.nu,nv:r.nv}));function rc({stage:n,svg:e,read:s}){let r=eu(),t=Zm(45,.5,1.87);nu(t,[[0,0,0],[Dn,0,0],[0,Un,0],[Dn,Un,0],[0,wo,yo+20],[Dn,Un,yo+20]],200,160);let a=ou(t),l=ru(t),d=Qt("g",{},e),[f,b]=Br(0,0,Dn,Un,6,1.4),$=ec(a,l,f,b,0,Pn);Qt("path",{d:$.sil,class:"sil"},d),Qt("path",{d:$.crease,class:"nf lo"},d);let w=[];for(let M=0;M<cu;M++){let D=Qt("path",{class:M<2?"nf":"nf lo"},d),A=Qt("path",{class:"nf lo"},d);w.push({y:gu(M),title:D,rule:A,grow:oc(0),last:-1})}let x=Qt("path",{class:"nf dash"},d),C=Qt("path",{class:"sil"},d),L=Qt("path",{class:"nf lo"},d),W=Qt("path",{class:"nf lo"},d),G=Qt("path",{class:"nf lo"},d),[I,ne]=Br(4,wo,Dn-4,Un-4,5,1.2),S=pu(Qm(Gr,32),Wr,zr),[O]=Br(Wr-1.6,zr+Gr-.6,Wr+1.6,zr+Gr+7,1.4,.5),be=oc(16),X="";function ye(M){w.forEach((fe,ge)=>{let pe=sc(fe.grow,M);if(Math.abs(pe-fe.last)<.001)return;fe.last=pe;let Te=bo+mu[ge]*Math.min(1,pe*1.6),Ze=bo+(uu[ge]-bo)*pe;fe.title.setAttribute("d",pe>0?fo(a(bo,fe.y,Pn),a(Te,fe.y,Pn)):""),fe.rule.setAttribute("d",Ze>Te+2?fo(a(Te+3,fe.y,Pn),a(Ze,fe.y,Pn)):"")});let D=yo+sc(be,M),A=D.toFixed(2);if(A===X)return;X=A;let Q=ec(a,l,I,ne,D,D+vo);C.setAttribute("d",Q.sil),L.setAttribute("d",Q.crease),W.setAttribute("d",Qa(tc(a,S,D+vo))),G.setAttribute("d",Qa(tc(a,O,D+vo)));let[T,z]=tu(a,I);x.setAttribute("d",fo(a(T.u,T.v,D),a(T.u,T.v,Pn))+fo(a(z.u,z.v,D),a(z.u,z.v,Pn)))}let Le=iu(n,(M,D)=>(ye(D),!nc(be,D)||w.some(A=>!nc(A.grow,D))));r.add(Le.unregister);{let M=performance.now();w.forEach((D,A)=>ho(D.grow,1,M,80+A*60)),ho(be,0,M,260),Le.wake()}let Me=0;r.add(su(n,{move:([M,D])=>{let[A,Q]=au(t,M,D,yo+vo);if(!(A>0&&A<Dn&&Q>wo-6&&Q<Un))return N();if(W.classList.contains("hi"))return;W.classList.replace("lo","hi"),G.classList.replace("lo","hi"),s.textContent="latched";let z=performance.now(),fe=++Me;ho(be,3,z,0),setTimeout(()=>{fe===Me&&(ho(be,0,performance.now(),0),Le.wake())},180),Le.wake()},leave:N}));function N(){W.classList.contains("hi")&&(W.classList.replace("hi","lo"),G.classList.replace("hi","lo"),s.textContent="sealed")}return s.textContent="sealed",r.add(()=>e.replaceChildren()),{destroy:r.dispose}}var fu="A ruled index sheet under a reading glass: the glass reads the rows for the query.";function ic(n,e,s){cn.inject(document),n.setAttribute("data-hairline","loupe"),n.setAttribute("role","img"),n.setAttribute("aria-label",fu);let r=cn.mk("svg",{viewBox:"0 0 400 320","aria-hidden":"true"},n),t="",l=Za({stage:n,svg:r,read:{get textContent(){return t},set textContent(d){t=d==null?"":String(d),e(t)}}},45,s);return()=>{l.destroy(),r.remove()}}var hu="A ruled sheet in a tray, its title showing; a latched lid with a keyhole covers the rest.";function ac(n,e){cn.inject(document),n.setAttribute("data-hairline","latch"),n.setAttribute("role","img"),n.setAttribute("aria-label",hu);let s=cn.mk("svg",{viewBox:"0 0 400 320","aria-hidden":"true"},n),r="",a=rc({stage:n,svg:s,read:{get textContent(){return r},set textContent(l){r=l==null?"":String(l),e(r)}}});return()=>{a.destroy(),s.remove()}}var bu=\'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>\',yu=45,Wt=(n,e,s="")=>{let r=document.createElement(n);return r.className=e,s&&(r.innerHTML=s),r},$o=null;function vu(n){$o??($o=document.createElement("canvas").getContext("2d"));let e=getComputedStyle(n),s=parseFloat(e.paddingLeft);if(!$o)return s;$o.font=`${e.fontWeight} ${e.fontSize} ${e.fontFamily}`;let r=n.clientWidth-parseFloat(e.paddingRight);return Math.min(s+$o.measureText(n.value).width+4,r)}function wu(n){let e=n.querySelector(".search-container"),s=n.querySelector(".search-space"),r=n.querySelector(".search-bar"),t=n.querySelector(".search-layout");if(!e||!s||!r||!t)return;let a=Wt("span","gsn-search-icon",bu),l=Wt("span","gsn-search-count"),d=Wt("span","gsn-search-thread");d.innerHTML=\'<svg aria-hidden="true"><path pathLength="1"/></svg>\';let f=Wt("div","gsn-search-state"),b=Wt("div","gsn-search-figure"),$=Wt("p","gsn-search-title"),w=Wt("p","gsn-search-hint"),x=Wt("button","gsn-search-clear");x.type="button",x.textContent="Clear search",f.append(b,$,w,x);let C=Wt("div","gsn-search-foot"),L=Wt("span","gsn-search-read");C.append(L,Wt("span","gsn-search-keys","<kbd>\\u2191\\u2193</kbd> move <kbd>\\u21B5</kbd> open <kbd>esc</kbd> close")),s.prepend(a),s.append(l,d,f,C),s.classList.add("gsn-search-dressed");let W="closed",G=null,I=new Set,ne=Me=>{G?.();let N=Wt("div","gsn-search-figure");b.replaceWith(N),b=N,G=ic(b,M=>L.textContent=`loupe \\xB7 ${M}`,Me)},S=()=>{let Me=s.getBoundingClientRect(),N=r.getBoundingClientRect(),M=b.getBoundingClientRect(),D=N.left-Me.left+vu(r),A=N.bottom-Me.top-14,Q=M.left-Me.left+M.width*.56,T=M.top-Me.top+M.height*.34;d.querySelector("path").setAttribute("d",`M${D} ${A}L${Q} ${T}`),d.classList.remove("run"),d.offsetWidth,d.classList.add("run")},O=()=>Array.from(t.querySelectorAll(".result-card:not(.no-match)")),be=()=>{let Me=new Set,N=0;for(let M of O()){let D=M.id||M.getAttribute("href")||"";Me.add(D),!(I.has(D)||M.classList.contains("gsn-enter"))&&(M.style.setProperty("--gsn-delay",`${N++*yu}ms`),M.classList.add("gsn-enter"))}I=Me},X=()=>{let Me=r.value.trim(),N=e.classList.contains("active"),M=!!t.querySelector(".result-card.no-match"),D=O().length,A=N?Me?M?"empty":D?"results":W==="closed"?"idle":W:"idle":"closed";if(A==="results"?be():I=new Set,l.textContent=A==="results"?`${String(D).padStart(2,"0")} found`:A==="empty"?"0 found":"",A==="empty"&&($.textContent=`No results for \\u201C${Me}\\u201D`,w.textContent="Try fewer words, or filter by #tag."),A===W)return;let Q=W;W=A,s.dataset.gsnMode=A,A==="idle"?($.textContent="Search the notes",w.textContent="Titles, text and #tags. Move over the sheet to read it.",ne("idle")):A==="empty"?(ne("empty"),Q!=="closed"&&requestAnimationFrame(S)):(G?.(),G=null,L.textContent=A==="results"?"":L.textContent)},ye=()=>{r.value="",r.dispatchEvent(new Event("input",{bubbles:!0})),r.focus()};x.addEventListener("click",ye),r.addEventListener("input",X);let Le=new MutationObserver(X);return Le.observe(e,{attributes:!0,attributeFilter:["class"]}),Le.observe(t,{childList:!0,subtree:!0}),X(),()=>{Le.disconnect(),r.removeEventListener("input",X),x.removeEventListener("click",ye),G?.();for(let Me of[a,l,d,f,C])Me.remove();s.classList.remove("gsn-search-dressed"),delete s.dataset.gsnMode}}function cc(n){let e=Array.from(n.querySelectorAll(".search")).filter(s=>!s.querySelector(".gsn-search-dressed")).map(wu);return()=>e.forEach(s=>s?.())}var Fn=n=>1-Math.pow(1-n,3),$u=n=>1+2.2*Math.pow(n-1,3)+1.2*Math.pow(n-1,2),vn=(n,e,s)=>Math.max(e,Math.min(s,n)),Yt=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,Bn=n=>n.replace(/[&<>"\']/g,e=>`&#${e.charCodeAt(0)};`);function Eu(n,e){let s=[],r=new Map,t=(T,z,fe,ge,pe="",Te=[])=>r.has(T)?r.get(T):(r.set(T,s.length),s.push({id:T,title:z,kind:fe,page:ge,desc:pe,tags:Te,x:0,y:0,vx:0,vy:0,fixed:!1,r:3,deg:0,outs:0,ins:0,comp:0,btw:0,hop:0,born:0}),s.length-1),a=T=>T.startsWith("tags/")?"tag":T.endsWith("/index")?"folder":"note";for(let T of Object.values(n)){let z=(T.content??"").replace(/\\s+/g," ").trim();t(T.slug,T.title||T.slug,a(T.slug),!0,z,T.tags??[])}let l=new Map,d=(T,z,fe)=>{if(T===z)return;let ge=T<z?`${T}|${z}`:`${z}|${T}`;l.has(ge)||l.set(ge,{a:T,b:z,rel:fe})},f=T=>{let z=T.replace(/^\\.?\\/+|\\/+$/g,"").split("#")[0];return z===""&&(z="index"),r.has(z)?r.get(z):r.has(`${z}/index`)?r.get(`${z}/index`):-1},b=T=>{let z=`${T}/index`,fe=T.split("/").pop().replace(/-/g," "),ge=t(z,fe[0].toUpperCase()+fe.slice(1),"folder",!1),pe=T.split("/").slice(0,-1).join("/");return pe&&d(b(pe),ge,"contains"),ge};for(let T of Object.values(n)){let z=r.get(T.slug);for(let ge of T.links??[]){let pe=f(ge);pe<0||pe===z||(s[z].outs++,s[pe].ins++,d(z,pe,"link"))}let fe=T.slug.split("/");if(fe.length>1){let ge=fe.slice(0,T.slug.endsWith("/index")?-2:-1).join("/");ge&&d(b(ge),z,"contains")}for(let ge of T.tags??[]){let pe=t(`tags/${ge}`,`#${ge}`,"tag",!1);d(pe,z,"tag")}}let $=[...l.values()],w=s.map(()=>[]);for(let T of $)w[T.a].push(T.b),w[T.b].push(T.a);s.forEach((T,z)=>{T.deg=w[z].length,T.r=T.kind==="folder"?5+Math.sqrt(T.deg)*.9:2.2+Math.sqrt(T.deg)*1.25});let x=0,C=[];for(let T=0;T<s.length;T++){if(s[T].comp)continue;x++;let z=0,fe=[T];for(s[T].comp=x;fe.length;){let ge=fe.pop();z++;for(let pe of w[ge])s[pe].comp||(s[pe].comp=x,fe.push(pe))}C.push(z)}let L=C.indexOf(Math.max(...C))+1,W=w.map(T=>new Set(T)),G=0,I=0;w.forEach((T,z)=>{if(T.length<2)return;let fe=0;for(let ge=0;ge<T.length;ge++)for(let pe=ge+1;pe<T.length;pe++)W[T[ge]].has(T[pe])&&fe++;G+=fe/(T.length*(T.length-1)/2),I++});let ne=s.length,S=new Float64Array(ne),O=0,be=0,X=0;for(let T=0;T<ne;T++){let z=[],fe=Array.from({length:ne},()=>[]),ge=new Float64Array(ne),pe=new Int32Array(ne).fill(-1);ge[T]=1,pe[T]=0;let Te=[T];for(let Be=0;Be<Te.length;Be++){let qe=Te[Be];z.push(qe);for(let at of w[qe])pe[at]<0&&(pe[at]=pe[qe]+1,Te.push(at)),pe[at]===pe[qe]+1&&(ge[at]+=ge[qe],fe[at].push(qe))}if(s[T].comp===L)for(let Be of Te)Be!==T&&(O=Math.max(O,pe[Be]),be+=pe[Be],X++);let Ze=new Float64Array(ne);for(;z.length;){let Be=z.pop();for(let qe of fe[Be])Ze[qe]+=ge[qe]/ge[Be]*(1+Ze[Be]);Be!==T&&(S[Be]+=Ze[Be])}}let ye=ne>2?1/((ne-1)*(ne-2)):1;s.forEach((T,z)=>T.btw=S[z]*ye);let Le=new Map;s.map((T,z)=>z).sort((T,z)=>S[z]-S[T]).forEach((T,z)=>Le.set(T,z+1));let Me=r.get(e)??r.get("index")??0,N=new Int32Array(ne).fill(-1);N[Me]=0;let M=[Me];for(let T=0;T<M.length;T++)for(let z of w[M[T]])N[z]<0&&(N[z]=N[M[T]]+1,M.push(z));let D=Math.max(...N)+1;s.forEach((T,z)=>T.hop=N[z]<0?D:N[z]);let Q=[[0,0],[1,1],[2,2],[3,3],[4,7],[8,15],[16,31],[32,1/0]].map(([T,z])=>({label:T===z?String(T):z===1/0?`${T}+`:`${T}\\u2013${z}`,lo:T,hi:z,n:s.filter(fe=>fe.deg>=T&&fe.deg<=z).length}));return{nodes:s,edges:$,adj:w,btwRank:Le,stats:{folders:s.filter(T=>T.kind==="folder").length,tags:s.filter(T=>T.kind==="tag").length,density:ne>1?2*$.length/(ne*(ne-1)):0,avgDeg:ne?2*$.length/ne:0,comps:x,largest:Math.max(...C),isolates:s.filter(T=>T.deg===0).length,clustering:I?G/I:0,diameter:O,avgPath:X?be/X:0,hist:Q}}}function xu(n){let e=Math.PI*(3-Math.sqrt(5));n.nodes.forEach((s,r)=>{let t=9*Math.sqrt(.5+r);s.x=t*Math.cos(r*e),s.y=t*Math.sin(r*e)})}function lc(n,e){let s=n.nodes,r=s.length;for(let t=0;t<r;t++){let a=s[t];for(let l=t+1;l<r;l++){let d=s[l],f=d.x-a.x,b=d.y-a.y,$=f*f+b*b;if($>16e4)continue;$<1&&(f=Math.random()-.5,b=Math.random()-.5,$=1);let w=-38*e/$;a.vx+=f*w,a.vy+=b*w,d.vx-=f*w,d.vy-=b*w}}for(let t of n.edges){let a=s[t.a],l=s[t.b],d=l.x+l.vx-a.x-a.vx,f=l.y+l.vy-a.y-a.vy,b=Math.sqrt(d*d+f*f)||1,$=Math.max(a.deg,l.deg),w=t.rel==="link"?54:t.rel==="tag"?40:22+Math.sqrt($)*2.6,x=(b-w)/b*e*(1/Math.max(1,Math.min(a.deg,l.deg))),C=a.deg/(a.deg+l.deg||1);l.vx-=d*x*C,l.vy-=f*x*C,a.vx+=d*x*(1-C),a.vy+=f*x*(1-C)}for(let t of s){let a=t.deg===0?.06:.025;t.vx-=t.x*a*e,t.vy-=t.y*a*e,t.fixed&&(t.vx=0,t.vy=0),t.vx*=.6,t.vy*=.6,t.x+=t.vx,t.y+=t.vy}}function Hs(n){n=n.trim();let e=n.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(e){let r=e[1];return r.length===3&&(r=[...r].map(t=>t+t).join("")),[0,2,4].map(t=>parseInt(r.slice(t,t+2),16))}let s=n.match(/[\\d.]+/g);return s?[+s[0],+s[1],+s[2]]:[128,128,128]}var wn=(n,e,s)=>[n[0]+(e[0]-n[0])*s,n[1]+(e[1]-n[1])*s,n[2]+(e[2]-n[2])*s],It=(n,e=1)=>`rgb(${n[0]|0} ${n[1]|0} ${n[2]|0}${e<1?` / ${e.toFixed(3)}`:""})`,Mu={note:\'<path d="M8 6h16l8 8v22H8z"/><path d="M24 6v8h8" class="lo"/><path d="M13 20h14M13 25h14M13 30h9" class="lo"/>\',folder:\'<path d="M6 12h18l4 4h8v20H6z"/><path d="M10 8h14l4 4" class="lo"/><path d="M11 22h20M11 27h20M11 32h12" class="lo"/>\',tag:\'<path d="M6 8h15l14 14-13 13L8 21z"/><circle cx="13" cy="14" r="2.4" class="lo"/>\'},dc=(n,e=40)=>`<svg class="gsn-gp-glyph" viewBox="0 0 40 40" width="${e}" height="${e}" aria-hidden="true">${Mu[n]}</svg>`,ku={note:"Note",folder:"Folder",tag:"Tag"};function Kr(n,e=0){return n.toLocaleString("en-US",{minimumFractionDigits:e,maximumFractionDigits:e})}function mc(n){let{stage:e,aside:s,focus:r}=n,t=document.createElement("div");t.className="gsn-graph-view",t.innerHTML=\'<canvas aria-label="Global graph of every note" role="img"></canvas><div class="gsn-graph-hud"><span class="gsn-graph-hud-l">Global graph</span><span class="gsn-graph-hud-r"></span></div><p class="gsn-graph-hint">Drag to pan \\xB7 scroll to zoom \\xB7 click a node to select \\xB7 double-click to open</p>\',e.prepend(t);let a=t.querySelector("canvas"),l=t.querySelector(".gsn-graph-hud-r"),d=a.getContext("2d"),f=document.createElement("section");f.className="gsn-gp",f.setAttribute("aria-label","Graph details"),s.prepend(f);let b=null,$=!0,w=0,x=0,C=performance.now(),L=0,W=0,G=1,I={x:0,y:0,k:1},ne=null,S=!1,O=-1,be=0,X=-1,ye=0,Le=0,Me=new Set,N="network",M=D();function D(){let F=getComputedStyle(e),te=(Oe,He)=>F.getPropertyValue(Oe).trim()||He,we=Hs(te("--gsn-bg","#dedbd4")),oe=Hs(te("--gsn-fg","#161616"));return{bg:we,fg:oe,muted:Hs(te("--gsn-muted","#5a5853")),line:Hs(te("--gsn-rule","#c3bfb6")),accent:Hs(te("--gsn-accent-ink","#ff973f")),sans:te("--gsn-sans","sans-serif"),serif:te("--gsn-serif","serif"),mono:te("--codeFont","monospace")}}let A=(F,te)=>[F*I.k+I.x,te*I.k+I.y],Q=(F,te)=>[(F-I.x)/I.k,(te-I.y)/I.k];function T(){let F=t.getBoundingClientRect();G=Math.min(2,window.devicePixelRatio||1),L=Math.max(1,F.width),W=Math.max(1,F.height),a.width=Math.round(L*G),a.height=Math.round(W*G),a.style.width=`${L}px`,a.style.height=`${W}px`,b&&!S&&(ne=null,Object.assign(I,z())),pe()}function z(){if(!b)return{...I};let F=1/0,te=-1/0,we=1/0,oe=-1/0;for(let He of b.nodes)F=Math.min(F,He.x),te=Math.max(te,He.x),we=Math.min(we,He.y),oe=Math.max(oe,He.y);let Oe=vn(Math.min((L-80)/(te-F||1),(W-120)/(oe-we||1)),.2,2.4);return{k:Oe,x:L/2-(F+te)/2*Oe,y:W/2-(we+oe)/2*Oe+10}}function fe(F,te=700){if(Yt())return Object.assign(I,F),pe();ne={from:{...I},to:F,t:performance.now(),dur:te},pe()}function ge(F,te){if(!b)return-1;let[we,oe]=Q(F,te),Oe=-1,He=1/0;return b.nodes.forEach((ie,Ve)=>{if(performance.now()<C+ie.born)return;let xe=Math.hypot(ie.x-we,ie.y-oe),le=ie.r+6/I.k;xe<le&&xe<He&&(He=xe,Oe=Ve)}),Oe}function pe(){!w&&$&&(w=requestAnimationFrame(Te))}function Te(F){if(w=0,!b)return;if(x>.004&&(lc(b,x),x*=.985),ne){let Oe=vn((F-ne.t)/ne.dur,0,1),He=Fn(Oe);I.x=ne.from.x+(ne.to.x-ne.from.x)*He,I.y=ne.from.y+(ne.to.y-ne.from.y)*He,I.k=ne.from.k+(ne.to.k-ne.from.k)*He,Oe>=1&&(ne=null)}let te=X>=0?1:0;Le+=(te-Le)*.12,Math.abs(te-Le)<.002&&(Le=te),Be(F);let we=F<C+Ze+900,oe=x>.004||ne||Le!==te||we||O>=0||X>=0;(oe&&!Yt()||oe&&(x>.004||ne||we))&&pe()}let Ze=0;function Be(F){if(!b)return;let{nodes:te,edges:we}=b,oe=F-C;d.setTransform(G,0,0,G,0,0),d.clearRect(0,0,L,W);let Oe=le=>Yt()?1:vn((oe-le.born)/520,0,1),He=.5-.5*Math.cos((F-be)/1600*Math.PI*2),ie=le=>le.deg===0?wn(M.fg,M.bg,.62):le.kind==="tag"?wn(M.fg,M.bg,.4):wn(M.fg,M.bg,.18),Ve=le=>X>=0&&le!==X&&!Me.has(le);d.lineWidth=1;for(let le of we){let ke=te[le.a],Ne=te[le.b],[De,Ue]=ke.born<=Ne.born?[ke,Ne]:[Ne,ke],rt=Yt()?1:vn((oe-De.born-140)/620,0,1);if(rt<=0)continue;let[Se,Ke]=A(De.x,De.y),[y,R]=A(Ue.x,Ue.y),P=Se+(y-Se)*Fn(rt),B=Ke+(R-Ke)*Fn(rt),V=X>=0&&(le.a===X||le.b===X),J=O>=0&&(le.a===O||le.b===O),ve=le.rel==="link"?wn(M.line,M.fg,.35):M.line,ae=1;V?ve=wn(M.accent,M.bg,.15):J?ve=wn(M.line,M.fg,.7):X>=0&&(ae=1-.75*Le),d.strokeStyle=It(ve,ae),d.setLineDash(le.rel==="contains"&&!V?[2,3]:[]),d.beginPath(),d.moveTo(Se,Ke),d.lineTo(P,B),d.stroke()}if(d.setLineDash([]),X>=0&&!Yt()){let le=te[X],[ke,Ne]=A(le.x,le.y);b.adj[X].forEach((De,Ue)=>{let rt=((F-ye)/2200+Ue*.13)%1,Se=Fn(rt),[Ke,y]=A(te[De].x,te[De].y);d.fillStyle=It(M.accent,Math.sin(rt*Math.PI)*.9),d.beginPath(),d.arc(ke+(Ke-ke)*Se,Ne+(y-Ne)*Se,1.8,0,Math.PI*2),d.fill()})}let xe=[];te.forEach((le,ke)=>{let Ne=Oe(le);if(Ne<=0)return;let[De,Ue]=A(le.x,le.y);if(De<-40||Ue<-40||De>L+40||Ue>W+40)return;let rt=Yt()?1:$u(Ne),Se=Math.max(1.4,le.r*Math.sqrt(I.k))*rt,Ke=ie(le),y=1;if(Ve(ke)&&(y=1-.7*Le),ke===O&&ke!==X&&(Ke=wn(Ke,M.accent,.28+.32*He)),ke===X&&(Ke=M.accent),Ne<1&&!Yt()&&(d.strokeStyle=It(M.fg,(1-Ne)*.25),d.beginPath(),d.arc(De,Ue,Se+10*Ne,0,Math.PI*2),d.stroke()),ke===O&&!Yt()){let B=(F-be)/1600%1;d.strokeStyle=It(M.accent,(1-B)*.35),d.beginPath(),d.arc(De,Ue,Se+3+14*Fn(B),0,Math.PI*2),d.stroke()}if(ke===X&&!Yt())for(let B of[0,380]){let V=(F-ye-B)/2400%1;F-ye-B<0||(d.strokeStyle=It(M.accent,(1-V)*.45),d.beginPath(),d.arc(De,Ue,Se+4+26*Fn(V),0,Math.PI*2),d.stroke())}le.kind==="folder"?(d.fillStyle=It(M.bg,y),d.strokeStyle=It(Ke,y),d.lineWidth=ke===X?1.6:1.2,d.beginPath(),d.arc(De,Ue,Se,0,Math.PI*2),d.fill(),d.stroke(),d.fillStyle=It(Ke,y),d.beginPath(),d.arc(De,Ue,Math.max(1.2,Se*.32),0,Math.PI*2),d.fill()):le.kind==="tag"?(d.fillStyle=It(M.bg,y),d.strokeStyle=It(Ke,y),d.lineWidth=1.2,d.beginPath(),d.arc(De,Ue,Se,0,Math.PI*2),d.fill(),d.stroke()):(d.fillStyle=It(Ke,y),d.beginPath(),d.arc(De,Ue,Se,0,Math.PI*2),d.fill()),Me.has(ke)&&Le>0&&(d.strokeStyle=It(wn(M.accent,M.fg,.5),Le*.7),d.lineWidth=1,d.beginPath(),d.arc(De,Ue,Se+3,0,Math.PI*2),d.stroke()),d.lineWidth=1;let R=le.kind==="folder"||le.deg>=6;if(ke===O||ke===X||Me.has(ke)||R&&I.k>.45||I.k>1.7){let B=ke===O||ke===X,V=B?1:Me.has(ke)?.95:vn((I.k-(R?.45:1.7))*2.5,0,.85)*(Ve(ke)?1-.8*Le:1);xe.push([De,Ue+Se+12,V*Ne,le.title,B&&ke===X?M.accent:B?M.fg:M.muted,le.kind==="folder"?1:0,B])}}),d.textAlign="center",d.lineJoin="round";for(let[le,ke,Ne,De,Ue,rt,Se]of xe){if(Ne<=.02)continue;d.font=rt?`italic 400 ${Se?16:14}px ${M.serif}`:`${Se?500:400} ${Se?12:11}px ${M.sans}`;let Ke=De.length>34?De.slice(0,33)+"\\u2026":De;d.strokeStyle=It(M.bg,Ne*.9),d.lineWidth=3,d.strokeText(Ke,le,ke),d.fillStyle=It(Ue,Ne),d.fillText(Ke,le,ke)}d.lineWidth=1}function qe(F){N=F,at()}function at(){if(!b){f.innerHTML=\'<p class="gsn-gp-loading">Reading the network\\u2026</p>\';return}let F=X>=0?b.nodes[X]:null;!F&&N!=="network"&&(N="network");let te=(ie,Ve,xe=!1)=>`<button type="button" role="tab" data-gp-tab="${ie}" aria-selected="${N===ie}"${xe?" disabled":""}>${Ve}</button>`,we=`<div class="gsn-gp-tabs" role="tablist">${te("node","Node",!F)}${te("links","Links",!F)}${te("network","Network")}<span class="gsn-gp-ink" aria-hidden="true"></span></div>`,oe="",Oe=0,He=ie=>`<div class="gsn-gp-in" style="--i:${Oe++}">${ie}</div>`;if(N==="network"){let ie=b.stats,Ve=b.nodes.filter(Se=>Se.page).length,xe=(Se,Ke,y=0,R="")=>`<div class="gsn-gp-tile"><span class="gsn-gp-k">${Se}</span><span class="gsn-gp-v" data-count="${Ke}" data-digits="${y}">${Kr(0,y)}</span>${R?`<span class="gsn-gp-u">${R}</span>`:""}</div>`;oe+=He(`<h3 class="gsn-gp-title">Network</h3><p class="gsn-gp-sub">${Kr(Ve)} notes \\xB7 ${ie.folders} folders \\xB7 ${ie.tags} tags</p>`),oe+=He(`<div class="gsn-gp-tiles">${xe("Nodes",b.nodes.length)}${xe("Edges",b.edges.length)}${xe("Avg degree",ie.avgDeg,2)}${xe("Density",ie.density*100,2,"%")}${xe("Clustering",ie.clustering,3)}${xe("Components",ie.comps)}${xe("Diameter",ie.diameter)}${xe("Avg path",ie.avgPath,2)}</div>`);let le=Math.max(...ie.hist.map(Se=>Se.n),1),ke=F?ie.hist.findIndex(Se=>F.deg>=Se.lo&&F.deg<=Se.hi):-1,Ne=100/ie.hist.length,De=ie.hist.map((Se,Ke)=>{let y=Se.n/le*56,R=60-y;return`<g class="gsn-gp-bar${Ke===ke?" on":""}" data-tip="degree ${Se.label} \\xB7 ${Se.n} node${Se.n===1?"":"s"}" style="--i:${Ke}"><rect class="hit" x="${Ke*Ne}" y="0" width="${Ne}" height="60"/><path d="M${Ke*Ne+1} 60V${R+Math.min(2,y)}q0 -2 2 -2h${Ne-6}q2 0 2 2V60z"/></g>`}).join("");oe+=He(`<div class="gsn-gp-sect"><span class="gsn-gp-k">Degree</span><span class="gsn-gp-tip" aria-live="polite">nodes per bin</span></div><svg class="gsn-gp-hist" viewBox="0 0 100 60" preserveAspectRatio="none" role="img" aria-label="Degree distribution">${De}</svg><div class="gsn-gp-axis">${ie.hist.map(Se=>`<span>${Se.label}</span>`).join("")}</div>`);let Ue=b.nodes.map((Se,Ke)=>[Se,Ke]).sort((Se,Ke)=>Ke[0].deg-Se[0].deg).slice(0,6),rt=Ue[0]?.[0].deg||1;oe+=He(`<div class="gsn-gp-sect"><span class="gsn-gp-k">Hubs</span><span class="gsn-gp-tip">by degree</span></div><ol class="gsn-gp-hubs">${Ue.map(([Se,Ke],y)=>`<li style="--i:${y}"><button type="button" data-gp-select="${Ke}"><span class="t">${Bn(Se.title)}</span><span class="m" style="--w:${(Se.deg/rt).toFixed(3)}"></span><span class="d">${Se.deg}</span></button></li>`).join("")}</ol>`),oe+=He(`<p class="gsn-gp-note">${ie.isolates} isolated \\xB7 largest component ${ie.largest} of ${b.nodes.length}</p>`)}else if(F){let ie=X;if(N==="node"){let Ve=F.page?`/${F.id.replace(/\\/index$/,"/")}`:"no page",xe=F.desc?Bn(F.desc.length>260?F.desc.slice(0,259).trimEnd()+"\\u2026":F.desc):\'<span class="gsn-gp-dim">No text yet.</span>\';oe+=He(`<div class="gsn-gp-id">${dc(F.kind)}<div><h3 class="gsn-gp-title">${Bn(F.title)}</h3><p class="gsn-gp-sub">${ku[F.kind]} \\xB7 ${Bn(Ve)}</p></div></div>`),oe+=He(`<p class="gsn-gp-desc">${xe}</p>`),F.tags.length&&(oe+=He(`<div class="gsn-gp-tags">${F.tags.map(Ne=>`<span>#${Bn(Ne)}</span>`).join("")}</div>`));let le=b.btwRank.get(ie)??0,ke=b.nodes.filter(Ne=>Ne.comp===F.comp).length;oe+=He(`<div class="gsn-gp-tiles"><div class="gsn-gp-tile"><span class="gsn-gp-k">Degree</span><span class="gsn-gp-v" data-count="${F.deg}" data-digits="0">0</span></div><div class="gsn-gp-tile"><span class="gsn-gp-k">Links out \\xB7 in</span><span class="gsn-gp-v">${F.outs} \\xB7 ${F.ins}</span></div><div class="gsn-gp-tile"><span class="gsn-gp-k">Betweenness</span><span class="gsn-gp-v" data-count="${F.btw*100}" data-digits="2">0</span><span class="gsn-gp-u">%</span></div><div class="gsn-gp-tile"><span class="gsn-gp-k">Rank</span><span class="gsn-gp-v">#${le}</span><span class="gsn-gp-u">of ${b.nodes.length}</span></div><div class="gsn-gp-tile wide"><span class="gsn-gp-k">Component</span><span class="gsn-gp-v" data-count="${ke}" data-digits="0">0</span><span class="gsn-gp-u">nodes reachable</span></div></div>`),oe+=He(`<div class="gsn-gp-actions">${F.page?`<button type="button" class="gsn-gp-open" data-gp-open="${Bn(F.id)}">Open note <span aria-hidden="true">\\u2192</span></button>`:""}<button type="button" class="gsn-gp-clear" data-gp-clear>Clear</button></div>`)}else{let Ve=le=>{let ke=b.edges.find(Ne=>Ne.a===ie&&Ne.b===le||Ne.b===ie&&Ne.a===le);return ke.rel==="contains"?ke.a===ie?"contains":"in folder":ke.rel==="tag"?ke.a===ie?"tags":"tagged":ke.a===ie?"links to":"linked from"},xe=[...b.adj[ie]].sort((le,ke)=>b.nodes[ke].deg-b.nodes[le].deg);oe+=He(`<div class="gsn-gp-sect"><span class="gsn-gp-k">Linked connections</span><span class="gsn-gp-tip">${xe.length}</span></div>`),oe+=He(xe.length?`<ul class="gsn-gp-links">${xe.map((le,ke)=>`<li style="--i:${Math.min(ke,14)}"><button type="button" data-gp-select="${le}">${dc(b.nodes[le].kind,18)}<span class="t">${Bn(b.nodes[le].title)}</span><span class="r">${Ve(le)}</span></button></li>`).join("")}</ul>`:\'<p class="gsn-gp-note">Nothing links here yet.</p>\')}}f.innerHTML=we+`<div class="gsn-gp-body" data-tab="${N}">${oe}</div>`,_t(),Ce()}function _t(){let F=f.querySelector(".gsn-gp-ink"),te=f.querySelector(\'[aria-selected="true"]\');!F||!te||(F.style.transform=`translateX(${te.offsetLeft}px)`,F.style.width=`${te.offsetWidth}px`)}function Ce(){let F=f.querySelectorAll("[data-count]"),te=performance.now(),we=Yt()?0:900,oe=Oe=>{let He=we?vn((Oe-te)/we,0,1):1;F.forEach((ie,Ve)=>{let xe=vn(He*1.25-Ve*.04,0,1);ie.textContent=Kr(+ie.dataset.count*Fn(xe),+(ie.dataset.digits??0))}),He<1&&$&&requestAnimationFrame(oe)};requestAnimationFrame(oe)}function _e(F,te){if(b){if(X=F,ye=performance.now(),Me=new Set(F>=0?b.adj[F]:[]),F>=0){if(N=N==="links"?"links":"node",te){S=!0;let we=b.nodes[F],oe=Math.max(I.k,1.1);fe({k:oe,x:L/2-we.x*oe,y:W/2-we.y*oe})}}else N="network";l.textContent=F>=0?`selected \\xB7 ${b.nodes[F].title}`:"",at(),pe()}}let Re=null,k=F=>{let te=a.getBoundingClientRect();return[F.clientX-te.left,F.clientY-te.top]},K=F=>{let[te,we]=k(F);if(Re){if(Math.hypot(te-Re.x,we-Re.y)>3&&(Re.moved=!0),!Re.moved)return;if(Re.i>=0&&b){let Oe=b.nodes[Re.i],[He,ie]=Q(te,we);Oe.x=He,Oe.y=ie,Oe.fixed=!0,x=Math.max(x,.25)}else S=!0,I.x=Re.cx+(te-Re.x),I.y=Re.cy+(we-Re.y),ne=null;pe();return}let oe=ge(te,we);oe!==O&&(O=oe,be=performance.now(),a.style.cursor=oe>=0?"pointer":"grab",l.textContent=oe>=0&&b?`${b.nodes[oe].title} \\xB7 degree ${b.nodes[oe].deg}`:X>=0&&b?`selected \\xB7 ${b.nodes[X].title}`:"",pe())},Ee=F=>{if(F.button!==0)return;let[te,we]=k(F);Re={i:ge(te,we),x:te,y:we,moved:!1,cx:I.x,cy:I.y},a.setPointerCapture(F.pointerId),a.style.cursor=(Re.i>=0,"grabbing")},je=F=>{if(!Re)return;let te=Re;Re=null,a.style.cursor=O>=0?"pointer":"grab",te.i>=0&&b&&(b.nodes[te.i].fixed=!1),!te.moved&&_e(te.i,!1)},ze=()=>{Re||(O=-1,l.textContent=X>=0&&b?`selected \\xB7 ${b.nodes[X].title}`:"",pe())},se=F=>{F.preventDefault(),S=!0;let[te,we]=k(F),oe=vn(I.k*Math.exp(-F.deltaY*(F.deltaMode?.05:.0015)),.15,6);I.x=te-(te-I.x)*oe/I.k,I.y=we-(we-I.y)*oe/I.k,I.k=oe,ne=null,pe()},Ge=F=>{let[te,we]=k(F),oe=ge(te,we);oe>=0&&b?.nodes[oe].page?n.open(b.nodes[oe].id):oe<0&&fe(z())},Ye=F=>{let te=F.target,we=te.closest("[data-gp-tab]");if(we&&!we.disabled)return qe(we.dataset.gpTab);let oe=te.closest("[data-gp-select]");if(oe)return _e(+oe.dataset.gpSelect,!0);let Oe=te.closest("[data-gp-open]");if(Oe)return n.open(Oe.dataset.gpOpen);if(te.closest("[data-gp-clear]"))return _e(-1,!1)},tt=F=>{let te=F.target.closest(".gsn-gp-bar"),we=f.querySelector(".gsn-gp-sect .gsn-gp-tip");we&&f.querySelector(".gsn-gp-hist")?.contains(F.target)&&(we.textContent=te?.dataset.tip??"nodes per bin");let oe=F.target.closest("[data-gp-select]"),Oe=oe?+oe.dataset.gpSelect:-1;Oe!==O&&(oe||O>=0)&&(O=Oe,be=performance.now(),pe())},We=()=>{requestAnimationFrame(()=>{M=D(),pe()})};a.addEventListener("pointermove",K),a.addEventListener("pointerdown",Ee),a.addEventListener("pointerup",je),a.addEventListener("pointerleave",ze),a.addEventListener("wheel",se,{passive:!1}),a.addEventListener("dblclick",Ge),f.addEventListener("click",Ye),f.addEventListener("pointerover",tt),document.addEventListener("themechange",We);let vt=new ResizeObserver(T);return vt.observe(t),T(),at(),fetchData.then(F=>{if(!$)return;b=Eu(F,r),xu(b);for(let oe=0,Oe=1;oe<160;oe++,Oe*=.985)lc(b,Oe);x=.22;let te=()=>Math.random()*60;b.nodes.forEach(oe=>oe.born=oe.hop*170+te()),Ze=Math.max(...b.nodes.map(oe=>oe.born)),Object.assign(I,z());let we={...I};if(!Yt()){I.k=we.k*1.6;let oe=b.nodes.find(Oe=>Oe.hop===0);I.x=L/2-oe.x*I.k,I.y=W/2-oe.y*I.k,fe(we,1800)}C=performance.now(),at(),pe()}).catch(()=>{f.innerHTML=\'<p class="gsn-gp-loading">The network could not be read.</p>\'}),{escape(){return X<0?!1:(_e(-1,!1),!0)},destroy(){$=!1,cancelAnimationFrame(w),vt.disconnect(),document.removeEventListener("themechange",We),t.remove(),f.remove()}}}var Su="http://www.w3.org/2000/svg",uc="gsn-local-graph-hops",Lu=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,Eo=n=>{let e=n.replace(/\\/index$/,"");return e==="index"?"":e},Tu=n=>{let e=n.replace(/[^\\p{L}\\p{N}\\s]/gu,"").split(/\\s+/).filter(Boolean);return(e.length>1?e[0][0]+e[1][0]:(e[0]??"?").slice(0,2)).toUpperCase()};function Cu(n,e){let s=new Map;for(let S in n)s.set(Eo(S),n[S]);let r=Eo(e),t=new Map,a=(S,O)=>{S!==O&&t.set(`${S}\\0${O}`,[S,O])};s.forEach((S,O)=>{for(let be of S.links??[]){let X=Eo(be);s.has(X)&&a(O,X)}for(let be of S.tags??[])a(O,Eo(`tags/${be}`))});let l=new Map,d=new Map;for(let[S,O]of t.values())(l.get(S)??l.set(S,new Set).get(S)).add(O),(l.get(O)??l.set(O,new Set).get(O)).add(S),(d.get(S)??d.set(S,new Set).get(S)).add(O);let f=S=>S.startsWith("tags/")?`#${S.slice(5)}`:s.get(S)?.title||S.split("/").pop().replace(/-/g," "),b=S=>[...l.get(S)??[]],$=b(r).sort((S,O)=>{let be=S.startsWith("tags/"),X=O.startsWith("tags/");return be!==X?be?1:-1:f(S).localeCompare(f(O))}),w=[{id:r,title:f(r),tag:!1,hop:0,rel:"both",via:"",angle:0}];$.forEach((S,O)=>{let be=d.get(r)?.has(S),X=d.get(S)?.has(r);w.push({id:S,title:f(S),tag:S.startsWith("tags/"),hop:1,rel:be&&X?"both":be?"out":"in",via:r,angle:-Math.PI/2+O/$.length*Math.PI*2})});let x=new Map(w.map(S=>[S.id,S.angle])),C=new Set(w.map(S=>S.id)),L=[];for(let S of $)for(let O of b(S).sort()){if(C.has(O))continue;C.add(O);let be=b(O).filter(Le=>$.includes(Le)),X=be.reduce((Le,Me)=>Le+Math.cos(x.get(Me)),0),ye=be.reduce((Le,Me)=>Le+Math.sin(x.get(Me)),0);L.push({id:O,title:f(O),tag:O.startsWith("tags/"),hop:2,rel:"both",via:S,angle:Math.atan2(ye,X)})}let W=L.slice(0,60).sort((S,O)=>S.angle-O.angle),G=Math.min(.22,Math.PI*2/Math.max(W.length,1));for(let S=0;S<24;S++)for(let O=0;O<W.length;O++){let be=W[O],X=W[(O+1)%W.length],ye=X.angle-be.angle;O===W.length-1&&(ye+=Math.PI*2),W.length>1&&ye<G&&(be.angle-=(G-ye)/2,X.angle+=(G-ye)/2)}w.push(...W);let I=new Set(w.map(S=>S.id)),ne=[...t.values()].filter(([S,O])=>I.has(S)&&I.has(O));return{nodes:w,edges:ne}}var $t=(n,e,s)=>{let r=document.createElementNS(Su,n);for(let[t,a]of Object.entries(e))r.setAttribute(t,String(a));return s.append(r),r};function gc(n,e,s){let r=!0,t=0,a=[],l=document.createElement("div");l.className="gsn-lg",n.append(l);let d=localStorage.getItem(uc)==="2"?2:1;return fetchData.then(f=>{if(!r)return;let b=Cu(f,e),$=b.nodes.some(k=>k.hop===2),w=b.nodes.length<2;$||(d=1),l.innerHTML=`\n      <svg viewBox="0 0 320 236" aria-hidden="${w}"><g class="world"></g></svg>\n      ${w?\'<p class="gsn-lg-empty">No links in or out yet.</p>\':""}\n      <div class="gsn-lg-tip" role="status" aria-live="polite" hidden><b></b><span></span></div>\n      <div class="gsn-lg-foot">\n        <span class="gsn-lg-key"><i class="k-out"></i>Links to</span>\n        <span class="gsn-lg-key"><i class="k-in"></i>Linked from</span>\n        <span class="gsn-lg-key"><i class="k-tag"></i>Tag</span>\n        <span class="gsn-lg-hops" role="group" aria-label="Hops shown">\n          <button type="button" data-hops="1" aria-pressed="${d===1}">1 hop</button>\n          <button type="button" data-hops="2" aria-pressed="${d===2}"${$?"":" disabled"}>2 hops</button>\n        </span>\n      </div>`,l.dataset.hops=String(d);let x=l.querySelector("svg"),C=x.querySelector(".world"),L=l.querySelector(".gsn-lg-tip");$t("circle",{class:"ring r1",cx:160,cy:116,r:60},C),$t("circle",{class:"ring r2",cx:160,cy:116,r:102},C),$t("text",{class:"ring-label r1",x:106,y:119},C).textContent="1 hop",$t("text",{class:"ring-label r2",x:64,y:119},C).textContent="2 hops";let W=$t("g",{},C),G=$t("g",{},C),I=performance.now(),ne=Lu(),S=new Map,O=0,be=0;for(let k of b.nodes){let K=k.hop===1?60:k.hop===2?102:0,Ee=160+K*Math.cos(k.angle),je=116+K*Math.sin(k.angle),ze=$t("g",{class:`node h${k.hop} ${k.hop?k.rel:"centre"}${k.tag?" tag":""}`},k.hop?G:C),se=$t("g",{class:"pip"},ze);if(k.hop){ze.setAttribute("tabindex","0"),ze.setAttribute("role","link"),ze.setAttribute("aria-label",k.title);let We=k.hop===1?1:.62;$t("circle",{class:"hit",r:10},se),k.hop===1&&k.rel!=="out"&&!k.tag&&$t("circle",{class:"halo",r:8.5},se),k.tag?$t("rect",{class:"dot",x:-3.4*We,y:-3.4*We,width:6.8*We,height:6.8*We,transform:"rotate(45)"},se):$t("circle",{class:"dot",r:4.5*We},se)}else $t("circle",{class:"hit",r:20},se),$t("circle",{class:"aura",r:19},se),$t("circle",{class:"core",r:14.5},se),$t("text",{y:3.6},se).textContent=Tu(k.title);let Ge=k.via?S.get(k.via)??null:null,Ye=k.hop===0?I:k.hop===1?I+140+O++*40:I+560+be++*22,tt={id:k.id,title:k.title,tag:k.tag,hop:k.hop,rel:k.rel,via:Ge,angle:k.angle,hx:Ee,hy:je,x:ne?Ee:Ge?.hx??160,y:ne?je:Ge?.hy??116,vx:0,vy:0,born:ne?0:Ye,live:ne,el:ze};S.set(k.id,tt)}let X=[...S.values()],ye=X[0],Le=b.edges.map(([k,K])=>{let Ee=S.get(k),je=S.get(K),ze=Math.max(Ee.hop,je.hop),Ge=$t("line",{class:`edge ${Ee===ye||je===ye?"spoke":"chord"} h${ze}${je===ye?" in":""}${je.tag?" to-tag":""}`},W);return{a:Ee,b:je,rest:Math.hypot(je.hx-Ee.hx,je.hy-Ee.hy),el:Ge}}),Me=0,N=0,M=0,D=0,A=null,Q=null,T=0,z=()=>{C.setAttribute("transform",`translate(${Me.toFixed(2)} ${N.toFixed(2)})`);for(let k of X)k.el.setAttribute("transform",`translate(${k.x.toFixed(2)} ${k.y.toFixed(2)})`),k.el.classList.toggle("born",k.live);for(let k of Le)k.el.setAttribute("x1",k.a.x.toFixed(2)),k.el.setAttribute("y1",k.a.y.toFixed(2)),k.el.setAttribute("x2",k.b.x.toFixed(2)),k.el.setAttribute("y2",k.b.y.toFixed(2)),k.el.classList.toggle("born",k.a.live&&k.b.live);Q&&Ze(Q)},fe=k=>{t=0;let K=Math.min((k-(T||k))/1e3,1/30);T=k;let Ee=!!A;for(let se of X)se.live||(Ee=!0,k<se.born?(se.x=se.via?.x??160,se.y=se.via?.y??116):se.live=!0);let je=new Map,ze=(se,Ge,Ye)=>{let tt=je.get(se)??[0,0];tt[0]+=Ge,tt[1]+=Ye,je.set(se,tt)};for(let se of Le){if(!se.a.live||!se.b.live)continue;let Ge=se.b.x-se.a.x,Ye=se.b.y-se.a.y,tt=Math.hypot(Ge,Ye)||.001,We=34*(tt-se.rest)/tt;ze(se.a,We*Ge,We*Ye),ze(se.b,-We*Ge,-We*Ye)}for(let se of X){if(!se.live||se===A?.node)continue;let[Ge,Ye]=je.get(se)??[0,0];se.vx+=(70*(se.hx-se.x)-11*se.vx+Ge)*K,se.vy+=(70*(se.hy-se.y)-11*se.vy+Ye)*K,se.x+=se.vx*K,se.y+=se.vy*K,(Math.abs(se.vx)+Math.abs(se.vy)>.4||Math.abs(se.hx-se.x)+Math.abs(se.hy-se.y)>.15)&&(Ee=!0)}if(A&&!A.node||(M+=(-26*Me-8.5*M)*K,D+=(-26*N-8.5*D)*K,Me+=M*K,N+=D*K,(Math.abs(M)+Math.abs(D)>.4||Math.abs(Me)+Math.abs(N)>.15)&&(Ee=!0)),!Ee){for(let se of X)se.x=se.hx,se.y=se.hy,se.vx=se.vy=0;Me=N=M=D=0,T=0}z(),Ee&&ge()},ge=()=>{!t&&r&&(t=requestAnimationFrame(fe))},pe=k=>k.hop?k.hop===2?k.tag?`Tag on ${k.via.title}`:`Two hops away, by way of ${k.via.title}`:k.tag?"Tag on this note":k.rel==="both"?"Links here, and is linked from here":k.rel==="out"?"Linked from this note":"Links to this note":"This note",Te="",Ze=k=>{let K=l.getBoundingClientRect(),Ee=k.el.getScreenCTM();if(!Ee)return;let je=Ee.e-K.left,ze=Ee.f-K.top,se=Math.hypot(Ee.a,Ee.b),Ge=L.offsetWidth,Ye=L.offsetHeight,tt=(k.hop?k.hop===1?7:5:20)*se+9,We=6,vt=X.filter(ie=>ie!==k&&ie.live&&!(d===1&&ie.hop===2)).map(ie=>{let Ve=ie.el.getScreenCTM();return{x:Ve.e-K.left,y:Ve.f-K.top,r:(ie.hop?7:20)*se}}),F={top:{l:je-Ge/2,t:ze-tt-Ye},bottom:{l:je-Ge/2,t:ze+tt},right:{l:je+tt,t:ze-Ye/2},left:{l:je-tt-Ge,t:ze-Ye/2}},te=k.x-160,we=k.y-116,oe="",Oe=1/0,He=F.top;for(let[ie,Ve]of Object.entries(F)){let xe={...Ve};ie==="top"||ie==="bottom"?xe.l=Math.max(We,Math.min(K.width-Ge-We,xe.l)):xe.t=Math.max(We,Math.min(K.height-Ye-We,xe.t));let le=Math.max(0,We-xe.l)+Math.max(0,xe.l+Ge-(K.width-We))+Math.max(0,We-xe.t)+Math.max(0,xe.t+Ye-(K.height-We)),ke=0;for(let rt of vt){let Se=Math.max(xe.l,Math.min(rt.x,xe.l+Ge)),Ke=Math.max(xe.t,Math.min(rt.y,xe.t+Ye)),y=Math.hypot(rt.x-Se,rt.y-Ke);y<rt.r+3&&(ke+=rt.r+3-y+6)}let Ne=ie==="top"?-we:ie==="bottom"?we:ie==="right"?te:-te,De=k.hop?-Ne/(Math.hypot(te,we)||1):ie==="top"?-1:0,Ue=le*40+ke*4+De*6+(ie===Te?-4:0);Ue<Oe&&(Oe=Ue,oe=ie,He=xe)}Te=oe,L.dataset.side=oe,L.style.left=`${He.l}px`,L.style.top=`${He.t}px`,L.style.setProperty("--caret-x",`${Math.max(10,Math.min(Ge-10,je-He.l))}px`),L.style.setProperty("--caret-y",`${Math.max(8,Math.min(Ye-8,ze-He.t))}px`)},Be=k=>{if(k!==Q){if(Q=k,l.querySelectorAll(".lit, .hover").forEach(K=>K.classList.remove("lit","hover")),l.classList.toggle("hovering",!!k),!k){L.hidden=!0,Te="";return}k.el.classList.add("lit","hover");for(let K of Le)K.a!==k&&K.b!==k||d===1&&(K.a.hop===2||K.b.hop===2)||(K.el.classList.add("lit"),(K.a===k?K.b:K.a).el.classList.add("lit"));L.querySelector("b").textContent=k.title,L.querySelector("span").textContent=pe(k),L.hidden=!1,Ze(k)}},qe=k=>{let K=k?.closest?.(".node"),Ee=K?X.find(je=>je.el===K)??null:null;return Ee&&d===1&&Ee.hop===2?null:Ee},at=k=>{let K=x.getScreenCTM();if(!K)return{x:0,y:0};let Ee=new DOMPoint(k.clientX,k.clientY).matrixTransform(K.inverse());return{x:Ee.x,y:Ee.y}},_t=k=>{if(k.button!==0)return;let K=qe(k.target),Ee=at(k);A={node:K,px:Ee.x,py:Ee.y,sx:k.clientX,sy:k.clientY,moved:!1,id:k.pointerId,t:k.timeStamp,vx:0,vy:0},x.setPointerCapture(k.pointerId),l.classList.add("dragging"),K?K.vx=K.vy=0:(M=D=0,Be(null)),ge()},Ce=k=>{if(!A||k.pointerId!==A.id){Be(qe(k.target));return}let K=at(k),Ee=K.x-A.px,je=K.y-A.py;!A.moved&&Math.hypot(k.clientX-A.sx,k.clientY-A.sy)>4&&(A.moved=!0);let ze=Math.max((k.timeStamp-A.t)/1e3,1/240);A.vx=A.vx*.5+Ee/ze*.5,A.vy=A.vy*.5+je/ze*.5,A.px=K.x,A.py=K.y,A.t=k.timeStamp,A.node?(A.node.x+=Ee,A.node.y+=je):(Me+=Ee,N+=je),ge()},_e=k=>{if(!A||k.pointerId!==A.id)return;let K=A;A=null,l.classList.remove("dragging"),x.hasPointerCapture(k.pointerId)&&x.releasePointerCapture(k.pointerId);let Ee=k.timeStamp-K.t<80,je=Ee?K.vx:0,ze=Ee?K.vy:0;if(ne?(K.node&&(K.node.x=K.node.hx,K.node.y=K.node.hy),Me=N=0,z()):K.node?(K.node.vx=je,K.node.vy=ze):(M=je,D=ze),!K.moved&&K.node?.hop&&k.type==="pointerup"){Be(null),s(K.node.id||"index");return}let se=document.elementFromPoint(k.clientX,k.clientY);Be(se&&x.contains(se)?qe(se):null),ge()};x.addEventListener("pointerdown",_t),x.addEventListener("pointermove",Ce),x.addEventListener("pointerup",_e),x.addEventListener("pointercancel",_e),x.addEventListener("pointerleave",()=>{A||Be(null)});let Re=k=>{x.contains(k.target)||Be(null)};document.addEventListener("pointerdown",Re,!0),a.push(()=>document.removeEventListener("pointerdown",Re,!0)),l.addEventListener("focusin",k=>{let K=qe(k.target);K&&k.target.matches(":focus-visible")&&Be(K)}),l.addEventListener("focusout",()=>Be(null)),l.addEventListener("keydown",k=>{let K=qe(k.target);K?.hop&&(k.key==="Enter"||k.key===" ")?(k.preventDefault(),s(K.id||"index")):k.key==="Escape"&&Be(null)}),l.addEventListener("click",k=>{let K=k.target.closest("[data-hops]");!K||K.disabled||(d=Number(K.dataset.hops),localStorage.setItem(uc,String(d)),l.dataset.hops=String(d),l.querySelectorAll("[data-hops]").forEach(Ee=>Ee.setAttribute("aria-pressed",String(Ee===K))),Be(null))}),z(),ge()}),()=>{r=!1,cancelAnimationFrame(t);for(let f of a)f();l.remove()}}var Xr="gsn-pins",Is="gsn-explorer-order";var Ro=window.matchMedia("(prefers-reduced-motion: reduce)"),bc=()=>Ro.matches?0:220,Ao=(n,e)=>{try{let s=localStorage.getItem(n);return s?JSON.parse(s):e}catch{return e}},Ho=(n,e)=>{try{localStorage.setItem(n,JSON.stringify(e))}catch{}},as=()=>document.getElementById("gsn-app"),yc=document.documentElement,Vr=(n,e,s)=>Math.min(s,Math.max(e,n)),qs=n=>{n.offsetWidth},ko;function vc(n){let e=decodeURI(new URL(n.href,window.location.href).pathname),s=document.body.dataset.basepath??"";return s&&e.startsWith(s)&&(e=e.slice(s.length)),e=e.replace(/^\\/+/,""),e===""?"index":e.endsWith("/")?`${e}index`:e}var Jr=n=>{let e=n.dataset.folderpath??"";return e.endsWith("/index")?e:`${e}/index`};function Ru(n){let e=n.querySelector(":scope > .folder-container");if(e){let r=Jr(e),t=e.querySelector(".folder-title")?.textContent?.trim();return{slug:r,title:t||r.replace(/\\/index$/,""),folder:!0}}let s=n.querySelector(":scope > a[href]");return s?{slug:vc(s),title:s.textContent?.trim()??""}:null}var js=n=>{let e=n.querySelector(":scope > .folder-container");if(e)return`folder:${Jr(e)}`;let s=n.querySelector(":scope > a[href]");return s?vc(s):""},wc=n=>{let e=n.closest("li")?.querySelector(":scope > .folder-container");return e?Jr(e):""},cs=n=>[...n.children].filter(e=>e instanceof HTMLElement&&e.tagName==="LI"&&!e.classList.contains("overflow-end"));function Au(n){let e=[...n.childNodes].find(s=>s.nodeType===Node.TEXT_NODE&&s.textContent?.trim());if(e){let s=document.createRange();return s.selectNodeContents(e),s.getBoundingClientRect()}return(n.querySelector("span")??n).getBoundingClientRect()}function $c(n,e,s){if(s.every((t,a)=>t===e[a]))return;let r=e[e.length-1].nextSibling;for(let t of s)n.insertBefore(t,r)}var Ec=n=>n.querySelectorAll("ul.explorer-ul, .folder-outer > ul");function pc(n){let e=Ao(Is,{});Ec(n).forEach(s=>{let r=cs(s);if(r.length===0)return;r.forEach((d,f)=>{var b;return(b=d.dataset).gsnAt??(b.gsnAt=String(f))});let t=e[wc(s)];if(!t)return;let a=new Map(t.map((d,f)=>[d,f])),l=r.filter(d=>a.has(js(d))).sort((d,f)=>a.get(js(d))-a.get(js(f)));$c(s,r,r.map(d=>a.has(js(d))?l.shift():d))})}function Hu(n){Ho(Is,{}),Ec(n).forEach(e=>{let s=cs(e);if(s.length===0)return;let r=t=>Number(t.dataset.gsnAt??0);$c(e,s,[...s].sort((t,a)=>r(t)-r(a)))}),So(n)}function ju(n){let e=Ao(Is,{});e[wc(n)]=cs(n).map(js),Ho(Is,e)}function So(n){let e=n.querySelector(".explorer-content");if(!e)return;let s=Object.keys(Ao(Is,{})).length>0,r=e.querySelector(":scope > .gsn-order-reset");if(!s)return r?.remove();r||(r=document.createElement("button"),r.type="button",r.className="gsn-order-reset",r.textContent="Reset order",r.title="Back to the explorer\'s own order",r.addEventListener("click",()=>Hu(n)),e.querySelector(":scope > ul.explorer-ul")?.after(r))}var jo=()=>Ao(Xr,[]).filter(n=>n&&typeof n.slug=="string"&&typeof n.title=="string"),Iu=\'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\';function xc(n){let e=n.querySelector(".gsn-side");if(!e)return null;let s=e.querySelector(":scope > .gsn-pins");return s||(s=document.createElement("section"),s.className="gsn-pins",s.setAttribute("aria-label","Pinned"),s.innerHTML=\'<div class="gsn-pins-inner"><h2>Pinned</h2><div class="gsn-pins-list"><ul class="gsn-pins-ul"></ul><p class="gsn-pins-hint">Drop here to pin</p></div></div>\',e.append(s)),Lo(s),s}function Lo(n){let e=jo(),s=n.querySelector(".gsn-pins-ul"),r=document.body.dataset.slug;s.replaceChildren(...e.map(t=>{let a=document.createElement("li"),l=document.createElement("a");l.href=ko.slugUrl(t.slug).href,l.dataset.slug=t.slug,l.title=`${t.title} (drag out to unpin)`,t.folder&&l.classList.add("gsn-pin-folder"),t.slug===r&&l.classList.add("active");let d=document.createElement("span");d.textContent=t.title,l.append(d);let f=document.createElement("button");return f.type="button",f.className="gsn-unpin",f.dataset.slug=t.slug,f.setAttribute("aria-label",`Unpin ${t.title}`),f.innerHTML=Iu,a.append(l,f),a})),n.classList.toggle("has-pins",e.length>0),ko.decorate(s)}function qu(n,e){let s=jo().filter(r=>r.slug!==n.slug);s.splice(Vr(e,0,s.length),0,n),Ho(Xr,s)}function Mc(n){Ho(Xr,jo().filter(e=>e.slug!==n))}document.addEventListener("click",n=>{let e=n.target?.closest("#gsn-app .gsn-unpin");if(!e)return;n.preventDefault(),Mc(e.dataset.slug??"");let s=e.closest(".gsn-pins");s&&Lo(s)});var _u="#gsn-app .explorer-content, #gsn-app .gsn-pins-list, #gsn-app .gsn-cm-posts",Ou="li > a, .folder-container, .gsn-cm-post",Ut=null;function Nu(n){let e=n.querySelector(":scope > .gsn-glide");return e||(e=document.createElement("div"),e.className="gsn-glide",n.append(e),n.classList.add("gsn-glide-host")),e}function Pu(n,e){let s=Nu(n),r=n.getBoundingClientRect(),t=e.getBoundingClientRect(),a=s.classList.contains("on");a||s.classList.add("jump"),s.style.transform=`translate3d(${t.left-r.left}px, ${t.top-r.top}px, 0)`,s.style.width=`${t.width}px`,s.style.height=`${t.height}px`,a||(qs(s),s.classList.remove("jump"),s.classList.add("on"))}function Io(n){n?.querySelector(":scope > .gsn-glide")?.classList.remove("on")}function kc(n){let e=n instanceof Element?n:null,s=e?.closest(_u)??null;if(s!==Ut&&(Io(Ut),Ut=s),!s||!e)return;let r=e.closest(Ou);r&&s.contains(r)&&Pu(s,r)}document.addEventListener("pointermove",n=>{Xe||n.pointerType==="touch"||kc(n.target)});document.addEventListener("pointerout",n=>{if(Xe||!Ut)return;let e=n.relatedTarget;(!e||!Ut.contains(e))&&(Io(Ut),Ut=null)});document.addEventListener("focusin",n=>{let e=n.target;!Xe&&e.matches?.(":focus-visible")&&kc(e)});document.addEventListener("focusout",()=>{!Xe&&Ut&&!Ut.matches(":hover")&&(Io(Ut),Ut=null)});var Dt=null,Xe=null,To=!1;function Du(n,e){if(!n.closest("#gsn-app")||n.closest(".gsn-x, .gsn-unpin"))return null;let s={pointerId:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==="touch",timer:0,armed:!1},r=n.closest(".gsn-tabs .gsn-tab"),t=r?.querySelector("[data-gsn-tab]");if(r&&t){let $=t.dataset.gsnTab,w=t.querySelector("span")??t,x=w.textContent?.trim()??$;return{...s,kind:"tab",source:r,label:w,item:{slug:$,title:x,folder:$.endsWith("/index")}}}let a=n.closest(".gsn-pins-ul > li"),l=a?.querySelector(":scope > a");if(a&&l){let $=jo().find(x=>x.slug===l.dataset.slug),w=l.querySelector("span")??l;return $?{...s,kind:"pin",source:a,label:w,item:$}:null}let d=n.closest(".explorer-content li > a, .explorer-content .folder-container"),f=d?.parentElement,b=f?Ru(f):null;if(d&&f&&b){let $=d.classList.contains("folder-container")?d.querySelector(".folder-title")??d:d;return{...s,kind:"row",source:f,label:$,item:b}}return null}document.addEventListener("pointerdown",n=>{if(To=!1,Xe||(qo(),n.button!==0||n.ctrlKey||n.metaKey||n.shiftKey||n.altKey))return;let e=Du(n.target,n);e&&(Dt=e,e.touch&&(e.timer=window.setTimeout(()=>{e.armed=!0,Sc(e,e.x,e.y),navigator.vibrate?.(8)},380)))});function qo(){Dt&&window.clearTimeout(Dt.timer),Dt=null}document.addEventListener("pointermove",n=>{if(Xe){if(n.pointerId!==Xe.pointerId)return;Xe.x=n.clientX,Xe.y=n.clientY,Zr();return}if(!Dt||n.pointerId!==Dt.pointerId)return;let e=Math.hypot(n.clientX-Dt.x,n.clientY-Dt.y);Dt.touch?e>8&&qo():e>5&&Sc(Dt,n.clientX,n.clientY)});document.addEventListener("pointerup",n=>{Xe&&n.pointerId===Xe.pointerId&&Wu(),qo()});document.addEventListener("pointercancel",n=>{Xe&&n.pointerId===Xe.pointerId&&Qr(),qo()});document.addEventListener("keydown",n=>{Xe&&n.key==="Escape"&&(n.preventDefault(),n.stopImmediatePropagation(),Qr())},!0);document.addEventListener("click",n=>{To&&(To=!1,n.preventDefault(),n.stopImmediatePropagation())},!0);document.addEventListener("dragstart",n=>{n.target?.closest?.("#gsn-app .explorer-content, #gsn-app .gsn-pins, #gsn-app .gsn-tabs")&&n.preventDefault()});document.addEventListener("touchmove",n=>{(Xe||Dt?.armed)&&n.preventDefault()},{passive:!1});document.addEventListener("contextmenu",n=>{(Xe||Dt?.armed)&&n.preventDefault()});function Sc(n,e,s){Dt=null;let r=as();if(!r)return;window.clearTimeout(n.timer);let t=Au(n.label),a=document.createElement("div");a.className="gsn-lift",a.textContent=n.item.title;let l=getComputedStyle(n.label);a.style.font=`${l.fontStyle} ${l.fontWeight} ${l.fontSize} / ${l.lineHeight} ${l.fontFamily}`;let d=document.createElement("div");d.className="gsn-grab-ring",document.body.append(a,d);let f=t.left-10,b=t.top+t.height/2-a.offsetHeight/2,$=n.source.getBoundingClientRect().top;Xe={kind:n.kind,item:n.item,source:n.source,pointerId:n.pointerId,x:e,y:s,offX:n.x-f,offY:n.y-b,text:t,textDy:t.top+t.height/2-$,ghost:a,ring:d,zone:null,scroller:r.querySelector(".gsn-side-scroll"),explorer:null,pins:null,strip:null,frame:0,done:!1},To=!0;try{r.setPointerCapture(n.pointerId)}catch{}if(window.getSelection()?.removeAllRanges(),yc.classList.add("gsn-dragging"),Io(Ut),Ut=null,a.style.transform=`translate3d(${f}px, ${b}px, 0)`,d.style.transform=`translate3d(${n.x}px, ${n.y}px, 0)`,qs(a),a.classList.add("is-lifted"),d.classList.add("on"),n.kind==="row"){let x=n.source.parentElement,C=cs(x);Xe.explorer={ul:x,items:C,from:C.indexOf(n.source),gap:Yr(n.source),at:C.indexOf(n.source),tops:[],heights:[]},Uu()}let w=r.querySelector(".gsn-side > .gsn-pins")??xc(r);if(w&&(w.style.top=`${r.querySelector(".gsn-side-head")?.offsetHeight??0}px`,n.kind==="pin")){let x=w.querySelector(".gsn-pins-ul"),C=cs(x);Xe.pins={section:w,ul:x,items:C,from:C.indexOf(n.source),gap:Yr(n.source),at:C.indexOf(n.source)}}n.kind==="tab"&&Tc(Xe,!1),n.source.classList.add("gsn-drag-source"),n.kind==="tab"&&n.source.classList.add("gsn-drag-hidden"),Zr(),Xe.frame=requestAnimationFrame(Ac)}var Yr=n=>{let e=getComputedStyle(n);return n.getBoundingClientRect().height+parseFloat(e.marginTop)+parseFloat(e.marginBottom)};function Uu(){let n=Xe,e=n.explorer,s=n.scroller,r=s?s.scrollTop-s.getBoundingClientRect().top:0;e.items.forEach(t=>t.style.transform=""),e.tops=e.items.map(t=>t.getBoundingClientRect().top+r),e.heights=e.items.map(Yr)}var Lc=n=>n.scroller?n.scroller.scrollTop-n.scroller.getBoundingClientRect().top:0;function xo(n){let e=0;n.items.forEach((s,r)=>{if(r===n.from)return;let t=(e>=n.at?n.gap:0)-(n.from>=0&&r>n.from?n.gap:0);s.classList.add("gsn-shuffle"),s.style.transform=t?`translate3d(0, ${t}px, 0)`:"",e++})}function fc(n){if(n){for(let e of n.items)e.style.transition="none",e.style.transform="",e.classList.remove("gsn-shuffle");n.items[0]&&qs(n.items[0]);for(let e of n.items)e.style.transition="";n.ul.style.paddingBottom=""}}function Fu(n,e){let s=document.elementFromPoint(n,e);return!s||!as()?.contains(s)?null:s.closest(".gsn-tabs")?"tabs":s.closest(".gsn-pins")?"pins":s.closest(".gsn-side")?"side":null}function Zr(){let n=Xe;if(!n||n.done)return;if(n.ghost.style.transform=`translate3d(${n.x-n.offX}px, ${n.y-n.offY}px, 0)`,n.ring.style.transform=`translate3d(${n.x}px, ${n.y}px, 0)`,n.zone=Fu(n.x,n.y),n.zone==="pins"&&n.item.slug.startsWith("gsn:")&&(n.zone=null),n.zone==="tabs"){let r=n.strip??Tc(n,!0),t=r.bar.getBoundingClientRect(),a=Math.floor((n.x-t.left+r.bar.scrollLeft)/r.width);Co(r,Vr(a,0,r.tabs.length),!0)}else n.strip&&(n.kind==="tab"?Co(n.strip,n.strip.home,!0):Rc(n));let e=as()?.querySelector(".gsn-side > .gsn-pins");if(e?.classList.toggle("over",n.zone==="pins"),e&&e.classList.contains("has-pins"))e.classList.add("armed");else if(e){let r=n.scroller?.getBoundingClientRect(),t=!!r&&n.x>=r.left&&n.x<=r.right;if(!e.classList.contains("armed"))t&&n.y<r.top+56&&e.classList.add("armed");else if(n.zone!=="pins"){let a=Math.max(e.getBoundingClientRect().bottom,r?r.top+56:0);(!t||n.y>a+40)&&e.classList.remove("armed")}}if(n.zone==="pins"&&e){let r=e.querySelector(".gsn-pins-ul");n.pins??(n.pins={section:e,ul:r,items:cs(r),from:-1,gap:Bu(r),at:0});let t=n.pins,a=t.items.length-(t.from>=0?1:0),l=Math.floor((n.y-r.getBoundingClientRect().top)/t.gap);t.at=Vr(l,0,a),xo(t),t.from<0&&t.items.length>0&&(r.style.paddingBottom=`${t.gap}px`)}else if(n.pins){let r=n.pins;r.from>=0?(r.at=r.items.length-1,xo(r)):(r.items.forEach(t=>t.style.transform=""),r.ul.style.paddingBottom="")}n.ghost.classList.toggle("is-unpin",n.kind==="pin"&&n.zone!=="pins"&&n.zone!=="tabs");let s=n.explorer;if(s){if(n.zone==="side"){let r=n.y+Lc(n),t=0;s.items.forEach((a,l)=>{l!==s.from&&s.tops[l]+s.heights[l]/2<r&&t++}),s.at=t}else s.at=s.from;xo(s)}}var Bu=n=>n.firstElementChild?.offsetHeight||n.parentElement?.querySelector(".gsn-pins-hint")?.offsetHeight||31;function Tc(n,e){let s=as().querySelector(".gsn-tabs"),r=[...s.querySelectorAll(":scope > .gsn-tab")],t=r.find(b=>b.querySelector("[data-gsn-tab]")?.dataset.gsnTab===n.item.slug)??null,a=(t??r[0])?.offsetWidth||200,l=r.filter(b=>b!==t),d=t?r.indexOf(t):l.length,f={bar:s,tabs:l,hidden:t,gap:null,at:d,home:d,width:a};return t?.classList.add("gsn-drag-hidden"),n.strip=f,Co(f,f.at,e,!0),f}function Co(n,e,s,r=!1){if(n.gap&&n.at===e&&!r)return;n.gap&&Cc(n.gap);let t=document.createElement("div");t.className="gsn-tab-gap",t.setAttribute("aria-hidden","true"),n.bar.insertBefore(t,n.tabs[e]??null);let a=`${n.width}px`;s&&!Ro.matches&&(t.style.flexBasis="0px",qs(t)),t.style.flexBasis=a,n.gap=t,n.at=e}function Cc(n){if(Ro.matches)return n.remove();n.style.flexBasis="0px",n.addEventListener("transitionend",()=>n.remove(),{once:!0}),window.setTimeout(()=>n.remove(),400)}function Rc(n){let e=n.strip;e&&(e.gap&&Cc(e.gap),e.hidden?.classList.remove("gsn-drag-hidden"),n.strip=null)}function Ac(){let n=Xe;if(!n||n.done)return;let e=!1,s=n.scroller;if(s&&(n.zone==="side"||n.kind==="row"&&n.zone===null)){let r=s.getBoundingClientRect();if(n.x>=r.left&&n.x<=r.right){let t=n.y<r.top+40?-(r.top+40-n.y):n.y>r.bottom-40?n.y-(r.bottom-40):0;if(t){let a=s.scrollTop;s.scrollTop+=Math.ceil(t/3),e=s.scrollTop!==a}}}if(n.zone==="tabs"&&n.strip){let r=n.strip.bar,t=r.getBoundingClientRect(),a=n.x<t.left+40?-(t.left+40-n.x):n.x>t.right-40?n.x-(t.right-40):0;if(a){let l=r.scrollLeft;r.scrollLeft+=Math.ceil(a/3),e||(e=r.scrollLeft!==l)}}e&&Zr(),n.frame=requestAnimationFrame(Ac)}function Mo(n,e,s,r){n.done=!0,cancelAnimationFrame(n.frame);let t=bc();n.ghost.style.transition=`transform ${t}ms cubic-bezier(0.2, 0.7, 0.2, 1), background-color ${t}ms, box-shadow ${t}ms, opacity 160ms`,n.ghost.classList.add("is-landing"),n.ghost.style.transform=`translate3d(${e-10}px, ${s-n.ghost.offsetHeight/2}px, 0)`,n.ring.classList.remove("on"),window.setTimeout(()=>{r(),Hc(n)},t)}function Hc(n){yc.classList.remove("gsn-dragging"),n.source.classList.remove("gsn-drag-source","gsn-drag-hidden"),Rc(n),fc(n.explorer),fc(n.pins),as()?.querySelector(".gsn-side > .gsn-pins")?.classList.remove("armed","over"),n.ghost.classList.add("is-gone"),n.ring.remove(),window.setTimeout(()=>n.ghost.remove(),160);try{as()?.releasePointerCapture(n.pointerId)}catch{}Xe===n&&(Xe=null)}function hc(n){!n||Ro.matches||(n.classList.remove("gsn-landed"),qs(n),n.classList.add("gsn-landed"),n.addEventListener("animationend",()=>n.classList.remove("gsn-landed"),{once:!0}))}function Qr(){let n=Xe;if(!n||n.done)return;n.kind==="tab"&&n.strip&&Co(n.strip,n.strip.home,!1),n.explorer&&(n.explorer.at=n.explorer.from,xo(n.explorer));let e=n.kind==="tab"&&n.strip?Ic(n.strip,n.strip.at):n.text.left,s=n.kind==="tab"&&n.strip?jc(n.strip):n.source.getBoundingClientRect().top+n.textDy;Mo(n,e,s,()=>{})}var jc=n=>{let e=n.bar.getBoundingClientRect();return e.top+e.height/2},Ic=(n,e)=>n.bar.getBoundingClientRect().left-n.bar.scrollLeft+e*n.width+16;function Wu(){let n=Xe;if(!n||n.done)return;let{kind:e,item:s}=n;if(n.zone==="tabs"&&n.strip){let r=n.strip,t=r.at;Mo(n,Ic(r,t),jc(r),()=>{r.gap?.remove(),r.gap=null,ko.placeTab({slug:s.slug,title:s.title},t,e!=="tab")});return}if(n.zone==="pins"&&n.pins){let r=n.pins,t=r.at,a=r.ul.getBoundingClientRect(),l=r.from>=0?n.text.left:r.ul.querySelector("li > a > span")?.getBoundingClientRect().left??a.left+parseFloat(getComputedStyle(r.ul).paddingLeft)+29;Mo(n,l,a.top+t*r.gap+r.gap/2,()=>{qu({slug:s.slug,title:s.title,...s.folder?{folder:!0}:{}},t),Lo(r.section),r.items=[],hc(r.ul.children[t]?.querySelector("a"))});return}if(e==="pin"){n.done=!0,cancelAnimationFrame(n.frame),n.ghost.classList.add("is-gone"),n.ring.classList.remove("on");let r=n.pins?.section;window.setTimeout(()=>{Mc(s.slug),n.pins&&(n.pins.items=[]),r&&Lo(r),Hc(n)},bc());return}if(e==="row"&&n.zone==="side"&&n.explorer){let r=n.explorer,t=Lc(n),a=r.items.filter((b,$)=>$!==r.from),l=b=>r.items.indexOf(b)>r.from?r.gap:0,d;if(a.length===0)d=r.tops[r.from];else if(r.at<a.length){let b=a[r.at];d=r.tops[r.items.indexOf(b)]-l(b)}else{let b=a[a.length-1],$=r.items.indexOf(b);d=r.tops[$]+r.heights[$]-l(b)}let f=r.at;Mo(n,n.text.left,d-t+n.textDy,()=>{if(f===r.from)return;f<a.length?r.ul.insertBefore(n.source,a[f]):a[a.length-1].after(n.source),ju(r.ul);let b=r.ul.closest(".explorer");b&&So(b),hc(n.source.querySelector(":scope > a, :scope > .folder-container"))});return}Qr()}function qc(n){ko=n}function _c(n){xc(n);let e=n.querySelector(".gsn-side .explorer");if(!e)return;let s={childList:!0,subtree:!0},r=new MutationObserver(()=>{Xe||(r.disconnect(),pc(e),So(e),r.observe(e,s))});pc(e),So(e),r.observe(e,s),window.addCleanup?.(()=>r.disconnect())}var Os="http://www.w3.org/2000/svg";var zu={k:650,zeta:1},Oc=4,Gu=1600,Pc=window.matchMedia("(prefers-reduced-motion: reduce)"),en=null,ls=null,Ps,Ds,$n,ei=null,ti=null,yt=0,_s=0,Wn=0,_o=!1,zn=null,oi=0,ni=0,si=0,Ns=0;function Ku(){let n=document.createElementNS(Os,"svg");return n.setAttribute("class","gsn-trace"),n.setAttribute("aria-hidden","true"),$n=document.createElementNS(Os,"g"),$n.setAttribute("class","gsn-trace-ticks"),Ps=document.createElementNS(Os,"path"),Ps.setAttribute("class","gsn-trace-fill"),Ds=document.createElementNS(Os,"path"),Ds.setAttribute("class","gsn-trace-line"),n.append($n,Ps,Ds),n}var Vu=()=>[...en.querySelectorAll(":scope > .gsn-tab, :scope > .gsn-tab-gap")],Dc=n=>({l:n.offsetLeft,w:n.offsetWidth});function Uc(){let n=en.querySelector(":scope > .gsn-tab.on"),e=n&&n.offsetWidth?n:null;return!e&&n&&(e=en.querySelector(":scope > .gsn-tab-gap")),e&&e.offsetWidth?Dc(e):null}function Yu(n){return zn&&n<oi?zn:(zn=null,Uc())}function Xu(n,e,s,r,t){let a=r.k*(s-n)-2*r.zeta*Math.sqrt(r.k)*e;return e+=a*t,[n+e*t,e]}function Nc(){let n=en.clientHeight,e=Vu(),s=e.reduce((a,l)=>Math.max(a,l.offsetLeft+l.offsetWidth),en.clientWidth);ls.setAttribute("width",String(s)),ls.setAttribute("viewBox",`0 0 ${s} ${n}`);let r=n-.5,t=_o&&Wn>=1;if(!t)Ds.setAttribute("d",`M0 ${r}H${s}`),Ps.setAttribute("d","");else{let a=yt+Wn,l=Math.min(1,Wn/2),d=Math.min(1,Math.max(0,yt)),f=1,b=`Q${yt} ${r} ${yt} ${r-d}V${4+l}Q${yt} 4 ${yt+l} 4H${a-l}Q${a} 4 ${a} ${4+l}V${r-f}Q${a} ${r} ${a+f} ${r}`;Ds.setAttribute("d",`M0 ${r}H${yt-d}${b}H${s}`),Ps.setAttribute("d",`M${yt-d} ${r}${b}V${n}H${yt-d}Z`)}for(;$n.childElementCount>e.length;)$n.lastElementChild.remove();for(;$n.childElementCount<e.length;)$n.appendChild(document.createElementNS(Os,"line"));e.forEach((a,l)=>{let d=Dc(a),f=d.l+d.w,b=$n.children[l],$=t?Math.max(yt-1-f,f-yt-Wn-1,0):99;if(b.setAttribute("x1",String(f-.5)),b.setAttribute("x2",String(f-.5)),b.setAttribute("y1",String(n/2-5)),b.setAttribute("y2",String(n/2+5)),b.style.opacity=String(Math.min(1,$/14)),a.classList.contains("gsn-tab")){let w=t?Math.max(0,Math.min(f,yt+Wn)-Math.max(d.l,yt))/d.w:0;a.style.setProperty("--gsn-lit",w.toFixed(3))}})}function Ju(n){if(si=0,!en||!en.isConnected)return;let e=Math.min(1/30,Ns?(n-Ns)/1e3:1/60);Ns=n;let s=Yu(n);if(s&&(!_o||Pc.matches))[yt,_s,Wn]=[s.l,0,s.w],_o=!0;else if(s){let t=Math.ceil(e/.004);for(let a=0;a<t;a++)[yt,_s]=Xu(yt,_s,s.l,zu,e/t);Wn=s.w}Nc();let r=!s||Math.abs(s.l-yt)<.2&&Math.abs(_s)<2;r&&s&&([yt,_s]=[s.l,0],Nc()),!r||n<ni||zn?ds():Ns=0}function ds(n=0){ni=Math.max(ni,performance.now()+n),si||(si=requestAnimationFrame(Ju))}function Fc(n){if(n!==en&&(ei?.disconnect(),ti?.disconnect(),en=n,ls??(ls=Ku()),ei=new MutationObserver(()=>ds(450)),ei.observe(n,{childList:!0}),ti=new ResizeObserver(()=>ds()),ti.observe(n)),n.classList.add("gsn-traced"),(ls.parentNode!==n||n.firstChild!==ls)&&n.prepend(ls),zn){oi=1/0;let e=()=>{zn=null,Ns=0,ds()};"requestIdleCallback"in window?requestIdleCallback(e,{timeout:80}):setTimeout(e,16)}ds()}function Bc(n){if(!en||!_o||Pc.matches)return;let e=n.closest(".gsn-tab"),s=Uc();!e||!s||e.classList.contains("on")||(zn={l:s.l+(e.offsetLeft<s.l?-Oc:Oc),w:s.w},oi=performance.now()+Gu,ds())}var dn=n=>Number(n.includes("\\u{1F44D}"))-Number(n.includes("\\u{1F44E}")),ri=(n,e)=>[...n.filter(s=>s!=="\\u{1F44D}"&&s!=="\\u{1F44E}"),...e>0?["\\u{1F44D}"]:e<0?["\\u{1F44E}"]:[]],Wc=["top","new","active","a\\u2013z"],ln=n=>(typeof n=="string"||typeof n=="number")&&Number(n)||0,Oo=class{constructor(e){de(this,"room",e);de(this,"last",0);de(this,"latest",0);de(this,"loading",!1);de(this,"more",!1);de(this,"creator","");de(this,"messages",new Map);de(this,"reactions",new Map)}addPage(e){for(let s of e.memberships??[]){for(let r of s.members??[])!this.creator&&r?.joined&&r.user?.user_id&&(this.creator=String(r.user.user_id));this.last=Math.max(this.last,ln(s.log_id))}for(let s of e.messages??[])this.addMessage(s);for(let s of e.reactions??[])this.addReactions(s);this.last=Math.max(this.last,ln(e.last_log_id))}addMessage(e){if(!e?.message_id)return;let s=String(e.message_id),r=ln(e.log_id)||ln(s),t=this.messages.get(s);t&&t.log>r||this.messages.set(s,{log:r,from:String(e.from?.user_id??""),text:typeof e.body?.text=="string"?e.body.text:"",raw:e,gone:!!e.deleted||String(e.room_id)!==this.room})}addReactions(e){let s=String(e?.message_id??""),r=ln(e?.log_id);for(let t of e?.reactions??[]){let a=t?.from?.user_id;a&&this.setReactions(s,String(a),Array.isArray(t.emojis)?t.emojis.map(String):[],r)}}setReactions(e,s,r,t){let a=this.reactions.get(e);a||this.reactions.set(e,a=new Map),!((a.get(s)?.log??0)>t)&&a.set(s,{log:t,emojis:r})}reactionsBy(e,s){return this.reactions.get(e)?.get(s)??{log:0,emojis:[]}}has(e){let s=this.messages.get(e);return!!s&&!s.gone}get opening(){let e;for(let[r,t]of this.messages)!t.gone&&(!e||ln(r)<ln(e))&&(e=r);let s=e&&this.messages.get(e);return s?{id:e,from:s.from,text:s.text,raw:s.raw}:void 0}get author(){return this.creator||this.opening?.from||""}get people(){let e=[...this.messages].filter(([,s])=>!s.gone&&s.from).sort(([s],[r])=>ln(s)-ln(r));return[...new Set([this.author,...e.map(([,s])=>s.from)])].filter(Boolean)}get comments(){let e=0;for(let r of this.messages.values())r.gone||e++;let s=this.opening;return s&&s.from===this.author?e-1:e}get points(){let e=this.opening;if(!e)return 0;let s=0;for(let r of this.reactions.get(e.id)?.values()??[])s+=dn(r.emojis);return s}get ups(){let e=this.opening;if(!e)return 0;let s=0;for(let r of this.reactions.get(e.id)?.values()??[])r.emojis.includes("\\u{1F44D}")&&s++;return s}voteBy(e){let s=this.opening;return s?dn(this.reactionsBy(s.id,e).emojis):0}};function No(n,e=Date.now()){if(!n)return"";let s=Math.max(0,Math.floor((e-n)/6e4)),r=(t,a)=>`${t} ${a}${t===1?"":"s"} ago`;return s<1?"just now":s<60?r(s,"minute"):s<1440?r(Math.floor(s/60),"hour"):s<43200?r(Math.floor(s/1440),"day"):s<525600?r(Math.floor(s/43200),"month"):r(Math.floor(s/525600),"year")}function Us(n){let e=/^https?:\\/\\/(?:www\\.)?(\\S+?)\\/?$/.exec(n.trim());return e?e[1]:null}function zc(n){let e=n.trim();if(!e||/\\s/.test(e))return null;try{let s=new URL(/^[a-z][a-z\\d+.-]*:\\/\\//i.test(e)?e:`https://${e}`);return/^https?:$/.test(s.protocol)&&!s.username&&!s.password&&/\\.[a-z\\d-]{2,}$/i.test(s.hostname)?s.href:null}catch{return null}}function Po(n){try{let e=new URL(n),s=e.hostname.replace(/^www\\./,""),r=e.pathname.split("/")[1];return/^(github|gitlab|codeberg)\\.(com|org)$/.test(s)&&r?`${s}/${r}`:s}catch{return""}}function Gc(n,e,s){let r=new Set(n.map($=>$.id)),t=new Map;for(let $ of n){let w=$.replyTo&&$.replyTo!==e&&$.replyTo!==$.id&&r.has($.replyTo)?$.replyTo:"";t.set(w,[...t.get(w)??[],$])}for(let $ of t.values())$.sort((w,x)=>x.points-w.points||w.at-x.at);let a=($,w)=>(t.get($)??[]).reduce((x,C)=>w.has(C.id)?x:(w.add(C.id),x+1+a(C.id,w)),0),l=[],d=new Set,f=($,w,x)=>{let C=(t.get($)??[]).filter(L=>!d.has(L.id));C.forEach((L,W)=>{d.add(L.id);let G=s.has(L.id);if(l.push({comment:L,depth:x,parent:$,root:w,prev:C[W-1]?.id??"",next:C[W+1]?.id??"",folded:G,replies:a(L.id,new Set([L.id]))}),G)for(let I of b(L.id))d.add(I);else f(L.id,w||L.id,x+1)})},b=$=>(t.get($)??[]).flatMap(w=>[w.id,...b(w.id)]);return f("","",0),l}var pt=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),Vc="[A-Za-z0-9_](?:[A-Za-z0-9_.+@:-]*[A-Za-z0-9_])?",Do=new RegExp(`(?<![A-Za-z0-9])@(${Vc})`,"g"),Yc=new RegExp(["(?<code>`)(?<codeText>[^`\\\\n]+)`","\\\\[\\\\[(?<wiki>[^\\\\]|#\\\\n]+)(?<wikiHash>#[^\\\\]|\\\\n]*)?(?:\\\\|(?<alias>[^\\\\]\\\\n]+))?\\\\]\\\\]","\\\\[(?<label>[^\\\\]\\\\n]+)\\\\]\\\\((?<href>https?:\\\\/\\\\/[^\\\\s)]+)\\\\)",`(?<url>https?:\\\\/\\\\/[^\\\\s<]+[^\\\\s<.,;:!?)\\\\]\'"])`,"(?<emoji>:[A-Za-z0-9_+-]+:)",`(?<![A-Za-z0-9])@(?<mention>${Vc})`,"(?<bi>\\\\*\\\\*\\\\*)(?=\\\\S)(?<biText>[^\\\\n]*?\\\\S)\\\\*\\\\*\\\\*","(?<b>\\\\*\\\\*)(?=\\\\S)(?<bText>[^\\\\n]*?\\\\S)\\\\*\\\\*(?!\\\\*)","(?<u>__)(?=\\\\S)(?<uText>[^\\\\n]*?\\\\S)__","(?<s>~~)(?=\\\\S)(?<sText>[^\\\\n]*?\\\\S)~~","(?<i>\\\\*)(?=[^\\\\s*])(?<iText>[^\\\\n*]*?[^\\\\s*])\\\\*","(?<![\\\\w])(?<i2>_)(?=[^\\\\s_])(?<i2Text>[^\\\\n_]*?[^\\\\s_])_(?![\\\\w])"].join("|"),"g"),Xc=null,ii=n=>{Xc=n},Jc=null,ai=n=>{Jc=n},Xt=n=>`<span class="md-m">${pt(n)}</span>`,Fs=(n,e,s,r,t)=>n==="edit"?`<span class="${s}">${Xt(r)}${t}${Xt(r)}</span>`:`<${e}>${t}</${e}>`;function zt(n,e,s){let r="",t=0;for(let a of n.matchAll(Yc)){let l=a.groups;if(r+=pt(n.slice(t,a.index)),t=a.index+a[0].length,l.code)r+=e==="edit"?`<span class="md-code">${Xt("`")}${pt(l.codeText)}${Xt("`")}</span>`:`<code>${pt(l.codeText)}</code>`;else if(l.wiki)r+=e==="edit"?`<span class="md-link">${pt(a[0])}</span>`:s?s({wiki:l.wiki+(l.wikiHash??""),alias:l.alias,raw:a[0]}):pt(l.alias??l.wiki);else if(l.label)r+=e==="edit"?`${Xt("[")}<span class="md-label">${zt(l.label,e)}</span>${Xt("](")}<span class="md-url">${pt(l.href)}</span>${Xt(")")}`:`<a href="${pt(l.href)}" target="_blank" rel="noopener noreferrer">${zt(l.label,e)}</a>`;else if(l.url)r+=e==="edit"?`<span class="md-url">${pt(l.url)}</span>`:s?s({url:l.url,raw:a[0]}):`<a href="${pt(l.url)}" target="_blank" rel="noopener noreferrer">${pt(l.url)}</a>`;else if(l.emoji)r+=Xc?.(l.emoji,e)??pt(l.emoji);else if(l.mention){let d=Jc?.(l.mention);r+=d?e==="edit"?`<span class="md-mention${d.me?" me":""}">${pt(a[0])}</span>`:`<span class="gsn-cm-mention${d.me?" me":""}" title="@${pt(l.mention)}">@${pt(d.name)}</span>`:pt(a[0])}else l.bi?r+=e==="edit"?`<span class="md-b md-i">${Xt("***")}${zt(l.biText,e,s)}${Xt("***")}</span>`:`<strong><em>${zt(l.biText,e,s)}</em></strong>`:l.b?r+=Fs(e,"strong","md-b","**",zt(l.bText,e,s)):l.u?r+=Fs(e,"u","md-u","__",zt(l.uText,e,s)):l.s?r+=Fs(e,"s","md-s","~~",zt(l.sText,e,s)):l.i?r+=Fs(e,"em","md-i","*",zt(l.iText,e,s)):l.i2&&(r+=Fs(e,"em","md-i","_",zt(l.i2Text,e,s)))}return r+pt(n.slice(t))}var Zu=/^(#{1,3}) (?=\\S)/,Qu=/^> ?/;function En(n,e,s){let r=Zu.exec(n);if(r){let a=r[1].length,l=zt(n.slice(r[0].length),e,s);return e==="edit"?`<span class="md-h md-h${a}">${Xt(r[0])}${l}</span>`:`<span class="md-h md-h${a}">${l}</span>`}let t=Qu.exec(n);if(t&&n.startsWith(">")){let a=zt(n.slice(t[0].length),e,s);return e==="edit"?`<span class="md-q">${Xt(t[0])}${a}</span>`:`<span class="md-q">${a}</span>`}return zt(n,e,s)}function Zc(n){return n.split(`\n`).map(e=>En(e,"edit")).join(`\n`)}var eg=/^\\s*[-*+]\\s+(.*)$/,tg=/^\\s*(\\d{1,9})[.)]\\s+(.*)$/,ng=/^[ \\t]*(`{3,}(?!`)|~{3,}(?!~))[ \\t]*([^\\r\\n]*)$/,Kc=n=>`\n  <svg class="${n?"md-copy-check":"md-copy-icon"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n    <path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" />\n    <path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" />\n    ${n?\'<path d="M11 14l2 2l4 -4" />\':""}\n  </svg>`,sg=\'<button type="button" class="md-code-toggle" data-cm="toggle-code" aria-expanded="true" aria-label="Collapse code"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6" /></svg></button>\',og=\'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></svg>\',rg=`<span class="md-code-actions"><button type="button" data-cm="download-code" aria-label="Download code">${og}</button><button type="button" data-cm="copy-code" aria-label="Copy code">${Kc(!1)}${Kc(!0)}</button><span class="md-copy-status" role="status"></span></span>`,ci=n=>{let e=ng.exec(n.trimEnd());if(!e||e[1][0]==="`"&&e[2].includes("`"))return null;let s=e[2].split(/\\s/,1)[0].toLowerCase();return{marker:e[1],language:s}},li=(n,e)=>{let s=n.trim();return s.length>=e.length&&s===e[0].repeat(s.length)};function Qc(n){let e=[],s=[],r="";for(let t of n.split(`\n`)){if(r)li(t,r)&&(r="");else if(t.trim())r=ci(t)?.marker??"";else{s.length&&e.push(s.join(`\n`)),s=[];continue}s.push(t)}return s.length&&e.push(s.join(`\n`)),e}function di(n){let e=[],s="";for(let r of n.split(`\n`)){if(s){li(r,s)&&(s="");continue}if(s=ci(r)?.marker??"",!s)for(let t of r.matchAll(Yc)){let a=t.groups;a.url||a.href?e.push(a.url||a.href):(a.biText||a.bText||a.uText||a.sText||a.iText||a.i2Text)&&e.push(...di(a.biText||a.bText||a.uText||a.sText||a.iText||a.i2Text))}}return e}function el(n,e){let s="",r=[],t=null,a=()=>{r.length&&(s+=`<p>${r.map(f=>`<span class="md-line">${En(f,"view",e)||"<br />"}</span>`).join("")}</p>`),r=[]},l=()=>{if(!t)return;let f=t.tag==="ol"&&t.start!==1?` start="${t.start}"`:"";s+=`<${t.tag}${f}>${t.items.map(b=>`<li>${En(b,"view",e)}</li>`).join("")}</${t.tag}>`,t=null},d=n.split(`\n`);for(let f=0;f<d.length;f++){let b=d[f],$=ci(b);if($){a(),l();let C=[];for(;++f<d.length&&!li(d[f],$.marker);)C.push(d[f]);let L=$.language?` data-code-language="${pt($.language)}"`:"";s+=`<figure class="md-code-block"><figcaption><span class="md-code-label">${sg}<span>${pt($.language||"Code")}</span></span>${rg}</figcaption><div class="md-code-fold"><div><pre class="md-pre"><code${L}>${pt(C.join(`\n`))}</code></pre></div></div></figure>`;continue}let w=eg.exec(b),x=w?null:tg.exec(b);if(w||x){a();let C=w?"ul":"ol";t?.tag!==C&&(l(),t={tag:C,items:[],start:x?Number(x[1]):1}),t.items.push(w?w[1]:x[2]);continue}if(t&&b.trim()&&/^\\s/.test(b)){t.items[t.items.length-1]+=" "+b.trim();continue}l(),r.push(b)}return a(),l(),s}function Bs(n,e){let s="",r=!1;for(let t of n.replace(/\\s+$/,"").split(`\n`)){let a=/^\\s*[-*+]\\s+(.*)$/.exec(t);if(a){r||(s+="<ul>"),r=!0,s+=`<li>${En(a[1],"view",e)}</li>`;continue}r&&(s+="</ul>"),r=!1,s+=`<span class="md-line">${En(t,"view",e)||"<br />"}</span>`}return s+(r?"</ul>":"")}var ig={bash:"sh",sh:"sh",shell:"sh",zsh:"zsh",fish:"fish",console:"sh",powershell:"ps1",ps1:"ps1",bat:"bat",cmd:"bat",js:"js",javascript:"js",mjs:"mjs",cjs:"cjs",jsx:"jsx",ts:"ts",typescript:"ts",tsx:"tsx",py:"py",python:"py",rb:"rb",ruby:"rb",php:"php",pl:"pl",perl:"pl",lua:"lua",go:"go",golang:"go",rs:"rs",rust:"rs",c:"c",h:"h",cpp:"cpp","c++":"cpp",cc:"cc",hpp:"hpp",cs:"cs",csharp:"cs",java:"java",kt:"kt",kotlin:"kt",swift:"swift",scala:"scala",dart:"dart",zig:"zig",nim:"nim",hs:"hs",haskell:"hs",ml:"ml",ocaml:"ml",ex:"ex",elixir:"ex",erl:"erl",erlang:"erl",clj:"clj",clojure:"clj",lisp:"lisp",scheme:"scm",r:"r",julia:"jl",jl:"jl",m:"m",matlab:"m",html:"html",xml:"xml",svg:"svg",css:"css",scss:"scss",sass:"sass",less:"less",vue:"vue",svelte:"svelte",astro:"astro",json:"json",jsonc:"jsonc",json5:"json5",yaml:"yaml",yml:"yml",toml:"toml",ini:"ini",csv:"csv",tsv:"tsv",sql:"sql",graphql:"graphql",gql:"graphql",proto:"proto",md:"md",markdown:"md",mdx:"mdx",tex:"tex",latex:"tex",rst:"rst",dockerfile:"Dockerfile",docker:"Dockerfile",makefile:"Makefile",make:"Makefile",nix:"nix",tf:"tf",terraform:"tf",hcl:"hcl",diff:"diff",patch:"patch",vim:"vim",asm:"asm",wasm:"wat",wat:"wat",sol:"sol",solidity:"sol",txt:"txt",text:"txt"};function tl(n){let e=(n??"").trim().toLowerCase().split(/[\\s{]/)[0]??"",s=ig[e]??"txt";return s==="Dockerfile"||s==="Makefile"?s:`snippet.${s}`}var Uo=n=>n.notice?n.at:ft(n.id),nl=50,mi=n=>!!n?.guest,ag=4,cg=250,lg=4,dg=6,mg=4e3,ug=30,ui=n=>({kind:"link",title:n.title,url:n.url,...n.og?{og:{title:n.og.title,description:n.og.description,site_name:n.og.site,...n.image?{image:n.image}:{}}}:{}}),sl=n=>Object.fromEntries(n.filter(e=>e.url&&e.og).map(e=>[e.url,{...ui(e).og,...e.color?{color:e.color}:{},...e.imageEmbedId?{image_embed_id:e.imageEmbedId}:{},...e.imageEmbedIndex!==void 0?{image_embed_index:e.imageEmbedIndex}:{}}]));function Fo(n,e){if(!Array.isArray(n?.embeds))return[];let s=n.embeds.filter(t=>t&&typeof t=="object").map((t,a)=>{let l=t.kind==="link"&&typeof t.url=="string"&&e&&Object.hasOwn(e,t.url)?e[t.url]:void 0,d=l&&typeof l=="object"?{...t,og:{...l,...t.og&&typeof t.og=="object"?t.og:{}}}:t,f=l,b=t.kind==="link"&&f&&(typeof f.image_embed_id=="string"?n.embeds.find(L=>L?.embed_id===f.image_embed_id):Number.isInteger(f.image_embed_index)?n.embeds[f.image_embed_index]:void 0),$=b?.kind==="upload"?b:void 0,w=$?.og?.image??d.og?.image,x=L=>typeof L=="string"&&L.trim()?L.trim():void 0,C=d.og&&typeof d.og=="object"?{title:x(d.og.title),description:x(d.og.description),site:x(d.og.site_name)}:void 0;return{color:typeof f?.color=="string"&&/^#[\\da-f]{6}$/i.test(f.color)?f.color:void 0,imageEmbedId:typeof $?.embed_id=="string"?$.embed_id:void 0,og:C&&(C.title||C.description)?C:void 0,output:typeof d.output=="string"?d.output:void 0,id:String(d.embed_id??a),kind:String(d.kind??""),title:typeof d.title=="string"?d.title:d.og?.title??"file",url:typeof d.url=="string"?d.url:void 0,image:w&&typeof w.url=="string"?{url:w.url,width:ft(w.width)||void 0,height:ft(w.height)||void 0,alt:w.alt}:void 0}}),r=new Set(s.filter(t=>t.kind==="link").map(t=>t.imageEmbedId));for(let t of s)t.kind==="upload"&&r.has(t.id)&&(t.previewImage=!0);return s}function gg(n){if(/^data:application\\/json[,;]/i.test(n))return!0;try{let e=new URL(n);if(e.protocol==="https:")return!0;let s=e.hostname.replace(/^\\[|\\]$/g,"");return e.protocol==="http:"&&(s==="localhost"||s.endsWith(".localhost")||s==="::1"||/^127\\./.test(s))}catch{return!1}}var gi="gsn-apron",Go="gsn-apron-recent",pg=12,fg="wss://graphsociety.org/ws";function ol(n,e){let s=Array.isArray(n.removed)?n.removed:[],r=typeof n.avatar=="string"&&n.avatar?n.avatar:s.includes("avatar")?void 0:e?.avatar,t=n.ext&&typeof n.ext=="object"?typeof n.ext.bio=="string"?n.ext.bio:void 0:s.includes("ext")?void 0:e?.bio,a=Array.isArray(n.roles)?n.roles.filter(l=>typeof l=="string"&&l!==""):e?.roles;return{avatar:r,bio:t,roles:a?.length?a:void 0}}var ft=n=>(typeof n=="string"||typeof n=="number")&&Number(n)||0;function Et(){try{let e=JSON.parse(localStorage.getItem(gi)??"null");if(e&&typeof e.url=="string"&&e.url)return{url:e.url,name:typeof e.name=="string"?e.name:"",...typeof e.token=="string"&&e.token?{token:e.token}:{}}}catch{}return{url:document.getElementById("gsn-app")?.dataset.gsnApron||fg,name:""}}function Gs(){try{let n=JSON.parse(localStorage.getItem(Go)??"[]");return Array.isArray(n)?n.filter(e=>e&&typeof e.url=="string"&&e.url).map(e=>({url:e.url,title:typeof e.title=="string"?e.title:"",avatar:typeof e.avatar=="string"?e.avatar:"",starred:e.starred===!0,at:ft(e.at),...typeof e.token=="string"&&e.token?{token:e.token}:{}})).sort((e,s)=>Number(s.starred)-Number(e.starred)||s.at-e.at):[]}catch{return[]}}function rl(n){let e=0,s=n.filter(r=>r.starred||++e<=pg);try{localStorage.setItem(Go,JSON.stringify(s))}catch{}}function Bo(n,e){let s=Gs(),r=s.find(a=>a.url===n),t={url:n,title:"",avatar:"",starred:!1,at:0,...r,...e};t.token||delete t.token,rl([t,...s.filter(a=>a.url!==n)].sort((a,l)=>Number(l.starred)-Number(a.starred)||l.at-a.at))}function il(n){rl(Gs().filter(e=>e.url!==n))}function Ws(n){try{n?localStorage.setItem(gi,JSON.stringify(n)):localStorage.removeItem(gi)}catch{}}var zs=n=>{let e=atob(n.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((n.length+3)%4));return Uint8Array.from(e,s=>s.charCodeAt(0)).buffer},ms=n=>{if(!n)return;let e="";for(let s of new Uint8Array(n))e+=String.fromCharCode(s);return btoa(e).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"")},Wo=()=>window.PublicKeyCredential;function hg(n){return Wo()?.parseCreationOptionsFromJSON?Wo().parseCreationOptionsFromJSON(n):{...n,challenge:zs(n.challenge),user:{...n.user,id:zs(n.user.id)},excludeCredentials:(n.excludeCredentials??[]).map(e=>({...e,id:zs(e.id)}))}}function bg(n){return Wo()?.parseRequestOptionsFromJSON?Wo().parseRequestOptionsFromJSON(n):{...n,challenge:zs(n.challenge),allowCredentials:(n.allowCredentials??[]).map(e=>({...e,id:zs(e.id)}))}}function yg(n){if(typeof n.toJSON=="function")return n.toJSON();let e=n.response,s={clientDataJSON:ms(e.clientDataJSON)};return"attestationObject"in e?(s.attestationObject=ms(e.attestationObject),s.transports=e.getTransports?.()??[]):(s.authenticatorData=ms(e.authenticatorData),s.signature=ms(e.signature),s.userHandle=ms(e.userHandle)),{id:n.id,rawId:ms(n.rawId),type:n.type,response:s,authenticatorAttachment:n.authenticatorAttachment??void 0,clientExtensionResults:n.getClientExtensionResults()}}function vg(n,e,s){let r=new URL(e).hostname,t=(s==="register"?n.rp?.id:n.rpId)||window.location.hostname;if(r!==t&&!r.endsWith(`.${t}`))throw new Error(`The server asked for passkeys of ${t}, which is not ${r}.`);return t}var pi=class{constructor(){de(this,"status","connecting");de(this,"error","");de(this,"server","");de(this,"me",null);de(this,"canWrite",!0);de(this,"passkeys",!1);de(this,"info",null);de(this,"signedInWith","");de(this,"permissionsExt",!1);de(this,"commands",!1);de(this,"activity",!1);de(this,"typers",new Map);de(this,"typingListeners",new Set);de(this,"typingTimer",0);de(this,"typingSent",{room:"",at:0});de(this,"emoji",new Map);de(this,"emojiExt",!1);de(this,"emojiCatalogStatus","unavailable");de(this,"emojiCatalog",null);de(this,"notices",0);de(this,"authed",!1);de(this,"rooms",new Map);de(this,"users",new Map);de(this,"messages",new Map);de(this,"loading",new Set);de(this,"loadingOlder",new Set);de(this,"pages",new Map);de(this,"deleted",new Map);de(this,"tallies",new Map);de(this,"tallyQueue",[]);de(this,"tallying",0);de(this,"placed",new Map);de(this,"memberEvents",new Map);de(this,"memberSeen",new Set);de(this,"threadsLoaded",new Set);de(this,"sealed",new Set);de(this,"loadingThreads",new Set);de(this,"listeners",new Set);de(this,"arrivals",new Set);de(this,"ws",null);de(this,"pending",new Map);de(this,"seq",0);de(this,"ping",0);de(this,"retry",0);de(this,"retryTimer",0);de(this,"config",null);de(this,"active","");de(this,"queued",!1)}subscribe(e){return this.listeners.add(e),()=>{this.listeners.delete(e)}}onTyping(e){return this.typingListeners.add(e),()=>{this.typingListeners.delete(e)}}typingIn(e){let s=Date.now();return[...this.typers.get(e)??[]].filter(([,r])=>r.until>s).map(([r,t])=>({id:r,name:t.name}))}typing(e,s){let r=this.ws;if(!this.activity||!this.canWrite||!r||r.readyState!==WebSocket.OPEN)return;let t=this.typingSent;if(t.room&&(!s||t.room!==e)&&(r.send(JSON.stringify({method:"activity",params:{room_id:t.room,typing:0}})),this.typingSent={room:"",at:0}),!s||!e)return;let a=Date.now();this.typingSent.room===e&&a-this.typingSent.at<mg||(r.send(JSON.stringify({method:"activity",params:{room_id:e,typing:dg}})),this.typingSent={room:e,at:a})}typingOnlyIn(e){this.typingSent.room&&this.typingSent.room!==e&&this.typing(e,!1)}activityFrame(e){if(e.typing===void 0)return;let s=String(e.from?.user_id??"");if(!s||s===this.me?.id)return;let r=String(e.room_id??"general"),t=Math.min(ug,ft(e.typing)),a=this.typers.get(r);if(t>0){a||this.typers.set(r,a=new Map);let l=typeof e.from?.name=="string"&&e.from.name?e.from.name:this.users.get(s)?.name??s;a.set(s,{name:l,until:Date.now()+t*1e3})}else if(!a?.delete(s))return;this.typingChanged()}stopTyper(e,s){this.typers.get(e)?.delete(s)&&this.typingChanged()}typingChanged(){let e=Date.now(),s=1/0;for(let[r,t]of this.typers){for(let[a,l]of t)l.until<=e?t.delete(a):s=Math.min(s,l.until);t.size||this.typers.delete(r)}clearTimeout(this.typingTimer),s<1/0&&(this.typingTimer=window.setTimeout(()=>this.typingChanged(),s-e+20)),this.typingListeners.forEach(r=>r())}onArrive(e){return this.arrivals.add(e),()=>{this.arrivals.delete(e)}}changed(){this.queued||(this.queued=!0,queueMicrotask(()=>{this.queued=!1,this.listeners.forEach(e=>e())}))}connect(e){this.disconnect(!1),this.config=e,Ws(e),this.server=e.url,this.rooms.clear(),this.messages.clear(),this.loading.clear(),this.loadingOlder.clear(),this.pages.clear(),this.deleted.clear(),this.placed.clear(),this.tallies.clear(),this.tallyQueue=[],this.memberEvents.clear(),this.memberSeen.clear(),this.threadsLoaded.clear(),this.sealed.clear(),this.me=null,this.active="",this.open()}disconnect(e=!0){clearTimeout(this.retryTimer),clearInterval(this.ping),this.config=null,this.emojiExt=!1,this.clearEmojiCatalog();let s=this.ws;this.ws=null,s?.close(),this.failPending("Disconnected"),e&&Ws(null),this.status="offline",this.error="",this.rooms.clear(),this.users.clear(),this.messages.clear(),this.loading.clear(),this.loadingOlder.clear(),this.pages.clear(),this.deleted.clear(),this.placed.clear(),this.tallies.clear(),this.tallyQueue=[],this.memberEvents.clear(),this.memberSeen.clear(),this.threadsLoaded.clear(),this.sealed.clear(),this.me=null,this.changed()}switchServer(e){let s=Et(),r=Gs().find(t=>t.url===e)?.token??(s.url===e?s.token:void 0);this.connect({url:e,name:this.me?.name??s.name,...r?{token:r}:{}})}ensure(){this.ws||this.config||this.connect(Et())}open(){let e=this.config;if(!e)return;let s;try{s=new WebSocket(e.url)}catch{this.status="offline",this.error=`Not a WebSocket URL: ${e.url}`,this.changed();return}this.ws=s,this.authed=!1,this.status="connecting",this.error="",this.changed(),s.onmessage=r=>{if(this.ws!==s)return;let t;try{t=JSON.parse(String(r.data))}catch{return}this.receive(t)},s.onclose=r=>{if(this.ws!==s)return;this.ws=null,clearInterval(this.ping),this.failPending("Connection closed"),this.typingSent={room:"",at:0},this.typers.size&&(this.typers.clear(),this.typingChanged()),this.status="offline",this.error||(this.error=r.reason||"The server closed the connection."),this.changed();let t=Math.min(3e4,1e3*2**this.retry++);this.retryTimer=window.setTimeout(()=>this.open(),t)},s.onerror=()=>{this.ws===s&&(this.error=`Could not reach ${e.url}`)}}failPending(e){for(let s of this.pending.values())s.reject(new Error(e));this.pending.clear()}call(e,s={}){let r=this.ws;if(!r||r.readyState!==WebSocket.OPEN)return Promise.reject(new Error("Not connected"));let t=`gsn-${Date.now().toString(36)}-${++this.seq}`;return new Promise((a,l)=>{this.pending.set(t,{resolve:a,reject:l}),r.send(JSON.stringify({method:e,id:t,params:s}))})}receive(e){if(e.id!==void 0&&!e.method){let r=this.pending.get(e.id);if(!r)return;if(this.pending.delete(e.id),e.error){let t=(e.error.code===-32001||e.error.code==="denied")&&/guest|sign in|read/i.test(e.error.message??"");t&&(this.canWrite=!1,this.changed()),r.reject(Object.assign(new Error(e.error.message),{guest:t}))}else r.resolve(e.result??{});return}let s=e.params??{};switch(e.method){case"server":return void this.signIn(s);case"room_update":return this.roomUpdate(s);case"message":return this.addMessages([s],!0);case"reactions":return this.addReactions([s]);case"activity":return this.activityFrame(s);case"user":for(let r of[s.you,s.new])r&&this.addUsers([r]);return s.you&&this.mergeYou(s.you),this.changed()}}async signIn(e){ft(e.apron)<10&&(this.error="This server speaks an older Apron protocol."),clearInterval(this.ping);let s=Math.max(5,ft(e.ping)||30)*1e3;this.ping=window.setInterval(()=>this.ws?.send(JSON.stringify({method:"ping"})),s);let r=d=>Array.isArray(d)?d.map(String):[],t=r(e.auth);this.info={title:typeof e.title=="string"?e.title:"",description:typeof e.description=="string"?e.description:"",welcome:typeof e.welcome=="string"?e.welcome:"",avatar:typeof e.avatar=="string"?e.avatar:"",auth:t,signup:Array.isArray(e.signup)?r(e.signup):t,apron:ft(e.apron)},this.config&&Bo(this.config.url,{title:this.info.title,avatar:this.info.avatar,at:Date.now(),token:this.config.token}),this.permissionsExt=r(e.capabilities).includes("ext:permissions"),this.commands=r(e.capabilities).includes("command"),this.emojiExt=r(e.capabilities).includes("ext:emoji"),this.activity=r(e.capabilities).includes("activity");let a=e.ext?.emoji?.catalog_url;if(this.emojiExt&&typeof a=="string"&&gg(a)?this.loadEmoji(a):this.clearEmojiCatalog(),this.passkeys=this.offers("webauthn"),this.authed)return this.changed();let l=this.config?.token;if(l&&t.includes("token"))try{return await this.afterAuth(await this.call("auth",this.named({scheme:"token",token:l})),"token")}catch{this.saveToken("")}if(!this.offers("guest")){this.status="offline",this.error="Sign in to this server: it does not offer guest access.",this.changed();return}try{await this.afterAuth(await this.call("auth",this.named({scheme:"guest"})),"guest")}catch(d){this.status="offline",this.error=d.message,this.changed()}}loadEmoji(e){if(e===this.emojiCatalog?.url)return;let s={url:e};this.emojiCatalog=s,this.emojiCatalogStatus="loading",this.changed(),fetch(e).then(r=>r.ok?r.json():Promise.reject(new Error(String(r.status)))).then(r=>{if(this.emojiCatalog!==s)return;if(!r||typeof r!="object"||Array.isArray(r))throw new Error("Invalid emoji catalog");let t=new Map;for(let[a,l]of Object.entries(r))!/^:[A-Za-z0-9_+-]+:$/.test(a)||typeof l?.url!="string"||t.set(a,{url:l.url,alt:typeof l.alt=="string"?l.alt:void 0,width:ft(l.width)||void 0,height:ft(l.height)||void 0,staticUrl:typeof l.static_url=="string"?l.static_url:void 0,category:typeof l.category=="string"?l.category:void 0,tags:Array.isArray(l.tags)?l.tags.map(String):[],hidden:l.hidden===!0});this.emoji=t,this.emojiCatalogStatus="ready",this.changed()}).catch(()=>{this.emojiCatalog===s&&(this.emojiCatalog=null,this.emojiCatalogStatus="error",this.changed())})}clearEmojiCatalog(){this.emojiCatalog=null,this.emojiCatalogStatus="unavailable",this.emoji.size&&(this.emoji=new Map)}offers(e){return!!this.info&&(this.info.auth.includes(e)||this.info.signup.includes(e))}named(e){let s=this.config?.name.trim();return s?{...e,name:s}:e}saveToken(e){if(!this.config)return;let{token:s,...r}=this.config;this.config=e?{...r,token:e}:r,Ws(this.config),Bo(this.config.url,{token:e,at:Date.now()})}async afterAuth(e,s){if(!e?.you)throw new Error("The server did not sign you in.");typeof e.token=="string"&&e.token&&this.saveToken(e.token),this.authed=!0,this.signedInWith=s,this.canWrite=!0;let r=e.you;this.me=null,this.addUsers([r]),this.mergeYou(r),this.rooms.clear(),this.messages.clear(),this.loading.clear(),this.loadingOlder.clear(),this.pages.clear(),this.deleted.clear(),this.placed.clear(),this.tallies.clear(),this.tallyQueue=[],this.memberEvents.clear(),this.memberSeen.clear(),this.threadsLoaded.clear(),this.sealed.clear();try{let t=await this.call("room_list",{members:!0});this.addUsers(t.users??[]),this.addRooms(t.joined??[],!0),this.addRooms(t.not_joined??[],!1),this.status="connected",this.error="",this.retry=0,this.rooms.has(this.active)&&this.load(this.active)}catch(t){this.status="offline",this.error=t.message}this.changed()}async signInToken(e){if(!this.offers("token"))throw new Error("This server does not take tokens.");let s=await this.call("auth",this.named({scheme:"token",token:e}));if(!s?.you)throw new Error("The server did not accept that token.");s.token||this.saveToken(e),await this.afterAuth(s,"token")}signInGuest(e){if(!this.config)return;let{token:s,...r}=this.config;this.connect({...r,name:e})}async signInPasskey(e,s=""){if(!this.passkeys)throw new Error("This server does not offer passkeys.");if(!window.PublicKeyCredential||!navigator.credentials)throw new Error("This browser cannot use passkeys here (they need https or localhost).");let r=await this.call("auth",{scheme:"webauthn",action:e,step:"begin",...e==="register"&&s.trim()?{name:s.trim()}:{}});if(typeof r?.challenge_id!="string"||!r.public_key)throw new Error("The server\'s passkey challenge was missing; try again.");let t=r.public_key,a=vg(t,this.server,e),l;try{l=e==="register"?await navigator.credentials.create({publicKey:hg(t)}):await navigator.credentials.get({publicKey:bg(t),mediation:"optional"})}catch(f){let b=f;if(b.name==="NotAllowedError")throw e==="register"?new Error("The passkey prompt was closed or timed out."):Object.assign(new Error(`No passkey for ${a} was used. If this key doesn\'t have one yet, create an account first.`),{code:"no-passkey"});let $=window.location.hostname;throw b.name==="SecurityError"&&$!==a&&!$.endsWith(`.${a}`)?new Error(`Passkeys for ${a} can\'t be used on ${$}. Sign in with a token from that server instead (try /invite-device there).`):new Error(b.message||"The passkey did not work.")}if(!l)throw new Error("No passkey was chosen.");let d=await this.call("auth",{scheme:"webauthn",action:e,step:"finish",challenge_id:r.challenge_id,credential:yg(l)});s.trim()&&this.config&&(this.config={...this.config,name:s.trim()},Ws(this.config)),await this.afterAuth(d,"webauthn")}addUsers(e){for(let s of e){if(!s?.user_id)continue;let r=String(s.user_id),t=this.users.get(r);this.users.set(r,{id:r,name:String(s.name??t?.name??r),status:typeof s.status=="string"?s.status:t?.status??"",...ol(s,t)})}}mergeYou(e){let s=this.me,r=String(e.user_id??s?.id??"");if(!r)return;e.ext&&typeof e.ext=="object"&&(this.canWrite=!this.permissionsExt||e.ext.permissions?.write!==!1),this.me={id:r,name:String(e.name??s?.name??r),status:typeof e.status=="string"?e.status:s?.status??"online",...ol(e,s??void 0)};let t=this.users.get(r);t&&this.users.set(r,{...t,name:this.me.name,avatar:this.me.avatar,bio:this.me.bio,roles:this.me.roles})}async updateProfile(e){let s={};e.name!==void 0&&(s.name=e.name),e.avatar!==void 0&&(s.avatar=e.avatar),e.status!==void 0&&(s.status=e.status),e.bio!==void 0&&(s.ext={bio:e.bio||null});let r=await this.call("me",s);r?.you&&this.mergeYou(r.you),e.name!==void 0&&this.config&&(this.config={...this.config,name:e.name},Ws(this.config)),this.changed()}addRooms(e,s){for(let r of e){if(!r?.room_id)continue;let t=String(r.room_id),a=this.rooms.get(t),l=a?.members??new Set;if(Array.isArray(r.members)){l.clear();for(let d of r.members)d?.user_id&&(l.add(String(d.user_id)),this.addUsers([d]))}this.rooms.set(t,{id:t,title:typeof r.title=="string"&&r.title.trim()?r.title:"Untitled",description:typeof r.description=="string"?r.description:"",parent:r.parent_room_id?String(r.parent_room_id):a?.parent,private:r.private===!0||!!a?.private,joined:s||!!a?.joined,latest:Math.max(ft(r.latest_log_id),a?.latest??0),unread:a?.unread??0,members:l,root:typeof r.ext?.gsn_root=="string"?r.ext.gsn_root:a?.root})}}addMemberEvents(e){for(let s of e){if(!s?.room_id||!Array.isArray(s.members))continue;let r=String(s.room_id),t=ft(s.log_id)||Date.now(),a=`${r}:${t}`;if(this.memberSeen.has(a))continue;this.memberSeen.add(a);let l={log:t,room:r,joined:[],left:[]};for(let f of s.members){let b=f?.user;if(!b?.user_id)continue;let $={id:String(b.user_id),name:String(b.name??b.user_id)};(f.joined?l.joined:l.left).push($)}if(!l.joined.length&&!l.left.length)continue;let d=this.memberEvents.get(r)??[];d.push(l),d.sort((f,b)=>f.log-b.log),this.memberEvents.set(r,d)}}roomUpdate(e){this.addUsers(e.users??[]),this.addRooms(e.joined??[],!0),this.addRooms(e.updated??[],!1);for(let s of e.left??[]){let r=this.rooms.get(String(s.room_id));r&&(r.joined=!1)}this.addMemberEvents(e.memberships??[]);for(let s of e.memberships??[]){let r=this.rooms.get(String(s.room_id));if(r)for(let t of s.members??[]){let a=t?.user?.user_id;a&&(this.addUsers([t.user]),t.joined?r.members.add(String(a)):r.members.delete(String(a)))}}this.changed()}addMessages(e,s){for(let r of e){if(r?.from?.user_id==="~private"&&!r.message_id){this.notice(String(r.room_id??this.active),typeof r.body?.text=="string"?r.body.text:"",r.from);continue}if(!r?.message_id||!r.room_id)continue;let t=String(r.room_id),a=String(r.message_id),l=ft(r.log_id)||ft(r.message_id),d=this.placed.get(a);if(d&&d.room!==t&&d.log>l)continue;(!d||d.log<=l)&&this.placed.set(a,{room:t,log:l});let f;for(let[G,I]of this.messages){if(G===t)continue;let ne=I.findIndex(S=>S.id===a);ne>=0&&(f=I.splice(ne,1)[0])}let b=!!f||!!r.prev_room_id&&String(r.prev_room_id)!==t,$=s&&!b;$&&r.from?.user_id&&this.stopTyper(t,String(r.from.user_id));let w=this.messages.get(t),x=this.rooms.get(t);x&&(x.latest=Math.max(x.latest,ft(r.log_id))),r.from&&this.addUsers([r.from]);let C=w?w.findIndex(G=>G.id===a):-1;if(r.deleted){this.deleted.set(a,Math.max(l,this.deleted.get(a)??0)),w&&C>=0&&w.splice(C,1);continue}if((this.deleted.get(a)??0)>l||w&&C>=0&&w[C].log>l)continue;let L=w&&C>=0?w[C]:f,W={id:a,room:t,from:{id:String(r.from?.user_id??""),name:String(r.from?.name??r.from?.user_id??"")},at:L?.at??(ft(r.message_id)||ft(r.log_id)),text:typeof r.body?.text=="string"?r.body.text:"",replyTo:r.reply_to?.message_id?String(r.reply_to.message_id):void 0,reactions:L?.reactions??new Map,embeds:Fo(r.body,r.ext?.gsn_link_previews),body:r.body&&typeof r.body=="object"?r.body:void 0,edited:L?L.edited||L.text!==(typeof r.body?.text=="string"?r.body.text:""):l>ft(r.message_id)&&!b&&!Fo(r.body).length,log:l,reactionLog:L?.reactionLog??new Map};if(!w){$&&x&&x.unread++,$&&this.arrivals.forEach(G=>G(W));continue}C>=0?w[C]=W:($&&this.arrivals.forEach(G=>G(W)),w.push(W),w.sort((G,I)=>Uo(G)-Uo(I)),$&&x&&t!==this.active&&W.from.id!==this.me?.id&&x.unread++)}this.changed()}addReactions(e){for(let s of e){for(let a of this.tallies.values())a.has(String(s.message_id))&&a.addReactions(s);let r=this.findMessage(String(s.message_id));if(!r)continue;let t=ft(s.log_id);for(let a of s.reactions??[]){let l=a?.from?.user_id;if(!l||(r.reactionLog.get(String(l))??0)>t)continue;r.reactionLog.set(String(l),t);let d=Array.isArray(a.emojis)?a.emojis.map(String):[];d.length?r.reactions.set(String(l),d):r.reactions.delete(String(l))}}this.changed()}findMessage(e){for(let s of this.messages.values()){let r=s.find(t=>t.id===e);if(r)return r}}get activeRoom(){return this.active}setActive(e){if(this.active=e,!e)return;let s=this.rooms.get(e);s&&s.unread&&(s.unread=0,this.changed()),this.messages.has(e)||this.load(e)}async loadThreads(e){if(!(this.status!=="connected"||this.threadsLoaded.has(e))){this.threadsLoaded.add(e),this.loadingThreads.add(e);try{let s=this.rooms.get(e);s&&!s.joined&&await this.joinOrRead(e);let r=await this.call("room_list",{parent_room_id:e,members:!0});this.addUsers(r.users??[]),this.addRooms(r.joined??[],!0),this.addRooms(r.not_joined??[],!1)}catch(s){mi(s)?this.sealed.add(e):(this.threadsLoaded.delete(e),this.error=s.message)}finally{this.loadingThreads.delete(e)}this.changed()}}loadTallies(e){if(this.status==="connected"){for(let s of e){let r=this.tallies.get(s)??new Oo(s);this.tallies.set(s,r),!(r.loading||r.latest&&r.latest>=(this.rooms.get(s)?.latest??0))&&(r.loading=!0,this.tallyQueue.push(s))}for(;this.tallying<ag&&this.tallyQueue.length;)this.readTally(this.tallyQueue.shift())}}async readTally(e){let s=this.tallies.get(e);if(!s)return;this.tallying++;let r=this.rooms.get(e)?.latest||1;try{for(let t=0;t<lg;t++){let a=await this.call("history",{room_id:e,after:String(s.last+1),limit:cg}),l=[...(a.memberships??[]).flatMap(d=>(d.members??[]).map(f=>f.user)),...(a.messages??[]).map(d=>d.from)];if(this.addUsers(l.filter(d=>d?.user_id&&!this.users.has(String(d.user_id)))),s.addPage(a),s.more=!!a.more,!a.more)break}}catch{}finally{s.latest=r,s.loading=!1,this.tallying--,this.tallyQueue.length&&this.readTally(this.tallyQueue.shift()),this.changed()}}async toggleVote(e,s){let r=this.tallies.get(e),t=r?.opening;if(!r||!t||!this.me)return;let a=this.me.id,{emojis:l,log:d}=r.reactionsBy(t.id,a),f=ri(l,dn(l)===s?0:s);await this.call("reactions",{message_id:t.id,emojis:f}),r.setReactions(t.id,a,f,d),this.changed()}async voteMessage(e,s){let r=this.findMessage(e);if(!r||!this.me)return;let t=this.me.id,a=r.reactions.get(t)??[],l=ri(a,dn(a)===s?0:s);await this.call("reactions",{message_id:e,emojis:l});let d=this.tallies.get(r.room);d?.setReactions(e,t,l,d.reactionsBy(e,t).log),this.changed()}addPage(e,s){this.addUsers((s.memberships??[]).flatMap(t=>(t.members??[]).map(a=>a.user))),this.addMemberEvents(s.memberships??[]),this.addMessages(s.messages??[],!1),this.addReactions(s.reactions??[]);let r=ft(s.first_log_id);this.pages.set(e,{before:r-1,more:!!s.more&&r>0})}frontier(e){let s=this.pages.get(e);return s?.more?s.before:0}hasOlder(e){return!!this.pages.get(e)?.more}async loadOlder(e){let s=this.pages.get(e);if(!(this.status!=="connected"||!s?.more||this.loadingOlder.has(e))){this.loadingOlder.add(e),this.changed();try{let r=await this.call("history",{room_id:e,before:String(s.before),limit:nl});this.pages.get(e)===s&&this.addPage(e,r)}catch(r){this.error=r.message}finally{this.loadingOlder.delete(e),this.changed()}}}async joinOrRead(e){let s=this.rooms.get(e);try{await this.call("room_join",{room_id:e}),s&&(s.joined=!0)}catch(r){if(!mi(r))throw r}}async load(e){if(!(this.status!=="connected"||this.loading.has(e)||this.sealed.has(e))){this.loading.add(e),this.changed();try{let s=this.rooms.get(e);s&&!s.joined&&await this.joinOrRead(e);let r=await this.call("history",{room_id:e,limit:nl});this.messages.set(e,[]),this.addPage(e,r)}catch(s){mi(s)?this.sealed.add(e):this.error=s.message}finally{this.loading.delete(e),this.changed()}}}notice(e,s,r){let t=this.messages.get(e);!t||!s||(t.push({id:`~private-${++this.notices}`,room:e,from:{id:"~private",name:String(r?.name??"Only you")},at:Date.now(),text:s,reactions:new Map,embeds:[],log:0,reactionLog:new Map,notice:!0}),t.sort((a,l)=>Uo(a)-Uo(l)),this.changed())}send(e,s,r,t=[],a=[]){return this.post("message",e,s,r,t,[],a)}command(e,s,r,t=[],a=[]){return this.post("command",e,s,r,t,a)}mentionsIn(e,s=[]){let r=e.replace(/```[\\s\\S]*?(```|$)|`[^`\\n]+`|https?:\\/\\/\\S+/g," ");return[...new Set([...s,...[...r.matchAll(Do)].map(t=>t[1]).filter(t=>this.users.has(t))])].slice(0,256)}async post(e,s,r,t,a=[],l=[],d=[]){let f=d.filter(L=>L.imageFile&&L.image),b=[...a,...f.map(L=>({file:L.imageFile,name:`Link preview.${L.imageFile.type.split("/")[1]||"png"}`}))];d=d.map(L=>{let W=f.indexOf(L);return W<0?L:{...L,imageEmbedIndex:a.length+W}});let $={text:r},w=this.mentionsIn(r,l);w.length&&($.mentions=w),(b.length||d.length)&&($.embeds=[...b.map(L=>({kind:"upload",title:L.name})),...d.map(ui)]);let x=s?{room_id:s,body:$}:{body:$};d.length&&(x.ext={gsn_link_previews:sl(d)}),t&&(x.reply_to={message_id:t});let C=await this.call(e,x);await this.writeFiles(b,C)}async writeFiles(e,s){let r=Array.isArray(s?.embeds)?s.embeds:[],t=[];if(await Promise.all(e.map(async(a,l)=>{let d=r[l]?.write_url;if(!d)return t.push(a.name);try{let f=await fetch(d,{method:"PUT",body:a.file,headers:a.file.type?{"Content-Type":a.file.type}:{}});f.ok||t.push(`${a.name} (${(await f.text()).trim()||f.status})`)}catch{t.push(a.name)}})),t.length)throw new Error(`Could not upload ${t.join(", ")}.`)}async toggleReaction(e,s){let r=this.findMessage(e),t=this.me;if(!r||!t)return!1;let a=r.reactions.get(t.id)??[],l=!a.includes(s),d=l?[...a,s]:a.filter(f=>f!==s);return await this.call("reactions",{message_id:e,emojis:d}),l}hasRole(e){return!!this.me?.roles?.includes(e)}get canModerate(){return this.hasRole("admin")||this.hasRole("moderator")}kick(e,s,r=""){let t=r.replace(/\\s+/g," ").trim();return this.command(e,`/kick @${s}${t?` ${t}`:""}`,void 0,[],[s])}async editMessage(e,s,r){let t=this.findMessage(e);if(!t||t.notice)return;let{mentions:a,og:l,...d}=t.body??{},f={...d,text:s},b=[];if(r){let C=Array.isArray(t.body?.embeds)?t.body.embeds:[];r=r.map(I=>({...I,imageEmbedId:t.embeds.find(ne=>ne.kind==="link"&&ne.url===I.url)?.imageEmbedId}));let L=new Set(t.embeds.filter(I=>I.previewImage).map(I=>I.id)),W=new Set(r.map(I=>I.imageEmbedId)),G=C.filter(I=>I.kind!=="link"&&(!L.has(I.embed_id)||W.has(I.embed_id)));r=r.map(I=>{if(I.imageEmbedId||!I.imageFile)return I;let ne=G.length+b.length;return b.push({file:I.imageFile,name:`Link preview.${I.imageFile.type.split("/")[1]||"png"}`}),{...I,imageEmbedIndex:ne}}),f.embeds=[...G,...b.map(I=>({kind:"upload",title:I.name})),...r.map(I=>{let ne=C.find(S=>S.kind==="link"&&S.url===I.url);return{...ui(I),...ne?.embed_id?{embed_id:ne.embed_id}:{}}})]}let $=this.mentionsIn(s);$.length&&(f.mentions=$);let w={message_id:e,room_id:t.room,body:f};r&&(w.ext={gsn_link_previews:r.length?sl(r):null}),t.replyTo&&(w.reply_to={message_id:t.replyTo});let x=await this.call("message",w);await this.writeFiles(b,x)}async moveMessage(e,s){let r=this.findMessage(e);if(!r||r.notice)throw new Error("That message is no longer here.");if(r.room===s)return;let{og:t,...a}=r.body??{text:r.text},l={message_id:e,room_id:s,body:a};r.replyTo&&(l.reply_to={message_id:r.replyTo}),await this.call("message",l)}async deleteMessage(e){let s=this.findMessage(e);!s||s.notice||await this.call("message",{message_id:e,room_id:s.room,deleted:!0})}setServerText(e,s){return this.command(this.active,`/server ${e}${s.trim()?` ${s.trim()}`:""}`)}setServerAvatar(e){return this.command(this.active,"/server avatar",void 0,e?[{file:e,name:e.name}]:[])}addEmoji(e,s){return this.command(this.active,`/emoji add ${e}`,void 0,[{file:s,name:s.name}])}removeEmoji(e){return this.command(this.active,`/emoji remove ${e}`)}async editRoom(e,s,r){await this.call("room_set",{room_id:e,title:s,description:r})}async leaveRoom(e){await this.call("room_leave",{room_id:e});let s=this.rooms.get(e);s&&(s.joined=!1),this.threadsLoaded.delete(e),this.changed()}async createRoom(e,s,r,t){let a={title:e};t&&(a.description=t),s&&(a.parent_room_id=s),s&&r&&(a.ext={gsn_root:r});let l=await this.call("room_set",a);return String(l.room_id)}},al="gsn-comms-mute";function cl(){try{return JSON.parse(localStorage.getItem(al)??"{}")??{}}catch{return{}}}function zo(n){let e=cl()[n]??0;return e===-1||e>Date.now()?e:0}function Ks(n){let e=g.rooms.get(n)?.parent;return!!zo(n)||!!e&&!!zo(e)}function fi(n,e){let s=cl(),r=Date.now();for(let[t,a]of Object.entries(s))a!==-1&&a<=r&&delete s[t];e?s[n]=e:delete s[n];try{localStorage.setItem(al,JSON.stringify(s))}catch{}}var g=new pi;var Ct=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),wg=\'<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\',$g={webauthn:"Passkey",token:"Token",guest:"Guest"},Ko=null;function us(){Ko?.close();let n=document.createElement("dialog");n.className="gsn-cm-settings gsn-cm-modal gsn-cm-signin",n.setAttribute("aria-labelledby","gsn-cm-signin-title"),Ko=n;let e=()=>["webauthn","token","guest"].filter(S=>!!g.info&&(g.info.auth.includes(S)||g.info.signup.includes(S))),s=()=>e().includes("webauthn"),r=()=>{let S=e();return S.length?S.includes("webauthn")?S:["webauthn",...S]:S},t="webauthn",a="login",l=!1,d="",f=!1,b={name:g.me?.name??Et().name,token:""},$=(()=>{try{return new URL(g.server||Et().url).host}catch{return g.server}})(),w=({url:S,wiki:O,alias:be})=>S?`<a href="${Ct(S)}" target="_blank" rel="noopener noreferrer">${Ct(S)}</a>`:Ct(be??O??""),x=()=>l?"Working\\u2026":t==="webauthn"?a==="login"?"Sign in with passkey":"Create account":t==="token"?"Sign in with token":"Continue as guest",C=()=>t==="webauthn"?a==="login"?`Each server has its own accounts: sign in with a passkey you saved for <code>${Ct($)}</code>.`:g.signedInWith==="guest"?"Saves a passkey for this account, so you keep this name and what you posted.":`Creates an account on <code>${Ct($)}</code> with a new passkey.`:t==="token"?"Paste a login token from this server, such as one from <code>/invite-device</code> in another client. It stays on this device.":g.canWrite?"No token needed; the server picks a guest identity.":"No token needed, but guests only read here: sign in with a passkey to post.",L=()=>{let S=g.info,O=r();O.length&&!O.includes(t)&&(t=O[0]);let be=t==="webauthn"&&!s(),X=S?.title||$;n.innerHTML=`\n      <header>\n        <h2 id="gsn-cm-signin-title">Sign in</h2>\n        <button type="button" class="gsn-cm-settings-x" data-si="close" aria-label="Close">${wg}</button>\n      </header>\n      <form class="gsn-cm-settings-body" data-si-form>\n        <div class="gsn-cm-si-server">\n          ${S?.avatar?`<img src="${Ct(S.avatar)}" alt="" />`:`<span class="gsn-cm-si-av">${Ct(X.slice(0,1).toUpperCase())}</span>`}\n          <div><b>${Ct(X)}</b><code>${Ct(g.server||Et().url)}</code></div>\n          <button type="button" class="gsn-cm-set-link" data-si="change">Change</button>\n        </div>\n        ${S?.description?`<div class="gsn-cm-si-desc">${Bs(S.description,w)}</div>`:""}\n        ${S?.welcome?`<div class="gsn-cm-si-welcome">${Bs(S.welcome,w)}</div>`:""}\n        ${O.length?`<p class="gsn-cm-si-label">Sign in with</p>\n        <div class="gsn-cm-si-tabs" role="tablist">${O.map(ye=>`<button type="button" role="tab" aria-selected="${ye===t}" data-si-scheme="${ye}"${ye==="webauthn"&&!s()?\' class="off" title="Not offered to this site"\':""}>${$g[ye]}</button>`).join("")}</div>\n        ${be?`<div class="gsn-cm-si-blocked">\n            <p><b>${Ct($)} doesn\\u2019t offer passkeys to this site.</b> A passkey belongs to its server\\u2019s own domain, and this server only accepts passkey sign-in from its own web client.</p>\n            <ol>\n              <li>Sign in with your passkey in ${Ct(X)}\\u2019s own web client.</li>\n              <li>Send <code>/invite-device</code> there to get a login token.</li>\n              <li>Paste it under <b>Token</b> here. This device keeps you signed in after that.</li>\n            </ol>\n          </div>`:t==="webauthn"?`<div class="gsn-cm-si-cards">\n            <button type="button" data-si-action="login" aria-pressed="${a==="login"}"><b>Sign in</b><small>I have a passkey</small></button>\n            ${S?.signup.includes("webauthn")?`<button type="button" data-si-action="register" aria-pressed="${a==="register"}"><b>Create account</b><small>${g.signedInWith==="guest"?"Keeps this name and history":"I\\u2019m new here"}</small></button>`:""}\n          </div>\n          ${a==="register"?`<label class="gsn-cm-si-field"><span>Display name</span><input type="text" name="name" maxlength="64" autocomplete="nickname" value="${Ct(b.name)}" /></label>`:""}`:t==="token"?`<label class="gsn-cm-si-field"><span>Token</span><input type="password" name="token" autocomplete="off" spellcheck="false" required value="${Ct(b.token)}" /></label>`:`<label class="gsn-cm-si-field"><span>Display name <em>optional</em></span><input type="text" name="name" maxlength="64" autocomplete="nickname" value="${Ct(b.name)}" /></label>`}\n        ${be?"":`<p class="gsn-cm-si-hint">${C()}</p>`}\n        ${d?`<p class="gsn-cm-set-note error" role="alert">${Ct(d)}${f&&S?.signup.includes("webauthn")&&a==="login"?\' <button type="button" class="gsn-cm-set-link" data-si-action="register">Create account</button>\':""}</p>`:""}\n        <div class="gsn-cm-si-foot">\n          <button type="button" class="gsn-cm-set-btn" data-si="close">Cancel</button>\n          ${be?\'<button type="button" class="gsn-cm-set-btn primary" data-si-scheme="token">Use a token</button>\':`<button type="submit" class="gsn-cm-set-btn primary" ${l||g.status!=="connected"?"disabled":""}>${x()}</button>`}\n        </div>`:`<p class="gsn-cm-set-note error">${g.status==="connected"?"This server offers no sign-in this site supports.":"Not connected to the server yet."}</p>`}\n      </form>`},W=async()=>{l=!0,d="",f=!1,L();try{t==="webauthn"?await g.signInPasskey(a,b.name):t==="token"?await g.signInToken(b.token.trim()):g.signInGuest(b.name.trim()),n.close()}catch(S){l=!1,d=S.message||"That did not work.",f=S.code==="no-passkey",L()}};n.addEventListener("click",S=>{if(S.target===n)return n.close();let O=S.target.closest("[data-si], [data-si-scheme], [data-si-action]");!O||l||(O.dataset.siScheme?(t=O.dataset.siScheme,d="",L()):O.dataset.siAction?(a=O.dataset.siAction,d="",L(),n.querySelector(\'input[name="name"]\')?.focus()):O.dataset.si==="close"?n.close():O.dataset.si==="change"&&(n.close(),Gn("profile")))}),n.addEventListener("input",S=>{let O=S.target;O.name==="name"?b.name=O.value:O.name==="token"&&(b.token=O.value)}),n.addEventListener("submit",S=>{S.preventDefault(),!(t==="webauthn"&&!s())&&(l||W())}),n.addEventListener("keydown",S=>{S.key==="Escape"&&S.stopPropagation()}),n.addEventListener("close",()=>{Ko===n&&(Ko=null),ne(),n.remove()});let G=()=>JSON.stringify([g.info,g.status,g.signedInWith]),I=G(),ne=g.subscribe(()=>{l||G()===I||(I=G(),L())});L(),(document.getElementById("gsn-app")??document.body).append(n),n.showModal(),n.querySelector(\'[aria-selected="true"], [type="submit"]\')?.focus()}var ll=()=>[["profile","Profile"],["notifications","Notifications"],["appearance","Appearance"],["history","History"],...g.emojiExt&&g.commands&&g.me?[["emoji","Emoji"]]:[],...g.hasRole("admin")&&g.commands?[["server","Server"]]:[]],dl=/^:[A-Za-z0-9_+-]{1,62}:$/,gs=250,Eg=65536,hi="gsn-comms-notify",ot=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),xg=n=>n.replace(/\\[\\[([^\\]|#]+)(?:#[^\\]|]*)?(?:\\|([^\\]]+))?\\]\\]/g,(e,s,r)=>r??s),Mg=n=>[...n].reduce((e,s)=>e*31+s.charCodeAt(0)>>>0,7),ul=[["online","Online"],["dnd","Do not disturb"],["invisible","Invisible"],["","No status"]];function gl(){if(g.status==="connecting")return{label:"Connecting\\u2026",dot:"connecting"};if(g.status!=="connected"||!g.me)return{label:"Offline",dot:"offline"};let n=g.me.status;return{label:ul.find(([s])=>s===n)?.[1]??"Online",dot:n==="online"?"connected":n==="dnd"?"dnd":"away"}}function hs(n,e=""){let s=`--cm-h:${Mg(n.id||n.name)%360}`;return n.avatar?`<span class="gsn-cm-av ${e}" style="${s}" aria-hidden="true"><img src="${ot(n.avatar)}" alt="" referrerpolicy="no-referrer" /></span>`:`<span class="gsn-cm-av ${e}" style="${s}" aria-hidden="true">${ot((n.name[0]??"?").toUpperCase())}</span>`}var ml={on:!1,mentions:!0,replies:!0,private:!0,joined:!1,pausedUntil:0};function ps(){try{return{...ml,...JSON.parse(localStorage.getItem(hi)??"{}")}}catch{return{...ml}}}function Vo(n){try{localStorage.setItem(hi,JSON.stringify(n))}catch{}}var pl=()=>typeof Notification<"u",kg=()=>`${(document.body.dataset.basepath??"").replace(/\\/$/,"")}/chat`;function fl(n,e,s){let r=new Notification(n,{body:e,tag:s});r.onclick=()=>{if(window.focus(),document.body.dataset.slug!=="chat"){let t=new URL(kg(),window.location.origin);window.spaNavigate?window.spaNavigate(t,!1):window.location.assign(t)}r.close()}}function Sg(n,e){let s=g.me;if(!s||n.from.id===s.id)return!1;let r=g.rooms.get(n.room),t=r?.parent?g.rooms.get(r.parent):r;if(e.joined&&(r?.joined||t?.joined)||e.private&&(r?.private||t?.private)||e.replies&&n.replyTo&&g.findMessage(n.replyTo)?.from.id===s.id)return!0;if(e.mentions){let a=s.name.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&");if(new RegExp(`(^|[^\\\\w])@?${a}(?![\\\\w])`,"i").test(n.text))return!0}return!1}g.onArrive(n=>{let e=ps();if(!e.on||!pl()||Notification.permission!=="granted"||e.pausedUntil>Date.now()||Ks(n.room)||g.me?.status==="dnd"||!document.hidden&&document.body.dataset.slug==="chat"&&g.activeRoom===n.room||!Sg(n,e))return;let s=g.rooms.get(n.room),r=g.users.get(n.from.id)?.name??n.from.name;fl(`${r}${s?` in ${s.title}`:""}`,xg(n.text).slice(0,200),n.id)});function Lg(){try{let n=localStorage.getItem("theme");if(n==="light"||n==="dark")return n}catch{}return"system"}function Tg(n){let e=n==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":n;try{n==="system"?localStorage.removeItem("theme"):localStorage.setItem("theme",n)}catch{}document.documentElement.setAttribute("saved-theme",e),document.dispatchEvent(new CustomEvent("themechange",{detail:{theme:e}}))}async function Cg(n){let e=URL.createObjectURL(n);try{let s=new Image;s.src=e,await s.decode();for(let[r,t]of[[160,.86],[128,.8],[96,.72],[64,.65]]){let a=document.createElement("canvas");a.width=a.height=r;let l=a.getContext("2d"),d=Math.min(s.naturalWidth,s.naturalHeight);l.drawImage(s,(s.naturalWidth-d)/2,(s.naturalHeight-d)/2,d,d,0,0,r,r);let f=a.toDataURL("image/webp",t);if(f.startsWith("data:image/webp")||(f=a.toDataURL("image/jpeg",t)),f.length<=Eg)return f}throw new Error("That image is too large even when shrunk.")}finally{URL.revokeObjectURL(e)}}var fs=null;function hl(){fs?.close()}function Gn(n="profile"){ll().some(([N])=>N===n)||(n="profile"),fs&&fs.close();let e=document.getElementById("gsn-app")??document.body,s=document.createElement("dialog");s.className="gsn-cm-settings",s.setAttribute("aria-labelledby","gsn-cm-settings-title"),fs=s;let r=g.me,t={name:r?.name??"",bio:r?.bio??"",avatar:r?.avatar??""},a="",l=!1,d=!1,f=n,b={title:g.info?.title??"",description:g.info?.description??"",avatar:null,preview:""},$=N=>{b.preview&&URL.revokeObjectURL(b.preview),b.avatar=N,b.preview=N?URL.createObjectURL(N):""},w={name:"",file:null,filter:""},x=()=>{s.innerHTML=`\n      <header>\n        <h2 id="gsn-cm-settings-title">Preferences</h2>\n        <button type="button" class="gsn-cm-settings-x" data-set="close" aria-label="Close">\n          <svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\n        </button>\n      </header>\n      <div class="gsn-cm-settings-grid">\n        <nav aria-label="Preferences">${ll().map(([N,M])=>`<button type="button" data-set-section="${N}" aria-current="${N===f?"page":"false"}">${M}</button>`).join("")}</nav>\n        <div class="gsn-cm-settings-body">${be()}</div>\n      </div>`},C=()=>{let M=s.querySelector(".gsn-cm-settings-body")?.scrollTop??0,D=document.activeElement,A=D&&s.contains(D)?["setInput","set","setSection","setCheck"].filter(z=>D.dataset[z]).map(z=>`[data-${z.replace(/[A-Z]/g,fe=>"-"+fe.toLowerCase())}="${D.dataset[z]}"]`)[0]:void 0;x();let Q=s.querySelector(".gsn-cm-settings-body");Q&&(Q.scrollTop=M),((A?s.querySelector(A):null)??s).focus()},L=(N,M,D,A="")=>`<section class="gsn-cm-set-row"><div><h3>${N}</h3><p>${M}</p>${A}</div><div class="gsn-cm-set-ctl">${D}</div></section>`,W=()=>{let N=g.status==="connected"&&g.me,M=g.me,D=(()=>{try{return new URL(g.server||Et().url).host}catch{return g.server}})(),A=!!M&&(t.name!==M.name||t.bio!==(M.bio??"")||t.avatar!==(M.avatar??"")),Q=M?.status??"online",T=L("Status","Others see you online, idle or offline as you come and go. Do not disturb also silences notifications here.",`<span class="gsn-cm-dot ${Q==="online"?"connected":Q==="dnd"?"dnd":"away"}"></span>\n       <select data-set-input="status" aria-label="Status" ${N?"":"disabled"}>${ul.map(([Te,Ze])=>`<option value="${Te}" ${Te===Q?"selected":""}>${Ze}</option>`).join("")}</select>`),z={id:M?.id??"",name:t.name||M?.name||"?",avatar:t.avatar||void 0},fe=`\n      <section class="gsn-cm-set-profile">\n        <div class="gsn-cm-set-avatar">\n          <label class="gsn-cm-set-upload" title="Upload an image">\n            ${hs(z,"huge")}\n            <span>Upload</span>\n            <input type="file" accept="image/*" data-set-input="avatar-file" ${N?"":"disabled"} />\n          </label>\n          ${t.avatar?\'<button type="button" class="gsn-cm-set-link" data-set="avatar-remove">Remove</button>\':""}\n        </div>\n        <div class="gsn-cm-set-fields">\n          <label><span>Display name</span>\n            <input type="text" maxlength="40" data-set-input="name" value="${ot(t.name)}" ${N?"":"disabled"} /></label>\n          ${M?`<p class="gsn-cm-set-hint">User ID assigned by server: <code>@${ot(M.id)}</code></p>`:""}\n          <label><span>Bio <em class="${t.bio.length>gs?"over":""}">${t.bio.length}/${gs}</em></span>\n            <textarea rows="4" data-set-input="bio" ${N?"":"disabled"}>${ot(t.bio)}</textarea></label>\n          <div class="gsn-cm-set-actions">\n            <button type="button" class="gsn-cm-set-btn primary" data-set="save" ${!N||!A||d||t.bio.length>gs?"disabled":""}>${d?"Saving\\u2026":"Save profile"}</button>\n            ${A?\'<button type="button" class="gsn-cm-set-btn" data-set="revert">Revert</button>\':""}\n            ${a?`<p class="gsn-cm-set-note ${l?"error":""}" role="status">${ot(a)}</p>`:""}\n          </div>\n        </div>\n      </section>`,ge=L("Sign-in",N?g.signedInWith==="guest"?`You\'re a guest on ${ot(D)}. Guests get a new user ID each time they connect; your display name is kept on this device.`:`Signed in to ${ot(D)} with a ${g.signedInWith==="webauthn"?"passkey":"token"}. This device keeps a token to sign you back in.`:"Not connected. Connect to an Apron server to sign in.",N?`<button type="button" class="gsn-cm-set-btn" data-set="signin">${g.signedInWith==="guest"?"Sign in\\u2026":"Switch\\u2026"}</button>${g.signedInWith!=="guest"?\'<button type="button" class="gsn-cm-set-btn" data-set="signout">Sign out</button>\':""}`:""),pe=`\n      <section class="gsn-cm-set-row stack">\n        <div><h3>Server</h3><p>The Apron server this workspace connects to.</p></div>\n        <form class="gsn-cm-set-server" data-set-form="server">\n          <input type="url" name="server" required placeholder="wss://chat.example.org/ws" value="${ot(g.server||Et().url)}" aria-label="Server URL" />\n          <button type="submit" class="gsn-cm-set-btn">${g.status==="connected"?"Reconnect":"Connect"}</button>\n          ${g.status!=="offline"?\'<button type="button" class="gsn-cm-set-btn" data-set="disconnect">Disconnect</button>\':""}\n        </form>\n        ${g.error&&g.status!=="connected"?`<p class="gsn-cm-set-note error">${ot(g.error)}</p>`:""}\n      </section>`;return T+fe+ge+pe},G=()=>{let N=ps();if(!pl())return L("Notifications","This browser does not support notifications.","");let M=Notification.permission,D=N.pausedUntil>Date.now(),A=M==="denied"?`<p class="gsn-cm-set-state error">Blocked in this browser\'s site settings.</p>`:N.on&&M==="granted"?\'<p class="gsn-cm-set-state ok">On while this site is open in a tab.</p>\':\'<p class="gsn-cm-set-state">Off.</p>\',Q=`<button type="button" role="switch" class="gsn-cm-switch" data-set="notify-toggle" aria-checked="${N.on&&M==="granted"}" aria-label="Notifications" ${M==="denied"?"disabled":""}><span></span></button>`,T=(fe,ge)=>`<label class="gsn-cm-set-check"><input type="checkbox" data-set-check="${fe}" ${N[fe]?"checked":""} /><span>${ge}</span></label>`,z=D?new Date(N.pausedUntil).toLocaleString([],{weekday:"short",hour:"numeric",minute:"2-digit"}):"";return L("Notifications","",Q,`${A}${N.on&&M==="granted"?\'<button type="button" class="gsn-cm-set-link" data-set="notify-test">Send a test notification</button>\':""}`)+L("Pause notifications",D?`Paused until ${ot(z)}.`:"Silence notifications on this device for a while.",D?\'<button type="button" class="gsn-cm-set-btn" data-set="notify-resume">Resume</button>\':`<select data-set-input="pause" aria-label="Pause notifications">\n              <option value="">Pause\\u2026</option>\n              <option value="60">For 1 hour</option>\n              <option value="480">For 8 hours</option>\n              <option value="tomorrow">Until tomorrow</option>\n            </select>`)+`<section class="gsn-cm-set-row stack">\n        <div><h3>Notify me about</h3></div>\n        <div class="gsn-cm-set-checks">\n          ${T("mentions","Mentions of my name")}\n          ${T("replies","Replies to my messages")}\n          ${T("private","All messages in private rooms")}\n          ${T("joined","All messages in joined rooms")}\n        </div>\n        <p class="gsn-cm-set-hint">Messages in the room you\'re looking at don\'t notify.</p>\n      </section>`},I=()=>{let N=Lg();return L("Mode","System follows your operating system\'s light or dark preference.",`<select data-set-input="mode" aria-label="Mode">${[["system","System"],["light","Light"],["dark","Dark"]].map(([M,D])=>`<option value="${M}" ${M===N?"selected":""}>${D}</option>`).join("")}</select>`)},ne=()=>{let N=[...g.messages.values()].reduce((M,D)=>M+D.length,0);return L("Export chats",`Saves what this page has loaded (${N} message${N===1?"":"s"}) as a .jsonl file.`,`<button type="button" class="gsn-cm-set-btn" data-set="export" ${N?"":"disabled"}>Export</button>`,\'<label class="gsn-cm-set-check plain"><input type="checkbox" data-set-input="export-private" /><span>Include private rooms</span></label>\')+L("Forget this device","Clears the saved server and display name, and notification settings.",\'<button type="button" class="gsn-cm-set-btn" data-set="forget">Forget</button>\')},S=()=>{let N=g.status==="connected"&&g.hasRole("admin"),M=g.info,D=b.preview||M?.avatar||"",A=b.title.trim()!==(M?.title??""),Q=b.description.trim()!==(M?.description??"").trim();return`\n      <p class="gsn-cm-set-hint">As an admin you set how this server presents itself to every client. Clearing a value falls back to the one aprond was started with.</p>\n      <section class="gsn-cm-set-profile">\n        <div class="gsn-cm-set-avatar">\n          <label class="gsn-cm-set-upload" title="Upload an image (at least 256 pixels square)">\n            <span class="gsn-cm-av huge" style="--cm-h:210" aria-hidden="true">${/^(https?:|data:image\\/|blob:)/.test(D)?`<img src="${ot(D)}" alt="" referrerpolicy="no-referrer" />`:ot(((M?.title||"?").trim()[0]??"?").toUpperCase())}</span>\n            <span>Upload</span>\n            <input type="file" accept="image/*" data-set-input="server-avatar" ${N?"":"disabled"} />\n          </label>\n          ${b.avatar?`<button type="button" class="gsn-cm-set-link" data-set="server-avatar-save" ${d?"disabled":""}>Use this image</button>\n                 <button type="button" class="gsn-cm-set-link" data-set="server-avatar-revert">Cancel</button>`:M?.avatar?`<button type="button" class="gsn-cm-set-link" data-set="server-avatar-clear" ${d||!N?"disabled":""}>Remove</button>`:""}\n        </div>\n        <div class="gsn-cm-set-fields">\n          <label><span>Title</span>\n            <input type="text" maxlength="64" data-set-input="server-title" value="${ot(b.title)}" ${N?"":"disabled"} /></label>\n          <label><span>Description <em>Markdown</em></span>\n            <textarea rows="5" maxlength="500" data-set-input="server-description" ${N?"":"disabled"}>${ot(b.description)}</textarea></label>\n          <div class="gsn-cm-set-actions">\n            <button type="button" class="gsn-cm-set-btn primary" data-set="server-save" ${!N||d||!A&&!Q?"disabled":""}>${d?"Saving\\u2026":"Save server"}</button>\n            ${A||Q?\'<button type="button" class="gsn-cm-set-btn" data-set="server-revert">Revert</button>\':""}\n            ${a?`<p class="gsn-cm-set-note ${l?"error":""}" role="status">${ot(a)}</p>`:""}\n          </div>\n        </div>\n      </section>`},O=()=>{let N=g.status==="connected"&&!!g.me,M=g.hasRole("admin"),D=w.name?`:${w.name.replace(/^:|:$/g,"")}:`:"",A=!!D&&g.emoji.has(D),Q=dl.test(D),T=w.filter.trim().toLowerCase(),z=[...g.emoji.entries()].sort(([Te],[Ze])=>Te.localeCompare(Ze)),fe=T?z.filter(([Te])=>Te.includes(T)):z,ge=`\n      <section class="gsn-cm-set-row stack">\n        <div><h3>${A?"Replace an emoji":"Add an emoji"}</h3>\n          <p>${M?"As an admin you can replace or remove any custom emoji.":"You can replace emoji you added. Only admins remove them."}</p></div>\n        <form class="gsn-cm-set-emoji-add" data-set-form="emoji">\n          <label class="gsn-cm-set-btn gsn-cm-set-file">${w.file?ot(w.file.name):"Choose image\\u2026"}\n            <input type="file" accept="image/*" data-set-input="emoji-file" ${N?"":"disabled"} /></label>\n          <input type="text" name="emoji-name" data-set-input="emoji-name" placeholder=":name:" spellcheck="false" autocomplete="off" maxlength="64" value="${ot(w.name)}" aria-label="Emoji name" ${N?"":"disabled"} />\n          <button type="submit" class="gsn-cm-set-btn primary" ${!N||d||!w.file||!Q?"disabled":""}>${d?"Uploading\\u2026":A?"Replace":"Add"}</button>\n        </form>\n        ${D&&!Q?\'<p class="gsn-cm-set-hint">A name is letters, digits, _, + and -, at most 62 characters.</p>\':""}\n        ${a?`<p class="gsn-cm-set-note ${l?"error":""}" role="status">${ot(a)}</p>`:""}\n      </section>`,pe=z.length?`<section class="gsn-cm-set-row stack">\n          <div><h3>On this server <span class="gsn-cm-sub">/ ${z.length}</span></h3></div>\n          ${z.length>12?`<input type="search" class="gsn-cm-set-emoji-filter" data-set-input="emoji-filter" placeholder="Filter\\u2026" value="${ot(w.filter)}" aria-label="Filter emoji" />`:""}\n          <ul class="gsn-cm-set-emoji">${fe.map(([Te,Ze])=>`<li>\n                <img src="${ot(Ze.url)}" alt="${ot(Ze.alt??Te)}" loading="lazy" referrerpolicy="no-referrer" />\n                <code>${ot(Te)}</code>\n                <button type="button" class="gsn-cm-set-link" data-set="emoji-replace" data-key="${ot(Te)}" ${N?"":"disabled"}>Replace</button>\n                ${M?`<button type="button" class="gsn-cm-set-link danger" data-set="emoji-remove" data-key="${ot(Te)}" ${N&&!d?"":"disabled"}>Remove</button>`:""}\n              </li>`).join("")}</ul>\n          ${T&&!fe.length?\'<p class="gsn-cm-set-hint">No emoji match.</p>\':""}\n        </section>`:\'<p class="gsn-cm-set-hint">No custom emoji yet.</p>\';return ge+pe},be=()=>f==="profile"?W():f==="notifications"?G():f==="appearance"?I():f==="emoji"?O():f==="server"?S():ne(),X=async(N,M)=>{d=!0,a="",C();try{await N(),d=!1,ye(M)}catch(D){d=!1,ye(D.message||"The server refused that.",!0)}},ye=(N,M=!1)=>{a=N,l=M,C()},Le=()=>{let N=s.querySelector(\'[data-set-input="export-private"]\')?.checked,M=[];for(let[Q,T]of g.messages){let z=g.rooms.get(Q),fe=z?.parent?g.rooms.get(z.parent):z;if(!(!N&&(z?.private||fe?.private)))for(let ge of T)M.push(JSON.stringify({room_id:Q,room:z?.title??"",parent_room_id:z?.parent??null,message_id:ge.id,at:new Date(ge.at).toISOString(),from:{user_id:ge.from.id,name:g.users.get(ge.from.id)?.name??ge.from.name},text:ge.text,reply_to:ge.replyTo??null,reactions:Object.fromEntries(ge.reactions)}))}let D=new Blob([M.join(`\n`)+`\n`],{type:"application/jsonl"}),A=document.createElement("a");A.href=URL.createObjectURL(D),A.download=`graphsociety-comms-${new Date().toISOString().slice(0,10)}.jsonl`,A.click(),setTimeout(()=>URL.revokeObjectURL(A.href),1e3)};s.tabIndex=-1,s.addEventListener("click",async N=>{if(N.target===s)return s.close();let M=N.target.closest("[data-set], [data-set-section]");if(!M||M.disabled)return;if(M.dataset.setSection){f=M.dataset.setSection,a="",x();return}let D=g.me;switch(M.dataset.set){case"close":return s.close();case"avatar-remove":return t.avatar="",C();case"revert":return t.name=D?.name??"",t.bio=D?.bio??"",t.avatar=D?.avatar??"",a="",C();case"save":{if(!D)return;let A={};t.name.trim()!==D.name&&(A.name=t.name.trim()),t.bio!==(D.bio??"")&&(A.bio=t.bio),t.avatar!==(D.avatar??"")&&(A.avatar=t.avatar),d=!0,C();try{await g.updateProfile(A),d=!1;let Q=g.me;t.name=Q?.name??t.name,t.bio=Q?.bio??"",t.avatar=Q?.avatar??"",ye("Saved.")}catch(Q){d=!1,ye(Q.message||"The server refused that.",!0)}return}case"disconnect":return g.disconnect(!1),C();case"signin":s.close(),us();return;case"signout":return g.signInGuest(g.me?.name??Et().name),C();case"notify-toggle":{let A=ps();if(A.on&&Notification.permission==="granted")A.on=!1;else{let Q=Notification.permission==="default"?await Notification.requestPermission():Notification.permission;A.on=Q==="granted"}return Vo(A),C()}case"notify-test":fl("Graph Society","Notifications are on.");return;case"notify-resume":{let A=ps();return A.pausedUntil=0,Vo(A),C()}case"server-save":{let A=g.info,Q=b.title.trim(),T=b.description.trim();return X(async()=>{Q!==(A?.title??"")&&await g.setServerText("title",Q),T!==(A?.description??"").trim()&&await g.setServerText("description",T),b.title=g.info?.title??Q,b.description=g.info?.description??T},"Saved. Every client now shows the change.")}case"server-revert":return b.title=g.info?.title??"",b.description=g.info?.description??"",a="",C();case"server-avatar-save":{let A=b.avatar;return A?X(async()=>{await g.setServerAvatar(A),$(null)},"Avatar uploaded."):void 0}case"server-avatar-revert":return $(null),C();case"server-avatar-clear":return X(()=>g.setServerAvatar(),"Avatar removed.");case"emoji-replace":w.name=M.dataset.key??"",a="",C(),s.querySelector(\'[data-set-input="emoji-file"]\')?.click();return;case"emoji-remove":{let A=M.dataset.key??"";return!A||!window.confirm(`Remove ${A} from this server? Messages that use it will show the text instead.`)?void 0:X(()=>g.removeEmoji(A),`Removed ${A}.`)}case"export":return Le();case"forget":try{localStorage.removeItem("gsn-apron"),localStorage.removeItem(Go),localStorage.removeItem(hi)}catch{}return ye("Forgotten on this device.")}}),s.addEventListener("input",N=>{let M=N.target,D=M.dataset.setInput;if(D==="name")t.name=M.value;else if(D==="bio"){t.bio=M.value;let A=s.querySelector(".gsn-cm-set-fields em");A&&(A.textContent=`${t.bio.length}/${gs}`,A.classList.toggle("over",t.bio.length>gs))}if(D==="server-title"||D==="server-description"){D==="server-title"?b.title=M.value:b.description=M.value;let A=g.info,Q=b.title.trim()!==(A?.title??"")||b.description.trim()!==(A?.description??"").trim(),T=s.querySelector(\'[data-set="server-save"]\');T&&(T.disabled=!Q||d);return}if(D==="emoji-name"||D==="emoji-filter"){D==="emoji-name"?w.name=M.value.trim():w.filter=M.value;let A=M.selectionStart??M.value.length;C(),s.querySelector(`[data-set-input="${D}"]`)?.setSelectionRange(A,A);return}if(D==="name"||D==="bio"){let A=g.me,Q=s.querySelector(\'[data-set="save"]\'),T=!!A&&(t.name!==A.name||t.bio!==(A.bio??"")||t.avatar!==(A.avatar??""));Q&&(Q.disabled=!T||d||t.bio.length>gs)}}),s.addEventListener("change",async N=>{let M=N.target,D=M.dataset.setInput,A=M.dataset.setCheck;if(A){let Q=ps();Q[A]=M.checked,Vo(Q)}else if(D==="status")try{await g.updateProfile({status:M.value}),C()}catch(Q){ye(Q.message,!0)}else if(D==="avatar-file"){let Q=M.files?.[0];if(!Q)return;try{t.avatar=await Cg(Q),a="",C()}catch(T){ye(T.message||"Could not read that image.",!0)}}else if(D==="server-avatar")$(M.files?.[0]??null),a="",C();else if(D==="emoji-file"){let Q=M.files?.[0]??null;w.file=Q,Q&&!w.name&&(w.name=`:${Q.name.replace(/\\.[^.]+$/,"").toLowerCase().replace(/[^a-z0-9_+-]+/g,"_").slice(0,62)}:`),a="",C()}else if(D==="mode")Tg(M.value);else if(D==="pause"){let Q=ps();if(M.value==="tomorrow"){let T=new Date;T.setDate(T.getDate()+1),T.setHours(8,0,0,0),Q.pausedUntil=T.getTime()}else M.value&&(Q.pausedUntil=Date.now()+Number(M.value)*6e4);Vo(Q),C()}}),s.addEventListener("submit",N=>{if(N.target.closest(\'[data-set-form="emoji"]\')){N.preventDefault();let Q=`:${w.name.replace(/^:|:$/g,"")}:`,T=w.file;if(!T||!dl.test(Q))return;let z=g.emoji.has(Q);X(async()=>{await g.addEmoji(Q,T),w.name="",w.file=null},`${z?"Replaced":"Added"} ${Q}. It shows once the server publishes its catalog.`);return}let M=N.target.closest(\'[data-set-form="server"]\');if(!M)return;N.preventDefault();let D=M.elements.namedItem("server").value.trim();if(!D)return;let A=Et();g.connect({url:D,name:g.me?.name??A.name,...A.url===D&&A.token?{token:A.token}:{}}),C()}),s.addEventListener("keydown",N=>{N.key==="Escape"&&N.stopPropagation()});let Me=g.subscribe(()=>{if(!s.open)return;!(s.contains(document.activeElement)&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))&&!d&&C()});s.addEventListener("close",()=>{$(null),Me(),s.remove(),fs===s&&(fs=null)}),x(),e.append(s),s.showModal(),s.querySelector(`[data-set-section="${f}"]`)?.focus()}var ut=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),Vs=n=>`<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true">${n}</svg>`,bs={chevron:Vs(\'<path d="M6 9l6 6 6-6"/>\'),copy:Vs(\'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>\'),check:Vs(\'<path d="M5 12.5l4.5 4.5L19 7.5"/>\'),star:Vs(\'<path d="M12 3.8l2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z"/>\'),close:Vs(\'<path d="M6 6l12 12M18 6L6 18"/>\')},Xo=n=>{try{return new URL(n).host}catch{return n}},vl=(n,e,s="")=>`<span class="gsn-cm-srv-av ${s}" aria-hidden="true">${/^(https?:|data:image\\/)/.test(e)?`<img src="${ut(e)}" alt="" referrerpolicy="no-referrer" />`:ut((n.trim()[0]??"?").toUpperCase())}</span>`,Rg=({url:n,wiki:e,alias:s})=>n?`<a href="${ut(n)}" target="_blank" rel="noopener noreferrer">${ut(s??n)}</a>`:ut(s??e??""),Kn=()=>g.server||Et().url,bl=()=>g.info?.title||Xo(Kn()),yl=()=>g.status==="connected"?{label:"Connected",dot:"connected"}:g.status==="connecting"?{label:"Connecting\\u2026",dot:"connecting"}:{label:"Offline",dot:"offline"};function wl(n){let e=document.createElement("button");e.type="button",e.className="gsn-cm-srv",e.setAttribute("aria-haspopup","dialog"),e.setAttribute("aria-expanded","false"),n.replaceChildren(e);let s=null,r=null,t=0,a="",l="",d=()=>{let S=Xo(Kn()),{label:O,dot:be}=yl(),X=`\n      <span class="gsn-cm-srv-text">\n        <span class="gsn-cm-srv-name">Graph Society</span>\n        <span class="gsn-cm-srv-host">\n          <span class="gsn-cm-dot ${be}" aria-hidden="true"></span>\n          <span class="gsn-cm-srv-host-name">${ut(S)}</span>\n        </span>\n      </span>\n      ${bs.chevron}`;e.setAttribute("aria-label",`Graph Society server menu, ${S}, ${O}`),X!==a&&(a=X,e.innerHTML=X)},f=()=>{let S=g.info,{label:O,dot:be}=yl(),X=g.me,ye=g.status==="connected"&&X;return`\n      <div class="gsn-cm-srv-head">\n        ${vl(bl(),S?.avatar??"","big")}\n        <div>\n          <h3 id="gsn-cm-srv-title">${ut(bl())}</h3>\n          <p class="gsn-cm-srv-status"><span class="gsn-cm-dot ${be}"></span>${O}<span aria-hidden="true">\\xB7</span>${ut(Xo(Kn()))}</p>\n        </div>\n      </div>\n      ${S?.description&&g.status!=="offline"?`<div class="gsn-cm-srv-desc">${Bs(S.description,Rg)}</div>`:""}\n      ${ye?`<p class="gsn-cm-srv-who">${g.signedInWith==="guest"?"A guest as":"Signed in as"} <b>${ut(X.name)}</b><span aria-hidden="true">\\xB7</span><button type="button" data-srv="profile">Edit profile</button>${g.signedInWith==="guest"?\'<span aria-hidden="true">\\xB7</span><button type="button" data-srv="signin">Sign in</button>\':""}${g.hasRole("admin")&&g.commands?\'<span aria-hidden="true">\\xB7</span><button type="button" data-srv="server-settings">Server settings</button>\':""}</p>`:""}\n      ${g.error&&g.status!=="connected"?`<p class="gsn-cm-set-note error">${ut(g.error)}</p>`:""}\n      <div class="gsn-cm-srv-addr">\n        <span>Address</span>\n        <code>${ut(Kn())}</code>\n        <button type="button" data-srv="copy" aria-label="${t?"Copied":"Copy address"}" title="${t?"Copied":"Copy address"}">${t?bs.check:bs.copy}</button>\n      </div>\n      ${S?.apron&&g.status!=="offline"?`<p class="gsn-cm-srv-ver">Apron ${S.apron}</p>`:""}\n      <div class="gsn-cm-srv-foot">\n        <button type="button" class="gsn-cm-set-btn" data-srv="connect">Connect to another server\\u2026</button>\n        ${g.status==="offline"?\'<button type="button" class="gsn-cm-srv-act" data-srv="reconnect">Reconnect</button>\':\'<button type="button" class="gsn-cm-srv-act danger" data-srv="disconnect">Disconnect</button>\'}\n      </div>`},b=()=>{if(!s)return;let S=f();S!==l&&(l=S,s.innerHTML=S),$()},$=()=>{if(!s)return;let S=e.getBoundingClientRect(),O=Math.min(340,window.innerWidth-16);s.style.width=`${O}px`,s.style.left=`${Math.max(8,Math.min(S.left,window.innerWidth-O-8))}px`,s.style.top=`${S.bottom+6}px`},w=()=>{if(s)return;r?.remove();let S=s=document.createElement("div");s.className="gsn-cm-srv-pop opening",s.addEventListener("animationend",O=>{O.target===S.lastElementChild&&S.classList.remove("opening")}),s.setAttribute("role","dialog"),s.setAttribute("aria-labelledby","gsn-cm-srv-title"),s.tabIndex=-1,s.addEventListener("click",C),(document.getElementById("gsn-app")??document.body).append(s),l="",b(),e.setAttribute("aria-expanded","true"),s.focus({preventScroll:!0})},x=(S=!1)=>{if(!s)return;let O=s;s=null,O.classList.remove("opening"),O.classList.add("closing"),O.inert=!0,O.querySelector("#gsn-cm-srv-title")?.removeAttribute("id"),r=O;let be=()=>{O.remove(),r===O&&(r=null)};matchMedia("(prefers-reduced-motion: reduce)").matches?be():(O.addEventListener("animationend",be,{once:!0}),window.setTimeout(be,400)),clearTimeout(t),t=0,e.setAttribute("aria-expanded","false"),S&&e.focus()},C=S=>{switch(S.target.closest("[data-srv]")?.dataset.srv){case"copy":navigator.clipboard?.writeText(Kn()).then(()=>{clearTimeout(t),t=window.setTimeout(()=>{t=0,b()},1500),b()});return;case"profile":return x(),Gn("profile");case"signin":return x(),us();case"server-settings":return x(),Gn("server");case"connect":return x(),Hg();case"disconnect":g.disconnect(!1);return;case"reconnect":g.switchServer(Kn());return}},L=()=>s?x():w();e.addEventListener("click",L);let W=S=>{let O=S.target;s&&!s.contains(O)&&!e.contains(O)&&x()},G=S=>{S.key!=="Escape"||!s||(S.stopPropagation(),x(!0))},I=()=>$();document.addEventListener("pointerdown",W,!0),document.addEventListener("keydown",G,!0),window.addEventListener("resize",I);let ne=g.subscribe(()=>{d(),b()});return d(),()=>{x(),r?.remove(),ne(),e.removeEventListener("click",L),document.removeEventListener("pointerdown",W,!0),document.removeEventListener("keydown",G,!0),window.removeEventListener("resize",I),n.replaceChildren()}}function Ag(n){let e=n.trim();if(!e)throw new Error("Enter a server address.");/^[a-z][a-z0-9+.-]*:\\/\\//i.test(e)||(e=`wss://${e}`);let s=new URL(e);if(s.protocol==="https:"?s.protocol="wss:":s.protocol==="http:"&&(s.protocol="ws:"),s.protocol!=="wss:"&&s.protocol!=="ws:")throw new Error("Use a wss:// (or ws://) address.");return s.href}var Yo=null;function Hg(){Yo?.close();let n=document.createElement("dialog");n.className="gsn-cm-settings gsn-cm-modal gsn-cm-connect",n.setAttribute("aria-labelledby","gsn-cm-connect-title"),Yo=n;let e=Kn(),s="",r=d=>{let f=d.url===g.server&&g.status==="connected",b=d.title||Xo(d.url);return`<li>\n      <button type="button" class="gsn-cm-cn-pick" data-cn-pick="${ut(d.url)}" title="Connect to ${ut(b)}">\n        ${vl(b,d.avatar)}\n        <span><b>${ut(b)}${f?"<em>Connected</em>":""}</b><code>${ut(d.url)}</code></span>\n      </button>\n      <button type="button" class="gsn-cm-cn-star" data-cn-star="${ut(d.url)}" aria-pressed="${d.starred}" aria-label="${d.starred?"Unstar":"Star"} ${ut(b)}" title="${d.starred?"Starred":"Star to keep at the top"}">${bs.star}</button>\n      <button type="button" class="gsn-cm-cn-x" data-cn-forget="${ut(d.url)}" aria-label="Forget ${ut(b)}" title="Forget">${bs.close}</button>\n    </li>`},t=()=>{let d=Gs();n.innerHTML=`\n      <header>\n        <h2 id="gsn-cm-connect-title">Connect to a server</h2>\n        <button type="button" class="gsn-cm-settings-x" data-cn="close" aria-label="Close">${bs.close}</button>\n      </header>\n      <form class="gsn-cm-settings-body" data-cn-form>\n        <label class="gsn-cm-si-field"><span>Server</span>\n          <input type="text" name="server" inputmode="url" autocomplete="url" spellcheck="false" required placeholder="wss://chat.example.org/" value="${ut(e)}" /></label>\n        ${s?`<p class="gsn-cm-set-note error" role="alert">${ut(s)}</p>`:""}\n        <div class="gsn-cm-si-foot">\n          <button type="button" class="gsn-cm-set-btn" data-cn="close">Cancel</button>\n          <button type="submit" class="gsn-cm-set-btn primary">Continue</button>\n        </div>\n        ${d.length?`<h3 class="gsn-cm-cn-h">Recent</h3><ul class="gsn-cm-cn-recent">${d.map(r).join("")}</ul>`:""}\n      </form>`},a=d=>{n.close(),!(d===g.server&&g.status!=="offline")&&g.switchServer(d)};n.addEventListener("click",d=>{if(d.target===n)return n.close();let f=d.target.closest("[data-cn], [data-cn-pick], [data-cn-star], [data-cn-forget]");if(f){if(f.dataset.cn==="close")return n.close();if(f.dataset.cnPick)return a(f.dataset.cnPick);if(f.dataset.cnStar){Bo(f.dataset.cnStar,{starred:f.getAttribute("aria-pressed")!=="true"}),t(),n.querySelector(`[data-cn-star="${CSS.escape(f.dataset.cnStar)}"]`)?.focus();return}f.dataset.cnForget&&(il(f.dataset.cnForget),t(),n.querySelector(\'input[name="server"]\')?.focus())}}),n.addEventListener("input",d=>{let f=d.target;f.name==="server"&&(e=f.value)}),n.addEventListener("submit",d=>{d.preventDefault();try{a(Ag(e))}catch(f){s=f.message||"That is not a server address.",t(),n.querySelector(\'input[name="server"]\')?.focus()}}),n.addEventListener("keydown",d=>{d.key==="Escape"&&d.stopPropagation()}),n.addEventListener("close",()=>{Yo===n&&(Yo=null),n.remove()}),t(),(document.getElementById("gsn-app")??document.body).append(n),n.showModal();let l=n.querySelector(\'input[name="server"]\');l?.focus(),l?.select()}var tn=n=>n&&typeof n=="object"?n:{},Rt=n=>typeof n=="string"&&n?n:void 0;function xn(n){if(typeof n!="string")return;let e=n.replace(/\\s+/g," ").trim();if(!e)return;let s=[...e];return s.length>200?`${s.slice(0,199).join("").trimEnd()}\\u2026`:e}function bi(n){if(typeof n=="string")return xn(n.replace(/<!--[\\s\\S]*?(-->|$)/g," ").replace(/```[\\s\\S]*?(```|$)/g," ").replace(/!\\[[^\\]]*\\]\\([^)]*\\)/g," ").replace(/\\[([^\\]]*)\\]\\([^)]*\\)/g,"$1").replace(/<[^>]+>/g," ").replace(/^\\s{0,3}#{1,6}\\s.*$/gm," ").replace(/^\\s{0,3}(>|[-*+]|\\d+\\.)\\s+/gm,"").replace(/[`*_~]+/g,""))}var jg={amp:"&",lt:"<",gt:">",quot:\'"\',apos:"\'",nbsp:" ",mdash:"\\u2014",ndash:"\\u2013",hellip:"\\u2026"};function $l(n){return n.replace(/<br\\s*\\/?>/gi," ").replace(/<[^>]*>/g,"").replace(/&(#x[0-9a-f]+|#\\d+|[a-z]+);/gi,(e,s)=>{if(s[0]!=="#")return jg[s.toLowerCase()]??e;let r=s[1]==="x"||s[1]==="X"?parseInt(s.slice(2),16):Number(s.slice(1));return r>0&&r<=1114111?String.fromCodePoint(r):e})}function Ig(n){try{return n.pathname.split("/").filter(Boolean).map(decodeURIComponent)}catch{return}}var El=/^[A-Za-z0-9_.-]+$/,qg=new Set(["about","apps","blog","collections","contact","customer-stories","enterprise","events","explore","features","login","marketplace","new","notifications","orgs","organizations","pricing","pulls","issues","search","security","settings","site","sponsors","topics","trending"]),_g={name:"GitHub",limited:[403,429],match(n){let[e,s,r,t]=n.pathname.split("/").filter(Boolean);if(!e||!s||!El.test(e)||!El.test(s)||qg.has(e.toLowerCase()))return;let a=s.replace(/\\.git$/,""),l=`https://github.com/${e}/${a}`,d=`https://api.github.com/repos/${e}/${a}`,f={Accept:"application/vnd.github+json"},b=`GitHub \\xB7 ${e}/${a}`;if(r===void 0)return{url:l,api:d,headers:f,preview:Pg,fallback:{site_name:"GitHub",title:`${e}/${a}`}};if((r==="pull"||r==="issues")&&t&&/^\\d+$/.test(t)){let $=`${r==="pull"?"Pull request":"Issue"} #${t}`;return{url:`${l}/${r}/${t}`,api:`${d}/issues/${t}`,headers:f,preview:w=>Og(b,t,w),fallback:{site_name:b,title:$}}}if(r==="commit"&&t&&/^[0-9a-f]{7,40}$/i.test(t)){let $=t.toLowerCase();return{url:`${l}/commit/${$}`,api:`${d}/commits/${$}`,headers:f,preview:w=>Ng(b,$,w),fallback:{site_name:b,title:`Commit ${$.slice(0,7)}`}}}}};function Og(n,e,s){let r=Rt(s.title);if(!r)return;let t=tn(s.pull_request),a=Object.keys(t).length>0,l=a?Rt(t.merged_at)?"Merged":s.state==="closed"?"Closed":s.draft?"Draft":"Open":s.state==="closed"?s.state_reason==="not_planned"?"Closed as not planned":"Closed":"Open",d=Rt(tn(s.user).login),f=[`${a?"Pull request":"Issue"} #${e}`,l,d&&`by ${d}`].filter(Boolean).join(" \\xB7 "),b=bi(s.body);return{site_name:n,title:r,description:b?`${f} \\u2014 ${b}`:f}}function Ng(n,e,s){let r=tn(s.commit),t=Rt(r.message);if(!t)return;let[a,...l]=t.split(`\n`),d=Rt(tn(s.author).login)??Rt(tn(r.author).name),f=[`Commit ${e.slice(0,7)}`,d&&`by ${d}`].filter(Boolean).join(" \\xB7 "),b=bi(l.join(`\n`));return{site_name:n,title:a.trim(),description:b?`${f} \\u2014 ${b}`:f}}function Pg(n){let e=Rt(n.full_name);if(!e)return;let s=typeof n.stargazers_count=="number"&&n.stargazers_count>0?`\\u2605 ${n.stargazers_count.toLocaleString("en-US")}`:void 0,r=[Rt(n.language),s].filter(Boolean).join(" \\xB7 "),t=[bi(n.description),r].filter(Boolean).join(" \\u2014 ");return{site_name:"GitHub",title:e,...t?{description:t}:{}}}var Dg=/^[A-Za-z0-9_-]{11}$/,xl={name:"YouTube",missing:[400,401,403,404],match(n){let[e,s]=n.pathname.split("/").filter(Boolean),r=n.hostname==="youtu.be"?e:e==="watch"?n.searchParams.get("v"):e==="shorts"||e==="live"||e==="embed"?s:void 0;if(!r||!Dg.test(r))return;let t=`https://www.youtube.com/watch?v=${r}`;return{url:t,api:`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(t)}`,preview(a){let l=Rt(a.title),d=Rt(a.author_name);return l?{site_name:d?`YouTube \\xB7 ${d}`:"YouTube",title:l}:void 0}}}},Ug=/^[A-Za-z0-9_]{1,15}$/,Ml={name:"X",missing:[400,403,404],match(n){let[e,s,r]=n.pathname.split("/").filter(Boolean);if(!e||!Ug.test(e)||s!=="status"||!r||!/^\\d{1,20}$/.test(r))return;let t=`https://x.com/${e.toLowerCase()}/status/${r}`,a=e.toLowerCase()!=="i";return{url:t,api:`https://publish.x.com/oembed?omit_script=1&dnt=true&url=${encodeURIComponent(t)}`,preview(l){let d=Rt(l.author_name),f=Rt(l.author_url)?.match(/\\/([A-Za-z0-9_]{1,15})$/)?.[1]??(a?e:void 0);if(!d&&!f)return;let b=Rt(l.html)??"",$=xn($l(b.match(/<p\\b[^>]*>([\\s\\S]*?)<\\/p>/i)?.[1]??"")),w=xn($l([...b.matchAll(/<a\\b[^>]*>([^<]*)<\\/a>/gi)].at(-1)?.[1]??""));return{site_name:w?`X \\xB7 ${w}`:"X",title:d&&f?`${d} (@${f})`:d??`@${f}`,...$?{description:$}:{}}},fallback:a?{site_name:"X",title:`Post by @${e}`}:void 0}}},kl="https://public.api.bsky.app/xrpc",Fg=/^(did:[a-z]+:[A-Za-z0-9._:%-]+|[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+)$/,Bg={name:"Bluesky",missing:[400,404],match(n){let[e,s,r,t]=n.pathname.split("/").filter(Boolean);if(e!=="profile"||!s||!Fg.test(s))return;let a=s.startsWith("did:")?s:s.toLowerCase(),l=`https://bsky.app/profile/${a}`;if(r===void 0)return{url:l,api:`${kl}/app.bsky.actor.getProfile?actor=${encodeURIComponent(a)}`,preview:zg};if(r!=="post"||!t||!/^[A-Za-z0-9._:~-]{1,512}$/.test(t))return;let d=`at://${a}/app.bsky.feed.post/${t}`;return{url:`${l}/post/${t}`,api:`${kl}/app.bsky.feed.getPostThread?depth=0&parentHeight=0&uri=${encodeURIComponent(d)}`,preview:Wg,fallback:a.startsWith("did:")?void 0:{site_name:"Bluesky",title:`Post by @${a}`}}}};function Sl(n){let e=xn(n.displayName),s=Rt(n.handle);return e&&s?`${e} (@${s})`:e??(s&&`@${s}`)}function Wg(n){let e=tn(tn(n.thread).post),s=Sl(tn(e.author));if(!s||!Object.keys(tn(e.record)).length)return;let r=xn(tn(e.record).text);return{site_name:"Bluesky",title:s,...r?{description:r}:{}}}function zg(n){let e=Sl(n);if(!e)return;let s=xn(n.description);return{site_name:"Bluesky",title:e,...s?{description:s}:{}}}var Gg={name:"Wikipedia",subdomains:!0,match(n){let e=n.hostname.match(/^([a-z][a-z0-9-]{1,20})\\.(?:m\\.)?wikipedia\\.org$/)?.[1],[s,...r]=Ig(n)??[],t=r.join("/");if(!e||e==="www"||s!=="wiki"||!t||/^special:/i.test(t))return;let a=encodeURIComponent(t.replace(/ /g,"_"));return{url:`https://${e}.wikipedia.org/wiki/${a}`,api:`https://${e}.wikipedia.org/api/rest_v1/page/summary/${a}`,preview(l){let d=Rt(l.title);if(!d)return;let f=xn(l.extract)??xn(l.description);return{site_name:"Wikipedia",title:d,...f?{description:f}:{}}},fallback:{site_name:"Wikipedia",title:t.replace(/_/g," ")}}}},Kg={"github.com":_g,"youtube.com":xl,"youtu.be":xl,"x.com":Ml,"twitter.com":Ml,"bsky.app":Bg,"wikipedia.org":Gg},Vg=new Set(["www","m","mobile","music"]);function Jo(n,e=Kg){let s=n.hostname.toLowerCase().split(".");for(let r=0;r<s.length-1;r++){let t=e[s.slice(r).join(".")];if(t)return t.subdomains||s.slice(0,r).every(a=>Vg.has(a))?t:void 0}}var Mn=n=>typeof n=="string"?n.replace(/[\\u0000-\\u001f\\u007f]/g," ").replace(/\\s+/g," ").trim().slice(0,4096):"",Ll=(n,e)=>{if(!(typeof n!="string"||!n.trim()))try{let s=new URL(n,e);return/^https?:$/.test(s.protocol)&&!s.username&&!s.password?s.href:void 0}catch{return}},Zo=n=>typeof n=="string"&&/^#[\\da-f]{6}$/i.test(n)?n.toLowerCase():void 0;async function Yg(n){let e=n.headers.get("content-type")?.split(";")[0].trim().toLowerCase()??"";if(!n.ok||!/^image\\/(png|jpeg|gif|webp)$/.test(e)||!n.body)return;let s=2<<20;if(Number(n.headers.get("content-length"))>s){await n.body.cancel();return}let r=n.body.getReader(),t=[],a=0;try{for(;;){let{value:l,done:d}=await r.read();if(d)break;if(a+=l.length,a>s){await r.cancel();return}t.push(new Uint8Array(l))}return a?new Blob(t,{type:e}):void 0}finally{r.releaseLock()}}function Tl(n,e){if(!e||typeof e!="object")return;let s=Ll(e.url,n)??n,r=Mn(e.title),t=Mn(e.description);if(!r&&!t)return;let a=Ll(e.image?.url,s),l=d=>typeof d=="number"&&Number.isFinite(d)&&d>0&&d<=16384?d:void 0;return{id:`preview:${n}`,kind:"link",url:s,title:r||new URL(s).hostname,color:Zo(e.theme_color)??Zo(e.color)??Zo(e.logo?.palette?.[0])??Zo(e.image?.palette?.[0]),og:{title:r,description:t,site:Mn(e.publisher)||new URL(s).hostname},image:a?{url:a,width:l(e.image.width),height:l(e.image.height),alt:Mn(e.image.alt)}:void 0}}function er(n){let e=new Set;for(let s of di(n))if(s&&e.size<4)try{let r=new URL(s);(r.protocol==="https:"||r.protocol==="http:")&&!r.username&&!r.password&&(r.hash="",e.add(r.href))}catch{}return[...e]}var Qo=class{constructor(e,s=(...r)=>globalThis.fetch(...r)){de(this,"changed",e);de(this,"request",s);de(this,"cache",new Map);de(this,"queue",[]);de(this,"active",0);de(this,"controller",new AbortController);de(this,"blockedUntil",new Map);de(this,"retryAfter",new Map);de(this,"pending",new Map);de(this,"imageBytes",0)}get(e,s){let r;try{r=new URL(s)}catch{return}let t=r.hostname.replace(/^\\[|\\]$/g,"").toLowerCase();if(!/^https?:$/.test(r.protocol)||r.username||r.password||t==="localhost"||t.endsWith(".localhost")||t.endsWith(".local")||!t.includes(".")&&!t.includes(":")||/^(?:0\\.|10\\.|127\\.|169\\.254\\.|192\\.168\\.|172\\.(?:1[6-9]|2\\d|3[01])\\.)/.test(t)||t==="::1"||t==="::"||t.includes(":")&&/^(?:fc|fd|fe[89ab]|::ffff:)/.test(t))return;let a=`${e}\n${s}`;this.retryAfter.has(a)&&Date.now()>=this.retryAfter.get(a)&&(this.cache.delete(a),this.retryAfter.delete(a));let l=this.cache.get(a);if(this.cache.has(a))return l??void 0;if(this.cache.size>=200||this.controller.signal.aborted)return;this.cache.set(a,null);let d,f=new Promise(C=>{d=C}),b,$=new Promise(C=>{b=C});this.pending.set(a,{promise:f,resolve:d,named:$,name:b});let w=Jo(r),x=w?.match(r);this.queue.push(async()=>{try{let C=AbortSignal.any([this.controller.signal,AbortSignal.timeout(2e4)]),L;if(Date.now()>=(this.blockedUntil.get("Microlink")??0))try{let W=new URL("https://api.microlink.io");W.searchParams.set("url",s),W.searchParams.set("prerender","false"),W.searchParams.set("palette","true");let G=await this.request(W.href,{credentials:"omit",signal:C});if(G.status===429)this.blockedUntil.set("Microlink",Date.now()+10*6e4);else if(G.ok){let I=await G.json();I?.status==="success"?L=Tl(s,I.data):I?.code==="ERATE"&&this.blockedUntil.set("Microlink",Date.now()+10*6e4)}}catch{}if(!L&&Date.now()>=(this.blockedUntil.get("Jina")??0))try{let W=await this.request(`https://r.jina.ai/${s}`,{credentials:"omit",signal:C,headers:{accept:"application/json"}});if(W.status===429)this.blockedUntil.set("Jina",Date.now()+6e4);else if(W.ok){let I=(await W.json())?.data;I&&typeof I=="object"&&(L=Tl(s,{url:I.url,title:I.title,description:I.description}))}}catch{}if(!L?.og?.description&&x&&w&&Date.now()>=(this.blockedUntil.get(w.name)??0))try{let W=await this.request(x.api,{credentials:"omit",signal:C,headers:x.headers});if((w.limited??[429]).includes(W.status))this.blockedUntil.set(w.name,Date.now()+6e4);else if(W.ok){let G=x.preview(await W.json());G&&(L={...L,id:`preview:${s}`,kind:"link",url:L?.url??s,title:Mn(G.title)||L?.title||r.hostname,og:{...L?.og,title:Mn(G.title)||L?.og?.title,description:Mn(G.description)||L?.og?.description,site:Mn(G.site_name)||L?.og?.site}})}}catch{}if(L&&!this.controller.signal.aborted&&(this.cache.set(a,L),b(),this.changed(),L.image&&this.imageBytes<16<<20&&Date.now()>=(this.blockedUntil.get("Microlink")??0)))try{let W=new URL("https://api.microlink.io");W.searchParams.set("url",s),W.searchParams.set("prerender","false"),W.searchParams.set("palette","true"),W.searchParams.set("embed","image.url");let G=await Yg(await this.request(W.href,{credentials:"omit",signal:C}));G&&!this.controller.signal.aborted&&this.imageBytes+G.size<=16<<20&&(this.imageBytes+=G.size,L.imageFile=G,L.imagePreview=URL.createObjectURL(G))}catch{}}catch{}finally{this.cache.get(a)||this.retryAfter.set(a,Date.now()+6e4),this.pending.delete(a),b(),d(),this.controller.signal.aborted||this.changed()}}),this.pump()}async ready(e,s){let r=this.get(e,s);if(await this.pending.get(`${e}\n${s}`)?.promise,r)return this.get(e,s)??r;let t=new URL(s).hostname,l=Jo(new URL(s))?.match(new URL(s))?.fallback??{title:t,site_name:t,description:s};return this.get(e,s)??{id:`preview:${s}`,kind:"link",url:s,title:t,og:{title:l.title,site:l.site_name,description:l.description}}}async title(e,s){this.get(e,s)||await this.pending.get(`${e}\n${s}`)?.named;let r=this.get(e,s);if(r)return r.og?.title??"";try{let t=new URL(s);return Jo(t)?.match(t)?.fallback?.title??""}catch{return""}}pump(){for(;this.active<3&&this.queue.length;){let e=this.queue.shift();this.active++,e().finally(()=>{this.active--,this.pump()})}}dispose(){this.queue=[],this.controller.abort();for(let e of this.pending.values())e.name(),e.resolve();this.pending.clear();for(let e of this.cache.values())e?.imagePreview&&URL.revokeObjectURL(e.imagePreview);this.cache.clear()}};var Hl="11.12.0",Xg=`static/highlightjs/core-${Hl}.min.js`,Jg=`https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@${Hl}/es/languages`,Zg=`\n1c abnf accesslog actionscript ada angelscript apache applescript arcade arduino armasm asciidoc\naspectj autohotkey autoit avrasm awk axapta bash basic bnf brainfuck c cal capnproto ceylon clean\nclojure clojure-repl cmake coffeescript coq cos cpp crmsh crystal csharp csp css d dart delphi\ndiff django dns dockerfile dos dsconfig dts dust ebnf elixir elm erb erlang erlang-repl excel fix\nflix fortran freedesktop fsharp gams gauss gcode gherkin glsl gml go golo gradle graphql groovy\nhaml handlebars haskell haxe hsp http hy inform7 ini irpf90 isbl java javascript jboss-cli json\njulia julia-repl kotlin lasso latex ldif leaf less lisp livecodeserver livescript llvm lsl lua\nmakefile markdown mathematica matlab maxima mel mercury mipsasm mizar mojolicious monkey\nmoonscript n1ql nestedtext nginx nim nix node-repl nsis objectivec ocaml openscad oxygene parser3\nperl pf pgsql php php-template pony powershell processing profile prolog properties protobuf\npuppet purebasic python python-repl q qml r reasonml rib roboconf routeros rsl ruby ruleslanguage\nrust sas scala scheme scilab scss shell smali smalltalk sml sqf sql stan stata step21 stylus\nsubunit swift taggerscript tap tcl thrift tp twig typescript vala vbnet vbscript vbscript-html\nverilog vhdl vim wasm wren x86asm xl xml xquery yaml zephir\n`,Qg=`\nactionscript as | angelscript asc | apache apacheconf | applescript osascript | arduino ino |\narmasm arm | asciidoc adoc | awk mawk nawk gawk | axapta x++ | bash sh zsh | brainfuck bf | c h |\ncapnproto capnp | clojure clj | cmake cmake.in | coffeescript coffee cson iced | cos cls |\ncpp hpp cc hh c++ h++ cxx hxx | crmsh crm pcmk | crystal cr | csharp cs |\ndelphi dpr dfm pas pascal | diff patch | django jinja | dns zone bind | dockerfile docker |\ndos bat batch cmd | dust dst | erlang erl | excel xls xlsx | fortran f90 f95 |\nfreedesktop desktop systemd | fsharp fs fsx fsi fsscript | gams gms | gauss gss | gcode nc |\ngo golang | golo gololang | graphql gql | handlebars hbs html.hbs html.handlebars | haskell hs |\nhaxe hx | http https | hy hylang | inform7 i7 | ini toml | java jsp | javascript js jsx node |\njson jsonc json5 | julia jl | kotlin kt kts ktm ktx | lasso ls lassoscript | latex tex |\nlivescript ls | lua pluto | makefile mk mak make | markdown md mkdown mkd | mathematica mma wl |\nmipsasm mips | moonscript moon | nginx nginxconf | nim nimrod |\nobjectivec mm objc obj-c obj-c++ objective-c++ | ocaml ml | openscad scad | perl pl pm |\npf pf.conf | pgsql postgres postgresql | powershell ps ps1 pwsh | protobuf proto | puppet pp |\npython py gyp | python-repl pycon | q k kdb | reasonml re | roboconf graph instances |\nruby rb gemspec podspec thor irb | rust rs | scilab sci | shell console | smalltalk st | sml ml |\nstan stanfuncs | step21 p21 step stp | stylus styl | tcl tk | twig craftcms |\ntypescript ts tsx mts cts | vbnet vb | vbscript vbs | verilog v | xl tao |\nxml html xhtml rss atom xjb xsd xsl plist svg | xquery xpath xq xqm | yaml yml | zephir zep\n`,yi=new Map(Zg.trim().split(/\\s+/).map(n=>[n,n]));for(let n of Qg.trim().split("|")){let[e,...s]=n.trim().split(/\\s+/);for(let r of s)yi.has(r)||yi.set(r,e)}var Cl,Rl=new Map,Al=new WeakSet;function ep(n,e){let s=Rl.get(n);return s||(Cl??(Cl=import(e).then(r=>r.default)),s=Promise.all([Cl,import(`${Jg}/${n}.min.js`)]).then(([r,t])=>(r.registerLanguage(n,t.default),r)),Rl.set(n,s)),s}function jl(n,e){for(let s of n.querySelectorAll(".md-pre > code[data-code-language]")){if(Al.has(s))continue;Al.add(s);let r=yi.get(s.dataset.codeLanguage);!r||!s.textContent||ep(r,e(Xg)).then(t=>{s.isConnected&&(s.innerHTML=t.highlight(s.textContent??"",{language:r}).value)}).catch(()=>{})}}var vi={empty:{wink:[14.99,10,15,10,15.01,10],mouth:[9,15,12,15,15,15],tongue:[10,15,10,15,14,15,14,15]},wink:{wink:[13.6,10.9,15,8.9,16.4,10.9],mouth:[8.6,14,12,14,15.4,14],tongue:[10,14.5,10,18.8,14,18.8,14,14.5]}},tr=["wink","mouth","tongue"],tp=n=>Math.round(n*1e3)/1e3,ql=(n,e)=>{let s=e.map(tp);return n==="tongue"?`M${s[0]} ${s[1]}C${s[2]} ${s[3]} ${s[4]} ${s[5]} ${s[6]} ${s[7]}`:`M${s[0]} ${s[1]}Q${s[2]} ${s[3]} ${s[4]} ${s[5]}`},np=0;function _l(n=!1){let e=`gsn-face-${++np}`,s=vi[n?"wink":"empty"],r=\'style="fill:none;stroke:#000;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"\';return`<svg class="gsn-cm-i gsn-cm-face" viewBox="0 0 24 24" aria-hidden="true"${n?" data-wink":""}><mask id="${e}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" style="fill:#fff;stroke:none"/><path ${r} d="M8.99 10h.02"/>${tr.map(t=>`<path data-f="${t}" ${r} d="${ql(t,s[t])}"/>`).join("")}</mask><circle cx="12" cy="12" r="10" mask="url(#${e})" style="fill:currentColor;stroke:none"/></svg>`}var sp=n=>{let s=n-1;return 1+(1.2+1)*s*s*s+1.2*s*s},Il=new WeakMap;function wi(n,e){if(!n?.classList.contains("gsn-cm-face"))return;let s=vi[e?"wink":"empty"],r=Object.fromEntries(tr.map(w=>[w,n.querySelector(`[data-f="${w}"]`)])),t=Il.get(n)??{frame:0,cur:structuredClone(vi[n.hasAttribute("data-wink")?"wink":"empty"])};Il.set(n,t),cancelAnimationFrame(t.frame),n.toggleAttribute("data-wink",e);let a=()=>tr.forEach(w=>r[w]?.setAttribute("d",ql(w,t.cur[w])));if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return t.cur=structuredClone(s),a();let l=structuredClone(t.cur),d=e?{wink:0,mouth:50,tongue:110}:{tongue:0,mouth:40,wink:70},f=420,b=performance.now(),$=w=>{let x=!1;for(let C of tr){let L=Math.min(Math.max((w-b-d[C])/f,0),1);L<1&&(x=!0);let W=sp(L),G=l[C],I=s[C];t.cur[C]=G.map((ne,S)=>ne+(I[S]-ne)*W)}a(),x&&(t.frame=requestAnimationFrame($))};t.frame=requestAnimationFrame($),n.animate(e?[{transform:"none"},{transform:"scale(1.12, 0.88) rotate(-6deg)",offset:.3},{transform:"scale(0.96, 1.05) rotate(4deg)",offset:.65},{transform:"rotate(-8deg)"}]:[{transform:"rotate(-8deg)"},{transform:"scale(0.92, 1.06)",offset:.4},{transform:"none"}],{duration:f+120,easing:"ease-out",fill:"forwards"})}var op=["\\u{1F44D}","\\u{1F602}","\\u{1F389}"],$i=new Map;function Ol(n,e){let s=/(?:^|[\\s([{"\']):([a-z0-9_+-]*)$/i.exec(n.slice(0,e));if(!s)return null;let r=/^[a-z0-9_+-]*:?/i.exec(n.slice(e))?.[0]??"";return{start:e-s[1].length-1,end:e+r.length,query:s[1].toLowerCase()}}function Nl(n,e){let s=new Map;for(let r of e){let t=r.shortcode.toLowerCase(),a=(r.terms??[]).map(d=>d.toLowerCase()),l=t===n?0:t.startsWith(n)?1:a.some(d=>d.startsWith(n))?2:t.includes(n)||a.some(d=>d.includes(n))?3:1/0;l<(s.get(r.value)?.score??1/0)&&s.set(r.value,{score:l,suggestion:r})}return[...s.values()].sort((r,t)=>r.score-t.score).slice(0,8).map(({suggestion:r})=>r)}function Pl(n){let e=$i.get(n);if(!e){e=[];try{let s=JSON.parse(localStorage.getItem(n)??"[]");Array.isArray(s)&&(e=s.filter(r=>Array.isArray(r)&&typeof r[0]=="string"&&!!r[0]&&Number.isSafeInteger(r[1])&&r[1]>0).sort((r,t)=>t[1]-r[1]))}catch{}$i.set(n,e)}return e}function Dl(n,e){let s=Pl(n).map(([r])=>r);return[...new Set([...s,...op])].filter(e).slice(0,3)}function Ul(n,e){let s=new Map(Pl(n));s.set(e,(s.get(e)??0)+1);let r=[...s].sort((t,a)=>a[1]-t[1]);$i.set(n,r);try{localStorage.setItem(n,JSON.stringify(r))}catch{}}function Fl(n,e){let s=n.shadowRoot,r=s?.querySelector(\'.nav[role="tablist"]\');if(!s||!r)return!1;e&&s.querySelector("input.search")?.setAttribute("placeholder",e);let t=document.createElement("style");return t.textContent=`\n    .picker {\n      display: grid;\n      grid-template:\n        "pad pad" auto\n        "search search" auto\n        "rail panel" minmax(0, 1fr)\n        "rail favorites" auto / 46px minmax(0, 1fr);\n    }\n    .pad-top { grid-area: pad; }\n    .search-row {\n      grid-area: search;\n      gap: 10px;\n      padding: 12px 12px 12px 14px;\n      border-bottom: 1px solid var(--border-color);\n    }\n    /* A magnifier in the field, the field a sunk, rounded well that lights its edge on focus. */\n    .search-wrapper { position: relative; }\n    .search-wrapper::before {\n      content: "";\n      position: absolute;\n      inset-block: 0;\n      inset-inline-start: 11px;\n      width: 16px;\n      margin-block: auto;\n      height: 16px;\n      background: var(--input-placeholder-color);\n      -webkit-mask: var(--gsn-search-icon) center / contain no-repeat;\n      mask: var(--gsn-search-icon) center / contain no-repeat;\n      pointer-events: none;\n    }\n    input.search {\n      box-sizing: border-box;\n      height: 38px;\n      padding: 0 12px 0 35px;\n      border: 1px solid var(--border-color);\n      border-radius: 8px;\n      background: color-mix(in srgb, #000 22%, var(--background));\n      line-height: 36px;\n      transition: border-color 0.15s, box-shadow 0.15s;\n    }\n    input.search:hover { border-color: color-mix(in srgb, var(--input-font-color) 22%, var(--border-color)); }\n    input.search:focus {\n      outline: none;\n      border-color: color-mix(in srgb, var(--input-font-color) 45%, transparent);\n      box-shadow: 0 0 0 3px color-mix(in srgb, var(--input-font-color) 8%, transparent);\n    }\n    input.search::-webkit-search-cancel-button { filter: grayscale(1); opacity: 0.6; cursor: pointer; }\n    .skintone-button-wrapper { align-self: center; }\n    #skintone-button {\n      width: 38px;\n      height: 38px;\n      font-size: 1.5rem;\n      border-radius: 8px;\n    }\n    #skintone-button:hover { background: var(--button-hover-background); }\n    .tabpanel, .message { grid-area: panel; }\n    .favorites { grid-area: favorites; }\n    .indicator-wrapper { display: none; }\n    .nav {\n      grid-area: rail;\n      display: flex;\n      flex-direction: column;\n      align-items: stretch;\n      justify-content: flex-start;\n      overflow-y: auto;\n      scrollbar-width: thin;\n      padding-block: 6px;\n      gap: 2px;\n      border-inline-end: 1px solid var(--border-color);\n    }\n    .nav-button {\n      position: relative;\n      flex: 0 0 38px;\n      min-height: 0;\n      margin-inline: 4px;\n      border-radius: 6px;\n    }\n    .nav-button[aria-selected="true"] {\n      background: var(--button-active-background);\n    }\n    .nav-button { --outline-color: var(--gsn-muted); }\n  `,s.append(t),r.setAttribute("aria-orientation","vertical"),r.addEventListener("keydown",a=>{if(a.key!=="ArrowUp"&&a.key!=="ArrowDown")return;let l=a.target.closest(\'[role="tab"]\');if(!l)return;a.preventDefault(),(a.key==="ArrowUp"?l.previousElementSibling:l.nextElementSibling)?.focus()}),!0}function Bl(n,e){let s=n.shadowRoot,r=e.querySelector(".gsn-cm-emoji-foot-glyph"),t=e.querySelector(".gsn-cm-emoji-foot-code");if(!s||!r||!t)return;let a="",l=async d=>{let f=d.target?.closest?.("button.emoji"),b=f?.id.slice(f.id.indexOf("-")+1);if(!b||b===a)return;a=b;let $=await n.database?.getEmojiByUnicodeOrName(b).catch(()=>null);if(a!==b)return;let w=$?.shortcodes?.length?$.shortcodes.map(x=>`:${x}:`).join(" "):$?.annotation??"";if($?.url){let x=document.createElement("img");x.src=$.url,x.alt="",x.referrerPolicy="no-referrer",r.replaceChildren(x)}else r.textContent=f?.textContent??"";t.textContent=w,e.toggleAttribute("data-on",!0)};s.addEventListener("pointerover",l),s.addEventListener("focusin",l)}var Wl="gsn-emoji-tab",Ys=null;try{Ys=localStorage.getItem(Wl)}catch{}function zl(n){let e=n.shadowRoot;if(!e)return;let s=Ys===null,r=()=>{if(s)return;let a=e.querySelector(`.nav-button[data-group-id="${CSS.escape(Ys??"")}"]`);a&&(s=!0,t.disconnect(),a.getAttribute("aria-selected")!=="true"&&a.click())},t=new MutationObserver(r);s||(t.observe(e,{childList:!0,subtree:!0}),r(),setTimeout(()=>{s=!0,t.disconnect()},4e3)),e.addEventListener("click",a=>{let l=a.target?.closest?.(".nav-button");if(!(!l?.dataset.groupId||!a.isTrusted)){s=!0,t.disconnect(),Ys=l.dataset.groupId;try{localStorage.setItem(Wl,Ys)}catch{}}})}function Gl(n,e,s,r){let t,a=0,l=!1,d=matchMedia("(prefers-reduced-motion: reduce)"),f=e.closest("dialog");f?.addEventListener("pointerdown",()=>{l=!1},!0),f?.addEventListener("click",x=>{!l||x.detail===0||(l=!1,x.preventDefault(),x.stopImmediatePropagation())},!0);let b=x=>Array.from(n.children).filter(C=>C instanceof HTMLElement&&C.dataset.orderGroup===x),$=()=>{if(!t?.started)return;let{row:x,group:C,y:L,grab:W}=t,G=e.getBoundingClientRect(),I=36;L<G.top+I?e.scrollTop-=Math.min(14,(G.top+I-L)/3):L>G.bottom-I&&(e.scrollTop+=Math.min(14,(L-G.bottom+I)/3));let ne=b(C),S=n.getBoundingClientRect().top,O=L-W,be=O+x.offsetHeight/2,X=ne.filter(Le=>Le!==x),ye=X.find(Le=>be<S+Le.offsetTop+Le.offsetHeight/2)??X.at(-1)?.nextElementSibling??null;if(ye!==x&&ye!==x.nextElementSibling&&X.length){let Le=X.map(Me=>Me.getBoundingClientRect().top);n.insertBefore(x,ye),d.matches||X.forEach((Me,N)=>{Me.getAnimations().forEach(D=>D.cancel());let M=Le[N]-Me.getBoundingClientRect().top;Math.abs(M)>1&&Me.animate([{transform:`translateY(${M}px)`},{transform:"translateY(0)"}],{duration:200,easing:"cubic-bezier(.2,.75,.25,1)"})})}x.style.translate=`0 ${O-S-x.offsetTop}px`,a=requestAnimationFrame($)},w=x=>{if(!t)return!1;let{pointer:C,row:L,group:W,started:G}=t,I=L.getBoundingClientRect().top-n.getBoundingClientRect().top-L.offsetTop;return t=void 0,cancelAnimationFrame(a),n.hasPointerCapture(C)&&n.releasePointerCapture(C),G&&(l=!x,n.classList.remove("dragging"),L.classList.remove("lifted"),L.style.translate="",x?r():s(W,b(W).map(ne=>ne.dataset.inquiryRow),L.dataset.inquiryRow,I)),G};return n.addEventListener("pointerdown",x=>{let L=x.target.closest("[data-inquiry-grip]")?.closest("[data-inquiry-row]");!L?.dataset.orderGroup||!x.isPrimary||x.button!==0||t||(t={pointer:x.pointerId,row:L,group:L.dataset.orderGroup,start:x.clientY,y:x.clientY,grab:x.clientY-L.getBoundingClientRect().top,started:!1},n.setPointerCapture(x.pointerId))}),n.addEventListener("pointermove",x=>{!t||t.pointer!==x.pointerId||(t.y=x.clientY,!(t.started||Math.abs(t.y-t.start)<4)&&(t.started=!0,n.classList.add("dragging"),t.row.classList.add("lifted"),$()))}),n.addEventListener("pointerup",x=>{t?.pointer===x.pointerId&&(t.y=x.clientY,cancelAnimationFrame(a),$(),w(!1))}),n.addEventListener("pointercancel",x=>{t?.pointer===x.pointerId&&w(!0)}),n.addEventListener("lostpointercapture",x=>{t?.pointer===x.pointerId&&w(!0)}),{get active(){return!!t},cancel:()=>w(!0)}}function Kl(n,e,s){let r=n.indexOf(e),t=n.indexOf(s);return r<0||t<0?[s]:n.slice(Math.min(r,t),Math.max(r,t)+1)}function Ei(n,e){let s=n.flatMap((r,t)=>e.has(r)?[t]:[]);return s.length?n.slice(s[0],s[s.length-1]+1):[]}function xi(n){let e=n.replace(/\\[\\[([^\\]|]+)(?:\\|([^\\]]+))?\\]\\]/g,(s,r,t)=>t??r).trim().split(/\\s+/);return(e.slice(0,5).join(" ")+(e.length>5?"\\u2026":"")).slice(0,80)||"Thread"}var nr=n=>String(n).padStart(2,"0"),rp=n=>{let e=new Date(n);return`${e.getFullYear()}-${nr(e.getMonth()+1)}-${nr(e.getDate())} ${nr(e.getHours())}:${nr(e.getMinutes())}`};function Vl(n,e){let{order:s,nameOf:r,find:t,gap:a}=e,l=new Map(s.map((b,$)=>[b,$])),d=[],f;for(let b of n){let $=f?(l.get(b.id)??0)-(l.get(f.id)??1/0)-1:0;$>0&&d.push(`[${$} message${$===1?"":"s"} omitted]`);let w=[],x=b.replyTo?t(b.replyTo):void 0,C=!!f&&$<=0&&f.from.id===b.from.id&&!b.replyTo&&b.at-f.at<a;if(!C){let W=r(b),G=b.from.id&&b.from.id!==W?` (@${b.from.id})`:"";w.push(`${W}${G} [${rp(b.at)}]`)}if(x){let W=x.text.replace(/\\s+/g," ").trim()||"(attachment)";w.push(`> ${r(x)}: ${W.length>120?`${W.slice(0,120)}\\u2026`:W}`)}b.text&&w.push(b.text);for(let W of b.embeds){if(W.kind==="link"||W.previewImage)continue;let G=W.kind==="terminal"?void 0:W.url??W.image?.url;w.push(`[${W.kind==="terminal"?"terminal":"file"}: ${W.title||"untitled"}]${G?` ${G}`:""}`)}let L=w.join(`\n`);C&&d.length?d[d.length-1]+=`\n${L}`:d.push(L),f=b}return d.join(`\n\n`)}var ip="https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/+esm",Yl="https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/css/xterm.css";var Xl=null,Zl=()=>{if(!document.querySelector(`link[href="${Yl}"]`)){let n=document.createElement("link");n.rel="stylesheet",n.href=Yl,document.head.append(n)}return Xl??(Xl=import(ip).catch(n=>{throw Xl=null,n}))},kn=new Map,Xs=new WeakMap,Jl=new Map,ap=15,cp=n=>Math.max(1,Math.min(40,n.replace(/\\n+$/,"").split(`\n`).length))*ap;function sr(n,e){return typeof n.output=="string"?"Finished":n.url?e?"Live":"Unavailable":"Waiting to stream\\u2026"}var lp=n=>{if(n.length<=2097152)return n;let e=n.slice(-2097152),s=e.search(/[\\x00-\\x1f]/);return s>0?e.slice(s):e},Mi=(n,e)=>{if(e){n.text=lp(n.text+e);for(let s of n.screens)s.write(e)}},Ql=n=>{n.text="";for(let e of n.screens)e.reset()},ki=(n,e)=>{n.status=e;for(let s of document.querySelectorAll(`[data-term-status="${CSS.escape(n.key)}"]`))s.textContent=e,s.closest(".gsn-cm-term")?.classList.toggle("live",e==="Live")};async function dp(n,e){let s=new AbortController;n.abort=s;try{let r=await fetch(e,{signal:s.signal,cache:"no-store"});if(!r.ok||!r.body)throw new Error(String(r.status));Ql(n),ki(n,"Live");let t=new TextDecoder("utf-8",{ignoreBOM:!0}),a=r.body.getReader();for(;;){let{done:l,value:d}=await a.read();if(l)break;Mi(n,t.decode(d,{stream:!0}))}Mi(n,t.decode())}catch{if(s.signal.aborted)return}n.abort===s&&ki(n,"Ended")}function mp(n,e,s){let r=typeof e.output=="string"?`output:${e.output}`:e.url&&s?`url:${e.url}`:"",t=kn.get(n);return t&&t.source===r||(t?.abort?.abort(),t||(t={key:n,source:r,text:"",status:sr(e,s),screens:new Set},kn.set(n,t)),t.source=r,t.abort=void 0,Ql(t),ki(t,sr(e,s)),typeof e.output=="string"?Mi(t,e.output):e.url&&s&&dp(t,e.url)),t}function up(n){let e=getComputedStyle(n),r=((t,a)=>e.getPropertyValue(t).trim()||a)("--gsn-fg","#e8e6e1");return{background:"rgba(0, 0, 0, 0)",foreground:r,cursor:"rgba(0, 0, 0, 0)",cursorAccent:"rgba(0, 0, 0, 0)",selectionBackground:"rgba(128, 128, 128, 0.35)",selectionForeground:r}}var Li=n=>getComputedStyle(n).getPropertyValue("--codeFont").trim()||"ui-monospace, SFMono-Regular, Menlo, monospace";function ed(n,e){let s=document.createElement("span");s.textContent="W".repeat(40),s.style.cssText=`position:absolute;visibility:hidden;white-space:pre;font-family:${e};font-size:100px`,n.append(s);let r=s.getBoundingClientRect().width;return s.remove(),r>0?r/4e3:.6}var Si=(n,e,s,r)=>Math.max(s,Math.min(r,Math.floor(n/(80*e)*4)/4));function gp(n){if(n.type==="alternate"||n.baseY>0)return 40;for(let e=39;e>0;e--){let s=n.getLine(e);if(s){if(s.translateToString(!0).trim())return e+1;for(let r=0;r<s.length;r++)if(!s.getCell(r)?.isBgDefault())return e+1}}return 1}function pp(n){let e=[];for(let s=0;s<n.length;s++){let r=n.getLine(s);if(!r)continue;let t=n.getLine(s+1)?.isWrapped?r.translateToString(!0):r.translateToString(!0).trimEnd();r.isWrapped&&e.length?e[e.length-1]+=t:e.push(t)}for(;e.length&&!e[e.length-1];)e.pop();return e.join(`\n`)}function td(n,e,s,r){let t=new n.Terminal({cols:80,rows:40,disableStdin:!0,cursorBlink:!1,cursorStyle:"block",cursorInactiveStyle:"none",convertEol:!0,scrollback:r,linkHandler:{activate:()=>{},allowNonHttpProtocols:!1},allowTransparency:!0,fontFamily:Li(e),fontSize:s,lineHeight:1,theme:up(e)});return t.open(e),t.textarea?.setAttribute("tabindex","-1"),t}function nd(n,e,s){let r=[...n.querySelectorAll("[data-term-key]")],t=new Set;for(let a of r){let l=a.dataset.termKey,d=e(l);if(!d)continue;t.add(l);let f=mp(l,d,!!d.url&&s(d.url));Xs.has(a)||(a.style.height=`${Jl.get(l)??cp(f.text)}px`,Xs.set(a,null),Zl().then(b=>{if(!a.isConnected)return;let $=a.closest(".gsn-cm-term")??a,w=ed(a,Li(a)),x=td(b,a,Si($.clientWidth-14,w,4,13),0);Xs.set(a,x);let C=0,L=()=>{cancelAnimationFrame(C),C=requestAnimationFrame(()=>{let I=a.querySelector(".xterm-screen"),ne=I?I.offsetHeight/40:0;if(!ne)return;let S=Math.ceil(ne*gp(x.buffer.active));Jl.set(l,S),a.style.height=`${S}px`})};x.onWriteParsed(L);let W=new ResizeObserver(()=>{let I=Si($.clientWidth-14,w,4,13);x.options.fontSize!==I&&(x.options.fontSize=I),L()});W.observe($),f.screens.add(x),x.write(f.text),L();let G=new MutationObserver(()=>{a.isConnected||(G.disconnect(),W.disconnect(),kn.get(l)?.screens.delete(x),x.dispose())});G.observe(n,{childList:!0,subtree:!0})}).catch(()=>{Xs.delete(a),a.textContent="Could not load the terminal.",a.classList.add("failed")}))}for(let[a,l]of kn)t.has(a)||(l.abort?.abort(),kn.delete(a))}async function sd(n,e){let s=e.querySelector(`[data-term-key="${CSS.escape(n)}"]`),r=s?Xs.get(s):void 0,t=r?pp(r.buffer.active):"";if(!t)return!1;try{return await navigator.clipboard.writeText(t),!0}catch{return!1}}function od(n,e,s){let r=kn.get(n);if(!r)return;let t=document.createElement("dialog");t.className="gsn-cm-termview",t.setAttribute("aria-label",e||"Terminal"),t.innerHTML=`<header><b></b><span data-term-status="${n.replace(/"/g,"&quot;")}"></span><button type="button" data-close aria-label="Close" title="Close (Esc)">${s}</button></header><div class="gsn-cm-termview-stage"><div class="gsn-cm-termview-screen"></div></div>`,t.querySelector("b").textContent=e||"Terminal",t.querySelector("[data-term-status]").textContent=r.status,(document.getElementById("gsn-app")??document.body).append(t);let a=null,l=null;t.addEventListener("click",b=>{(b.target===t||b.target.closest("[data-close]"))&&t.close()}),t.addEventListener("close",()=>{l?.disconnect(),a&&(r.screens.delete(a),a.dispose()),t.remove()}),t.showModal();let d=t.querySelector(".gsn-cm-termview-stage"),f=t.querySelector(".gsn-cm-termview-screen");Zl().then(b=>{if(!t.open)return;let $=ed(f,Li(f)),w=()=>Si(d.clientWidth-24,$,9,22);a=td(b,f,w(),5e3),r.screens.add(a),a.write(r.text),l=new ResizeObserver(()=>{a&&a.options.fontSize!==w()&&(a.options.fontSize=w())}),l.observe(d)})}function rd(){for(let n of kn.values())n.abort?.abort();kn.clear()}var hp=["chat","forum"],id=10,ad=20<<20,cd=n=>n<1024?`${n} B`:n<1<<20?`${Math.round(n/1024)} KB`:`${(n/(1<<20)).toFixed(1)} MB`,Ti=3,or=()=>window.matchMedia("(pointer: coarse) and (not (any-pointer: fine))").matches,ld=5*6e4,Ci=4,dd=8,md=\'<path style="fill:currentColor;stroke:none" d="M12 2.81a1 1 0 0 1 0-1.41l.36-.36a1 1 0 0 1 1.41 0l9.2 9.2a1 1 0 0 1 0 1.4l-.7.7a1 1 0 0 1-1.3.13l-9.54-6.72a1 1 0 0 1-.08-1.58l1-1L12 2.8ZM12 21.2a1 1 0 0 1 0 1.41l-.35.35a1 1 0 0 1-1.41 0l-9.2-9.19a1 1 0 0 1 0-1.41l.7-.7a1 1 0 0 1 1.3-.12l9.54 6.72a1 1 0 0 1 .07 1.58l-1 1 .35.36ZM15.66 16.8a1 1 0 0 1-1.38.28l-8.49-5.66A1 1 0 1 1 6.9 9.76l8.49 5.65a1 1 0 0 1 .27 1.39ZM17.1 14.25a1 1 0 1 0 1.11-1.66L9.73 6.93a1 1 0 0 0-1.11 1.66l8.49 5.66Z"/>\',bp={doc:\'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h4"/>\',out:\'<path d="M10 5H5v14h14v-5"/><path d="M13 4h7v7M20 4l-9 9"/>\',plus:\'<path d="M12 5v14M5 12h14"/>\',people:\'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2"/><path d="M15.5 5.8a3 3 0 0 1 0 5.4M17.5 14.2c1.6.7 2.7 2.4 3 4.8"/>\',send:\'<path d="M11.5 12H5.42M5.25 12.8l-1 3c-.55 1.64-.83 2.47-.63 2.97.17.44.54.77 1 .9.52.15 1.31-.21 2.89-.92l10.13-4.56c1.55-.7 2.32-1.04 2.56-1.52.2-.42.2-.91 0-1.33-.24-.48-1.01-.83-2.56-1.52L7.48 5.24c-1.57-.7-2.36-1.06-2.88-.92-.46.13-.82.46-1 .9-.2.5.08 1.33.62 2.97l1.03 3.09c.09.28.14.42.16.57.02.13.02.26 0 .39-.02.14-.07.28-.16.56Z"/>\',pen:\'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>\',gear:\'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>\',chevron:\'<path d="M6 9l6 6 6-6"/>\',addReaction:\'<path d="M20.985 12.528a9 9 0 1 0 -8.45 8.456"/><path d="M16 19h6"/><path d="M19 16v6"/><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M9.5 15c.658 .64 1.56 1 2.5 1s1.842 -.36 2.5 -1"/>\',reply:\'<path d="M10 8L5 12l5 4"/><path d="M5 12h9a5 5 0 0 1 5 5v1"/>\',thread:md,replyTo:\'<path d="M9 14l-4 -4l4 -4"/><path d="M5 10h11a4 4 0 1 1 0 8h-1"/>\',copyText:\'<path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>\',copyLink:\'<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>\',selectMessages:\'<path d="M9 12l2 2l4 -4"/><path d="M12 3c7.2 0 9 1.8 9 9c0 7.2 -1.8 9 -9 9c-7.2 0 -9 -1.8 -9 -9c0 -7.2 1.8 -9 9 -9"/>\',threadFrom:md,editMessage:\'<path style="fill:currentColor;stroke:none" d="M8 7a1 1 0 0 1 -1 1h-1a1 1 0 0 0 -1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1 -1v-1a1 1 0 0 1 2 0v1a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3h1a1 1 0 0 1 1 1"/><path style="fill:currentColor;stroke:none" d="M14.596 5.011l4.392 4.392l-6.28 6.303a1 1 0 0 1 -.708 .294h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 .294 -.708zm6.496 -2.103a3.097 3.097 0 0 1 .165 4.203l-.164 .18l-.693 .694l-4.387 -4.387l.695 -.69a3.1 3.1 0 0 1 4.384 0"/>\',trash:\'<path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>\',pin:\'<path d="M15 4.5l-4 4l-4 1.5l-1.5 1.5l7 7l1.5 -1.5l1.5 -4l4 -4"/><path d="M9 15l-4.5 4.5"/><path d="M14.5 4l5.5 5.5"/>\',hash:\'<path d="M9.5 4l-2 16M16.5 4l-2 16M4.5 9h16M3.5 15h16"/>\',lines:\'<path d="M5 7h14M5 12h14M5 17h9"/>\',search:\'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>\',keys:\'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>\',link:\'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>\',bellOff:\'<path d="M6.5 16.5h11l-1.5-2V10a4 4 0 0 0-6.6-3"/><path d="M8 10v4.5l-1.5 2M10.5 19.5a1.7 1.7 0 0 0 3 0M4 4l16 16"/>\',bell:\'<path d="M6.5 16.5h11l-1.5-2V10a4 4 0 0 0-8 0v4.5z"/><path d="M10.5 19.5a1.7 1.7 0 0 0 3 0"/>\',leave:\'<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>\',next:\'<path d="M9 6l6 6-6 6"/>\',back:\'<path d="M19 12H5M11 6l-6 6 6 6"/>\',more:\'<circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="12" r="1" fill="currentColor"/>\',clip:\'<path d="M16.5 7.5l-7 7a2.1 2.1 0 0 0 3 3l7.5-7.5a4 4 0 0 0-5.7-5.7l-7.5 7.5a6 6 0 0 0 8.5 8.5l6-6"/>\',smile:\'<circle cx="12" cy="12" r="8"/><path d="M8.8 14.2a4 4 0 0 0 6.4 0"/><circle cx="9.3" cy="10" r=".6" fill="currentColor"/><circle cx="14.7" cy="10" r=".6" fill="currentColor"/>\',copy:\'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>\',expand:\'<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>\',close:\'<path d="M6 6l12 12M18 6L6 18"/>\',messages:\'<path d="M21 14l-3 -3h-7a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1h9a1 1 0 0 1 1 1v10"/><path d="M14 15v2a1 1 0 0 1 -1 1h-7l-3 3v-10a1 1 0 0 1 1 -1h2"/>\',archive:\'<path d="M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10"/><path d="M10 12l4 0"/>\'},yp=\'<svg class="gsn-cm-pdf" viewBox="0 0 512 512" aria-hidden="true"><polygon fill="#B12A27" points="475.435,117.825 475.435,512 47.791,512 47.791,0.002 357.613,0.002 412.491,54.881"/><rect x="36.565" y="34.295" fill="#F2F2F2" width="205.097" height="91.768"/><g fill="#B12A27"><path d="M110.132,64.379c-0.905-2.186-2.111-4.146-3.769-5.804c-1.658-1.658-3.694-3.015-6.031-3.92c-2.412-0.98-5.126-1.432-8.141-1.432H69.651v58.195h11.383V89.481h11.157c3.015,0,5.729-0.452,8.141-1.432c2.337-0.905,4.372-2.261,6.031-3.92c1.659-1.658,2.865-3.543,3.769-5.804c0.829-2.186,1.282-4.523,1.282-6.935C111.413,68.902,110.961,66.565,110.132,64.379z M97.844,77.118c-1.508,1.432-3.618,2.186-6.181,2.186H81.034V63.323h10.629c2.563,0,4.674,0.754,6.181,2.261c1.432,1.432,2.186,3.392,2.186,5.804C100.031,73.726,99.277,75.686,97.844,77.118z"/><path d="M164.558,75.761c-0.075-2.035-0.151-3.844-0.377-5.503c-0.226-1.659-0.603-3.166-1.131-4.598c-0.528-1.357-1.206-2.714-2.111-3.92c-2.035-2.94-4.523-5.126-7.312-6.483c-2.865-1.357-6.257-2.035-10.252-2.035h-20.956v58.195h20.956c3.995,0,7.387-0.678,10.252-2.035c2.789-1.357,5.277-3.543,7.312-6.483c0.905-1.206,1.583-2.563,2.111-3.92c0.528-1.432,0.905-2.94,1.131-4.598c0.226-1.658,0.301-3.468,0.377-5.503c0.075-1.96,0.075-4.146,0.075-6.558C164.633,79.908,164.633,77.721,164.558,75.761z M153.175,88.2c0,1.734-0.151,3.091-0.302,4.297c-0.151,1.131-0.377,2.186-0.678,2.94c-0.301,0.829-0.754,1.583-1.281,2.261c-1.885,2.412-4.749,3.543-8.518,3.543h-8.669V63.323h8.669c3.769,0,6.634,1.206,8.518,3.618c0.528,0.678,0.98,1.357,1.281,2.186s0.528,1.809,0.678,3.015c0.151,1.131,0.302,2.563,0.302,4.221c0.075,1.659,0.075,3.694,0.075,5.955C153.251,84.581,153.251,86.541,153.175,88.2z"/><path d="M213.18,63.323V53.222h-38.37v58.195h11.383V87.823h22.992V77.646h-22.992V63.323H213.18z"/></g><polygon fill="#040000" opacity="0.08" points="475.435,117.825 475.435,512 47.791,512 47.791,419.581 247.705,219.667 259.54,207.832 266.098,201.273 277.029,190.343 289.995,177.377 412.491,54.881"/><polygon fill="#771B1B" points="475.435,117.836 357.599,117.836 357.599,0"/><path fill="#F2F2F2" d="M414.376,370.658c-2.488-4.372-5.88-8.518-10.101-12.287c-3.467-3.166-7.538-6.106-12.137-8.82c-18.544-10.93-45.003-16.207-80.961-16.207h-3.618c-1.96-1.809-3.995-3.618-6.106-5.503c-13.644-12.287-24.499-25.63-32.942-40.48c16.584-36.561,24.499-69.126,23.519-96.867c-0.151-4.674-0.829-9.046-2.035-13.117c-1.809-6.558-4.824-12.363-9.046-17.112c-0.075-0.075-0.075-0.075-0.151-0.151c-6.709-7.538-16.056-11.835-25.555-11.835c-9.574,0-18.393,4.146-24.801,11.76c-6.332,7.538-9.724,17.866-9.875,30.002c-0.226,18.544,1.281,36.108,4.448,52.315c0.301,1.282,0.528,2.563,0.829,3.844c3.166,14.7,7.84,28.645,13.87,41.611c-7.086,14.398-14.247,26.836-19.223,35.279c-3.769,6.408-7.915,13.117-12.212,19.826c-19.373,3.468-35.807,7.689-50.129,12.966c-19.373,7.011-34.902,16.056-46.059,26.836c-7.237,6.935-12.137,14.323-14.549,22.012c-2.563,7.915-2.412,15.83,0.452,22.916c2.638,6.558,7.387,12.061,13.72,15.83c1.508,0.905,3.091,1.658,4.749,2.337c4.825,1.96,10.101,3.015,15.604,3.015c12.74,0,25.856-5.503,36.937-15.378c20.655-18.469,41.988-48.169,54.577-66.94c10.327-1.583,21.559-2.94,34.224-4.297c14.926-1.508,28.118-2.412,40.104-2.865c3.694,3.317,7.237,6.483,10.629,9.498c18.846,16.81,33.168,28.947,46.134,37.465c0,0.075,0.075,0.075,0.151,0.075c5.126,3.392,10.026,6.181,14.926,8.443c5.503,2.563,11.081,3.92,16.81,3.92c7.237,0,14.021-2.186,19.675-6.181c5.729-4.146,9.875-10.101,11.76-16.81C420.18,387.694,418.899,378.724,414.376,370.658z M247.705,219.667c-1.055-9.348-1.508-19.072-1.357-29.324c0.151-9.724,3.694-16.283,8.895-16.283c3.92,0,8.066,3.543,9.95,10.327c0.528,2.035,0.905,4.372,0.98,7.01c0.151,3.166,0.075,6.483-0.075,9.875c-0.452,9.574-2.111,19.75-4.975,30.681c-1.734,7.011-3.995,14.323-6.784,21.936C251.173,243.186,248.911,231.803,247.705,219.667z M121.967,418.073c-1.282-3.166,0.151-9.272,7.991-16.81c11.986-11.458,30.756-20.504,56.914-27.364c-4.975,6.784-9.875,12.966-14.624,18.619c-7.237,8.744-14.172,16.132-20.429,21.71c-5.352,4.824-11.232,7.84-16.81,8.594c-0.98,0.151-1.96,0.226-2.94,0.226C127.168,423.049,123.173,421.089,121.967,418.073z M242.428,337.942l0.528-0.829l-0.829,0.151c0.151-0.377,0.377-0.754,0.603-1.055c3.166-5.352,7.161-12.212,11.458-20.127l0.377,0.829l0.98-2.035c3.166,4.523,6.634,8.971,10.252,13.267c1.734,2.035,3.543,3.995,5.352,5.955l-1.206,0.075l1.055,0.98c-3.091,0.226-6.332,0.528-9.574,0.829c-2.035,0.226-4.146,0.377-6.257,0.603C250.796,337.037,246.499,337.49,242.428,337.942z M369.297,384.98c-8.971-5.729-18.996-13.795-31.359-24.575c17.564,1.809,31.359,5.654,41.159,11.383c4.297,2.488,7.538,5.051,9.724,7.538c3.618,3.844,4.9,7.312,4.221,9.649c-0.603,2.337-3.241,3.92-6.483,3.92c-1.885,0-3.844-0.452-5.88-1.432c-3.468-1.658-7.086-3.694-10.93-6.181C369.598,385.282,369.448,385.131,369.297,384.98z"/></svg>\',hd=(n,e="")=>e==="application/pdf"||/\\.pdf$/i.test(n),ud=(n,e="")=>hd(n,e)?yp:me("doc"),me=n=>n==="addReaction"?_l():`<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true">${bp[n]}</svg>`,v=n=>n.replace(/[&<>"\']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"})[e]),vp="https://cdn.jsdelivr.net/npm/emoji-picker-element@1.29.1/index.js",bd="https://cdn.jsdelivr.net/npm/emoji-picker-element-data@1.8.0/en/emojibase/data.json",gd=null,yd=()=>gd??(gd=import(vp).catch(n=>{throw gd=null,n})),wp,$p=async n=>{let{Database:e}=await yd();return(await(wp??(wp=new e({dataSource:bd}))).getEmojiBySearchQuery(n)).flatMap(({unicode:t,shortcodes:a=[],annotation:l="",tags:d=[]})=>t?(a.length?a:[l.replace(/\\s+/g,"_")]).filter(Boolean).map(f=>({value:t,shortcode:f,terms:[l,...d]})):[])},rr=n=>new Date(n).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});function Ep(n){if(!n)return"";let e=Math.max(0,Math.round((Date.now()-n)/6e4));return e<1?"now":e<60?`${e}m`:e<1440?`${Math.round(e/60)}h`:e<10080?`${Math.round(e/1440)}d`:`${Math.round(e/10080)}w`}var ir=n=>n==="online"||n==="dnd",xp=\'<br data-s="">\',pd=n=>Zc(n)+(n===""||n.endsWith(`\n`)?xp:""),Ai=n=>n.nodeName==="IMG"?n.getAttribute("data-cm-editor-emoji"):null;function vd(n){let e="",s=null;if(n.nodeType===Node.ELEMENT_NODE){let t=n.lastChild;for(;t?.lastChild&&t.nodeName!=="BR";)t=t.lastChild;t?.nodeName==="BR"&&(s=t)}let r=t=>{for(let a of t.childNodes)a.nodeType===Node.TEXT_NODE?e+=a.data:a.nodeName==="BR"?a!==s&&!a.hasAttribute("data-s")&&(e+=`\n`):a.nodeName==="IMG"?e+=Ai(a)??"":(/^(DIV|P)$/.test(a.nodeName)&&e&&!e.endsWith(`\n`)&&(e+=`\n`),r(a))};return r(n),e}function fd(n,e,s){let r=document.createRange();return r.selectNodeContents(n),r.setEnd(e,s),vd(r.cloneContents()).length}function mn(n){let e=window.getSelection();if(!e?.rangeCount||!n.contains(e.anchorNode)||!n.contains(e.focusNode))return null;let s=fd(n,e.anchorNode,e.anchorOffset),r=fd(n,e.focusNode,e.focusOffset);return{start:Math.min(s,r),end:Math.max(s,r)}}function Ri(n,e,s=e){let r=l=>{let d=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:$=>$.nodeType===Node.TEXT_NODE||Ai($)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}),f=l,b=[n,0];for(let $=d.nextNode();$;$=d.nextNode())if($.nodeType===Node.TEXT_NODE){let w=$.data.length;if(f<=w)return[$,f];f-=w,b=[$,w]}else{let w=$.parentNode,x=Array.from(w.childNodes).indexOf($),C=Ai($).length;if(f<=C)return[w,x+ +(f>C/2)];f-=C,b=[w,x+1]}return b},t=document.createRange();t.setStart(...r(e)),t.setEnd(...r(s));let a=window.getSelection();a?.removeAllRanges(),a?.addRange(t)}var At=null,Hi=new Set;typeof fetchData<"u"&&fetchData.then(n=>{At=n,Hi.forEach(e=>e())}).catch(()=>{});function ar(n){if(!At)return null;let e=n.trim().split("#")[0].replace(/^\\/+|\\/+$/g,""),s=(document.body.dataset.basepath??"").replace(/^\\/+|\\/+$/g,"");if(s&&e.startsWith(s+"/")&&(e=e.slice(s.length+1)),e=e.replace(/\\.(md|html)$/,""),e===""&&(e="index"),At[e])return e;if(At[`${e}/index`])return`${e}/index`;let r=e.toLowerCase(),t=Object.keys(At);return t.find(a=>a.toLowerCase()===r)??t.find(a=>a.toLowerCase().endsWith("/"+r))??t.find(a=>At[a].title.toLowerCase()===r.replace(/-/g," "))??null}function Mp(n){return(new DOMParser().parseFromString(At?.[n]?.content??"","text/html").documentElement.textContent??"").replace(/\\s+/g," ").trim().slice(0,400)}function wd(n){try{let e=new URL(n,window.location.href);return e.origin===window.location.origin?ar(decodeURIComponent(e.pathname)):null}catch{return null}}var $d=/\\[\\[([^\\]|#]+)(?:#[^\\]|]*)?(?:\\|([^\\]]+))?\\]\\]|(https?:\\/\\/[^\\s<]+[^\\s<.,;:!?)\\]\'"])/g;function kp(n){let e=[];for(let s of n.matchAll($d)){let r=s[1]?ar(s[1]):wd(s[3]);r&&!e.includes(r)&&e.push(r)}return e}function Ed(n){let{panel:e,side:s,href:r}=n,t={room:"",timeline:"",view:"chat",forumQuery:"",forumSort:"top",itemReply:"",itemDrafts:new Map,itemFolded:new Set,itemError:"",peopleMore:!1,picker:!1,pickerQuery:"",draft:"",replyTo:"",adding:"",addDraft:"",sendError:"",files:[],cleared:null,away:!1,asideOpen:!1,moreFor:"",copied:"",confirmDelete:"",editing:"",stash:null,jump:null,renaming:"",descOpen:!1,roomMenu:"",search:null,select:null},a=()=>[...g.rooms.values()].filter(o=>!o.parent||!g.rooms.has(o.parent)),l=o=>[...g.rooms.values()].filter(i=>i.parent===o.id).sort((i,c)=>c.latest-i.latest),d=o=>[o,...l(o)],f=(o,i=o)=>g.users.get(o)?.name??i,b=o=>[o,...l(o)].flatMap(i=>g.messages.get(i.id)??[]).sort((i,c)=>i.at-c.at),$=new Set,w=["pin","order"],x=new Map,C=()=>`gsn-chat-inquiries:${g.server||Et().url}`,L=()=>{let o=C(),i=x.get(o);if(!i){i=new Set;try{let c=JSON.parse(localStorage.getItem(o)??"[]");if(Array.isArray(c))for(let m of c)typeof m=="string"&&(m.startsWith("pin:")||m.startsWith("order:"))&&i.add(m)}catch{}x.set(o,i)}return i},W=(o,i)=>{let c=l(o),m=new Map(c.map(_=>[`pin:${_.id}`,_])),h=[...i].flatMap(_=>{let ce=m.get(_);return ce?[ce]:[]}),u=c.filter(_=>!i.has(`pin:${_.id}`)),p=new Map([...i].map((_,ce)=>[_,ce])),E=O.get(G(o.id))??[],j=S(),Y=Number.MAX_SAFE_INTEGER,H=(_,ce)=>{let he=_.indexOf(ce);return he<0?Y:he},q=new Map(c.map((_,ce)=>[_.id,ce]));return u.sort((_,ce)=>(p.get(`order:${_.id}`)??Y)-(p.get(`order:${ce.id}`)??Y)||H(E,_.id)-H(E,ce.id)||H(j,_.id)-H(j,ce.id)||q.get(_.id)-q.get(ce.id)),{pin:h,order:u}},G=o=>`${C()}\n${o}`,I=()=>`gsn-chat-recent:${g.server||Et().url}`,ne=null,S=()=>{let o=I();if(ne?.key!==o){let i=[];try{let c=JSON.parse(localStorage.getItem(o)??"[]");Array.isArray(c)&&(i=c.filter(m=>typeof m=="string"))}catch{}ne={key:o,ids:i}}return ne.ids},O=new Map,be=o=>{let i=l(o),c=new Set(i.map(j=>j.id)),m=S(),h=j=>{let Y=m.indexOf(j);return Y<0?Number.MAX_SAFE_INTEGER:Y},u=i.map((j,Y)=>({id:j.id,i:Y})).sort((j,Y)=>h(j.id)-h(Y.id)||j.i-Y.i).map(({id:j})=>j),p=G(o.id),E=(O.get(p)??[]).filter(j=>c.has(j));E.length?c.has(t.timeline)&&!E.includes(t.timeline)&&(E=[t.timeline,...E]):E=u.slice(0,Ti),E=[...E,...u.filter(j=>!E.includes(j))].slice(0,Ti),O.set(p,E)},X=o=>{let i=S();if(i[0]===o)return;let c=[o,...i.filter(m=>m!==o)].slice(0,50);ne={key:I(),ids:c};try{localStorage.setItem(I(),JSON.stringify(c))}catch{}},ye="",Le=()=>{let o=ye?g.rooms.get(ye):void 0;if(o){ye="";let u=o.parent&&g.rooms.has(o.parent)?o.parent:o.id;t.room!==u&&(t.forumQuery=""),t.room=u,$.delete(G(t.room)),t.timeline=o.id}let i=t.jump?g.rooms.get(t.jump.room):void 0;i&&t.timeline!==i.id&&(t.room=i.parent&&g.rooms.has(i.parent)?i.parent:i.id,$.delete(G(t.room)),t.timeline=i.id);let c=a(),m=g.rooms.get(t.room);if((!m||m.parent)&&(m=c.find(u=>u.joined)??c[0],t.room=m?.id??"",t.timeline=""),!m)return;g.loadThreads(m.id),t.view==="forum"&&g.loadTallies(l(m).map(u=>u.id)),d(m).some(u=>u.id===t.timeline)||(t.timeline=m.id),t.view==="item"&&t.timeline===m.id&&(t.view="forum"),t.view==="item"&&g.loadTallies([t.timeline]),g.setActive(t.view==="chat"||t.view==="item"?t.timeline:""),Me()},Me=()=>{if(ye||t.jump||!t.timeline)return;let o=t.view==="chat"?`#r/${encodeURIComponent(t.timeline)}`:t.view==="item"?`#item/${encodeURIComponent(t.timeline)}`:`#${t.view}/${encodeURIComponent(t.room)}`;window.location.hash!==o&&window.history.replaceState(window.history.state,"",o)},N=o=>o?\'<span class="gsn-cm-unread-dot"><span class="gsn-sr">Unread messages</span></span>\':"",M=(o,i)=>o.unread+(i?0:l(o).reduce((c,m)=>c+m.unread,0)),D=o=>o?`<span class="gsn-cm-inquiry-unread" aria-label="${o} unread messages">${o>99?"99+":o}</span>`:"",A=()=>{if(!n.me)return;let o=g.me,{label:i,dot:c}=gl(),m=o?.name||Et().name||"Guest";n.me.innerHTML=`\n      <button type="button" class="gsn-cm-me" data-cm="settings" aria-haspopup="dialog" title="Preferences">\n        <span class="gsn-cm-me-av">${hs({id:o?.id??m,name:m,avatar:o?.avatar})}<span class="gsn-cm-dot ${c}"></span></span>\n        <span class="gsn-cm-me-text"><b>${v(m)}</b><small>${v(i)}</small></span>\n        ${me("gear")}\n        <span class="gsn-sr">Preferences</span>\n      </button>`},Q=()=>{let o=g.rooms.get(t.room),i=L(),c=H=>{let q=H==="room"?"Room":"Inquiry";return t.adding===H?`<form class="gsn-cm-adder" data-cm-form="add"><input name="title" placeholder="${q} title" aria-label="New ${q.toLowerCase()} title" value="${v(t.addDraft)}" maxlength="80" /></form>`:""},m=H=>{let q=l(H);q.some(U=>U.id===t.timeline)&&X(t.timeline),q.some(U=>i.has(`pin:${U.id}`)||i.has(`order:${U.id}`))||be(H);let ce=W(H,i),he=w.flatMap(U=>ce[U]),Ae=he.findIndex(U=>U.id===t.timeline),Z=Ae>=ce.pin.length,re=Math.max(Ti,ce.pin.length+Number(Z));if(ce.pin.length&&Ae>0){let[U]=he.splice(Ae,1);he.unshift(U)}let $e=he.slice(0,re),Ie=he.slice(re).reduce((U,ee)=>U+ee.unread,0);return`<div class="gsn-cm-room-contents">\n        ${it()?"":c("thread")}\n        <ul class="gsn-cm-inquiries">${$e.map(U=>`<li>\n          <button type="button" class="gsn-cm-item${U.id===t.timeline?" on":""}" data-cm-thread="${v(U.id)}" aria-current="${U.id===t.timeline}">\n            <span class="gsn-cm-inquiry-mark" aria-hidden="true"></span>\n            <span class="gsn-cm-name">${qe(U.title)}</span>${D(U.unread)}\n          </button></li>`).join("")}</ul>\n        <button type="button" class="gsn-cm-inquiry-action" data-cm="inquiry-index" aria-haspopup="dialog">All ${he.length} ${he.length===1?"inquiry":"inquiries"} <span aria-hidden="true">\\u2192</span>${D(Ie)}</button>\n      </div>`},h=H=>{let q=H.id===o?.id,_=q&&!$.has(G(H.id)),ce=`gsn-room-inquiries-${encodeURIComponent(H.id)}`;return`<li class="gsn-cm-room${q?" active":""}">\n        <div class="gsn-cm-room-row${t.timeline===H.id?" on":""}">\n          <button type="button" class="gsn-cm-room-toggle" data-cm="toggle-room" data-room="${v(H.id)}" aria-label="${_?"Collapse":"Expand"} ${v(H.title)}" aria-expanded="${_}"${q?` aria-controls="${ce}"`:""}>${me("chevron")}</button>\n          <button type="button" class="gsn-cm-item" data-cm-room="${v(H.id)}" aria-current="${t.timeline===H.id}"><span class="gsn-cm-name">${qe(H.title)}</span>${Ks(H.id)?`<span class="gsn-cm-muted" title="Muted">${me("bellOff")}</span>`:""}<span class="gsn-cm-room-unread">${N(M(H,_))}</span></button>\n          ${it()?"":`<button type="button" class="gsn-cm-add" data-cm-add="thread" data-room="${v(H.id)}" aria-label="New inquiry in ${v(H.title)}" title="New inquiry" aria-expanded="${_&&t.adding==="thread"}">${me("plus")}</button>`}\n        </div>\n        ${q?`<div id="${ce}" class="gsn-cm-room-reveal" data-open="${_}"${_?"":" inert"}><div class="gsn-cm-room-reveal-clip">${m(H)}</div></div>`:""}\n      </li>`},u=H=>`<li><button type="button" class="gsn-cm-item away${H.id===o?.id?" on":""}" data-cm-room="${v(H.id)}" title="Open ${v(H.title)}"><span class="gsn-cm-name">${qe(H.title)}<small>${H.members.size} member${H.members.size===1?"":"s"}</small></span></button></li>`,p=a(),E=p.filter(H=>H.joined&&!H.private),j=p.filter(H=>H.joined&&H.private),Y=p.filter(H=>!H.joined&&H.id!==o?.id);o&&!o.joined&&E.push(o),s.innerHTML=`\n      <section class="gsn-cm-sec">\n        <header>\n          <h3>Rooms</h3>\n          ${it()?"":`<button type="button" class="gsn-cm-add" data-cm-add="room" aria-label="New room" title="New room">${me("plus")}</button>`}\n        </header>\n        ${c("room")}\n        <ul class="gsn-cm-rooms">${E.map(h).join("")||\'<li class="gsn-cm-quiet">No rooms yet.</li>\'}</ul>\n      </section>\n      ${j.length?`<section class="gsn-cm-sec"><header><h3>Private</h3></header><ul class="gsn-cm-rooms">${j.map(h).join("")}</ul></section>`:""}\n      ${Y.length?`<section class="gsn-cm-sec"><header><h3>Other rooms</h3></header><ul class="gsn-cm-rooms">${Y.map(u).join("")}</ul></section>`:""}`},T=(o,i,c)=>{let m=i.closest(".gsn-cm-room"),h=m?.querySelector(".gsn-cm-room-reveal");if(!h)return;h.dataset.open=String(c),h.inert=!c,i.setAttribute("aria-expanded",String(c)),i.setAttribute("aria-label",`${c?"Collapse":"Expand"} ${o.title}`);let u=m?.querySelector(".gsn-cm-room-unread");u&&(u.innerHTML=N(M(o,c))),!c&&t.adding==="thread"&&(t.adding="",t.addDraft="",h.querySelector(".gsn-cm-adder")?.remove(),m?.querySelector(\'[data-cm-add="thread"]\')?.setAttribute("aria-expanded","false"))},z=o=>`\n    <a class="gsn-cm-card" href="${v(r(o))}">\n      ${me("doc")}\n      <span><b>${v(At?.[o]?.title??o)}</b><small>${v(Mp(o))}</small></span>\n      ${me("out")}\n    </a>`,fe="https://github.com/graphsociety/content",ge=o=>{let i=o.split("#")[0].trim(),c=i.toLowerCase().replace(/^\\/+|\\/+$/g,"").replace(/\\.md$/,"").replace(/\\s+/g,"-")+".md",m=`${fe}/new/main?filename=${encodeURIComponent(c)}`;return`\n    <div class="gsn-cm-card missing">\n      ${me("doc")}\n      <span><b>${v(i)}</b><small>This note doesn\'t exist yet.</small></span>\n      <a class="gsn-cm-card-act" href="${v(m)}" target="_blank" rel="noopener noreferrer" title="Write ${v(c)} in graphsociety/content">Create it${me("plus")}</a>\n    </div>`},pe=o=>{let i=/\\/(?:chat|communications)(?:\\.html)?\\/?#m\\/([^/\\s]+)\\/([^/\\s]+)$/.exec(o);if(!i)return"";let c="",m="";try{c=decodeURIComponent(i[1]),m=decodeURIComponent(i[2])}catch{return""}let h=g.rooms.get(c),u=h?.parent?g.rooms.get(h.parent):void 0,p=\'<span class="gsn-cm-ml-sep" aria-hidden="true">\\u203A</span>\',E=h?u?`${me("hash")}<span>${v(u.title)}</span>${p}${me("thread")}<span>${v(h.title)}</span>`:`${me("hash")}<span>${v(h.title)}</span>`:`${me("hash")}<span>unknown room</span>`,j=g.findMessage(m),Y=j?`${f(j.from.id,j.from.name)}: ${j.text.replace(/\\s+/g," ").slice(0,120)}`:"Jump to message",H=`${r("chat")}#m/${encodeURIComponent(c)}/${encodeURIComponent(m)}`;return`<a class="gsn-cm-msglink" href="${v(H)}" data-cm-goto="${v(c)}" data-id="${v(m)}" title="${v(Y)}">${E}${p}<span class="gsn-cm-ml-msg" aria-label="message">${me("reply")}</span></a>`},Te=(o,i=90)=>{let c=o.replace(/\\[\\[([^\\]|]+)(?:\\|([^\\]]+))?\\]\\]/g,(p,E,j)=>j??E).replace(/\\s+/g," ").trim(),m="",h=i,u=0;for(let p of c.matchAll(/https?:\\/\\/\\S+/g)){if(h<=0)break;let E=c.slice(u,p.index);if(m+=v(E.slice(0,h)),h-=E.length,u=p.index+p[0].length,h<=0)break;let j=pe(p[0]);m+=j||v(p[0].slice(0,h)),h-=j?12:p[0].length}return h>0&&(m+=v(c.slice(u).slice(0,h))),m},Ze=(o,i=!1)=>{let c=g.emoji.get(o);if(!c)return null;let m=c.staticUrl&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,h=c.width&&c.height?` style="aspect-ratio:${c.width}/${c.height}"`:"",u=i?` contenteditable="false" data-cm-editor-emoji="${v(o)}"`:"";return`<img class="gsn-cm-ce" src="${v(m?c.staticUrl:c.url)}" alt="${v(o)}" title="${v(c.alt??o)}" loading="lazy" referrerpolicy="no-referrer" draggable="false"${h}${u} />`};ii((o,i)=>Ze(o,i==="edit")),ai(o=>{let i=g.users.get(o);return i?{name:i.name,me:i.id===g.me?.id}:null});let Be=o=>Ze(o)??v(o),qe=o=>o.split(/(:[A-Za-z0-9_+-]+:)/).map((i,c)=>c%2?Be(i):v(i)).join(""),at=o=>{let i=[],c=[],m=({wiki:u,raw:p,url:E})=>{if(u){let H=ar(u);if(!H&&At){let _=u.split("#")[0].trim().toLowerCase();_&&!c.some(ce=>ce.split("#")[0].trim().toLowerCase()===_)&&c.push(u)}if(!H)return`<span class="gsn-cm-broken">${v(p)}</span>`;i.includes(H)||i.push(H);let q=_=>`<span class="gsn-cm-wiki-mark">${_}</span>`;return`<a class="gsn-cm-wiki" href="${v(r(H))}">${q("[[")}${v(p.slice(2,-2))}${q("]]")}</a>`}let j=pe(E);if(j)return j;let Y=wd(E);return Y&&!i.includes(Y)&&i.push(Y),Y?`<a href="${v(r(Y))}">${v(At?.[Y]?.title??E)}</a>`:`<a href="${v(E)}" target="_blank" rel="noopener noreferrer">${v(E)}</a>`};return{html:Qc(o).map(u=>el(u,m)).join(""),cards:i.map(z).join("")+c.map(ge).join("")}},_t=(o,i)=>{let{html:c,cards:m}=at(o);return`<div class="gsn-cm-text">${i?ke(c,i):c}</div>${m}`},Ce=o=>{try{let i=new URL(o,window.location.href),c=g.server?new URL(g.server.replace(/^ws/,"http")):null;return i.host===window.location.host||!!c&&i.host===c.host}catch{return!1}},_e=o=>{let i;try{i=new URL(o)}catch{return null}let c=i.hostname.replace(/^(www|m|music)\\./,""),m="";if(c==="youtu.be"?m=i.pathname.slice(1).split("/")[0]:(c==="youtube.com"||c==="youtube-nocookie.com")&&(i.pathname==="/watch"?m=i.searchParams.get("v")??"":m=/^\\/(?:shorts|live|embed)\\/([^/]+)/.exec(i.pathname)?.[1]??""),!/^[\\w-]{11}$/.test(m))return null;let h=i.searchParams.get("t")??i.searchParams.get("start")??"",u=/^(?:(\\d+)h)?(?:(\\d+)m)?(?:(\\d+)s?)?$/.exec(h),p=u?Number(u[1]??0)*3600+Number(u[2]??0)*60+Number(u[3]??0):0;return{id:m,start:p}},Re=o=>{let i=new Set,c=[];for(let[m]of o.matchAll(/https?:\\/\\/[^\\s<>()\\]]+/g)){let h=_e(m);h&&!i.has(h.id)&&(i.add(h.id),c.push(h))}return c},k=new Map,K=o=>{if(k.has(o))return;k.set(o,null);let i=`https://www.youtube.com/watch?v=${o}`;fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(i)}`).then(c=>c.ok?c.json():null).then(c=>{!c||typeof c.title!="string"||(k.set(o,{title:c.title,author:typeof c.author_name=="string"?c.author_name:"",authorUrl:typeof c.author_url=="string"?c.author_url:""}),Ot())}).catch(()=>{})},Ee=(o,i)=>{K(o.id);let c=k.get(o.id),m=`https://www.youtube.com/watch?v=${v(o.id)}${o.start?`&amp;t=${o.start}s`:""}`,h=c?.title??i??"";return`<div class="gsn-cm-yt">\n      <small>YouTube</small>\n      ${c?.author?c.authorUrl?`<a class="gsn-cm-yt-author" href="${v(c.authorUrl)}" target="_blank" rel="noopener noreferrer">${v(c.author)}</a>`:`<span class="gsn-cm-yt-author">${v(c.author)}</span>`:""}\n      ${h?`<a class="gsn-cm-yt-title" href="${m}" target="_blank" rel="noopener noreferrer">${v(h)}</a>`:""}\n      <div class="gsn-cm-yt-frame">\n        <img src="https://i.ytimg.com/vi/${v(o.id)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer" />\n        <span class="gsn-cm-yt-btns">\n          <button type="button" data-cm-yt="${v(o.id)}" data-start="${o.start}" aria-label="Play${h?` ${v(h)}`:" the video"}" title="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button>\n          <a href="${m}" target="_blank" rel="noopener noreferrer" aria-label="Open on YouTube" title="Open on YouTube">${me("out")}</a>\n        </span>\n      </div>\n    </div>`},je=o=>{let i=o.closest(".gsn-cm-yt-frame");if(!i)return;let c=new URLSearchParams({autoplay:"1",rel:"0"}),m=Number(o.dataset.start);m>0&&c.set("start",String(m));let h=document.createElement("iframe");h.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(o.dataset.cmYt)}?${c}`,h.title="YouTube video",h.allow="autoplay; encrypted-media; picture-in-picture; fullscreen",h.allowFullscreen=!0,h.referrerPolicy="strict-origin-when-cross-origin",i.classList.add("playing"),i.replaceChildren(h)},ze=(o,{showImage:i=!0}={})=>{let c=o.og,m=c.site;if(!m)try{m=new URL(o.url).hostname.replace(/^www\\./,"")}catch{}let h;i&&(o.imagePreview?.startsWith("blob:")?h={...o.image,url:o.imagePreview}:o.image&&Ce(o.image.url)&&(h=o.image));let u=o.color&&/^#[\\da-f]{6}$/i.test(o.color)?o.color:void 0;return`<a class="gsn-cm-og${h?" has-img":""}"${u?` style="--gsn-og-color:${u}"`:""} href="${v(o.url)}" target="_blank" rel="noopener noreferrer">\n      <span class="gsn-cm-og-text">\n        ${m?`<small>${v(m)}</small>`:""}\n        ${c.title?`<b>${v(c.title)}</b>`:""}\n        ${c.description?`<span class="gsn-cm-og-desc">${v(c.description)}</span>`:""}\n      </span>\n      ${h?`<img src="${v(h.url)}" alt="${v(h.alt??"")}"${h.width&&h.height?` width="${h.width}" height="${h.height}"`:""} loading="lazy" referrerpolicy="no-referrer" />`:""}\n    </a>`},se=o=>{let i=Re(o.embeds.filter(p=>p.kind==="link").map(p=>p.url??"").join(`\n`)),c=new Set(i.map(p=>p.id)),m=o.embeds.filter(p=>!p.previewImage&&!(p.kind!=="upload"&&p.url&&c.has(_e(p.url)?.id??""))),h=p=>o.embeds.find(E=>E.url&&_e(E.url)?.id===p)?.og?.title,u=i.map(p=>Ee(p,h(p.id))).join("")+m.map(p=>tt(p,o)).join("");return u?`<div class="gsn-cm-embeds">${u}</div>`:""},Ge=o=>{try{return!!g.server&&new URL(o).host===new URL(g.server.replace(/^ws/,"http")).host}catch{return!1}},Ye=(o,i)=>{let c=`${i.id}:${o.id}`,m=sr(o,!!o.url&&Ge(o.url));return`<div class="gsn-cm-term${m==="Live"?" live":""}">\n      <header><b>${v(o.title||"Terminal")}</b><span class="gsn-cm-term-status" data-term-status="${v(c)}">${m}</span><button type="button" data-cm-term="copy" data-key="${v(c)}" aria-label="Copy the output" title="Copy">${me("copy")}</button><button type="button" data-cm-term="expand" data-key="${v(c)}" data-title="${v(o.title)}" aria-label="Show full screen" title="Expand">${me("expand")}</button></header>\n      <div class="gsn-cm-term-screen" data-term-key="${v(c)}"></div>\n    </div>`},tt=(o,i)=>{if(o.kind==="terminal")return Ye(o,i);if(o.kind==="link"&&o.url){let c=!o.og?.description||!o.image||!o.color?Hn.get(g.server,o.url):void 0;return ze({...o,color:o.color??c?.color,image:o.image??c?.image,imagePreview:o.imageEmbedId?void 0:c?.imagePreview,og:{title:o.title,...o.og,...c?.og}})}if(o.kind!=="upload"&&o.url&&o.og)return ze(o);if(!o.url)return`<div class="gsn-cm-file pending">${me("clip")}<span>Uploading ${v(o.title)}\\u2026</span></div>`;if(o.image){let c=o.image.width??320,m=o.image.height??200;return`<a class="gsn-cm-shot" href="${v(o.url)}" target="_blank" rel="noopener noreferrer" title="${v(o.title)}"><img src="${v(o.image.url)}" alt="${v(o.image.alt??o.title)}" width="${c}" height="${m}" loading="lazy" referrerpolicy="no-referrer" style="aspect-ratio:${c}/${m};width:min(100%, ${Math.min(c,Math.round(320*c/m))}px)" /></a>`}return`<a class="gsn-cm-file${hd(o.title)?" pdf":""}" href="${v(o.url)}" target="_blank" rel="noopener noreferrer">${ud(o.title)}<span>${v(o.title)}</span>${me("out")}</a>`},We=o=>`<button type="button" class="gsn-cm-thread-chip" data-cm-thread="${v(o.id)}" title="Open the thread ${v(o.title)}"><span class="gsn-cm-thread-arrow" aria-hidden="true">\\u21B3</span><b>${qe(o.title)}</b>${o.unread?`<span class="gsn-cm-thread-new">${o.unread} new</span>`:""}<time>${v(Ep(o.latest)||"")}</time></button>`,vt=o=>{let i=new Date(o),c=new Date,m=new Date;return m.setDate(c.getDate()-1),i.toDateString()===c.toDateString()?"Today":i.toDateString()===m.toDateString()?"Yesterday":i.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric",...i.getFullYear()===c.getFullYear()?{}:{year:"numeric"}})},F=o=>{let i=[...new Map(o.map(c=>[c.id,c])).values()].map(c=>{let m=g.users.get(c.id)?.name??c.name;return`<b>${v(m)}</b>${m!==c.id?` <span>(@${v(c.id)})</span>`:""}`});if(i.length>Ci){let c=[...new Map(o.map(m=>[m.id,m])).values()].slice(Ci-1).map(m=>g.users.get(m.id)?.name??m.name);return`${i.slice(0,Ci-1).join(", ")} and <abbr title="${v(c.join(", "))}">${c.length} others</abbr>`}return i.length>1?`${i.slice(0,-1).join(", ")} and ${i.at(-1)}`:i[0]},te=o=>{let i=new Map;for(let u of o){for(let p of u.joined){let E=i.get(p.id);i.set(p.id,{who:p,first:E?E.first:!0,last:!0})}for(let p of u.left){let E=i.get(p.id);i.set(p.id,{who:p,first:E?E.first:!1,last:!1})}}let c=[...i.values()].filter(u=>u.last&&u.first).map(u=>u.who),m=[...i.values()].filter(u=>!u.last&&!u.first).map(u=>u.who);return!c.length&&!m.length?"":`<p class="gsn-cm-event">${[c.length?`${F(c)} joined`:"",m.length?`${F(m)} left`:""].filter(Boolean).join(" \\xB7 ")}</p>`},we=(o,i)=>{let c=g.frontier(o),m=i.filter(Z=>Z.at>c),h=(g.memberEvents.get(o)??[]).filter(Z=>Z.log>c),u=g.rooms.get(o),p=new Set(m.map(Z=>Z.id)),E=new Map,j=[];for(let Z of u&&!u.parent?l(u):[])Z.root&&p.has(Z.root)?E.set(Z.root,[...E.get(Z.root)??[],Z]):(!Z.root||!i.some(re=>re.id===Z.root))&&j.push(Z);let Y=Z=>Number(Z.id)>1e12?Number(Z.id):Z.latest,H=[...m.map(Z=>({at:Z.at,msg:Z})),...h.map(Z=>({at:Z.log,event:Z})),...j.filter(Z=>Y(Z)>c).map(Z=>({at:Y(Z),thread:Z}))].sort((Z,re)=>Z.at-re.at),q="",_="",ce=[],he=null,Ae=()=>{let Z=ce.length?te(ce):"";Z&&(q+=Z,he=null),ce=[]};for(let Z of H){let re=new Date(Z.at).toDateString();if(re!==_&&(Ae(),_=re,he=null,q+=`<p class="gsn-cm-day"><span>${v(vt(Z.at))}</span></p>`),Z.event)ce.push(Z.event);else if(Z.thread)Ae(),q+=`<div class="gsn-cm-threadline">${We(Z.thread)}</div>`,he=null;else{Ae();let $e=Z.msg,Ie=!!he&&he.from.id===$e.from.id&&!$e.replyTo&&$e.at-he.at<ld;q+=Ue($e,Ie),he=$e;let U=E.get($e.id);U&&(q+=`<div class="gsn-cm-threadline">${U.map(We).join("")}</div>`,he=null)}}return Ae(),q},oe=()=>`gsn-chat-reactions:${JSON.stringify([g.server,g.me?.id])}`,Oe=o=>{let i=g.emoji.get(o);return i?!i.hidden:!o.startsWith(":")},He=(o,i)=>{if(!i)return;let c=oe();g.toggleReaction(o,i).then(m=>{m&&(Ul(c,i),Ot())}).catch(hn)},ie=(o,i)=>{let c=o.reactions.get(i)??[];return`<div class="gsn-cm-react-shortcuts" role="group" aria-label="Frequent reactions">${Dl(oe(),Oe).map(h=>{let u=`React with ${g.emoji.get(h)?.alt??h}`;return`<button type="button" data-cm-react="${v(o.id)}" data-emoji="${v(h)}" aria-pressed="${c.includes(h)}" aria-label="${v(u)}" data-tip="${v(u)}">${Be(h)}</button>`}).join("")}</div>`},Ve=(o,i,c)=>`<button type="button" role="menuitem" class="gsn-cm-act-icon" ${c} aria-label="${v(o)}" data-tip="${v(o)}">${me(i)}</button>`,xe=o=>{if(o.notice)return"";let i=g.me?.id??"",c=`Reply to ${f(o.from.id,o.from.name)}`;return t.moreFor===o.id?`<div class="gsn-cm-acts open" role="menu" aria-label="Message actions">\n        ${it()?"":`${Ve("Add reaction","addReaction",`data-cm-react-open="${v(o.id)}" aria-haspopup="dialog"`)}\n        ${Ve("Start thread","threadFrom",`data-cm-thread-from="${v(o.id)}"`)}`}\n        ${Ve("Select messages","selectMessages",`data-cm-pick-from="${v(o.id)}"`)}\n        ${o.text?Ve(t.copied===`text:${o.id}`?"Copied":"Copy text","copyText",`data-cm-copy="${v(o.id)}"`):""}\n        ${Ve(t.copied===`link:${o.id}`?"Copied":"Copy link","copyLink",`data-cm-link="${v(o.id)}"`)}\n        ${!it()&&i&&o.from.id===i&&o.text?Ve("Edit message","editMessage",`data-cm-edit="${v(o.id)}"`):""}\n        ${!it()&&i&&o.from.id===i?t.confirmDelete===o.id?`<button type="button" role="menuitem" class="danger confirm" data-cm-delete="${v(o.id)}" aria-label="Confirm delete?" data-tip="Confirm delete?">Yes</button>`:Ve("Delete","trash",`data-cm-delete="${v(o.id)}"`).replace(\'class="gsn-cm-act-icon"\',\'class="gsn-cm-act-icon danger"\'):""}\n        ${it()?"":Ve(c,"replyTo",`data-cm-reply="${v(o.id)}"`)}\n      </div>`:it()?`<div class="gsn-cm-acts" role="toolbar" aria-label="Message actions">\n        <button type="button" data-cm-more="${v(o.id)}" aria-label="More actions" aria-haspopup="menu" aria-expanded="false" data-tip="More">${me("more")}</button>\n      </div>`:`<div class="gsn-cm-acts" role="toolbar" aria-label="Message actions">\n        ${ie(o,i)}\n        <button type="button" class="gsn-cm-add-reaction" data-cm-react-open="${v(o.id)}" aria-haspopup="dialog" aria-label="Add reaction" data-tip="Add reaction">${me("addReaction")}</button>\n        <button type="button" class="gsn-cm-act-icon" data-cm-reply="${v(o.id)}" aria-label="${v(c)}" data-tip="${v(c)}">${me("replyTo")}</button>\n        <button type="button" class="gsn-cm-act-icon" data-cm-thread-from="${v(o.id)}" aria-label="Create thread" data-tip="Create thread">${me("threadFrom")}</button>\n        <button type="button" data-cm-more="${v(o.id)}" aria-label="More actions" aria-haspopup="menu" aria-expanded="false" data-tip="More">${me("more")}</button>\n      </div>`},le=o=>{let i=e.querySelector(`[data-msg="${CSS.escape(o)}"] > .gsn-cm-acts`),c=g.findMessage(o);if(!i||!c)return Pe();i.parentElement&&Zn.delete(i.parentElement),i.outerHTML=xe(c)},ke=(o,i)=>{if(!i.edited)return o;let c=\'<span class="gsn-cm-edited" title="Edited">(edited)</span>\';return/<\\/p>$/.test(o)?o.replace(/<\\/p>$/,` ${c}</p>`):`${o}${c}`},Ne=o=>{let i=g.findMessage(o);!i||i.from.id!==g.me?.id||!i.text||(t.editing||(t.stash={draft:t.draft,replyTo:t.replyTo}),t.editing=o,t.draft=i.text,t.replyTo="",t.sendError="",Cr(),et(),ct())},De=()=>{t.editing&&(t.editing="",t.draft=t.stash?.draft??"",t.replyTo=t.stash?.replyTo??"",t.stash=null,t.sendError="",Cr())},Ue=(o,i=!1)=>{if(o.notice)return`\n    <article class="gsn-cm-msg notice" data-msg="${v(o.id)}">\n      <header><b>System message to you (~private)</b><time datetime="${new Date(o.at).toISOString()}">${v(rr(o.at))}</time></header>\n      ${o.text?_t(o.text):""}\n    </article>`;let c=g.me?.id??"",m=new Map;for(let E of o.reactions.values())for(let j of E)m.set(j,(m.get(j)??0)+1);let h=o.reactions.get(c)??[],u=o.replyTo?g.findMessage(o.replyTo):void 0,p=f(o.from.id,o.from.name);return`\n    <article class="gsn-cm-msg${i?" cont":""}${o.notice?" notice":""}${Wd(o.text)?" mentions-me":""}${t.editing===o.id?" editing":""}" data-msg="${v(o.id)}">\n      ${i?`<time class="gsn-cm-gutter" datetime="${new Date(o.at).toISOString()}">${v(rr(o.at).replace(/\\s?[AP]M$/i,""))}</time>`:hs({id:o.from.id,name:p,avatar:g.users.get(o.from.id)?.avatar})}\n      <div class="gsn-cm-msg-main">\n        ${u?`<p class="gsn-cm-quote">${hs({id:u.from.id,name:f(u.from.id,u.from.name),avatar:g.users.get(u.from.id)?.avatar},"sm")}<b>${v(f(u.from.id,u.from.name))}</b><span class="gsn-cm-quote-text">${Te(u.text)||(u.embeds.length?"<i>Attachment</i>":"")}</span></p>`:""}\n        ${i?"":`<header><b>${v(p)}</b>${Ji(o.from.id)}${p!==o.from.id&&o.from.id&&!o.from.id.startsWith("~")?`<span class="gsn-cm-handle">@${v(o.from.id)}</span>`:""}<time datetime="${new Date(o.at).toISOString()}">${v(rr(o.at))}</time></header>`}\n        ${o.text?_t(o.text,o):""}\n        ${se(o)}\n        ${m.size?`<p class="gsn-cm-reacts">${[...m].map(([E,j])=>`<button type="button" class="${h.includes(E)?"on":""}" data-cm-react="${v(o.id)}" data-emoji="${v(E)}" aria-pressed="${h.includes(E)}"${it()?\' aria-disabled="true"\':""} aria-label="${v(g.emoji.get(E)?.alt??E)} ${j}"><span class="gsn-cm-e">${Be(E)}</span>${j}</button>`).join("")}${it()?"":`<button type="button" class="gsn-cm-react-add" data-cm-react-open="${v(o.id)}" aria-haspopup="dialog" aria-label="Add reaction" title="Add reaction">${me("addReaction")}</button>`}</p>`:""}\n      </div>\n      ${xe(o)}\n    </article>`},rt=()=>{if(!t.picker)return"";let o=t.pickerQuery.trim().toLowerCase(),i=At?Object.entries(At).filter(([c,m])=>!o||m.title.toLowerCase().includes(o)||c.includes(o)).slice(0,8):[];return`<div class="gsn-cm-picker" role="dialog" aria-label="Link a note">\n      <input type="search" data-cm-picker-q placeholder="Find a note\\u2026" aria-label="Find a note" value="${v(t.pickerQuery)}" />\n      <ul>${i.length?i.map(([c,m])=>`<li><button type="button" data-cm-pick="${v(c)}">${me("doc")}<span>${v(m.title)}</span><small>${v(c)}</small></button></li>`).join(""):`<li class="gsn-cm-quiet">${At?"No notes match.":"Loading notes\\u2026"}</li>`}</ul>\n    </div>`},Se=o=>{let i=g.rooms.get(t.timeline)??o,c=g.messages.get(i.id),m=i===o?o.title:i.title;t.editing&&g.findMessage(t.editing)?.room!==i.id&&De();let h=t.replyTo?g.findMessage(t.replyTo):void 0,u=g.status!=="connected";return`<div class="gsn-cm-body gsn-cm-feed${c&&g.loadingOlder.has(i.id)?" loading-older":""}" aria-live="polite" aria-busy="${c?g.loadingOlder.has(i.id):!0}">${c?c.length?`<p class="gsn-cm-older${g.loadingOlder.has(i.id)?" loading":""}" aria-live="polite">${g.loadingOlder.has(i.id)?"Loading earlier messages\\u2026":g.hasOlder(i.id)?"":`The beginning of <em>${qe(m)}</em>.`}</p>${we(i.id,c)}`:`<p class="gsn-cm-quiet">No transmissions in <em>${qe(m)}</em> yet.${it()?"":" Start one below."}</p>`:g.sealed.has(i.id)?ua("room"):`<p class="gsn-cm-quiet">${g.status==="connected"?"Loading\\u2026":"Waiting for the connection\\u2026"}</p>`}</div>\n    ${y()}\n    ${t.select?Je(t.select):it()?Fd():em(m,h,u)}`},Ke=2,y=()=>`<div class="gsn-cm-present${t.away?" shown":""}"${t.away?"":" inert"}><div class="gsn-cm-present-bar"><span>You\'re viewing older messages</span><button type="button" data-cm="present">Jump to present</button></div></div>`,R=o=>{let i=o.clientHeight>0&&o.scrollHeight-o.scrollTop-o.clientHeight>o.clientHeight*Ke;if(i===t.away)return;t.away=i;let c=e.querySelector(".gsn-cm-present");c&&(!i&&c.contains(document.activeElement)&&kt()?.focus({preventScroll:!0}),c.classList.toggle("shown",i),c.toggleAttribute("inert",!i))},P=()=>{let o=e.querySelector(".gsn-cm-feed");if(!o)return;let i=o.scrollHeight-o.clientHeight,c=window.matchMedia("(prefers-reduced-motion: reduce)").matches;!c&&i-o.scrollTop>o.clientHeight*3&&(o.scrollTop=i-o.clientHeight*1.5),o.scrollTo({top:i,behavior:c?"auto":"smooth"})},B=o=>{let i=o?.closest?.(".gsn-cm-feed > .gsn-cm-msg:not(.notice)");return i&&e.contains(i)?i:null},V="a, button, input, textarea, select, label, summary, video, audio, iframe, .gsn-cm-term-screen",J=o=>{let i=B(o.target);return!i||o.button!==0||o.ctrlKey||o.metaKey||o.altKey?null:t.select||o.shiftKey&&!o.target.closest(V)?i:null},ve=()=>[...e.querySelectorAll(".gsn-cm-feed > .gsn-cm-msg:not(.notice)")].map(o=>o.dataset.msg??""),ae=o=>ve().flatMap(i=>{let c=o.ids.has(i)?g.findMessage(i):void 0;return c?[c]:[]}),Je=o=>{let i=o.ids.size,c=Ei(ve(),o.ids).length,m=g.rooms.get(t.room),h=Cn(),u=!it()&&g.status==="connected",p=[...o.ids].some(_=>g.findMessage(_)?.from.id!==g.me?.id),E=p?\' aria-disabled="true" title="You can only move your own messages"\':"",j=m?l(m).filter(_=>_.id!==h?.id):[],Y=m&&h&&h.id!==m.id?m:void 0,H=(_,ce,he)=>`<button type="button" role="menuitem" data-cm="sel-move" data-room="${v(_.id)}" title="${v(he)}">${me(ce)}<span>${qe(he)}</span></button>`,q=`<span class="gsn-cm-sel-pop">\n        <button type="button" class="gsn-cm-set-btn" data-cm="sel-menu" aria-haspopup="menu" aria-expanded="${o.menu}"${E}>Move to thread${me("chevron")}</button>\n        ${o.menu&&!p?`<div class="gsn-cm-sel-menu" role="menu" aria-label="Move to thread">${Y?H(Y,"hash",`Back to ${Y.title}`):""}${j.map(_=>H(_,"thread",_.title)).join("")}</div>`:""}\n      </span>`;return`<div class="gsn-cm-selbar" role="toolbar" aria-label="Selected messages" tabindex="-1">\n      <p class="gsn-cm-sel-info"><b role="status">${i} message${i===1?"":"s"} selected</b>${c>i&&!o.moving?\'<button type="button" data-cm="sel-between">Select between</button>\':""}${o.error?`<span class="gsn-cm-sel-error" role="alert">${v(o.error)}</span>`:""}</p>\n      <div class="gsn-cm-sel-acts">${o.moving?`<span class="gsn-cm-sel-moving" role="status">Moving ${o.moving} message${o.moving===1?"":"s"}\\u2026</span>`:`<button type="button" class="gsn-cm-set-btn quiet" data-cm="sel-cancel">Cancel</button>\n        <button type="button" class="gsn-cm-set-btn" data-cm="sel-copy">${o.copied?"Copied":"Copy to clipboard"}</button>\n        ${u&&(j.length||Y)?q:""}\n        ${u&&m?`<button type="button" class="gsn-cm-set-btn primary" data-cm="sel-new"${E}>New thread</button>`:""}`}</div>\n    </div>`},Ht=()=>{let o=document.activeElement;if(!o||!e.contains(o))return"";if(o.dataset.cmCheck)return`[data-cm-check="${CSS.escape(o.dataset.cmCheck)}"]`;if(!o.closest(".gsn-cm-selbar"))return"";let i=o.dataset.room?`[data-room="${CSS.escape(o.dataset.room)}"]`:"";return o.dataset.cm?`.gsn-cm-selbar [data-cm="${o.dataset.cm}"]${i}`:".gsn-cm-selbar"},gt=o=>{if(!o||!t.select)return;(e.querySelector(o)??e.querySelector(".gsn-cm-selbar"))?.focus({preventScroll:!0})},Ft=()=>{let o=e.querySelector(".gsn-cm-feed");if(!o)return;let i=t.select;o.setAttribute("aria-live",i?"off":"polite"),o.classList.toggle("selecting",!!i);for(let c of o.querySelectorAll(":scope > .gsn-cm-msg:not(.notice)")){let m=c.dataset.msg??"",h=!!i?.ids.has(m),u=c.querySelector(":scope > .gsn-cm-check");if(c.classList.toggle("picked",h),!i){u?.remove();continue}if(!u){let p=g.findMessage(m);u=document.createElement("button"),u.className="gsn-cm-check",u.setAttribute("type","button"),u.setAttribute("role","checkbox"),u.dataset.cmCheck=m,u.setAttribute("aria-label",p?`Message from ${f(p.from.id,p.from.name)}, ${rr(p.at)}`:"Message"),u.innerHTML=\'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>\',c.prepend(u)}u.setAttribute("aria-checked",String(h))}},xt=()=>{let o=e.querySelector(".gsn-cm-selbar");if(!t.select||!o)return Pe();let i=Ht();o.outerHTML=Je(t.select),Ft(),gt(i)},Qe=o=>{t.select={ids:new Set([o]),last:o,menu:!1,moving:0,copied:!1,error:""},t.moreFor="",t.picker=!1,an(),window.getSelection()?.removeAllRanges(),Pe(),gt(".gsn-cm-selbar")},dt=()=>{t.select&&(t.select=null,Pe(),or()||ct())},Mt=(o,i)=>{let c=t.select;if(!c)return Qe(o);if(!c.moving){if(c.menu=!1,c.error="",c.ids.has(o)){if(c.ids.delete(o),!c.ids.size)return dt();c.last===o&&(c.last=[...c.ids][c.ids.size-1])}else{for(let m of i?Kl(ve(),c.last,o):[o])c.ids.add(m);c.last=o}xt()}},jt=o=>{let i=t.select;if(!i)return;if(!o||t.view!=="chat"){t.select=null;return}let c=g.messages.get(t.timeline);if(!c||i.moving)return;let m=new Set(c.map(h=>h.id));for(let h of i.ids)m.has(h)||i.ids.delete(h);i.ids.size?i.ids.has(i.last)||(i.last=[...i.ids][i.ids.size-1]):t.select=null},Tn=o=>{let i=Vl(ae(o),{order:ve(),nameOf:c=>f(c.from.id,c.from.name),find:c=>g.findMessage(c),gap:ld});mo(i).then(()=>{o.copied=!0,o.error="",t.select===o&&xt(),window.setTimeout(()=>{o.copied=!1,t.select===o&&xt()},1500)}).catch(()=>{o.error="Could not copy to the clipboard.",t.select===o&&xt()})},Fi=async(o,i,c)=>{o.moving=i.length,o.menu=!1,o.error="",t.select===o&&xt();let m=await Promise.allSettled(i.map(u=>g.moveMessage(u,c))),h=i.filter((u,p)=>m[p].status==="rejected");if(o.moving=0,h.length){let p=m.find(E=>E.status==="rejected")?.reason?.message;o.ids=new Set(h),o.last=h[h.length-1],o.error=`${h.length} of ${i.length} couldn\\u2019t be moved${p?`: ${p}`:"."}`,t.select===o&&et()}else t.select===o&&dt();return!h.length},Ud=o=>{let i=g.rooms.get(t.room),c=ae(o);if(!i||!c.length)return;let m=g.server,h=c.length;Jn("New thread",`<form class="gsn-cm-edit-room">\n      <p>${h===1?"1 message moves":`${h} messages move`} into a new thread in <b>${v(i.title)}</b>.</p>\n      <label><span>Title</span><input type="text" name="title" required maxlength="80" value="${v(xi(c[0].text))}" /></label>\n      <p class="gsn-cm-error" role="alert" hidden></p>\n      <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Create thread</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>\n    </form>`,u=>{u.setAttribute("aria-label","New thread");let p=u.querySelector("form"),E=p.querySelector("input");E.focus(),E.select(),p.addEventListener("submit",async j=>{j.preventDefault();let Y=E.value.trim();if(!Y)return;let H=p.querySelector(\'[type="submit"]\'),q=p.querySelector(\'[role="alert"]\');H.disabled=!0,q.hidden=!0;let _="";try{if(g.server!==m||t.select!==o)throw new Error("The selection changed.");_=await g.createRoom(Y,i.id)}catch(Ae){q.textContent=Ae.message,q.hidden=!1,H.disabled=!1;return}u.close();let ce=t.timeline;!await Fi(o,c.map(Ae=>Ae.id),_)||g.server!==m||t.timeline!==ce||t.view!=="chat"||(g.rooms.has(_)?sn(_):(ye=_,Ot()))})})},Bi=o=>{let i=t.select;o.key!=="Escape"||!i||t.roomMenu||St||document.querySelector("dialog[open], .search-container.active")||o.target?.closest?.("input, textarea, .gsn-cm-aside")||(o.preventDefault(),o.stopPropagation(),i.menu?(i.menu=!1,xt(),e.querySelector(\'[data-cm="sel-menu"]\')?.focus({preventScroll:!0})):i.moving||dt())},Wi=o=>{o.shiftKey&&J(o)&&o.preventDefault()},it=()=>g.status==="connected"&&!g.canWrite,Fd=()=>`<div class="gsn-cm-readonly" role="note">\n      <p>${g.signedInWith==="guest"?"You\\u2019re reading as a guest. Sign in to post, react, join rooms, and start threads.":"This account can only read here."}</p>\n      <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>\n    </div>`,fn=o=>g.commands&&/^\\/(?!\\/)/.test(o.trimStart()),Bd=()=>{let o=e.querySelector(".gsn-cm-composer");if(!o)return;let i=fn(t.draft);if(o.classList.contains("command")===i)return;o.classList.toggle("command",i);let c=o.querySelector(".gsn-cm-send");c?.setAttribute("aria-label",i?"Run command":"Transmit"),c?.setAttribute("title",i?"Run command":"Transmit")},Wd=o=>{let i=g.me?.id;return!!i&&o.includes(`@${i}`)&&[...o.matchAll(Do)].some(c=>c[1]===i)},nt=null,gr=-1,zd=8,mt=null,pr=-1,no,zi="",Gd=[{value:"\\u{1F44D}",shortcode:"thumbsup",terms:["+1","thumbs_up"]},{value:"\\u{1F602}",shortcode:"joy",terms:["laugh"]},{value:"\\u{1F389}",shortcode:"tada",terms:["party"]}],Kd=o=>{let i=o.toLowerCase(),c=g.rooms.get(t.timeline),m=c?.parent?g.rooms.get(c.parent):void 0,h=new Set([...c?.members??[],...m?.members??[]]),u=[];for(let p of g.users.values()){if(!p.id||p.id.startsWith("~"))continue;let E=p.name.toLowerCase(),j=p.id.toLowerCase(),Y=!i||E.startsWith(i)||j.startsWith(i)?0:E.includes(i)||j.includes(i)?1:-1;Y<0||u.push({u:p,rank:Y*4+(h.has(p.id)?0:2)+(p.id===g.me?.id?1:0)})}return u.sort((p,E)=>p.rank-E.rank||p.u.name.localeCompare(E.u.name)).slice(0,zd).map(p=>p.u)},Vd=()=>{let o=kt();if(!o||it()||document.activeElement!==o)return null;let i=mn(o);if(!i||i.start!==i.end)return null;let c=/(?:^|[^A-Za-z0-9])@([A-Za-z0-9_.+@:-]{0,64})$/.exec(t.draft.slice(0,i.end));if(!c)return gr=-1,null;let m=i.end-c[1].length-1;if(m===gr)return null;let h=Kd(c[1]);if(!h.length)return null;let u=nt&&nt.start===m?h.findIndex(p=>p.id===nt.items[nt.index]?.id):-1;return{start:m,end:i.end,items:h,index:Math.max(0,u)}},Yd=()=>nt?`<ul class="gsn-cm-mentions" id="gsn-cm-mentions" data-cm-suggestions role="listbox" aria-label="Mention someone">${nt.items.map((o,i)=>`<li role="option" id="gsn-cm-mention-${i}" aria-selected="${i===nt.index}" data-cm-mention="${v(o.id)}">${hs(o)}<b>${v(o.name)}</b><small>@${v(o.id)}</small>${i===nt.index?"<kbd>Tab</kbd>":""}</li>`).join("")}</ul>`:"",Xd=()=>{let o=kt();if(!o||document.activeElement!==o||!t.editing&&fn(t.draft))return null;let i=mn(o),c=i&&i.start===i.end?Ol(t.draft,i.end):null;if(!c)return pr=-1,null;if(c.start===pr)return null;if(no?.query!==c.query){let p={query:c.query,items:[]};no=p,c.query&&$p(c.query).then(E=>{no===p&&(p.items=E,xs())}).catch(()=>{})}let m=[...g.emoji].flatMap(([p,E])=>E.hidden?[]:[{value:p,shortcode:p.slice(1,-1),terms:[...E.tags,E.alt??""]}]),h=Nl(c.query,[...m,...no.items,...Gd]);if(!h.length)return null;let u=mt?.start===c.start&&mt.query===c.query&&mt.index?mt.items[mt.index]?.value:void 0;return{...c,items:h,index:Math.max(0,h.findIndex(({value:p})=>p===u))}},Jd=()=>mt?`<ul class="gsn-cm-mentions gsn-cm-emoji-suggestions" id="gsn-cm-emoji-suggestions" data-cm-suggestions role="listbox" aria-label="Emoji matching :${v(mt.query)}">${mt.items.map(({value:o,shortcode:i},c)=>`<li role="option" id="gsn-cm-emoji-suggestion-${c}" aria-selected="${c===mt.index}" data-cm-emoji-suggestion="${v(o)}"><span class="gsn-cm-emoji-suggestion-icon">${Be(o)}</span><small>:${v(i)}:</small>${c===mt.index?"<kbd>Tab</kbd>":""}</li>`).join("")}</ul>`:"",fr=()=>{let o=e.querySelector(".gsn-cm-composer"),i=kt();if(!o)return;let c=o.querySelector("[data-cm-suggestions]"),m=Yd()||Jd(),h=c?zi!==m:!!m;if(c&&!m?c.remove():h&&(c?c.outerHTML=m:o.insertAdjacentHTML("afterbegin",m)),zi=m,!nt&&!mt){i?.removeAttribute("aria-controls"),i?.removeAttribute("aria-activedescendant"),i?.setAttribute("aria-expanded","false");return}i?.setAttribute("aria-controls",nt?"gsn-cm-mentions":"gsn-cm-emoji-suggestions"),i?.setAttribute("aria-expanded","true"),i?.setAttribute("aria-activedescendant",nt?`gsn-cm-mention-${nt.index}`:`gsn-cm-emoji-suggestion-${mt.index}`),h&&o.querySelector(\'[data-cm-suggestions] [aria-selected="true"]\')?.scrollIntoView({block:"nearest"})},xs=()=>{nt=Vd(),mt=nt?null:Xd(),fr()},Gi=o=>{if(!nt)return;let i=t.draft.slice(nt.end),c=`@${o}${i.startsWith(" ")?"":" "}`;t.draft=t.draft.slice(0,nt.start)+c+i;let m=nt.start+c.length+(i.startsWith(" ")?1:0);nt=null,on(m),qn(m,!1)},Ki=o=>{if(!mt)return;let{start:i,end:c}=mt;t.draft=t.draft.slice(0,i)+o+t.draft.slice(c),mt=null;let m=i+o.length;on(m),qn(m,!1)},Vi=()=>{let o=g.typingIn(t.timeline).map(c=>`<b>${v(f(c.id,c.name))}</b>`);return o.length?o.length>3?"Several people are typing\\u2026":`<span class="gsn-cm-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>${o.length===1?o[0]:`${o.slice(0,-1).join(", ")} and ${o[o.length-1]}`} ${o.length===1?"is":"are"} typing\\u2026`:""},Zd=()=>{let o=e.querySelector(".gsn-cm-typing");if(!o)return;let i=Vi();o.dataset.html!==i&&(o.dataset.html=i,o.innerHTML=i)},Qd=()=>g.typing(t.timeline,t.draft.trim()!==""&&!fn(t.draft)&&!t.editing),so=new Set,hr=()=>{let o=fn(t.draft)&&!t.editing?[]:er(t.draft);for(let i of so)o.includes(i)||so.delete(i);return o.filter(i=>!so.has(i))},Yi=()=>hr().map(o=>{let i=Hn.get(g.server,o)??{id:o,kind:"link",title:new URL(o).hostname,url:o,og:{title:new URL(o).hostname,description:o}};return`<div class="gsn-cm-draft-link">${ze(i,{showImage:!1})}<button type="button" class="gsn-cm-att-x" data-cm-link-remove="${v(o)}" aria-label="Remove link preview for ${v(i.title)}" title="Remove preview">${me("close")}</button></div>`}).join(""),br=()=>{let o=e.querySelector("[data-cm-link-previews]");if(!o)return;let i=Yi();o.innerHTML!==i&&(o.innerHTML=i)},yr=0,em=(o,i,c)=>`\n    <form class="gsn-cm-composer${fn(t.draft)&&!t.editing?" command":""}${t.editing?" editing":""}" data-cm-form="send">\n      <p class="gsn-cm-typing" aria-live="polite">${Vi()}</p>\n      ${t.editing?`<p class="gsn-cm-replying editing">${me("pen")}Editing message<span class="gsn-cm-hint"><kbd>Esc</kbd> cancel \\xB7 <kbd>Enter</kbd> save</span><button type="button" data-cm="cancel-edit" aria-label="Cancel editing">${me("close")}</button></p>`:""}\n      ${i?`<p class="gsn-cm-replying">${me("replyTo")}Replying to <b>${v(f(i.from.id,i.from.name))}</b><button type="button" data-cm="cancel-reply" aria-label="Cancel reply">${me("close")}</button></p>`:""}\n      ${t.sendError?`<p class="gsn-cm-error" role="alert">${v(t.sendError)}</p>`:""}\n      <div class="gsn-cm-attachment-trays">\n      <div class="gsn-cm-link-tray" data-cm-link-previews aria-label="Link previews" aria-live="polite">${Yi()}</div>\n      ${t.files.length?`<ul class="gsn-cm-tray" aria-label="Attachments">${t.files.map(m=>`<li class="gsn-cm-att">\n              <button type="button" class="gsn-cm-att-x" data-cm-att-remove="${m.key}" aria-label="Remove ${v(m.name)}" title="Remove">${me("close")}</button>\n              ${m.preview?`<button type="button" class="gsn-cm-att-thumb" data-cm-att-view="${m.key}" aria-label="View ${v(m.name)}" title="View"><img src="${m.preview}" alt="" /></button>`:`<span class="gsn-cm-att-thumb">${ud(m.name,m.file.type)}</span>`}\n              ${t.renaming===m.key?`<input name="att-name" data-cm-att="${m.key}" value="${v(m.name)}" aria-label="File name" maxlength="120" />`:`<b title="${v(m.name)}">${v(m.name)}</b>`}\n              <span class="gsn-cm-att-meta">${cd(m.file.size)}${t.renaming===m.key?"":` \\xB7 <button type="button" data-cm-att-rename="${m.key}">${me("pen")}Rename</button>`}</span>\n            </li>`).join("")}</ul>`:""}\n      <div class="gsn-cm-restore-slot" aria-live="polite">${ba()}</div>\n      </div>\n      <div class="gsn-cm-row">\n        <button type="button" data-cm="attach" aria-label="Attach files" title="Attach files (or paste an image)">${me("clip")}</button>\n        <input type="file" multiple hidden data-cm-files />\n        <span class="gsn-cm-pop">\n          <button type="button" data-cm="picker" aria-label="Link a note" title="Link a note" aria-expanded="${t.picker}">${me("plus")}</button>\n          ${rt()}\n        </span>\n        <span class="gsn-cm-cmd-tag" aria-hidden="true">Command</span>\n        <div class="gsn-cm-editor${t.draft?"":" empty"}" data-cm-editor contenteditable="${c?"false":"true"}" role="textbox" aria-autocomplete="list" aria-multiline="true" aria-disabled="${c}" spellcheck="true" autocapitalize="sentences" enterkeyhint="${or()?"enter":"send"}" data-placeholder="Compose a message\\u2026" aria-label="Message ${v(o)}">${pd(t.draft)}</div>\n        <span class="gsn-cm-pop">\n          <button type="button" data-cm="emoji" aria-label="Emoji" aria-haspopup="dialog">${me("smile")}</button>\n        </span>\n        <button type="submit" class="gsn-cm-send" aria-label="${fn(t.draft)?"Run command":"Transmit"}" title="${fn(t.draft)?"Run command":"Transmit"}" ${c?"disabled":""}>${me("send")}<span class="gsn-cm-run">Run</span></button>\n      </div>\n    </form>`,Xi=["admin","moderator"],Ji=o=>[...(o===g.me?.id?g.me.roles:g.users.get(o)?.roles)??[]].sort((c,m)=>(Xi.indexOf(c)+1||99)-(Xi.indexOf(m)+1||99)||c.localeCompare(m)).map(c=>`<span class="gsn-cm-role" data-role="${v(c)}" title="${v(c)}">${v(c==="moderator"?"mod":c)}</span>`).join(""),tm=o=>{let i=[...o.members].map(H=>g.users.get(H)??{id:H,name:H,status:""});i.sort((H,q)=>Number(ir(q.status))-Number(ir(H.status)));let c=t.peopleMore?i:i.slice(0,dd),m=g.canModerate&&g.commands&&g.status==="connected",h=i.length-dd,u=t.view==="item"?g.rooms.get(t.timeline):void 0,p=[];if(t.view!=="forum")for(let H of u&&u!==o?g.messages.get(u.id)??[]:b(o))for(let q of kp(H.text))p.includes(q)||p.push(q);let E=(H,q)=>`\n      <section class="gsn-cm-linked gsn-cm-facts">\n        <header><h3>${H}</h3></header>\n        <ul>${q.map(_=>`<li>${_}</li>`).join("")}</ul>\n      </section>`,j=p.length?`<ul class="gsn-cm-notes">${p.map(H=>`<li><a href="${v(r(H))}">${me("doc")}<span>${v(At?.[H]?.title??H)}</span></a></li>`).join("")}</ul>`:\'<p class="gsn-cm-quiet">None yet.</p>\',Y;if(t.view==="forum"){let H=l(o),q=H.flatMap(_=>g.tallies.get(_.id)??[]);Y=E("This forum",[An(H.length,"inquiry","inquiries"),...q.length?[An(q.reduce((_,ce)=>_+ce.comments,0),"comment","comments",q.some(_=>_.more)),An(new Set(q.flatMap(_=>_.people)).size,"person","people")]:[]])}else if(u&&u!==o){let H=g.tallies.get(u.id);Y=`${E("This inquiry",[`opened ${xr(Rn(u))}`,...H?[An(H.comments,"comment","comments",H.more),An(H.people.length,"person","people")]:[]])}\n      <section class="gsn-cm-linked gsn-cm-linked-under">\n        <header><h3>Linked notes</h3></header>\n        ${j}\n      </section>`}else Y=`\n      <section class="gsn-cm-linked">\n        <header><h3>Linked notes</h3>\n          <button type="button" class="gsn-cm-add" data-cm="picker" aria-label="Link a note" title="Link a note">${me("plus")}</button></header>\n        ${j}\n      </section>`;return`\n      <section>\n        <header><h3>Participants <span class="gsn-cm-sub">/ ${i.length}</span></h3></header>\n        <ul class="gsn-cm-people">${c.map(H=>`<li class="${ir(H.status)?"online":""}"><span class="gsn-cm-dot" title="${ir(H.status)?"online":"away"}"></span>${v(H.name)}${H.id===g.me?.id?\' <span class="gsn-cm-you">(you)</span>\':""}${Ji(H.id)}${m&&H.id!==g.me?.id?`<button type="button" class="gsn-cm-kick" data-cm="kick-ask" data-user="${v(H.id)}" data-room="${v(o.id)}" aria-label="Remove ${v(H.name)} from ${v(o.title)}" title="Remove from ${v(o.title)}">${me("close")}</button>`:""}</li>`).join("")}</ul>\n        ${h>0?`<button type="button" class="gsn-cm-more" data-cm="people-more">${t.peopleMore?"Fewer":`+ ${h} more\\u2026`}</button>`:""}\n      </section>${Y}`},Bt={id:"\\u2014",title:"Chat",description:"No rooms yet. Create one with the + beside Rooms.",private:!1,joined:!1,latest:0,unread:0,members:new Set},Cn=()=>g.rooms.get(t.timeline)??g.rooms.get(t.room),Zi=o=>(o.split(`\n`).find(i=>i.trim())??"").replace(/\\[\\[([^\\]|#]+)(?:#[^\\]|]*)?(?:\\|([^\\]]+))?\\]\\]/g,(i,c,m)=>m??c).replace(/\\[([^\\]]+)\\]\\((https?:[^)]+)\\)/g,"$1").replace(/^\\s*(#{1,3}|>|[-*+]|\\d+[.)])\\s+/,"").replace(/(:[A-Za-z0-9_+-]+:)|\\*\\*\\*|\\*\\*|__|~~|\\*|_|`/g,(i,c)=>c??"").trim(),nm=o=>{let i=({wiki:h,alias:u,url:p})=>{if(h){let E=ar(h);return E?`<a href="${v(r(E))}">${v(u??At?.[E]?.title??h)}</a>`:v(u??h)}return pe(p)||`<a href="${v(p)}" target="_blank" rel="noopener noreferrer">${v(p)}</a>`},c="",m=!1;for(let h of o.replace(/\\s+$/,"").split(`\n`)){let u=/^\\s*[-*+]\\s+(.*)$/.exec(h);if(u){m||(c+="<ul>"),m=!0,c+=`<li>${En(u[1],"view",i)}</li>`;continue}m&&(c+="</ul>"),m=!1,c+=`<span class="md-line">${En(h,"view",i)||"<br />"}</span>`}return c+(m?"</ul>":"")},sm=()=>{let o=Cn()?.description.trim()??"";return o?`<button type="button" class="gsn-cm-peek" data-cm="desc" aria-expanded="${t.descOpen}" aria-controls="gsn-cm-desc" title="${t.descOpen?"Hide the description":"Show the description"}">${qe(Zi(o))}</button>\n      <button type="button" class="gsn-cm-desc-btn${t.descOpen?" on":""}" data-cm="desc" aria-expanded="${t.descOpen}" aria-controls="gsn-cm-desc">${me("lines")}<span>Description</span></button>`:\'<span class="gsn-cm-peek"></span>\'},om=()=>{let o=Cn();return!t.descOpen||!o?.description.trim()?"":`<section class="gsn-cm-desc" id="gsn-cm-desc" aria-label="Description of ${v(o.title)}">\n      ${me("lines")}\n      <div class="gsn-cm-desc-body">${nm(o.description)}</div>\n      <button type="button" class="gsn-cm-desc-x" data-cm="desc" aria-label="Hide the description" title="Hide">${me("close")}</button>\n    </section>`},rm=[["For 15 minutes",15],["For 1 hour",60],["For 8 hours",480],["For 24 hours",1440],["Until I turn it back on",-1]],im=o=>o===-1?"Muted":`Muted until ${new Date(o).toLocaleString([],{weekday:"short",hour:"numeric",minute:"2-digit"})}`,am=()=>{let o=Cn();if(!o)return"";let i=zo(o.id),c=!i&&Ks(o.id),m=(u,p,E,j="",Y="")=>`<button type="button" role="menuitem" data-cm="${u}" ${Y}>${me(p)}<span>${E}</span>${j}</button>`,h=t.roomMenu==="mute"?`<div class="gsn-cm-room-menu" role="menu" aria-label="Mute ${v(o.title)}">\n          <button type="button" role="menuitem" class="gsn-cm-menu-back" data-cm="room-menu-back">${me("reply")}<span>Mute ${v(o.title)}</span></button>\n          ${rm.map(([u,p])=>`<button type="button" role="menuitem" data-cm="mute" data-min="${p}"><span>${u}</span></button>`).join("")}\n        </div>`:t.roomMenu?`<div class="gsn-cm-room-menu" role="menu" aria-label="Room actions">\n          ${m("search","search","Search local history","<kbd>Ctrl+F</kbd>")}\n          ${m("shortcuts","keys","Keyboard shortcuts","<kbd>?</kbd>")}\n          ${m("room-link","link",t.copied===`room:${o.id}`?"Copied":o.parent?"Copy link to thread":"Copy link to room")}\n          ${i?m("unmute","bell",o.parent?"Unmute thread":"Unmute room",`<small>${v(im(i))}</small>`):c?m("mute-menu","bellOff","Mute thread",`<small>Room muted</small>${me("next")}`,\'aria-haspopup="menu"\'):m("mute-menu","bellOff",o.parent?"Mute thread":"Mute room",me("next"),\'aria-haspopup="menu"\')}\n          ${it()?"":m("edit-room","pen",o.parent?"Edit thread":"Edit room")}\n          ${o.joined?t.roomMenu==="leave"?m("leave","leave",`Leave ${v(o.title)}?`,"<small>Click again</small>",\'class="danger"\'):m("leave-ask","leave",o.parent?"Leave thread":"Leave room","",\'class="danger"\'):""}\n        </div>`:"";return`<span class="gsn-cm-room-more">\n      <button type="button" class="gsn-cm-icon-btn${t.roomMenu?" on":""}" data-cm="room-menu" aria-haspopup="menu" aria-expanded="${!!t.roomMenu}" aria-label="More room actions" title="More">${me("more")}</button>\n      ${h}\n    </span>`},Qi=()=>{let o=(t.search??"").trim().toLowerCase(),i=g.messages.get(t.timeline)??[];if(!o)return`<p class="gsn-cm-quiet">Searching ${i.length} loaded message${i.length===1?"":"s"} on this device.</p>`;let c=i.filter(u=>u.text.toLowerCase().includes(o)||f(u.from.id,u.from.name).toLowerCase().includes(o)),m=u=>{let p=u.replace(/\\s+/g," "),E=p.toLowerCase().indexOf(o);if(E<0)return v(p.slice(0,140));let j=Math.max(0,E-50);return`${j?"\\u2026":""}${v(p.slice(j,E))}<mark>${v(p.slice(E,E+o.length))}</mark>${v(p.slice(E+o.length,E+o.length+90))}`},h=g.hasOlder(t.timeline)?`<button type="button" class="gsn-cm-more" data-cm="search-older" ${g.loadingOlder.has(t.timeline)?"disabled":""}>${g.loadingOlder.has(t.timeline)?"Loading\\u2026":"Search earlier messages too"}</button>`:"";return`<p class="gsn-cm-search-n">${c.length} result${c.length===1?"":"s"} in ${i.length} loaded messages</p>\n      <ul>${c.slice(-60).reverse().map(u=>`<li><button type="button" data-cm-found="${v(u.id)}"><b>${v(f(u.from.id,u.from.name))}</b><time>${v(new Date(u.at).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}))}</time><span>${m(u.text)}</span></button></li>`).join("")}</ul>${h}`},cm=()=>t.search===null?"":`<div class="gsn-cm-search" role="search">\n      <label>${me("search")}<input type="search" name="search" placeholder="Search ${v(Cn()?.title??"")}\\u2026" aria-label="Search local history" value="${v(t.search)}" autocomplete="off" /></label>\n      <button type="button" class="gsn-cm-desc-x" data-cm="search-close" aria-label="Close search" title="Close (Esc)">${me("close")}</button>\n      <div class="gsn-cm-search-results">${Qi()}</div>\n    </div>`,ea=()=>{t.roomMenu="",t.search===null&&(t.search=""),Pe();let o=e.querySelector(\'.gsn-cm-search input[name="search"]\');o?.focus(),o?.select()},lm=o=>new URL(`${r("chat")}#r/${encodeURIComponent(o.id)}`,window.location.origin).href,Jn=(o,i,c)=>{let m=document.createElement("dialog");return m.className="gsn-cm-settings gsn-cm-modal",m.innerHTML=`<header><h2>${v(o)}</h2><button type="button" class="gsn-cm-settings-x" data-modal="close" aria-label="Close">${me("close")}</button></header><div class="gsn-cm-settings-body">${i}</div>`,m.addEventListener("click",h=>{(h.target===m||h.target.closest(\'[data-modal="close"]\'))&&m.close()}),m.addEventListener("close",()=>m.remove()),(document.getElementById("gsn-app")??document.body).append(m),m.showModal(),c?.(m),m},sn=(o,i=!0)=>{let c=g.rooms.get(o);if(!c)return;let m=c.parent&&g.rooms.has(c.parent)?c.parent:c.id;t.room!==m&&(t.forumQuery=""),De(),ye="",t.jump=null,t.view="chat",t.room=m,$.delete(G(t.room)),t.timeline=o,t.asideOpen=!1,t.replyTo="",et(),i&&(n.closeDrawer?.(),ct())},vr=o=>{if(!g.rooms.get(o))return;t.room!==o&&(t.forumQuery=""),De(),ye="",t.jump=null,t.view="forum",t.room=o,$.delete(G(o)),t.timeline=o,t.itemReply="",t.asideOpen=!1,t.replyTo="",t.search=null,t.roomMenu="";let c=`#forum/${encodeURIComponent(o)}`;window.location.hash!==c&&window.history.pushState(window.history.state,"",c),et(),n.closeDrawer?.()},ta=o=>{if(!t.room||t.view===o&&t.timeline===t.room)return;if(o==="chat"&&t.view==="item"&&t.timeline!==t.room)return window.history.pushState(window.history.state,"",`#r/${encodeURIComponent(t.timeline)}`),sn(t.timeline);if(o==="forum"&&t.view==="chat"&&t.timeline!==t.room&&g.rooms.has(t.timeline))return Ms(t.timeline);De(),ye="",t.jump=null,t.view=o,t.timeline=t.room,t.replyTo="",t.asideOpen=!1,t.descOpen=!1,t.search=null,t.roomMenu="";let i=`#${o==="chat"?"r":o}/${encodeURIComponent(t.room)}`;window.location.hash!==i&&window.history.pushState(window.history.state,"",i),et(),e.querySelector(`[data-room-view="${o}"]`)?.focus({preventScroll:!0})},Ms=o=>{let i=g.rooms.get(o);if(!i||!i.parent)return sn(o);De(),ye="",t.jump=null,t.view="item",t.room=g.rooms.has(i.parent)?i.parent:i.id,t.timeline=o,t.itemReply="",t.itemError="",t.replyTo="",t.asideOpen=!1,t.search=null,t.roomMenu="";let c=`#item/${encodeURIComponent(o)}`;window.location.hash!==c&&window.history.pushState(window.history.state,"",c),et(),e.querySelector(".gsn-cm-forum")?.scrollTo(0,0),n.closeDrawer?.()},wr=120,dm=2e3,$r=new Map,mm=o=>{let i=g.server,c=G(o.id),m=$r.get(c)??{title:"",link:"",text:""};$r.set(c,m),Jn("Submit an inquiry",`<form class="gsn-cm-submit-form" novalidate>\n      <label class="gsn-cm-submit-title">\n        <span>Title</span><output data-left="title"></output>\n        <input type="text" name="title" maxlength="${wr}" autocomplete="off" placeholder="What is the question?" aria-describedby="gsn-cm-submit-error" />\n      </label>\n      <label>\n        <span>Link <em>optional</em></span><output data-link-state aria-live="polite"></output>\n        <span class="gsn-cm-submit-link">${me("link")}<input type="text" name="link" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://" aria-describedby="gsn-cm-submit-error" /></span>\n      </label>\n      <label>\n        <span>Context <em>optional</em></span><output data-left="text"></output>\n        <textarea name="text" rows="4" placeholder="What you know, what you tried, what would settle it"></textarea>\n        <small>**bold**, *italic*, [[note]] and links work here.</small>\n      </label>\n      <section class="gsn-cm-submit-preview" aria-label="How it will be listed">\n        <h3>In the forum</h3>\n        <div data-preview></div>\n      </section>\n      <p class="gsn-cm-error" id="gsn-cm-submit-error" role="alert" hidden></p>\n      <div class="gsn-cm-submit-foot">\n        <p><kbd>Ctrl</kbd> + <kbd>Enter</kbd></p>\n        <button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button>\n        <button type="submit" class="gsn-cm-set-btn primary">Submit</button>\n      </div>\n    </form>`,h=>{h.classList.add("gsn-cm-submit"),h.setAttribute("aria-label","Submit an inquiry"),h.querySelector("h2").insertAdjacentHTML("afterbegin",`<small>${v(o.title)} / Forum</small>`);let u=h.querySelector("form"),p=u.querySelector(\'[name="title"]\'),E=u.querySelector(\'[name="link"]\'),j=u.querySelector(\'[name="text"]\'),Y=u.querySelector(\'[type="submit"]\'),H=u.querySelector(\'[role="alert"]\'),q=u.querySelector("[data-link-state]");p.value=m.title,E.value=m.link,j.value=m.text;let _="",ce=0,he=0,Ae=()=>zc(E.value),Z=()=>dm-(Ae()?Ae().length+2:0),re=(ee,ue,Fe)=>{let st=u.querySelector(`[data-left="${ee}"]`);st.textContent=ue>Fe*.75?String(Fe-ue):"",st.classList.toggle("over",ue>Fe)},$e=()=>{Object.assign(m,{title:p.value,link:E.value,text:j.value}),re("title",p.value.length,wr),re("text",j.value.trim().length,Z()),Y.disabled=!p.value.trim();let ee=Ae()&&new URL(Ae()).host!==window.location.host?Po(Ae()):"",ue=g.me;u.querySelector("[data-preview]").innerHTML=`\n          <p class="gsn-cm-submit-row-title"><b${p.value.trim()?"":\' class="empty"\'}>${qe(p.value.trim()||"Your title")}</b>${ee?` <span>${v(ee)}${me("out")}</span>`:""}</p>\n          ${ue?`<p class="gsn-cm-submit-row-meta"><span>0 points by <b>${v(ue.name)}</b></span><span>just now</span><span>0 comments</span></p>`:""}`},Ie=(ee,ue)=>{H.textContent=ee,H.hidden=!ee;for(let Fe of[p,E,j])Fe.setAttribute("aria-invalid",String(!!ee&&Fe===ue));ue?.focus()},U=()=>{clearTimeout(he);let ee=++ce,ue=Ae(),Fe=!p.value.trim()||p.value===_;q.textContent=E.value.trim()?ue?"":"Not a web address":"",!(!ue||!Fe)&&(he=window.setTimeout(async()=>{q.textContent="Reading the page\\u2026";let st=await Hn.title(i,ue).catch(()=>"");ee!==ce||!h.open||(q.textContent="",!(!st||st===new URL(ue).hostname||p.value.trim()&&p.value!==_)&&(_=p.value=st.slice(0,wr),q.textContent="Title from the page",$e()))},500))};p.addEventListener("paste",ee=>{let ue=ee.clipboardData?.getData("text/plain").trim()??"";E.value||p.value.trim()||!/^https?:\\/\\/\\S+$/.test(ue)||(ee.preventDefault(),E.value=ue,$e(),U())}),E.addEventListener("input",U),u.addEventListener("input",()=>{Ie(""),$e()}),u.addEventListener("keydown",ee=>{ee.key==="Enter"&&(ee.ctrlKey||ee.metaKey)&&(ee.preventDefault(),u.requestSubmit())}),h.addEventListener("close",()=>{clearTimeout(he),ce++,!m.title.trim()&&!m.link.trim()&&!m.text.trim()&&$r.delete(c)}),u.addEventListener("submit",async ee=>{if(ee.preventDefault(),u.ariaBusy==="true")return;let ue=p.value.trim(),Fe=Ae(),st=j.value.trim();if(!ue)return Ie("It needs a title.",p);if(E.value.trim()&&!Fe)return Ie("That link is not a web address.",E);if(st.length>Z())return Ie(`The context is ${st.length-Z()} characters too long.`,j);let lt=wt=>{u.ariaBusy=String(wt),Y.disabled=wt,Y.textContent=wt?"Submitting\\u2026":"Submit"};lt(!0),Ie("");try{if(g.server!==i)throw new Error("The active server changed.");let wt=[Fe,st].filter(Boolean).join(`\n\n`),Nt=wt||ue,ts=await Promise.all(er(Nt).map(ss=>Hn.ready(i,ss)));if(g.server!==i)throw new Error("The active server changed.");let Lt=await g.createRoom(ue,o.id,void 0,wt);Object.assign(m,{title:"",link:"",text:""});let bt;if(await g.send(Lt,Nt,void 0,[],ts).catch(ss=>bt=ss),h.close(),g.server!==i||t.room!==o.id)return;let Pt=t.view!=="chat",ns=bt&&!/^Could not upload/.test(bt.message)?`The inquiry was made, but its first message was not sent: ${bt.message||"the server refused"}`:"";ns&&!Pt&&(t.draft||(t.draft=Nt),t.sendError=ns),g.rooms.has(Lt)?Pt?Ms(Lt):sn(Lt):(ye=Lt,t.view=Pt?"item":"chat"),ns&&Pt&&(t.itemDrafts.get("")||t.itemDrafts.set("",Nt),t.itemReply="",t.itemError=ns,Pe()),g.rooms.has(Lt)||Ot()}catch(wt){lt(!1),Ie(wt.message||"That did not go through.")}}),$e(),U(),p.focus()})},oo,um=o=>{let i=C(),c=L(),m=`Inquiries in ${o.title}`,h=Jn(m,\'<input class="gsn-cm-inquiry-search" type="search" placeholder="Search inquiries\\u2026" aria-label="Search inquiries" /><ul class="gsn-cm-inquiry-index"></ul>\');h.setAttribute("aria-label",m),oo=h;let u=h.querySelector("input"),p=h.querySelector("ul"),E=()=>W(o,c),j=re=>re.title.toLocaleLowerCase().includes(u.value.trim().toLocaleLowerCase()),Y="",H=()=>{if(he.active)return;let re=E(),$e=w.map(Ie=>re[Ie].filter(j).map(U=>`<li data-inquiry-row="${v(U.id)}" data-order-group="${Ie}">\n        <button type="button" class="gsn-cm-inquiry-grip" data-inquiry-grip aria-label="Reorder ${v(U.title)}" aria-keyshortcuts="ArrowUp ArrowDown" title="Drag to reorder, or use the arrow keys"><svg viewBox="0 0 12 16" aria-hidden="true"><path d="M4 4h.01M8 4h.01M4 8h.01M8 8h.01M4 12h.01M8 12h.01"/></svg></button>\n        <button type="button" class="gsn-cm-inquiry-open" data-inquiry="${v(U.id)}">${qe(U.title)}</button>\n        ${D(U.unread)}\n        <button type="button" class="gsn-cm-inquiry-pin" data-inquiry="${v(U.id)}" data-inquiry-pin aria-label="Pin ${v(U.title)}" aria-pressed="${c.has(`pin:${U.id}`)}" title="${c.has(`pin:${U.id}`)?"Unpin from sidebar":"Pin to sidebar"}">${me("pin")}</button>\n      </li>`).join("")).join("")||`<li class="gsn-cm-quiet">${u.value.trim()?"No matching inquiries.":"No inquiries yet."}</li>`;$e!==Y&&(p.innerHTML=Y=$e)},q=()=>{try{localStorage.setItem(i,JSON.stringify([...c]))}catch{}Q()},_=re=>p.querySelector(`[data-inquiry-row="${CSS.escape(re)}"] [data-inquiry-grip]`),ce=(re,$e)=>{let Ie=E()[re].map(lt=>lt.id),U=new Set(Ie),ee=$e.filter(lt=>U.has(lt)),ue=new Set(ee),Fe=0,st=Ie.map(lt=>ue.has(lt)?ee[Fe++]:lt);for(let lt of st)c.delete(`${re}:${lt}`);for(let lt of st)c.add(`${re}:${lt}`);q()},he=Gl(p,h.querySelector(".gsn-cm-settings-body"),(re,$e,Ie,U)=>{ce(re,$e),H();let ee=_(Ie);ee?.focus({preventScroll:!0}),matchMedia("(prefers-reduced-motion: reduce)").matches||ee?.parentElement?.animate([{translate:`0 ${U}px`},{translate:"0 0"}],{duration:200,easing:"cubic-bezier(.2,.75,.25,1)"})},()=>{Y="",H()});h.addEventListener("cancel",re=>{he.cancel()&&re.preventDefault()});let Ae=!1,Z=g.subscribe(()=>{C()!==i?h.close():H()});u.addEventListener("input",H),p.addEventListener("keydown",re=>{if(re.key!=="ArrowUp"&&re.key!=="ArrowDown")return;let Ie=re.target.closest("[data-inquiry-grip]")?.closest("[data-inquiry-row]"),U=Ie?.dataset.inquiryRow,ee=Ie?.dataset.orderGroup;if(!U||!ee||he.active)return;re.preventDefault();let ue=E()[ee].filter(j).map(lt=>lt.id),Fe=ue.indexOf(U),st=Fe+(re.key==="ArrowUp"?-1:1);Fe<0||st<0||st>=ue.length||([ue[Fe],ue[st]]=[ue[st],ue[Fe]],ce(ee,ue),H(),_(U)?.focus())}),p.addEventListener("click",re=>{let $e=re.target.closest("button[data-inquiry]"),Ie=$e?.dataset.inquiry;if(!$e||!Ie)return;if(!$e.hasAttribute("data-inquiry-pin")){Ae=!0,h.close(),t.view==="chat"?sn(Ie):Ms(Ie);return}let U=`pin:${Ie}`;c.delete(U)||c.add(U),q(),H(),p.querySelector(`[data-inquiry="${CSS.escape(Ie)}"][data-inquiry-pin]`)?.focus()}),h.addEventListener("close",()=>{he.cancel(),Z(),oo===h&&(oo=void 0),!Ae&&C()===i&&s.querySelector(\'[data-cm="inquiry-index"]\')?.focus()}),H(),u.focus()},na=(o,i,c)=>{let m=document.createElement("dialog");m.className="gsn-cm-lightbox",m.setAttribute("aria-label",i);let h=c?`<a class="gsn-cm-lightbox-x gsn-cm-lightbox-open" href="${v(o)}" target="_blank" rel="noopener noreferrer" aria-label="Open the original in a new tab" title="Open original">${me("out")}</a>`:"";m.innerHTML=`${h}<button type="button" class="gsn-cm-lightbox-x" data-modal="close" aria-label="Close" title="Close (Esc)">${me("close")}</button><img src="${v(o)}" alt="${v(i)}" referrerpolicy="no-referrer" />`;let u=m.querySelector("img"),p=1,E=0,j=0,Y=!1,H=null,q=()=>{u.style.transform=`translate(${E}px, ${j}px) scale(${p})`,u.classList.toggle("zoomed",p>1.001)},_=()=>{let ee=u.naturalWidth,ue=u.naturalHeight;if(!ee||!ue)return;let Fe=Math.min(innerWidth*.8/ee,innerHeight*.7/ue);u.style.width=`${Math.round(ee*Fe)}px`,u.style.height=`${Math.round(ue*Fe)}px`};u.complete&&_(),u.addEventListener("load",_),addEventListener("resize",_);let ce=c?.matches("a.gsn-cm-shot")?[...e.querySelectorAll(".gsn-cm-feed a.gsn-cm-shot, .gsn-cm-item a.gsn-cm-shot")]:[],he=c?ce.indexOf(c):-1,Ae=document.createElement("button"),Z=document.createElement("button");he>=0&&ce.length>1&&(Ae.type=Z.type="button",Ae.className="gsn-cm-lightbox-nav prev",Z.className="gsn-cm-lightbox-nav next",Ae.setAttribute("aria-label","Earlier image"),Z.setAttribute("aria-label","Later image"),Ae.title="Earlier image (\\u2190)",Z.title="Later image (\\u2192)",Ae.innerHTML=\'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>\',Z.innerHTML=\'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>\',m.append(Ae,Z));let re=m.appendChild(document.createElement("p"));re.className="gsn-cm-lightbox-count";let $e=()=>{Ae.hidden=he<=0,Z.hidden=he<0||he>=ce.length-1,re.hidden=he<0||ce.length<2,re.textContent=`${he+1} / ${ce.length}`},Ie=ee=>{let ue=ce[he+ee];if(!ue)return;he+=ee,c=ue;let Fe=ue.querySelector("img")?.alt||ue.title;p=1,E=j=0,q(),u.alt=Fe,u.src=ue.href,m.setAttribute("aria-label",Fe),m.querySelector(".gsn-cm-lightbox-open")?.setAttribute("href",ue.href),$e()};$e(),Ae.addEventListener("click",()=>Ie(-1)),Z.addEventListener("click",()=>Ie(1)),m.addEventListener("keydown",ee=>{if(ee.key==="ArrowLeft")Ie(-1);else if(ee.key==="ArrowRight")Ie(1);else return;ee.preventDefault()}),u.addEventListener("pointerdown",ee=>{ee.button===0&&(ee.preventDefault(),H={id:ee.pointerId,x:ee.clientX,y:ee.clientY,tx:E,ty:j},Y=!1,u.setPointerCapture(ee.pointerId),u.classList.add("grabbing"))}),u.addEventListener("pointermove",ee=>{if(!H||ee.pointerId!==H.id)return;let ue=ee.clientX-H.x,Fe=ee.clientY-H.y;Math.hypot(ue,Fe)>3&&(Y=!0),E=H.tx+ue,j=H.ty+Fe,q()});let U=ee=>{!H||ee.pointerId!==H.id||(H=null,u.classList.remove("grabbing"))};u.addEventListener("pointerup",U),u.addEventListener("pointercancel",U),m.addEventListener("wheel",ee=>{ee.preventDefault();let ue=Math.min(8,Math.max(.5,p*Math.exp(-ee.deltaY*(ee.deltaMode===1?.05:.0015)))),Fe=u.getBoundingClientRect(),st=Fe.left+Fe.width/2,lt=Fe.top+Fe.height/2,wt=ue/p;E+=(ee.clientX-st)*(1-wt),j+=(ee.clientY-lt)*(1-wt),p=ue,q()},{passive:!1}),u.addEventListener("dblclick",()=>{p=1,E=j=0,u.classList.add("easing"),q(),setTimeout(()=>u.classList.remove("easing"),260)}),m.addEventListener("click",ee=>{if(Y){Y=!1;return}ee.target.closest("img, .gsn-cm-lightbox-open, .gsn-cm-lightbox-nav, .gsn-cm-lightbox-count")||m.close()}),m.addEventListener("close",()=>{removeEventListener("resize",_),m.remove(),c?.isConnected?c.focus({preventScroll:!0}):ct()}),(document.getElementById("gsn-app")??document.body).append(m),m.showModal()},gm=[["Enter","Send the message"],["Shift + Enter","New line"],["Ctrl + B / I / U","Bold, italic, underline"],["Ctrl + Z / Shift + Ctrl + Z","Undo, redo in the message box"],["Ctrl + F","Search local history"],["Shift + Click","Select messages; again to select up to another"],["?","Keyboard shortcuts"],["Esc","Close a menu, the search, a selection or a reply; then leave Chat"]],sa=()=>Jn("Keyboard shortcuts",`<dl class="gsn-cm-keys">${gm.map(([o,i])=>`<dt>${o.split(" / ").map(c=>c.split(" + ").map(m=>`<kbd>${v(m)}</kbd>`).join(" + ")).join(" / ")}</dt><dd>${v(i)}</dd>`).join("")}</dl>\n      <p>On a touch keyboard, Enter starts a new line; send with the arrow button.</p>`),pm=o=>Jn(o.parent?"Edit thread":"Edit room",`<form class="gsn-cm-edit-room">\n        <label><span>Title</span><input type="text" name="title" maxlength="80" required value="${v(o.title)}" /></label>\n        <label><span>Description <em>Markdown: **bold**, *italic*, [[note]], links, "- " lists</em></span><textarea name="description" rows="6" maxlength="2000">${v(o.description)}</textarea></label>\n        <p class="gsn-cm-error" role="alert" hidden></p>\n        <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Save</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>\n      </form>`,i=>{let c=i.querySelector("form");c.querySelector(\'[name="title"]\')?.focus(),c.addEventListener("submit",m=>{m.preventDefault();let h=new FormData(c),u=String(h.get("title")??"").trim();if(!u)return;let p=c.querySelector(\'[type="submit"]\');p.disabled=!0,p.textContent="Saving\\u2026",g.editRoom(o.id,u,String(h.get("description")??"").trim()).then(()=>i.close()).catch(E=>{let j=c.querySelector(".gsn-cm-error");j.hidden=!1,j.textContent=E.message||"The server did not accept the change.",p.disabled=!1,p.textContent="Save"})})}),fm=(o,i)=>{let c=f(i,g.users.get(i)?.name??i);return Jn(`Remove ${c}`,`<form class="gsn-cm-edit-room">\n        <p>Removes <b>${v(c)}</b> <span class="gsn-cm-handle">@${v(i)}</span> from <b>${v(o.title)}</b>. Everyone in it sees a notice; they can join again unless the room is private.</p>\n        <label><span>Reason <em>optional, shown in the notice</em></span><input type="text" name="reason" maxlength="200" autocomplete="off" /></label>\n        <p class="gsn-cm-error" role="alert" hidden></p>\n        <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Remove</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>\n      </form>`,m=>{let h=m.querySelector("form");h.querySelector(\'[name="reason"]\')?.focus(),h.addEventListener("submit",u=>{u.preventDefault();let p=h.querySelector(\'[type="submit"]\');p.disabled=!0,p.textContent="Removing\\u2026",g.kick(o.id,i,String(new FormData(h).get("reason")??"")).then(()=>m.close()).catch(E=>{let j=h.querySelector(".gsn-cm-error");j.hidden=!1,j.textContent=E.message||"The server did not remove them.",p.disabled=!1,p.textContent="Remove"})})})},hm=()=>{t.roomMenu&&(t.roomMenu="",Pe())},Zn=new WeakMap,bm=(o,i)=>{let c=new Map;for(let m of o?.children??[]){let h=Zn.get(m);if(h===void 0)continue;let u=c.get(h);u?u.push(m):c.set(h,[m])}for(let m of[...i.children]){let h=m.outerHTML,u=c.get(h)?.shift();u?(m.replaceWith(u),Zn.set(u,h)):Zn.set(m,h)}},ym=(o,i)=>{let c=i.parentElement;if(!c||c.parentElement!==e||!c.classList.contains("gsn-cm-main"))return!1;let m=document.createElement("div");m.innerHTML=o;let h=m.querySelector(".gsn-cm-feed"),u=h?.parentElement;if(!h||!u||u.parentElement!==m||!u.classList.contains("gsn-cm-main"))return!1;let p=new Map;for(let q of i.children){let _=Zn.get(q);if(_===void 0)continue;let ce=p.get(_);ce?ce.push(q):p.set(_,[q])}let E=[...h.children].map(q=>{let _=q.outerHTML,ce=p.get(_)?.shift();return Zn.set(ce??q,_),ce??q}),j=new Set(E);for(let q of[...i.childNodes])j.has(q)||q.remove();let Y=i.firstChild;for(let q of E)q===Y?Y=Y.nextSibling:i.insertBefore(q,Y);for(let q of h.getAttributeNames())i.setAttribute(q,h.getAttribute(q));for(let q of i.getAttributeNames())h.hasAttribute(q)||i.removeAttribute(q);let H=(q,_,ce,he)=>{for(let re of[...q.childNodes])re!==_&&re.remove();let Ae=[...ce.childNodes],Z=Ae.indexOf(he);_.before(...Ae.slice(0,Z)),_.after(...Ae.slice(Z+1))};H(c,i,u,h);for(let q of u.getAttributeNames())c.setAttribute(q,u.getAttribute(q));return H(e,c,m,u),!0},oa=null,vm=()=>{let o=t.view==="chat"?"chat":"forum",i=oa??o;return oa=o,i!==o&&requestAnimationFrame(()=>{let c=e.querySelector(".gsn-cm-room-views");c&&(c.offsetWidth,c.dataset.at=o)}),`<nav class="gsn-cm-room-views" aria-label="Room views" data-at="${i}">\n    ${hp.map(c=>{let m=c===o,h=c[0].toUpperCase()+c.slice(1),p=t.timeline!==t.room&&g.rooms.has(t.timeline)&&(c==="chat"&&t.view==="item"||c==="forum"&&t.view==="chat")?t.timeline:t.room;return`<a href="#${c==="chat"?"r":p===t.room?c:"item"}/${encodeURIComponent(p)}" data-room-view="${c}"${m?\' aria-current="page"\':""}>${h}</a>`}).join("")}\n  </nav>`},ra=new Set,Rn=o=>Number(o.id)>1e12?Number(o.id):o.latest,wm=o=>{let i=g.tallies.get(o.id)?.opening,c=[o.title,o.description,i?.text??""].join(`\n`),m=er(c).find(u=>new URL(u).host!==window.location.host),h=i?Fo(i.raw?.body,i.raw?.ext?.gsn_link_previews).filter(u=>u.kind==="link"&&u.og):[];return{url:m,card:h.find(u=>u.url===m)??(m?h[0]:void 0)}},ia=o=>Zi(o.split(`\n`).filter(i=>!Us(i)).join(`\n`)),aa=o=>{let{url:i,card:c}=wm(o),m=Us(o.title),h=c?.og?.title&&c.og.title!==new URL(c.url??i).hostname?c.og.title:"",u=m&&h||m||o.title,p=g.tallies.get(o.id)?.opening?.text.trim()??"",E=ia(o.description)||(p===o.title.trim()?"":ia(p))||h&&c?.og?.description||"";return{url:i,card:c,title:u,excerpt:E===u||Us(E)?"":E}},An=(o,i,c=`${i}s`,m=!1)=>`${o}${m?"+":""} ${o===1&&!m?i:c}`,ca=o=>{let i=l(o),c=q=>`<p class="gsn-cm-quiet">${q}</p>`;if(!i.length)return c(g.loadingThreads.has(o.id)?"Loading inquiries\\u2026":`Nothing here yet.${it()?"":" Submit the first inquiry."}`);let m=G(o.id),h=q=>g.tallies.get(q.id);if(i.every(q=>h(q)?.latest)&&ra.add(m),t.forumSort==="top"&&!ra.has(m)&&g.status==="connected")return c("Loading inquiries\\u2026");let u=new Map(i.map(q=>[q.id,aa(q)])),p=q=>h(q)?.ups??0;i.sort({top:(q,_)=>p(_)-p(q)||Rn(_)-Rn(q),new:(q,_)=>Rn(_)-Rn(q),active:(q,_)=>_.latest-q.latest,"a\\u2013z":(q,_)=>u.get(q.id).title.localeCompare(u.get(_.id).title,void 0,{sensitivity:"base",numeric:!0})}[t.forumSort]);let E=t.forumQuery.trim().toLocaleLowerCase().split(/\\s+/).filter(Boolean),j=L(),Y=g.status==="connected"&&!it(),H=i.flatMap((q,_)=>{let{url:ce,card:he,title:Ae}=u.get(q.id),Z=`${Ae} ${q.title} ${q.description}`.toLocaleLowerCase();if(!E.every(bt=>Z.includes(bt)))return[];let re=h(q),$e=v(q.id),Ie=`#item/${encodeURIComponent(q.id)}`,U=g.me&&re?.voteBy(g.me.id)||0,ee=Y&&!!re?.opening,ue=re?.points??0,Fe=re?.comments??0,st=j.has(`pin:${q.id}`),lt=(bt,Pt)=>`<time datetime="${new Date(bt).toISOString()}" title="${v(new Date(bt).toLocaleString())}">${v(Pt)}</time>`,wt=Rn(q),Nt=()=>{let bt=U===1,Pt=ee?bt?"Take back your vote":`Upvote (${"\\u{1F44D}"} on its first message)`:re?.opening?"Sign in to vote":"Nothing to vote on until its first message";return`<button type="button" class="gsn-cm-post-vote" data-cm="forum-vote" data-vote="1" data-room="${$e}" data-cm-fk="vote:1:${$e}" aria-pressed="${bt}" aria-label="Upvote ${v(Ae)}" title="${Pt}"${ee?"":\' aria-disabled="true"\'}><svg viewBox="5 7 14 8" aria-hidden="true"><path d="M18 14l-6 -6l-6 6h12"/></svg></button>`},ts=[[re?.opening?`<span class="gsn-cm-post-score">${Er(ue)}</span>`:"",re?.author?`by <b>${v(f(re.author))}</b>`:""].filter(Boolean).join(" "),...wt?[lt(wt,No(wt))]:[],`<a href="${Ie}" data-cm-topic="${$e}" class="gsn-cm-post-comments" data-cm-fk="comments:${$e}" title="Open the inquiry">${An(Fe,"comment","comments",re?.more)}</a>`,`<button type="button" data-cm="forum-pin" data-room="${$e}" data-cm-fk="pin:${$e}" aria-pressed="${st}" title="${st?"Unpin from sidebar":"Pin to sidebar"}">${st?"unpin":"pin"}</button>`],Lt=he?.image&&Ce(he.image.url)?he.image:void 0;return[`<li class="gsn-cm-post${U?" voted":""}${q.unread?" unread":""}">\n        <span class="gsn-cm-post-rank" aria-hidden="true">${String(_+1).padStart(2,"0")}</span>\n        <div class="gsn-cm-post-votes">${Nt()}</div>\n        <div class="gsn-cm-post-main">\n          <p class="gsn-cm-post-title">${ce?`<a href="${v(ce)}" target="_blank" rel="noopener noreferrer" data-cm-fk="title:${$e}">${qe(Ae)}</a>`:`<a href="${Ie}" data-cm-topic="${$e}" data-cm-fk="title:${$e}">${qe(Ae)}</a>`}${ce?` <a class="gsn-cm-post-site" href="${v(ce)}" target="_blank" rel="noopener noreferrer" data-cm-fk="site:${$e}">${v(Po(ce))}${me("out")}</a>`:""}</p>\n          <p class="gsn-cm-post-meta">${ts.map(bt=>`<span>${bt}</span>`).join("")}</p>\n        </div>\n        ${Lt?`<img class="gsn-cm-post-thumb" src="${v(Lt.url)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`:""}\n        <div class="gsn-cm-post-talk">\n          <small>${q.unread?`<span class="gsn-cm-post-new">${q.unread>99?"99+":q.unread} new</span>`:q.latest?lt(q.latest,No(q.latest)):""}</small>\n        </div>\n      </li>`]});return H.length?`<ol class="gsn-cm-posts">${H.join("")}</ol>`:c("No inquiries match your search.")},$m=()=>`<div class="gsn-cm-forum-sorts" role="group" aria-label="Order">${Wc.map(o=>`<button type="button" data-cm="forum-sort" data-sort="${o}" data-cm-fk="sort:${o}" aria-pressed="${t.forumSort===o}">${o==="a\\u2013z"?"A\\u2013Z":o[0].toUpperCase()+o.slice(1)}</button>`).join("")}</div>\n      <label class="gsn-cm-forum-search">${me("search")}<input type="search" name="forum-query" aria-label="Search inquiries" placeholder="Search\\u2026" value="${v(t.forumQuery)}" /></label>\n      ${g.status==="connected"&&!it()?`<button type="button" class="gsn-cm-forum-submit" data-cm="new-inquiry" data-cm-fk="submit" aria-label="Submit an inquiry" title="Submit an inquiry">${me("plus")}<span>Submit</span></button>`:""}`,Em=o=>`<section class="gsn-cm-forum" aria-label="Forum">\n      <div class="gsn-cm-topic-results">${ca(o)}</div>\n    </section>`,la=o=>{let i=0;for(let c of o.reactions.values())i+=dn(c);return i},Er=o=>`${o<0?`\\u2212${-o}`:o} point${Math.abs(o)===1?"":"s"}`,xr=o=>`<time datetime="${new Date(o).toISOString()}" title="${v(new Date(o).toLocaleString())}">${v(No(o))}</time>`,da=(o,i)=>{let c=!!o&&g.status==="connected"&&!it()&&!!g.me,m=!!o&&!!g.me&&dn(o.reactions.get(g.me.id)??[])===1,h=c?m?"Take back your vote":"Upvote":o?"Sign in to vote":"Nothing to vote on yet";return`<button type="button" class="gsn-cm-post-vote" data-cm="item-vote" data-id="${v(o?.id??"")}" data-vote="1" data-cm-fk="ivote:1:${v(o?.id??"")}" aria-pressed="${m}" aria-label="Upvote ${v(i)}" title="${h}"${c?"":\' aria-disabled="true"\'}><svg viewBox="5 7 14 8" aria-hidden="true"><path d="M18 14l-6 -6l-6 6h12"/></svg></button>`},ma=(o,i)=>{if(g.status!=="connected"||it())return"";let c=t.itemDrafts.get(o)??"";return`<div class="gsn-cm-item-form">\n      <textarea name="item-reply:${v(o)}" rows="${o?4:6}" aria-label="${v(i)}" placeholder="${o?"Reply\\u2026":"Add a comment\\u2026"}">${v(c)}</textarea>\n      ${t.itemError&&t.itemReply===o?`<p class="gsn-cm-item-error" role="alert">${v(t.itemError)}</p>`:""}\n      <p class="gsn-cm-item-actions"><button type="button" class="gsn-cm-item-send" data-cm="item-send" data-id="${v(o)}">${o?"reply":"add comment"}</button>${o?\'<button type="button" data-cm="item-cancel">cancel</button>\':""}<small>${navigator.platform.startsWith("Mac")?"\\u2318":"Ctrl"}+Enter</small></p>\n    </div>`},xm=o=>{let i=g.rooms.get(t.timeline),c=U=>`<p class="gsn-cm-quiet">${U}</p>`,m=U=>`<section class="gsn-cm-forum gsn-cm-item" aria-label="Inquiry">${U}</section>`;if(!i||i===o)return m(c("This inquiry is not here."));let h=g.messages.get(i.id),u=!h||g.hasOlder(i.id),p=(h??[]).filter(U=>!U.notice),E=u?void 0:p[0],{url:j,title:Y}=aa(i),q=g.tallies.get(i.id)?.author||E?.from.id||"",_=E?la(E):0,ce=u?[]:p.slice(1),he=L().has(`pin:${i.id}`),Ae=[i.description,E?.text??""].map(U=>U.trim()).filter((U,ee,ue)=>U&&U!==i.title.trim()&&!Us(U)&&ue.indexOf(U)===ee),Z=[`<span>${[E?`<span class="gsn-cm-post-score">${Er(_)}</span>`:"",q?`by <b>${v(f(q))}</b>`:""].filter(Boolean).join(" ")}</span>`,`<span>${xr(Rn(i))}</span>`,u?"":`<span>${An(ce.length,"comment","comments")}</span>`,`<span><a href="#r/${encodeURIComponent(i.id)}" title="Read it as a chat">chat</a></span>`,`<span><button type="button" data-cm="forum-pin" data-room="${v(i.id)}" data-cm-fk="pin:${v(i.id)}" aria-pressed="${he}" title="${he?"Unpin from sidebar":"Pin to sidebar"}">${he?"unpin":"pin"}</button></span>`].filter(U=>U&&U!=="<span></span>"),re=it()?`<aside class="gsn-cm-item-guest" aria-label="Commenting">\n          <div class="gsn-cm-sealed-slot" data-cm-sealed></div>\n          <div class="gsn-cm-item-guest-text">\n            <p class="gsn-cm-sealed-read" aria-hidden="true">latch \\xB7 ${v(Mr)}</p>\n            <p class="gsn-cm-sealed-hint">Guests can read this inquiry. Sign in with a passkey to comment.</p>\n            <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>\n          </div>\n        </aside>`:"",$e=`<article class="gsn-cm-item-story${E&&g.me&&dn(E.reactions.get(g.me.id)??[])?" voted":""}">\n      <div class="gsn-cm-post-votes">${da(E,Y)}</div>\n      <div class="gsn-cm-item-main">\n        <h3 class="gsn-cm-post-title">${j?`<a href="${v(j)}" target="_blank" rel="noopener noreferrer">${qe(Y)}</a> <a class="gsn-cm-post-site" href="${v(j)}" target="_blank" rel="noopener noreferrer">${v(Po(j))}${me("out")}</a>`:`<span>${qe(Y)}</span>`}</h3>\n        <p class="gsn-cm-post-meta">${Z.join("")}</p>\n        ${Ae.map(U=>_t(U)).join("")}\n        ${E?se(E):""}\n        ${re||ma("",`Comment on ${Y}`)}\n      </div>\n    </article>`;if(!h&&g.sealed.has(i.id))return m($e.replace(re,"")+ua("inquiry"));if(u)return m($e+c(g.status==="connected"?"Loading comments\\u2026":"Waiting for the connection\\u2026"));let Ie=Gc(ce.map(U=>({id:U.id,replyTo:U.replyTo,at:U.at,points:la(U),m:U})),E?.id??"",t.itemFolded).map(({comment:{m:U,points:ee},depth:ue,parent:Fe,root:st,prev:lt,next:wt,folded:Nt,replies:ts})=>{let Lt=v(U.id),bt=f(U.from.id,U.from.name),Pt=(ss,Nm)=>ss?`<span><button type="button" data-cm="item-goto" data-id="${v(ss)}">${Nm}</button></span>`:"",ns=[`<span><b${U.from.id===q?\' class="op" title="Asked this"\':""}>${v(bt)}</b></span>`,`<span>${xr(U.at)}</span>`,ee?`<span>${Er(ee)}</span>`:"",Pt(ue>1?st:"","root"),Pt(Fe,"parent"),Pt(lt,"prev"),Pt(wt,"next"),`<span><button type="button" class="gsn-cm-item-fold" data-cm="item-fold" data-id="${Lt}" data-cm-fk="fold:${Lt}" aria-expanded="${!Nt}" title="${Nt?"Show":"Hide"} this comment${ts?" and its replies":""}">${Nt?`[+${ts+1}]`:"[\\u2013]"}</button></span>`].filter(Boolean);return`<div class="gsn-cm-item-comment${Nt?" folded":""}" data-cm-item="${Lt}" style="--depth:${Math.min(ue,12)}">\n        ${Nt?"<span></span>":`<div class="gsn-cm-post-votes">${da(U,`${bt}\'s comment`)}</div>`}\n        <div class="gsn-cm-item-main">\n          <p class="gsn-cm-post-meta">${ns.join("")}</p>\n          ${Nt?"":`${U.text?_t(U.text,U):""}${se(U)}\n          ${t.itemReply===U.id?ma(U.id,`Reply to ${bt}`):g.status==="connected"&&!it()?`<p class="gsn-cm-item-actions"><button type="button" data-cm="item-reply" data-id="${Lt}" data-cm-fk="reply:${Lt}">reply</button></p>`:""}`}\n        </div>\n      </div>`});return m($e+(Ie.length?`<section class="gsn-cm-item-comments" aria-label="Comments"><h4>Comments <span>/ ${ce.length}</span></h4>${Ie.join("")}</section>`:`<section class="gsn-cm-item-comments" aria-label="Comments"><h4>Comments <span>/ 0</span></h4>${c(`None yet.${it()?"":" Add the first one above."}`)}</section>`))},ua=o=>`<div class="gsn-cm-sealed">\n      <div class="gsn-cm-sealed-slot" data-cm-sealed></div>\n      <p class="gsn-cm-sealed-read" aria-hidden="true">latch \\xB7 ${v(Mr)}</p>\n      <p class="gsn-cm-sealed-title">Sealed to guests</p>\n      <p class="gsn-cm-sealed-hint">Guests cannot open this ${o}. Sign in with a passkey to join it.</p>\n      <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>\n    </div>`,ks=null,Mr="sealed",Mm=()=>{let o=e.querySelector("[data-cm-sealed]");o&&(ks||(ks=document.createElement("div"),ks.className="gsn-cm-sealed-figure",ac(ks,i=>{Mr=i;let c=e.querySelector(".gsn-cm-sealed-read");c&&(c.textContent=`latch \\xB7 ${i}`)})),o.replaceWith(ks))},Pe=()=>{let o=g.rooms.get(t.room)??Bt;Bt.description=g.status==="connected"?"No rooms yet. Create one with the + beside Rooms.":g.status==="connecting"?"Connecting to the Apron server\\u2026":"Not connected to the Apron server.";let i=document.activeElement,c=i&&e.contains(i)&&/^(INPUT|TEXTAREA)$/.test(i.tagName)?i.name||(i.hasAttribute("data-cm-picker-q")?"picker":""):"",m=c?i.selectionStart:null,h=Ht(),u=i&&e.contains(i)?i.dataset.cmFk:void 0,p=e.dataset.view===t.view&&e.dataset.room===t.room&&(t.view!=="item"||e.dataset.line===t.timeline)?e.querySelector(".gsn-cm-forum")?.scrollTop??0:0,E=kt(),j=E&&E.contains(document.activeElement)?mn(E)??jn:null,Y=E?.scrollTop??0,H=e.querySelector(".gsn-cm-feed"),q=!H||!H.clientHeight||H.scrollHeight-H.scrollTop-H.clientHeight<40,_=null;if(H&&!q){let U=H.getBoundingClientRect().top;for(let ee of H.querySelectorAll(".gsn-cm-msg")){let ue=ee.getBoundingClientRect();if(ue.bottom>U){_={id:ee.dataset.msg??"",offset:ue.top-U};break}}}let ce=H?.scrollTop??0,he=e.dataset.line===t.timeline;he||(t.descOpen=!1,t.search=null,t.roomMenu="",t.away=!1),jt(he);let Ae=`\n      <div class="gsn-cm-main">\n        <header class="gsn-cm-head">\n          <div class="gsn-cm-tabs"><h2>${t.view==="chat"&&t.timeline&&t.timeline!==o.id&&g.rooms.has(t.timeline)?`<button type="button" class="gsn-cm-back" data-cm="thread-back" aria-label="Back to ${v(o.title)}" title="Back to ${v(o.title)}">${me("back")}</button>`:t.view==="item"&&o!==Bt?`<a class="gsn-cm-back" href="#forum/${encodeURIComponent(o.id)}" data-room-view="forum" aria-label="Back to the forum" title="Back to the forum">${me("back")}</a>`:""}<span class="gsn-cm-pip"></span><span>${qe(o.title)}</span>${t.view==="chat"&&t.timeline&&t.timeline!==o.id&&g.rooms.has(t.timeline)?`<span class="gsn-cm-sub">/ ${qe(g.rooms.get(t.timeline).title)}</span>`:t.view==="forum"&&o!==Bt?\'<span class="gsn-cm-sub">/ Forum</span>\':t.view==="item"&&o!==Bt?`<a class="gsn-cm-sub" href="#forum/${encodeURIComponent(o.id)}" data-room-view="forum" title="Back to the forum">/ Forum</a>`:""}</h2>${o===Bt?"":t.view==="chat"?sm():$m()}${o===Bt?"":`<button type="button" class="gsn-cm-aside-toggle" data-cm="aside" aria-controls="gsn-cm-aside" aria-expanded="${t.asideOpen}" aria-label="Participants and linked notes" title="Participants and linked notes">${me("people")}<span>${o.members.size}</span></button>`}${o===Bt?"":vm()}${o===Bt||t.view!=="chat"?"":am()}</div>\n        </header>\n        ${o===Bt||t.view!=="chat"?"":om()+cm()}\n        ${o===Bt?`<div class="gsn-cm-body"><p class="gsn-cm-quiet">${v(o.description)}</p>${g.status==="offline"?\'<p class="gsn-cm-quiet"><button type="button" class="gsn-cm-more" data-cm="settings">Server settings\\u2026</button></p>\':""}</div>`:t.view==="chat"?Se(o):t.view==="item"?xm(o):Em(o)}\n      </div>\n      <div class="gsn-cm-scrim" data-cm="aside-close" aria-hidden="true"></div>\n      <aside class="gsn-cm-aside" id="gsn-cm-aside" aria-label="Room details">${o===Bt?"":tm(o)}</aside>`,Z=he&&H?.isConnected?ym(Ae,H):null;Z||(e.innerHTML=Ae),e.dataset.line=t.timeline,e.dataset.view=t.view,e.dataset.room=t.room,e.classList.toggle("aside-open",t.asideOpen);let re=e.querySelector(".gsn-cm-feed"),$e=e.querySelector(".gsn-cm-forum");if($e&&($e.scrollTop=p),re&&!Z&&bm(he?H:null,re),Mm(),Ft(),jl(e,r),nd(e,U=>{let ee=U.indexOf(":"),ue=g.findMessage(U.slice(0,ee))?.embeds.find(Fe=>Fe.id===U.slice(ee+1));return ue?.kind==="terminal"?ue:void 0},Ge),re){if(!he||q)re.scrollTop=re.scrollHeight;else{Z||(re.scrollTop=ce);let ee=_?re.querySelector(`[data-msg="${CSS.escape(_.id)}"]`):null,ue=ee&&_?ee.getBoundingClientRect().top-re.getBoundingClientRect().top-_.offset:0;Math.abs(ue)>=1&&(re.scrollTop+=ue)}(re.scrollTop<ga||re.scrollHeight<=re.clientHeight+4)&&Sr(),R(re);let U=t.jump;if(U&&U.room===t.timeline&&g.messages.has(U.room)){let ee=re.querySelector(`[data-msg="${CSS.escape(U.id)}"]`);if(ee){t.jump=null,ee.scrollIntoView({block:"center"}),ee.classList.remove("flash"),ee.offsetWidth,ee.classList.add("flash");let ue=()=>ee.classList.remove("flash");ee.addEventListener("animationend",ue,{once:!0}),window.setTimeout(ue,2600)}else g.hasOlder(U.room)&&U.tries<40?g.loadingOlder.has(U.room)||(U.tries++,g.loadOlder(U.room)):t.jump=null}}if(c){let U=c==="picker"?e.querySelector("[data-cm-picker-q]"):e.querySelector(`:is(input, textarea)[name="${c}"]`);U?.focus(),U&&m!==null&&U.type!=="url"&&U.setSelectionRange(m,m)}gt(h),u&&e.querySelector(`[data-cm-fk="${CSS.escape(u)}"]`)?.focus({preventScroll:!0}),t.view==="item"&&g.hasOlder(t.timeline)&&!g.loadingOlder.has(t.timeline)&&g.loadOlder(t.timeline);let Ie=kt();Ie&&(Ie.scrollTop=Y,j&&(Ie.focus({preventScroll:!0}),Ri(Ie,Math.min(j.start,t.draft.length),Math.min(j.end,t.draft.length)))),xs()},ga=400,km=250,pa=0,kr=0,ro=0,Sr=()=>{let o=t.timeline;if(!o||!g.hasOlder(o)||g.loadingOlder.has(o))return;let i=pa+km-Date.now();if(i>0){clearTimeout(kr),kr=window.setTimeout(Sr,i);return}pa=Date.now(),g.loadOlder(o)},fa=o=>{let i=o.target;!i.classList?.contains("gsn-cm-feed")||ro||(ro=requestAnimationFrame(()=>{ro=0,i.isConnected&&(i.scrollTop<ga&&Sr(),R(i))}))},Ss=0,et=()=>{if(cancelAnimationFrame(Ss),Ss=0,Ls){Lr=!0;return}Le(),g.typingOnlyIn(t.view==="chat"?t.timeline:"");let o=s.contains(document.activeElement)&&document.activeElement?.tagName==="INPUT";Q(),A(),o&&s.querySelector(".gsn-cm-adder input")?.focus(),Pe()},Ot=()=>{Ss||(Ss=requestAnimationFrame(et))},Hn=new Qo(()=>{br(),Ot()}),kt=()=>e.querySelector(".gsn-cm-composer [data-cm-editor]"),jn=null,Ls=!1,Lr=!1,ct=()=>{let o=kt();o&&(o.focus({preventScroll:!0}),Ri(o,t.draft.length),jn={start:t.draft.length,end:t.draft.length})},ha=o=>o.split(/\\s+/).filter(Boolean).length,ba=()=>{let o=t.cleared;if(!o||t.editing)return"";let i=ha(o.text);return`<div class="gsn-cm-restore"><button type="button" class="gsn-cm-restore-go" data-cm="restore-draft">Restore</button><span>${i} word${i===1?"":"s"} removed</span><button type="button" class="gsn-cm-restore-x" data-cm="restore-dismiss" aria-label="Dismiss" title="Dismiss">${me("close")}</button></div>`},io=(o=!1)=>{let i=e.querySelector(".gsn-cm-restore-slot");i&&(i.innerHTML=ba(),o&&i.firstElementChild?.classList.add("enter"))},Tr=o=>{if(t.editing||o===t.draft)return;let i=t.draft,c=0;for(;c<o.length&&c<i.length&&o[c]===i[c];)c++;let m=0;for(;m<o.length-c&&m<i.length-c&&o[o.length-1-m]===i[i.length-1-m];)m++;let h=o.slice(c,o.length-m);ha(h)>=3&&h.trim().length>=o.trim().length/2?(t.cleared={text:o},io(!0)):t.cleared&&i.includes(t.cleared.text.trim())&&(t.cleared=null,io())},Sm=()=>{let o=t.cleared;if(!o)return;let i=t.draft;t.draft=o.text,t.cleared=i.trim()?{text:i}:null,t.sendError="",ct(),on(t.draft.length),qn(t.draft.length,!1),io(!0)},Kt=[{text:"",caret:0,at:0}],In=0,qn=(o,i)=>{let c=Date.now();Kt.length=In+1;let m=Kt[In];i&&c-m.at<600&&In>0?(m.text=t.draft,m.caret=o,m.at=c):(Kt.push({text:t.draft,caret:o,at:c}),Kt.length>200&&Kt.shift(),In=Kt.length-1)},Cr=()=>{Kt.length=0,Kt.push({text:t.draft,caret:t.draft.length,at:0}),In=0},on=(o,i=o)=>{let c=kt();if(!c)return;let m=c.scrollTop;c.innerHTML=pd(t.draft),c.classList.toggle("empty",t.draft===""),Bd(),Qd(),c.scrollTop=m,Ri(c,o,i),jn={start:o,end:i},xs(),clearTimeout(yr),yr=window.setTimeout(br,400);let h=window.getSelection(),u=h?.rangeCount?h.getRangeAt(0).getBoundingClientRect():null,p=c.getBoundingClientRect();u&&u.height&&(u.bottom>p.bottom?c.scrollTop+=u.bottom-p.bottom+4:u.top<p.top&&(c.scrollTop-=p.top-u.top+4))},ao=(o,i=!1)=>{let c=kt();if(!c)return;let m=mn(c)??jn??{start:t.draft.length,end:t.draft.length},h=t.draft;t.draft=t.draft.slice(0,m.start)+o+t.draft.slice(m.end),t.sendError="",on(m.start+o.length),qn(m.start+o.length,i),Tr(h)},Lm=o=>{let i=kt(),c=i&&mn(i);if(!i||!c)return;let{start:m,end:h}=c,u=t.draft.slice(m-o.length,m),p=t.draft.slice(h,h+o.length);u===o&&p===o?(t.draft=t.draft.slice(0,m-o.length)+t.draft.slice(m,h)+t.draft.slice(h+o.length),on(m-o.length,h-o.length)):(t.draft=t.draft.slice(0,m)+o+t.draft.slice(m,h)+o+t.draft.slice(h),on(m+o.length,h+o.length)),qn(jn.end,!1)},ya=o=>{let i=In+o;if(i<0||i>=Kt.length)return;In=i;let c=t.draft;t.draft=Kt[i].text,on(Kt[i].caret),Tr(c)},va=()=>{let o=kt();if(!o||Ls)return;let i=[...o.querySelectorAll("img:not([data-cm-editor-emoji])")];i.length&&(Promise.all(i.map(async(u,p)=>{try{let E=await(await fetch(u.src)).blob(),j=(E.type.split("/")[1]||"png").replace("jpeg","jpg");return new File([E],`image${p?`-${p+1}`:""}.${j}`,{type:E.type})}catch{return null}})).then(u=>Cs(u.filter(p=>!!p))),i.forEach(u=>u.remove()));let c=mn(o),m=t.draft;t.draft=vd(o),t.sendError="";let h=Math.min(c?.end??t.draft.length,t.draft.length);on(h),qn(h,!0),Tr(m)},wa=o=>{t.asideOpen=o,e.classList.toggle("aside-open",o),e.querySelector(".gsn-cm-aside-toggle")?.setAttribute("aria-expanded",String(o))},hn=o=>{t.sendError=o.message||"That did not go through.",Ot()},St=null,rn=null,Rr,$a=0,an=()=>{St&&(St.remove(),St=rn=null,Rr?.(),Rr=void 0,document.removeEventListener("pointerdown",Ea,!0),window.removeEventListener("resize",lo),window.visualViewport?.removeEventListener("resize",lo),e.removeEventListener("wheel",co),e.removeEventListener("touchmove",co))},co=o=>{o.target?.closest?.(".gsn-cm-feed")&&o.preventDefault()},Ea=o=>{let i=o.target;St?.contains(i)||i.closest?.(\'[data-cm="emoji"], [data-cm-react-open]\')||an()},lo=()=>{if(!St||rn===null)return;let o=rn?e.querySelector(`[data-msg="${CSS.escape(rn)}"]`):null,i=rn?o?.querySelector(".gsn-cm-acts [data-cm-react-open]")??o?.querySelector(".gsn-cm-acts")??null:e.querySelector(\'[data-cm="emoji"]\');i?Ar(i.getBoundingClientRect()):an()},Ar=o=>{if(!St)return;let{width:i,height:c}=St.getBoundingClientRect();if(rn&&o.left-i-8>=8){St.style.left=`${o.left-i-8}px`,St.style.top=`${Math.max(8,Math.min(o.top-32,window.innerHeight-c-8))}px`;return}let m=Math.min(o.right-i,window.innerWidth-i-8),h=o.top-c-8>=8?o.top-c-8:Math.min(o.bottom+8,window.innerHeight-c-8);St.style.left=`${Math.max(8,m)}px`,St.style.top=`${Math.max(8,h)}px`},Tm=o=>{let i=rn;if(an(),i===null||!o)return;if(i){He(i,o);return}let c=Math.min($a,t.draft.length);t.draft=t.draft.slice(0,c)+o+t.draft.slice(c),Pe();let m=kt();m?.focus({preventScroll:!0}),m&&on(c+o.length),qn(c+o.length,!1)},xa=(o,i)=>{let c=rn===i;if(an(),c)return;let m=kt();$a=(m&&mn(m)?.end)??jn?.end??t.draft.length,rn=i;let h=o.querySelector("svg.gsn-cm-face");h&&(wi(h,!0),window.setTimeout(()=>wi(h,!1),800));let u=o.getBoundingClientRect(),p=i?g.findMessage(i):void 0,E=(p?.text??"").replace($d,(Z,re,$e)=>$e??re??Z),j=document.createElement("div");j.className="gsn-cm-emoji-pop",j.setAttribute("role","dialog"),j.setAttribute("aria-label",p?"React with an emoji":"Insert an emoji"),j.innerHTML=`<div class="gsn-cm-emoji-zoom">${p?`<p class="gsn-cm-emoji-head">React to <b>${v(f(p.from.id,p.from.name))}</b> <span>\\u201C${v(E.slice(0,80))}\\u201D</span></p>`:""}\n    <div class="gsn-cm-emoji-body">\n      <div class="gsn-cm-emoji-standard"><p class="gsn-cm-quiet">Loading emoji\\u2026</p></div>\n    </div>\n    <p class="gsn-cm-emoji-foot" aria-hidden="true"><span class="gsn-cm-emoji-foot-glyph"></span><span class="gsn-cm-emoji-foot-code"></span></p></div>`;let Y=j.querySelector(".gsn-cm-emoji-standard"),H,q=window.matchMedia("(prefers-reduced-motion: reduce)").matches,_=()=>{H&&(H.customEmoji=[...g.emoji].filter(([,Z])=>!Z.hidden).map(([Z,re])=>{let $e=Z.slice(1,-1);return{name:$e,shortcodes:[$e,...re.tags],url:q&&re.staticUrl?re.staticUrl:re.url,category:re.category||"Server"}}))},ce,he=g.server,Ae=()=>{if(g.server!==he)return an();ce!==g.emoji&&(ce=g.emoji,_())};j.addEventListener("keydown",Z=>{Z.key==="Escape"&&(Z.stopPropagation(),an(),i?(o.isConnected?o:e.querySelector(`[data-cm-react-open="${CSS.escape(i)}"]`))?.focus({preventScroll:!0}):ct())}),(e.closest("#gsn-app")??document.body).append(j),St=j,Rr=g.subscribe(Ae),Ar(u),document.addEventListener("pointerdown",Ea,!0),e.addEventListener("wheel",co,{passive:!1}),e.addEventListener("touchmove",co,{passive:!1}),window.addEventListener("resize",lo),window.visualViewport?.addEventListener("resize",lo),yd().then(()=>{if(St!==j)return;let Z=document.createElement("emoji-picker");Z.setAttribute("data-source",bd),H=Z,ce=g.emoji,_(),Z.addEventListener("emoji-click",re=>{let $e=re.detail;Tm($e.unicode??($e.name?`:${$e.name}:`:""))}),Y.replaceChildren(Z),Fl(Z,p?"Find the perfect reaction":"Find the perfect emoji"),Bl(Z,j.querySelector(".gsn-cm-emoji-foot")),zl(Z),Ar(u),or()||requestAnimationFrame(()=>{St===j&&Z.shadowRoot?.querySelector("input")?.focus()})}).catch(()=>{let Z=Y.querySelector(".gsn-cm-quiet");Z&&(Z.textContent="Could not load the emoji picker.")})},Cm=o=>new URL(`${r("chat")}#m/${encodeURIComponent(o.room)}/${encodeURIComponent(o.id)}`,window.location.origin).href,Ts=0,mo=async o=>{if(window.isSecureContext&&navigator.clipboard)return navigator.clipboard.writeText(o);let i=document.createElement("textarea");i.value=o,i.setAttribute("readonly",""),i.style.cssText="position:fixed;top:0;left:0;opacity:0;pointer-events:none",document.body.append(i),i.select(),i.setSelectionRange(0,o.length);let c=document.execCommand("copy");if(i.remove(),!c)throw new Error("copy refused")},Ma=(o,i)=>{mo(o).then(()=>{let c=i.slice(i.indexOf(":")+1);t.copied=i,le(c),clearTimeout(Ts),Ts=window.setTimeout(()=>{t.copied="",t.moreFor="",le(c)},900)}).catch(()=>hn(new Error("Could not copy to the clipboard.")))},Rm=async o=>{let i=o.closest(".md-code-block")?.querySelector(".md-pre > code"),c=o.parentElement?.querySelector(".md-copy-status");if(!i||!c)return;try{await mo(i.textContent??"")}catch{hn(new Error("Could not copy to the clipboard."));return}if(!o.isConnected)return;for(let u of c.getAnimations())u.cancel();o.dataset.copied="",c.textContent="Copied";let m=matchMedia("(prefers-reduced-motion: reduce)").matches?"0 0":"0 -16px",h=c.animate([{opacity:1,translate:"0 0",offset:0},{opacity:1,translate:"0 0",offset:.06,easing:"cubic-bezier(0.22, 1, 0.36, 1)"},{opacity:0,translate:m,offset:.26},{opacity:0,translate:m,offset:1}],3e3);h.onfinish=()=>{delete o.dataset.copied,c.textContent=""}},ka=o=>{if(t.roomMenu&&!o.target.closest?.(".gsn-cm-room-more")&&hm(),t.select?.menu&&!o.target.closest?.(".gsn-cm-sel-pop")&&(t.select.menu=!1,e.querySelector(".gsn-cm-sel-menu")?.remove(),e.querySelector(\'[data-cm="sel-menu"]\')?.setAttribute("aria-expanded","false")),!t.moreFor||o.target.closest?.(".gsn-cm-acts.open, [data-cm-more]"))return;let i=t.moreFor;t.moreFor="",le(i)},Hr=()=>{let o=/^#(r|threads|forum|item)\\/([^/]+)$/.exec(window.location.hash),i=/^#m\\/([^/]+)\\/([^/]+)$/.exec(window.location.hash);try{if(o)ye=decodeURIComponent(o[2]),t.view=o[1]==="r"?"chat":o[1]==="item"?"item":"forum",t.jump=null;else if(i)ye="",t.view="chat",t.jump={room:decodeURIComponent(i[1]),id:decodeURIComponent(i[2]),tries:0};else return}catch{return}De(),t.moreFor="",Ot()},Am=(o,i)=>{let c=Cn();if(c)switch(o){case"room-menu":t.roomMenu=t.roomMenu?"":"open",Pe(),e.querySelector(".gsn-cm-room-menu button")?.focus({preventScroll:!0});return;case"room-menu-back":t.roomMenu="open",Pe(),e.querySelector(\'.gsn-cm-room-menu [data-cm="mute-menu"]\')?.focus({preventScroll:!0});return;case"search":return ea();case"shortcuts":t.roomMenu="",Pe(),sa();return;case"room-link":mo(lm(c)).then(()=>{t.copied=`room:${c.id}`,Pe(),clearTimeout(Ts),Ts=window.setTimeout(()=>{t.copied="",t.roomMenu="",Pe()},900)}).catch(()=>hn(new Error("Could not copy to the clipboard.")));return;case"mute-menu":t.roomMenu="mute",Pe(),e.querySelector(\'.gsn-cm-room-menu [data-cm="mute"]\')?.focus({preventScroll:!0});return;case"mute":{let m=Number(i.dataset.min);fi(c.id,m===-1?-1:Date.now()+m*6e4),t.roomMenu="",et();return}case"unmute":fi(c.id,0),t.roomMenu="",et();return;case"edit-room":t.roomMenu="",Pe(),pm(c);return;case"leave-ask":t.roomMenu="leave",Pe(),e.querySelector(\'.gsn-cm-room-menu [data-cm="leave"]\')?.focus({preventScroll:!0});return;case"leave":{t.roomMenu="";let m=c.parent&&g.rooms.has(c.parent)?c.parent:"";g.leaveRoom(c.id).then(()=>{if(m)t.timeline=m;else{let h=a().find(u=>u.joined&&u.id!==c.id);t.room=h?.id??"",t.timeline=h?.id??""}et()}).catch(hn),et();return}}},Hm=(o,i)=>{let c=t.select;if(!(!c||c.moving))switch(o){case"sel-cancel":return dt();case"sel-between":for(let m of Ei(ve(),c.ids))c.ids.add(m);return xt();case"sel-copy":return Tn(c);case"sel-menu":c.menu=!c.menu,xt(),c.menu&&e.querySelector(".gsn-cm-sel-menu button")?.focus({preventScroll:!0});return;case"sel-move":return void Fi(c,ae(c).map(m=>m.id),i.dataset.room??"");case"sel-new":return Ud(c)}},Sa=o=>{let i=J(o);if(i){o.preventDefault(),o.stopPropagation(),Mt(i.dataset.msg??"",o.shiftKey);return}let c=o.target?.closest("[data-room-view], [data-cm-topic]");if(c){if(o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||o.button!==0)return;if(o.preventDefault(),o.stopPropagation(),c.dataset.roomView)ta(c.dataset.roomView);else if(c.dataset.cmTopic){let p=c.dataset.cmTopic;g.rooms.has(p)&&Ms(p)}return}let m=o.target?.closest("a.gsn-cm-shot");if(m&&o.button===0&&!o.metaKey&&!o.ctrlKey&&!o.shiftKey&&!o.altKey){let p=m.querySelector("img");o.preventDefault(),na(m.href,p?.alt||m.title,m);return}let h=o.target?.closest("[data-cm], [data-cm-room], [data-cm-thread], [data-cm-reply], [data-cm-thread-from], [data-cm-react], [data-cm-react-open], [data-cm-att-remove], [data-cm-link-remove], [data-cm-att-rename], [data-cm-att-view], [data-cm-yt], [data-cm-term], [data-cm-more], [data-cm-select], [data-cm-pick-from], [data-cm-link], [data-cm-add], [data-cm-pick], [data-cm-copy], [data-cm-delete], [data-cm-edit], [data-cm-goto], [data-cm-found]");if(!h||h.getAttribute("aria-disabled")==="true")return;let u=h.dataset;if(u.cm?.startsWith("sel-")){Hm(u.cm,h);return}if(u.cmPickFrom){Qe(u.cmPickFrom);return}if(u.cm==="toggle-code"){let p=h.closest(".md-code-block");if(!p)return;let E=p.toggleAttribute("data-collapsed");h.setAttribute("aria-expanded",String(!E)),h.setAttribute("aria-label",E?"Expand code":"Collapse code");return}if(u.cm==="download-code"){let p=h.closest(".md-code-block")?.querySelector(".md-pre > code");if(!p)return;let E=new Blob([p.textContent??""],{type:"text/plain;charset=utf-8"}),j=URL.createObjectURL(E),Y=document.createElement("a");Y.href=j,Y.download=tl(p.dataset.codeLanguage),document.body.append(Y),Y.click(),Y.remove(),setTimeout(()=>URL.revokeObjectURL(j),0);return}if(u.cm==="copy-code"){Rm(h);return}if(u.cm==="new-inquiry"){let p=g.rooms.get(t.room);p&&mm(p);return}if(u.cm==="restore-draft"){Sm();return}if(u.cm==="restore-dismiss"){t.cleared=null,io(),ct();return}if(u.cm==="present"){P();return}if(u.cm==="thread-back"){if(!t.room)return;window.history.pushState(window.history.state,"",`#r/${encodeURIComponent(t.room)}`),sn(t.room,!1);return}if(u.cm==="item-vote"){g.voteMessage(u.id??"",u.vote==="-1"?-1:1).catch(p=>{h.title=p.message||"That vote did not go through."});return}if(u.cm==="item-fold"){let p=u.id??"";t.itemFolded.delete(p)||t.itemFolded.add(p),Pe();return}if(u.cm==="item-reply"){t.itemReply=u.id??"",t.itemError="",Pe(),e.querySelector(`textarea[name="item-reply:${CSS.escape(t.itemReply)}"]`)?.focus();return}if(u.cm==="item-cancel"){let p=t.itemReply;t.itemReply="",t.itemError="",Pe(),e.querySelector(`[data-cm-fk="reply:${CSS.escape(p)}"]`)?.focus({preventScroll:!0});return}if(u.cm==="item-goto"){let p=e.querySelector(`[data-cm-item="${CSS.escape(u.id??"")}"]`);p?.scrollIntoView({block:"start",behavior:"smooth"}),p?.querySelector(".gsn-cm-item-fold")?.focus({preventScroll:!0});return}if(u.cm==="item-send"){let p=u.id??"",E=(t.itemDrafts.get(p)??"").trim(),j=t.timeline;if(!E||h.getAttribute("aria-busy")==="true")return;h.setAttribute("aria-busy","true"),t.itemError="",g.send(j,E,p||void 0).then(()=>{t.itemDrafts.delete(p),t.itemReply===p&&(t.itemReply=""),Pe()}).catch(Y=>{t.itemReply=p,t.itemError=Y.message||"That comment did not go through.",Pe()});return}if(u.cm==="forum-sort"){t.forumSort=u.sort,t.view==="item"?vr(t.room):Pe();return}if(u.cm==="forum-vote"){g.toggleVote(u.room??"",u.vote==="-1"?-1:1).catch(p=>{h.title=p.message||"That vote did not go through."});return}if(u.cm==="forum-pin"){let p=L(),E=`pin:${u.room}`;p.delete(E)||p.add(E);try{localStorage.setItem(C(),JSON.stringify([...p]))}catch{}et();return}if(t.moreFor&&h.closest(".gsn-cm-acts.open")&&!u.cmCopy&&!u.cmLink&&!u.cmDelete&&(t.moreFor=""),u.cmDelete||(t.confirmDelete=""),u.cm&&u.cm.startsWith("room-menu")||["search","shortcuts","room-link","mute-menu","mute","unmute","edit-room","leave-ask","leave"].includes(u.cm??"")){Am(u.cm,h);return}if(u.cmFound){t.jump={room:t.timeline,id:u.cmFound,tries:0},Ot();return}if(u.cm==="desc"){t.descOpen=!t.descOpen,Pe();return}if(u.cm==="search-close"){t.search=null,Pe(),ct();return}if(u.cm==="search-older"){g.loadOlder(t.timeline);return}if(u.cmGoto){o.preventDefault(),o.stopPropagation();let p=`#m/${encodeURIComponent(u.cmGoto)}/${encodeURIComponent(u.id??"")}`;window.location.hash!==p&&window.history.pushState(window.history.state,"",p),t.view="chat",t.jump={room:u.cmGoto,id:u.id??"",tries:0},t.asideOpen=!1,Ot()}else if(u.cm==="toggle-room"&&u.room){let p=g.rooms.get(u.room);if(!p)return;let E=G(u.room),j=`[data-cm="toggle-room"][data-room="${CSS.escape(u.room)}"]`;if(u.room!==t.room){t.adding="",sn(u.room,!1);let Y=s.querySelector(j);Y&&(T(p,Y,!1),Y.closest(".gsn-cm-room")?.getBoundingClientRect(),T(p,Y,!0),Y.focus())}else{let Y=$.delete(E);Y||$.add(E),T(p,h,Y),h.focus()}}else if(u.cmRoom||u.cmThread)u.cmRoom&&u.cmRoom!==t.room&&(t.adding=""),t.view!=="chat"?u.cmThread?Ms(u.cmThread):vr(u.cmRoom):sn(u.cmRoom??u.cmThread);else if(u.cmReply)t.replyTo=u.cmReply,et(),ct();else if(u.cmThreadFrom){let p=g.findMessage(u.cmThreadFrom),E=g.rooms.get(t.room);if(!p||!E)return;g.createRoom(xi(p.text),E.id,p.id).then(j=>{t.timeline=j,t.replyTo=p.id,et(),ct()}).catch(hn)}else if(u.cmMore){let p=t.moreFor;t.moreFor=p===u.cmMore?"":u.cmMore,p&&p!==u.cmMore&&le(p),le(u.cmMore),e.querySelector(".gsn-cm-acts.open button")?.focus({preventScroll:!0})}else if(u.cmEdit)t.moreFor="",Ne(u.cmEdit);else if(u.cm==="cancel-edit")De(),et(),ct();else if(u.cmDelete){let p=u.cmDelete;if(t.confirmDelete!==p){t.confirmDelete=p,le(p),e.querySelector(`[data-cm-delete="${CSS.escape(p)}"]`)?.focus({preventScroll:!0});return}let E=g.findMessage(p);t.confirmDelete="",t.moreFor="",le(p),g.deleteMessage(p).catch(j=>{E&&g.notice(E.room,`Couldn\'t delete that message: ${j?.message||"the server refused"}`)})}else if(u.cmCopy){let p=g.findMessage(u.cmCopy);p&&Ma(p.text,`text:${p.id}`)}else if(u.cmLink){let p=g.findMessage(u.cmLink);p&&Ma(Cm(p),`link:${p.id}`)}else if(u.cmSelect){Pe();let p=e.querySelector(`[data-msg="${CSS.escape(u.cmSelect)}"] .gsn-cm-text`);if(p){let E=document.createRange();E.selectNodeContents(p);let j=window.getSelection();j?.removeAllRanges(),j?.addRange(E)}}else if(u.cmReact)He(u.cmReact,u.emoji??"");else if(u.cmReactOpen){(!h.isConnected||h.closest(".gsn-cm-acts.open"))&&Pe();let p=h.isConnected?h:e.querySelector(`[data-cm-react-open="${CSS.escape(u.cmReactOpen)}"]`)??h;xa(p,u.cmReactOpen)}else if(u.cmPick)t.picker=!1,t.pickerQuery="",t.draft=`${t.draft}${t.draft&&!t.draft.endsWith(" ")?" ":""}[[${u.cmPick}]] `,et(),ct();else if(u.cmAdd){let p=u.cmAdd==="thread"?u.room:void 0,E=p!==void 0&&p!==t.room;t.adding=!E&&t.adding===u.cmAdd?"":u.cmAdd,t.addDraft="",E?sn(p,!1):(p&&t.adding&&$.delete(G(p)),et());let j=s.querySelector(".gsn-cm-adder input");j?.closest(".gsn-cm-adder")?.classList.add("opening");let Y=`[data-cm-add="${CSS.escape(u.cmAdd)}"]`,H=s.querySelector(p?Y+`[data-room="${CSS.escape(p)}"]`:Y);(j??H)?.focus()}else if(u.cm==="inquiry-index"){let p=g.rooms.get(t.room);p&&um(p)}else if(u.cm==="kick-ask"){let p=g.rooms.get(u.room??"");p&&u.user&&fm(p,u.user)}else if(u.cm==="people-more")t.peopleMore=!t.peopleMore,Pe();else if(u.cm==="emoji")t.picker=!1,Pe(),xa(e.querySelector(\'[data-cm="emoji"]\')??h,"");else if(u.cm==="picker")t.select=null,t.picker=!t.picker,an(),et(),e.querySelector("[data-cm-picker-q]")?.focus();else if(u.cm==="cancel-reply")t.replyTo="",Pe(),ct();else if(u.cm==="attach")e.querySelector("[data-cm-files]")?.click();else if(u.cmLinkRemove)so.add(u.cmLinkRemove),br(),ct();else if(u.cmAttRemove){let p=t.files.find(E=>E.key===u.cmAttRemove);p?.preview&&URL.revokeObjectURL(p.preview),t.files=t.files.filter(E=>E!==p),Pe(),ct()}else if(u.cmTerm==="copy")sd(u.key??"",e).then(p=>{h.classList.toggle("done",p),h.title=p?"Copied":"Nothing to copy",window.setTimeout(()=>{h.classList.remove("done"),h.title="Copy"},1200)});else if(u.cmTerm==="expand")od(u.key??"",u.title??"",me("close"));else if(u.cmYt)je(h);else if(u.cmAttView){let p=t.files.find(E=>E.key===u.cmAttView);p?.preview&&na(p.preview,p.name)}else if(u.cmAttRename){t.renaming=u.cmAttRename,Pe();let p=e.querySelector(\'input[name="att-name"]\');p?.focus();let E=p?.value.lastIndexOf(".")??-1;p?.setSelectionRange(0,E>0?E:p.value.length)}else u.cm==="aside"||u.cm==="aside-close"?wa(u.cm==="aside"?!t.asideOpen:!1):u.cm==="settings"?Gn():u.cm==="signin"&&us()},jm=0,Cs=o=>{let i=[];for(let m of o){if(t.files.length>=id){t.sendError=`At most ${id} files in one message.`;break}let h=m.name||`pasted.${(m.type.split("/")[1]||"bin").replace("jpeg","jpg")}`;t.files.push({key:`f${++jm}`,file:m,name:h,preview:m.type.startsWith("image/")?URL.createObjectURL(m):void 0}),i.push(h)}t.files.reduce((m,h)=>m+h.file.size,0)>ad&&(t.sendError=`Files over ${cd(ad)} in one message may be refused.`),i.length&&(Pe(),ct())},La=o=>{let i=o.target;if(!i.closest?.(".gsn-cm-composer"))return;let c=[...o.clipboardData?.files??[]];if(c.length){o.preventDefault(),Cs(c);return}if(i.closest?.("[data-cm-editor]")){o.preventDefault();let m=(o.clipboardData?.getData("text/plain")??"").replace(/\\r\\n?/g,`\n`);m&&ao(m)}},Qn=o=>{let i=o.target.closest?.(".gsn-cm-composer");!i||!o.dataTransfer?.types.includes("Files")||(o.preventDefault(),i.classList.toggle("dropping",o.type==="dragover"),o.type==="drop"&&Cs([...o.dataTransfer.files]))},Ta=o=>{let i=t.files.find(m=>m.key===o.dataset.cmAtt),c=o.value.trim();i&&c&&(i.name=c),t.renaming="",Pe(),ct()},Ca=o=>{let i=o.target;i.hasAttribute("data-cm-files")&&i.files?.length&&(Cs([...i.files]),i.value="")},Ra=o=>{let i=o.target;if(i.hasAttribute?.("data-cm-editor"))va();else if(i.name==="forum-query"){if(t.forumQuery=i.value,t.view==="item"){vr(t.room);let h=e.querySelector(\'[name="forum-query"]\');h?.focus(),h?.setSelectionRange(h.value.length,h.value.length);return}let c=g.rooms.get(t.room),m=e.querySelector(".gsn-cm-topic-results");c&&m&&(m.innerHTML=ca(c))}else if(i.name?.startsWith("item-reply:"))t.itemDrafts.set(i.name.slice(11),i.value);else if(i.name==="title"&&i.closest(".gsn-cm-adder"))t.addDraft=i.value;else if(i.name==="search"&&i.closest(".gsn-cm-search")){t.search=i.value;let c=e.querySelector(".gsn-cm-search-results");c&&(c.innerHTML=Qi())}else i.hasAttribute("data-cm-picker-q")&&(t.pickerQuery=i.value,Pe())},Aa=o=>{let i=o.target.closest("[data-cm-form]");if(!i)return;o.preventDefault();let c=i.dataset.cmForm;if(c==="send"&&t.editing){let m=t.editing,h=t.draft.trim(),u=hr().map(j=>Hn.ready(g.server,j)),p=g.findMessage(m);if(!h&&!p?.embeds.length)return t.sendError="A message needs some text. To remove it, use Delete in its menu.",et();let E=t.timeline;g.typing(E,!1),De(),et(),ct(),p&&Promise.all(u).then(j=>g.editMessage(m,h,j)).catch(j=>{g.notice(E,`Couldn\'t save that edit: ${j?.message||"the server refused"}`)});return}if(c==="send"){let m=t.draft.trim(),h=t.files,u=hr().map(_=>Hn.ready(g.server,_));if(!m&&!h.length)return;let p=t.replyTo||void 0,E=t.timeline;t.draft="",t.cleared=null,g.typing(E,!1),Cr(),t.replyTo="",t.picker=!1,t.files=[],t.renaming="",t.sendError="";let j=()=>h.forEach(_=>_.preview&&URL.revokeObjectURL(_.preview)),Y=h.map(_=>({file:_.file,name:_.name})),H=fn(m),q=g.commands&&m.startsWith("//")?m.slice(1):m;(H?g.command(E,m,p,Y):Promise.all(u).then(_=>g.send(E,q,p,Y,_))).then(j).catch(_=>{if(H&&!/^Could not upload/.test(_.message)){t.draft=m,t.replyTo=p??"",t.files=h,g.notice(E,`${m.split(/\\s/)[0]}: ${_.message||"That did not go through."}`),et();return}/^Could not upload/.test(_.message)?j():(t.draft=m,t.replyTo=p??"",t.files=h),hn(_)}),et(),ct()}else if(c==="add"){let m=t.addDraft.trim(),h=t.adding==="thread"?t.room:void 0,u=t.adding;if(t.adding="",t.addDraft="",!m)return et();g.createRoom(m,h).then(p=>{t.view="chat",u==="room"?(t.room=p,t.forumQuery="",t.timeline="",$.delete(G(p))):t.timeline=p,et(),n.closeDrawer?.(),ct()}).catch(hn)}},Ha=o=>{let i=o.target;if(i.hasAttribute?.("data-cm-editor")){if(o.isComposing)return;let m=o.ctrlKey||o.metaKey,h=nt??mt;if(h&&!m&&!o.altKey){let p=h.items.length;if(o.key==="ArrowDown"||o.key==="ArrowUp"){o.preventDefault(),h.index=(h.index+(o.key==="ArrowDown"?1:p-1))%p,fr();return}if(!o.shiftKey&&(o.key==="Tab"||o.key==="Enter")){o.preventDefault(),nt?Gi(nt.items[nt.index].id):mt&&Ki(mt.items[mt.index].value);return}if(o.key==="Escape"){o.preventDefault(),o.stopPropagation(),nt?gr=nt.start:pr=h.start,nt=null,mt=null,fr();return}}if(o.key==="ArrowUp"&&!m&&!o.shiftKey&&!o.altKey&&!t.draft&&!t.editing&&!t.files.length){let p=(g.messages.get(t.timeline)??[]).findLast(E=>E.from.id===g.me?.id&&E.text&&!E.notice);if(p&&!it()){o.preventDefault(),Ne(p.id);return}}if(o.key==="Enter"){o.preventDefault(),o.shiftKey||or()?ao(`\n`):i.closest("form")?.requestSubmit();return}let u=o.key.toLowerCase();if(m&&!o.altKey&&(u==="z"||u==="y")){o.preventDefault(),ya(u==="y"||o.shiftKey?1:-1);return}if(m&&!o.altKey&&!o.shiftKey&&(u==="b"||u==="i"||u==="u")){o.preventDefault(),Lm(u==="b"?"**":u==="i"?"*":"__");return}}if(i.name==="att-name"){o.key==="Enter"?(o.preventDefault(),Ta(i)):o.key==="Escape"&&(o.stopPropagation(),t.renaming="",Pe(),ct());return}let c=i.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(i.tagName??"");if((o.ctrlKey||o.metaKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="f"&&(t.view==="forum"||t.view==="item")){o.preventDefault(),e.querySelector(\'[name="forum-query"]\')?.focus();return}if((o.ctrlKey||o.metaKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="f"&&t.view==="chat"&&Cn()){o.preventDefault(),ea();return}if(o.key==="?"&&!c&&!o.ctrlKey&&!o.metaKey&&!o.altKey){o.preventDefault(),sa();return}if(i.name==="search"&&i.closest?.(".gsn-cm-search")&&o.key==="Enter"){o.preventDefault(),e.querySelector(".gsn-cm-search [data-cm-found]")?.click();return}if(i.name?.startsWith("item-reply:")&&o.key==="Enter"&&(o.ctrlKey||o.metaKey)&&!o.altKey){o.preventDefault(),i.closest(".gsn-cm-item-form")?.querySelector(\'[data-cm="item-send"]\')?.click();return}if(o.key==="Escape"){if(t.view==="item"&&!t.roomMenu){if(o.stopPropagation(),t.itemReply){let m=t.itemReply;t.itemReply="",t.itemError="",Pe(),e.querySelector(`[data-cm-fk="reply:${CSS.escape(m)}"]`)?.focus({preventScroll:!0})}else ta("forum");return}if(t.roomMenu){o.stopPropagation(),t.roomMenu=t.roomMenu==="mute"?"open":"",Pe(),t.roomMenu||e.querySelector(\'[data-cm="room-menu"]\')?.focus({preventScroll:!0});return}if(t.search!==null){o.stopPropagation(),t.search=null,Pe(),ct();return}if(t.descOpen){o.stopPropagation(),t.descOpen=!1,Pe();return}if(t.asideOpen){o.stopPropagation(),wa(!1),e.querySelector(".gsn-cm-aside-toggle")?.focus();return}if(t.moreFor){o.stopPropagation();let m=t.moreFor;t.moreFor="",le(m),e.querySelector(`[data-msg="${CSS.escape(m)}"] [data-cm-more]`)?.focus({preventScroll:!0});return}if(t.picker||t.adding||t.replyTo||t.editing){if(o.stopPropagation(),t.picker)t.picker=!1;else if(t.editing){De(),et(),ct();return}else t.adding?t.adding="":t.replyTo="";et()}}},ja=o=>{if(!o.target.hasAttribute?.("data-cm-editor"))return;let i=o.inputType;i==="historyUndo"||i==="historyRedo"?(o.preventDefault(),ya(i==="historyUndo"?-1:1)):i.startsWith("format")?o.preventDefault():i==="insertParagraph"||i==="insertLineBreak"?(o.preventDefault(),ao(`\n`)):(i==="insertFromPaste"||i==="insertFromDrop"||i==="insertReplacementText")&&o.dataTransfer?.files.length&&(o.preventDefault(),Cs([...o.dataTransfer.files]))},Ia=o=>{o.target.hasAttribute?.("data-cm-editor")&&(Ls=!0)},qa=o=>{o.target.hasAttribute?.("data-cm-editor")&&(Ls=!1,va(),Lr&&(Lr=!1,Ot()))},_a=()=>{let o=kt();if(!o||Ls)return;let i=mn(o);i&&(jn=i),xs()},Oa=o=>{let i=o.target.closest?.("[data-cm-mention], [data-cm-emoji-suggestion]");!i||!e.contains(i)||(o.preventDefault(),i.dataset.cmMention?Gi(i.dataset.cmMention):i.dataset.cmEmojiSuggestion&&Ki(i.dataset.cmEmojiSuggestion))},uo=o=>{let i=kt(),c=window.getSelection();if(!i||!o.clipboardData||!i.contains(o.target)||!c?.rangeCount)return;let m=c.getRangeAt(0);if(!Array.from(i.querySelectorAll("[data-cm-editor-emoji]")).some(u=>m.intersectsNode(u)))return;let h=mn(i);!h||h.start===h.end||(o.preventDefault(),o.clipboardData.setData("text/plain",t.draft.slice(h.start,h.end)),o.type==="cut"&&ao(""))},Na=o=>{let i=o.target;if(i.hasAttribute?.("data-cm-editor")&&queueMicrotask(xs),i.name==="att-name"&&t.renaming===i.dataset.cmAtt&&Ta(i),i.closest?.(".gsn-cm-adder")){if(o.relatedTarget?.closest?.("[data-cm-add]"))return;setTimeout(()=>{let m=s.querySelector(".gsn-cm-adder input");!t.adding||!m||document.activeElement===m||t.addDraft.trim()||(t.adding="",t.addDraft="",Q())},0)}},_n=window.visualViewport,es=()=>{if(!_n)return;let o=e.querySelector(".gsn-cm-feed"),i=!!o&&o.scrollHeight-o.scrollTop-o.clientHeight<60,c=window.innerHeight-_n.height>80,m=document.documentElement;c?m.style.setProperty("--gsn-vv-h",`${Math.round(_n.height)}px`):m.style.removeProperty("--gsn-vv-h"),m.classList.toggle("gsn-keyboard",c),c&&(window.scrollY||document.scrollingElement?.scrollTop)&&window.scrollTo(0,0),o&&i&&requestAnimationFrame(()=>o.scrollTop=o.scrollHeight)};_n?.addEventListener("resize",es),_n?.addEventListener("scroll",es);let Pa=o=>{o.target.hasAttribute?.("data-cm-editor")&&(setTimeout(es,50),setTimeout(es,350))};e.addEventListener("focusin",Pa);let Im=g.subscribe(Ot),qm=g.onTyping(Zd),_m=n.server?wl(n.server):()=>{};Hi.add(Ot);let Om=window.setInterval(()=>Q(),6e4),Da=[e,s,...n.me?[n.me]:[]];for(let o of Da)o.addEventListener("click",Sa),o.addEventListener("input",Ra),o.addEventListener("submit",Aa),o.addEventListener("keydown",Ha),o===e&&o.addEventListener("scroll",fa,!0),o.addEventListener("paste",La),o.addEventListener("change",Ca),o.addEventListener("dragover",Qn),o.addEventListener("dragleave",Qn),o.addEventListener("drop",Qn),o.addEventListener("focusout",Na),o.addEventListener("beforeinput",ja),o.addEventListener("compositionstart",Ia),o.addEventListener("compositionend",qa);return document.addEventListener("pointerdown",ka,!0),document.addEventListener("selectionchange",_a),document.addEventListener("keydown",Bi,!0),e.addEventListener("mousedown",Oa),e.addEventListener("mousedown",Wi),e.addEventListener("copy",uo),e.addEventListener("cut",uo),window.addEventListener("hashchange",Hr),Hr(),g.ensure(),et(),()=>{oo?.close(),Hn.dispose(),clearTimeout(yr),Im(),qm(),_m(),document.removeEventListener("keydown",Bi,!0),e.removeEventListener("mousedown",Oa),e.removeEventListener("mousedown",Wi),e.removeEventListener("copy",uo),e.removeEventListener("cut",uo),ii(null),ai(null),g.typing("",!1),Hi.delete(Ot),clearInterval(Om),cancelAnimationFrame(Ss);for(let o of Da)o.removeEventListener("click",Sa),o.removeEventListener("input",Ra),o.removeEventListener("submit",Aa),o.removeEventListener("keydown",Ha),o.removeEventListener("scroll",fa,!0),o.removeEventListener("paste",La),o.removeEventListener("change",Ca),o.removeEventListener("dragover",Qn),o.removeEventListener("dragleave",Qn),o.removeEventListener("drop",Qn),o.removeEventListener("focusout",Na),o.removeEventListener("beforeinput",ja),o.removeEventListener("compositionstart",Ia),o.removeEventListener("compositionend",qa);an(),hl(),rd(),e.classList.remove("aside-open"),clearTimeout(Ts),document.removeEventListener("pointerdown",ka,!0),_n?.removeEventListener("resize",es),_n?.removeEventListener("scroll",es),e.removeEventListener("focusin",Pa),document.documentElement.style.removeProperty("--gsn-vv-h"),document.documentElement.classList.remove("gsn-keyboard"),document.removeEventListener("selectionchange",_a),window.removeEventListener("hashchange",Hr),clearTimeout(kr),cancelAnimationFrame(ro),t.files.forEach(o=>o.preview&&URL.revokeObjectURL(o.preview)),n.me&&(n.me.innerHTML=""),g.setActive(""),e.innerHTML="",s.innerHTML="",delete e.dataset.line}}var Zt="gsn-tabs",_i="gsn-tab-active",Md="gsn-side",Sp=12,Lp=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.4 1.4 0 0 1 0 2l-6.1 6.1a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/></svg>\',Jt="gsn:graph",Tp=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7l12-1M6 7l6 11M18 6l-6 12"/><circle cx="6" cy="7" r="2.2" fill="currentColor"/><circle cx="18" cy="6" r="2.2" fill="currentColor"/><circle cx="12" cy="18" r="2.2" fill="currentColor"/></svg>\',Cp=n=>n==="tags"||n.startsWith("tags/"),Rp=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="18" r="2"/><circle cx="7" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><path d="M7 8v8M7 8a4 4 0 0 0 4 4h4"/></svg>\',Ap=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 4a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M11 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M21 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M5.058 18.306l2.88 -4.606"/><path d="M10.061 10.303l2.877 -4.604"/><path d="M10.065 13.705l2.876 4.6"/><path d="M15.063 5.7l2.881 4.61"/></svg>\',Hp=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/></svg>\',jp=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l2.757 -7.351a1 1 0 0 1 .936 -.649h12.307a1 1 0 0 1 .986 1.164l-.996 5.211a2 2 0 0 1 -1.964 1.625h-14.026a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v2"/></svg>\',Ip=n=>n.endsWith("/index"),Zs=n=>{try{let e=JSON.parse(qt()?.dataset[n]??"[]");return Array.isArray(e)?e:[]}catch{return[]}},ht=document.documentElement,Ln=window.matchMedia("(max-width: 760px)"),qp=window.matchMedia("(prefers-color-scheme: dark)"),Ni=window.matchMedia("(prefers-reduced-motion: reduce)"),vs=(n,e)=>{try{let s=localStorage.getItem(n);return s?JSON.parse(s):e}catch{return e}},Sn=(n,e)=>{try{localStorage.setItem(n,JSON.stringify(e))}catch{}},qt=()=>document.getElementById("gsn-app");try{for(let n of Object.keys(localStorage))/-checkbox-\\d+$/.test(n)&&localStorage.removeItem(n)}catch{}function pn(n){let e=document.body.dataset.basepath??"",s=n==="index"?"":n;return s.endsWith("/index")&&(s=s.slice(0,-5)),new URL(`${e}/${s}`,window.location.origin)}function Xn(n){window.spaNavigate?window.spaNavigate(n,!1):window.location.assign(n)}var kd=()=>!!document.querySelector(".gs-home, [data-gs-construction]");function Sd(n){let e=vs(Zt,[]),s=e.filter(r=>r?.slug!==n);s.length!==e.length&&Sn(Zt,s)}function _p(){let n=document.body.dataset.slug;if(!n)return;if(kd()||n===Di){Sd(n);return}let s=(document.querySelector(".gsn-note .article-title")?.textContent||document.title).trim(),r=vs(Zt,[]).filter(l=>l&&typeof l.slug=="string"),t=vs(_i,null),a=r.findIndex(l=>l.slug===n);if(a>=0)r[a].title=s;else{let l=r.findIndex(d=>d.slug===t);l<0?r.push({slug:n,title:s}):r.splice(l+1,0,{slug:n,title:s})}for(;r.length>Sp;){let l=r.findIndex(d=>d.slug!==n);r.splice(l,1)}Sn(Zt,r),Sn(_i,n),ws(r,n)}function ws(n,e){let s=document.querySelector("#gsn-app .gsn-tabs");if(!s)return;let r=document.createDocumentFragment(),t=new Set(Zs("gsnGit")),a=new Set(Zs("gsnSkillsFullscreen")),l=new Set(Zs("gsnLinks"));for(let f of n){let b=f.slug===e,$=document.createElement("div");$.className=b?"gsn-tab on":"gsn-tab",$.setAttribute("role","presentation");let w=document.createElement("button");w.className="gsn-t",w.setAttribute("role","tab"),w.setAttribute("aria-selected",String(b)),w.dataset.gsnTab=f.slug,f.slug===Jt?w.insertAdjacentHTML("beforeend",Tp):Cp(f.slug)?w.insertAdjacentHTML("beforeend",Lp):t.has(f.slug)?w.insertAdjacentHTML("beforeend",Rp):a.has(f.slug)?w.insertAdjacentHTML("beforeend",Ap):l.has(f.slug)?w.insertAdjacentHTML("beforeend",Hp):Ip(f.slug)&&w.insertAdjacentHTML("beforeend",jp);let x=document.createElement("span");if(x.textContent=f.title,w.appendChild(x),$.appendChild(w),n.length>1){let C=document.createElement("button");C.className="gsn-x",C.dataset.gsnClose=f.slug,C.setAttribute("aria-label",`Close ${f.title}`),C.innerHTML=\'<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>\',$.appendChild(C)}r.appendChild($)}s.replaceChildren(r),Fc(s);let d=s.querySelector(".gsn-tab.on");if(d){let f=d.offsetLeft-s.offsetLeft;f<s.scrollLeft?s.scrollLeft=f:f+d.offsetWidth>s.scrollLeft+s.clientWidth&&(s.scrollLeft=f+d.offsetWidth-s.clientWidth)}}function Op(n){let e=vs(Zt,[]);if(n===Jt){let t=e.filter(a=>a.slug!==Jt);Sn(Zt,t),eo(),ws(t,document.body.dataset.slug??"");return}if(e.filter(t=>t.slug!==Jt).length<=1)return;let s=e.findIndex(t=>t.slug===n);if(s<0)return;e.splice(s,1),Sn(Zt,e);let r=document.body.dataset.slug;if(n===r){let t=l=>l.filter(d=>d.slug!==Jt),a=t(e.slice(0,s)).pop()??t(e.slice(s))[0];Sn(_i,a.slug),Xn(pn(a.slug))}else ws(e,Pi())}function Np(n,e,s){let r=vs(Zt,[]).filter(l=>l&&typeof l.slug=="string"),t=r.filter(l=>l.slug!==n.slug);t.splice(Math.min(e,t.length),0,r.find(l=>l.slug===n.slug)??n),Sn(Zt,t);let a=document.body.dataset.slug??"";s&&n.slug===Jt?$s():s&&n.slug!==a?Xn(pn(n.slug)):ws(t,Pi())}var Gt=null,Pi=()=>Gt?Jt:document.body.dataset.slug??"",Ld=()=>vs(Zt,[]).filter(n=>n&&typeof n.slug=="string");function $s(){let n=qt(),e=n?.querySelector(".gsn-stage");if(!n||!e)return;Rd(!1);let s=Ld();if(!s.some(r=>r.slug===Jt)){let r=s.findIndex(t=>t.slug===document.body.dataset.slug);s.splice(r<0?s.length:r+1,0,{slug:Jt,title:"Global graph"}),Sn(Zt,s)}if(!Gt){let r=e.querySelector(":scope > .gsn-aside"),t=!r;r||(r=document.createElement("aside"),r.className="gsn-aside",e.append(r));let a=r;n.classList.add("graph-tab");let l=mc({stage:e,aside:a,focus:document.body.dataset.slug??"index",open:d=>Xn(pn(d))});Gt={escape:l.escape,destroy:()=>{l.destroy(),t&&a.remove()}}}ws(s,Jt)}function eo(){Gt&&(Gt.destroy(),Gt=null,qt()?.classList.remove("graph-tab"),ws(Ld(),Pi()))}function Pp(n){Gt=null,n.classList.remove("graph-tab"),window.addCleanup?.(()=>{Gt?.destroy(),Gt=null})}document.addEventListener("click",n=>{n.target?.closest?.("#gsn-app .global-graph-icon")&&(n.preventDefault(),n.stopImmediatePropagation(),$s())},!0);var ji=null;document.addEventListener("nav",()=>{ji?.(),ji=null;let n=document.querySelector("#gsn-app .graph > .graph-outer"),e=document.body.dataset.slug;!n||!e||(ji=gc(n,e,s=>Xn(pn(s))))});qc({slugUrl:pn,placeTab:Np,decorate:Od});var Di="chat",Td="gsn-comms-back",Qs=null,dr=()=>document.body.dataset.slug===Di,Js=0,Ii=0,Vn=0;function qi(){let n=qt()?.querySelector("[data-gsn-comms-icon]"),e=n?.getAttribute("data-chat"),s=n?.getAttribute("data-back");if(!n||!e||!s)return;let r=/-?\\d*\\.?\\d+/g,t=s.match(r).map(Number),a=0,l=e.replace(r,d=>{let f=Number(d);return String(f+(t[a++]-f)*Js)});n.setAttribute("d",l)}function mr(n){let e=qt()?.querySelector(\'[data-gsn-action="comms"]\');e?.setAttribute("aria-pressed",String(n));let s=n?"Back":"Chat";e?.setAttribute("aria-label",s),e?.setAttribute("title",s);let r=n?1:0;if(qi(),Ni.matches){cancelAnimationFrame(Vn),Vn=0,Js=Ii=r,qi();return}if(r===Ii&&Vn||(Ii=r,cancelAnimationFrame(Vn),Vn=0,Js===r))return;let t=Js,a,l=0,d=f=>{l+=Math.min(f-(a??f),32),a=f;let b=Math.min(1,l/280),$=b*b*(3-2*b);Js=t+(r-t)*$,qi(),Vn=b<1?requestAnimationFrame(d):0};Vn=requestAnimationFrame(d)}function Dp(){if(!dr()){try{sessionStorage.setItem(Td,window.location.href)}catch{}mr(!0),Xn(pn(Di))}}function Cd(){let n="";try{n=sessionStorage.getItem(Td)??""}catch{}let e=pn("index");try{let s=new URL(n);s.origin===window.location.origin&&(e=s)}catch{}mr(!1),Xn(e)}function Rd(n){let e=qt();if(!e||e.classList.contains("comms")===n)return;n&&eo(),Qs?.(),Qs=null;let s=e.querySelector("#gsn-comms"),r=e.querySelector(".gsn-comms-side");e.classList.toggle("comms",n),s?.toggleAttribute("hidden",!n),n&&s&&r&&(Qs=Ed({panel:s,side:r,me:e.querySelector(".gsn-comms-me"),server:e.querySelector(".gsn-comms-server"),href:t=>pn(t).pathname,closeDrawer:()=>cr(!1)})),mr(n),n&&(e.querySelector(".gsn-side-scroll")?.scrollTo({top:0}),cr(!1))}function Up(){let n=qt();if(n){if(Ln.matches){cr(!n.classList.contains("drawer"));return}un(!ht.classList.contains("gsn-noside"))}}function un(n){ht.classList.toggle("gsn-noside",n);try{localStorage.setItem(Md,n?"closed":"open")}catch{}Es(),Ui()}var Ad="gsn-side-w",Hd=272,ur=200,jd=560,Fp=120,Bp=420;function ys(){let n=parseFloat(ht.style.getPropertyValue("--gsn-side-w"));return Number.isFinite(n)?n:Hd}function to(){let n=document.querySelector("#gsn-app .gsn-rail")?.offsetWidth??56;return Math.max(ur,Math.min(jd,window.innerWidth-n-Bp))}function Yn(n,e){let s=Math.round(Math.min(to(),Math.max(ur,n)));if(ht.style.setProperty("--gsn-side-w",`${s}px`),e)try{localStorage.setItem(Ad,String(s))}catch{}Ui()}function Ui(){let n=document.querySelector("#gsn-app .gsn-side-resize");if(!n)return;let e=ht.classList.contains("gsn-noside");n.setAttribute("aria-valuenow",String(e?0:ys())),n.setAttribute("aria-valuemin","0"),n.setAttribute("aria-valuemax",String(to()))}var gn=null;document.addEventListener("pointerdown",n=>{let e=n.target?.closest("#gsn-app .gsn-side-resize");if(!e||Ln.matches||n.button!==0)return;n.preventDefault();let s=document.querySelector("#gsn-app .gsn-side");gn={pointer:n.pointerId,left:s?.getBoundingClientRect().left??56,moved:!1},e.setPointerCapture(n.pointerId),ht.classList.add("gsn-resizing")});document.addEventListener("pointermove",n=>{if(!gn||n.pointerId!==gn.pointer)return;let e=n.clientX-gn.left;gn.moved=!0,e<Fp?ht.classList.contains("gsn-noside")||un(!0):(ht.classList.contains("gsn-noside")&&un(!1),Yn(e,!1))});var Id=n=>{!gn||n.pointerId!==gn.pointer||(gn.moved&&!ht.classList.contains("gsn-noside")&&Yn(ys(),!0),gn=null,ht.classList.remove("gsn-resizing"))};document.addEventListener("pointerup",Id);document.addEventListener("pointercancel",Id);document.addEventListener("dblclick",n=>{!n.target?.closest("#gsn-app .gsn-side-resize")||Ln.matches||(ht.classList.contains("gsn-noside")&&un(!1),Yn(Hd,!0))});document.addEventListener("keydown",n=>{if(!n.target?.closest?.("#gsn-app .gsn-side-resize")||Ln.matches)return;let e=n.shiftKey?48:16,s=ht.classList.contains("gsn-noside");switch(n.key){case"ArrowLeft":if(s)break;ys()-e<ur?un(!0):Yn(ys()-e,!0);break;case"ArrowRight":s?un(!1):Yn(ys()+e,!0);break;case"Enter":case" ":un(!s);break;case"Home":un(!0);break;case"End":s&&un(!1),Yn(to(),!0);break;default:return}n.preventDefault()});window.addEventListener("resize",()=>{Ln.matches||ys()<=to()||Yn(to(),!1)});function Es(){let n=Ln.matches?!!qt()?.classList.contains("drawer"):!ht.classList.contains("gsn-noside");document.querySelector(\'#gsn-app .gsn-rail [data-gsn-action="side"]\')?.setAttribute("aria-pressed",String(n));let e=document.querySelector("#gsn-app .gsn-burger");e?.setAttribute("aria-expanded",String(n)),e?.setAttribute("aria-label",n?"Close explorer":"Open explorer")}function cr(n){let e=qt();!e||e.classList.contains("drawer")===n||(e.classList.toggle("drawer",n),Es())}var Wp=24,zp=48,nn=null;document.addEventListener("touchstart",n=>{nn=null;let e=qt();if(!e||!Ln.matches||n.touches.length!==1)return;let{clientX:s,clientY:r}=n.touches[0],t=e.classList.contains("drawer");(t||s<=Wp)&&(nn={x:s,y:r,open:t})},{passive:!0});document.addEventListener("touchmove",n=>{if(!nn||ht.classList.contains("gsn-dragging"))return;let e=n.touches[0].clientX-nn.x,s=n.touches[0].clientY-nn.y;Math.max(Math.abs(e),Math.abs(s))<10||(Math.abs(s)>Math.abs(e)?nn=null:Math.abs(e)>=zp&&(nn.open===e<0&&cr(!nn.open),nn=null))},{passive:!0});document.addEventListener("touchend",()=>nn=null,{passive:!0});function qd(){document.querySelector(\'#gsn-app [data-gsn-action="reader"]\')?.setAttribute("aria-pressed",String(ht.getAttribute("reader-mode")==="on"))}document.addEventListener("readermodechange",qd);try{ht.classList.toggle("gsn-noside",localStorage.getItem(Md)==="closed");let n=Number(localStorage.getItem(Ad));n>=ur&&n<=jd&&ht.style.setProperty("--gsn-side-w",`${n}px`)}catch{}function Gp(){return ht.getAttribute("saved-theme")==="dark"?"dark":"light"}function _d(n,e){if(ht.setAttribute("saved-theme",n),e)try{localStorage.setItem("theme",n)}catch{}document.dispatchEvent(new CustomEvent("themechange",{detail:{theme:n}}))}qp.addEventListener("change",n=>{let e=null;try{e=localStorage.getItem("theme")}catch{}e||_d(n.matches?"dark":"light",!1)});function Kp(n){n.querySelectorAll(".folder-container").forEach(e=>{let s=e.parentElement?.querySelector(":scope > .folder-outer > ul");if(!s)return;let r=s.querySelectorAll(":scope > li:not(.overflow-end)").length,t=e.querySelector(":scope > .gsn-count");t||(t=document.createElement("span"),t.className="gsn-count",e.appendChild(t)),t.textContent!==String(r)&&(t.textContent=String(r))})}function Od(n){let e=document.body.dataset.basepath??"",s=[["gsn-construction",new Set(Zs("gsnConstruction").map(r=>`${e}/${r}`))],["gsn-git",new Set(Zs("gsnGit").map(r=>`${e}/${r}`))],["gsn-skill-tree",new Set([`${e}/skill-tree`])],["gsn-quotes",new Set([`${e}/quotes`])],["gsn-links",new Set([`${e}/links`])],["gsn-about",new Set([`${e}/about`])],["gsn-now",new Set([`${e}/now`])]];n.querySelectorAll("li > a[href]").forEach(r=>{let t=decodeURI(new URL(r.href,window.location.href).pathname).replace(/\\/$/,"");for(let[a,l]of s){let d=l.has(t);r.classList.contains(a)!==d&&r.classList.toggle(a,d)}})}function Vp(n,e){let s=document.body.dataset.slug??"",r=e.querySelector("li > a.active")??(s.endsWith("/index")?e.querySelector(`.folder-container[data-folderpath="${CSS.escape(s)}"]`):null);if(!r)return!1;let t=n.querySelector(".gsn-side-scroll");if(!t||t.clientHeight===0)return!0;let a=t.getBoundingClientRect(),l=r.getBoundingClientRect();return(l.top<a.top||l.bottom>a.bottom)&&(t.scrollTop+=l.top-a.top-(a.height-l.height)/2),!0}document.addEventListener("click",n=>{let e=qt();if(!e)return;let s=n.target;if(!s)return;let r=s.closest("[data-gsn-action]");if(r&&e.contains(r)){switch(n.stopImmediatePropagation(),r.dataset.gsnAction){case"search":e.querySelector(".search-button")?.click();break;case"graph":$s();break;case"reader":e.querySelector(".gsn-side .readermode")?.click();break;case"side":Up();break;case"comms":dr()?Cd():Dp();break;case"theme":_d(Gp()==="dark"?"light":"dark",!0);break}return}let t=s.closest("[data-gsn-close]");if(t){n.stopPropagation(),Op(t.dataset.gsnClose);return}let a=s.closest("[data-gsn-tab]");if(a){let l=a.dataset.gsnTab;l===Jt?$s():l!==document.body.dataset.slug?(Bc(a),Xn(pn(l))):eo();return}});document.addEventListener("wheel",n=>{let e=n.target?.closest("#gsn-app .gsn-tabs");if(!e||e.scrollWidth<=e.clientWidth)return;let s=Math.abs(n.deltaX)>Math.abs(n.deltaY)?n.deltaX:n.deltaY;s&&(n.preventDefault(),e.scrollLeft+=n.deltaMode===WheelEvent.DOM_DELTA_LINE?s*40:s)},{passive:!1});document.addEventListener("keydown",n=>{let e=qt();if(!e)return;let s=document.activeElement,r=!!s&&(/^(input|textarea|select)$/i.test(s.tagName)||s.isContentEditable);if(n.key==="Escape"){if(e.classList.remove("drawer"),Es(),document.querySelector("dialog[open]"))return;if(e.classList.contains("comms")&&!e.querySelector(".search-container.active")){Cd();return}Gt&&!e.querySelector(".search-container.active")&&!r&&(Gt.escape()||eo());return}let t=n.key.toLowerCase(),a=(n.ctrlKey||n.metaKey)&&!n.shiftKey&&!n.altKey;if(dr()&&(a&&(t==="k"||t==="g")||!n.ctrlKey&&!n.metaKey&&!n.altKey&&(t==="/"||t==="g"))){n.stopImmediatePropagation();return}if(t==="g"&&a){n.preventDefault(),n.stopImmediatePropagation(),$s();return}r||n.metaKey||n.ctrlKey||n.altKey||(n.key==="/"?(n.preventDefault(),e.querySelector(".search-button")?.click()):t==="g"&&(Gt?eo():$s()))});Ln.addEventListener("change",()=>{qt()?.classList.remove("drawer"),Es()});var Yp=\'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>\';function Xp(n){n.querySelectorAll(".gsn-aside .note-properties-row").forEach((e,s)=>{let r=e.querySelector(".note-properties-key"),t=e.querySelector(".note-properties-value");if(!r||!t||r.querySelector(".gsn-prop-toggle"))return;let a=document.createElement("div");a.className="gsn-prop-inner",a.append(...t.childNodes),t.append(a),t.id||(t.id=`gsn-prop-value-${s}`);let l=document.createElement("button");l.type="button",l.className="gsn-prop-toggle",l.setAttribute("aria-expanded","true"),l.setAttribute("aria-controls",t.id),l.append(...r.childNodes),l.insertAdjacentHTML("beforeend",Yp),r.append(l)})}document.addEventListener("click",n=>{let e=n.target?.closest("#gsn-app .gsn-prop-toggle");if(!e)return;let s=e.getAttribute("aria-expanded")!=="false";e.setAttribute("aria-expanded",String(!s)),e.closest(".note-properties-row")?.classList.toggle("collapsed",s)});function Jp(n){let e=n.querySelector(".gsn-scroll"),s=n.querySelector(".gsn-aside");if(!e||!s)return;let r=[...s.querySelectorAll(".toc-content a[data-for]")].map(f=>({link:f,heading:document.getElementById(f.dataset.for)})).filter(f=>!!f.heading);if(r.length===0)return;let t=null,a=0,l=()=>{if(a=0,Zp(e,r),s.scrollHeight<=s.clientHeight||getComputedStyle(s).overflowY==="visible")return;let f=e.getBoundingClientRect().top+96,b=r[0];for(let C of r)if(C.heading.getBoundingClientRect().top<=f)b=C;else break;if(e.scrollTop+e.clientHeight>=e.scrollHeight-2&&(b=r[r.length-1]),b.link===t)return;t=b.link;let $=s.getBoundingClientRect(),w=b.link.getBoundingClientRect(),x=$.height/4;(w.top<$.top+x||w.bottom>$.bottom-x)&&s.scrollTo({top:s.scrollTop+w.top-$.top-($.height-w.height)/2,behavior:Ni.matches?"auto":"smooth"})},d=()=>{a||(a=requestAnimationFrame(l))};e.addEventListener("scroll",d,{passive:!0}),d(),window.addCleanup?.(()=>{e.removeEventListener("scroll",d),cancelAnimationFrame(a)})}function Zp(n,e){let s=n.getBoundingClientRect().top,r=n.scrollHeight-n.clientHeight,t=r>0?Math.min(1,n.scrollTop/r):1,a=n.scrollTop+96+(n.clientHeight-96)*t**3,l=e.map(d=>d.heading.getBoundingClientRect().top-s+n.scrollTop);e.forEach((d,f)=>{let b=l[f],$=f+1<l.length?l[f+1]:n.scrollHeight,w=Math.max(0,Math.min(1,(a-b)/Math.max(1,$-b))),x=d.link.parentElement;x.style.setProperty("--gsn-fill",w.toFixed(4)),x.classList.toggle("gsn-read",w>0)})}document.addEventListener("click",n=>{let s=n.target?.closest("#gsn-app .gsn-side button.desktop-explorer")?.closest(".explorer"),r=s?.closest(".gsn-side-scroll");if(!s||!r||s.classList.contains("collapsed"))return;let t=s.getBoundingClientRect().top-r.getBoundingClientRect().top+r.scrollTop;r.scrollTop>t&&(r.scrollTop=t)},!0);var lr=()=>window.gsTextCycler,Nd="Under construction",xd=600,Qp=1200,ef=Nd.length*32+420,Oi=new WeakMap,Pd=n=>n instanceof Element?n.closest("#gsn-app .explorer a.gsn-construction"):null,Dd=n=>{Oi.get(n)?.forEach(e=>window.clearTimeout(e)),Oi.delete(n)};document.addEventListener("pointerover",n=>{let e=Pd(n.target);!e||e.contains(n.relatedTarget)||(Dd(e),e.classList.add("gsn-construction-live"),Oi.set(e,[window.setTimeout(()=>{lr()?.swap(e,Nd),e.classList.add("gsn-caution")},xd),window.setTimeout(()=>{lr()?.restore(e),e.classList.remove("gsn-caution")},xd+ef+Qp)]))});document.addEventListener("pointerout",n=>{let e=Pd(n.target);!e||e.contains(n.relatedTarget)||(Dd(e),lr()?.restore(e),e.classList.remove("gsn-caution"))});function tf(n){let e=n.querySelector(".gsn-copy"),s=n.querySelector("[data-gsn-copy-source]"),r=n.querySelector(".gsn-copy-label"),t=n.querySelector(".gsn-copy-status");if(!e||!s||!r||!t)return;let a,l=!1,d=b=>{clearTimeout(a),t.textContent=b,e.style.setProperty("--copy-label-width",`${b.length+1}ch`),e.classList.add("is-confirmed");let $=lr();$?($.swap(r,""),$.swap(r,b)):r.textContent=b,a=window.setTimeout(()=>{l||($?$.restore(r):r.textContent="",e.classList.remove("is-confirmed"),t.textContent="")},2e3+(Ni.matches?200:b.length*32+420))},f=async()=>{e.disabled=!0;try{let b=JSON.parse(s.textContent??"null");if(typeof b!="string")throw new Error("Missing article Markdown");await navigator.clipboard.writeText(b),l||d("Copied!")}catch{l||d("Copy failed")}finally{l||(e.disabled=!1)}};e.addEventListener("click",f),window.addCleanup?.(()=>{l=!0,clearTimeout(a),e.removeEventListener("click",f)})}document.addEventListener("nav",()=>{let n=qt();if(!n){let t=document.body.dataset.slug;t&&kd()&&Sd(t);return}n.classList.remove("drawer"),n.classList.remove("comms"),Qs?.(),Qs=null,n.querySelector("#gsn-comms")?.setAttribute("hidden",""),n.querySelector(\'[data-gsn-action="comms"]\')?.setAttribute("aria-pressed","false"),Es(),Ui(),qd(),_p(),Xp(n),Jp(n),tf(n),Pp(n),_c(n),window.addCleanup?.(cc(n)),dr()?Rd(!0):mr(!1),window.location.hash||n.querySelectorAll(".gsn-stage, .gsn-scroll").forEach(t=>t.scrollTop=0);let e=()=>{n.classList.contains("drawer")&&(n.classList.remove("drawer"),Es())},s=n.querySelector(".gsn-work");s?.addEventListener("pointerdown",e),window.addCleanup?.(()=>s?.removeEventListener("pointerdown",e));let r=n.querySelector(".gsn-side .explorer");if(r){let t=0,a=!1,l=()=>{t||(t=requestAnimationFrame(()=>{t=0,Kp(r),Od(r),a||(a=Vp(n,r))}))},d=new MutationObserver(l);d.observe(r,{childList:!0,subtree:!0}),l(),window.addCleanup?.(()=>{d.disconnect(),cancelAnimationFrame(t)})}});\n';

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