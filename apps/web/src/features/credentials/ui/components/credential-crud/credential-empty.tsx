import EntityEmpty from "@/components/entity-elements/entity-empty";
import { useCreateCredentialSheetParams } from "../../../hooks/use-create-credential-sheet";

type CredentialEmptyProps = {
  message?: string;
};

export default function CredentialEmpty({ message }: CredentialEmptyProps) {
  const { setIsOpen } = useCreateCredentialSheetParams();
  const onNew = () => {
    setIsOpen(true);
  };
  return (
    <EntityEmpty
      entity="credential"
      message={message ?? "Create your first credential to get started"}
      onNew={onNew}
    />
  );
}
