"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccessResponse = exports.sendErrorResponse = void 0;
const sendErrorResponse = (res, message, statusCode) => {
    return res.status(statusCode).json({ message });
};
exports.sendErrorResponse = sendErrorResponse;
const sendSuccessResponse = (res, message, data, statusCode) => {
    return res.status(statusCode).json({ message, data });
};
exports.sendSuccessResponse = sendSuccessResponse;
//# sourceMappingURL=responseHelper.js.map