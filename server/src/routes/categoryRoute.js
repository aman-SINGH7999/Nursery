import express from 'express'
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  bulkInactiveCategories,
  getActiveCategories,
} from '../controllers/categoryController.js'
import upload from '../middleware/upload.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';


const categoryRoute = express.Router();

categoryRoute.post('/create', protect, authorizeRoles("admin", "master_admin"), upload.single("image"), createCategory);
categoryRoute.get('/get-all', getAllCategories);
categoryRoute.get('/get/:id', getCategoryById);
categoryRoute.post('/update/:id', protect, authorizeRoles("admin", "master_admin"), upload.single("image"), updateCategory);
categoryRoute.delete('/delete/:id', protect, authorizeRoles("admin", "master_admin"), deleteCategory);
categoryRoute.post('/bulk-inactive', protect, authorizeRoles("admin", "master_admin"), bulkInactiveCategories);
categoryRoute.get('/get-active', getActiveCategories);

export default categoryRoute;