"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const cart_controller_1 = __importDefault(require("./cart.controller"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = express_1.default.Router();
router
    .route("/")
    .post(auth_1.default.isAuthenticated, (0, catchAsync_1.default)(cart_controller_1.default.addToCart))
    .get(auth_1.default.isAuthenticated, (0, catchAsync_1.default)(cart_controller_1.default.getMyCart));
router
    .route("/:productId")
    .put(auth_1.default.isAuthenticated, (0, catchAsync_1.default)(cart_controller_1.default.updateMyCartItem))
    .delete(auth_1.default.isAuthenticated, (0, catchAsync_1.default)(cart_controller_1.default.deleteMyCartItem));
router
    .route("/checkout")
    .post(auth_1.default.isAuthenticated, (0, catchAsync_1.default)(cart_controller_1.default.clearMyCart));
exports.default = router;
//# sourceMappingURL=cart.route.js.map