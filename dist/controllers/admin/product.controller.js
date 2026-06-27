"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const products_model_1 = __importDefault(require("../../database/models/products.model"));
const category_model_1 = __importDefault(require("../../database/models/category.model"));
const brand_model_1 = __importDefault(require("../../database/models/brand.model"));
const responseHelper_1 = require("../../utils/responseHelper");
const sequelize_1 = require("sequelize");
class ProductController {
    static async deleteFile(fileOrPath) {
        if (!fileOrPath)
            return;
        try {
            let filePath = fileOrPath;
            if (!filePath.includes("/") && !filePath.includes("\\")) {
                filePath = path_1.default.resolve(process.cwd(), "src", "uploads", filePath);
            }
            else {
                filePath = path_1.default.resolve(process.cwd(), filePath);
            }
            try {
                await promises_1.default.access(filePath);
            }
            catch {
                return;
            }
            const uploadsDir = path_1.default.resolve(process.cwd(), "src", "uploads");
            if (filePath === uploadsDir)
                return;
            await promises_1.default.unlink(filePath);
        }
        catch (err) {
            console.error("❌ File delete error:", err);
        }
    }
    static normalizeImages(value) {
        if (!value)
            return [];
        if (Array.isArray(value))
            return value.filter(Boolean).map(String);
        if (typeof value === "string") {
            try {
                const parsed = JSON.parse(value);
                if (Array.isArray(parsed))
                    return parsed.filter(Boolean).map(String);
            }
            catch {
                return value ? [value] : [];
            }
        }
        return [];
    }
    async addProduct(req, res) {
        const { productName, productDescription, productPrice, stockQty, categoryName, brandName, } = req.body;
        const category = await category_model_1.default.findOne({ where: { categoryName } });
        if (!category) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
        }
        const brand = await brand_model_1.default.findOne({ where: { brandName } });
        if (!brand) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Brand not found", 404);
        }
        const files = req.files;
        const productImages = files?.map((file) => file.filename) || [];
        const product = await products_model_1.default.create({
            productName,
            productDescription,
            productPrice,
            stockQty,
            productImages,
            categoryId: category.id,
            brandId: brand.id,
            createdBy: req.user.id,
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Product added successfully", product, 201);
    }
    async getAllProducts(req, res) {
        const products = await products_model_1.default.findAll({
            where: { isActive: true },
            include: [
                { model: category_model_1.default, attributes: ["categoryName"] },
                { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
            ],
            order: [["createdAt", "DESC"]],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Products fetched", products, 200);
    }
    async getProductById(req, res) {
        const { id } = req.params;
        const product = await products_model_1.default.findByPk(id, {
            include: [
                { model: category_model_1.default, attributes: ["categoryName"] },
                { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
            ],
        });
        if (!product) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Product not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Product fetched", product, 200);
    }
    async getProductByName(req, res) {
        const { productName } = req.params;
        const product = await products_model_1.default.findOne({
            where: { productName },
            include: [
                { model: category_model_1.default, attributes: ["categoryName"] },
                { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
            ],
        });
        if (!product) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Product not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Product fetched", product, 200);
    }
    async getProductsByBrand(req, res) {
        const { brandName } = req.params;
        const brand = await brand_model_1.default.findOne({ where: { brandName } });
        if (!brand) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Brand not found", 404);
        }
        const products = await products_model_1.default.findAll({
            where: { brandId: brand.id, isActive: true },
            include: [
                { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
                { model: category_model_1.default, attributes: ["categoryName"] },
            ],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Products fetched", products, 200);
    }
    async getProductsByCategory(req, res) {
        const { categoryName } = req.params;
        const category = await category_model_1.default.findOne({ where: { categoryName } });
        if (!category) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
        }
        const products = await products_model_1.default.findAll({
            where: { categoryId: category.id, isActive: true },
            include: [
                { model: category_model_1.default, attributes: ["categoryName"] },
                { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
            ],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Products fetched", products, 200);
    }
    async getMyProducts(req, res) {
        const userId = req.user.id;
        const role = req.user.role;
        const whereCondition = { isActive: true };
        if (role === "admin") {
            whereCondition.createdBy = userId;
        }
        const products = await products_model_1.default.findAll({
            where: whereCondition,
            include: [
                { model: category_model_1.default, attributes: ["categoryName"] },
                { model: brand_model_1.default, attributes: ["brandName"] },
            ],
            order: [["createdAt", "DESC"]],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Admin products fetched", products, 200);
    }
    async updateProduct(req, res) {
        const { id } = req.params;
        const product = await products_model_1.default.findByPk(id);
        if (!product) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Product not found", 404);
        }
        const updateData = { ...req.body };
        if (req.body.categoryName) {
            const category = await category_model_1.default.findOne({
                where: { categoryName: req.body.categoryName },
            });
            if (!category) {
                return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
            }
            updateData.categoryId = category.id;
            delete updateData.categoryName;
        }
        if (req.body.brandName) {
            const brand = await brand_model_1.default.findOne({
                where: { brandName: req.body.brandName },
            });
            if (!brand) {
                return (0, responseHelper_1.sendErrorResponse)(res, "Brand not found", 404);
            }
            updateData.brandId = brand.id;
            delete updateData.brandName;
        }
        const files = req.files;
        if (files && files.length > 0) {
            const oldImages = ProductController.normalizeImages(product.productImages);
            for (const img of oldImages) {
                await ProductController.deleteFile(img);
            }
            updateData.productImages = files.map((f) => f.filename);
        }
        await product.update(updateData);
        return (0, responseHelper_1.sendSuccessResponse)(res, "Product updated successfully", product, 200);
    }
    async deleteProductById(req, res) {
        const { id } = req.params;
        const product = await products_model_1.default.findByPk(id);
        if (!product) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Product not found", 404);
        }
        const images = ProductController.normalizeImages(product.productImages);
        for (const img of images) {
            await ProductController.deleteFile(img);
        }
        await product.destroy();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Product deleted successfully", {}, 200);
    }
    async deleteProductByName(req, res) {
        const { productName } = req.params;
        const product = await products_model_1.default.findOne({ where: { productName } });
        if (!product) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Product not found", 404);
        }
        const images = ProductController.normalizeImages(product.productImages);
        for (const img of images) {
            await ProductController.deleteFile(img);
        }
        await product.destroy();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Product deleted successfully", {}, 200);
    }
    async searchProducts(req, res) {
        const { q } = req.query;
        if (!q) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Search query is required", 400);
        }
        const products = await products_model_1.default.findAll({
            where: {
                isActive: true,
                productName: {
                    [sequelize_1.Op.like]: `%${q}%`,
                },
            },
            include: [
                { model: category_model_1.default, attributes: ["categoryName"] },
                { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
            ],
            order: [["createdAt", "DESC"]],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Search results", products, 200);
    }
}
exports.default = new ProductController();
//# sourceMappingURL=product.controller.js.map