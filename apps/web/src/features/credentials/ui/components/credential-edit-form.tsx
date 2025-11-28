import {
  CREDENTIAL_TYPE_OPTIONS,
  type CredentialTypeSchema,
  credentialUpdateSchema,
} from "@osman-boru/validation";
import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import {
  FormSubmitButton,
  PasswordField,
  SelectField,
  TextField,
} from "@/components/form-elements";
import { FieldSet } from "@/components/ui/field";
import { SheetFooter } from "@/components/ui/sheet";
import { useEditCredentialSheetParams } from "../../hooks/use-edit-credential-sheet";
import { useUpdateCredentialMutation } from "../../lib/mutations";
import { credentialQueries } from "../../lib/queries";

type CredentialEditFormProps = {
  id: string;
};

export default function CredentialEditForm({ id }: CredentialEditFormProps) {
  const { mutateAsync: updateCredential } = useUpdateCredentialMutation();
  const { setIsOpen } = useEditCredentialSheetParams();
  const { data: credential } = useQuery(credentialQueries.findById(id));

  const form = useForm({
    defaultValues: {
      name: credential?.data.name ?? "",
      value: credential?.data.value ?? "",
      type: credential?.data.type ?? "",
      id,
    },
    validators: {
      onSubmit: credentialUpdateSchema,
    },
    onSubmit: async ({ value }) => {
      await updateCredential({
        name: value.name,
        value: value.value,
        type: value.type as CredentialTypeSchema,
        id,
      });
      setIsOpen("");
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
        <FormSubmitButton form={form} label="Update Credential" />
      </SheetFooter>
    </form>
  );
}
