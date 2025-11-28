import EntityList from "@/components/entity-elements/entity-list";
import Loader from "@/components/loader";
import { usePaginatedCredentialsByUserId } from "../../../hooks/use-paginated-crendentials-by-user-id";
import CredentialEmpty from "./credential-empty";
import CredentialItem from "./credential-item";

export default function CredentialList() {
  const { data, isLoading } = usePaginatedCredentialsByUserId();

  return (
    <EntityList
      empty={<CredentialEmpty />}
      getKey={(credential) => credential.id}
      items={data?.data.data ?? []}
      loading={isLoading}
      loadingItem={<Loader message="Loading credentials" />}
      renderItem={(credential) => (
        <CredentialItem data={credential} key={credential.id} />
      )}
    />
  );
}
