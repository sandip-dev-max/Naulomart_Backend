import { Response } from "express";
import fs from "fs/promises";
import path from "path";
import { AuthRequest } from "../../middleware/auth";
import Product from "../../database/models/products.model";
import Category from "../../database/models/category.model";
import Brand from "../../database/models/brand.model";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../../utils/responseHelper";
import { Op } from "sequelize";

class ProductController {
  static async deleteFile(fileOrPath?: string | null) {
    if (!fileOrPath) return;

    try {
      let filePath = fileOrPath;

      if (!filePath.includes("/") && !filePath.includes("\\")) {
        filePath = path.resolve(process.cwd(), "src", "uploads", filePath);
      } else {
        filePath = path.resolve(process.cwd(), filePath);
      }

      try {
        await fs.access(filePath);
      } catch {
        return;
      }

      const uploadsDir = path.resolve(process.cwd(), "src", "uploads");
      if (filePath === uploadsDir) return;

      await fs.unlink(filePath);
    } catch (err) {
      console.error("❌ File delete error:", err);
    }
  }

  private static normalizeImages(value?: any): string[] {
    if (!value) return [];

    if (Array.isArray(value)) return value.filter(Boolean).map(String);

    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
      } catch {
        return value ? [value] : [];
      }
    }

    return [];
  }

  async addProduct(req: AuthRequest, res: Response) {
    const {
      productName,
      productDescription,
      productPrice,
      stockQty,
      categoryName,
      brandName,
    } = req.body;

    const category = await Category.findOne({ where: { categoryName } });
    if (!category) {
      return sendErrorResponse(res, "Category not found", 404);
    }

    const brand = await Brand.findOne({ where: { brandName } });
    if (!brand) {
      return sendErrorResponse(res, "Brand not found", 404);
    }

    const files = req.files as Express.Multer.File[];
    const productImages = files?.map((file) => file.filename) || [];

    const product = await Product.create({
      productName,
      productDescription,
      productPrice,
      stockQty,
      productImages,
      categoryId: category.id,
      brandId: brand.id,
      createdBy: req.user!.id,
    });

    return sendSuccessResponse(res, "Product added successfully", product, 201);
  }

  async getAllProducts(req: AuthRequest, res: Response) {
    const products = await Product.findAll({
      where: { isActive: true },
      include: [
        { model: Category, attributes: ["categoryName"] },
        { model: Brand, attributes: ["brandName", "brandImage"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    return sendSuccessResponse(res, "Products fetched", products, 200);
  }

  async getProductById(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      include: [
        { model: Category, attributes: ["categoryName"] },
        { model: Brand, attributes: ["brandName", "brandImage"] },
      ],
    });

    if (!product) {
      return sendErrorResponse(res, "Product not found", 404);
    }

    return sendSuccessResponse(res, "Product fetched", product, 200);
  }

  async getProductByName(req: AuthRequest, res: Response) {
    const { productName } = req.params;

    const product = await Product.findOne({
      where: { productName },
      include: [
        { model: Category, attributes: ["categoryName"] },
        { model: Brand, attributes: ["brandName", "brandImage"] },
      ],
    });

    if (!product) {
      return sendErrorResponse(res, "Product not found", 404);
    }

    return sendSuccessResponse(res, "Product fetched", product, 200);
  }

  async getProductsByBrand(req: AuthRequest, res: Response) {
    const { brandName } = req.params;

    const brand = await Brand.findOne({ where: { brandName } });
    if (!brand) {
      return sendErrorResponse(res, "Brand not found", 404);
    }

    const products = await Product.findAll({
      where: { brandId: brand.id, isActive: true },
      include: [
        { model: Brand, attributes: ["brandName", "brandImage"] },
        { model: Category, attributes: ["categoryName"] },
      ],
    });

    return sendSuccessResponse(res, "Products fetched", products, 200);
  }

  async getProductsByCategory(req: AuthRequest, res: Response) {
    const { categoryName } = req.params;

    const category = await Category.findOne({ where: { categoryName } });
    if (!category) {
      return sendErrorResponse(res, "Category not found", 404);
    }

    const products = await Product.findAll({
      where: { categoryId: category.id, isActive: true },
      include: [
        { model: Category, attributes: ["categoryName"] },
        { model: Brand, attributes: ["brandName", "brandImage"] },
      ],
    });

    return sendSuccessResponse(res, "Products fetched", products, 200);
  }

  async getMyProducts(req: AuthRequest, res: Response) {
    const userId = req.user!.id;
    const role = req.user!.role;

    const whereCondition: any = { isActive: true };

    if (role === "admin") {
      whereCondition.createdBy = userId;
    }

    const products = await Product.findAll({
      where: whereCondition,
      include: [
        { model: Category, attributes: ["categoryName"] },
        { model: Brand, attributes: ["brandName"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    return sendSuccessResponse(res, "Admin products fetched", products, 200);
  }

  async updateProduct(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return sendErrorResponse(res, "Product not found", 404);
    }

    const updateData: any = { ...req.body };

    if (req.body.categoryName) {
      const category = await Category.findOne({
        where: { categoryName: req.body.categoryName },
      });
      if (!category) {
        return sendErrorResponse(res, "Category not found", 404);
      }
      updateData.categoryId = category.id;
      delete updateData.categoryName;
    }

    if (req.body.brandName) {
      const brand = await Brand.findOne({
        where: { brandName: req.body.brandName },
      });
      if (!brand) {
        return sendErrorResponse(res, "Brand not found", 404);
      }
      updateData.brandId = brand.id;
      delete updateData.brandName;
    }

    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const oldImages = ProductController.normalizeImages(
        product.productImages,
      );
      for (const img of oldImages) {
        await ProductController.deleteFile(img);
      }

      updateData.productImages = files.map((f) => f.filename);
    }

    await product.update(updateData);

    return sendSuccessResponse(
      res,
      "Product updated successfully",
      product,
      200,
    );
  }

  async deleteProductById(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return sendErrorResponse(res, "Product not found", 404);
    }

    const images = ProductController.normalizeImages(product.productImages);
    for (const img of images) {
      await ProductController.deleteFile(img);
    }

    await product.destroy();

    return sendSuccessResponse(res, "Product deleted successfully", {}, 200);
  }

  async deleteProductByName(req: AuthRequest, res: Response) {
    const { productName } = req.params;

    const product = await Product.findOne({ where: { productName } });
    if (!product) {
      return sendErrorResponse(res, "Product not found", 404);
    }

    const images = ProductController.normalizeImages(product.productImages);
    for (const img of images) {
      await ProductController.deleteFile(img);
    }

    await product.destroy();

    return sendSuccessResponse(res, "Product deleted successfully", {}, 200);
  }

  async searchProducts(req: AuthRequest, res: Response) {
    const { q } = req.query;

    if (!q) {
      return sendErrorResponse(res, "Search query is required", 400);
    }

    const products = await Product.findAll({
      where: {
        isActive: true,
        productName: {
          [Op.like]: `%${q}%`,
        },
      },
      include: [
        { model: Category, attributes: ["categoryName"] },
        { model: Brand, attributes: ["brandName", "brandImage"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    return sendSuccessResponse(res, "Search results", products, 200);
  }
}

export default new ProductController();
