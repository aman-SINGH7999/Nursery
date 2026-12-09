import { Op } from "sequelize";
import { sequelize } from "../config/dbConnect.js";
import {
  Categories,
  Images,
  OrderItems,
  PlantCareDetail,
  Products,
} from "../models/index.js";
import {
  cleanupUploadedFiles,
  destroyCloudinaryIds,
} from "../utils/cloudinaryHelper.js";

const VALID_TYPES = ["plant", "seed", "pot", "fertilizer"];
const VALID_SIZES = ["small", "medium", "large"];
const VALID_DIFFICULTIES = ["easy", "medium", "hard"];
const VALID_STATUSES = ["active", "inactive", "deleted"];
const MAX_PRODUCT_IMAGES = 5;

const slugify = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const parseCareDetails = (body = {}) => {
  let raw = body.care_details;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = {};
    }
  }
  const source = raw && typeof raw === "object" ? raw : {};

  return {
    sunlight: source.sunlight ?? body.sunlight ?? null,
    watering: source.watering ?? body.watering ?? null,
    soil_type: source.soil_type ?? body.soil_type ?? null,
    fertilizer: source.fertilizer ?? body.fertilizer ?? null,
    temperature_range: source.temperature_range ?? body.temperature_range ?? null,
    notes: source.notes ?? body.notes ?? null,
  };
};

const hasAnyCareDetail = (care) =>
  Object.values(care).some((val) => typeof val === "string" && val.trim() !== "");

const parseKeepImageIds = (value) => {
  if (value === undefined) return null;
  if (Array.isArray(value)) {
    return value.map((v) => Number(v)).filter((n) => !Number.isNaN(n));
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => Number(v)).filter((n) => !Number.isNaN(n));
      }
    } catch {
      return trimmed
        .split(",")
        .map((v) => Number(v.trim()))
        .filter((n) => !Number.isNaN(n));
    }
  }
  return [];
};

const productInclude = [
  {
    model: Categories,
    attributes: ["id", "name", "slug"],
  },
  {
    model: Images,
    as: "images",
    attributes: ["id", "image_url", "public_id", "is_primary", "alt_text"],
  },
  {
    model: PlantCareDetail,
    as: "care_details",
    attributes: [
      "id",
      "sunlight",
      "watering",
      "soil_type",
      "fertilizer",
      "temperature_range",
      "notes",
    ],
  },
];

// CREATE PRODUCT
const createProduct = async (req, res) => {
  const uploadedFiles = req.files || [];
  let transaction;

  try {
    const {
      category_id,
      name,
      scientific_name,
      slug,
      description,
      price,
      discounted_price,
      stock_quantity,
      type,
      size,
      difficulty_level,
      status,
      primary_index,
    } = req.body;

    const finalSlug = slugify(slug || name);
    const parsedCategoryId = Number(category_id);
    const parsedPrice = Number(price);
    const parsedStock = Number(stock_quantity);
    const hasDiscount =
      discounted_price !== undefined &&
      discounted_price !== null &&
      String(discounted_price).trim() !== "";
    const parsedDiscount = hasDiscount ? Number(discounted_price) : null;

    if (
      !name ||
      !finalSlug ||
      !description ||
      Number.isNaN(parsedCategoryId) ||
      parsedCategoryId <= 0 ||
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0 ||
      Number.isNaN(parsedStock) ||
      parsedStock < 0 ||
      !VALID_TYPES.includes(type) ||
      !VALID_SIZES.includes(size) ||
      !VALID_DIFFICULTIES.includes(difficulty_level)
    ) {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: "Please provide all required product fields with valid values.",
      });
    }

    if (
      parsedDiscount !== null &&
      (Number.isNaN(parsedDiscount) || parsedDiscount < 0 || parsedDiscount > parsedPrice)
    ) {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: "Discounted price must be between 0 and the original price.",
      });
    }

    if (uploadedFiles.length > MAX_PRODUCT_IMAGES) {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: `Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.`,
      });
    }

    const category = await Categories.findByPk(parsedCategoryId);
    if (!category || category.status === "deleted") {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(404).json({
        success: false,
        message: "Selected category not found.",
      });
    }

    const existingSlug = await Products.findOne({ where: { slug: finalSlug } });
    if (existingSlug) {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(409).json({
        success: false,
        message: "A product with this slug already exists.",
      });
    }

    const finalStatus = VALID_STATUSES.includes(status) ? status : "active";
    const careDetails = parseCareDetails(req.body);

    transaction = await sequelize.transaction();

    const product = await Products.create(
      {
        category_id: parsedCategoryId,
        name: name.trim(),
        scientific_name: scientific_name?.trim() || null,
        slug: finalSlug,
        description,
        price: parsedPrice,
        discounted_price: parsedDiscount,
        stock_quantity: parsedStock,
        type,
        size,
        difficulty_level,
        status: finalStatus,
      },
      { transaction }
    );

    if (uploadedFiles.length > 0) {
      const requestedPrimary = Number(primary_index);
      const primaryIdx =
        !Number.isNaN(requestedPrimary) &&
        requestedPrimary >= 0 &&
        requestedPrimary < uploadedFiles.length
          ? requestedPrimary
          : 0;

      const imageRows = uploadedFiles.map((file, idx) => ({
        product_id: product.id,
        image_url: file.path,
        public_id: file.filename,
        is_primary: idx === primaryIdx,
        alt_text: name.trim().slice(0, 100),
      }));

      await Images.bulkCreate(imageRows, { transaction });
    }

    if (hasAnyCareDetail(careDetails)) {
      await PlantCareDetail.create(
        {
          product_id: product.id,
          ...careDetails,
        },
        { transaction }
      );
    }

    await transaction.commit();

    const createdProduct = await Products.findByPk(product.id, {
      include: productInclude,
      order: [[{ model: Images, as: "images" }, "is_primary", "DESC"]],
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: createdProduct,
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    await cleanupUploadedFiles(uploadedFiles);
    console.error("createProduct error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// GET ALL PRODUCTS (search, filter, sort, pagination, stats)
const getAllProducts = async (req, res) => {
  try {
    const {
      search,
      category_id,
      status,
      type,
      size,
      difficulty_level,
      min_price,
      max_price,
      stock,
      sort,
    } = req.query;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (status && status !== "all") {
      whereClause.status = status;
    } else if (!status || status === "all") {
      whereClause.status = { [Op.ne]: "deleted" };
    }

    if (category_id && category_id !== "all") {
      const catId = Number(category_id);
      if (!Number.isNaN(catId) && catId > 0) {
        whereClause.category_id = catId;
      }
    }

    if (type && type !== "all" && VALID_TYPES.includes(type)) {
      whereClause.type = type;
    }

    if (size && size !== "all" && VALID_SIZES.includes(size)) {
      whereClause.size = size;
    }

    if (
      difficulty_level &&
      difficulty_level !== "all" &&
      VALID_DIFFICULTIES.includes(difficulty_level)
    ) {
      whereClause.difficulty_level = difficulty_level;
    }

    if (min_price || max_price) {
      whereClause.price = {};
      if (min_price && !Number.isNaN(Number(min_price))) {
        whereClause.price[Op.gte] = Number(min_price);
      }
      if (max_price && !Number.isNaN(Number(max_price))) {
        whereClause.price[Op.lte] = Number(max_price);
      }
    }

    if (stock === "in_stock") {
      whereClause.stock_quantity = { [Op.gt]: 0 };
    } else if (stock === "out_of_stock") {
      whereClause.stock_quantity = 0;
    } else if (stock === "low_stock") {
      whereClause.stock_quantity = { [Op.lte]: 5 };
    }

    if (search && search.trim()) {
      const term = search.trim();
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${term}%` } },
        { scientific_name: { [Op.iLike]: `%${term}%` } },
        { slug: { [Op.iLike]: `%${term}%` } },
      ];
    }

    let order = [["createdAt", "DESC"]];
    if (sort === "price_asc" || sort === "low_high") {
      order = [["price", "ASC"]];
    } else if (sort === "price_desc" || sort === "high_low") {
      order = [["price", "DESC"]];
    } else if (sort === "name_asc") {
      order = [["name", "ASC"]];
    }

    const [{ rows: products, count: total }, totalCount, activeCount, lowStockCount] =
      await Promise.all([
        Products.findAndCountAll({
          where: whereClause,
          include: productInclude,
          distinct: true,
          order: [...order, [{ model: Images, as: "images" }, "is_primary", "DESC"]],
          limit,
          offset,
        }),
        Products.count({ where: { status: { [Op.ne]: "deleted" } } }),
        Products.count({ where: { status: "active" } }),
        Products.count({
          where: {
            status: { [Op.ne]: "deleted" },
            stock_quantity: { [Op.lte]: 5 },
          },
        }),
      ]);

    return res.json({
      success: true,
      data: products,
      stats: {
        totalProducts: totalCount,
        activeProducts: activeCount,
        lowStockProducts: lowStockCount,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("getAllProducts error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET SINGLE PRODUCT BY ID OR SLUG
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const isNumeric = /^\d+$/.test(String(id));

    const product = await Products.findOne({
      where: isNumeric ? { id: Number(id) } : { slug: id },
      include: productInclude,
      order: [[{ model: Images, as: "images" }, "is_primary", "DESC"]],
    });

    if (!product || product.status === "deleted") {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("getProductById error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  const uploadedFiles = req.files || [];
  let transaction;

  try {
    const { id } = req.params;
    const {
      category_id,
      name,
      scientific_name,
      slug,
      description,
      price,
      discounted_price,
      stock_quantity,
      type,
      size,
      difficulty_level,
      status,
      keep_image_ids,
      primary_image,
    } = req.body;

    const product = await Products.findByPk(id, {
      include: [
        { model: Images, as: "images" },
        { model: PlantCareDetail, as: "care_details" },
      ],
    });

    if (!product || product.status === "deleted") {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const nextName = name !== undefined ? name.trim() : product.name;
    const nextSlug = slug !== undefined ? slugify(slug) : product.slug;
    const nextCategoryId =
      category_id !== undefined ? Number(category_id) : product.category_id;
    const nextPrice = price !== undefined ? Number(price) : Number(product.price);
    const nextStock =
      stock_quantity !== undefined
        ? Number(stock_quantity)
        : product.stock_quantity;

    let nextDiscount = product.discounted_price;
    if (discounted_price !== undefined) {
      nextDiscount =
        discounted_price === null || String(discounted_price).trim() === ""
          ? null
          : Number(discounted_price);
    }

    const nextType = type !== undefined ? type : product.type;
    const nextSize = size !== undefined ? size : product.size;
    const nextDifficulty =
      difficulty_level !== undefined ? difficulty_level : product.difficulty_level;
    const nextStatus = status !== undefined ? status : product.status;

    if (
      !nextName ||
      !nextSlug ||
      (description !== undefined && !description) ||
      Number.isNaN(nextCategoryId) ||
      nextCategoryId <= 0 ||
      Number.isNaN(nextPrice) ||
      nextPrice < 0 ||
      Number.isNaN(nextStock) ||
      nextStock < 0 ||
      !VALID_TYPES.includes(nextType) ||
      !VALID_SIZES.includes(nextSize) ||
      !VALID_DIFFICULTIES.includes(nextDifficulty) ||
      !VALID_STATUSES.includes(nextStatus)
    ) {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: "Invalid product details provided.",
      });
    }

    if (
      nextDiscount !== null &&
      (Number.isNaN(nextDiscount) || nextDiscount < 0 || nextDiscount > nextPrice)
    ) {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: "Discounted price must be between 0 and the original price.",
      });
    }

    if (nextSlug !== product.slug) {
      const duplicateSlug = await Products.findOne({
        where: {
          slug: nextSlug,
          id: { [Op.ne]: product.id },
        },
      });
      if (duplicateSlug) {
        await cleanupUploadedFiles(uploadedFiles);
        return res.status(409).json({
          success: false,
          message: "Another product already uses this slug.",
        });
      }
    }

    if (nextCategoryId !== product.category_id) {
      const cat = await Categories.findByPk(nextCategoryId);
      if (!cat || cat.status === "deleted") {
        await cleanupUploadedFiles(uploadedFiles);
        return res.status(404).json({
          success: false,
          message: "Selected category not found.",
        });
      }
    }

    const existingImages = product.images || [];
    const parsedKeepIds = parseKeepImageIds(keep_image_ids);
    const keepIdsSet =
      parsedKeepIds === null
        ? new Set(existingImages.map((img) => img.id))
        : new Set(parsedKeepIds);

    const retainedImages = existingImages.filter((img) => keepIdsSet.has(img.id));
    const removedImages = existingImages.filter((img) => !keepIdsSet.has(img.id));

    if (retainedImages.length + uploadedFiles.length > MAX_PRODUCT_IMAGES) {
      await cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: `Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.`,
      });
    }

    const careDetails = parseCareDetails(req.body);
    const publicIdsToDeleteAfterCommit = removedImages
      .map((img) => img.public_id)
      .filter(Boolean);

    transaction = await sequelize.transaction();

    await product.update(
      {
        category_id: nextCategoryId,
        name: nextName,
        scientific_name:
          scientific_name !== undefined
            ? scientific_name?.trim() || null
            : product.scientific_name,
        slug: nextSlug,
        description: description !== undefined ? description : product.description,
        price: nextPrice,
        discounted_price: nextDiscount,
        stock_quantity: nextStock,
        type: nextType,
        size: nextSize,
        difficulty_level: nextDifficulty,
        status: nextStatus,
      },
      { transaction }
    );

    if (removedImages.length > 0) {
      await Images.destroy({
        where: { id: removedImages.map((img) => img.id) },
        transaction,
      });
    }

    let createdImages = [];
    if (uploadedFiles.length > 0) {
      createdImages = await Images.bulkCreate(
        uploadedFiles.map((file) => ({
          product_id: product.id,
          image_url: file.path,
          public_id: file.filename,
          is_primary: false,
          alt_text: nextName.slice(0, 100),
        })),
        { transaction, returning: true }
      );
    }

    const allFinalImages = [...retainedImages, ...createdImages];
    if (allFinalImages.length > 0) {
      let targetPrimaryId = null;

      if (typeof primary_image === "string") {
        if (primary_image.startsWith("existing:")) {
          const existingId = Number(primary_image.split(":")[1]);
          if (retainedImages.some((img) => img.id === existingId)) {
            targetPrimaryId = existingId;
          }
        } else if (primary_image.startsWith("new:")) {
          const newIdx = Number(primary_image.split(":")[1]);
          if (createdImages[newIdx]) {
            targetPrimaryId = createdImages[newIdx].id;
          }
        }
      }

      if (!targetPrimaryId) {
        const alreadyPrimary = retainedImages.find((img) => img.is_primary);
        targetPrimaryId = alreadyPrimary ? alreadyPrimary.id : allFinalImages[0].id;
      }

      await Images.update(
        { is_primary: false },
        { where: { product_id: product.id }, transaction }
      );
      await Images.update(
        { is_primary: true },
        { where: { id: targetPrimaryId }, transaction }
      );
    }

    if (product.care_details) {
      await product.care_details.update(careDetails, { transaction });
    } else if (hasAnyCareDetail(careDetails)) {
      await PlantCareDetail.create(
        {
          product_id: product.id,
          ...careDetails,
        },
        { transaction }
      );
    }

    await transaction.commit();

    // Clean up removed Cloudinary assets only after DB commit succeeds
    await destroyCloudinaryIds(publicIdsToDeleteAfterCommit);

    const updatedProduct = await Products.findByPk(product.id, {
      include: productInclude,
      order: [[{ model: Images, as: "images" }, "is_primary", "DESC"]],
    });

    return res.json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    await cleanupUploadedFiles(uploadedFiles);
    console.error("updateProduct error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  let transaction;

  try {
    const { id } = req.params;

    const product = await Products.findByPk(id, {
      include: [{ model: Images, as: "images" }],
    });

    if (!product || product.status === "deleted") {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const orderReferenceCount = await OrderItems.count({
      where: { product_id: product.id },
    });

    if (orderReferenceCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          "Product is linked to existing orders and cannot be permanently deleted. Mark it inactive instead.",
      });
    }

    const imagePublicIds = (product.images || [])
      .map((img) => img.public_id)
      .filter(Boolean);

    transaction = await sequelize.transaction();
    await Images.destroy({ where: { product_id: product.id }, transaction });
    await PlantCareDetail.destroy({ where: { product_id: product.id }, transaction });
    await product.destroy({ transaction });
    await transaction.commit();

    await destroyCloudinaryIds(imagePublicIds);

    return res.json({
      success: true,
      message: "Product deleted permanently",
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    console.error("deleteProduct error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// BULK INACTIVE PRODUCTS
const bulkInactiveProducts = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Product ids array is required",
      });
    }

    const [affectedRows] = await Products.update(
      { status: "inactive" },
      {
        where: {
          id: ids,
          status: { [Op.ne]: "deleted" },
        },
      }
    );

    return res.json({
      success: true,
      message: "Products marked inactive successfully",
      affectedRows,
    });
  } catch (error) {
    console.error("bulkInactiveProducts error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  bulkInactiveProducts,
};
