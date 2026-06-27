"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const seed_1 = require("../data/seed");
const category_model_1 = __importDefault(require("../database/models/category.model"));
class CategorySeed {
    async seedCategory() {
        const count = await category_model_1.default.count();
        if (count === 0) {
            await category_model_1.default.bulkCreate(seed_1.categoryData);
            console.log("✅ Category created successfully");
        }
        else {
            console.log("ℹ️  Category already exists, skipping seeding");
        }
    }
}
exports.default = new CategorySeed();
//# sourceMappingURL=category.seed.js.map