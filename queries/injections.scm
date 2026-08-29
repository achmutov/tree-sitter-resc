(python_statement
  (multistring
    content: (_) @injection.content)
  (#set! injection.language "python"))

(python_statement
  (string
    content: (_) @injection.content)
  (#set! injection.language "python"))

((set_statement
  name: (word) @_name
  args: [
    (string
      content: (_) @injection.content)
    (multistring
      content: (_) @injection.content)
  ])
  (#match? @_name "^py.*|^Py.*|.*Py$|.*py")
  (#set! injection.language "python"))
