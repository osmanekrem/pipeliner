import EntityHeader from "@/components/entity-elements/entity-header";
import { useCreateCredentialSheetParams } from "../../../hooks/use-create-credential-sheet";

type CredentialHeaderProps = {
  disabled?: boolean;
};

export default function CredentialHeader({ disabled }: CredentialHeaderProps) {
  const { setIsOpen } = useCreateCredentialSheetParams();
  const onNew = () => {
    setIsOpen(true);
  };

  return (
    <EntityHeader
      description="Create and manage your credentials"
      disabled={disabled}
      newButtonLabel="Create Credential"
      onNew={onNew}
      title="Credentials"
    />
  );
}
