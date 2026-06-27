import { Response } from "express";
export declare const sendErrorResponse: (res: Response, message: string, statusCode: number) => Response<any, Record<string, any>>;
export declare const sendSuccessResponse: (res: Response, message: string, data: any, statusCode: number) => Response<any, Record<string, any>>;
//# sourceMappingURL=responseHelper.d.ts.map