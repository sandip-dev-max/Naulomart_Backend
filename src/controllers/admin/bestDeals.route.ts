import express, { Router } from "express";
import catchAsync from "../../utils/catchAsync";
import auth, { Role } from "../../middleware/auth";
import BestDealsController from "../../controllers/admin/bestDeals.controller";

const router: Router = express.Router();

router.get("/", catchAsync(BestDealsController.getAllBestDeals));

router.get(
  "/brand/:brandName",
  catchAsync(BestDealsController.getBestDealsByBrand),
);

router.get(
  "/category/:categoryName",
  catchAsync(BestDealsController.getBestDealsByCategory),
);

router.get("/:id", catchAsync(BestDealsController.getBestDealById));

router.post(
  "/",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(BestDealsController.addBestDeal),
);

router.put(
  "/:id",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(BestDealsController.updateBestDeal),
);

router.delete(
  "/:id",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(BestDealsController.deleteBestDeal),
);

export default router;
