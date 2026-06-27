import express, { Router } from "express";
const router: Router = express.Router();
import cartRoute from "../../controllers/cart/cart.route";
router.use("/cart", cartRoute);
export default router;