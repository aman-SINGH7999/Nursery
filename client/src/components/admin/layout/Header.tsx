import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiBell, FiMenu, FiSearch } from "react-icons/fi";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAppSelector } from "@/redux/store/hooks";
import Sidebar from "./Sidebar";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector((state) => state.auth);
  const [quickQuery, setQuickQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    if (location.pathname.startsWith("/admin/users")) {
      navigate("/admin/users");
    } else if (location.pathname.startsWith("/admin/categories")) {
      navigate("/admin/categories");
    } else {
      navigate("/admin/products");
    }
  };

  const avatarSrc =
    user?.profile_pic && user.profile_pic.startsWith("http")
      ? user.profile_pic
      : undefined;

  return (
    <header className="w-full h-16 bg-white flex items-center justify-between px-4 md:px-6 border-b gap-3">
      <div className="flex items-center gap-3">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <FiMenu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar
              onNavigate={() => setMobileOpen(false)}
              className="border-r-0"
            />
          </SheetContent>
        </Sheet>

        <form
          onSubmit={handleQuickSearch}
          className="hidden sm:flex items-center gap-3 bg-[#ECF2EC] px-4 py-2 rounded-lg w-64 md:w-96"
        >
          <FiSearch className="text-green-700 text-lg" />
          <input
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            className="bg-transparent outline-none text-sm w-full"
            placeholder="Quick search..."
          />
        </form>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <button
          type="button"
          onClick={() => navigate("/admin/products")}
          className="relative p-1"
          title="Products overview"
        >
          <FiBell className="text-green-700 text-xl" />
          <span className="absolute right-0 top-0 h-2.5 w-2.5 bg-green-500 rounded-full" />
        </button>

        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="flex items-center gap-2 text-left hover:opacity-80 transition"
        >
          <Avatar className="h-9 w-9">
            {avatarSrc && <AvatarImage src={avatarSrc} alt={user?.name} />}
            <AvatarFallback>
              {user?.name?.[0]?.toUpperCase() || "A"}
            </AvatarFallback>
          </Avatar>

          <div className="hidden sm:block">
            <p className="text-[15px] font-medium">
              {user?.name || "Admin User"}
            </p>
            <p className="text-xs text-gray-500 -mt-1 capitalize">
              {user?.role ? user.role.replace("_", " ") : "Admin"}
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}
