"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFile = deleteFile;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
async function deleteFile(fileOrPath) {
    if (!fileOrPath)
        return;
    try {
        const uploadsDir = path_1.default.resolve(process.cwd(), "uploads"); // match multer destination
        let filePath;
        // If just filename, prepend uploads directory
        if (!fileOrPath.includes("/") && !fileOrPath.includes("\\")) {
            filePath = path_1.default.join(uploadsDir, fileOrPath);
        }
        else {
            filePath = path_1.default.resolve(process.cwd(), fileOrPath);
        }
        // Safety check
        if (filePath === uploadsDir)
            return;
        // Check if file exists and delete
        await promises_1.default.access(filePath);
        await promises_1.default.unlink(filePath);
        console.log("✅ File deleted:", filePath);
    }
    catch (err) {
        console.error("❌ File delete error:", err);
    }
}
//# sourceMappingURL=fileHelper.js.map