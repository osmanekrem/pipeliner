type PreviewFooterProps = {
  globalError: string | null;
  previewValue: string;
};

/**
 * Footer component that displays error or preview below the editor
 */
export function PreviewFooter({
  globalError,
  previewValue,
}: PreviewFooterProps) {
  if (globalError) {
    return (
      <div className="mt-1.5 line-clamp-1 w-full font-mono text-destructive text-xs">
        {globalError}
      </div>
    );
  }

  return (
    <div className="mt-1.5 line-clamp-1 w-full font-mono text-muted-foreground text-xs">
      {previewValue}
    </div>
  );
}
