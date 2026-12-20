"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.round2 = exports.DEFAULT_TAX_RATE = void 0;
exports.taxAmount = taxAmount;
exports.subtotalOf = subtotalOf;
exports.totalOf = totalOf;
exports.personalServiceBySlipCount = personalServiceBySlipCount;
exports.personal = personal;
exports.buildInvoiceLines = buildInvoiceLines;
const common_1 = require("@nestjs/common");
exports.DEFAULT_TAX_RATE = 0.05;
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
exports.round2 = round2;
function taxAmount(fee, rate = exports.DEFAULT_TAX_RATE) {
    return (0, exports.round2)(fee * rate);
}
function subtotalOf(lines) {
    return (0, exports.round2)(lines.reduce((s, l) => s + l.charge, 0));
}
function totalOf(lines) {
    return (0, exports.round2)(lines.reduce((s, l) => s + l.total, 0));
}
function personalServiceBySlipCount(slipCount) {
    if (slipCount === 0)
        return personal('Personal tax - no income', 35);
    if (slipCount <= 2)
        return personal('Personal tax - 1-2 T4 slips', 40);
    return personal('Personal tax - multiple T-slips', 50);
}
function personal(label, baseFee) {
    return {
        key: `personal_${label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`,
        label,
        description: 'Preparation and filing',
        baseFee,
        taxRate: exports.DEFAULT_TAX_RATE,
    };
}
function buildInvoiceLines(draft, services) {
    if (draft.length === 0)
        throw new common_1.BadRequestException('At least one invoice line is required');
    const lines = draft.map((d) => {
        if (!d.clientId)
            throw new common_1.BadRequestException('clientId is required on every line');
        if (!Number.isInteger(d.taxYear) || d.taxYear < 2000 || d.taxYear > 2100) {
            throw new common_1.BadRequestException(`Invalid tax year: ${d.taxYear}`);
        }
        const service = services.get(d.serviceKey);
        if (!service)
            throw new common_1.BadRequestException(`Unknown service: ${d.serviceKey}`);
        const charge = service.baseFee;
        const tax = taxAmount(charge, service.taxRate);
        return {
            clientId: d.clientId,
            clientName: d.clientName,
            taxYear: d.taxYear,
            serviceKey: d.serviceKey,
            description: d.description || service.description,
            charge,
            taxRate: service.taxRate,
            taxAmount: tax,
            total: (0, exports.round2)(charge + tax),
        };
    });
    const subtotal = subtotalOf(lines);
    const gst = (0, exports.round2)(lines.reduce((s, l) => s + l.taxAmount, 0));
    return { lines, subtotal, gst, total: (0, exports.round2)(subtotal + gst) };
}
//# sourceMappingURL=invoice.js.map