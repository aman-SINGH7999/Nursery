import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Search, ShoppingCart } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ProfileMenu from "../ProfileMenu";

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Home", to: "/", matchPaths: ["/", "/home"] },
    { label: "Shop", to: "/shop", matchPaths: ["/shop", "/product-detail"] },
    { label: "Wishlist", to: "/wishlist", matchPaths: ["/wishlist"] },
    { label: "My Orders", to: "/my-orders", matchPaths: ["/my-orders", "/track-orders"] },
  ];

  const isNavActive = (matchPaths: string[]) =>
    matchPaths.some((p) =>
      p === "/"
        ? location.pathname === "/"
        : location.pathname === p || location.pathname.startsWith(`${p}/`)
    );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <header className="w-full border-b bg-white sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 py-3">
        {/* MOBILE HEADER */}
        <div className="flex items-center justify-between md:hidden">
          {/* Left: Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>

            <SheetContent side="left" className="w-72">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="mb-6 flex items-center gap-2"
              >
                <img
                  src="/main-logo.png"
                  alt="GreenThumb Logo"
                  className="h-9 w-36 object-contain"
                />
              </Link>

              {/* Search */}
              <form onSubmit={handleSearchSubmit} className="relative mb-6">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={18}
                />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search plants..."
                  className="pl-10"
                />
              </form>

              {/* Nav Links */}
              <nav className="flex flex-col gap-3 text-sm font-medium">
                {navItems.map((item) => {
                  const active = isNavActive(item.matchPaths);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={
                        active
                          ? "text-green-600 font-semibold"
                          : "text-muted-foreground hover:text-green-600"
                      }
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>

          {/* Center: Logo */}
          <Link to="/" className="flex items-center">
            <img
              src="/main-logo.png"
              alt="GreenThumb Logo"
              className="h-9 w-36 object-contain"
            />
          </Link>

          {/* Right: Cart & Profile */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate("/shopping-cart")}
              aria-label="Shopping Cart"
            >
              <ShoppingCart size={20} />
            </Button>
            <ProfileMenu />
          </div>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden md:flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/main-logo.png"
              alt="GreenThumb Logo"
              className="h-9 w-28 object-contain"
            />
          </Link>

          {/* Search */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative md:w-[250px] lg:w-[420px] rounded-full"
          >
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={18}
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for plants, pots, or accessories..."
              className="pl-10 rounded-full"
            />
          </form>

          {/* Right Section */}
          <div className="flex items-center gap-3 lg:gap-6">
            <nav className="flex gap-6 text-sm font-medium">
              {navItems.map((item) => {
                const active = isNavActive(item.matchPaths);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={
                      active
                        ? "text-green-600 font-semibold"
                        : "text-muted-foreground hover:text-black"
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate("/shopping-cart")}
              aria-label="Shopping Cart"
            >
              <ShoppingCart size={20} />
              <Badge className="absolute -right-2 -top-2 h-5 w-5 rounded-full p-0 text-xs flex justify-center items-center">
                3
              </Badge>
            </Button>

            {/* Profile */}
            <ProfileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
