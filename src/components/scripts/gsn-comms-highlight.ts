const VERSION = "11.12.0";
const CORE = `static/highlightjs/core-${VERSION}.min.js`;
// Root-relative: import() resolves a relative path against this script, not the page.
const LANGUAGES = `/static/vendor/highlightjs-${VERSION}/languages`;

// Module names and aliases from the pinned release (@highlightjs/cdn-assets) and
// SUPPORTED_LANGUAGES.md.
const modules = `
1c abnf accesslog actionscript ada angelscript apache applescript arcade arduino armasm asciidoc
aspectj autohotkey autoit avrasm awk axapta bash basic bnf brainfuck c cal capnproto ceylon clean
clojure clojure-repl cmake coffeescript coq cos cpp crmsh crystal csharp csp css d dart delphi
diff django dns dockerfile dos dsconfig dts dust ebnf elixir elm erb erlang erlang-repl excel fix
flix fortran freedesktop fsharp gams gauss gcode gherkin glsl gml go golo gradle graphql groovy
haml handlebars haskell haxe hsp http hy inform7 ini irpf90 isbl java javascript jboss-cli json
julia julia-repl kotlin lasso latex ldif leaf less lisp livecodeserver livescript llvm lsl lua
makefile markdown mathematica matlab maxima mel mercury mipsasm mizar mojolicious monkey
moonscript n1ql nestedtext nginx nim nix node-repl nsis objectivec ocaml openscad oxygene parser3
perl pf pgsql php php-template pony powershell processing profile prolog properties protobuf
puppet purebasic python python-repl q qml r reasonml rib roboconf routeros rsl ruby ruleslanguage
rust sas scala scheme scilab scss shell smali smalltalk sml sqf sql stan stata step21 stylus
subunit swift taggerscript tap tcl thrift tp twig typescript vala vbnet vbscript vbscript-html
verilog vhdl vim wasm wren x86asm xl xml xquery yaml zephir
`;
const aliases = `
actionscript as | angelscript asc | apache apacheconf | applescript osascript | arduino ino |
armasm arm | asciidoc adoc | awk mawk nawk gawk | axapta x++ | bash sh zsh | brainfuck bf | c h |
capnproto capnp | clojure clj | cmake cmake.in | coffeescript coffee cson iced | cos cls |
cpp hpp cc hh c++ h++ cxx hxx | crmsh crm pcmk | crystal cr | csharp cs |
delphi dpr dfm pas pascal | diff patch | django jinja | dns zone bind | dockerfile docker |
dos bat batch cmd | dust dst | erlang erl | excel xls xlsx | fortran f90 f95 |
freedesktop desktop systemd | fsharp fs fsx fsi fsscript | gams gms | gauss gss | gcode nc |
go golang | golo gololang | graphql gql | handlebars hbs html.hbs html.handlebars | haskell hs |
haxe hx | http https | hy hylang | inform7 i7 | ini toml | java jsp | javascript js jsx node |
json jsonc json5 | julia jl | kotlin kt kts ktm ktx | lasso ls lassoscript | latex tex |
livescript ls | lua pluto | makefile mk mak make | markdown md mkdown mkd | mathematica mma wl |
mipsasm mips | moonscript moon | nginx nginxconf | nim nimrod |
objectivec mm objc obj-c obj-c++ objective-c++ | ocaml ml | openscad scad | perl pl pm |
pf pf.conf | pgsql postgres postgresql | powershell ps ps1 pwsh | protobuf proto | puppet pp |
python py gyp | python-repl pycon | q k kdb | reasonml re | roboconf graph instances |
ruby rb gemspec podspec thor irb | rust rs | scilab sci | shell console | smalltalk st | sml ml |
stan stanfuncs | step21 p21 step stp | stylus styl | tcl tk | twig craftcms |
typescript ts tsx mts cts | vbnet vb | vbscript vbs | verilog v | xl tao |
xml html xhtml rss atom xjb xsd xsl plist svg | xquery xpath xq xqm | yaml yml | zephir zep
`;

const languages = new Map(
  modules
    .trim()
    .split(/\s+/)
    .map((name) => [name, name]),
);
for (const group of aliases.trim().split("|")) {
  const [name, ...tags] = group.trim().split(/\s+/);
  for (const tag of tags) if (!languages.has(tag)) languages.set(tag, name);
}

type Grammar = (core: HighlightCore) => unknown;
type HighlightCore = {
  registerLanguage(language: string, grammar: Grammar): void;
  highlight(code: string, options: { language: string }): { value: string };
};

let core: Promise<HighlightCore> | undefined;
const grammars = new Map<string, Promise<HighlightCore>>();
const queued = new WeakSet<HTMLElement>();

function loadLanguage(language: string, coreUrl: string): Promise<HighlightCore> {
  let ready = grammars.get(language);
  if (!ready) {
    core ??= import(coreUrl).then((module) => module.default as HighlightCore);
    ready = Promise.all([core, import(`${LANGUAGES}/${language}.min.js`)]).then(
      ([hljs, module]) => {
        hljs.registerLanguage(language, module.default);
        return hljs;
      },
    );
    grammars.set(language, ready);
  }
  return ready;
}

export function highlightChatCode(root: HTMLElement, href: (slug: string) => string) {
  for (const block of root.querySelectorAll<HTMLElement>(".md-pre > code[data-code-language]")) {
    if (queued.has(block)) continue;
    queued.add(block);
    const language = languages.get(block.dataset.codeLanguage!);
    if (!language || !block.textContent) continue;
    void loadLanguage(language, href(CORE))
      .then((hljs) => {
        if (block.isConnected) {
          // Highlight.js escapes the source text before inserting token spans.
          block.innerHTML = hljs.highlight(block.textContent ?? "", { language }).value;
        }
      })
      .catch(() => {
        // Code is already readable when the CDN is unavailable.
      });
  }
}
