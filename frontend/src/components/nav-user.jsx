import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import axios from "axios";
import {
  EllipsisVerticalIcon,
  LogOutIcon,
  UserPenIcon,
  User,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setActiveComponent } from "@/Feature/Navigation/navSlice";

export function NavUser({ user: propUser }) {
  const { isMobile } = useSidebar();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [userProfile, setUserProfile] = useState({
    fullname: "",
    email: "",
    picture: "",
    position: "",
  });

  useEffect(() => {
    const handleuserprfl = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;

      let userId = "";
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        userId = payload?.user?.id || payload?.id || payload?._id;
      } catch (e) {
        console.error("Token parse error", e);
      }

      if (userId) {
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_FRONTENDHOST}/user_api/user/${userId}`,
            {
              headers: {
                GET_USR_API: import.meta.env.VITE_GET_USR_API,
                Authorization: `Bearer ${token}`,
              },
            },
          );
          if (res.status === 200 && res.data) {
            setUserProfile({
              fullname: res.data.fullname || "",
              email: res.data.email || "",
              picture: res.data.picture || "",
              position: res.data.position || "",
            });
          }
        } catch (err) {
          console.error("Error fetching user profile", err);
        }
      }
    };

    handleuserprfl();
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = sessionStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_FRONTENDHOST}/user_api/logout_user`,
        {},
        {
          headers: {
            get_lguser_api: import.meta.env.VITE_GET_LGUSER_API,
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        },
      );
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      sessionStorage.removeItem("token");
      setLoading(false);
      navigate("/login");
    }
  };

  const getAvatarUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http") || path.startsWith("data:")) return path;
    const baseUrl = import.meta.env.VITE_FRONTENDHOST.replace("/nfd_api", "");
    return `${baseUrl}/Media/UserPictures/${path.startsWith("/") ? path.slice(1) : path}`;
  };

  const initial = getAvatarUrl(userProfile.picture);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-auto py-2"
            >
              <Avatar className="h-8 w-8 rounded-lg grayscale">
                {initial ? (
                  <AvatarImage
                    src={initial}
                    alt={userProfile.fullname}
                    className="object-cover"
                  />
                ) : null}
                <AvatarFallback className="rounded-lg bg-slate-800">
                  <User className="size-4 text-slate-400" />
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-bold">
                  {userProfile.fullname || "User"}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {userProfile.position || "Loading..."}
                </span>
              </div>
              <EllipsisVerticalIcon className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-3 px-2 py-2 text-left text-sm">
                <Avatar className="h-10 w-10 rounded-lg">
                  <AvatarImage src={initial} alt={userProfile.fullname} />
                  <AvatarFallback className="rounded-lg bg-slate-800">
                    <User className="size-5 text-slate-400" />
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {userProfile.fullname}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {userProfile.email}
                  </span>
                  <span className="truncate text-xs font-medium mt-0.5">
                    {userProfile.position}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => dispatch(setActiveComponent("Update Profile"))}
              className="cursor-pointer"
            >
              <UserPenIcon className="mr-2 size-4" />
              Update Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={loading}
              className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600"
            >
              <LogOutIcon className="mr-2 size-4" />
              {loading ? "Logging out..." : "Log out"}
            </DropdownMenuItem>
            {error && <p className="text-xs text-red-500 px-2 py-1">{error}</p>}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
