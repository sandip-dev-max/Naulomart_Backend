"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storage = exports.multer = void 0;
const multer_1 = __importDefault(require("multer"));
exports.multer = multer_1.default;
const path_1 = __importDefault(require("path"));
const storage = multer_1.default.diskStorage({
    destination: function (req, file, cb) {
        const allowedFileTypes = ["image/jpg", "image/png", "image/jpeg"];
        if (!allowedFileTypes.includes(file.mimetype)) {
            cb(new Error("This filetype is not accepted"));
            return;
        }
        cb(null, path_1.default.join(process.cwd(), "uploads"));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + "-" + file.originalname);
    },
});
exports.storage = storage;
//# sourceMappingURL=multer.js.map