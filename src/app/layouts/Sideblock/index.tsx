// Import Dependencies
import { Outlet } from "react-router";

// Local Imports
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { AppFooter } from "@/components/shared/AppFooter";

// ----------------------------------------------------------------------

export default function Sideblock() {
  const hideSidebarRoutes = ["/course-structure"];
  const shouldHideSidebar = hideSidebarRoutes.some((route) =>
    location.pathname.includes(route),
  );
  return (
    <>
      <Header />
      <main
        className={`main-content transition-content grid grid-cols-1 ${shouldHideSidebar ? "no-sidebar" : ""}`}
      >
        <div className={shouldHideSidebar ? "" : "px-(--margin-x) py-6"}>
          <Outlet />
        </div>
        <AppFooter />
      </main>
      {!shouldHideSidebar && <Sidebar />}
    </>
  );
}
