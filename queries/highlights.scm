[
  (string)
  (multistring_quotes)
  (multistring)
  (after_expansion)
  (uri)
  ("`")
] @string

(property_name) @tag
(property_content) @comment.documentation
(property_sign) @tag.delimiter

(number) @number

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
  "i"
  "py"
  (python_keyword)
] @keyword

[
 (static_var)
 "ORIGIN"
 "CWD"
 "global"
 "sockets"
] @variable.builtin

(command_subst) @embedded

[(command_name_part) (peripheral) (command_peripheral)] @type

(".") @punctuation.delimiter

(line_comment) @comment
 
(boolean) @boolean

[
 "$"
 "@"
] @operator
