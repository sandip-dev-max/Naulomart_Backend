import { Request, Response } from "express";
import User from "../../database/models/user.model";
import bcrypt from "bcrypt";
import path from "path";
import jwt from "jsonwebtoken";
import fs from "fs/promises";
import { UniqueConstraintError } from "sequelize";
import { checkRequiredFields } from "../../utils/validateFields";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../../utils/responseHelper";
import { sendEmail } from "../../utils/sendEmail";
import { generateOtp, hashOtp, isOtpExpired } from "../../utils/otpUtils";
import { AuthRequest } from "../../middleware/auth";

const OTP_LENGTH = Number(process.env.OTP_LENGTH);
const OTP_EXPIRES_MIN = Number(process.env.OTP_EXPIRES_MIN);
const OTP_RESEND_COOLDOWN_SEC = Number(process.env.OTP_RESEND_COOLDOWN_SEC);
const OTP_MAX_RESENDS = Number(process.env.OTP_MAX_RESENDS);

const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS);
const RESET_TOKEN_EXPIRES_MIN = Number(process.env.OTP_RESET_TOKEN_EXPIRES_MIN);

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS);

class AuthController {

private static async deleteFile(fileName?: string | null) {
  if (!fileName) return;

  try {
    const filePath = path.join(process.cwd(), "uploads", fileName);
    await fs.unlink(filePath);
    console.log("🗑 Deleted file:", filePath);
  } catch (err) {
    console.error("❌ Error deleting file:", err);
  }
}
  public static async registerUser(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    if (!checkRequiredFields(req.body, ["name", "email", "password"], res)) {
      return;
    }

    const { name, email, password } = req.body;

    if (name.length < 3 || name.length > 30) {
      return sendErrorResponse(
        res,
        "Name must be between 3 and 30 characters long",
        400,
      );
    }

    const nameRegex = /^[a-zA-Z0-9_ ]+$/;
    if (!nameRegex.test(name)) {
      return sendErrorResponse(
        res,
        "Name can only contain letters, numbers, and underscores",
        400,
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return sendErrorResponse(
        res,
        "Please provide a valid email address",
        400,
      );
    }

    if (password.length < 6) {
      return sendErrorResponse(
        res,
        "Password must be at least 6 characters long",
        400,
      );
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return sendErrorResponse(res, "User already exists", 409);
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    try {
      await User.create({ name, email, password: hashedPassword });
    } catch (err) {
      if (err instanceof UniqueConstraintError) {
        return sendErrorResponse(res, "User already exists", 409);
      }
      throw err;
    }

    return sendSuccessResponse(
      res,
      "User registered successfully",
      { name, email },
      201,
    );
  }

  public static async registerAdmin(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    if (
      !checkRequiredFields(req.body, ["name", "email", "password", "role"], res)
    ) {
      return;
    }

    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return sendErrorResponse(res, "User already exists", 409);
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    await User.create({ name, email, password: hashedPassword, role });

    return sendSuccessResponse(
      res,
      "Admin user registered successfully",
      { name, email, role },
      201,
    );
  }

  public static async loginUser(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    if (!checkRequiredFields(req.body, ["email", "password"], res)) return;

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return sendErrorResponse(res, "Invalid email", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return sendErrorResponse(res, "Invalid password", 401);
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "30d" },
    );

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    };

    return sendSuccessResponse(
      res,
      "Logged in successfully",
      { token, user: safeUser },
      200,
    );
  }

  public static async getAllUsers(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    const users = await User.findAll({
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
    return sendSuccessResponse(res, "Users fetched successfully", users, 200);
  }

  public static async getUserById(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    const { id } = req.params;
    const user = await User.findByPk(id, {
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
      return sendErrorResponse(res, "User not found", 404);
    }
    return sendSuccessResponse(res, "User fetched successfully", user, 200);
  }

  public static async getAdmins(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    const admins = await User.findAll({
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
    return sendSuccessResponse(res, "Admins fetched successfully", admins, 200);
  }

  public static async getAdminById(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    const { id } = req.params;
    const admin = await User.findOne({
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
      return sendErrorResponse(res, "Admin not found", 404);
    }
    return sendSuccessResponse(res, "Admin fetched successfully", admin, 200);
  }

  public static async updateUser(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    const { id } = req.params;

    if (
      !checkRequiredFields(
        req.body,
        ["name", "number", "address", "dateOfBirth", "gender"],
        res,
      )
    ) {
      return;
    }

    const { name, number, address, dateOfBirth, gender } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return sendErrorResponse(res, "User not found", 404);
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

    return sendSuccessResponse(res, "User updated successfully", user, 200);
  }

  public static async getUserProfile(
    req: AuthRequest,
    res: Response,
  ): Promise<Response | void> {
    const userId = req.user.id;

    const user = await User.findByPk(userId, {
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
      return sendErrorResponse(res, "User not found", 404);
    }

    return sendSuccessResponse(res, "Profile fetched successfully", user, 200);
  }

  public static async deleteUser(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return sendErrorResponse(res, "User not found", 404);
    }

    if (user.profileImage) await AuthController.deleteFile(user.profileImage);

    await user.destroy();

    return sendSuccessResponse(res, "User deleted successfully", {}, 200);
  }

  public static async forgotPassword(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    if (!checkRequiredFields(req.body, ["email"], res)) {
      return;
    }

    const { email } = req.body;

    const [user] = await User.findAll({ where: { email } });
    if (!user) {
      return sendErrorResponse(res, "User not found", 404);
    }

    const now = Date.now();

    if (user.otpLastSentAt) {
      const lastSent = new Date(user.otpLastSentAt).getTime();
      if (now - lastSent < OTP_RESEND_COOLDOWN_SEC * 1000) {
        const waitTime = Math.ceil(
          (OTP_RESEND_COOLDOWN_SEC * 1000 - (now - lastSent)) / 1000,
        );
        return sendErrorResponse(
          res,
          `Please wait ${waitTime}s before requesting another OTP`,
          429,
        );
      }
    }

    if ((user.otpResendCount || 0) >= OTP_MAX_RESENDS) {
      return sendErrorResponse(
        res,
        "OTP resend limit reached. Try again later.",
        429,
      );
    }

    const otpPlain = generateOtp(OTP_LENGTH);
    const hashed = hashOtp(otpPlain);
    const expiresAt = new Date(Date.now() + OTP_EXPIRES_MIN * 60 * 1000);

    user.passwordOtp = hashed;
    user.passwordOtpExpiresAt = expiresAt;
    user.otpLastSentAt = new Date();
    user.otpResendCount = (user.otpResendCount || 0) + 1;
    user.otpAttempts = 0;
    user.isOtpVerified = false;
    await user.save();

    try {
      await sendEmail({
        email: user.email,
        subject: "Yur Password Reset OTP",
        message: `Your OTP is ${otpPlain}. It will expire in ${OTP_EXPIRES_MIN} minute(s). If you did not request this, please ignore this email.`,
      });
    } catch (error) {
      user.passwordOtp = null;
      user.passwordOtpExpiresAt = null;
      user.otpLastSentAt = null;
      user.otpResendCount = Math.max(0, (user.otpResendCount || 1) - 1);
      await user.save();

      return sendErrorResponse(res, "Failed to send OTP", 500);
    }

    return sendSuccessResponse(res, "OTP sent successfully", {}, 200);
  }

  public static async verifyOtp(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    if (!checkRequiredFields(req.body, ["email", "otp"], res)) return;
    const { email, otp } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return sendErrorResponse(res, "User not found", 404);
    }

    if (!user.passwordOtp || !user.passwordOtpExpiresAt) {
      return sendErrorResponse(
        res,
        "No OTP requested. Please request an OTP first.",
        400,
      );
    }

    if ((user.otpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
      user.passwordOtp = null;
      user.passwordOtpExpiresAt = null;
      user.otpAttempts = 0;
      await user.save();
      return sendErrorResponse(
        res,
        "Too many failed attempts. Please request a new OTP.",
        429,
      );
    }

    if (isOtpExpired(user.passwordOtpExpiresAt)) {
      user.passwordOtp = null;
      user.passwordOtpExpiresAt = null;
      user.otpAttempts = 0;
      await user.save();
      return sendErrorResponse(
        res,
        "OTP has expired. Please request a new OTP.",
        400,
      );
    }

    const hashedProvided = hashOtp(String(otp));
    if (hashedProvided !== user.passwordOtp) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      await user.save();

      const attemptsLeft = Math.max(
        0,
        OTP_MAX_ATTEMPTS - (user.otpAttempts || 1),
      );
      return sendErrorResponse(
        res,
        `Invalid OTP. Attempts left: ${attemptsLeft}`,
        401,
      );
    }

    user.isOtpVerified = true;
    user.passwordOtp = null;
    user.passwordOtpExpiresAt = null;
    user.otpAttempts = 0;
    await user.save();

    const resetToken = jwt.sign(
      { id: user.id, type: "otp_reset" },
      process.env.JWT_SECRET as string,
      { expiresIn: `${RESET_TOKEN_EXPIRES_MIN}m` },
    );

    return sendSuccessResponse(
      res,
      "OTP verified successfully",
      { resetToken },
      200,
    );
  }

  public static async resetPassword(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    if (
      !checkRequiredFields(
        req.body,
        ["resetToken", "newPassword", "confirmPassword"],
        res,
      )
    ) {
      return;
    }

    const { resetToken, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
      return sendErrorResponse(
        res,
        "New password and confirmPassword are not same",
        400,
      );
    }

    if (typeof newPassword !== "string" || newPassword.length < 6) {
      return sendErrorResponse(
        res,
        "Password must be at least 6 characters long",
        400,
      );
    }

    let payload: any;
    try {
      payload = jwt.verify(resetToken, process.env.JWT_SECRET as string);
    } catch (error) {
      return sendErrorResponse(res, "Invalid or expired reset token", 401);
    }

    if (!payload || payload.type !== "otp_reset" || !payload.id) {
      return sendErrorResponse(res, "Invalid reset token", 401);
    }

    const user = await User.findByPk(payload.id);
    if (!user) {
      return sendErrorResponse(res, "User not found", 404);
    }

    try {
      const hashedPw = await bcrypt.hash(newPassword, SALT_ROUNDS);
      user.password = hashedPw;

      user.passwordOtp = null;
      user.passwordOtpExpiresAt = null;
      user.otpLastSentAt = null;
      user.otpResendCount = 0;
      user.otpAttempts = 0;
      user.isOtpVerified = false;

      await user.save();
    } catch (error) {
      return sendErrorResponse(res, "Failed to reset password", 500);
    }

    try {
      await sendEmail({
        email: user.email,
        subject: "Your password has been changed",
        message:
          "This is a confirmation that your account password was successfully changed. If you did not perform this action, please contact support immediately.",
      });
    } catch (error) {
      console.error("❌ Failed to send confirmation email:", error);
    }

    return sendSuccessResponse(res, "Password reset successful", {}, 200);
  }
}

export default AuthController;
