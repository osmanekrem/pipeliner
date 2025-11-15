import { useNavigate } from "@tanstack/react-router";
import { ChevronRight, KeyIcon, PlayIcon, WorkflowIcon } from "lucide-react";
import React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Logo from "../logo";
import { AppUserMenu } from "./app-user-menu";

type MenuItem = {
  title: string;
  url: string;
  icon?: React.ElementType;
  items?: Array<{
    title: string;
    url: string;
  }>;
};

function SidebarMenuList({ items }: { items: MenuItem[] }) {
  const [openIndexes, setOpenIndexes] = React.useState<number[]>([]);
  const navigate = useNavigate();
  const handleToggle = (idx: number) => {
    setOpenIndexes((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };
  return (
    <SidebarMenu>
      {items.map((item, idx) => (
        <React.Fragment key={item.title}>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                if (item.items) {
                  handleToggle(idx);
                } else {
                  navigate({ to: item.url });
                }
              }}
              tooltip={item.title}
            >
              {item.icon && <item.icon />}
              <span>{item.title}</span>
              {item.items && (
                <ChevronRight
                  className={`ml-auto transition-transform duration-200 ${openIndexes.includes(idx) ? "rotate-90" : ""}`}
                />
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
          {item.items && openIndexes.includes(idx) && (
            <ul
              className="mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-sidebar-border border-l px-2.5 py-0.5 group-data-[collapsible=icon]:hidden"
              data-sidebar="menu-sub"
              data-slot="sidebar-menu-sub"
            >
              {item.items.map((subItem) => (
                <li
                  className="group/menu-sub-item relative"
                  data-sidebar="menu-sub-item"
                  data-slot="sidebar-menu-sub-item"
                  key={subItem.title}
                >
                  <a
                    className="-translate-x-px flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground text-sm outline-hidden ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground"
                    data-active="false"
                    data-sidebar="menu-sub-button"
                    data-size="md"
                    data-slot="sidebar-menu-sub-button"
                    href={subItem.url}
                  >
                    <span>{subItem.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </React.Fragment>
      ))}
    </SidebarMenu>
  );
}

export function AppSidebar() {
  const menuItems: MenuItem[] = [
    { title: "Pipelines", url: "/pipelines", icon: WorkflowIcon },
    { title: "Credentials", url: "/credentials", icon: KeyIcon },
    { title: "Executions", url: "/executions", icon: PlayIcon },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-5">
        <Logo />
      </SidebarHeader>
      <SidebarContent className="px-5">
        <SidebarMenuList items={menuItems} />
      </SidebarContent>
      <SidebarFooter>
        <AppUserMenu />
      </SidebarFooter>
    </Sidebar>
  );
}
