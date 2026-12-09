import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Package,
  Phone,
  Shield,
  ShoppingCart,
  Truck,
} from "lucide-react";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LOGOUT_API } from "@/app/api";
import { logout } from "@/redux/reducers/auth.reducers";
import { useAppDispatch, useAppSelector } from "@/redux/store/hooks";
import { useAlert } from "@/context/alert-context";
import { useCatchError } from "@/hooks/useCatchError";

export default function Profile() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showAlert } = useAlert();
  const handleError = useCatchError();
  const { user, isLogin } = useAppSelector((state) => state.auth);

  const isAdmin =
    user?.role === "admin" || user?.role === "master_admin";

  const handleLogout = async () => {
    try {
      await axios.post(LOGOUT_API, {}, { withCredentials: true });
      dispatch(logout());
      showAlert({ type: "success", title: "Logged out successfully." });
      navigate("/auth");
    } catch (error) {
      handleError(error);
    }
  };

  const quickLinks = [
    {
      label: "My Orders",
      description: "View your order history and past purchases",
      icon: Package,
      to: "/my-orders",
    },
    {
      label: "Track Orders",
      description: "Check live delivery status of your plants",
      icon: Truck,
      to: "/track-orders",
    },
    {
      label: "Wishlist",
      description: "Browse plants you saved for later",
      icon: Heart,
      to: "/wishlist",
    },
    {
      label: "Shopping Cart",
      description: "Review items ready for checkout",
      icon: ShoppingCart,
      to: "/shopping-cart",
    },
  ];

  return (
    <div>
      <PageBreadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Profile" },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {isLogin && user ? (
          <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                {user.profile_pic && user.profile_pic.startsWith("http") && (
                  <AvatarImage src={user.profile_pic} alt={user.name} />
                )}
                <AvatarFallback className="text-lg bg-green-100 text-green-700">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold">{user.name}</h1>
                  {user.role && (
                    <Badge variant="secondary" className="capitalize">
                      <Shield className="mr-1 h-3 w-3" />
                      {user.role.replace("_", " ")}
                    </Badge>
                  )}
                </div>
                {user.email && (
                  <p className="text-sm text-gray-600 flex items-center gap-1.5">
                    <Mail className="h-4 w-4" /> {user.email}
                  </p>
                )}
                {user.mobile && (
                  <p className="text-sm text-gray-600 flex items-center gap-1.5">
                    <Phone className="h-4 w-4" /> {user.mobile}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isAdmin && (
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => navigate("/admin")}
                >
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Admin Dashboard
                </Button>
              )}
              <Button variant="destructive" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Welcome to GreenThumb</h1>
              <p className="text-gray-600">
                Sign in to view your profile details, saved plants, and orders.
              </p>
            </div>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => navigate("/auth")}
            >
              <LogIn className="mr-2 h-4 w-4" />
              Login / Sign Up
            </Button>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.to}
                onClick={() => navigate(item.to)}
                className="p-5 flex items-center gap-4 cursor-pointer hover:border-green-400 hover:shadow-sm transition"
              >
                <div className="h-11 w-11 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold">{item.label}</h2>
                  <p className="text-sm text-gray-500">{item.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
