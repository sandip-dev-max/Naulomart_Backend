"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_1 = __importDefault(require("../../database/models/user.model"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const path_1 = __importDefault(require("path"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const promises_1 = __importDefault(require("fs/promises"));
const sequelize_1 = require("sequelize");
const validateFields_1 = require("../../utils/validateFields");
const responseHelper_1 = require("../../utils/responseHelper");
const sendEmail_1 = require("../../utils/sendEmail");
const otpUtils_1 = require("../../utils/otpUtils");
const OTP_LENGTH = Number(process.env.OTP_LENGTH);
const OTP_EXPIRES_MIN = Number(process.env.OTP_EXPIRES_MIN);
const OTP_RESEND_COOLDOWN_SEC = Number(process.env.OTP_RESEND_COOLDOWN_SEC);
const OTP_MAX_RESENDS = Number(process.env.OTP_MAX_RESENDS);
const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS);
const RESET_TOKEN_EXPIRES_MIN = Number(process.env.OTP_RESET_TOKEN_EXPIRES_MIN);
const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS);
class AuthController {
    static async deleteFile(fileName) {
        if (!fileName)
            return;
        try {
            const filePath = path_1.default.join(process.cwd(), "uploads", fileName);
            await promises_1.default.unlink(filePath);
            console.log("🗑 Deleted file:", filePath);
        }
        catch (err) {
            console.error("❌ Error deleting file:", err);
        }
    }
    static async registerUser(req, res) {
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["name", "email", "password"], res)) {
            return;
        }
        const { name, email, password } = req.body;
        if (name.length < 3 || name.length > 30) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Name must be between 3 and 30 characters long", 400);
        }
        const nameRegex = /^[a-zA-Z0-9_ ]+$/;
        if (!nameRegex.test(name)) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Name can only contain letters, numbers, and underscores", 400);
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Please provide a valid email address", 400);
        }
        if (password.length < 6) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Password must be at least 6 characters long", 400);
        }
        const existingUser = await user_model_1.default.findOne({ where: { email } });
        if (existingUser) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User already exists", 409);
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt_1.default.hash(password, saltRounds);
        try {
            await user_model_1.default.create({ name, email, password: hashedPassword });
        }
        catch (err) {
            if (err instanceof sequelize_1.UniqueConstraintError) {
                return (0, responseHelper_1.sendErrorResponse)(res, "User already exists", 409);
            }
            throw err;
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "User registered successfully", { name, email }, 201);
    }
    static async registerAdmin(req, res) {
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["name", "email", "password", "role"], res)) {
            return;
        }
        const { name, email, password, role } = req.body;
        const existingUser = await user_model_1.default.findOne({ where: { email } });
        if (existingUser) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User already exists", 409);
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt_1.default.hash(password, saltRounds);
        await user_model_1.default.create({ name, email, password: hashedPassword, role });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Admin user registered successfully", { name, email, role }, 201);
    }
    static async loginUser(req, res) {
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["email", "password"], res))
            return;
        const { email, password } = req.body;
        const user = await user_model_1.default.findOne({ where: { email } });
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Invalid email", 401);
        }
        const isMatch = await bcrypt_1.default.compare(password, user.password);
        if (!isMatch) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Invalid password", 401);
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "30d" });
        const safeUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage,
        };
        return (0, responseHelper_1.sendSuccessResponse)(res, "Logged in successfully", { token, user: safeUser }, 200);
    }
    static async getAllUsers(req, res) {
        const users = await user_model_1.default.findAll({
            attributes: {
                exclude: [
                    "role",
                    "passwordOtpExpiresAt",
                    "otpLastSentAt",
                    "otpResendCount",
                    "otpAttempts",
                    "isOtpVerified",
                    "password",
                    "passwordOtp",
                    "createdAt",
                    "updatedAt",
                ],
            },
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Users fetched successfully", users, 200);
    }
    static async getUserById(req, res) {
        const { id } = req.params;
        const user = await user_model_1.default.findByPk(id, {
            attributes: {
                exclude: [
                    "role",
                    "passwordOtpExpiresAt",
                    "otpLastSentAt",
                    "otpResendCount",
                    "otpAttempts",
                    "isOtpVerified",
                    "password",
                    "passwordOtp",
                    "createdAt",
                    "updatedAt",
                ],
            },
        });
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "User fetched successfully", user, 200);
    }
    static async getAdmins(req, res) {
        const admins = await user_model_1.default.findAll({
            where: { role: "admin" },
            attributes: {
                exclude: [
                    "passwordOtpExpiresAt",
                    "otpLastSentAt",
                    "otpResendCount",
                    "otpAttempts",
                    "isOtpVerified",
                    "password",
                    "passwordOtp",
                    "createdAt",
                    "updatedAt",
                ],
            },
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "Admins fetched successfully", admins, 200);
    }
    static async getAdminById(req, res) {
        const { id } = req.params;
        const admin = await user_model_1.default.findOne({
            where: { id, role: "admin" },
            attributes: {
                exclude: [
                    "passwordOtpExpiresAt",
                    "otpLastSentAt",
                    "otpResendCount",
                    "otpAttempts",
                    "isOtpVerified",
                    "password",
                    "passwordOtp",
                    "createdAt",
                    "updatedAt",
                ],
            },
        });
        if (!admin) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Admin not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Admin fetched successfully", admin, 200);
    }
    static async updateUser(req, res) {
        const { id } = req.params;
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["name", "number", "address", "dateOfBirth", "gender"], res)) {
            return;
        }
        const { name, number, address, dateOfBirth, gender } = req.body;
        const user = await user_model_1.default.findByPk(id);
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User not found", 404);
        }
        let profileImage = user.profileImage;
        if (req.file && req.file.filename) {
            if (user.profileImage) {
                await AuthController.deleteFile(user.profileImage);
            }
            profileImage = req.file.filename;
        }
        await user.update({
            name,
            number,
            address,
            dateOfBirth,
            gender,
            profileImage,
        });
        return (0, responseHelper_1.sendSuccessResponse)(res, "User updated successfully", user, 200);
    }
    static async getUserProfile(req, res) {
        const userId = req.user.id;
        const user = await user_model_1.default.findByPk(userId, {
            attributes: {
                exclude: [
                    "password",
                    "passwordOtp",
                    "passwordOtpExpiresAt",
                    "otpLastSentAt",
                    "otpResendCount",
                    "otpAttempts",
                    "isOtpVerified",
                    "createdAt",
                    "updatedAt",
                ],
            },
        });
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User not found", 404);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Profile fetched successfully", user, 200);
    }
    static async deleteUser(req, res) {
        const { id } = req.params;
        const user = await user_model_1.default.findByPk(id);
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User not found", 404);
        }
        if (user.profileImage)
            await AuthController.deleteFile(user.profileImage);
        await user.destroy();
        return (0, responseHelper_1.sendSuccessResponse)(res, "User deleted successfully", {}, 200);
    }
    static async forgotPassword(req, res) {
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["email"], res)) {
            return;
        }
        const { email } = req.body;
        const [user] = await user_model_1.default.findAll({ where: { email } });
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User not found", 404);
        }
        const now = Date.now();
        if (user.otpLastSentAt) {
            const lastSent = new Date(user.otpLastSentAt).getTime();
            if (now - lastSent < OTP_RESEND_COOLDOWN_SEC * 1000) {
                const waitTime = Math.ceil((OTP_RESEND_COOLDOWN_SEC * 1000 - (now - lastSent)) / 1000);
                return (0, responseHelper_1.sendErrorResponse)(res, `Please wait ${waitTime}s before requesting another OTP`, 429);
            }
        }
        if ((user.otpResendCount || 0) >= OTP_MAX_RESENDS) {
            return (0, responseHelper_1.sendErrorResponse)(res, "OTP resend limit reached. Try again later.", 429);
        }
        const otpPlain = (0, otpUtils_1.generateOtp)(OTP_LENGTH);
        const hashed = (0, otpUtils_1.hashOtp)(otpPlain);
        const expiresAt = new Date(Date.now() + OTP_EXPIRES_MIN * 60 * 1000);
        user.passwordOtp = hashed;
        user.passwordOtpExpiresAt = expiresAt;
        user.otpLastSentAt = new Date();
        user.otpResendCount = (user.otpResendCount || 0) + 1;
        user.otpAttempts = 0;
        user.isOtpVerified = false;
        await user.save();
        try {
            await (0, sendEmail_1.sendEmail)({
                email: user.email,
                subject: "Yur Password Reset OTP",
                message: `Your OTP is ${otpPlain}. It will expire in ${OTP_EXPIRES_MIN} minute(s). If you did not request this, please ignore this email.`,
            });
        }
        catch (error) {
            user.passwordOtp = null;
            user.passwordOtpExpiresAt = null;
            user.otpLastSentAt = null;
            user.otpResendCount = Math.max(0, (user.otpResendCount || 1) - 1);
            await user.save();
            return (0, responseHelper_1.sendErrorResponse)(res, "Failed to send OTP", 500);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "OTP sent successfully", {}, 200);
    }
    static async verifyOtp(req, res) {
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["email", "otp"], res))
            return;
        const { email, otp } = req.body;
        const user = await user_model_1.default.findOne({ where: { email } });
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User not found", 404);
        }
        if (!user.passwordOtp || !user.passwordOtpExpiresAt) {
            return (0, responseHelper_1.sendErrorResponse)(res, "No OTP requested. Please request an OTP first.", 400);
        }
        if ((user.otpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
            user.passwordOtp = null;
            user.passwordOtpExpiresAt = null;
            user.otpAttempts = 0;
            await user.save();
            return (0, responseHelper_1.sendErrorResponse)(res, "Too many failed attempts. Please request a new OTP.", 429);
        }
        if ((0, otpUtils_1.isOtpExpired)(user.passwordOtpExpiresAt)) {
            user.passwordOtp = null;
            user.passwordOtpExpiresAt = null;
            user.otpAttempts = 0;
            await user.save();
            return (0, responseHelper_1.sendErrorResponse)(res, "OTP has expired. Please request a new OTP.", 400);
        }
        const hashedProvided = (0, otpUtils_1.hashOtp)(String(otp));
        if (hashedProvided !== user.passwordOtp) {
            user.otpAttempts = (user.otpAttempts || 0) + 1;
            await user.save();
            const attemptsLeft = Math.max(0, OTP_MAX_ATTEMPTS - (user.otpAttempts || 1));
            return (0, responseHelper_1.sendErrorResponse)(res, `Invalid OTP. Attempts left: ${attemptsLeft}`, 401);
        }
        user.isOtpVerified = true;
        user.passwordOtp = null;
        user.passwordOtpExpiresAt = null;
        user.otpAttempts = 0;
        await user.save();
        const resetToken = jsonwebtoken_1.default.sign({ id: user.id, type: "otp_reset" }, process.env.JWT_SECRET, { expiresIn: `${RESET_TOKEN_EXPIRES_MIN}m` });
        return (0, responseHelper_1.sendSuccessResponse)(res, "OTP verified successfully", { resetToken }, 200);
    }
    static async resetPassword(req, res) {
        if (!(0, validateFields_1.checkRequiredFields)(req.body, ["resetToken", "newPassword", "confirmPassword"], res)) {
            return;
        }
        const { resetToken, newPassword, confirmPassword } = req.body;
        if (newPassword !== confirmPassword) {
            return (0, responseHelper_1.sendErrorResponse)(res, "New password and confirmPassword are not same", 400);
        }
        if (typeof newPassword !== "string" || newPassword.length < 6) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Password must be at least 6 characters long", 400);
        }
        let payload;
        try {
            payload = jsonwebtoken_1.default.verify(resetToken, process.env.JWT_SECRET);
        }
        catch (error) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Invalid or expired reset token", 401);
        }
        if (!payload || payload.type !== "otp_reset" || !payload.id) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Invalid reset token", 401);
        }
        const user = await user_model_1.default.findByPk(payload.id);
        if (!user) {
            return (0, responseHelper_1.sendErrorResponse)(res, "User not found", 404);
        }
        try {
            const hashedPw = await bcrypt_1.default.hash(newPassword, SALT_ROUNDS);
            user.password = hashedPw;
            user.passwordOtp = null;
            user.passwordOtpExpiresAt = null;
            user.otpLastSentAt = null;
            user.otpResendCount = 0;
            user.otpAttempts = 0;
            user.isOtpVerified = false;
            await user.save();
        }
        catch (error) {
            return (0, responseHelper_1.sendErrorResponse)(res, "Failed to reset password", 500);
        }
        try {
            await (0, sendEmail_1.sendEmail)({
                email: user.email,
                subject: "Your password has been changed",
                message: "This is a confirmation that your account password was successfully changed. If you did not perform this action, please contact support immediately.",
            });
        }
        catch (error) {
            console.error("❌ Failed to send confirmation email:", error);
        }
        return (0, responseHelper_1.sendSuccessResponse)(res, "Password reset successful", {}, 200);
    }
}
exports.default = AuthController;
//# sourceMappingURL=user.controller.js.map