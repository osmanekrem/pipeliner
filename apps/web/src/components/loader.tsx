import { Loader2 } from "lucide-react";

type LoaderProps = {
  message?: string;
};

export default function Loader({ message }: LoaderProps) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center gap-y-4">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
      {message && <p className="text-muted-foreground text-sm">{message}</p>}
    </div>
  );
}
