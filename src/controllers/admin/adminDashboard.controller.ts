import { Request, Response } from "express";
import User from "../../database/models/user.model";
import Product from "../../database/models/products.model";
import Order from "../../database/models/order.model";
import OrderDetail from "../../database/models/orderDetail.model";
import BestDeals from "../../database/models/bestDeals.model";
import { sendSuccessResponse } from "../../utils/responseHelper";
import { fn, col } from "sequelize";

class AdminDashboardController {
  async getDashboard(req: Request, res: Response) {
    try {
      const [
        totalUsers,
        totalProducts,
        totalOrders,
        totalBestDeals,
        totalRevenue,
      ] = await Promise.all([
        User.count(),
        Product.count(),
        Order.count(),
        BestDeals.count(),
        Order.sum("totalAmount"),
      ]);

      const revenueBySeller = await OrderDetail.findAll({
        attributes: [
          [col("product.creator.id"), "sellerId"],
          [col("product.creator.name"), "sellerName"],
          [fn("SUM", col("priceAtPurchase")), "revenue"],
        ],
        include: [
          {
            model: Product,
            as: "product",
            attributes: [],
            include: [
              {
                model: User,
                as: "creator",
                attributes: [],
              },
            ],
          },
        ],
        group: ["product.creator.id", "product.creator.name"],
        raw: true,
      });

      return sendSuccessResponse(
        res,
        "Dashboard data fetched",
        {
          totalUsers,
          totalProducts,
          totalOrders,
          totalBestDeals,
          totalRevenue: totalRevenue || 0,
          revenueBySeller,
        },
        200,
      );
    } catch (err) {
      console.error("❌ Dashboard error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
}

export default new AdminDashboardController();
