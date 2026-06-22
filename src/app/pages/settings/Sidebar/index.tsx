// Local Imports
import { SidebarPanel } from "./SidebarPanel";
import { MainPanel } from "@/app/layouts/MainLayout/Sidebar/MainPanel";
import { baseNavigation } from "@/app/navigation/baseNavigation";

// ----------------------------------------------------------------------

export function Sidebar() {
  return (
    <>
      <MainPanel nav={baseNavigation} activeSegmentPath="/settings" />
      <SidebarPanel />
    </>
  );
}
