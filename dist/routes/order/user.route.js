"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const order_route_1 = __importDefault(require("../../controllers/order/order.route"));
router.use("/orders", order_route_1.default);
exports.default = router;
//# sourceMappingURL=user.route.js.map