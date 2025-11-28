import {
  CREDENTIAL_TYPE_OPTIONS,
  type CredentialTypeSchema,
  credentialCreateSchema,
} from "@osman-boru/validation";
import { useForm } from "@tanstack/react-form";
import {
  FormSubmitButton,
  PasswordField,
  SelectField,
  TextField,
} from "@/components/form-elements";
import { FieldSet } from "@/components/ui/field";
import { SheetFooter } from "@/components/ui/sheet";
import { useCreateCredentialSheetParams } from "../../hooks/use-create-credential-sheet";
import { useCreateCredentialMutation } from "../../lib/mutations";

export default function CredentialCreateForm() {
  const { mutateAsync: createCredential } = useCreateCredentialMutation();
  const { setIsOpen } = useCreateCredentialSheetParams();
  const form = useForm({
    defaultValues: {
      name: "",
      value: "",
      type: "",
    },
    validators: {
      onSubmit: credentialCreateSchema,
    },
    onSubmit: async ({ value }) => {
      await createCredential({
        name: value.name,
        value: value.value,
        type: value.type as CredentialTypeSchema,
      });
      setIsOpen(false);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <FieldSet className="p-4">
        <form.Field name="type">
          {(field) => (
            <SelectField
              field={field}
              label="Type"
              options={CREDENTIAL_TYPE_OPTIONS}
            />
          )}
        </form.Field>
        <form.Field name="name">
          {(field) => <TextField field={field} label="Name" />}
        </form.Field>
        <form.Field name="value">
          {(field) => <PasswordField field={field} label="Value" />}
        </form.Field>
      </FieldSet>
      <SheetFooter>
        <FormSubmitButton form={form} label="Create Credential" />
      </SheetFooter>
    </form>
  );
}
