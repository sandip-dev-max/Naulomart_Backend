import { Response } from "express";
import Category from "../../database/models/category.model";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../../utils/responseHelper";

class CategoryController {
  async getAllCategories(req: any, res: Response) {
    const categories = await Category.findAll();
    return sendSuccessResponse(res, "Categories fetched", categories, 200);
  }
  async getCategoryById(req: any, res: Response) {
    const { id } = req.params;
    const category = await Category.findByPk(id);
    if (!category) {
      return sendErrorResponse(res, "Category not found", 404);
    }
    return sendSuccessResponse(res, "Category fetched", category, 200);
  }
  async addCategory(req: any, res: Response) {
    const { categoryName } = req.body;
    const category = await Category.create({ categoryName });
    return sendSuccessResponse(res, "Category added", category, 200);
  }
  async updateCategory(req: any, res: Response) {
    const { id } = req.params;
    const { categoryName } = req.body;
    const category = await Category.findByPk(id);
    if (!category) {
      return sendErrorResponse(res, "Category not found", 404);
    }
    category.categoryName = categoryName;
    await category.save();
    return sendSuccessResponse(res, "Category updated", category, 200);
  }
  async deleteCategory(req: any, res: Response) {
    const { id } = req.params;
    const category = await Category.findByPk(id);
    if (!category) {
      return sendErrorResponse(res, "Category not found", 404);
    }
    await category.destroy();
    return sendSuccessResponse(res, "Category deleted", category, 200);
  }
}

export default new CategoryController();
