"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Role = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = __importDefault(require("../database/models/user.model"));
var Role;
(function (Role) {
    Role["User"] = "user";
    Role["Admin"] = "admin";
    Role["Superadmin"] = "superadmin";
})(Role || (exports.Role = Role = {}));
class Auth {
    async isAuthenticated(req, res, next) {
        const token = req.headers.authorization;
        if (!token || token === undefined) {
            res.status(403).json({
                message: "token not found",
            });
            return;
        }
        jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
            if (err) {
                res.status(403).json({
                    message: "token not valid",
                });
                return;
            }
            else {
                try {
                    const userData = await user_model_1.default.findByPk(decoded.id);
                    if (!userData) {
                        res.status(404).json({
                            message: "user not found",
                        });
                        return;
                    }
                    req.user = userData;
                    next();
                }
                catch (error) {
                    res.status(500).json({
                        message: "something went wrong",
                    });
                }
            }
        });
    }
    restrictTo(...roles) {
        return (req, res, next) => {
            let userRole = req.user?.role;
            if (!roles.includes(userRole)) {
                res.status(403).json({
                    message: "You do not have permission to perform this action",
                });
            }
            else {
                next();
            }
        };
    }
}
const auth = new Auth();
exports.default = auth;
//# sourceMappingURL=auth.js.map