# tree-sitter-spice

A [tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for SPICE
netlists, covering the common SPICE/HSPICE/NGSPICE/PSPICE and Spectre (`.scs`)
dialects.

This grammar powers syntax highlighting in the
[`zed-spice`](https://github.com/bytesiz3d/zed-spice) Zed extension, but it is
a standalone, editor-agnostic tree-sitter grammar and can be used anywhere
tree-sitter grammars are supported (Neovim, Helix, Emacs, etc.).

## Supported syntax

- Line comments: `* ...`, `// ...`
- Inline comments: `; ...`, `$ ...`
- Single- and double-quoted strings
- Dot commands: `.subckt`/`.ends`, `.model`, `.param`, `.include`, `.lib`,
  `.control`/`.endc`, `.if`/`.elseif`/`.else`/`.endif`, `.tran`, `.ac`, `.dc`,
  `.op`, `.noise`, `.tf`, `.disto`, `.four`, `.meas`/`.measure`, `.data`, and
  more
- Bare Spectre-style keywords (`subckt`, `model`, `parameters`, analysis
  types, device types, etc.)
- Device instances (`R`, `C`, `L`, `K`, `D`, `Q`, `J`, `M`, `Z`, `T`, `U`,
  `S`/`W`, `Y`/`O`/`P`, `V`, `I`, `B`, `E`, `F`, `G`, `H`, `X`, ...)
- Numbers: plain, scientific notation, and engineering-unit suffixes (e.g.
  `1k`, `100n`, `2.2meg`, `1.5e+09`)
- Math and source functions (`sin`, `pulse`, `pwl`, `sqrt`, ...)
- `.measure` keywords, sweep keywords, and analysis-type keywords
- Comparison/logical operators and parenthesized/bracketed/braced groups
- Line continuations (`+` at the start of a line)

Keywords are matched case-insensitively for the two most common conventions
(all lowercase and all UPPERCASE). Mixed-case spellings fall back to being
parsed as plain identifiers, since tree-sitter's regex engine does not
support case-insensitive matching or word-boundary assertions.

## Developing

```sh
npm install
npx tree-sitter generate
npx tree-sitter test
npx tree-sitter parse path/to/file.sp
```

## License

MIT
