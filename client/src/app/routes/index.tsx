import { createBrowserRouter } from "react-router-dom";
import Auth from "@/pages/auth/Auth";
import App from "@/App";
import Home from "@/pages/home/Home";
import Shop from "@/pages/shop/Shop";
import ProductDetail from "@/pages/productDetails/ProductDetail";
import ShoppingCart from "@/pages/shoppingCart/ShoppingCart";
import MyOrders from "@/pages/myOrders/MyOrders";
import Wishlist from "@/pages/wishlist/Wishlist";
import Checkout from "@/pages/checkout/Checkout";
import NotFound404 from "@/components/layout/NotFound404";
import TrackOrders from "@/pages/trackOrders/TrackOrders";
import Profile from "@/pages/profile/Profile";
import AdminApp from "@/AdminApp";
import AdminDashboard from "@/pagesAdmin/dashboard/AdminDashboard";
import Products from "@/pagesAdmin/products/Products";
import AddNewProduct from "@/pagesAdmin/products/addNewProduct/AddNewProduct";
import AddNewUser from "@/pagesAdmin/users/addNewUser/AddNewUser";
import UsersList from "@/pagesAdmin/users/UsersList";
import CategoryManager from "@/pagesAdmin/categoryManager/CategoryManager";
import AddNewCategory from "@/pagesAdmin/categoryManager/addNewCategory";
import ProtectedAdminRoute from "@/components/ProtectedAdminRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "home",
        element: <Home />,
      },
      {
        path: "shop",
        element: <Shop />,
      },
      {
        path: "product-detail",
        element: <ProductDetail />,
      },
      {
        path: "product-detail/:id",
        element: <ProductDetail />,
      },
      {
        path: "shopping-cart",
        element: <ShoppingCart />,
      },
      {
        path: "my-orders",
        element: <MyOrders />,
      },
      {
        path: "wishlist",
        element: <Wishlist />,
      },
      {
        path: "checkout",
        element: <Checkout />,
      },
      {
        path: "track-orders",
        element: <TrackOrders />,
      },
      {
        path: "track-orders/:id",
        element: <TrackOrders />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "*",
        element: <NotFound404 />,
      },
    ],
  },
  {
    path: "/admin",
    element: <ProtectedAdminRoute allowedRoles={["admin", "master_admin"]} />,
    children: [
      {
        element: <AdminApp />,
        children: [
          {
            index: true,
            element: <AdminDashboard />,
          },
          {
            path: "products",
            element: <Products />,
          },
          {
            path: "products/add-product",
            element: <AddNewProduct />,
          },
          {
            path: "products/update-product/:id",
            element: <AddNewProduct />,
          },
          {
            path: "users",
            element: <UsersList />,
          },
          {
            path: "users/add-user",
            element: <AddNewUser />,
          },
          {
            path: "users/update-user/:id",
            element: <AddNewUser />,
          },
          {
            path: "categories",
            element: <CategoryManager />,
          },
          {
            path: "categories/add-category",
            element: <AddNewCategory />,
          },
          {
            path: "categories/update-category/:id",
            element: <AddNewCategory />,
          },
          {
            path: "*",
            element: <NotFound404 />,
          },
        ],
      },
    ],
  },
  {
    path: "/auth",
    element: <Auth />,
  },
]);
