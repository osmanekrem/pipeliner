export type EntityContainerProps = {
  children: React.ReactNode;
  header?: React.ReactNode;
  search?: React.ReactNode;
  sort?: React.ReactNode;
  pagination?: React.ReactNode;
};

export default function EntityContainer({
  children,
  header,
  search,
  sort,
  pagination,
}: EntityContainerProps) {
  return (
    <div className="h-full p-4 md:px-10 md:py-6">
      <div className="mx-auto flex w-full max-w-7-xl flex-col gap-y-8">
        {header}
        <div className="flex flex-col gap-y-4">
          {(search || sort) && (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {search && <div className="flex-1">{search}</div>}
              {sort && <div>{sort}</div>}
            </div>
          )}
          {children}
        </div>
        {pagination}
      </div>
    </div>
  );
}
