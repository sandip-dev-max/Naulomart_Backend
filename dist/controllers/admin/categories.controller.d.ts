import { Response } from "express";
declare class CategoryController {
    getAllCategories(req: any, res: Response): Promise<Response<any, Record<string, any>>>;
    getCategoryById(req: any, res: Response): Promise<Response<any, Record<string, any>>>;
    addCategory(req: any, res: Response): Promise<Response<any, Record<string, any>>>;
    updateCategory(req: any, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteCategory(req: any, res: Response): Promise<Response<any, Record<string, any>>>;
}
declare const _default: CategoryController;
export default _default;
//# sourceMappingURL=categories.controller.d.ts.map