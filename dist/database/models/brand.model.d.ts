import { Model } from "sequelize-typescript";
import Product from "./products.model";
declare class Brand extends Model {
    id: number;
    brandName: string;
    brandImage?: string;
    products: Product[];
}
export default Brand;
//# sourceMappingURL=brand.model.d.ts.map