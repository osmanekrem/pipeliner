import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

type CopyButtonProps = {
  readonly text: string;
  readonly className?: string;
};

export function CopyButton({
  text,
  className,
}: CopyButtonProps) {
  const { copied, handleCopy } = useCopyToClipboard();

  return (
    <Button
      className={className}
      onClick={() => handleCopy(text)}
      size={"icon"}
      type="button"
      variant={"outline"}
    >
      {copied ? (
        <CheckIcon className="size-4" />
      ) : (
        <CopyIcon className="size-4" />
      )}
    </Button>
  );
}

