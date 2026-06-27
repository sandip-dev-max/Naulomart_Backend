import { Model } from "sequelize-typescript";
import Cart from "./cart.model";
import Order from "./order.model";
import Product from "./products.model";
import BestDeals from "./bestDeals.model";
declare class User extends Model {
    id: string;
    profileImage: string | null;
    name: string;
    number: string | null;
    address: string | null;
    dateOfBirth: Date | null;
    gender: string | null;
    email: string;
    password: string;
    role: "user" | "admin" | "superadmin";
    passwordOtp?: string | null;
    passwordOtpExpiresAt?: Date | null;
    otpLastSentAt?: Date | null;
    otpResendCount: number;
    otpAttempts: number;
    isOtpVerified: boolean;
    products: Product[];
    carts: Cart[];
    orders: Order[];
    bestDeals: BestDeals[];
}
export default User;
//# sourceMappingURL=user.model.d.ts.map