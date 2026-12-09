import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Package,
  Pencil,
  Plus,
  Trash,
} from "lucide-react";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import ActivityStats from "@/components/admin/components/ActivityStats";
import {
  DataTable,
  type Column,
  type RowAction,
} from "@/components/admin/layout/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import GlobalSearch from "@/components/GlobalSearch";
import GlobalSelect, { type GlobalSelectOption } from "@/components/GlobalSelect";
import ConfirmModal from "@/components/ConfirmModal";
import {
  BULK_INACTIVE_PRODUCTS,
  DELETE_PRODUCT,
  GET_ALL_CATEGORIES,
  GET_ALL_PRODUCTS,
} from "@/app/api";
import { useAlert } from "@/context/alert-context";
import { useCatchError } from "@/hooks/useCatchError";

export type ProductImage = {
  id: number;
  image_url: string;
  public_id: string;
  is_primary: boolean;
  alt_text: string;
};

export type Product = {
  id: number;
  category_id: number;
  name: string;
  scientific_name?: string | null;
  slug: string;
  description: string;
  price: string | number;
  discounted_price?: string | number | null;
  stock_quantity: number;
  type: "plant" | "seed" | "pot" | "fertilizer";
  size: "small" | "medium" | "large";
  difficulty_level: "easy" | "medium" | "hard";
  status: "active" | "inactive" | "deleted";
  Category?: {
    id: number;
    name: string;
    slug: string;
  } | null;
  images?: ProductImage[];
};

const statusOptions: GlobalSelectOption[] = [
  { label: "All Status", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const typeOptions: GlobalSelectOption[] = [
  { label: "All Types", value: "all" },
  { label: "Plant", value: "plant" },
  { label: "Seed", value: "seed" },
  { label: "Pot", value: "pot" },
  { label: "Fertilizer", value: "fertilizer" },
];

export default function Products() {
  const navigate = useNavigate();
  const { showAlert } = useAlert();
  const handleError = useCatchError();

  const [productsData, setProductsData] = useState<Product[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryOptions, setCategoryOptions] = useState<GlobalSelectOption[]>([
    { label: "All Categories", value: "all" },
  ]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [inactiveIds, setInactiveIds] = useState<number[]>([]);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${GET_ALL_CATEGORIES}?limit=100`);
        const list = res?.data?.data ?? [];
        setCategoryOptions([
          { label: "All Categories", value: "all" },
          ...list.map((c: { id: number; name: string }) => ({
            label: c.name,
            value: String(c.id),
          })),
        ]);
      } catch (error) {
        console.error("fetchCategories error:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams({
          search: searchValue,
          category_id: categoryFilter,
          status: statusFilter,
          type: typeFilter,
          page: String(pagination.page),
          limit: String(pagination.limit),
        });
        const response = await axios.get(`${GET_ALL_PRODUCTS}?${params.toString()}`, {
          withCredentials: true,
        });

        setProductsData(response?.data?.data ?? []);
        if (response?.data?.stats) {
          setStats(response.data.stats);
        }
        if (response?.data?.pagination) {
          setPagination((prev) => ({
            ...prev,
            total: response.data.pagination.total,
            totalPages: response.data.pagination.totalPages,
          }));
        }
      } catch (error) {
        console.error("fetchProducts error:", error);
      }
    };
    fetchProducts();
  }, [
    searchValue,
    categoryFilter,
    statusFilter,
    typeFilter,
    pagination.page,
    pagination.limit,
    refreshTick,
  ]);

  const toggleRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (productsData.length > 0 && selectedIds.length === productsData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(productsData.map((p) => p.id));
    }
  };

  const handleSearch = useCallback((value: string) => {
    setSearchValue((prev) => {
      if (prev !== value) {
        setPagination((p) => ({ ...p, page: 1 }));
      }
      return value;
    });
  }, []);

  const handleConfirmAction = async () => {
    try {
      setActionLoading(true);
      if (inactiveIds.length === 0 && deleteId) {
        const res = await axios.delete(`${DELETE_PRODUCT}/${deleteId}`, {
          withCredentials: true,
        });
        showAlert({
          type: "success",
          title: res?.data?.message || "Product deleted successfully",
        });
      } else if (inactiveIds.length > 0) {
        const res = await axios.post(
          BULK_INACTIVE_PRODUCTS,
          { ids: inactiveIds },
          { withCredentials: true }
        );
        showAlert({
          type: "success",
          title: res?.data?.message || "Selected products marked inactive",
        });
      }

      setSelectedIds([]);
      setConfirmOpen(false);
      setInactiveIds([]);
      setDeleteId(null);
      setRefreshTick((t) => t + 1);
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(false);
    }
  };

  const columns: Column<Product>[] = [
    {
      key: "id",
      header: (
        <Checkbox
          checked={
            productsData.length > 0 &&
            selectedIds.length === productsData.length
          }
          onCheckedChange={toggleAll}
          aria-label="Select all"
        />
      ),
      render: (row) => (
        <Checkbox
          checked={selectedIds.includes(row.id)}
          onCheckedChange={() => toggleRow(row.id)}
          aria-label={`Select ${row.name}`}
        />
      ),
    },
    {
      key: "name",
      header: "Product",
      render: (row) => {
        const primaryImg =
          row.images?.find((img) => img.is_primary)?.image_url ||
          row.images?.[0]?.image_url ||
          "/house-plant.jpg";
        return (
          <div className="flex items-center gap-3">
            <img
              src={primaryImg}
              alt={row.name}
              className="h-10 w-10 rounded-lg object-cover border"
            />
            <div>
              <p className="font-medium">{row.name}</p>
              {row.scientific_name && (
                <p className="text-xs italic text-muted-foreground">
                  {row.scientific_name}
                </p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "Category",
      header: "Category",
      render: (row) =>
        row.Category?.name ?? (
          <span className="italic text-muted-foreground">Uncategorized</span>
        ),
    },
    {
      key: "type",
      header: "Type / Size",
      render: (row) => (
        <div className="flex items-center gap-1 capitalize">
          <Badge variant="outline">{row.type}</Badge>
          <span className="text-xs text-muted-foreground">({row.size})</span>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (row) => {
        const price = Number(row.price).toFixed(2);
        const discounted =
          row.discounted_price !== null && row.discounted_price !== undefined
            ? Number(row.discounted_price).toFixed(2)
            : null;
        return (
          <div>
            {discounted ? (
              <>
                <span className="font-semibold text-green-700">${discounted}</span>{" "}
                <span className="text-xs line-through text-muted-foreground">
                  ${price}
                </span>
              </>
            ) : (
              <span className="font-semibold">${price}</span>
            )}
          </div>
        );
      },
    },
    {
      key: "stock_quantity",
      header: "Stock",
      render: (row) => (
        <Badge
          variant={row.stock_quantity > 5 ? "secondary" : "destructive"}
        >
          {row.stock_quantity === 0
            ? "Out of Stock"
            : `${row.stock_quantity} left`}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge
          variant={row.status === "active" ? "default" : "secondary"}
          className="capitalize"
        >
          {row.status}
        </Badge>
      ),
    },
  ];

  const actions: RowAction<Product>[] = [
    {
      label: "View",
      icon: Eye,
      onClick: (row) => navigate(`/product-detail/${row.id}`),
    },
    {
      label: "Edit",
      icon: Pencil,
      onClick: (row) => navigate(`/admin/products/update-product/${row.id}`),
    },
    {
      label: "Delete",
      icon: Trash,
      colorClass: "text-red-600",
      onClick: (row) => {
        setDeleteId(row.id);
        setInactiveIds([]);
        setConfirmOpen(true);
      },
    },
  ];

  const statsData = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      subtitle: "All catalog items",
      badgeText: "Catalog",
      badgeIcon: Package,
      badgeColorClass: "text-green-600 bg-green-50",
      backgroundIcon: Package,
      titleColor: "!text-green-600 font-bold",
    },
    {
      title: "Active Products",
      value: stats.activeProducts,
      subtitle: "Visible in storefront",
      badgeText: "Live",
      badgeIcon: CheckCircle2,
      badgeColorClass: "text-blue-700 bg-blue-50",
      backgroundIcon: CheckCircle2,
    },
    {
      title: "Low / Out of Stock",
      value: stats.lowStockProducts,
      subtitle: "5 or fewer units remaining",
      badgeText: "Restock",
      badgeIcon: AlertTriangle,
      badgeColorClass: "text-orange-600 bg-orange-50",
      backgroundIcon: AlertTriangle,
    },
  ];

  return (
    <>
      <PageBreadcrumb
        items={[
          { label: "Dashboard", href: "/admin" },
          { label: "Products" },
        ]}
      />

      <div className="p-6 space-y-4">
        {/* HEADER */}
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold">Products</h1>
            <p className="text-gray-600">
              Manage nursery products, pricing, inventory, and plant care details.
            </p>
          </div>
          <Button
            className="bg-green-600 hover:bg-green-700"
            onClick={() => navigate("/admin/products/add-product")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>

        <ActivityStats stats={statsData} />

        {/* FILTER BAR */}
        <div className="flex flex-wrap justify-between items-center gap-3 p-3 bg-white rounded-md shadow-sm">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <GlobalSearch
              value={searchValue}
              onChange={handleSearch}
              placeholder="Search products..."
              className="!max-w-xs"
            />

            <GlobalSelect
              value={categoryFilter}
              onChange={(val) => {
                setCategoryFilter(val);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              options={categoryOptions}
              placeholder="Category"
              className="bg-white w-44"
            />

            <GlobalSelect
              value={typeFilter}
              onChange={(val) => {
                setTypeFilter(val);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              options={typeOptions}
              placeholder="Type"
              className="bg-white w-36"
            />

            <GlobalSelect
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              options={statusOptions}
              placeholder="Status"
              className="bg-white w-36"
            />
          </div>

          <Button
            variant="destructive"
            disabled={selectedIds.length === 0}
            onClick={() => {
              setInactiveIds(selectedIds);
              setDeleteId(null);
              setConfirmOpen(true);
            }}
          >
            Inactive Selected ({selectedIds.length})
          </Button>
        </div>

        <DataTable
          columns={columns}
          data={productsData}
          actions={actions}
          pagination={{
            page: pagination.page,
            pageSize: pagination.limit,
            total: pagination.total,
            onPageChange: (page) => setPagination((prev) => ({ ...prev, page })),
            onPageSizeChange: (size) =>
              setPagination((prev) => ({ ...prev, limit: size, page: 1 })),
            pageSizeOptions: [5, 10, 25, 50],
          }}
        />

        <ConfirmModal
          open={confirmOpen}
          title={inactiveIds.length ? "Inactive Products" : "Delete Product"}
          description={
            inactiveIds.length
              ? `Are you sure you want to mark ${inactiveIds.length} selected product(s) as inactive?`
              : "Are you sure you want to permanently delete this product? This action cannot be undone."
          }
          confirmText={inactiveIds.length ? "Mark Inactive" : "Delete"}
          loading={actionLoading}
          onConfirm={handleConfirmAction}
          onCancel={() => {
            setConfirmOpen(false);
            setInactiveIds([]);
            setDeleteId(null);
          }}
        />
      </div>
    </>
  );
}
