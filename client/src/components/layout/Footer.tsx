import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <img
                src="/main-logo.png"
                alt="GreenThumb Logo"
                className="h-16 w-28 object-contain"
              />
            </Link>

            <p className="text-gray-600 text-sm max-w-xs">
              Bringing the serenity of nature into your home with sustainably
              grown plants and eco-friendly accessories.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-semibold mb-4">Shop</h4>
            <ul className="space-y-3 text-gray-600 text-sm">
              <li>
                <Link to="/shop" className="hover:text-green-600">
                  All Plants
                </Link>
              </li>
              <li>
                <Link to="/shop?type=plant" className="hover:text-green-600">
                  Indoor & Outdoor Plants
                </Link>
              </li>
              <li>
                <Link to="/shop?type=pot" className="hover:text-green-600">
                  Pots & Planters
                </Link>
              </li>
              <li>
                <Link to="/shop?type=seed" className="hover:text-green-600">
                  Seeds & Fertilizers
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-semibold mb-4">Account</h4>
            <ul className="space-y-3 text-gray-600 text-sm">
              <li>
                <Link to="/profile" className="hover:text-green-600">
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="hover:text-green-600">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-green-600">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-green-600">
                  Login / Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Orders & Cart */}
          <div>
            <h4 className="font-semibold mb-4">Shopping</h4>
            <ul className="space-y-3 text-gray-600 text-sm">
              <li>
                <Link to="/shopping-cart" className="hover:text-green-600">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-green-600">
                  Checkout
                </Link>
              </li>
              <li>
                <Link to="/track-orders" className="hover:text-green-600">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-green-600">
                  Home
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="my-10 border-t" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500 gap-4">
          <div>© 2026 GreenThumb Nursery. All rights reserved.</div>
          <div className="flex gap-6">
            <Link to="/shop" className="hover:text-green-600">
              Browse Catalog
            </Link>
            <Link to="/track-orders" className="hover:text-green-600">
              Order Status
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
