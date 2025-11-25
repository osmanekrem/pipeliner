export const WORD_PATTERN = /(\$[\w.]*|\$\(['"][\w]+['"]\)[\w.]*|\$?[\w.]+)$/;
export const VALID_FOR_PATTERN = /^\$?[\w.()'"]*$/;
export const DOLLAR_FUNCTION_PATTERN = /\$\(['"](\w+)['"]\)/;
export const WHITESPACE_SPLIT_PATTERN = /\s/;
export const DOLLAR_FUNC_CALL_PATTERN = /\$(\w+)\(\)/;
