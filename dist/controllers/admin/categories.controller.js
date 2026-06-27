"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const category_model_1 = __importDefault(require("../../database/models/category.model"));
const responseHelper_1 = require("../../utils/responseHelper");
class CategoryController {
    async getAllCategories(req, res) {
        const categories = await category_model_1.default.findAll();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Categories fetched", categories, 200);
    }
    async getCategoryById(req, res) {
        const { id } = req.params;
        const category = await category_model_1.default.findByPk(id);
        if (!category) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Category fetched", category, 200);
    }
    async addCategory(req, res) {
        const { categoryName } = req.body;
        const category = await category_model_1.default.create({ categoryName });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Category added", category, 200);
    }
    async updateCategory(req, res) {
        const { id } = req.params;
        const { categoryName } = req.body;
        const category = await category_model_1.default.findByPk(id);
        if (!category) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
        }
        category.categoryName = categoryName;
        await category.save();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Category updated", category, 200);
    }
    async deleteCategory(req, res) {
        const { id } = req.params;
        const category = await category_model_1.default.findByPk(id);
        if (!category) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Category not found", 404);
        }
        await category.destroy();
        return (0, responseHelper_1.sendSuccessResponse)(res, "Category deleted", category, 200);
    }
}
exports.default = new CategoryController();
//# sourceMappingURL=categories.controller.js.map