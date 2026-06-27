import express from "express";
import auth, { Role } from "../../middleware/auth";
import catchAsync from "../../utils/catchAsync";
import AdminDashboardController from "../../controllers/admin/adminDashboard.controller";

const router = express.Router();

router.get(
  "/dashboard",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(AdminDashboardController.getDashboard),
);

export default router;
