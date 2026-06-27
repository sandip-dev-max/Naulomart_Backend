"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cart_model_1 = __importDefault(require("../../database/models/cart.model"));
const validateFields_1 = require("../../utils/validateFields");
const axios_1 = __importDefault(require("axios"));
const orderTypes_1 = require("../../types/orderTypes");
const responseHelper_1 = require("../../utils/responseHelper");
const payment_model_1 = __importDefault(require("../../database/models/payment.model"));
const order_model_1 = __importDefault(require("../../database/models/order.model"));
const orderDetail_model_1 = __importDefault(require("../../database/models/orderDetail.model"));
const user_model_1 = __importDefault(require("../../database/models/user.model"));
const category_model_1 = __importDefault(require("../../database/models/category.model"));
const products_model_1 = __importDefault(require("../../database/models/products.model"));
const connection_1 = __importDefault(require("../../database/connection"));
class ExtendedOrder extends order_model_1.default {
}
class OrderController {
    async createOrder(req, res) {
        const userId = req.user.id;
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["phoneNumber", "shippingAddress", "paymentDetails"], res))
            return;
        const { phoneNumber, shippingAddress, paymentDetails } = req.body;
        const transaction = await connection_1.default.transaction();
        if (!/^\d{10}$/.test(phoneNumber)) {
            await transaction.rollback();
            (0, responseHelper_1.sendErrorResponse)(res, "Phone number must be 10 digits", 400);
            return;
        }
        try {
            const cartItems = await cart_model_1.default.findAll({
                where: { userId },
                include: [products_model_1.default],
                transaction,
            });
            if (!cartItems.length) {
                await transaction.rollback();
                (0, responseHelper_1.sendErrorResponse)(res, "Cart is empty", 400);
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
            const payment = await payment_model_1.default.create({
                paymentMethod: paymentDetails.paymentMethod,
                paymentStatus: orderTypes_1.PaymentStatus.Unpaid,
            }, { transaction });
            const order = await order_model_1.default.create({
                userId,
                phoneNumber,
                shippingAddress,
                totalAmount,
                paymentId: payment.id,
            }, { transaction });
            for (const item of orderItemsPayload) {
                await orderDetail_model_1.default.create({
                    ...item,
                    orderId: order.id,
                }, { transaction });
            }
            await cart_model_1.default.destroy({ where: { userId }, transaction });
            if (paymentDetails.paymentMethod === orderTypes_1.PaymentMethod.Khalti) {
                const response = await axios_1.default.post("https://dev.khalti.com/api/v2/epayment/initiate/", {
                    return_url: "http://localhost:5173/success",
                    purchase_order_id: order.id,
                    amount: totalAmount * 100,
                    website_url: process.env.BASE_URL,
                    purchase_order_name: `order_${order.id}`,
                }, {
                    headers: {
                        Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
                    },
                });
                payment.pidx = response.data.pidx;
                await payment.save({ transaction });
                await transaction.commit();
                (0, responseHelper_1.sendSuccessResponse)(res, "Khalti payment initiated", response.data, 200);
                return;
            }
            await transaction.commit();
            (0, responseHelper_1.sendSuccessResponse)(res, "Order placed successfully", order, 201);
        }
        catch (error) {
            await transaction.rollback();
            (0, responseHelper_1.sendErrorResponse)(res, "Order creation failed", 500);
        }
    }
    async verifyPayment(req, res) {
        const { pidx } = req.body;
        if (!pidx) {
            (0, responseHelper_1.sendErrorResponse)(res, "Pidx is required", 400);
            return;
        }
        try {
            const response = await axios_1.default.post("https://a.khalti.com/api/v2/epayment/lookup/", { pidx }, {
                headers: {
                    Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
                },
            });
            const data = response.data;
            if (data.status === orderTypes_1.TransactionStatus.Completed) {
                await payment_model_1.default.update({ paymentStatus: orderTypes_1.PaymentStatus.Paid }, { where: { pidx } });
                (0, responseHelper_1.sendSuccessResponse)(res, "Payment verified", data, 200);
            }
            else {
                (0, responseHelper_1.sendErrorResponse)(res, "Payment not verified", 400);
            }
        }
        catch (error) {
            (0, responseHelper_1.sendErrorResponse)(res, "Failed to verify payment", 500);
        }
    }
    async fetchMyOrders(req, res) {
        const userId = req.user?.id;
        const orders = await order_model_1.default.findAll({
            where: { userId },
            include: [
                {
                    model: payment_model_1.default,
                    attributes: ["paymentMethod", "paymentStatus"],
                },
                {
                    model: orderDetail_model_1.default,
                    include: [
                        {
                            model: products_model_1.default,
                            include: [{ model: category_model_1.default, attributes: ["categoryName"] }],
                        },
                    ],
                },
                {
                    model: user_model_1.default,
                    attributes: ["name", "email"],
                },
            ],
        });
        if (!orders.length) {
            (0, responseHelper_1.sendErrorResponse)(res, "No orders found", 404);
            return;
        }
        (0, responseHelper_1.sendSuccessResponse)(res, "Orders fetched", orders, 200);
    }
    async fetchOrdersForMyProducts(req, res) {
        const userId = req.user.id;
        const orders = await order_model_1.default.findAll({
            include: [
                {
                    model: orderDetail_model_1.default,
                    required: true,
                    include: [
                        {
                            model: products_model_1.default,
                            where: { createdBy: userId },
                            include: [{ model: category_model_1.default }],
                        },
                    ],
                },
                {
                    model: payment_model_1.default,
                    attributes: ["paymentMethod", "paymentStatus"],
                },
                {
                    model: user_model_1.default,
                    attributes: ["name", "email"],
                },
            ],
        });
        if (!orders.length) {
            (0, responseHelper_1.sendErrorResponse)(res, "No orders found for your products", 404);
            return;
        }
        (0, responseHelper_1.sendSuccessResponse)(res, "Your product orders fetched", orders, 200);
    }
    async fetchOrderDetails(req, res) {
        const orderId = req.params.id;
        const orderDetails = await orderDetail_model_1.default.findAll({
            where: { orderId },
            include: [
                {
                    model: products_model_1.default,
                    include: [{ model: category_model_1.default, attributes: ["categoryName"] }],
                },
                {
                    model: order_model_1.default,
                    include: [
                        { model: payment_model_1.default, attributes: ["paymentMethod", "paymentStatus"] },
                        { model: user_model_1.default, attributes: ["name", "email"] },
                    ],
                },
            ],
        });
        if (!orderDetails.length) {
            (0, responseHelper_1.sendErrorResponse)(res, "No order details found", 404);
            return;
        }
        (0, responseHelper_1.sendSuccessResponse)(res, "Order details fetched", orderDetails, 200);
    }
    async cancelMyOrder(req, res) {
        const userId = req.user?.id;
        const orderId = req.params.id;
        const order = await order_model_1.default.findOne({ where: { userId, id: orderId } });
        if (!order) {
            (0, responseHelper_1.sendErrorResponse)(res, "Order not found", 404);
            return;
        }
        if (order.orderStatus === orderTypes_1.OrderStatus.Ontheway ||
            order.orderStatus === orderTypes_1.OrderStatus.Preparation) {
            (0, responseHelper_1.sendErrorResponse)(res, "Order cannot be cancelled at this stage", 400);
            return;
        }
        await order.update({ orderStatus: orderTypes_1.OrderStatus.Cancelled });
        (0, responseHelper_1.sendSuccessResponse)(res, "Order cancelled", null, 200);
    }
    async changeOrderStatus(req, res) {
        const orderId = req.params.id;
        const userId = req.user.id;
        const orderStatus = req.body.orderStatus;
        const order = await order_model_1.default.findByPk(orderId, {
            include: [
                {
                    model: orderDetail_model_1.default,
                    include: [
                        {
                            model: products_model_1.default,
                            attributes: ["createdBy"],
                        },
                    ],
                },
            ],
        });
        if (!order) {
            (0, responseHelper_1.sendErrorResponse)(res, "Order not found", 404);
            return;
        }
        const ownsAnyProduct = order.orderDetails.some((detail) => detail.product.createdBy === userId);
        if (!ownsAnyProduct) {
            (0, responseHelper_1.sendErrorResponse)(res, "Not authorized to update this order", 403);
            return;
        }
        await order.update({ orderStatus });
        (0, responseHelper_1.sendSuccessResponse)(res, "Order status updated", null, 200);
    }
    async changePaymentStatus(req, res) {
        const orderId = req.params.id;
        const { paymentStatus } = req.body;
        if (!Object.values(orderTypes_1.PaymentStatus).includes(paymentStatus)) {
            (0, responseHelper_1.sendErrorResponse)(res, "Invalid payment status", 400);
            return;
        }
        try {
            const order = await order_model_1.default.findByPk(orderId);
            if (!order) {
                (0, responseHelper_1.sendErrorResponse)(res, "Order not found", 404);
                return;
            }
            await payment_model_1.default.update({ paymentStatus }, { where: { id: order.paymentId } });
            (0, responseHelper_1.sendSuccessResponse)(res, "Payment status updated", null, 200);
        }
        catch (error) {
            (0, responseHelper_1.sendErrorResponse)(res, "Failed to update payment status", 500);
        }
    }
    async deleteOrder(req, res) {
        const orderId = req.params.id;
        const order = await order_model_1.default.findByPk(orderId);
        if (!order) {
            (0, responseHelper_1.sendErrorResponse)(res, "Order not found", 404);
            return;
        }
        const extendedOrder = order;
        await orderDetail_model_1.default.destroy({ where: { orderId } });
        await payment_model_1.default.destroy({ where: { id: extendedOrder.paymentId } });
        await order_model_1.default.destroy({ where: { id: orderId } });
        (0, responseHelper_1.sendSuccessResponse)(res, "Order deleted", null, 200);
    }
    async fetchOrders(req, res) {
        const orders = await order_model_1.default.findAll({
            include: [
                {
                    model: user_model_1.default,
                    attributes: ["name", "email"],
                },
                {
                    model: payment_model_1.default,
                    attributes: ["paymentMethod", "paymentStatus"],
                },
                {
                    model: orderDetail_model_1.default,
                    include: [
                        {
                            model: products_model_1.default,
                            attributes: ["productName"],
                        },
                    ],
                },
            ],
        });
        if (!orders.length) {
            (0, responseHelper_1.sendErrorResponse)(res, "No orders found", 404);
            return;
        }
        (0, responseHelper_1.sendSuccessResponse)(res, "Orders fetched", orders, 200);
    }
}
exports.default = new OrderController();
//# sourceMappingURL=order.controller.js.map