import express, { Router } from "express";
import catchAsync from "../../utils/catchAsync";
import AuthController from "./user.controller";
import auth, { Role } from "../../middleware/auth";
import { multer, storage } from "../../middleware/multer";
const upload = multer({ storage });
const router: Router = express.Router();

router
  .route("/")
  .post(catchAsync(AuthController.registerUser))
  .get(
    auth.isAuthenticated,
    auth.restrictTo(Role.Superadmin),
    catchAsync(AuthController.getAllUsers),
  );
router
  .route("/admin/register")
  .post(
    auth.isAuthenticated,
    auth.restrictTo(Role.Superadmin),
    catchAsync(AuthController.registerAdmin),
  );
router.route("/user/login").post(catchAsync(AuthController.loginUser));
router
  .route("/user/:id")
  .patch(
    auth.isAuthenticated,
    upload.single("profileImage"),
    catchAsync(AuthController.updateUser),
  )
  .delete(
    auth.isAuthenticated,
    auth.restrictTo(Role.Superadmin),
    catchAsync(AuthController.deleteUser),
  )
  .get(
    auth.isAuthenticated,
    auth.restrictTo(Role.Superadmin),
    catchAsync(AuthController.getUserById),
  );
router
  .route("/admins")
  .get(
    auth.isAuthenticated,
    auth.restrictTo(Role.Superadmin),
    catchAsync(AuthController.getAdmins),
  );
router
  .route("/admin/:id")
  .get(
    auth.isAuthenticated,
    auth.restrictTo(Role.Superadmin),
    catchAsync(AuthController.getAdminById),
  );
router.get(
  "/me",
  auth.isAuthenticated,
  catchAsync(AuthController.getUserProfile),
);

router.patch(
  "/user/:id",
  auth.isAuthenticated,
  upload.single("profileImage"),
  catchAsync(AuthController.updateUser),
);

router.route("/forgotPassword").post(catchAsync(AuthController.forgotPassword));

router.route("/verifyOtp").post(catchAsync(AuthController.verifyOtp));

router.route("/resetPassword").post(catchAsync(AuthController.resetPassword));

export default router;
