import {
  credentialTypeSchema,
  GEMINI_MODELS,
  type GeminiModel,
  type GeminiNodeData,
  geminiNodeDataSchema,
} from "@osman-boru/validation";
import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { useMemo } from "react";
import ComputedInput from "@/components/computed-input";
import { FormSubmitButton } from "@/components/form-elements/form-submit-button";
import { SelectField } from "@/components/form-elements/select-field";
import { DialogFooter } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel, FieldSet } from "@/components/ui/field";
import { credentialQueries } from "@/features/credentials/lib/queries";
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";
import { useFormReset } from "@/hooks/use-form-reset";

type GeminiNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSubmit: (data: GeminiNodeData) => void;
  readonly defaultOptions: Partial<GeminiNodeData>;
  readonly nodeId: string;
  readonly executionContext?: Record<string, unknown>;
};

export default function GeminiNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultOptions,
  nodeId,
  executionContext,
}: GeminiNodeDialogProps) {
  const { getNodes, getEdges } = useReactFlow();
  const { data: credentials } = useQuery(
    credentialQueries.listByType(credentialTypeSchema.enum.GEMINI)
  );
  const form = useForm({
    defaultValues: {
      systemPrompt: defaultOptions.systemPrompt ?? "",
      userPrompt: defaultOptions.userPrompt ?? "",
      model: defaultOptions.model ?? GEMINI_MODELS[0],
      credentialId:
        defaultOptions.credentialId ?? credentials?.data?.[0]?.id ?? "",
    },
    onSubmit: ({ value }) => {
      onSubmit(value);
      onOpenChange(false);
    },
    validators: {
      onSubmit: geminiNodeDataSchema,
    },
  });

  const defaultFormValues = useMemo(
    () => ({
      systemPrompt: defaultOptions.systemPrompt ?? "",
      userPrompt: defaultOptions.userPrompt ?? "",
      model: defaultOptions.model ?? GEMINI_MODELS[0],
      credentialId:
        defaultOptions.credentialId ?? credentials?.data?.[0]?.id ?? "",
    }),
    [
      defaultOptions.systemPrompt,
      defaultOptions.userPrompt,
      defaultOptions.model,
      defaultOptions.credentialId,
      credentials?.data?.[0]?.id,
    ]
  );

  useFormReset(form, defaultFormValues, open);

  const nodes = useMemo(() => (open ? getNodes() : []), [open, getNodes]);
  const edges = useMemo(() => (open ? getEdges() : []), [open, getEdges]);

  return (
    <BaseNodeDialogLayout
      description="Configure settings for the Gemini node."
      executionContext={executionContext}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="Gemini"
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
            <form.Field name="model">
              {(field) => (
                <SelectField
                  field={field}
                  label="Model"
                  options={GEMINI_MODELS.map((model: GeminiModel) => ({
                    label: model,
                    value: model,
                  }))}
                />
              )}
            </form.Field>
            <form.Field name="credentialId">
              {(field) => (
                <SelectField
                  field={field}
                  label="Credential"
                  options={
                    credentials?.data?.map((credential) => ({
                      label: credential.name,
                      value: credential.id,
                    })) ?? []
                  }
                />
              )}
            </form.Field>
            <form.Field name="systemPrompt">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>System Prompt</FieldLabel>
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
            <form.Field name="userPrompt">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>User Prompt</FieldLabel>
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
          </FieldSet>
          <DialogFooter className="mt-4 px-6 pb-6">
            <FormSubmitButton className="w-full" form={form} label="Save" />
          </DialogFooter>
        </div>
      </form>
    </BaseNodeDialogLayout>
  );
}
