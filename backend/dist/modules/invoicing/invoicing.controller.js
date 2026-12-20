"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicingController = exports.PaymentDto = exports.DraftDto = exports.DraftLineDto = void 0;
const common_1 = require("@nestjs/common");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const store_1 = require("../../common/store");
const invoicing_service_1 = require("./invoicing.service");
class DraftLineDto {
}
exports.DraftLineDto = DraftLineDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DraftLineDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Number)
], DraftLineDto.prototype, "taxYear", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DraftLineDto.prototype, "serviceKey", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DraftLineDto.prototype, "description", void 0);
class DraftDto {
}
exports.DraftDto = DraftDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DraftDto.prototype, "billToClientId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DraftDto.prototype, "billToName", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => DraftLineDto),
    __metadata("design:type", Array)
], DraftDto.prototype, "lines", void 0);
class PaymentDto {
}
exports.PaymentDto = PaymentDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Number)
], PaymentDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], PaymentDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaymentDto.prototype, "payorClientId", void 0);
let InvoicingController = class InvoicingController {
    constructor(invoicing, store) {
        this.invoicing = invoicing;
        this.store = store;
    }
    draft(body) {
        return this.invoicing.draft({
            billToClientId: body.billToClientId,
            billToName: body.billToName,
            lines: body.lines,
        });
    }
    issue(id) {
        return this.invoicing.issue(id);
    }
    pay(id, body) {
        return this.invoicing.recordPayment(id, body.amount, body.method, body.payorClientId);
    }
    get(id) {
        return this.invoicing.get(id);
    }
    allocation(id) {
        return this.invoicing.allocation(id);
    }
    list() {
        return this.store.invoices;
    }
    services() {
        return this.store.services;
    }
};
exports.InvoicingController = InvoicingController;
__decorate([
    (0, common_1.Post)('draft'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [DraftDto]),
    __metadata("design:returntype", void 0)
], InvoicingController.prototype, "draft", null);
__decorate([
    (0, common_1.Post)(':id/issue'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InvoicingController.prototype, "issue", null);
__decorate([
    (0, common_1.Post)(':id/payments'),
    (0, common_1.HttpCode)(201),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, PaymentDto]),
    __metadata("design:returntype", void 0)
], InvoicingController.prototype, "pay", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InvoicingController.prototype, "get", null);
__decorate([
    (0, common_1.Get)(':id/allocation'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InvoicingController.prototype, "allocation", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InvoicingController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('catalog/services'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InvoicingController.prototype, "services", null);
exports.InvoicingController = InvoicingController = __decorate([
    (0, common_1.Controller)('invoices'),
    __metadata("design:paramtypes", [invoicing_service_1.InvoicingService,
        store_1.StoreService])
], InvoicingController);
//# sourceMappingURL=invoicing.controller.js.map