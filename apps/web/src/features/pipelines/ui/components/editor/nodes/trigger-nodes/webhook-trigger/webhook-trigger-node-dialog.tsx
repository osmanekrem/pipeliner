import {
  type WebhookTriggerNodeData,
  webhookTriggerNodeDataSchema,
} from "@osman-boru/validation";
import { useForm, useStore } from "@tanstack/react-form";
import { useMemo } from "react";
import { FormSubmitButton } from "@/components/form-elements/form-submit-button";
import { HttpMethodSelect } from "@/components/form-elements/http-method-select";
import { SelectField } from "@/components/form-elements/select-field";
import { TextField } from "@/components/form-elements/text-field";
import { CopyButton } from "@/components/ui/copy-button";
import { DialogFooter } from "@/components/ui/dialog";
import { Field, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";
import { useFormReset } from "@/hooks/use-form-reset";

type WebhookTriggerNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSubmit: (data: WebhookTriggerNodeData) => void;
  readonly defaultOptions: Partial<WebhookTriggerNodeData>;
  readonly nodeId: string;
  readonly executionContext?: Record<string, unknown>;
};

export default function WebhookTriggerNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultOptions,
  nodeId,
  executionContext,
}: WebhookTriggerNodeDialogProps) {
  const form = useForm({
    defaultValues: {
      path: defaultOptions.path ?? "",
      httpMethod: defaultOptions.httpMethod ?? "POST",
      respondTime: defaultOptions.respondTime ?? "immediately",
    },
    onSubmit: ({ value }) => {
      // Convert empty string to undefined for path
      onSubmit({
        ...value,
        path: value.path || undefined,
      });
      onOpenChange(false);
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = webhookTriggerNodeDataSchema.safeParse({
          ...value,
          path: value.path || undefined,
        });
        if (!result.success) {
          return result.error.issues.map((issue) => ({
            message: issue.message,
            path: issue.path,
          }));
        }
      },
    },
  });

  const defaultFormValues = useMemo(
    () => ({
      path: defaultOptions.path ?? "",
      httpMethod: defaultOptions.httpMethod ?? "POST",
      respondTime: defaultOptions.respondTime ?? "immediately",
    }),
    [defaultOptions.path, defaultOptions.httpMethod, defaultOptions.respondTime]
  );

  useFormReset(form, defaultFormValues, open);

  const watchPath = useStore(form.baseStore, (state) => state.values.path);
  const watchHttpMethod = useStore(
    form.baseStore,
    (state) => state.values.httpMethod
  );

  // Use path if set, otherwise fallback to nodeId
  const webhookPath = watchPath || nodeId;
  const webhookUrl = `${import.meta.env.VITE_SERVER_URL}/api/webhooks/${webhookPath}`;

  return (
    <BaseNodeDialogLayout
      description="Configure settings for the webhook trigger node."
      executionContext={executionContext}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="Webhook Trigger"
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
            <form.Field name="path">
              {(field) => (
                <TextField field={field} label="Path" placeholder={nodeId} />
              )}
            </form.Field>

            <form.Field name="httpMethod">
              {(field) => <HttpMethodSelect field={field} />}
            </form.Field>

            <form.Field name="respondTime">
              {(field) => (
                <SelectField
                  description={
                    field.state.value === "immediately"
                      ? "Returns response immediately after accepting the request. Pipeline executes asynchronously."
                      : "Waits for the pipeline to complete before returning response."
                  }
                  field={field}
                  label="Response Time"
                  options={[
                    { value: "immediately", label: "Immediately" },
                    {
                      value: "when_last_node_finishes",
                      label: "When Last Node Finishes",
                    },
                  ]}
                  placeholder="Select response time"
                />
              )}
            </form.Field>

            <Field>
              <FieldLabel htmlFor="webhook-url">Webhook URL</FieldLabel>
              <div className="flex gap-2">
                <Input
                  className="font-mono text-sm"
                  id="webhook-url"
                  readOnly
                  value={webhookUrl}
                />
                <CopyButton text={webhookUrl} />
              </div>
            </Field>

            <div className="mt-4 rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="mb-2 font-medium text-foreground text-sm">
                Request Format
              </h4>
              <p className="mb-2 text-muted-foreground text-xs">
                Send a {watchHttpMethod} request to this URL with your payload.
                The payload will be available in the execution context.
              </p>
              <pre className="rounded border border-border bg-background p-2 text-xs">
                <code>{`${watchHttpMethod} ${webhookUrl}
Content-Type: application/json

{
  "key": "value",
  "data": "any JSON data"
}`}</code>
              </pre>
            </div>
          </FieldSet>
          <DialogFooter className="mt-4 px-6 pb-6">
            <FormSubmitButton className="w-full" form={form} label="Save" />
          </DialogFooter>
        </div>
      </form>
    </BaseNodeDialogLayout>
  );
}
