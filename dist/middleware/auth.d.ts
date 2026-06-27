import { Request, Response, NextFunction } from "express";
export interface AuthRequest extends Request {
    user?: any;
}
export declare enum Role {
    User = "user",
    Admin = "admin",
    Superadmin = "superadmin"
}
declare class Auth {
    isAuthenticated(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    restrictTo(...roles: Role[]): (req: AuthRequest, res: Response, next: NextFunction) => void;
}
declare const auth: Auth;
export default auth;
//# sourceMappingURL=auth.d.ts.map