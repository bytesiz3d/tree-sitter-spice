; Comments
(comment) @comment
(inline_comment) @comment

; Strings
(string) @string

; Numbers
(number) @number

; Keywords
(dot_command) @keyword
(spectre_keyword) @keyword
(line_continuation) @operator

; Functions
(math_function) @function.builtin
(source_function) @function.builtin

; Other keyword-ish categories
(measure_keyword) @keyword
(sweep_keyword) @keyword
(analysis_type_keyword) @keyword

; Operators
(comparison_operator) @operator
(logical_operator) @operator
"=" @operator

; Punctuation
"," @punctuation.delimiter
":" @punctuation.delimiter
"(" @punctuation.bracket
")" @punctuation.bracket
"[" @punctuation.bracket
"]" @punctuation.bracket
"{" @punctuation.bracket
"}" @punctuation.bracket

; Device instances: derive the specific device kind from the first letter of
; the instance name (see http://ngspice.sourceforge.net/docs/ngspice-manual.pdf
; for the SPICE device-prefix conventions).
((device_instance) @constructor.builtin
  (#match? @constructor.builtin "^[RrCcLlKk]"))
((device_instance) @constructor
  (#match? @constructor "^[DdQqJjMmZz]"))
((device_instance) @variable.special
  (#match? @variable.special "^[VvIiBbEeFfGgHh]"))
((device_instance) @type
  (#match? @type "^[Xx]"))
(device_instance) @variable

(identifier) @variable
