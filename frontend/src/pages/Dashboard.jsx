import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import RegisterUsr from "./RegisterUsr";
import { useSelector } from "react-redux";
import CreatePermcategory from "./CreatePermcategory";
import Creategroup from "./Creategroup";
import CreatePermission from "./CreatePermission";
import UpdateProfile from "./UpdateProfile";
import { Route, Routes } from "react-router-dom";
import DashboardContent from "./Dashboard/DashboardContent";
import Constructions from "./Constructions/Constructions";
import Constructionlevel from "./Constructionlevel/Constructionlevel";
import Group from "./Group/Group";
import Permissioncate from "./Permissioncate/Permissioncate";
import PermissioncatDetail from "./Permissioncate/PermissioncatDetail";
import Auditlog from "./AuditLog/Auditlog";
import Users from "./Users/Users";
import Permission from "./Permissions/Permission";

export default function Dashboard() {
  const activeComponent = useSelector(
    (state) => state.navigation.activeComponent,
  );

  const renderContent = () => {
    switch (activeComponent) {
      case "Register user":
        return <RegisterUsr />;
      case "Permission Category":
        return <CreatePermcategory />;
      case "Create Group":
        return <Creategroup />;
      case "Create Permission":
        return <CreatePermission />;
      case "Update Profile":
        return <UpdateProfile />;
      default:
        return (
          <div className="p-4 flex items-center justify-center h-full text-muted-foreground">
            Select an item from the sidebar
          </div>
        );
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col h-screen overflow-hidden">
        <SiteHeader />
        <Routes>
          <Route path="/" element={<DashboardContent />} />
          <Route path="/construction" element={<Constructions />} />
          <Route path="/constructionlevel" element={<Constructionlevel />} />
          <Route path="/group" element={<Group />} />
          <Route path="/perm_category" element={<Permissioncate />} />
          <Route path="/perm_category/:id" element={<PermissioncatDetail />} />
          <Route path="/user" element={<Users />} />
          <Route path="/auditlog" element={<Auditlog />} />
          <Route path="/permissions" element={<Permission />} />
          {/* <Route path="/constructionlevel" element={<ConstructionLevel />} />
          <Route path="/group" element={<Group />} />
          <Route path="/perm_category" element={<PermCategory />} />
          <Route path="/permissins" element={<Permissons />} />
          <Route path="/user" element={<User />} />
          <Route path="/audit_log" element={<AuditLog />} /> */}
        </Routes>
        {/* <main className="flex-1 overflow-auto bg-background">
          {renderContent()}
        </main> */}
      </SidebarInset>
    </SidebarProvider>
  );
}
