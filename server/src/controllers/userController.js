import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import { Orders, Users } from "../models/index.js";
import {
  cleanupUploadedFiles,
  destroyCloudinaryIds,
  extractCloudinaryPublicId,
} from "../utils/cloudinaryHelper.js";

const VALID_ROLES = ["admin", "seller", "customer", "delivery", "master_admin"];
const VALID_STATUSES = ["active", "inactive", "blocked"];
const SENSITIVE_ATTRIBUTES = [
  "password",
  "password_reset_token",
  "password_reset_expires",
];

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }
  return fallback;
};

// CREATE USER (ADMIN)
const createUser = async (req, res) => {
  try {
    const { name, email, mobile, password, role, status, is_verified } = req.body;

    if (!name || !email || !mobile || !password) {
      await cleanupUploadedFiles(req.file);
      return res.status(400).json({
        success: false,
        message: "Name, email, mobile, and password are required.",
      });
    }

    const cleanRole = role || "customer";
    const cleanStatus = status || "active";

    if (!VALID_ROLES.includes(cleanRole)) {
      await cleanupUploadedFiles(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    if (!VALID_STATUSES.includes(cleanStatus)) {
      await cleanupUploadedFiles(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid user status.",
      });
    }

    if (String(mobile).trim().length > 13) {
      await cleanupUploadedFiles(req.file);
      return res.status(400).json({
        success: false,
        message: "Mobile number cannot exceed 13 characters.",
      });
    }

    const [existingEmail, existingMobile] = await Promise.all([
      Users.findOne({ where: { email: email.trim() } }),
      Users.findOne({ where: { mobile: String(mobile).trim() } }),
    ]);

    if (existingEmail) {
      await cleanupUploadedFiles(req.file);
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    if (existingMobile) {
      await cleanupUploadedFiles(req.file);
      return res.status(409).json({
        success: false,
        message: "Mobile number is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await Users.create({
      name: name.trim(),
      email: email.trim(),
      mobile: String(mobile).trim(),
      password: hashedPassword,
      role: cleanRole,
      status: cleanStatus,
      is_verified: parseBoolean(is_verified, false),
      profile_pic: req.file ? req.file.path : "profile.png",
    });

    const userData = user.toJSON();
    for (const field of SENSITIVE_ATTRIBUTES) {
      delete userData[field];
    }

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userData,
    });
  } catch (error) {
    await cleanupUploadedFiles(req.file);
    console.error("createUser error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// GET ALL USERS (search, filter by role/status, pagination, stats)
const getAllUsers = async (req, res) => {
  try {
    const { search, role, status } = req.query;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (role && role !== "all" && VALID_ROLES.includes(role)) {
      whereClause.role = role;
    }

    if (status && status !== "all" && VALID_STATUSES.includes(status)) {
      whereClause.status = status;
    }

    if (search && search.trim()) {
      const term = search.trim();
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${term}%` } },
        { email: { [Op.iLike]: `%${term}%` } },
        { mobile: { [Op.iLike]: `%${term}%` } },
      ];
    }

    const [
      { rows: users, count: total },
      totalUsers,
      activeUsers,
      blockedUsers,
    ] = await Promise.all([
      Users.findAndCountAll({
        where: whereClause,
        attributes: { exclude: SENSITIVE_ATTRIBUTES },
        order: [["createdAt", "DESC"]],
        limit,
        offset,
      }),
      Users.count(),
      Users.count({ where: { status: "active" } }),
      Users.count({ where: { status: "blocked" } }),
    ]);

    return res.json({
      success: true,
      data: users,
      stats: {
        totalUsers,
        activeUsers,
        blockedUsers,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("getAllUsers error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET SINGLE USER BY ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || Number.isNaN(Number(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id",
      });
    }

    const user = await Users.findByPk(id, {
      attributes: { exclude: SENSITIVE_ATTRIBUTES },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("getUserById error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE USER
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      mobile,
      password,
      role,
      status,
      is_verified,
      profile_pic,
    } = req.body;

    const user = await Users.findByPk(id);
    if (!user) {
      await cleanupUploadedFiles(req.file);
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (role !== undefined && !VALID_ROLES.includes(role)) {
      await cleanupUploadedFiles(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      await cleanupUploadedFiles(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid user status.",
      });
    }

    if (
      req.user &&
      req.user.id === user.id &&
      status !== undefined &&
      status !== "active"
    ) {
      await cleanupUploadedFiles(req.file);
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate or block your own active account.",
      });
    }

    if (email && email.trim() !== user.email) {
      const existingEmail = await Users.findOne({
        where: { email: email.trim(), id: { [Op.ne]: user.id } },
      });
      if (existingEmail) {
        await cleanupUploadedFiles(req.file);
        return res.status(409).json({
          success: false,
          message: "Email is already in use by another user.",
        });
      }
    }

    if (mobile && String(mobile).trim() !== user.mobile) {
      if (String(mobile).trim().length > 13) {
        await cleanupUploadedFiles(req.file);
        return res.status(400).json({
          success: false,
          message: "Mobile number cannot exceed 13 characters.",
        });
      }
      const existingMobile = await Users.findOne({
        where: { mobile: String(mobile).trim(), id: { [Op.ne]: user.id } },
      });
      if (existingMobile) {
        await cleanupUploadedFiles(req.file);
        return res.status(409).json({
          success: false,
          message: "Mobile number is already in use by another user.",
        });
      }
    }

    let nextProfilePic = user.profile_pic;
    let oldPublicIdToDelete = null;

    if (req.file) {
      oldPublicIdToDelete = extractCloudinaryPublicId(user.profile_pic);
      nextProfilePic = req.file.path;
    } else if (profile_pic === "") {
      oldPublicIdToDelete = extractCloudinaryPublicId(user.profile_pic);
      nextProfilePic = "profile.png";
    }

    const updateFields = {
      name: name !== undefined ? name.trim() : user.name,
      email: email !== undefined ? email.trim() : user.email,
      mobile: mobile !== undefined ? String(mobile).trim() : user.mobile,
      role: role ?? user.role,
      status: status ?? user.status,
      is_verified:
        is_verified !== undefined
          ? parseBoolean(is_verified, user.is_verified)
          : user.is_verified,
      profile_pic: nextProfilePic,
    };

    if (password && password.trim() !== "") {
      updateFields.password = await bcrypt.hash(password, 10);
    }

    await user.update(updateFields);

    if (oldPublicIdToDelete) {
      await destroyCloudinaryIds([oldPublicIdToDelete]);
    }

    const updated = await Users.findByPk(user.id, {
      attributes: { exclude: SENSITIVE_ATTRIBUTES },
    });

    return res.json({
      success: true,
      message: "User updated successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUploadedFiles(req.file);
    console.error("updateUser error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// DELETE USER
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await Users.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (req.user && req.user.id === user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    const orderCount = await Orders.count({ where: { user_id: user.id } });
    if (orderCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          "User has existing orders and cannot be permanently deleted. Block or deactivate the user instead.",
      });
    }

    const oldPublicId = extractCloudinaryPublicId(user.profile_pic);
    await user.destroy();

    if (oldPublicId) {
      await destroyCloudinaryIds([oldPublicId]);
    }

    return res.json({
      success: true,
      message: "User deleted permanently",
    });
  } catch (error) {
    console.error("deleteUser error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// BULK INACTIVE USERS
const bulkInactiveUsers = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "User ids array is required",
      });
    }

    const filteredIds = req.user
      ? ids.filter((id) => Number(id) !== req.user.id)
      : ids;

    if (filteredIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot deactivate your own active account.",
      });
    }

    const [affectedRows] = await Users.update(
      { status: "inactive" },
      { where: { id: filteredIds } }
    );

    return res.json({
      success: true,
      message: "Users marked inactive successfully",
      affectedRows,
    });
  } catch (error) {
    console.error("bulkInactiveUsers error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  bulkInactiveUsers,
};
