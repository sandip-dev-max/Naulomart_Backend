"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRequiredFields = void 0;
const checkRequiredFields = (data, fields, res, options = {
    trimStrings: true,
    normalizeFields: { email: (v) => v.toLowerCase() },
}) => {
    const missingFields = [];
    fields.forEach((field) => {
        let value = data[field];
        if (options.trimStrings && typeof value === "string") {
            value = value.trim();
            data[field] = value;
        }
        if (options.normalizeFields &&
            options.normalizeFields[field] &&
            value !== undefined) {
            value = options.normalizeFields[field](value);
            data[field] = value;
        }
        if (value === undefined || value === "") {
            missingFields.push(field);
        }
    });
    if (missingFields.length > 0) {
        res.status(400).json({
            message: `Missing required field(s): ${missingFields.join(", ")}`,
        });
        return false;
    }
    return true;
};
exports.checkRequiredFields = checkRequiredFields;
//# sourceMappingURL=validateFields.js.map