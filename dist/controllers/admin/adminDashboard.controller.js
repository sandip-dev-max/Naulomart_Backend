"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_1 = __importDefault(require("../../database/models/user.model"));
const products_model_1 = __importDefault(require("../../database/models/products.model"));
const order_model_1 = __importDefault(require("../../database/models/order.model"));
const orderDetail_model_1 = __importDefault(require("../../database/models/orderDetail.model"));
const bestDeals_model_1 = __importDefault(require("../../database/models/bestDeals.model"));
const responseHelper_1 = require("../../utils/responseHelper");
const sequelize_1 = require("sequelize");
class AdminDashboardController {
    async getDashboard(req, res) {
        try {
            const [totalUsers, totalProducts, totalOrders, totalBestDeals, totalRevenue,] = await Promise.all([
                user_model_1.default.count(),
                products_model_1.default.count(),
                order_model_1.default.count(),
                bestDeals_model_1.default.count(),
                order_model_1.default.sum("totalAmount"),
            ]);
            const revenueBySeller = await orderDetail_model_1.default.findAll({
                attributes: [
                    [(0, sequelize_1.col)("product.creator.id"), "sellerId"],
                    [(0, sequelize_1.col)("product.creator.name"), "sellerName"],
                    [(0, sequelize_1.fn)("SUM", (0, sequelize_1.col)("priceAtPurchase")), "revenue"],
                ],
                include: [
                    {
                        model: products_model_1.default,
                        as: "product",
                        attributes: [],
                        include: [
                            {
                                model: user_model_1.default,
                                as: "creator",
                                attributes: [],
                            },
                        ],
                    },
                ],
                group: ["product.creator.id", "product.creator.name"],
                raw: true,
            });
            return (0, responseHelper_1.sendSuccessResponse)(res, "Dashboard data fetched", {
                totalUsers,
                totalProducts,
                totalOrders,
                totalBestDeals,
                totalRevenue: totalRevenue || 0,
                revenueBySeller,
            }, 200);
        }
        catch (err) {
            console.error("❌ Dashboard error:", err);
            return res.status(500).json({
                success: false,
                message: "Server error",
            });
        }
    }
}
exports.default = new AdminDashboardController();
//# sourceMappingURL=adminDashboard.controller.js.map