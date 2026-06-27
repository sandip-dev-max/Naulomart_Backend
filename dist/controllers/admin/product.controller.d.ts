import { Response } from "express";
import { AuthRequest } from "../../middleware/auth";
declare class ProductController {
    static deleteFile(fileOrPath?: string | null): Promise<void>;
    private static normalizeImages;
    addProduct(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getAllProducts(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getProductById(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getProductByName(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getProductsByBrand(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getProductsByCategory(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getMyProducts(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    updateProduct(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteProductById(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteProductByName(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    searchProducts(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
}
declare const _default: ProductController;
export default _default;
//# sourceMappingURL=product.controller.d.ts.map