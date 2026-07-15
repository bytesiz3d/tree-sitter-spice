/**
 * @file SPICE/HSPICE/Spectre netlist grammar for tree-sitter
 * @author Kilo
 * @license MIT
 */

/* eslint-disable arrow-parens */
/* eslint-disable camelcase */
/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Tree-sitter's regex engine does not support `\b` word-boundary or
// look-around assertions, so keyword-vs-identifier disambiguation relies on
// its built-in keyword-extraction mechanism instead: bare string literals
// that fully match the declared `word` rule are automatically treated as
// keywords, with correct longest-match boundary behavior "for free". SPICE
// keywords are case-insensitive, so each keyword is listed in both all
// lowercase and all UPPERCASE form (the two conventions seen in practice).
// Mixed-case spellings will simply fall back to being highlighted as plain
// identifiers instead of keywords.
function keywords(words) {
  const variants = [];
  for (const w of words) {
    variants.push(w.toLowerCase());
    variants.push(w.toUpperCase());
  }
  return choice(...variants);
}

function dotKeywords(words) {
  const variants = [];
  for (const w of words) {
    variants.push("." + w.toLowerCase());
    variants.push("." + w.toUpperCase());
  }
  return choice(...variants);
}

const DOT_COMMANDS = [
  "subckt",
  "ends",
  "lib",
  "endl",
  "control",
  "endc",
  "elseif",
  "else",
  "endif",
  "if",
  "include",
  "inc",
  "model",
  "param",
  "global",
  "options",
  "option",
  "temp",
  "step",
  "nodeset",
  "ic",
  "func",
  "measure",
  "meas",
  "save",
  "probe",
  "print",
  "plot",
  "connect",
  "statistics",
  "process",
  "endsection",
  "section",
  "alter",
  "enddata",
  "data",
  "end",
  "ac",
  "dc",
  "tran",
  "op",
  "noise",
  "tf",
  "disto",
  "four",
];

const SPECTRE_KEYWORDS = [
  "subckt",
  "ends",
  "parameters",
  "parameter",
  "simulator",
  "analysis",
  "design",
  "model",
  "instance",
  "global",
  "include",
  "info",
  "save",
  "plot",
  "print",
  "assert",
  "alter",
  "statistics",
  "process",
  "endsection",
  "section",
  "connect",
  "options",
  "temp",
  "lib",
  "elseif",
  "else",
  "endif",
  "if",
  "control",
  "endc",
  "end",
  "resistor",
  "capacitor",
  "inductor",
  "diode",
  "bipolar",
  "mosfet",
  "jfet",
  "vsource",
  "isource",
  "vcvs",
  "vccs",
  "ccvs",
  "cccs",
  "tline",
  "switch",
];

const SPECTRE_ANALYSES = [
  "ac",
  "dc",
  "tran",
  "noise",
  "stb",
  "pss",
  "pac",
  "pnoise",
  "xf",
  "dcmatch",
  "acmatch",
  "sens",
];

const MATH_FUNCTIONS = [
  "abs",
  "acos",
  "asin",
  "atan",
  "cos",
  "cosh",
  "db",
  "exp",
  "int",
  "log",
  "log10",
  "max",
  "min",
  "pow",
  "pwr",
  "sgn",
  "sign",
  "sin",
  "sinh",
  "sqrt",
  "tan",
  "tanh",
];

const SOURCE_FUNCTIONS = ["pulse", "pwl", "sffm", "sin", "exp", "am"];

const MEASURE_KEYWORDS = [
  "trig",
  "targ",
  "when",
  "find",
  "derivative",
  "avg",
  "min",
  "max",
  "rms",
  "pp",
  "base",
  "cross",
  "rise",
  "fall",
  "delay",
  "param",
];

const SWEEP_KEYWORDS = ["sweep", "start", "stop", "step", "data"];

const ANALYSIS_TYPE_KEYWORDS = ["dec", "oct", "lin", "poi"];

module.exports = grammar({
  name: "spice",

  extras: ($) => [/[ \t]/, /\r/],

  word: ($) => $.identifier,

  rules: {
    // Every line other than possibly the very last one is terminated by a
    // mandatory newline (blank lines simply omit the content). The very
    // last line in the file is allowed to have no trailing newline at all.
    // Making the newline mandatory (rather than optional) for every
    // non-final line avoids ambiguity about where one line ends and the
    // next begins.
    source_file: ($) =>
      seq(repeat($._line), optional(choice($.comment, $.statement))),

    _line: ($) => seq(optional(choice($.comment, $.statement)), "\n"),

    // A full-line comment. Must be the first thing on the line.
    comment: (_$) =>
      token(
        choice(
          /\*[^\n]*/, // SPICE line comment
          /\/\/[^\n]*/, // Spectre/HSPICE line comment
        ),
      ),

    // A generic statement: an optional continuation marker, an optional
    // "head" token that identifies the kind of statement, followed by any
    // number of inline tokens (arguments, numbers, strings, operators...).
    // At least one token must be present, otherwise this rule could match
    // the empty string and cause an infinite loop in `source_file`.
    statement: ($) =>
      choice(
        // A continuation line only ever carries argument-like content; it
        // never starts a new dot-command/keyword/device head.
        seq(field("continuation", $.line_continuation), repeat($._inline)),
        seq(field("head", $._head), repeat($._inline)),
        repeat1($._inline),
      ),

    line_continuation: (_$) => "+",

    _head: ($) => choice($.dot_command, $.spectre_keyword, $.device_instance),

    // .subckt / .model / .param / etc.
    dot_command: (_$) => prec(6, dotKeywords(DOT_COMMANDS)),

    // Bare Spectre-style keywords (no leading dot), e.g. `subckt`, `model`,
    // `resistor`, or an analysis type like `ac`, `tran`, `noise`...
    spectre_keyword: (_$) =>
      prec(5, keywords([...SPECTRE_KEYWORDS, ...SPECTRE_ANALYSES])),

    // A device instance name, e.g. R1, C2, Xsub1, M0<3>. The specific
    // device kind is derived from the first letter in highlights.scm.
    device_instance: (_$) => token(prec(4, /[A-Za-z][A-Za-z0-9_@<>:]*/)),

    _inline: ($) =>
      choice(
        $.inline_comment,
        $.string,
        $.number,
        $.math_function,
        $.source_function,
        $.measure_keyword,
        $.sweep_keyword,
        $.analysis_type_keyword,
        $.comparison_operator,
        $.logical_operator,
        $.group_paren,
        $.group_bracket,
        $.group_brace,
        "=",
        ",",
        ":",
        $.identifier,
      ),

    // PSPICE/NGSPICE inline comments: `; comment` or `$ comment`.
    inline_comment: (_$) => token(prec(3, choice(/;[^\n]*/, /\$[^\n]*/))),

    string: ($) => choice($._single_quoted_string, $._double_quoted_string),
    _single_quoted_string: (_$) => /'[^'\n]*'/,
    _double_quoted_string: (_$) => /"[^"\n]*"/,

    number: (_$) =>
      token(
        prec(
          2,
          choice(
            // Scientific notation, e.g. 1.5e+09, 2.3E-12u
            /\d+\.?\d*[eE][+-]?\d+(?:[mM][eE][gG]|[TGMKkmunpf])?[vVaAwWmMuUsSnNpPfF]?/,
            // Engineering units, e.g. 1k, 100n, 2.2meg, 2.2MEG
            /\d+\.?\d*(?:[mM][eE][gG]|[TGMKkmunpf])[vVaAwWmMuUsSnNpPfF]?/,
            // Plain numbers
            /\d+\.?\d*/,
          ),
        ),
      ),

    math_function: (_$) => prec(3, keywords(MATH_FUNCTIONS)),
    source_function: (_$) => prec(2, keywords(SOURCE_FUNCTIONS)),
    measure_keyword: (_$) => prec(2, keywords(MEASURE_KEYWORDS)),
    sweep_keyword: (_$) => prec(2, keywords(SWEEP_KEYWORDS)),
    analysis_type_keyword: (_$) => prec(1, keywords(ANALYSIS_TYPE_KEYWORDS)),

    comparison_operator: (_$) => choice("<=", ">=", "==", "!=", "<", ">"),
    logical_operator: (_$) => choice("&&", "||", "&", "|"),

    group_paren: ($) => seq("(", repeat($._inline), ")"),
    group_bracket: ($) => seq("[", repeat($._inline), "]"),
    group_brace: ($) => seq("{", repeat($._inline), "}"),

    identifier: (_$) => /[A-Za-z_.][A-Za-z0-9_.]*/,
  },
});
