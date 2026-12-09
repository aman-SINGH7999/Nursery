import React, { useEffect, useMemo, useRef } from "react";
import { Star, UploadCloud, X } from "lucide-react";
import { useAlert } from "@/context/alert-context";

export type ExistingProductImage = {
  id: number;
  image_url: string;
  is_primary?: boolean;
};

export type ImageItem = File | ExistingProductImage | string;

interface ImageUploadProps {
  images: ImageItem[];
  onChange: React.Dispatch<React.SetStateAction<ImageItem[]>>;
  maxImages?: number;
  primaryIndex?: number;
  onPrimaryChange?: (index: number) => void;
}

export default function ImageUpload({
  images,
  onChange,
  maxImages = 5,
  primaryIndex = 0,
  onPrimaryChange,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { showAlert } = useAlert();

  // Stable object URLs per File instance
  const filePreviews = useMemo(() => {
    const map = new Map<File, string>();
    images.forEach((img) => {
      if (img instanceof File) {
        map.set(img, URL.createObjectURL(img));
      }
    });
    return map;
  }, [images]);

  useEffect(() => {
    return () => {
      filePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [filePreviews]);

  const getPreview = (img: ImageItem): string => {
    if (typeof img === "string") return img;
    if (img instanceof File) return filePreviews.get(img) || "";
    return img.image_url;
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      showAlert({
        type: "error",
        title: `Maximum ${maxImages} images allowed`,
      });
      return;
    }

    const validFiles: File[] = [];
    let skippedInvalid = false;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
        skippedInvalid = true;
        return;
      }
      validFiles.push(file);
    });

    if (skippedInvalid) {
      showAlert({
        type: "error",
        title: "Some files were skipped (only image files under 5MB allowed)",
      });
    }

    if (validFiles.length > remainingSlots) {
      showAlert({
        type: "error",
        title: `Only ${remainingSlots} more image(s) can be added (max ${maxImages})`,
      });
    }

    const accepted = validFiles.slice(0, remainingSlots);
    if (accepted.length > 0) {
      onChange((prev) => [...prev, ...accepted]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    onChange((prev) => prev.filter((_, i) => i !== index));
    if (onPrimaryChange) {
      if (index === primaryIndex) {
        onPrimaryChange(0);
      } else if (index < primaryIndex) {
        onPrimaryChange(Math.max(0, primaryIndex - 1));
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Upload up to {maxImages} product images</span>
        <span className="font-medium">
          {images.length} / {maxImages}
        </span>
      </div>

      {/* Upload Box */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className={`cursor-pointer rounded-xl border-2 border-dashed border-green-200 bg-white p-8 text-center hover:bg-green-50 transition ${
          images.length >= maxImages ? "opacity-60" : ""
        }`}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-full bg-green-100 p-4">
            <UploadCloud className="h-8 w-8 text-green-600" />
          </div>
          <p className="font-medium text-gray-800">
            Click to upload or drag and drop
          </p>
          <p className="text-sm text-gray-500">
            PNG, JPG, JPEG, WEBP, AVIF (Max 5MB each, up to {maxImages} images)
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* Preview */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((img, index) => {
            const isPrimary = index === primaryIndex;
            return (
              <div
                key={index}
                className={`relative h-28 w-28 rounded-lg border-2 overflow-hidden ${
                  isPrimary ? "border-green-600" : "border-gray-200"
                }`}
              >
                <img
                  src={getPreview(img)}
                  alt={`preview-${index}`}
                  className="h-full w-full object-cover"
                />

                {onPrimaryChange && (
                  <button
                    type="button"
                    title={isPrimary ? "Primary image" : "Set as primary"}
                    onClick={() => onPrimaryChange(index)}
                    className={`absolute bottom-1 left-1 rounded-full p-1 text-xs flex items-center gap-1 ${
                      isPrimary
                        ? "bg-green-600 text-white"
                        : "bg-black/60 text-white hover:bg-black"
                    }`}
                  >
                    <Star size={12} className={isPrimary ? "fill-white" : ""} />
                    {isPrimary && <span className="pr-1 text-[10px]">Primary</span>}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-black"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
