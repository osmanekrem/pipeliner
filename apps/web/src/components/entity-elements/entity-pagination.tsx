import { Button } from "../ui/button";

type EntityPaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

export default function EntityPagination({
  page,
  totalPages,
  onPageChange,
  disabled,
}: EntityPaginationProps) {
  return (
    <div className="flex flex-row items-center justify-between gap-x-4">
      <div className="flex flex-1 text-muted-foreground text-sm">
        Page {page} of {totalPages}
      </div>
      <div className="flex flex-row items-center justify-end gap-x-2">
        <Button
          disabled={disabled || page === 1}
          onClick={() => onPageChange(Math.max(page - 1, 1))}
          size="sm"
          variant="outline"
        >
          Previous
        </Button>
        <Button
          disabled={disabled || page === totalPages || totalPages === 0}
          onClick={() => onPageChange(Math.min(page + 1, totalPages))}
          size="sm"
          variant="outline"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
