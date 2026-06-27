"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bestDeals_model_1 = __importDefault(require("../../database/models/bestDeals.model"));
const products_model_1 = __importDefault(require("../../database/models/products.model"));
const category_model_1 = __importDefault(require("../../database/models/category.model"));
const brand_model_1 = __importDefault(require("../../database/models/brand.model"));
const sequelize_1 = require("sequelize");
const responseHelper_1 = require("../../utils/responseHelper");
class BestDealsController {
    async addBestDeal(req, res) {
        const { productName, categoryName, discountPercent } = req.body;
        if (!productName || !categoryName || discountPercent == null) {
            return (0, responseHelper_1.sendErrorResponse)(res, "All fields are required", 400);
        }
        const product = await products_model_1.default.findOne({
            where: {
                productName: {
                    [sequelize_1.Op.eq]: productName,
                },
            },
        });
        if (!product) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Product not found", 404);
        }
        const category = await category_model_1.default.findOne({
            where: {
                categoryName: {
                    [sequelize_1.Op.eq]: categoryName,
                },
            },
        });
        if (!category) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
        }
        const alreadyExists = await bestDeals_model_1.default.findOne({
            where: { productId: product.id },
        });
        if (alreadyExists) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Product already in best deals", 400);
        }
        const bestDeal = await bestDeals_model_1.default.create({
            productId: product.id,
            categoryId: category.id,
            userId: req.user.id,
            discountPercent,
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Best deal added successfully", bestDeal, 201);
    }
    async getAllBestDeals(req, res) {
        const deals = await bestDeals_model_1.default.findAll({
            where: { isActive: true },
            include: [
                {
                    model: products_model_1.default,
                    attributes: [
                        "id",
                        "productName",
                        "productImages",
                        "productDescription",
                        "productPrice",
                        "stockQty",
                    ],
                    include: [
                        { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
                        { model: category_model_1.default, attributes: ["categoryName"] },
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
        });
        const formattedDeals = deals.map((deal) => ({
            bestDealId: deal.id,
            discountPercent: deal.discountPercent,
            productId: deal.product.id,
            product: deal.product,
        }));
        return (0, responseHelper_1.sendSuccessResponse)(res, "Best deals fetched", formattedDeals, 200);
    }
    async getBestDealById(req, res) {
        const { id } = req.params;
        const deal = await bestDeals_model_1.default.findByPk(id, {
            include: [
                {
                    model: products_model_1.default,
                    include: [
                        { model: brand_model_1.default, attributes: ["brandName", "brandImage"] },
                        { model: category_model_1.default, attributes: ["categoryName"] },
                    ],
                },
            ],
        });
        if (!deal) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Best deal not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Best deal fetched", deal, 200);
    }
    async getBestDealsByCategory(req, res) {
        const { categoryName } = req.params;
        const category = await category_model_1.default.findOne({ where: { categoryName } });
        if (!category) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
        }
        const deals = await bestDeals_model_1.default.findAll({
            where: { categoryId: category.id, isActive: true },
            include: [
                {
                    model: products_model_1.default,
                    include: [{ model: brand_model_1.default, attributes: ["brandName", "brandImage"] }],
                },
            ],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Best deals fetched", deals, 200);
    }
    async updateBestDeal(req, res) {
        const { id } = req.params;
        const { discountPercent, isActive } = req.body;
        const deal = await bestDeals_model_1.default.findByPk(id);
        if (!deal) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Best deal not found", 404);
        }
        if (discountPercent !== undefined) {
            deal.discountPercent = discountPercent;
        }
        if (isActive !== undefined) {
            deal.isActive = isActive;
        }
        await deal.save();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Best deal updated successfully", deal, 200);
    }
    async deleteBestDeal(req, res) {
        const { id } = req.params;
        const deal = await bestDeals_model_1.default.findByPk(id);
        if (!deal) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Best deal not found", 404);
        }
        await deal.destroy();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Best deal deleted", {}, 200);
    }
    async getBestDealsByBrand(req, res) {
        const { brandName } = req.params;
        if (!brandName) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Brand name is required", 400);
        }
        const deals = await bestDeals_model_1.default.findAll({
            where: { isActive: true },
            include: [
                {
                    model: products_model_1.default,
                    include: [
                        {
                            model: brand_model_1.default,
                            where: (0, sequelize_1.where)((0, sequelize_1.fn)("LOWER", (0, sequelize_1.col)("product->brand.brandName")), brandName.toLowerCase()),
                            attributes: ["brandName", "brandImage"],
                        },
                        {
                            model: category_model_1.default,
                            attributes: ["categoryName"],
                        },
                    ],
                },
            ],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Best deals fetched", deals, 200);
    }
}
exports.default = new BestDealsController();
//# sourceMappingURL=bestDeals.controller.js.map