import {
  CREATE_PRODUCT,
  GET_ACTIVE_CATEGORIES,
  PRODUCT_GET_BY_ID,
  UPDATE_PRODUCT,
} from "@/app/api";
import ImageUpload, {
  type ExistingProductImage,
  type ImageItem,
} from "@/components/admin/components/ImageUpload";
import MyRichTextEditor from "@/components/admin/components/MyRichTextEditor";
import GlobalSelect, { type GlobalSelectOption } from "@/components/GlobalSelect";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/context/alert-context";
import { useCatchError } from "@/hooks/useCatchError";
import axios from "axios";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export interface ICategory {
  name: string;
  id: number;
}

const initialProduct = {
  name: "",
  category_id: 0,
  scientific_name: "",
  slug: "",
  description: "",
  price: "",
  discounted_price: "",
  stock_quantity: "10",
  type: "plant",
  size: "medium",
  difficulty_level: "medium",
  status: "active",
};

const initialCareDetails = {
  sunlight: "",
  watering: "",
  soil_type: "",
  fertilizer: "",
  temperature_range: "",
  notes: "",
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export default function AddNewProduct() {
  const navigate = useNavigate();
  const { showAlert } = useAlert();
  const handleError = useCatchError();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [product, setProduct] = useState(initialProduct);
  const [careDetails, setCareDetails] = useState(initialCareDetails);
  const [categoriesList, setCategoriesList] = useState<GlobalSelectOption[]>([]);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [primaryIndex, setPrimaryIndex] = useState<number>(0);

  const statusList: GlobalSelectOption[] = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

  const difficultyLevelList: GlobalSelectOption[] = [
    { label: "Easy", value: "easy" },
    { label: "Medium", value: "medium" },
    { label: "Hard", value: "hard" },
  ];

  const sizeList: GlobalSelectOption[] = [
    { label: "Small", value: "small" },
    { label: "Medium", value: "medium" },
    { label: "Large", value: "large" },
  ];

  const typeList: GlobalSelectOption[] = [
    { label: "Plant", value: "plant" },
    { label: "Seed", value: "seed" },
    { label: "Pot", value: "pot" },
    { label: "Fertilizer", value: "fertilizer" },
  ];

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(GET_ACTIVE_CATEGORIES, {
          withCredentials: true,
        });
        if (response?.data?.data) {
          setCategoriesList(
            response.data.data.map((category: ICategory) => ({
              label: category.name,
              value: String(category.id),
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    if (!id) return;

    const fetchProductById = async () => {
      try {
        setFetching(true);
        const response = await axios.get(`${PRODUCT_GET_BY_ID}/${id}`, {
          withCredentials: true,
        });
        const data = response?.data?.data;
        if (!data) return;

        setProduct({
          name: data.name || "",
          category_id: data.category_id || 0,
          scientific_name: data.scientific_name || "",
          slug: data.slug || "",
          description: data.description || "",
          price: data.price !== undefined && data.price !== null ? String(data.price) : "",
          discounted_price:
            data.discounted_price !== undefined && data.discounted_price !== null
              ? String(data.discounted_price)
              : "",
          stock_quantity:
            data.stock_quantity !== undefined && data.stock_quantity !== null
              ? String(data.stock_quantity)
              : "0",
          type: data.type || "plant",
          size: data.size || "medium",
          difficulty_level: data.difficulty_level || "medium",
          status: data.status || "active",
        });

        if (data.Category) {
          setCategoriesList((prev) => {
            const exists = prev.some((c) => c.value === String(data.Category.id));
            if (exists) return prev;
            return [
              ...prev,
              { label: data.Category.name, value: String(data.Category.id) },
            ];
          });
        }

        if (data.care_details) {
          setCareDetails({
            sunlight: data.care_details.sunlight || "",
            watering: data.care_details.watering || "",
            soil_type: data.care_details.soil_type || "",
            fertilizer: data.care_details.fertilizer || "",
            temperature_range: data.care_details.temperature_range || "",
            notes: data.care_details.notes || "",
          });
        }

        const existingImgs: ExistingProductImage[] = Array.isArray(data.images)
          ? data.images.map((img: ExistingProductImage) => ({
              id: img.id,
              image_url: img.image_url,
              is_primary: img.is_primary,
            }))
          : [];
        setImages(existingImgs);
        const foundPrimaryIdx = existingImgs.findIndex((img) => img.is_primary);
        setPrimaryIndex(foundPrimaryIdx >= 0 ? foundPrimaryIdx : 0);
      } catch (error) {
        handleError(error);
      } finally {
        setFetching(false);
      }
    };

    fetchProductById();
  }, [id, handleError]);

  const handleSubmit = async () => {
    const parsedPrice = Number(product.price);
    const parsedStock = Number(product.stock_quantity);
    const hasDiscount = product.discounted_price.trim() !== "";
    const parsedDiscount = hasDiscount ? Number(product.discounted_price) : null;

    if (
      !product.name.trim() ||
      !product.category_id ||
      !product.slug.trim() ||
      !product.description.trim() ||
      product.price.trim() === "" ||
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0 ||
      product.stock_quantity.trim() === "" ||
      Number.isNaN(parsedStock) ||
      parsedStock < 0
    ) {
      showAlert({
        type: "error",
        title: "Please fill in all required product fields with valid values.",
      });
      return;
    }

    if (
      parsedDiscount !== null &&
      (Number.isNaN(parsedDiscount) || parsedDiscount < 0 || parsedDiscount > parsedPrice)
    ) {
      showAlert({
        type: "error",
        title: "Discounted price must be between 0 and the original price.",
      });
      return;
    }

    if (images.length > 5) {
      showAlert({
        type: "error",
        title: "Maximum 5 images allowed per product.",
      });
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();

      formData.append("name", product.name.trim());
      formData.append("scientific_name", product.scientific_name.trim());
      formData.append("slug", product.slug.trim());
      formData.append("category_id", String(product.category_id));
      formData.append("description", product.description);
      formData.append("price", String(parsedPrice));
      formData.append(
        "discounted_price",
        parsedDiscount !== null ? String(parsedDiscount) : ""
      );
      formData.append("stock_quantity", String(parsedStock));
      formData.append("type", product.type);
      formData.append("size", product.size);
      formData.append("difficulty_level", product.difficulty_level);
      formData.append("status", product.status);
      formData.append("care_details", JSON.stringify(careDetails));

      const keepIds: number[] = [];
      const newFiles: File[] = [];
      let primaryImageToken = "";

      images.forEach((img, idx) => {
        if (img instanceof File) {
          const newFileIndex = newFiles.length;
          newFiles.push(img);
          if (idx === primaryIndex) {
            primaryImageToken = `new:${newFileIndex}`;
          }
        } else if (typeof img !== "string" && img.id) {
          keepIds.push(img.id);
          if (idx === primaryIndex) {
            primaryImageToken = `existing:${img.id}`;
          }
        }
      });

      if (id) {
        formData.append("keep_image_ids", JSON.stringify(keepIds));
        if (primaryImageToken) {
          formData.append("primary_image", primaryImageToken);
        }
      } else {
        formData.append("primary_index", String(primaryIndex));
      }

      newFiles.forEach((file) => {
        formData.append("images", file);
      });

      const endpoint = id ? `${UPDATE_PRODUCT}/${id}` : CREATE_PRODUCT;
      const response = await axios.post(endpoint, formData, {
        withCredentials: true,
      });

      showAlert({
        type: "success",
        title:
          response?.data?.message ||
          (id ? "Product updated successfully" : "Product created successfully"),
      });
      navigate("/admin/products");
    } catch (error: unknown) {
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
          { label: "Products", href: "/admin/products" },
          { label: id ? "Update Product" : "Add New" },
        ]}
      />

      <div className="p-6 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3 sticky top-0 z-10 bg-[#F4F7F3] py-2">
          <div>
            <div className="text-2xl font-bold">
              {id ? "Update Product" : "Add New Product"}
            </div>
            <div className="text-gray-600">
              {id
                ? "Edit product details, pricing, images, and plant care guide."
                : "Create a new plant or nursery item with care details."}
            </div>
          </div>
          <div className="flex flex-wrap justify-end items-center gap-2">
            <Button
              variant="destructive"
              onClick={() => navigate("/admin/products")}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={handleSubmit}
              disabled={loading || fetching}
            >
              {loading ? (
                <Spinner />
              ) : (
                <>
                  <Save className="mr-1 h-4 w-4" /> Save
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
                  <div>Product Name *</div>
                  <Input
                    type="text"
                    placeholder="e.g. Monstera Deliciosa"
                    value={product.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProduct((prev) => ({
                        ...prev,
                        name: val,
                        slug: slugify(val),
                      }));
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <div>Scientific Name</div>
                  <Input
                    type="text"
                    placeholder="e.g. Monstera deliciosa"
                    value={product.scientific_name}
                    onChange={(e) =>
                      setProduct((prev) => ({
                        ...prev,
                        scientific_name: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <div>Slug *</div>
                  <Input
                    type="text"
                    placeholder="e.g. monstera-deliciosa"
                    value={product.slug}
                    onChange={(e) =>
                      setProduct((prev) => ({
                        ...prev,
                        slug: slugify(e.target.value),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <div>Description *</div>
                  <MyRichTextEditor
                    value={product.description}
                    onChange={(value) =>
                      setProduct((prev) => ({
                        ...prev,
                        description: value,
                      }))
                    }
                  />
                </div>
              </Card>

              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">Media (Max 5 Images)</div>
                <ImageUpload
                  images={images}
                  onChange={setImages}
                  maxImages={5}
                  primaryIndex={primaryIndex}
                  onPrimaryChange={setPrimaryIndex}
                />
              </Card>

              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">Plant Care Details</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div>Sunlight</div>
                    <Input
                      type="text"
                      placeholder="e.g. Bright indirect sunlight"
                      value={careDetails.sunlight}
                      onChange={(e) =>
                        setCareDetails((prev) => ({
                          ...prev,
                          sunlight: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <div>Watering</div>
                    <Input
                      type="text"
                      placeholder="e.g. Water once a week when topsoil is dry"
                      value={careDetails.watering}
                      onChange={(e) =>
                        setCareDetails((prev) => ({
                          ...prev,
                          watering: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <div>Soil Type</div>
                    <Input
                      type="text"
                      placeholder="e.g. Well-draining potting mix"
                      value={careDetails.soil_type}
                      onChange={(e) =>
                        setCareDetails((prev) => ({
                          ...prev,
                          soil_type: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <div>Fertilizer</div>
                    <Input
                      type="text"
                      placeholder="e.g. Balanced liquid fertilizer monthly"
                      value={careDetails.fertilizer}
                      onChange={(e) =>
                        setCareDetails((prev) => ({
                          ...prev,
                          fertilizer: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <div>Temperature Range</div>
                    <Input
                      type="text"
                      placeholder="e.g. 18°C - 30°C"
                      value={careDetails.temperature_range}
                      onChange={(e) =>
                        setCareDetails((prev) => ({
                          ...prev,
                          temperature_range: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <div>Care Notes</div>
                    <textarea
                      rows={3}
                      placeholder="Additional care instructions, pet safety, or repotting tips..."
                      value={careDetails.notes}
                      onChange={(e) =>
                        setCareDetails((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
              </Card>
            </div>

            <div className="col-span-12 lg:col-span-4 flex flex-col gap-5">
              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">Organization</div>
                <div className="space-y-1">
                  <div>Category *</div>
                  <GlobalSelect
                    value={product.category_id ? String(product.category_id) : ""}
                    onChange={(value) =>
                      setProduct((prev) => ({
                        ...prev,
                        category_id: Number(value),
                      }))
                    }
                    options={categoriesList}
                    placeholder="Select category"
                    className="!w-full"
                  />
                </div>
              </Card>

              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">Classification</div>
                <div className="space-y-1">
                  <div>Product Type *</div>
                  <GlobalSelect
                    value={product.type}
                    onChange={(value) =>
                      setProduct((prev) => ({ ...prev, type: value }))
                    }
                    options={typeList}
                    className="!w-full"
                  />
                </div>
                <div className="space-y-1">
                  <div>Product Size *</div>
                  <GlobalSelect
                    value={product.size}
                    onChange={(value) =>
                      setProduct((prev) => ({ ...prev, size: value }))
                    }
                    options={sizeList}
                    className="!w-full"
                  />
                </div>
                <div className="space-y-1">
                  <div>Difficulty Level *</div>
                  <GlobalSelect
                    value={product.difficulty_level}
                    onChange={(value) =>
                      setProduct((prev) => ({
                        ...prev,
                        difficulty_level: value,
                      }))
                    }
                    options={difficultyLevelList}
                    className="!w-full"
                  />
                </div>
              </Card>

              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">Pricing & Inventory</div>
                <div className="space-y-1">
                  <div>Original Price *</div>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="e.g. 45.00"
                    value={product.price}
                    onChange={(e) =>
                      setProduct((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <div>Discounted Price</div>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Optional"
                    value={product.discounted_price}
                    onChange={(e) =>
                      setProduct((prev) => ({
                        ...prev,
                        discounted_price: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <div>Stock Quantity *</div>
                  <Input
                    type="number"
                    min="0"
                    placeholder="e.g. 10"
                    value={product.stock_quantity}
                    onChange={(e) =>
                      setProduct((prev) => ({
                        ...prev,
                        stock_quantity: e.target.value,
                      }))
                    }
                  />
                </div>
              </Card>

              <Card className="p-5 space-y-4">
                <div className="text-xl font-semibold">Status & Visibility</div>
                <div className="space-y-1">
                  <div>Product Status</div>
                  <GlobalSelect
                    value={product.status}
                    onChange={(value) =>
                      setProduct((prev) => ({ ...prev, status: value }))
                    }
                    options={statusList}
                    className="!w-full"
                  />
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
