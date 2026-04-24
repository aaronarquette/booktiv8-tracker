import { Outlet } from "react-router-dom";
import AppNavbar from "../components/AppNavbar";

function AppLayout() {
  return (
    <div className="library-bg min-h-screen">
      <AppNavbar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 md:px-8">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
