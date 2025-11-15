import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import type { trpc } from "@/utils/trpc";
import "../index.css";
import { Provider } from "jotai";
import { NuqsAdapter } from "nuqs/adapters/tanstack-router";
import { authQueries } from "@/features/auth/lib/queries";

export type RouterAppContext = {
  trpc: typeof trpc;
  queryClient: QueryClient;
};

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  beforeLoad: async ({ context }) => {
    const { data: userSession } = await context.queryClient.fetchQuery(
      authQueries.user()
    );

    return { userSession };
  },
  head: () => ({
    meta: [
      {
        title: "osman-boru",
      },
      {
        name: "description",
        content: "osman-boru is a web application",
      },
    ],
    links: [
      {
        rel: "icon",
        href: "/favicon.ico",
      },
    ],
  }),
});

function RootComponent() {
  return (
    <NuqsAdapter>
      <HeadContent />
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        disableTransitionOnChange
        storageKey="vite-ui-theme"
      >
        <Provider>
          <div className="flex h-svh flex-1 flex-col">
            <Outlet />
          </div>
        </Provider>
        <Toaster richColors />
      </ThemeProvider>
      <TanStackRouterDevtools position="bottom-left" />
      <ReactQueryDevtools buttonPosition="bottom-right" position="bottom" />
    </NuqsAdapter>
  );
}
