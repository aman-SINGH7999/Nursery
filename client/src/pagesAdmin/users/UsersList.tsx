import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Pencil,
  Plus,
  ShieldAlert,
  Trash,
  UserCheck,
  Users,
} from "lucide-react";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import ActivityStats from "@/components/admin/components/ActivityStats";
import {
  DataTable,
  type Column,
  type RowAction,
} from "@/components/admin/layout/DataTable";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import GlobalSearch from "@/components/GlobalSearch";
import GlobalSelect, { type GlobalSelectOption } from "@/components/GlobalSelect";
import ConfirmModal from "@/components/ConfirmModal";
import {
  BULK_INACTIVE_USERS,
  DELETE_USER,
  GET_ALL_USERS,
} from "@/app/api";
import { useAlert } from "@/context/alert-context";
import { useCatchError } from "@/hooks/useCatchError";

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: "admin" | "seller" | "customer" | "delivery" | "master_admin";
  status: "active" | "inactive" | "blocked";
  is_verified: boolean;
  profile_pic?: string;
  createdAt?: string;
};

const userRoles: GlobalSelectOption[] = [
  { label: "All Roles", value: "all" },
  { label: "Customer", value: "customer" },
  { label: "Seller", value: "seller" },
  { label: "Delivery", value: "delivery" },
  { label: "Admin", value: "admin" },
  { label: "Master Admin", value: "master_admin" },
];

const userStatuses: GlobalSelectOption[] = [
  { label: "All Status", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Blocked", value: "blocked" },
];

export default function UsersList() {
  const navigate = useNavigate();
  const { showAlert } = useAlert();
  const handleError = useCatchError();

  const [usersData, setUsersData] = useState<AdminUser[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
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
    const fetchUsers = async () => {
      try {
        const params = new URLSearchParams({
          search: searchValue,
          role: roleFilter,
          status: statusFilter,
          page: String(pagination.page),
          limit: String(pagination.limit),
        });

        const response = await axios.get(`${GET_ALL_USERS}?${params.toString()}`, {
          withCredentials: true,
        });

        setUsersData(response?.data?.data ?? []);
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
        console.error("fetchUsers error:", error);
      }
    };

    fetchUsers();
  }, [
    searchValue,
    roleFilter,
    statusFilter,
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
    if (usersData.length > 0 && selectedIds.length === usersData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(usersData.map((u) => u.id));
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
        const res = await axios.delete(`${DELETE_USER}/${deleteId}`, {
          withCredentials: true,
        });
        showAlert({
          type: "success",
          title: res?.data?.message || "User deleted successfully",
        });
      } else if (inactiveIds.length > 0) {
        const res = await axios.post(
          BULK_INACTIVE_USERS,
          { ids: inactiveIds },
          { withCredentials: true }
        );
        showAlert({
          type: "success",
          title: res?.data?.message || "Selected users marked inactive",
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

  const columns: Column<AdminUser>[] = [
    {
      key: "id",
      header: (
        <Checkbox
          checked={
            usersData.length > 0 && selectedIds.length === usersData.length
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
      header: "User",
      render: (row) => {
        const avatarSrc =
          row.profile_pic && row.profile_pic.startsWith("http")
            ? row.profile_pic
            : undefined;
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              {avatarSrc && <AvatarImage src={avatarSrc} alt={row.name} />}
              <AvatarFallback>{row.name?.[0]?.toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{row.name}</p>
              <p className="text-xs text-muted-foreground">{row.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "mobile",
      header: "Mobile",
    },
    {
      key: "role",
      header: "Role",
      render: (row) => (
        <Badge variant="outline" className="capitalize">
          {row.role.replace("_", " ")}
        </Badge>
      ),
    },
    {
      key: "is_verified",
      header: "Verified",
      render: (row) => (
        <Badge
          variant={row.is_verified ? "default" : "secondary"}
          className={row.is_verified ? "bg-green-100 text-green-700 hover:bg-green-100" : ""}
        >
          {row.is_verified ? "Verified" : "Unverified"}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge
          variant={
            row.status === "active"
              ? "default"
              : row.status === "blocked"
              ? "destructive"
              : "secondary"
          }
          className="capitalize"
        >
          {row.status}
        </Badge>
      ),
    },
  ];

  const actions: RowAction<AdminUser>[] = [
    {
      label: "Edit",
      icon: Pencil,
      onClick: (row) => navigate(`/admin/users/update-user/${row.id}`),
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
      title: "Total Users",
      value: stats.totalUsers,
      subtitle: "Registered accounts",
      badgeText: "Directory",
      badgeIcon: Users,
      badgeColorClass: "text-green-600 bg-green-50",
      backgroundIcon: Users,
      titleColor: "!text-green-600 font-bold",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      subtitle: "Currently active accounts",
      badgeText: "Active",
      badgeIcon: UserCheck,
      badgeColorClass: "text-blue-700 bg-blue-50",
      backgroundIcon: UserCheck,
    },
    {
      title: "Blocked Users",
      value: stats.blockedUsers,
      subtitle: "Restricted accounts",
      badgeText: "Blocked",
      badgeIcon: ShieldAlert,
      badgeColorClass: "text-red-600 bg-red-50",
      backgroundIcon: ShieldAlert,
    },
  ];

  return (
    <>
      <PageBreadcrumb
        items={[
          { label: "Dashboard", href: "/admin" },
          { label: "Users" },
        ]}
      />

      <div className="p-6 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold">Users</h1>
            <p className="text-gray-600">
              Manage customer, seller, delivery, and admin accounts.
            </p>
          </div>
          <Button
            className="bg-green-600 hover:bg-green-700"
            onClick={() => navigate("/admin/users/add-user")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </div>

        <ActivityStats stats={statsData} />

        <div className="flex flex-wrap justify-between items-center gap-3 p-3 bg-white rounded-md shadow-sm">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <GlobalSearch
              value={searchValue}
              onChange={handleSearch}
              placeholder="Search by name, email, or mobile..."
              className="!max-w-xs"
            />

            <GlobalSelect
              value={roleFilter}
              onChange={(val) => {
                setRoleFilter(val);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              options={userRoles}
              placeholder="Select Role"
              className="bg-white w-44"
            />

            <GlobalSelect
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              options={userStatuses}
              placeholder="Select Status"
              className="bg-white w-40"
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
          data={usersData}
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
          title={inactiveIds.length ? "Inactive Users" : "Delete User"}
          description={
            inactiveIds.length
              ? `Are you sure you want to mark ${inactiveIds.length} selected user(s) as inactive?`
              : "Are you sure you want to permanently delete this user? This action cannot be undone."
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
