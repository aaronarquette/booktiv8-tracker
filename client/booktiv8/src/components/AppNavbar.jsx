import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/slices/authSlice";

function AppNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const navClass = ({ isActive }) =>
    `btn btn-sm ${isActive ? "btn-primary" : "btn-ghost"}`;

  return (
    <header className="sticky top-0 z-20 border-b border-base-300/60 bg-base-100/85 backdrop-blur">
      <div className="navbar mx-auto max-w-7xl px-4 md:px-8">
        <div className="navbar-start">
          <Link to="/mybooks" className="title-font text-2xl tracking-tight text-primary">
            Booktiv8
          </Link>
        </div>

        <div className="navbar-center hidden gap-2 md:flex">
          <NavLink to="/mybooks" className={navClass}>
            My Books
          </NavLink>
          <NavLink to="/search" className={navClass}>
            Search
          </NavLink>
        </div>

        <div className="navbar-end gap-2">
          <p className="hidden text-sm text-base-content/70 sm:block">
            {user?.username || user?.email || "Reader"}
          </p>
          <button type="button" className="btn btn-sm btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl gap-2 px-4 pb-3 md:hidden md:px-8">
        <NavLink to="/mybooks" className={navClass}>
          My Books
        </NavLink>
        <NavLink to="/search" className={navClass}>
          Search
        </NavLink>
      </div>
    </header>
  );
}

export default AppNavbar;
