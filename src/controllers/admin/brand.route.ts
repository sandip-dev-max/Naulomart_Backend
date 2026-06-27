import express, { Router } from "express";
import catchAsync from "../../utils/catchAsync";
import auth, { Role } from "../../middleware/auth";
import { multer, storage } from "../../middleware/multer";
import brandController from "../../controllers/admin/brand.controller";

const upload = multer({ storage });
const router: Router = express.Router();

router.get("/", catchAsync(brandController.getAllBrands));
router.get("/:brandName", catchAsync(brandController.getBrandByName));

router.post(
  "/",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  upload.single("brandImage"),
  catchAsync(brandController.addBrand),
);

router.put(
  "/:id",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  upload.single("brandImage"),
  catchAsync(brandController.updateBrand),
);
router.delete(
  "/:id",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(brandController.deleteBrand),
);

export default router;
