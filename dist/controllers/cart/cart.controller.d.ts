import { Response } from "express";
import { AuthRequest } from "../../middleware/auth";
declare class CartController {
    addToCart(req: AuthRequest, res: Response): Promise<void>;
    getMyCart(req: AuthRequest, res: Response): Promise<void>;
    updateMyCartItem(req: AuthRequest, res: Response): Promise<void>;
    deleteMyCartItem(req: AuthRequest, res: Response): Promise<void>;
    clearMyCart(req: AuthRequest, res: Response): Promise<void>;
}
declare const _default: CartController;
export default _default;
//# sourceMappingURL=cart.controller.d.ts.map