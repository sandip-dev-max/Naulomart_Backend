import express, { Router } from "express";
import productRoutes from "../../controllers/admin/product.route";
import brandRoutes from "../../controllers/admin/brand.route";
import bestDealsRoutes from "../../controllers/admin/bestDeals.route";
import categoriesRoutes from "../../controllers/admin/categories.route";

const router: Router = express.Router();

router.use("/products", productRoutes);
router.use("/brands", brandRoutes);
router.use("/bestdeals", bestDealsRoutes);
router.use("/categories", categoriesRoutes);

export default router;
