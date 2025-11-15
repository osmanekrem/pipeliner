import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import Logo from "@/components/logo";

export const Route = createFileRoute("/__auth")({
  component: RouteComponent,
  beforeLoad: ({ context }) => {
    if (context.userSession) {
      throw redirect({ to: "/dashboard" });
    }
  },
});

function RouteComponent() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <Outlet />
          </div>
        </div>
      </div>
      <div className="relative hidden bg-muted lg:block" />
    </div>
  );
}
