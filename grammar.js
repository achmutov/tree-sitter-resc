/**
 * @file Renode Script grammar for tree-sitter
 * @author Andrii Chmutov <achmutov@proton.me>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const SPECIAL_CHARACTERS = [
  '\'', '"',
  '<', '>',
  '{', '}',
  '\\[', '\\]',
  '(', ')',
  '`', '$',
  '|', '&', ';',
  '\\',
  '\\s',
];

export default grammar({
  name: "resc",

  // inline: $ => [
  //   $._var_ref,
  // ],

  // word: $ => $.word,
  // conflicts: $ => [
  //   [$.word], [$.func_name]
  // ],

  rules: {
    // source_file: $ => seq($.word, repeat(seq(".", $.word)), /\s/, $.word),
    source_file: $ => repeat(seq($.statement, $._terminator)),
    // source_file: $ => $.command_name,

    statement: $ => choice(
      $.macro_statement,
      $.var_assignment,
      $.command,
      $.alias_statement,
      $.set_statement,
      $.python_statement,

      $.using_statement,
      $.line_comment,
    ),

    python_statement: $ => seq(
      field("keyword", $.python_keyword),
      field("content", $.multistring)
    ),
    python_keyword: _ => "python",

    peripheral: $ => prec(1, seq($.word, repeat(seq(".", $.word)))),
    using_statement: $ => seq($.using_keyword, $.peripheral),
    using_keyword: _ => prec(1, "using"),

    // line_comment: _ => seq('#', 'kek'),
    _terminator: _ => /\n/,

    macro_statement: $ => prec.left(seq(
      $.macro_keyword,
      field("name", $.word),
      optional("\n"),
      $.multistring_quotes,
      optional('\n'),
      // For now, it is the same as $.source_file, but using here any separate rule breaks grammar
      field("content", repeat(seq($.statement, $._terminator))),
      $.multistring_quotes,
    )),

    alias_statement: $ => seq(
      $.alias_keyword,
      field("name", $.word),
      choice($.string, seq(optional("\n"), $.multistring)),
    ),

    set_statement: $ => seq(
      $.set_keyword,
      field("name", $.word),
      choice($.string, seq(optional("\n"), $.multistring), $.uri),
    ),

    multistring_quotes: _ => /"""/,
    multistring: $ => seq(
      $.multistring_quotes,
      optional('\n'),
      field("content", $.multistring_content),
      $.multistring_quotes,
    ),

    multistring_content: $ => seq(/./, repeat(seq(/.*/, $._terminator))),

    any: _ => /.*/,

    set_keyword: _ => "set",
    alias_keyword: _ => "alias",
    macro_keyword: _ => "macro",

    macro_name: _ => /\w*/,
    var_ref: $ => $._var_ref,
    _var_ref: $ => seq(
      "$",
      field("scope", optional($.var_scope)),
      field("name", $.var_name),
    ),
    var_scope: _ => seq(choice(
      /\w*/,
      "global",
    ), "."),
    var_assignment: $ => seq(
      $._var_ref,
      $._var_sep,
      field("value", $.var_value),
    ),
    var_name: _ => choice(/\w*/, "ORIGIN", "CWD"),
    // var_value: _ => /.*/,
    var_value: $ => choice(
      $.string,
      $.uri,
      $.command_subst,
      // $.any,
    ),
    uri: _ => seq('@', /.*/),
    _var_sep: _ => /\??=/,

    word: _ => prec.dynamic(0, token(seq(noneOf(...SPECIAL_CHARACTERS, '#', '.', /\s/), repeat(
      noneOf(...SPECIAL_CHARACTERS, '#', '.', /\s/)
      // choice(
      //   noneOf('#', ...SPECIAL_CHARACTERS, '.'),
      //   seq('\\', noneOf('\\s')),
      // ),
      // repeat(choice(
      //   noneOf(...SPECIAL_CHARACTERS, '.'),
      //   seq('\\', noneOf('\\s')),
      //   '\\ ',
      // )),
    )))),

    command: $ => prec.left(seq(
      $.command_name,
      repeat(choice(
        $.uri,
        seq(/[a-z]/, $.word),
        $.command_peripheral,
        $.var_ref,
        $.func_name,
        $.command_subst,
        $.string,
        $.boolean,
      ))
    )),
    command_peripheral: $ => seq(/[a-z]/, $.peripheral),

    func_name: $ => prec.dynamic(1, seq(/[A-Z]/, $.word)),

    boolean: _ => choice(
      'true',
      'True',
      'false',
      'False',
    ),

    // seq(match, any_amount_of(sep, match), optional(sep))
    command_name_part: $ => prec.left(choice(
      seq($.word, repeat(seq(".", $.word))),
      "logFile",
      "showAnalyzer",
      "mach",
      "machine",
      "connector",
      "plugins",
      "EmulationManager",
      "sockets",
      "emulation",
      "using",
      "runMacro",
      "execute",
      "include",
    )),
    // command_name: $ => seq($._command_name, repeat(seq(".", $._command_name)), optional(".")),
    command_name: $ => $.command_name_part,

    command_subst: $ => seq(
      '`',
      $.command,
      '`',
    ),

    string: $ => seq('"', /[^"]*/, '"'),

    line_comment: _ => token(prec(-10, /#.*/))
  }
});

function noneOf(...characters) {
  const negatedString = characters.map(c => c == '\\' ? '\\\\' : c).join('');
  return new RegExp('[^' + negatedString + ']');
}
