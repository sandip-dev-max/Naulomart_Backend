"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cart_model_1 = __importDefault(require("../../database/models/cart.model"));
const products_model_1 = __importDefault(require("../../database/models/products.model"));
const category_model_1 = __importDefault(require("../../database/models/category.model"));
const bestDeals_model_1 = __importDefault(require("../../database/models/bestDeals.model"));
const responseHelper_1 = require("../../utils/responseHelper");
class CartController {
    async addToCart(req, res) {
        const userId = req.user.id;
        const { productId, quantity, bestDealsId } = req.body;
        if (!productId || !quantity || quantity <= 0) {
            (0, responseHelper_1.sendErrorResponse)(res, "Invalid product or quantity", 400);
            return;
        }
        const pid = Number(productId);
        const dealId = bestDealsId ? Number(bestDealsId) : null;
        const product = await products_model_1.default.findByPk(pid);
        if (!product || !product.isActive) {
            (0, responseHelper_1.sendErrorResponse)(res, "Product not available", 404);
            return;
        }
        if (quantity > product.stockQty) {
            (0, responseHelper_1.sendErrorResponse)(res, "Insufficient stock", 400);
            return;
        }
        if (dealId) {
            const deal = await bestDeals_model_1.default.findByPk(dealId);
            if (!deal || !deal.isActive) {
                (0, responseHelper_1.sendErrorResponse)(res, "Best deal not available", 404);
                return;
            }
        }
        const cartItem = await cart_model_1.default.findOne({
            where: {
                userId,
                productId: pid,
                bestDealId: dealId,
            },
        });
        if (cartItem) {
            cartItem.quantity += quantity;
            await cartItem.save();
        }
        else {
            await cart_model_1.default.create({
                userId,
                productId: pid,
                bestDealId: dealId,
                quantity,
            });
        }
        (0, responseHelper_1.sendSuccessResponse)(res, "Added to cart", {}, 200);
    }
    async getMyCart(req, res) {
        const userId = req.user.id;
        const cartItems = await cart_model_1.default.findAll({
            where: { userId },
            include: [
                {
                    model: products_model_1.default,
                    attributes: [
                        "id",
                        "productName",
                        "productImages",
                        "productDescription",
                        "productPrice",
                    ],
                    include: [{ model: category_model_1.default, attributes: ["id", "categoryName"] }],
                },
                {
                    model: bestDeals_model_1.default,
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
        (0, responseHelper_1.sendSuccessResponse)(res, "Cart fetched", { items, subtotal }, 200);
    }
    async updateMyCartItem(req, res) {
        const userId = req.user.id;
        const productId = Number(req.params.productId);
        const { quantity, bestDealId } = req.body;
        if (quantity <= 0) {
            (0, responseHelper_1.sendErrorResponse)(res, "Quantity must be greater than 0", 400);
            return;
        }
        const cartItem = await cart_model_1.default.findOne({
            where: {
                userId,
                productId,
                bestDealId: bestDealId ?? null,
            },
        });
        if (!cartItem) {
            (0, responseHelper_1.sendErrorResponse)(res, "Cart item not found", 404);
            return;
        }
        cartItem.quantity = quantity;
        await cartItem.save();
        (0, responseHelper_1.sendSuccessResponse)(res, "Cart updated", [], 200);
    }
    async deleteMyCartItem(req, res) {
        const userId = req.user.id;
        const productId = Number(req.params.productId);
        const bestDealId = req.query.bestDealId
            ? Number(req.query.bestDealId)
            : null;
        const cartItem = await cart_model_1.default.findOne({
            where: { userId, productId, bestDealId },
        });
        if (!cartItem) {
            (0, responseHelper_1.sendErrorResponse)(res, "Cart item not found", 404);
            return;
        }
        await cartItem.destroy();
        (0, responseHelper_1.sendSuccessResponse)(res, "Cart item removed", [], 200);
    }
    async clearMyCart(req, res) {
        const userId = req.user.id;
        await cart_model_1.default.destroy({ where: { userId } });
        (0, responseHelper_1.sendSuccessResponse)(res, "Cart cleared", [], 200);
    }
}
exports.default = new CartController();
//# sourceMappingURL=cart.controller.js.map