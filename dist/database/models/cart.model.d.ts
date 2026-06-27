import { Model } from "sequelize-typescript";
import User from "./user.model";
import Product from "./products.model";
import BestDeal from "./bestDeals.model";
declare class Cart extends Model {
    id: number;
    userId: string;
    user: User;
    productId: number;
    product: Product;
    bestDealId?: number;
    bestDeal?: BestDeal;
    quantity: number;
}
export default Cart;
//# sourceMappingURL=cart.model.d.ts.map