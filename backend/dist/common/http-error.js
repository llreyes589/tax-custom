"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.round2 = exports.isoDate = exports.UnprocessableException = exports.ConflictException = exports.NotFoundException = void 0;
exports.requireClientId = requireClientId;
exports.requireTaxYear = requireTaxYear;
const common_1 = require("@nestjs/common");
class NotFoundException extends common_1.HttpException {
    constructor(message) {
        super({ code: 'NOT_FOUND', message }, 404);
    }
}
exports.NotFoundException = NotFoundException;
class ConflictException extends common_1.HttpException {
    constructor(message, details) {
        super({ code: 'CONFLICT', message, details }, 409);
    }
}
exports.ConflictException = ConflictException;
class UnprocessableException extends common_1.HttpException {
    constructor(message, details) {
        super({ code: 'UNPROCESSABLE', message, details }, 422);
    }
}
exports.UnprocessableException = UnprocessableException;
const pad = (n) => n.toString().padStart(2, '0');
const isoDate = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
exports.isoDate = isoDate;
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
exports.round2 = round2;
function requireClientId(id) {
    if (!id)
        throw new common_1.BadRequestException('clientId is required');
    return id;
}
function requireTaxYear(year) {
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        throw new common_1.BadRequestException('taxYear must be between 2000 and 2100');
    }
    return year;
}
//# sourceMappingURL=http-error.js.map