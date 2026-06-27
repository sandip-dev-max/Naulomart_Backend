"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const user_controller_1 = __importDefault(require("./user.controller"));
const auth_1 = __importStar(require("../../middleware/auth"));
const multer_1 = require("../../middleware/multer");
const upload = (0, multer_1.multer)({ storage: multer_1.storage });
const router = express_1.default.Router();
router
    .route("/")
    .post((0, catchAsync_1.default)(user_controller_1.default.registerUser))
    .get(auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Superadmin), (0, catchAsync_1.default)(user_controller_1.default.getAllUsers));
router
    .route("/admin/register")
    .post(auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Superadmin), (0, catchAsync_1.default)(user_controller_1.default.registerAdmin));
router.route("/user/login").post((0, catchAsync_1.default)(user_controller_1.default.loginUser));
router
    .route("/user/:id")
    .patch(auth_1.default.isAuthenticated, upload.single("profileImage"), (0, catchAsync_1.default)(user_controller_1.default.updateUser))
    .delete(auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Superadmin), (0, catchAsync_1.default)(user_controller_1.default.deleteUser))
    .get(auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Superadmin), (0, catchAsync_1.default)(user_controller_1.default.getUserById));
router
    .route("/admins")
    .get(auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Superadmin), (0, catchAsync_1.default)(user_controller_1.default.getAdmins));
router
    .route("/admin/:id")
    .get(auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Superadmin), (0, catchAsync_1.default)(user_controller_1.default.getAdminById));
router.get("/me", auth_1.default.isAuthenticated, (0, catchAsync_1.default)(user_controller_1.default.getUserProfile));
router.patch("/user/:id", auth_1.default.isAuthenticated, upload.single("profileImage"), (0, catchAsync_1.default)(user_controller_1.default.updateUser));
router.route("/forgotPassword").post((0, catchAsync_1.default)(user_controller_1.default.forgotPassword));
router.route("/verifyOtp").post((0, catchAsync_1.default)(user_controller_1.default.verifyOtp));
router.route("/resetPassword").post((0, catchAsync_1.default)(user_controller_1.default.resetPassword));
exports.default = router;
//# sourceMappingURL=user.route.js.map