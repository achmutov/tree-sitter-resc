/**
 * @file Renode Script grammar for tree-sitter
 * @author Andrii Chmutov <achmutov@proton.me>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "resc",

  rules: {
    // TODO: add the actual grammar rules
    source_file: $ => "hello"
  }
});
