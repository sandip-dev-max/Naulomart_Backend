import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/auth";
declare class OrderController {
    createOrder(req: AuthRequest, res: Response): Promise<void>;
    verifyPayment(req: AuthRequest, res: Response): Promise<void>;
    fetchMyOrders(req: AuthRequest, res: Response): Promise<void>;
    fetchOrdersForMyProducts(req: AuthRequest, res: Response): Promise<void>;
    fetchOrderDetails(req: AuthRequest, res: Response): Promise<void>;
    cancelMyOrder(req: AuthRequest, res: Response): Promise<void>;
    changeOrderStatus(req: AuthRequest, res: Response): Promise<void>;
    changePaymentStatus(req: AuthRequest, res: Response): Promise<void>;
    deleteOrder(req: Request, res: Response): Promise<void>;
    fetchOrders(req: AuthRequest, res: Response): Promise<void>;
}
declare const _default: OrderController;
export default _default;
//# sourceMappingURL=order.controller.d.ts.map