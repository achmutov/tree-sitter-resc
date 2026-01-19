[
  (string)
  (multistring_quotes)
  (uri)
  ("`")
] @string

(func_name) @function

[
  "logFile"
  "showAnalyzer"
] @function.call

[
  (alias_keyword)
  (set_keyword)
  (macro_keyword)
  "mach"
  "using"
  "runMacro"
  "execute"
  "include"
  (python_keyword)
] @keyword

[
 "machine"
 "emulation"
 "ORIGIN"
 "CWD"
 "global"
 "connector"
 "plugins"
 "EmulationManager"
 "sockets"
] @variable.builtin

(command_subst) @embedded

(multistring) @none

[(command_name_part) (peripheral) (command_peripheral)] @property

(".") @punctuation.delimiter

(line_comment) @comment
 
(boolean) @boolean

[
 "$"
 "@"
] @operator
