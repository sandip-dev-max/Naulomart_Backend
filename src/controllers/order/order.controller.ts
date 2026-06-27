import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/auth";

import Cart from "../../database/models/cart.model";
import { checkRequiredFields } from "../../utils/validateFields";
import axios from "axios";
import {
  KhaltiResponse,
  OrderData,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  TransactionStatus,
  TransactionVerificationResponse,
} from "../../types/orderTypes";
import {
  sendSuccessResponse,
  sendErrorResponse,
} from "../../utils/responseHelper";
import Payment from "../../database/models/payment.model";
import Order from "../../database/models/order.model";
import OrderDetail from "../../database/models/orderDetail.model";
import User from "../../database/models/user.model";
import Category from "../../database/models/category.model";
import Product from "../../database/models/products.model";
import sequelize from "../../database/connection";

class ExtendedOrder extends Order {
  declare paymentId: string;
}

class OrderController {
  async createOrder(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;

    if (
      !checkRequiredFields(
        req.body,
        ["phoneNumber", "shippingAddress", "paymentDetails"],
        res,
      )
    )
      return;

    const { phoneNumber, shippingAddress, paymentDetails } = req.body;

    const transaction = await sequelize.transaction();

    if (!/^\d{10}$/.test(phoneNumber)) {
      await transaction.rollback();
      sendErrorResponse(res, "Phone number must be 10 digits", 400);
      return;
    }

    try {
      const cartItems = await Cart.findAll({
        where: { userId },
        include: [Product],
        transaction,
      });

      if (!cartItems.length) {
        await transaction.rollback();
        sendErrorResponse(res, "Cart is empty", 400);
        return;
      }

      let totalAmount = 0;
      const orderItemsPayload = [];

      for (const item of cartItems) {
        const price = Number(item.product.productPrice);
        const total = price * item.quantity;
        totalAmount += total;

        orderItemsPayload.push({
          productId: item.productId,
          bestDealsId: item.bestDealId ?? null,
          quantity: item.quantity,
          priceAtPurchase: price,
        });
      }

      const payment = await Payment.create(
        {
          paymentMethod: paymentDetails.paymentMethod,
          paymentStatus: PaymentStatus.Unpaid,
        },
        { transaction },
      );

      const order = await Order.create(
        {
          userId,
          phoneNumber,
          shippingAddress,
          totalAmount,
          paymentId: payment.id,
        },
        { transaction },
      );

      for (const item of orderItemsPayload) {
        await OrderDetail.create(
          {
            ...item,
            orderId: order.id,
          },
          { transaction },
        );
      }

      await Cart.destroy({ where: { userId }, transaction });

      if (paymentDetails.paymentMethod === PaymentMethod.Khalti) {
        const response = await axios.post(
          "https://dev.khalti.com/api/v2/epayment/initiate/",
          {
            return_url: "http://localhost:5173/success",
            purchase_order_id: order.id,
            amount: totalAmount * 100,
            website_url: process.env.BASE_URL,
            purchase_order_name: `order_${order.id}`,
          },
          {
            headers: {
              Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
            },
          },
        );

        payment.pidx = response.data.pidx;
        await payment.save({ transaction });

        await transaction.commit();
        sendSuccessResponse(
          res,
          "Khalti payment initiated",
          response.data,
          200,
        );
        return;
      }

      await transaction.commit();
      sendSuccessResponse(res, "Order placed successfully", order, 201);
    } catch (error) {
      await transaction.rollback();
      sendErrorResponse(res, "Order creation failed", 500);
    }
  }

  async verifyPayment(req: AuthRequest, res: Response): Promise<void> {
    const { pidx } = req.body;
    if (!pidx) {
      sendErrorResponse(res, "Pidx is required", 400);
      return;
    }

    try {
      const response = await axios.post(
        "https://a.khalti.com/api/v2/epayment/lookup/",
        { pidx },
        {
          headers: {
            Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
          },
        },
      );

      const data: TransactionVerificationResponse = response.data;

      if (data.status === TransactionStatus.Completed) {
        await Payment.update(
          { paymentStatus: PaymentStatus.Paid },
          { where: { pidx } },
        );
        sendSuccessResponse(res, "Payment verified", data, 200);
      } else {
        sendErrorResponse(res, "Payment not verified", 400);
      }
    } catch (error) {
      sendErrorResponse(res, "Failed to verify payment", 500);
    }
  }

  async fetchMyOrders(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user?.id;

    const orders = await Order.findAll({
      where: { userId },
      include: [
        {
          model: Payment,
          attributes: ["paymentMethod", "paymentStatus"],
        },
        {
          model: OrderDetail,
          include: [
            {
              model: Product,
              include: [{ model: Category, attributes: ["categoryName"] }],
            },
          ],
        },
        {
          model: User,
          attributes: ["name", "email"],
        },
      ],
    });

    if (!orders.length) {
      sendErrorResponse(res, "No orders found", 404);
      return;
    }

    sendSuccessResponse(res, "Orders fetched", orders, 200);
  }

  async fetchOrdersForMyProducts(
    req: AuthRequest,
    res: Response,
  ): Promise<void> {
    const userId = req.user!.id;

    const orders = await Order.findAll({
      include: [
        {
          model: OrderDetail,
          required: true,
          include: [
            {
              model: Product,
              where: { createdBy: userId },
              include: [{ model: Category }],
            },
          ],
        },
        {
          model: Payment,
          attributes: ["paymentMethod", "paymentStatus"],
        },
        {
          model: User,
          attributes: ["name", "email"],
        },
      ],
    });

    if (!orders.length) {
      sendErrorResponse(res, "No orders found for your products", 404);
      return;
    }

    sendSuccessResponse(res, "Your product orders fetched", orders, 200);
  }

  async fetchOrderDetails(req: AuthRequest, res: Response): Promise<void> {
    const orderId = req.params.id;
    const orderDetails = await OrderDetail.findAll({
      where: { orderId },
      include: [
        {
          model: Product,
          include: [{ model: Category, attributes: ["categoryName"] }],
        },
        {
          model: Order,
          include: [
            { model: Payment, attributes: ["paymentMethod", "paymentStatus"] },
            { model: User, attributes: ["name", "email"] },
          ],
        },
      ],
    });

    if (!orderDetails.length) {
      sendErrorResponse(res, "No order details found", 404);
      return;
    }

    sendSuccessResponse(res, "Order details fetched", orderDetails, 200);
  }

  async cancelMyOrder(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user?.id;
    const orderId = req.params.id;

    const order = await Order.findOne({ where: { userId, id: orderId } });
    if (!order) {
      sendErrorResponse(res, "Order not found", 404);
      return;
    }

    if (
      order.orderStatus === OrderStatus.Ontheway ||
      order.orderStatus === OrderStatus.Preparation
    ) {
      sendErrorResponse(res, "Order cannot be cancelled at this stage", 400);
      return;
    }

    await order.update({ orderStatus: OrderStatus.Cancelled });
    sendSuccessResponse(res, "Order cancelled", null, 200);
  }

  async changeOrderStatus(req: AuthRequest, res: Response): Promise<void> {
    const orderId = req.params.id;
    const userId = req.user!.id;
    const orderStatus: OrderStatus = req.body.orderStatus;

    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: OrderDetail,
          include: [
            {
              model: Product,
              attributes: ["createdBy"],
            },
          ],
        },
      ],
    });

    if (!order) {
      sendErrorResponse(res, "Order not found", 404);
      return;
    }

    const ownsAnyProduct = order.orderDetails.some(
      (detail) => detail.product.createdBy === userId,
    );

    if (!ownsAnyProduct) {
      sendErrorResponse(res, "Not authorized to update this order", 403);
      return;
    }

    await order.update({ orderStatus });
    sendSuccessResponse(res, "Order status updated", null, 200);
  }

  async changePaymentStatus(req: AuthRequest, res: Response): Promise<void> {
    const orderId = req.params.id;
    const { paymentStatus } = req.body;

    if (!Object.values(PaymentStatus).includes(paymentStatus)) {
      sendErrorResponse(res, "Invalid payment status", 400);
      return;
    }

    try {
      const order = await Order.findByPk(orderId);

      if (!order) {
        sendErrorResponse(res, "Order not found", 404);
        return;
      }

      await Payment.update(
        { paymentStatus },
        { where: { id: order.paymentId } },
      );

      sendSuccessResponse(res, "Payment status updated", null, 200);
    } catch (error) {
      sendErrorResponse(res, "Failed to update payment status", 500);
    }
  }

  async deleteOrder(req: Request, res: Response): Promise<void> {
    const orderId = req.params.id;
    const order = await Order.findByPk(orderId);

    if (!order) {
      sendErrorResponse(res, "Order not found", 404);
      return;
    }

    const extendedOrder = order as ExtendedOrder;

    await OrderDetail.destroy({ where: { orderId } });
    await Payment.destroy({ where: { id: extendedOrder.paymentId } });
    await Order.destroy({ where: { id: orderId } });

    sendSuccessResponse(res, "Order deleted", null, 200);
  }

  async fetchOrders(req: AuthRequest, res: Response): Promise<void> {
    const orders = await Order.findAll({
      include: [
        {
          model: User,
          attributes: ["name", "email"],
        },
        {
          model: Payment,
          attributes: ["paymentMethod", "paymentStatus"],
        },
        {
          model: OrderDetail,
          include: [
            {
              model: Product,
              attributes: ["productName"],
            },
          ],
        },
      ],
    });

    if (!orders.length) {
      sendErrorResponse(res, "No orders found", 404);
      return;
    }

    sendSuccessResponse(res, "Orders fetched", orders, 200);
  }
}

export default new OrderController();
