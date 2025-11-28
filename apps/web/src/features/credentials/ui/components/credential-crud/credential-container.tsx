import EntityContainer from "@/components/entity-elements/entity-container";
import CredentialHeader from "./credential-header";
import CredentialPagination from "./credential-pagination";
import CredentialSearch from "./credential-search";

export default function CredentialContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <EntityContainer
      header={<CredentialHeader />}
      pagination={<CredentialPagination />}
      search={<CredentialSearch />}
    >
      {children}
    </EntityContainer>
  );
}
