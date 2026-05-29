import { Outlet, Navigate } from "react-router";
import AppNavbar from "../components/AppNavbar";
import { useSelector } from "react-redux";

function AppLayout() {

  const token = useSelector((state) => state.auth.token);

  if (!token) {
    return <Navigate to="/login" replace />;
  }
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
