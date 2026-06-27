import express, { Router } from "express";
const router: Router = express.Router();
import userRoute from "../../controllers/auth/user.route";
router.use("/auth", userRoute);
export default router;