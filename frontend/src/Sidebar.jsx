import React from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  LogOut,
  Wallet,
  LogIn,
  Sun,
  Moon,
  User,
  CreativeCommonsIcon,
  ChevronRight,
  Settings,
  MoreHorizontal,
  icons,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import path from "path";
// import { title } from "process";
// import Profile from "./Profile";
// import path from "path";
// import { title } from "process";

export function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const menuItems = [
    // { title: "Login", icon: LogIn, path: "/login" },
    // { title: "Signup", icon: User, path: "/signup" },
    { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { title: "Transactions", icon: ArrowLeftRight, path: "/transaction" },
    { title: "UserManagment", icon: CreativeCommonsIcon, path: "/UserManagment" },
    { title: "Account", icon:CreativeCommonsIcon, path:"/AccountManagment"},
    { title: "UserAccount", icon:CreativeCommonsIcon , path:"/UserAccount"},
    { title: "UserTransaction", icon:CreativeCommonsIcon , path:"/UserTransaction"},
  
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-sidebar">
      <SidebarHeader >
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="hover:bg-transparent">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Wallet className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold text-sidebar-foreground">
                  BankApp
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  Enterprise
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    onClick={() => navigate(item.path)}
                    isActive={location.pathname === item.path}
                    className="transition-all duration-200"
                  >
                    <item.icon className="size-5" />
                    <span>{item.title}</span>
                    {location.pathname === item.path && (
                      <ChevronRight className="ml-auto size-4 opacity-50" />
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          {/* Theme Toggle */}
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? (
                <Moon className="size-5" />
              ) : (
                <Sun className="size-5" />
              )}
              <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
            >
              <LogOut className="size-5" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export default AppSidebar;
