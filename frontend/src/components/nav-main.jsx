import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useDispatch } from "react-redux";
import { setActiveComponent } from "@/Feature/Navigation/navSlice";
import { useNavigate } from "react-router-dom";

export function NavMain({ items }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleComponentChange = (componentName) => {
    dispatch(setActiveComponent(componentName));
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        {/* <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton
              tooltip="Quick Create"
              className="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-slate-500 active:bg-primary/90 active:text-slate-500"
              onClick={() => handleComponentChange("Register user")}
            >
              <CirclePlusIcon />
              <span>Users</span>
            </SidebarMenuButton>
            <Button
              size="icon"
              className="size-8 group-data-[collapsible=icon]:opacity-0"
              variant="outline"
            >
              <MailIcon />
              <span className="sr-only">Inbox</span>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu> */}
        <SidebarMenu className="flex flex-col">
          {items.map((item) => (
            <SidebarMenuItem key={item.title} className="p-1 text-gray-600">
              <SidebarMenuButton
                tooltip={item.title}
                onClick={() => {
                  handleComponentChange(item.title);
                  navigate(item.url);
                }}
              >
                {item.icon}
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
