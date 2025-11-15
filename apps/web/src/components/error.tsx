import { AlertCircle } from "lucide-react";

type ErrorProps = {
  message?: string;
};

export default function ErrorComponent({ message }: ErrorProps) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center gap-y-4 p-4 md:p-10">
      <AlertCircle className="size-6 text-destructive" />
      {message && <p className="text-muted-foreground text-sm">{message}</p>}
    </div>
  );
}
