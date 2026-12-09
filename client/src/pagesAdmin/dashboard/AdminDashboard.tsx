import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FolderTree,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import ActivityStats from "@/components/admin/components/ActivityStats";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  GET_ALL_CATEGORIES,
  GET_ALL_PRODUCTS,
  GET_ALL_USERS,
} from "@/app/api";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({
    totalProducts: 0,
    activeProducts: 0,
    totalCategories: 0,
    totalUsers: 0,
  });

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const [productsRes, categoriesRes, usersRes] = await Promise.allSettled([
          axios.get(`${GET_ALL_PRODUCTS}?limit=1`, { withCredentials: true }),
          axios.get(`${GET_ALL_CATEGORIES}?limit=1`, { withCredentials: true }),
          axios.get(`${GET_ALL_USERS}?limit=1`, { withCredentials: true }),
        ]);

        setCounts({
          totalProducts:
            productsRes.status === "fulfilled"
              ? productsRes.value?.data?.stats?.totalProducts ??
                productsRes.value?.data?.pagination?.total ??
                0
              : 0,
          activeProducts:
            productsRes.status === "fulfilled"
              ? productsRes.value?.data?.stats?.activeProducts ?? 0
              : 0,
          totalCategories:
            categoriesRes.status === "fulfilled"
              ? categoriesRes.value?.data?.pagination?.total ?? 0
              : 0,
          totalUsers:
            usersRes.status === "fulfilled"
              ? usersRes.value?.data?.stats?.totalUsers ??
                usersRes.value?.data?.pagination?.total ??
                0
              : 0,
        });
      } catch (error) {
        console.error("AdminDashboard fetchSummary error:", error);
      }
    };

    fetchSummary();
  }, []);

  const stats = [
    {
      title: "Total Products",
      value: counts.totalProducts,
      subtitle: `${counts.activeProducts} currently active`,
      badgeText: "Catalog",
      badgeIcon: Package,
      badgeColorClass: "text-green-600 bg-green-50",
      backgroundIcon: Package,
      titleColor: "!text-green-600 font-bold",
    },
    {
      title: "Categories",
      value: counts.totalCategories,
      subtitle: "Active & inactive categories",
      badgeText: "Taxonomy",
      badgeIcon: FolderTree,
      badgeColorClass: "text-blue-700 bg-blue-50",
      backgroundIcon: FolderTree,
    },
    {
      title: "Total Users",
      value: counts.totalUsers,
      subtitle: "Registered accounts",
      badgeText: "Accounts",
      badgeIcon: Users,
      badgeColorClass: "text-purple-700 bg-purple-50",
      backgroundIcon: Users,
    },
  ];

  const quickActions = [
    {
      title: "Manage Products",
      description: "View, filter, edit, or delete nursery inventory.",
      icon: ShoppingBag,
      actionLabel: "Open Products",
      to: "/admin/products",
    },
    {
      title: "Add New Product",
      description: "Upload up to 5 images and add plant care details.",
      icon: Plus,
      actionLabel: "Create Product",
      to: "/admin/products/add-product",
    },
    {
      title: "Manage Categories",
      description: "Organize plants, seeds, pots, and parent categories.",
      icon: FolderTree,
      actionLabel: "Open Categories",
      to: "/admin/categories",
    },
    {
      title: "Manage Users",
      description: "Control customer, seller, delivery, and admin roles.",
      icon: Users,
      actionLabel: "Open Users",
      to: "/admin/users",
    },
    {
      title: "Add New User",
      description: "Provision a new account with specific permissions.",
      icon: Plus,
      actionLabel: "Create User",
      to: "/admin/users/add-user",
    },
    {
      title: "View Storefront",
      description: "Preview the customer-facing shop and product pages.",
      icon: Store,
      actionLabel: "Go to Store",
      to: "/",
    },
  ];

  return (
    <>
      <PageBreadcrumb items={[{ label: "Dashboard" }]} />

      <div className="p-6 space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-600">
              Overview of nursery products, categories, and users.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/admin/users/add-user")}
            >
              <Plus className="mr-1 h-4 w-4" /> Add User
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => navigate("/admin/products/add-product")}
            >
              <Plus className="mr-1 h-4 w-4" /> Add Product
            </Button>
          </div>
        </div>

        <ActivityStats stats={stats} />

        <div>
          <h2 className="text-lg font-semibold mb-3">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.to}
                  className="p-5 flex flex-col justify-between gap-4 hover:border-green-300 transition"
                >
                  <div className="space-y-2">
                    <div className="h-10 w-10 rounded-lg bg-green-100 text-green-700 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-base">{item.title}</h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate(item.to)}
                  >
                    {item.actionLabel}
                  </Button>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
