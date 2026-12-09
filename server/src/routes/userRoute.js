import express from "express";
import {
  bulkInactiveUsers,
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
} from "../controllers/userController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const userRoute = express.Router();

userRoute.use(protect, authorizeRoles("admin", "master_admin"));

userRoute.post("/create", upload.single("profile_pic"), createUser);
userRoute.get("/get-all", getAllUsers);
userRoute.get("/get/:id", getUserById);
userRoute.post("/update/:id", upload.single("profile_pic"), updateUser);
userRoute.delete("/delete/:id", deleteUser);
userRoute.post("/bulk-inactive", bulkInactiveUsers);

export default userRoute;
