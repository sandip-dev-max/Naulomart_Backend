"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const express_1 = __importDefault(require("express"));
const connection_1 = require("./database/connection");
const auth_route_1 = __importDefault(require("./routes/auth/auth.route"));
const admin_route_1 = __importDefault(require("./routes/admin/admin.route"));
const user_route_1 = __importDefault(require("./routes/cart/user.route"));
const user_route_2 = __importDefault(require("./routes/order/user.route"));
const dashboard_routes_1 = __importDefault(require("./controllers/admin/dashboard.routes"));
const superadmin_seed_1 = __importDefault(require("./seed/superadmin.seed"));
const app = (0, express_1.default)();
const port = process.env.PORT || 5050;
app.use((0, cors_1.default)({
    origin: ['https://naulomart.com', 'https://www.naulomart.com'],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use("/uploads", express_1.default.static(path_1.default.join(process.cwd(), "uploads")));
app.use("/api", auth_route_1.default);
app.use("/api/admin", admin_route_1.default);
app.use("/api/user", user_route_1.default);
app.use("/api/user", user_route_2.default);
app.use("/api/admin", dashboard_routes_1.default);
app.use((err, req, res, next) => {
    console.error("💥 Global Error:", err);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Server error",
    });
});
(async () => {
    try {
        await (0, connection_1.connectToDatabase)();
        await (0, superadmin_seed_1.default)();
        app.listen(port, () => {
            console.log(`🚀 Server running on port ${port}`);
        });
    }
    catch (err) {
        console.error("❌ Startup failed:", err);
        process.exit(1);
    }
})();
//# sourceMappingURL=app.js.map