import * as React from "react";
import { useEffect, useState } from "react";
import axios from "axios";

import { NavMain } from "@/components/nav-main";

import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  LayoutDashboardIcon,
  ListIcon,
  ChartBarIcon,
  CameraIcon,
  FileTextIcon,
  Settings2Icon,
  CircleHelpIcon,
  SearchIcon,
  Loader,
  Construction,
  Hammer,
  Users,
  ChartBarStacked,
  UserKey,
  CircleUser,
  ClipboardClock,
  LayoutDashboard,
} from "lucide-react";

export function AppSidebar({ ...props }) {
  const [userData, setUserData] = useState({ name: "", email: "", avatar: "" });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = sessionStorage.getItem("token");
        if (!token) return;

        let userId = "";
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          userId = payload?.user?.id || payload?.id || payload?._id;
        } catch (e) {
          console.error("Could not parse token", e);
        }

        if (userId) {
          const res = await axios.get(
            `${import.meta.env.VITE_FRONTENDHOST}/user_api/user/${userId}`,
            {
              headers: {
                GET_USR_API: import.meta.env.VITE_GET_USR_API,
                Authorization: `Bearer ${token}`,
              },
            },
          );
          setUserData({
            name: res.data.fullname,
            email: res.data.email,
            avatar: res.data.picture || "",
          });
        }
      } catch (err) {
        console.error("Error fetching user data", err);
      }
    };
    fetchUserData();
  }, []);

  const data = {
    user: userData,
    navMain: [
      {
        title: "Dashboard",
        url: "/",
        icon: <LayoutDashboard />,
      },
      {
        title: "Construction (contractors)",
        url: "/construction",
        icon: <Construction />,
      },
      {
        title: "Construction Level",
        url: "/constructionlevel",
        icon: <Hammer />,
      },
      {
        title: "Group",
        url: "/group",
        icon: <Users />,
      },
      {
        title: "Permission category",
        url: "/perm_category",
        icon: <ChartBarStacked />,
      },
      {
        title: "Permissions",
        url: "/permissions",
        icon: <UserKey />,
      },
      {
        title: "Users",
        url: "/user",
        icon: <CircleUser />,
      },
      {
        title: "Audit log",
        url: "/audit_log",
        icon: <ClipboardClock />,
      },
    ],
    navClouds: [
      {
        title: "Capture",
        icon: <CameraIcon />,
        isActive: true,
        url: "#",
        items: [
          {
            title: "Active Proposals",
            url: "#",
          },
          {
            title: "Archived",
            url: "#",
          },
        ],
      },
      {
        title: "Proposal",
        icon: <FileTextIcon />,
        url: "#",
        items: [
          {
            title: "Active Proposals",
            url: "#",
          },
          {
            title: "Archived",
            url: "#",
          },
        ],
      },
      {
        title: "Prompts",
        icon: <FileTextIcon />,
        url: "#",
        items: [
          {
            title: "Active Proposals",
            url: "#",
          },
          {
            title: "Archived",
            url: "#",
          },
        ],
      },
    ],
    navSecondary: [
      {
        title: "Settings",
        url: "#",
        icon: <Settings2Icon />,
      },
      {
        title: "Get Help",
        url: "#",
        icon: <CircleHelpIcon />,
      },
      {
        title: "Search",
        url: "#",
        icon: <SearchIcon />,
      },
    ],
  };

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="border-b">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2">
              <h2 className="font-bold bg-blue-600 text-lg text-white p-2 rounded-md tracking-tight">
                CR
              </h2>
              <span className="text-sm font-bold text-blue-600">
                Contractor Registration
              </span>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
