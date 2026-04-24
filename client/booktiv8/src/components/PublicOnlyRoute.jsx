import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

function PublicOnlyRoute() {
  const token = useSelector((state) => state.auth.token);

  if (token) {
    return <Navigate to="/mybooks" replace />;
  }

  return <Outlet />;
}

export default PublicOnlyRoute;
