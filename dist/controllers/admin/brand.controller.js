"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const brand_model_1 = __importDefault(require("../../database/models/brand.model"));
const responseHelper_1 = require("../../utils/responseHelper");
const fileHelper_1 = require("../../utils/fileHelper");
class BrandController {
    async addBrand(req, res) {
        const { brandName } = req.body;
        const exists = await brand_model_1.default.findOne({ where: { brandName } });
        if (exists) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Brand already exists", 400);
        }
        const file = req.file;
        const brand = await brand_model_1.default.create({
            brandName,
            brandImage: file ? file.filename : null,
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Brand created", brand, 201);
    }
    async getAllBrands(req, res) {
        const brands = await brand_model_1.default.findAll({
            attributes: ["id", "brandName", "brandImage"],
            order: [["brandName", "ASC"]],
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Brands fetched", brands, 200);
    }
    async getBrandByName(req, res) {
        const { brandName } = req.params;
        const brand = await brand_model_1.default.findOne({ where: { brandName } });
        if (!brand) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Brand not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Brand fetched", brand, 200);
    }
    async updateBrand(req, res) {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Invalid brand ID", 400);
        }
        const brand = await brand_model_1.default.findByPk(id);
        if (!brand) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Brand not found", 404);
        }
        const { brandName } = req.body;
        if (brandName) {
            const exists = await brand_model_1.default.findOne({
                where: {
                    brandName,
                    id: { [sequelize_1.Op.ne]: id },
                },
            });
            if (exists) {
                return (0, responseHelper_1.sendErrorResponse)(res, "Brand already exists", 400);
            }
            brand.brandName = brandName;
        }
        const file = req.file;
        if (file) {
            if (brand.brandImage) {
                await (0, fileHelper_1.deleteFile)(brand.brandImage);
            }
            brand.brandImage = file.filename;
        }
        await brand.save();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Brand updated", brand, 200);
    }
    async deleteBrand(req, res) {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Invalid brand ID", 400);
        }
        const brand = await brand_model_1.default.findByPk(id);
        if (!brand) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Brand not found", 404);
        }
        if (brand.brandImage) {
            await (0, fileHelper_1.deleteFile)(brand.brandImage);
        }
        await brand.destroy();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Brand deleted", {}, 200);
    }
}
exports.default = new BrandController();
//# sourceMappingURL=brand.controller.js.map