import { Response } from "express";
interface Options {
    trimStrings?: boolean;
    normalizeFields?: Record<string, (value: any) => any>;
}
export declare const checkRequiredFields: (data: Record<string, any>, fields: string[], res: Response, options?: Options) => boolean;
export {};
//# sourceMappingURL=validateFields.d.ts.map