"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt_1 = __importDefault(require("bcrypt"));
const user_model_1 = __importDefault(require("../database/models/user.model"));
const adminSeed = async () => {
    const { SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD, BCRYPT_SALT_ROUNDS, SUPER_ADMIN_ROLE, DEFAULT_AVATAR } = process.env;
    if (!SUPER_ADMIN_NAME || !SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD || !SUPER_ADMIN_ROLE || !DEFAULT_AVATAR) {
        throw new Error("❌ Missing admin environment variables");
    }
    const existingAdmin = await user_model_1.default.findOne({
        where: { email: SUPER_ADMIN_EMAIL },
    });
    const saltRounds = Number(BCRYPT_SALT_ROUNDS || 10);
    const hashedPassword = await bcrypt_1.default.hash(SUPER_ADMIN_PASSWORD, saltRounds);
    if (!existingAdmin) {
        await user_model_1.default.create({
            profileImage: DEFAULT_AVATAR,
            name: SUPER_ADMIN_NAME,
            email: SUPER_ADMIN_EMAIL,
            password: hashedPassword,
            role: SUPER_ADMIN_ROLE,
        });
        console.log("✅ Super Admin user created successfully");
    }
    else {
        console.log("ℹ️  Super Admin already exists, skipping creation");
    }
};
exports.default = adminSeed;
//# sourceMappingURL=superadmin.seed.js.map