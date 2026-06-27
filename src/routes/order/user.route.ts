import express, { Router } from "express";
const router: Router = express.Router();
import ordersRoute from "../../controllers/order/order.route";
router.use("/orders", ordersRoute);
export default router;