"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const product_route_1 = __importDefault(require("../../controllers/admin/product.route"));
const brand_route_1 = __importDefault(require("../../controllers/admin/brand.route"));
const bestDeals_route_1 = __importDefault(require("../../controllers/admin/bestDeals.route"));
const categories_route_1 = __importDefault(require("../../controllers/admin/categories.route"));
const router = express_1.default.Router();
router.use("/products", product_route_1.default);
router.use("/brands", brand_route_1.default);
router.use("/bestdeals", bestDeals_route_1.default);
router.use("/categories", categories_route_1.default);
exports.default = router;
//# sourceMappingURL=admin.route.js.map