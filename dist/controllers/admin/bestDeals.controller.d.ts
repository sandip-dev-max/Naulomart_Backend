import { Response } from "express";
import { AuthRequest } from "../../middleware/auth";
declare class BestDealsController {
    addBestDeal(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getAllBestDeals(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getBestDealById(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getBestDealsByCategory(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    updateBestDeal(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteBestDeal(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
    getBestDealsByBrand(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>>>;
}
declare const _default: BestDealsController;
export default _default;
//# sourceMappingURL=bestDeals.controller.d.ts.map