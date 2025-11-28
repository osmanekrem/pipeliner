import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useEditCredentialSheetParams } from "../../hooks/use-edit-credential-sheet";
import CredentialEditForm from "../components/credential-edit-form";

export default function CredentialEditSheet() {
  const { id, isOpen, setIsOpen } = useEditCredentialSheetParams();

  if (!id) {
    return null;
  }

  return (
    <Sheet
      onOpenChange={(open) => setIsOpen(open ? (id ?? "") : "")}
      open={isOpen}
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit Credential</SheetTitle>
        </SheetHeader>
        <CredentialEditForm id={id} />
      </SheetContent>
    </Sheet>
  );
}
