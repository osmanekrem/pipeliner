import { z } from "zod";

// Data types that can be compared in conditions
export const conditionDataTypeSchema = z.enum([
  "string",
  "number",
  "boolean",
  "null",
  "object",
  "array",
]);

export type ConditionDataType = z.infer<typeof conditionDataTypeSchema>;

// Operators for string type
export const stringOperatorSchema = z.enum([
  "equals",
  "not_equals",
  "contains",
  "not_contains",
  "starts_with",
  "ends_with",
  "is_empty",
  "is_not_empty",
  "exists",
  "not_exists",
  "matches_regex",
]);

export type StringOperator = z.infer<typeof stringOperatorSchema>;

// Operators for number type
export const numberOperatorSchema = z.enum([
  "equals",
  "not_equals",
  "greater_than",
  "greater_than_or_equals",
  "less_than",
  "less_than_or_equals",
  "is_between",
  "is_empty",
  "is_not_empty",
  "exists",
  "not_exists",
]);

export type NumberOperator = z.infer<typeof numberOperatorSchema>;

// Operators for boolean type
export const booleanOperatorSchema = z.enum([
  "is_true",
  "is_false",
  "is_empty",
  "is_not_empty",
  "exists",
  "not_exists",
]);

export type BooleanOperator = z.infer<typeof booleanOperatorSchema>;

// Operators for null type
export const nullOperatorSchema = z.enum([
  "is_null",
  "is_not_null",
  "exists",
  "not_exists",
  "is_empty",
  "is_not_empty",
]);

export type NullOperator = z.infer<typeof nullOperatorSchema>;

// Operators for null/object/array generic checks
export const genericExistenceOperatorSchema = z.enum([
  "exists",
  "not_exists",
  "is_empty",
  "is_not_empty",
]);

export type GenericExistenceOperator = z.infer<
  typeof genericExistenceOperatorSchema
>;

// Combined operator schema
export const objectOperatorSchema = genericExistenceOperatorSchema;
export type ObjectOperator = z.infer<typeof objectOperatorSchema>;

export const arrayOperatorSchema = genericExistenceOperatorSchema;
export type ArrayOperator = z.infer<typeof arrayOperatorSchema>;
// Extend array operators with contains and length checks
export const extendedArrayOperatorSchema = z.union([
  arrayOperatorSchema,
  z.enum([
    "contains",
    "not_contains",
    "length_equals",
    "length_not_equals",
    "length_greater_than",
    "length_greater_than_or_equals",
    "length_less_than",
    "length_less_than_or_equals",
    "length_is_between",
  ]),
]);
export type ExtendedArrayOperator = z.infer<typeof extendedArrayOperatorSchema>;

export const conditionOperatorSchema = z.union([
  stringOperatorSchema,
  numberOperatorSchema,
  booleanOperatorSchema,
  nullOperatorSchema,
  objectOperatorSchema,
  extendedArrayOperatorSchema,
]);

export type ConditionOperator = z.infer<typeof conditionOperatorSchema>;

// Single condition schema
export const conditionSchema = z.object({
  id: z.string(),
  leftValue: z.string(), // Computed input value (e.g., "{{$json.status}}")
  dataType: conditionDataTypeSchema,
  operator: conditionOperatorSchema,
  rightValue: z.string().optional(), // Some operators don't need right value (e.g., is_true, is_empty)
});

export type Condition = z.infer<typeof conditionSchema>;

// Logical operator between conditions
export const logicalOperatorSchema = z.enum(["and", "or"]);

export type LogicalOperator = z.infer<typeof logicalOperatorSchema>;

// Condition group with logical operator
export const conditionGroupSchema = z.object({
  conditions: z
    .array(conditionSchema)
    .min(1, "At least one condition is required"),
  logicalOperator: logicalOperatorSchema,
});

export type ConditionGroup = z.infer<typeof conditionGroupSchema>;

// IF node data schema
export const ifNodeDataSchema = z.object({
  conditionGroup: conditionGroupSchema,
});

export type IfNodeData = z.infer<typeof ifNodeDataSchema>;

// Operator options by data type (for UI)
export const OPERATOR_OPTIONS: Record<
  ConditionDataType,
  { value: string; label: string }[]
> = {
  string: [
    { value: "equals", label: "Equals" },
    { value: "not_equals", label: "Not Equals" },
    { value: "contains", label: "Contains" },
    { value: "not_contains", label: "Not Contains" },
    { value: "starts_with", label: "Starts With" },
    { value: "ends_with", label: "Ends With" },
    { value: "is_empty", label: "Is Empty" },
    { value: "is_not_empty", label: "Is Not Empty" },
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
    { value: "matches_regex", label: "Matches Regex" },
  ],
  number: [
    { value: "equals", label: "Equals" },
    { value: "not_equals", label: "Not Equals" },
    { value: "greater_than", label: "Greater Than" },
    { value: "greater_than_or_equals", label: "Greater Than or Equals" },
    { value: "less_than", label: "Less Than" },
    { value: "less_than_or_equals", label: "Less Than or Equals" },
    { value: "is_between", label: "Is Between" },
    { value: "is_empty", label: "Is Empty" },
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
    { value: "is_not_empty", label: "Is Not Empty" },
  ],
  boolean: [
    { value: "is_true", label: "Is True" },
    { value: "is_false", label: "Is False" },
    { value: "is_empty", label: "Is Empty" },
    { value: "is_not_empty", label: "Is Not Empty" },
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
  ],
  null: [
    { value: "is_null", label: "Is Null" },
    { value: "is_not_null", label: "Is Not Null" },
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
    { value: "is_empty", label: "Is Empty" },
    { value: "is_not_empty", label: "Is Not Empty" },
  ],
  object: [
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
    { value: "is_empty", label: "Is Empty" },
    { value: "is_not_empty", label: "Is Not Empty" },
  ],
  array: [
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
    { value: "is_empty", label: "Is Empty" },
    { value: "is_not_empty", label: "Is Not Empty" },
    { value: "contains", label: "Contains" },
    { value: "not_contains", label: "Not Contains" },
    { value: "length_equals", label: "Length Equals" },
    { value: "length_not_equals", label: "Length Not Equals" },
    { value: "length_greater_than", label: "Length Greater Than" },
    {
      value: "length_greater_than_or_equals",
      label: "Length Greater Than or Equals",
    },
    { value: "length_less_than", label: "Length Less Than" },
    {
      value: "length_less_than_or_equals",
      label: "Length Less Than or Equals",
    },
    { value: "length_is_between", label: "Length Is Between" },
  ],
};

export const DATA_TYPE_OPTIONS = [
  { value: "string", label: "String", icon: "type" },
  { value: "number", label: "Number", icon: "hash" },
  { value: "boolean", label: "Boolean", icon: "check-square" },
  { value: "null", label: "Null", icon: "slash" },
  { value: "array", label: "Array", icon: "list" },
  { value: "object", label: "Object", icon: "braces" },
] as const;

// Helper function to check if operator needs right value
export function operatorNeedsRightValue(operator: ConditionOperator): boolean {
  const noRightValueOperators = [
    "is_empty",
    "is_not_empty",
    "is_true",
    "is_false",
    "is_null",
    "is_not_null",
    "exists",
    "not_exists",
  ];
  return !noRightValueOperators.includes(operator);
}
