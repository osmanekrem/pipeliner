import { cn } from "@/lib/utils";

export type EntityListProps<T> = {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  getKey: (item: T, index: number) => string;
  empty?: React.ReactNode;
  className?: string;
  loading?: boolean;
  loadingItem?: React.ReactNode;
};

export default function EntityList<T>({
  items,
  renderItem,
  getKey,
  empty,
  className,
  loading,
  loadingItem,
}: EntityListProps<T>) {
  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="maz-w-sm mx-auto">{loadingItem}</div>
      </div>
    );
  }

  if (items.length === 0 && empty) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="maz-w-sm mx-auto">{empty}</div>
      </div>
    );
  }

  return (
    <div className={cn(className, "flex flex-col gap-y-4")}>
      {items.map((item, index) => (
        <div key={getKey ? getKey(item, index) : index}>
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );
}
