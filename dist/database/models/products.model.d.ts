import { Model } from "sequelize-typescript";
import Category from "./category.model";
import User from "./user.model";
import Cart from "./cart.model";
import OrderDetail from "./orderDetail.model";
import Brand from "./brand.model";
declare class Product extends Model {
    id: number;
    productName: string;
    productDescription: string;
    productPrice: number;
    stockQty: number;
    productImages: string[];
    brandId: number;
    brand: Brand;
    categoryId: number;
    category: Category;
    createdBy: string;
    creator: User;
    carts: Cart[];
    orderDetails: OrderDetail[];
    isActive: boolean;
}
export default Product;
//# sourceMappingURL=products.model.d.ts.map