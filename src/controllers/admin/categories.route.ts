import express, { Router } from "express";
import catchAsync from "../../utils/catchAsync";
import auth, { Role } from "../../middleware/auth";
import CategoryController from "../admin/categories.controller";
const router: Router = express.Router();

router
  .get(
    "/",
    auth.isAuthenticated,
    auth.restrictTo(Role.Admin, Role.Superadmin),
    catchAsync(CategoryController.getAllCategories),
  )
  .post(
    "/",
    auth.isAuthenticated,
    auth.restrictTo(Role.Admin, Role.Superadmin),
    catchAsync(CategoryController.addCategory),
  );

router
  .get(
    "/:id",
    auth.isAuthenticated,
    auth.restrictTo(Role.Admin, Role.Superadmin),
    catchAsync(CategoryController.getCategoryById),
  )

  .put(
    "/:id",
    auth.isAuthenticated,
    auth.restrictTo(Role.Admin, Role.Superadmin),
    catchAsync(CategoryController.updateCategory),
  )

  .delete(
    "/:id",
    auth.isAuthenticated,
    auth.restrictTo(Role.Admin, Role.Superadmin),
    catchAsync(CategoryController.deleteCategory),
  );

export default router;
