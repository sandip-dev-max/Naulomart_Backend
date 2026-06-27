import { Response } from "express";
import { AuthRequest } from "../../middleware/auth";
import BestDeals from "../../database/models/bestDeals.model";
import Product from "../../database/models/products.model";
import Category from "../../database/models/category.model";
import Brand from "../../database/models/brand.model";
import { Op, fn, col, where } from "sequelize";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../../utils/responseHelper";

class BestDealsController {
  async addBestDeal(req: AuthRequest, res: Response) {
    const { productName, categoryName, discountPercent } = req.body;

    if (!productName || !categoryName || discountPercent == null) {
      return sendErrorResponse(res, "All fields are required", 400);
    }

    const product = await Product.findOne({
      where: {
        productName: {
          [Op.eq]: productName,
        },
      },
    });

    if (!product) {
      return sendErrorResponse(res, "Product not found", 404);
    }

    const category = await Category.findOne({
      where: {
        categoryName: {
          [Op.eq]: categoryName,
        },
      },
    });

    if (!category) {
      return sendErrorResponse(res, "Category not found", 404);
    }

    const alreadyExists = await BestDeals.findOne({
      where: { productId: product.id },
    });

    if (alreadyExists) {
      return sendErrorResponse(res, "Product already in best deals", 400);
    }

    const bestDeal = await BestDeals.create({
      productId: product.id,
      categoryId: category.id,
      userId: req.user!.id,
      discountPercent,
    });

    return sendSuccessResponse(
      res,
      "Best deal added successfully",
      bestDeal,
      201,
    );
  }

  async getAllBestDeals(req: AuthRequest, res: Response) {
    const deals = await BestDeals.findAll({
      where: { isActive: true },
      include: [
        {
          model: Product,
          attributes: [
            "id",
            "productName",
            "productImages",
            "productDescription",
            "productPrice",
            "stockQty",
          ],
          include: [
            { model: Brand, attributes: ["brandName", "brandImage"] },
            { model: Category, attributes: ["categoryName"] },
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

    return sendSuccessResponse(res, "Best deals fetched", formattedDeals, 200);
  }

  async getBestDealById(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const deal = await BestDeals.findByPk(id, {
      include: [
        {
          model: Product,
          include: [
            { model: Brand, attributes: ["brandName", "brandImage"] },
            { model: Category, attributes: ["categoryName"] },
          ],
        },
      ],
    });

    if (!deal) {
      return sendErrorResponse(res, "Best deal not found", 404);
    }

    return sendSuccessResponse(res, "Best deal fetched", deal, 200);
  }

  async getBestDealsByCategory(req: AuthRequest, res: Response) {
    const { categoryName } = req.params;

    const category = await Category.findOne({ where: { categoryName } });
    if (!category) {
      return sendErrorResponse(res, "Category not found", 404);
    }

    const deals = await BestDeals.findAll({
      where: { categoryId: category.id, isActive: true },
      include: [
        {
          model: Product,
          include: [{ model: Brand, attributes: ["brandName", "brandImage"] }],
        },
      ],
    });

    return sendSuccessResponse(res, "Best deals fetched", deals, 200);
  }

  async updateBestDeal(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { discountPercent, isActive } = req.body;

    const deal = await BestDeals.findByPk(id);
    if (!deal) {
      return sendErrorResponse(res, "Best deal not found", 404);
    }

    if (discountPercent !== undefined) {
      deal.discountPercent = discountPercent;
    }

    if (isActive !== undefined) {
      deal.isActive = isActive;
    }

    await deal.save();

    return sendSuccessResponse(
      res,
      "Best deal updated successfully",
      deal,
      200,
    );
  }

  async deleteBestDeal(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const deal = await BestDeals.findByPk(id);
    if (!deal) {
      return sendErrorResponse(res, "Best deal not found", 404);
    }

    await deal.destroy();

    return sendSuccessResponse(res, "Best deal deleted", {}, 200);
  }

  async getBestDealsByBrand(req: AuthRequest, res: Response) {
    const { brandName } = req.params;

    if (!brandName) {
      return sendErrorResponse(res, "Brand name is required", 400);
    }

    const deals = await BestDeals.findAll({
      where: { isActive: true },
      include: [
        {
          model: Product,
          include: [
            {
              model: Brand,
              where: where(
                fn("LOWER", col("product->brand.brandName")),
                brandName.toLowerCase(),
              ),
              attributes: ["brandName", "brandImage"],
            },
            {
              model: Category,
              attributes: ["categoryName"],
            },
          ],
        },
      ],
    });

    return sendSuccessResponse(res, "Best deals fetched", deals, 200);
  }
}

export default new BestDealsController();
