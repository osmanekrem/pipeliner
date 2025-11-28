import { credentialTypeSchema } from "@osman-boru/validation";
import { formatDistanceToNow } from "date-fns";
import { KeyIcon, PencilIcon } from "lucide-react";
import EntityItem from "@/components/entity-elements/entity-item";
import type { Credential } from "@/features/credentials/types";
import { useEditCredentialSheetParams } from "../../../hooks/use-edit-credential-sheet";
import { useDeleteCredentialMutation } from "../../../lib/mutations";

type CredentialItemProps = {
  data: Credential;
};

export const iconRegistry = {
  [credentialTypeSchema.enum.GEMINI]: "/gemini.svg",
};

export default function CredentialItem({ data }: CredentialItemProps) {
  const { mutateAsync: deleteCredential, isPending: isDeleting } =
    useDeleteCredentialMutation();
  const { setIsOpen } = useEditCredentialSheetParams();

  const handleRemove = async () => {
    await deleteCredential({ id: data.id });
  };
  return (
    <EntityItem
      actions={[
        {
          label: "Edit",
          icon: <PencilIcon className="size-4" />,
          onClick: () => {
            setIsOpen(data.id);
          },
        },
      ]}
      image={
        <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
          {iconRegistry[data.type] ? (
            <img
              alt={data.type}
              className="size-5"
              height={20}
              src={iconRegistry[data.type]}
              width={20}
            />
          ) : (
            <KeyIcon className="size-5" />
          )}
        </div>
      }
      isRemoving={isDeleting}
      onRemove={handleRemove}
      subtitle={
        <>Updated {formatDistanceToNow(new Date(data.updatedAt))} ago</>
      }
      title={data.name}
    />
  );
}
