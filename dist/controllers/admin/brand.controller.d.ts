import { Request, Response } from "express";
declare class BrandController {
    addBrand(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getAllBrands(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getBrandByName(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    updateBrand(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteBrand(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
declare const _default: BrandController;
export default _default;
//# sourceMappingURL=brand.controller.d.ts.map