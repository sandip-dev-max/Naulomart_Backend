import express, { Router } from "express";
import catchAsync from "../../utils/catchAsync";
import auth, { Role } from "../../middleware/auth";
import orderController from "./order.controller";

const router: Router = express.Router();

router
  .route("/")
  .post(auth.isAuthenticated, catchAsync(orderController.createOrder))
  .get(
    auth.isAuthenticated,
    auth.restrictTo(Role.Admin, Role.Superadmin),
    catchAsync(orderController.fetchOrders),
  );

router.get(
  "/my-product-orders",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(orderController.fetchOrdersForMyProducts),
);

router.post(
  "/verify-payment",
  auth.isAuthenticated,
  catchAsync(orderController.verifyPayment),
);

router.get(
  "/my-orders",
  auth.isAuthenticated,
  catchAsync(orderController.fetchMyOrders),
);

router.get(
  "/my-orders/:id",
  auth.isAuthenticated,
  catchAsync(orderController.fetchOrderDetails),
);

router.put(
  "/my-orders/:id/cancel",
  auth.isAuthenticated,
  catchAsync(orderController.cancelMyOrder),
);

router.put(
  "/:id/status",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(orderController.changeOrderStatus),
);

router.put(
  "/:id/payment-status",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(orderController.changePaymentStatus),
);

router.delete(
  "/:id",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(orderController.deleteOrder),
);

export default router;
