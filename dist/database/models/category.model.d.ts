import { Model } from "sequelize-typescript";
import Product from "./products.model";
import BestDeals from "./bestDeals.model";
declare class Category extends Model {
    id: number;
    categoryName: string;
    products: Product[];
    bestDeals: BestDeals[];
}
export default Category;
//# sourceMappingURL=category.model.d.ts.map