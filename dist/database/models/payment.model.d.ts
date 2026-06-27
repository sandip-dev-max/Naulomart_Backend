import { Model } from "sequelize-typescript";
declare class Payment extends Model {
    id: string;
    paymentMethod: string;
    paymentStatus: string;
    pidx: string | null;
}
export default Payment;
//# sourceMappingURL=payment.model.d.ts.map