import {
  type HttpRequestNodeData,
  httpRequestNodeDataSchema,
} from "@osman-boru/validation";
import { useForm, useStore } from "@tanstack/react-form";
import { useReactFlow } from "@xyflow/react";
import { useMemo } from "react";
import ComputedInput from "@/components/computed-input";
import { FormSubmitButton } from "@/components/form-elements/form-submit-button";
import { HttpMethodSelect } from "@/components/form-elements/http-method-select";
import { TextareaField } from "@/components/form-elements/textarea-field";
import { DialogFooter } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel, FieldSet } from "@/components/ui/field";
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";
import { useFormReset } from "@/hooks/use-form-reset";

type HttpRequestNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSubmit: (data: HttpRequestNodeData) => void;
  readonly defaultOptions: Partial<HttpRequestNodeData>;
  readonly nodeId: string;
  readonly executionContext?: Record<string, unknown>;
};

export default function HttpRequestNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultOptions,
  nodeId,
  executionContext,
}: HttpRequestNodeDialogProps) {
  const { getNodes, getEdges } = useReactFlow();
  const form = useForm({
    defaultValues: {
      endpoint: defaultOptions.endpoint ?? "",
      method: defaultOptions.method ?? "GET",
      body: defaultOptions.body ?? "",
    },
    onSubmit: ({ value }) => {
      onSubmit(value);
      onOpenChange(false);
    },
    validators: {
      onSubmit: httpRequestNodeDataSchema,
    },
  });

  const defaultFormValues = useMemo(
    () => ({
      endpoint: defaultOptions.endpoint ?? "",
      method: defaultOptions.method ?? "GET",
      body: defaultOptions.body ?? "",
    }),
    [defaultOptions.endpoint, defaultOptions.method, defaultOptions.body]
  );

  useFormReset(form, defaultFormValues, open);

  const watchMethod = useStore(form.baseStore, (state) => state.values.method);
  const shouldShowBody = ["POST", "PUT", "PATCH"].includes(watchMethod);

  const nodes = useMemo(() => (open ? getNodes() : []), [open, getNodes]);
  const edges = useMemo(() => (open ? getEdges() : []), [open, getEdges]);

  return (
    <BaseNodeDialogLayout
      description="Configure settings for the HTTP request node."
      executionContext={executionContext}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="HTTP Request"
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
            <form.Field name="method">
              {(field) => <HttpMethodSelect field={field} label="Method" />}
            </form.Field>
            <form.Field name="endpoint">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Endpoint</FieldLabel>
                  <ComputedInput
                    currentNodeId={nodeId}
                    edges={edges}
                    executionContext={executionContext}
                    id={field.name}
                    name={field.name}
                    nodes={nodes}
                    onBlur={field.handleBlur}
                    onChange={(value) => field.handleChange(value)}
                    placeholder="https://api.example.com/users/{{$json.httpResponse.data.id}}"
                    value={field.state.value}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            </form.Field>
            {shouldShowBody && (
              <form.Field name="body">
                {(field) => (
                  <TextareaField
                    field={field}
                    label="Request Body"
                    placeholder='{"name": "John Doe"}'
                  />
                )}
              </form.Field>
            )}
          </FieldSet>
          <DialogFooter className="mt-4 px-6 pb-6">
            <FormSubmitButton className="w-full" form={form} label="Save" />
          </DialogFooter>
        </div>
      </form>
    </BaseNodeDialogLayout>
  );
}
