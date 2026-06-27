import express, { Router } from "express";
import catchAsync from "../../utils/catchAsync";
import auth, { Role } from "../../middleware/auth";
import { multer, storage } from "../../middleware/multer";
import productController from "../../controllers/admin/product.controller";

const upload = multer({ storage });
const router: Router = express.Router();

router.get("/", catchAsync(productController.getAllProducts));
router.get("/search", catchAsync(productController.searchProducts));
router.get(
  "/name/:productName",
  catchAsync(productController.getProductByName),
);
router.get(
  "/category/:categoryName",
  catchAsync(productController.getProductsByCategory),
);
router.get(
  "/brand/:brandName",
  catchAsync(productController.getProductsByBrand),
);

router.get(
  "/my-products",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(productController.getMyProducts),
);

router.get("/:id", catchAsync(productController.getProductById));

router.post(
  "/",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  upload.array("productImage", 5),
  catchAsync(productController.addProduct),
);

router.put(
  "/:id",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  upload.array("productImage", 5),
  catchAsync(productController.updateProduct),
);

router.delete(
  "/:id",
  auth.isAuthenticated,
  auth.restrictTo(Role.Admin, Role.Superadmin),
  catchAsync(productController.deleteProductById),
);

export default router;
