import { ErrorBoundary } from "react-error-boundary";
import ErrorComponent from "@/components/error";
import CredentialContainer from "../components/credential-crud/credential-container";
import CredentialList from "../components/credential-crud/credential-list";
import CredentialCreateSheet from "./credential-create-sheet";
import CredentialEditSheet from "./credential-edit-sheet";

export default function CredentialListPage() {
  return (
    <>
      <CredentialCreateSheet />
      <CredentialEditSheet />
      <CredentialContainer>
        <ErrorBoundary
          fallback={<ErrorComponent message="Error loading credentials" />}
        >
          <CredentialList />
        </ErrorBoundary>
      </CredentialContainer>
    </>
  );
}
