import express, { Router } from "express";
import catchAsync from "../../utils/catchAsync";
import cartController from "./cart.controller";
import auth from "../../middleware/auth";
const router: Router = express.Router();

router
  .route("/")
  .post(auth.isAuthenticated, catchAsync(cartController.addToCart))
  .get(auth.isAuthenticated, catchAsync(cartController.getMyCart));

router
  .route("/:productId")
  .put(auth.isAuthenticated, catchAsync(cartController.updateMyCartItem))
  .delete(auth.isAuthenticated, catchAsync(cartController.deleteMyCartItem));

router
  .route("/checkout")
  .post(auth.isAuthenticated, catchAsync(cartController.clearMyCart));

export default router;
