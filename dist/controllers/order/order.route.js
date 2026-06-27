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
const auth_1 = __importStar(require("../../middleware/auth"));
const order_controller_1 = __importDefault(require("./order.controller"));
const router = express_1.default.Router();
router
    .route("/")
    .post(auth_1.default.isAuthenticated, (0, catchAsync_1.default)(order_controller_1.default.createOrder))
    .get(auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Admin, auth_1.Role.Superadmin), (0, catchAsync_1.default)(order_controller_1.default.fetchOrders));
router.get("/my-product-orders", auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Admin, auth_1.Role.Superadmin), (0, catchAsync_1.default)(order_controller_1.default.fetchOrdersForMyProducts));
router.post("/verify-payment", auth_1.default.isAuthenticated, (0, catchAsync_1.default)(order_controller_1.default.verifyPayment));
router.get("/my-orders", auth_1.default.isAuthenticated, (0, catchAsync_1.default)(order_controller_1.default.fetchMyOrders));
router.get("/my-orders/:id", auth_1.default.isAuthenticated, (0, catchAsync_1.default)(order_controller_1.default.fetchOrderDetails));
router.put("/my-orders/:id/cancel", auth_1.default.isAuthenticated, (0, catchAsync_1.default)(order_controller_1.default.cancelMyOrder));
router.put("/:id/status", auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Admin, auth_1.Role.Superadmin), (0, catchAsync_1.default)(order_controller_1.default.changeOrderStatus));
router.put("/:id/payment-status", auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Admin, auth_1.Role.Superadmin), (0, catchAsync_1.default)(order_controller_1.default.changePaymentStatus));
router.delete("/:id", auth_1.default.isAuthenticated, auth_1.default.restrictTo(auth_1.Role.Admin, auth_1.Role.Superadmin), (0, catchAsync_1.default)(order_controller_1.default.deleteOrder));
exports.default = router;
//# sourceMappingURL=order.route.js.map