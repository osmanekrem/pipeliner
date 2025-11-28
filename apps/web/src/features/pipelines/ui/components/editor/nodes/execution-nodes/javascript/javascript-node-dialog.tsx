import {
  type JavascriptNodeData,
  javascriptNodeDataSchema,
} from "@osman-boru/validation";
import { useForm } from "@tanstack/react-form";
import { useMemo } from "react";
import { FormSubmitButton } from "@/components/form-elements/form-submit-button";
import { TextareaField } from "@/components/form-elements/textarea-field";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldSet } from "@/components/ui/field";
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";
import { useFormReset } from "@/hooks/use-form-reset";

type JavascriptNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSubmit: (data: JavascriptNodeData) => void;
  readonly defaultOptions: Partial<JavascriptNodeData>;
  readonly nodeId: string;
  readonly executionContext?: Record<string, unknown>;
};

export default function JavascriptNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultOptions,
  nodeId,
  executionContext,
}: JavascriptNodeDialogProps) {
  const form = useForm({
    defaultValues: {
      code: defaultOptions.code ?? "",
    },
    onSubmit: ({ value }) => {
      onSubmit(value);
      onOpenChange(false);
    },
    validators: {
      onSubmit: javascriptNodeDataSchema,
    },
  });

  const defaultFormValues = useMemo(
    () => ({
      code: defaultOptions.code ?? "",
    }),
    [defaultOptions.code]
  );

  useFormReset(form, defaultFormValues, open);

  return (
    <BaseNodeDialogLayout
      description="Write JavaScript code to execute. Use 'input' variable to access previous node outputs (e.g., input.json, input.variableName)."
      executionContext={executionContext}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="JavaScript"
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
            <form.Field name="code">
              {(field) => (
                <TextareaField
                  field={field}
                  label="Code"
                  placeholder={`// Example: return input.json.data;
// Or: return { result: input.variableName };
// Or: return await fetch('https://api.example.com').then(r => r.json());`}
                  rows={15}
                />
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
