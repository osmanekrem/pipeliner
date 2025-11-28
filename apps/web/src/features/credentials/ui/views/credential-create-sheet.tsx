import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCreateCredentialSheetParams } from "../../hooks/use-create-credential-sheet";
import CredentialCreateForm from "../components/credential-create-form";

export default function CredentialCreateSheet() {
  const { isOpen, setIsOpen } = useCreateCredentialSheetParams();

  if (!isOpen) {
    return null;
  }
  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Create Credential</SheetTitle>
        </SheetHeader>
        <CredentialCreateForm />
      </SheetContent>
    </Sheet>
  );
}
