import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/auth";
declare class AuthController {
    private static deleteFile;
    static registerUser(req: Request, res: Response): Promise<Response | void>;
    static registerAdmin(req: Request, res: Response): Promise<Response | void>;
    static loginUser(req: Request, res: Response): Promise<Response | void>;
    static getAllUsers(req: Request, res: Response): Promise<Response | void>;
    static getUserById(req: Request, res: Response): Promise<Response | void>;
    static getAdmins(req: Request, res: Response): Promise<Response | void>;
    static getAdminById(req: Request, res: Response): Promise<Response | void>;
    static updateUser(req: Request, res: Response): Promise<Response | void>;
    static getUserProfile(req: AuthRequest, res: Response): Promise<Response | void>;
    static deleteUser(req: Request, res: Response): Promise<Response | void>;
    static forgotPassword(req: Request, res: Response): Promise<Response | void>;
    static verifyOtp(req: Request, res: Response): Promise<Response | void>;
    static resetPassword(req: Request, res: Response): Promise<Response | void>;
}
export default AuthController;
//# sourceMappingURL=user.controller.d.ts.map