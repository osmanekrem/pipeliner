import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ManualTriggerNodeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function ManualTriggerNodeDialog({
  open,
  onOpenChange,
}: ManualTriggerNodeDialogProps) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manual Trigger</DialogTitle>
          <DialogDescription>
            Configure settings for the manual trigger node.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-muted-foreground text-sm">
            Used to trigger the pipeline manually. No configuration is needed.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
