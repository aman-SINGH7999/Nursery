import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { Save } from "lucide-react";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import GlobalSelect, { type GlobalSelectOption } from "@/components/GlobalSelect";
import SingleImageUpload from "@/components/admin/components/SingleImageUpload";
import { Spinner } from "@/components/ui/spinner";
import { CREATE_USER, UPDATE_USER, USER_GET_BY_ID } from "@/app/api";
import { useAlert } from "@/context/alert-context";
import { useCatchError } from "@/hooks/useCatchError";

const initialUserState = {
  name: "",
  email: "",
  mobile: "",
  password: "",
  profile_pic: "",
  role: "customer",
  status: "active",
  is_verified: false,
};

export default function AddNewUser() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showAlert } = useAlert();
  const handleError = useCatchError();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [user, setUser] = useState(initialUserState);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const roles: GlobalSelectOption[] = [
    { label: "Customer", value: "customer" },
    { label: "Seller", value: "seller" },
    { label: "Delivery", value: "delivery" },
    { label: "Admin", value: "admin" },
    { label: "Master Admin", value: "master_admin" },
  ];

  const statuses: GlobalSelectOption[] = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
    { label: "Blocked", value: "blocked" },
  ];

  useEffect(() => {
    if (!id) return;

    const fetchUserById = async () => {
      try {
        setFetching(true);
        const response = await axios.get(`${USER_GET_BY_ID}/${id}`, {
          withCredentials: true,
        });
        const data = response?.data?.data;
        if (!data) return;

        setUser({
          name: data.name || "",
          email: data.email || "",
          mobile: data.mobile || "",
          password: "",
          profile_pic:
            data.profile_pic && data.profile_pic.startsWith("http")
              ? data.profile_pic
              : "",
          role: data.role || "customer",
          status: data.status || "active",
          is_verified: Boolean(data.is_verified),
        });
      } catch (error) {
        handleError(error);
      } finally {
        setFetching(false);
      }
    };

    fetchUserById();
  }, [id, handleError]);

  const handleSave = async () => {
    if (!user.name.trim() || !user.email.trim() || !user.mobile.trim()) {
      showAlert({
        type: "error",
        title: "Name, email, and mobile number are required.",
      });
      return;
    }

    if (!id && !user.password.trim()) {
      showAlert({
        type: "error",
        title: "Password is required when creating a new user.",
      });
      return;
    }

    if (user.mobile.trim().length > 13) {
      showAlert({
        type: "error",
        title: "Mobile number cannot exceed 13 characters.",
      });
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", user.name.trim());
      formData.append("email", user.email.trim());
      formData.append("mobile", user.mobile.trim());
      formData.append("role", user.role);
      formData.append("status", user.status);
      formData.append("is_verified", String(user.is_verified));

      if (user.password.trim()) {
        formData.append("password", user.password);
      }

      if (imageFile) {
        formData.append("profile_pic", imageFile);
      } else if (id && user.profile_pic === "") {
        formData.append("profile_pic", "");
      }

      const endpoint = id ? `${UPDATE_USER}/${id}` : CREATE_USER;
      const response = await axios.post(endpoint, formData, {
        withCredentials: true,
      });

      showAlert({
        type: "success",
        title:
          response?.data?.message ||
          (id ? "User updated successfully" : "User created successfully"),
      });
      navigate("/admin/users");
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageBreadcrumb
        items={[
          { label: "Dashboard", href: "/admin" },
          { label: "Users", href: "/admin/users" },
          { label: id ? "Update User" : "Add New" },
        ]}
      />

      <div className="p-6 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3 sticky top-0 z-10 bg-[#F4F7F3] py-2">
          <div>
            <div className="text-2xl font-bold">
              {id ? "Update User" : "Add New User"}
            </div>
            <div className="text-gray-600">
              {id
                ? "Edit user details, role permissions, and account status."
                : "Create and manage user accounts."}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="destructive"
              onClick={() => navigate("/admin/users")}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={handleSave}
              disabled={loading || fetching}
            >
              {loading ? (
                <Spinner />
              ) : (
                <>
                  <Save className="mr-1 h-4 w-4" /> {id ? "Update" : "Add"}
                </>
              )}
            </Button>
          </div>
        </div>

        {fetching ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-5">
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-5">
              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">General Information</div>

                <div className="space-y-1">
                  <div>Full Name *</div>
                  <Input
                    placeholder="e.g. Aman Singh"
                    value={user.name}
                    onChange={(e) =>
                      setUser((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-1">
                  <div>Email *</div>
                  <Input
                    type="email"
                    placeholder="e.g. aman@gmail.com"
                    value={user.email}
                    onChange={(e) =>
                      setUser((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-1">
                  <div>Mobile Number *</div>
                  <Input
                    placeholder="e.g. 9876543210"
                    value={user.mobile}
                    onChange={(e) =>
                      setUser((prev) => ({ ...prev, mobile: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-1">
                  <div>
                    {id
                      ? "New Password (leave blank to keep existing)"
                      : "Password *"}
                  </div>
                  <Input
                    type="password"
                    placeholder="********"
                    value={user.password}
                    onChange={(e) =>
                      setUser((prev) => ({ ...prev, password: e.target.value }))
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div>User Role</div>
                    <GlobalSelect
                      value={user.role}
                      onChange={(val) =>
                        setUser((prev) => ({ ...prev, role: val }))
                      }
                      options={roles}
                      className="!w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <div>Status</div>
                    <GlobalSelect
                      value={user.status}
                      onChange={(val) =>
                        setUser((prev) => ({ ...prev, status: val }))
                      }
                      options={statuses}
                      className="!w-full"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 pt-2 cursor-pointer">
                  <Checkbox
                    checked={user.is_verified}
                    onCheckedChange={(checked) =>
                      setUser((prev) => ({
                        ...prev,
                        is_verified: Boolean(checked),
                      }))
                    }
                  />
                  <span className="text-sm font-medium">Verified Account</span>
                </label>
              </Card>
            </div>

            <div className="col-span-12 lg:col-span-4 flex flex-col gap-5">
              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">Profile Picture</div>
                <SingleImageUpload
                  initialImage={user.profile_pic}
                  onChange={(file) => {
                    setImageFile(file);
                    if (file === null) {
                      setUser((prev) => ({ ...prev, profile_pic: "" }));
                    }
                  }}
                />
              </Card>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
