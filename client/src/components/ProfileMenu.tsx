import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  ShoppingCart,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { LOGOUT_API } from "@/app/api";
import { logout } from "@/redux/reducers/auth.reducers";
import { useAppDispatch, useAppSelector } from "@/redux/store/hooks";
import { useAlert } from "@/context/alert-context";
import { useCatchError } from "@/hooks/useCatchError";

export default function ProfileMenu() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showAlert } = useAlert();
  const handleError = useCatchError();
  const { user, isLogin } = useAppSelector((state) => state.auth);

  const isAdmin =
    isLogin && (user?.role === "admin" || user?.role === "master_admin");

  const handleLogout = async () => {
    try {
      await axios.post(LOGOUT_API, {}, { withCredentials: true });
      dispatch(logout());
      showAlert({
        type: "success",
        title: "Logged out successfully.",
      });
      navigate("/auth");
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Account menu">
          <User size={20} />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>
          {isLogin && user ? (
            <div className="truncate">
              <div className="font-semibold truncate">{user.name}</div>
              {user.email && (
                <div className="text-xs font-normal text-muted-foreground truncate">
                  {user.email}
                </div>
              )}
            </div>
          ) : (
            "My Account"
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => navigate("/wishlist")}>
          <Heart className="mr-2 h-4 w-4" />
          Wishlist
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => navigate("/shopping-cart")}>
          <ShoppingCart className="mr-2 h-4 w-4" />
          Shopping Cart
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => navigate("/my-orders")}>
          <Package className="mr-2 h-4 w-4" />
          My Orders
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => navigate("/profile")}>
          <User className="mr-2 h-4 w-4" />
          Profile
        </DropdownMenuItem>

        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/admin")}>
              <LayoutDashboard className="mr-2 h-4 w-4 text-green-600" />
              Admin Dashboard
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />

        {isLogin ? (
          <DropdownMenuItem
            onClick={handleLogout}
            className="text-red-600 focus:text-red-600"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={() => navigate("/auth")}
            className="text-green-600 focus:text-green-600"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Login / Sign Up
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
