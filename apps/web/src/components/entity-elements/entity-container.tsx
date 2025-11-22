export type EntityContainerProps = {
  readonly children: React.ReactNode;
  readonly header?: React.ReactNode;
  readonly search?: React.ReactNode;
  readonly pagination?: React.ReactNode;
};

export default function EntityContainer({
  children,
  header,
  search,
  pagination,
}: EntityContainerProps) {
  return (
    <div className="h-full p-4 md:px-10 md:py-6">
      <div className="mx-auto flex w-full max-w-7-xl flex-col gap-y-8">
        {header}
        <div className="flex flex-col gap-y-4">
          {search}
          {children}
        </div>
        {pagination}
      </div>
    </div>
  );
}
