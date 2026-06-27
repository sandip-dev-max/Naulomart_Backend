import { Response } from "express";
import { AuthRequest } from "../../middleware/auth";
import Cart from "../../database/models/cart.model";
import Product from "../../database/models/products.model";
import Category from "../../database/models/category.model";
import BestDeal from "../../database/models/bestDeals.model";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../../utils/responseHelper";

class CartController {
  async addToCart(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    const { productId, quantity, bestDealsId } = req.body;

    if (!productId || !quantity || quantity <= 0) {
      sendErrorResponse(res, "Invalid product or quantity", 400);
      return;
    }

    const pid = Number(productId);
    const dealId = bestDealsId ? Number(bestDealsId) : null;

    const product = await Product.findByPk(pid);
    if (!product || !product.isActive) {
      sendErrorResponse(res, "Product not available", 404);
      return;
    }

    if (quantity > product.stockQty) {
      sendErrorResponse(res, "Insufficient stock", 400);
      return;
    }

    if (dealId) {
      const deal = await BestDeal.findByPk(dealId);
      if (!deal || !deal.isActive) {
        sendErrorResponse(res, "Best deal not available", 404);
        return;
      }
    }

    const cartItem = await Cart.findOne({
      where: {
        userId,
        productId: pid,
        bestDealId: dealId,
      },
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      await Cart.create({
        userId,
        productId: pid,
        bestDealId: dealId,
        quantity,
      });
    }

    sendSuccessResponse(res, "Added to cart", {}, 200);
  }

  async getMyCart(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;

    const cartItems = await Cart.findAll({
      where: { userId },
      include: [
        {
          model: Product,
          attributes: [
            "id",
            "productName",
            "productImages",
            "productDescription",
            "productPrice",
          ],
          include: [{ model: Category, attributes: ["id", "categoryName"] }],
        },
        {
          model: BestDeal,
          attributes: ["id", "discountPercent"],
          required: false,
        },
      ],
    });

    let subtotal = 0;

    const items = cartItems.map((item) => {
      const price = Number(item.product.productPrice);
      const discount = item.bestDeal
        ? (price * item.bestDeal.discountPercent) / 100
        : 0;

      const finalPrice = price - discount;
      const total = finalPrice * item.quantity;

      subtotal += total;

      return {
        id: item.id,
        productId: item.productId,
        bestDealId: item.bestDealId,
        quantity: item.quantity,
        product: item.product,
        bestDeal: item.bestDeal || null,
        itemTotal: total,
      };
    });

    sendSuccessResponse(res, "Cart fetched", { items, subtotal }, 200);
  }

  async updateMyCartItem(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    const productId = Number(req.params.productId);
    const { quantity, bestDealId } = req.body;

    if (quantity <= 0) {
      sendErrorResponse(res, "Quantity must be greater than 0", 400);
      return;
    }

    const cartItem = await Cart.findOne({
      where: {
        userId,
        productId,
        bestDealId: bestDealId ?? null,
      },
    });

    if (!cartItem) {
      sendErrorResponse(res, "Cart item not found", 404);
      return;
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    sendSuccessResponse(res, "Cart updated", [], 200);
  }

  async deleteMyCartItem(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    const productId = Number(req.params.productId);
    const bestDealId = req.query.bestDealId
      ? Number(req.query.bestDealId)
      : null;

    const cartItem = await Cart.findOne({
      where: { userId, productId, bestDealId },
    });

    if (!cartItem) {
      sendErrorResponse(res, "Cart item not found", 404);
      return;
    }

    await cartItem.destroy();
    sendSuccessResponse(res, "Cart item removed", [], 200);
  }

  async clearMyCart(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    await Cart.destroy({ where: { userId } });
    sendSuccessResponse(res, "Cart cleared", [], 200);
  }
}

export default new CartController();
