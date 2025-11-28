import {
  createFileRoute,
  Outlet,
  redirect,
  useMatches,
} from "@tanstack/react-router";
import ErrorComponent from "@/components/error";
import { AppSidebar } from "@/components/layout/app-sidebar";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import { ModeToggle } from "@/components/mode-toggle";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export const Route = createFileRoute("/__protected")({
  component: RouteComponent,
  beforeLoad: ({ context }) => {
    if (!context.userSession) {
      throw redirect({ to: "/login" });
    }
  },
  errorComponent: ({ error }) => <ErrorComponent message={error.message} />,
});

function RouteComponent() {
  const currentRoute = useMatches();
  return (
    <SidebarProvider className="w-full">
      <AppSidebar />
      <SidebarInset className="flex min-w-0 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Breadcrumbs />
          </div>
          <div className="flex items-center gap-2">
            {currentRoute.length > 1 &&
              currentRoute.at(-1)?.loaderData?.actionComponent}
            <ModeToggle />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
