import { Model } from "sequelize-typescript";
import Order from "./order.model";
import Product from "./products.model";
import BestDeals from "./bestDeals.model";
declare class OrderDetail extends Model {
    id: string;
    orderId: string;
    productId: number;
    bestDealsId: number | null;
    quantity: number;
    priceAtPurchase: number;
    order: Order;
    product: Product;
    bestDeals: BestDeals;
}
export default OrderDetail;
//# sourceMappingURL=orderDetail.model.d.ts.map