"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isOtpExpired = exports.hashOtp = exports.generateOtp = void 0;
const crypto_1 = __importDefault(require("crypto"));
const generateOtp = (length = 6) => {
    const min = 10 ** (length - 1);
    const max = 10 ** length - 1;
    return String(Math.floor(Math.random() * (max - min + 1)) + min);
};
exports.generateOtp = generateOtp;
const hashOtp = (otp) => {
    return crypto_1.default.createHash("sha256").update(otp).digest("hex");
};
exports.hashOtp = hashOtp;
const isOtpExpired = (expiresAt) => {
    if (!expiresAt)
        return true;
    return Date.now() > expiresAt.getTime();
};
exports.isOtpExpired = isOtpExpired;
//# sourceMappingURL=otpUtils.js.map