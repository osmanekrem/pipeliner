// IF Node Dialog - Conditional branching configuration
import {
  type Condition,
  type ConditionDataType,
  type ConditionOperator,
  DATA_TYPE_OPTIONS,
  type IfNodeData,
  ifNodeDataSchema,
  type LogicalOperator,
  OPERATOR_OPTIONS,
  operatorNeedsRightValue,
} from "@osman-boru/validation";
import { useForm } from "@tanstack/react-form";
import { useReactFlow } from "@xyflow/react";
import { ChevronsUpDownIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useEffect } from "react";
import ComputedInput from "@/components/computed-input";
import { DataTypeIcon } from "@/components/datatype-icon";
import { FormSubmitButton } from "@/components/form-elements/form-submit-button";
import { Button } from "@/components/ui/button";
import CascadeSelect from "@/components/ui/cascade-select";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldSet } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";

type IfNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSubmit: (data: IfNodeData) => void;
  readonly defaultOptions: Partial<IfNodeData>;
  readonly nodeId: string;
  readonly executionContext?: Record<string, unknown>;
};

function createEmptyCondition(): Condition {
  return {
    id: crypto.randomUUID(),
    leftValue: "",
    dataType: "string",
    operator: "equals",
    rightValue: "",
  };
}

export default function IfNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultOptions,
  nodeId,
  executionContext,
}: IfNodeDialogProps) {
  const { getNodes, getEdges } = useReactFlow();
  const nodes = open ? getNodes() : [];
  const edges = open ? getEdges() : [];

  const form = useForm({
    defaultValues: {
      conditionGroup: defaultOptions.conditionGroup ?? {
        conditions: [createEmptyCondition()],
        logicalOperator: "and" as LogicalOperator,
      },
    },
    onSubmit: ({ value }) => {
      onSubmit(value);
      onOpenChange(false);
    },
    validators: {
      onSubmit: ifNodeDataSchema,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        conditionGroup: defaultOptions.conditionGroup ?? {
          conditions: [createEmptyCondition()],
          logicalOperator: "and" as LogicalOperator,
        },
      });
    }
  }, [open, defaultOptions, form.reset]);

  return (
    <BaseNodeDialogLayout
      description="Configure conditions to determine the execution path. All conditions will be evaluated with AND/OR logic."
      executionContext={executionContext}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="IF Condition"
    >
      <form
        className="min-h-0 flex-1 py-2.5"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <div className="flex h-full flex-col">
          <FieldSet className="overflow-x-visible! flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-6">
            {/* Logical Operator Selector */}
            <form.Field name="conditionGroup.logicalOperator">
              {(field) => (
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">Match</span>
                  <Select
                    onValueChange={(value) =>
                      field.handleChange(value as LogicalOperator)
                    }
                    value={field.state.value}
                  >
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="and">All (AND)</SelectItem>
                      <SelectItem value="or">Any (OR)</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-muted-foreground text-sm">
                    conditions
                  </span>
                </div>
              )}
            </form.Field>

            {/* Conditions List */}
            <form.Field name="conditionGroup.conditions">
              {(conditionsField) => (
                <div className="flex flex-col gap-3">
                  {conditionsField.state.value.map((condition, index) => {
                    const conditionIndex =
                      conditionsField.state.value.findIndex(
                        (c) => c.id === condition.id
                      );
                    return (
                      <div className="flex flex-col gap-2" key={conditionIndex}>
                        {/* Show logical operator between conditions (not before first) */}
                        {index > 0 && (
                          <div className="flex justify-center">
                            <form.Subscribe
                              selector={(state) =>
                                state.values.conditionGroup.logicalOperator
                              }
                            >
                              {(logicalOperator) => (
                                <span className="rounded-full bg-muted px-3 py-1 font-medium text-muted-foreground text-xs uppercase">
                                  {logicalOperator}
                                </span>
                              )}
                            </form.Subscribe>
                          </div>
                        )}

                        <div className="flex items-start gap-0.5">
                          {/* Left Value - Computed Input */}
                          <div className="flex-1">
                            <form.Field
                              name={`conditionGroup.conditions[${conditionIndex}].leftValue`}
                            >
                              {(field) => (
                                <ComputedInput
                                  currentNodeId={nodeId}
                                  edges={edges}
                                  executionContext={executionContext}
                                  hideComputedValue
                                  nodes={nodes}
                                  onChange={(value) =>
                                    field.handleChange(value)
                                  }
                                  placeholder="Value (e.g., {{$json.status}})"
                                  value={field.state.value}
                                />
                              )}
                            </form.Field>
                          </div>

                          {/* Data Type + Operator - Cascading select */}
                          <div className="flex">
                            <form.Field
                              name={`conditionGroup.conditions[${conditionIndex}].operator`}
                            >
                              {(operatorField) => (
                                <form.Subscribe
                                  selector={(state) => ({
                                    dataType:
                                      state.values.conditionGroup.conditions[
                                        index
                                      ]?.dataType,
                                    operator:
                                      state.values.conditionGroup.conditions[
                                        index
                                      ]?.operator,
                                  })}
                                >
                                  {({ dataType, operator }) => {
                                    // Build cascade options: data types as parents and their operators as children
                                    const options = DATA_TYPE_OPTIONS.map(
                                      (dt) => ({
                                        label: dt.label,
                                        value: dt.value,
                                        icon: DataTypeIcon({
                                          dataType: dt.value,
                                        }),
                                        children: (
                                          OPERATOR_OPTIONS[
                                            dt.value as ConditionDataType
                                          ] || []
                                        ).map((op) => ({
                                          label: op.label,
                                          // encode parent and child to keep unique selection
                                          value: `${dt.value}|${op.value}`,
                                        })),
                                      })
                                    );

                                    const selectedValue =
                                      dataType && operator
                                        ? `${dataType}|${operator}`
                                        : undefined;

                                    const Icon = DataTypeIcon({ dataType });

                                    return (
                                      <CascadeSelect
                                        onValueChange={(val) => {
                                          const [dtVal, opVal] =
                                            String(val).split("|");
                                          // update both dataType and operator on the form
                                          form.setFieldValue(
                                            `conditionGroup.conditions[${index}].dataType`,
                                            dtVal as ConditionDataType
                                          );
                                          operatorField.handleChange(
                                            opVal as ConditionOperator
                                          );

                                          // If operator doesn't need a right value, ensure
                                          // the rightValue is cleared so value doesn't
                                          // persist and leak into other fields later.
                                          if (
                                            !operatorNeedsRightValue(
                                              opVal as ConditionOperator
                                            )
                                          ) {
                                            form.setFieldValue(
                                              `conditionGroup.conditions[${index}].rightValue`,
                                              ""
                                            );
                                          }
                                        }}
                                        options={options}
                                        placeholder="Operator"
                                        value={selectedValue}
                                      >
                                        <Button
                                          className="!px-1.5 flex w-32! shrink-0 justify-start overflow-hidden py-0.5 text-sm"
                                          variant="outline"
                                        >
                                          <Icon />
                                          <p className="!text-xs overflow-hidden text-ellipsis whitespace-nowrap">
                                            {dataType && operator ? (
                                              OPERATOR_OPTIONS[
                                                dataType as ConditionDataType
                                              ].find(
                                                (op) => op.value === operator
                                              )?.label
                                            ) : (
                                              <>Select Operator</>
                                            )}
                                          </p>
                                          <ChevronsUpDownIcon className="ml-auto size-4" />
                                        </Button>
                                      </CascadeSelect>
                                    );
                                  }}
                                </form.Subscribe>
                              )}
                            </form.Field>
                          </div>

                          {/* Right Value - Computed Input (only if operator needs it) */}
                          <form.Subscribe
                            selector={(state) =>
                              state.values.conditionGroup.conditions[index]
                                ?.operator
                            }
                          >
                            {(operator) => {
                              if (
                                !operatorNeedsRightValue(
                                  operator as ConditionOperator
                                )
                              ) {
                                return null;
                              }
                              return (
                                <div className="flex-1">
                                  <form.Field
                                    name={`conditionGroup.conditions[${index}].rightValue`}
                                  >
                                    {(field) => (
                                      <ComputedInput
                                        currentNodeId={nodeId}
                                        edges={edges}
                                        executionContext={executionContext}
                                        hideComputedValue
                                        nodes={nodes}
                                        onChange={(value) =>
                                          field.handleChange(value)
                                        }
                                        placeholder="Compare value"
                                        value={field.state.value ?? ""}
                                      />
                                    )}
                                  </form.Field>
                                </div>
                              );
                            }}
                          </form.Subscribe>

                          {/* Delete Condition Button */}
                          {conditionsField.state.value.length > 1 && (
                            <Button
                              className="shrink-0"
                              onClick={() => {
                                const newValues =
                                  conditionsField.state.value.filter(
                                    (_, idx) => idx !== index
                                  );
                                console.log(
                                  "Removing condition, new values:",
                                  newValues
                                );
                                form.setFieldValue(
                                  "conditionGroup.conditions",
                                  newValues
                                );
                              }}
                              size="icon"
                              type="button"
                              variant="ghost"
                            >
                              <TrashIcon className="size-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Add Condition Button */}
                  <Button
                    className="w-full"
                    onClick={() => {
                      // Use form helper to push into array so field meta is
                      // handled by the form and values don't get mixed up
                      // when indexes change.
                      form.setFieldValue("conditionGroup.conditions", [
                        ...conditionsField.state.value,
                        createEmptyCondition(),
                      ]);
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <PlusIcon className="mr-2 size-4" />
                    Add Condition
                  </Button>
                </div>
              )}
            </form.Field>
          </FieldSet>
          <DialogFooter className="mt-4 px-6 pb-6">
            <FormSubmitButton className="w-full" form={form} label="Save" />
          </DialogFooter>
        </div>
      </form>
    </BaseNodeDialogLayout>
  );
}
