"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllExceptionsFilter = void 0;
const common_1 = require("@nestjs/common");
let AllExceptionsFilter = class AllExceptionsFilter {
    constructor() {
        this.logger = new common_1.Logger('Http');
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse();
        let status = 500;
        let code = 'INTERNAL_ERROR';
        let message = 'Unexpected error';
        let details;
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const payload = exception.getResponse();
            message = Array.isArray(payload.message) ? payload.message.join('; ') : (payload.message ?? 'Request failed');
            code = payload.code ?? `HTTP_${status}`;
            details = payload.details;
        }
        else if (exception instanceof Error) {
            this.logger.error(exception.message, exception.stack);
            details = { stack: process.env.NODE_ENV === 'production' ? undefined : exception.stack };
        }
        else {
            this.logger.error('Non-error thrown', JSON.stringify(exception));
            details = { thrown: String(exception) };
        }
        const body = { error: { code, message, ...(details ? { details } : {}) } };
        if (process.env.DEBUG_ERRORS === 'true') {
            console.error('DEBUG', JSON.stringify(body));
        }
        res.status(status).json(body);
    }
};
exports.AllExceptionsFilter = AllExceptionsFilter;
exports.AllExceptionsFilter = AllExceptionsFilter = __decorate([
    (0, common_1.Catch)()
], AllExceptionsFilter);
//# sourceMappingURL=all-exceptions.filter.js.map