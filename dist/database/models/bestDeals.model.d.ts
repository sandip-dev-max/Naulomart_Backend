import { Model } from "sequelize-typescript";
import Product from "./products.model";
import Category from "./category.model";
import User from "./user.model";
declare class BestDeals extends Model {
    id: number;
    productId: number;
    categoryId: number;
    userId: string;
    discountPercent: number;
    isActive: boolean;
    product: Product;
    category: Category;
    user: User;
}
export default BestDeals;
//# sourceMappingURL=bestDeals.model.d.ts.map