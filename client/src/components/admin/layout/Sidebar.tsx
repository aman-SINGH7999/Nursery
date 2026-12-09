import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiFolder,
  FiGrid,
  FiHome,
  FiLogOut,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";
import { LOGOUT_API } from "@/app/api";
import { logout } from "@/redux/reducers/auth.reducers";
import { useAppDispatch } from "@/redux/store/hooks";
import { useAlert } from "@/context/alert-context";
import { useCatchError } from "@/hooks/useCatchError";

interface SidebarProps {
  onNavigate?: () => void;
  className?: string;
}

export default function Sidebar({ onNavigate, className = "" }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showAlert } = useAlert();
  const handleError = useCatchError();

  const menu = [
    { name: "Dashboard", path: "/admin", icon: <FiGrid />, exact: true },
    { name: "Products", path: "/admin/products", icon: <FiShoppingBag /> },
    { name: "Categories", path: "/admin/categories", icon: <FiFolder /> },
    { name: "Users", path: "/admin/users", icon: <FiUsers /> },
  ];

  const isActive = (path: string, exact = false) => {
    if (exact) return location.pathname === path;
    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  const handleLogout = async () => {
    try {
      await axios.post(LOGOUT_API, {}, { withCredentials: true });
      dispatch(logout());
      showAlert({ type: "success", title: "Logged out successfully." });
      onNavigate?.();
      navigate("/auth");
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <aside
      className={`w-64 bg-white h-full border-r flex flex-col justify-between ${className}`}
    >
      <div>
        <Link
          to="/admin"
          onClick={onNavigate}
          className="px-6 py-6 flex items-center gap-3"
        >
          <img
            src="/main-logo.png"
            alt="GreenSprout"
            className="h-10 w-10 rounded-lg object-cover border"
          />
          <h1 className="text-lg font-semibold">GreenSprout</h1>
        </Link>

        <nav className="px-3 mt-4 space-y-1">
          {menu.map((item) => {
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onNavigate}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] transition ${
                  active
                    ? "bg-green-100 text-green-700 font-medium"
                    : "hover:bg-gray-100 text-gray-700"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="px-4 mb-6 space-y-1">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 text-gray-700 w-full"
        >
          <FiHome className="text-xl" />
          Back to Store
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-red-600 rounded-xl hover:bg-red-50 w-full"
        >
          <FiLogOut className="text-xl" />
          Logout
        </button>
      </div>
    </aside>
  );
}
