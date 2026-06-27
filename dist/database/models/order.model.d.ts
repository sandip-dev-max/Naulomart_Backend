import { Model } from "sequelize-typescript";
import User from "./user.model";
import Payment from "./payment.model";
import OrderDetail from "./orderDetail.model";
declare class Order extends Model {
    id: string;
    userId: string;
    user: User;
    paymentId?: string;
    payment?: Payment;
    phoneNumber: string;
    shippingAddress: string;
    totalAmount: number;
    orderStatus: string;
    orderDetails: OrderDetail[];
}
export default Order;
//# sourceMappingURL=order.model.d.ts.map