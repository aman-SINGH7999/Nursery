import express from "express";
import multer from "multer";
import {
  bulkInactiveProducts,
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} from "../controllers/productController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const productRoute = express.Router();

const handleProductImagesUpload = (req, res, next) => {
  upload.array("images", 5)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message:
          err.code === "LIMIT_UNEXPECTED_FILE" || err.code === "LIMIT_FILE_COUNT"
            ? "Maximum 5 images allowed per product."
            : err.message,
      });
    }
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Image upload failed.",
      });
    }
    next();
  });
};

productRoute.post(
  "/create",
  protect,
  authorizeRoles("admin", "master_admin"),
  handleProductImagesUpload,
  createProduct
);
productRoute.get("/get-all", getAllProducts);
productRoute.get("/get/:id", getProductById);
productRoute.post(
  "/update/:id",
  protect,
  authorizeRoles("admin", "master_admin"),
  handleProductImagesUpload,
  updateProduct
);
productRoute.delete(
  "/delete/:id",
  protect,
  authorizeRoles("admin", "master_admin"),
  deleteProduct
);
productRoute.post(
  "/bulk-inactive",
  protect,
  authorizeRoles("admin", "master_admin"),
  bulkInactiveProducts
);

export default productRoute;
