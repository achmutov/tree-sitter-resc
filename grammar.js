/**
 * @file Renode Script grammar for tree-sitter
 * @author Andrii Chmutov <achmutov@proton.me>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const SPECIAL_CHARACTERS = [
  '\'', '"', "'",
  '<', '>',
  '{', '}',
  '\\[', '\\]',
  '(', ')',
  '`', '$',
  '|', '&', ';',
  '\\',
  '\\s',
];
// TODO:
// * python single string
// * argumentName=value
// * distinguish func vs peripheral based on next arg
//  * if arg is from capital - peripheral
//  * else - func
// * python variables with py/python in the front or in the end
// * common python functions starting from mc_
// * cleanup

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
      $.property,
    ),

    property_sign: _ => ':',
    property: $ => seq(
      $.property_sign,
      $.property_name,
      optional($.property_sign),
      optional($.property_content),
    ),

    number: $ => {
      const decimal_digits = /[0-9]+/;
      const signed_integer = seq(optional(choice("-", "+")), decimal_digits);
      const decimal_exponent_part = seq(choice("e", "E"), signed_integer);

      const decimal_integer_literal = choice(
        "0",
        seq(optional("0"), /[1-9]/, optional(decimal_digits))
      );

      const hex_digits = /[a-fA-F0-9]+/;
      const hex_exponent_part = seq(choice("p", "P"), signed_integer);

      const decimal_literal = choice(
        seq(
          decimal_integer_literal,
          ".",
          optional(decimal_digits),
          optional(decimal_exponent_part)
        ),
        seq(".", decimal_digits, optional(decimal_exponent_part)),
        seq(decimal_integer_literal, optional(decimal_exponent_part))
      );

      const hex_literal = seq(
        choice("0x", "0X"),
        hex_digits,
        optional(seq(".", hex_digits)),
        optional(hex_exponent_part)
      );

      return token(choice(decimal_literal, hex_literal));
    },

    property_name: _ => /[^:]*/,
    property_content: $ => seq(/[^:]/, $.any),

    python_statement: $ => seq(
      field("keyword", $.python_keyword),
      field("content", choice($.string, $.multistring))
    ),
    python_keyword: _ => choice("python", "py"),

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
      field("args", choice($.string, seq(optional("\n"), $.multistring), $.uri)),
    ),

    multistring_quotes: _ => /"""/,
    multistring: $ => seq(
      $.multistring_quotes,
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
      field("value", $.expression),
    ),
    var_name: _ => choice(/\w*/, "ORIGIN", "CWD"),
    // var_value: _ => /.*/,
    after_expansion: _ => /[^\s]*/,
    expression: $ => choice(
      $.number,
      $.string,
      $.uri,
      $.command_subst,
      seq($.var_ref, optional($.after_expansion)),
      $.boolean,
      // $.any,
    ),
    uri: _ => seq('@', /[^\s]*/),
    _var_sep: _ => /\??=/,

    word: _ => prec.dynamic(0, token(seq(noneOf(...SPECIAL_CHARACTERS, '#', '.', /\s/, ':'), repeat(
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
        seq(/[a-z]/, $.word),
        $.command_peripheral,
        $.func_name,
        $.expression,
        $.multistring,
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

    static_var: _ => choice(
      "machine",
      "connector",
      "plugins",
      "EmulationManager",
      "sockets",
      "emulation",
    ),

    // seq(match, any_amount_of(sep, match), optional(sep))
    command_name_part: $ => prec.left(choice(
      seq($.word, repeat(seq(".", $.word))),
      "logFile",
      "showAnalyzer",
      "mach",
      "using",
      "runMacro",
      "execute",
      "include",
      "i",
      $.static_var
    )),
    // command_name: $ => seq($._command_name, repeat(seq(".", $._command_name)), optional(".")),
    command_name: $ => $.command_name_part,

    command_subst: $ => seq(
      '`',
      $.command,
      '`',
    ),

    string: $ => choice(
      seq('"', field('content', $.string_content1), '"'),
      seq("'", field('content', $.string_content2), "'"),
    ),
    string_content1: _ => /[^"]*/,
    string_content2: _ => /[^']*/,

    line_comment: _ => token(prec(-10, /#.*/))
  }
});

function noneOf(...characters) {
  const negatedString = characters.map(c => c == '\\' ? '\\\\' : c).join('');
  return new RegExp('[^' + negatedString + ']');
}
