import cloudinary from "../config/cloudinary.js";

/**
 * Destroy one or more Cloudinary assets by public_id without throwing.
 */
export const destroyCloudinaryIds = async (publicIds = []) => {
  const validIds = [...new Set(publicIds.filter(Boolean))];
  if (validIds.length === 0) return;

  await Promise.allSettled(
    validIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId).catch((err) => {
        console.error(`Failed to delete Cloudinary asset (${publicId}):`, err);
      })
    )
  );
};

/**
 * Clean up files uploaded via multer-storage-cloudinary (req.file / req.files).
 */
export const cleanupUploadedFiles = async (files) => {
  if (!files) return;
  const list = Array.isArray(files) ? files : [files];
  const publicIds = list.map((file) => file?.filename).filter(Boolean);
  await destroyCloudinaryIds(publicIds);
};

/**
 * Extract Cloudinary public_id from a secure_url when only URL is stored.
 */
export const extractCloudinaryPublicId = (url) => {
  if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com")) {
    return null;
  }
  const uploadMarker = "/upload/";
  const idx = url.indexOf(uploadMarker);
  if (idx === -1) return null;

  let pathPart = url.slice(idx + uploadMarker.length);
  // Strip optional version segment e.g. v1700000000/
  pathPart = pathPart.replace(/^v\d+\//, "");
  // Strip file extension
  const lastDot = pathPart.lastIndexOf(".");
  if (lastDot !== -1) {
    pathPart = pathPart.slice(0, lastDot);
  }
  return pathPart || null;
};
