"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSummary = buildSummary;
function buildSummary(client, r) {
    const income = r.slips.map((s) => ({ type: s.type, issuer: s.issuer, amount: s.amount }));
    const totalIncome = income.reduce((s, l) => s + l.amount, 0);
    const deductions = [];
    const credits = [];
    const carryforwards = [];
    const notes = [];
    const line = (key, label, reported, applied, note) => ({
        key,
        label,
        reported,
        applied,
        note,
    });
    if (r.northernEligible && r.northernResidencyDays > 0) {
        notes.push(`Northern residency supported by ${r.northernResidencyDays} qualifying days.`);
    }
    if (r.northernTrips.length > 0) {
        const tripTotal = r.northernTrips.reduce((s, t) => s + t.amount, 0);
        deductions.push(line('northern_travel', 'Northern travel deduction', tripTotal, tripTotal, `${r.northernTrips.length} eligible trip(s)`));
    }
    if (r.rrspContribution > 0) {
        deductions.push(line('rrsp', 'RRSP deduction', r.rrspContribution, Math.min(r.rrspContribution, r.rrspRoomRemaining), `Room remaining ${r.rrspRoomRemaining}`));
    }
    if (r.fhsaContribution > 0) {
        deductions.push(line('fhsa', 'FHSA deduction', r.fhsaContribution, r.fhsaContribution));
    }
    if (r.unionDues > 0) {
        deductions.push(line('union_dues', 'Union and professional dues', r.unionDues, r.unionDues));
    }
    if (r.childCare > 0) {
        deductions.push(line('child_care', 'Child care expenses', r.childCare, r.childCare));
    }
    if (r.medical > 0)
        credits.push(line('medical', 'Medical expenses', r.medical, r.medical, 'Reported expenses'));
    if (r.donationsEligible > 0)
        credits.push(line('donations', 'Donations', r.donationsEligible, r.donationsEligible, 'Eligible amount'));
    if (r.tuitionEligible > 0)
        credits.push(line('tuition', 'Tuition fees', r.tuitionEligible, r.tuitionEligible, 'Eligible fees'));
    if (r.dependants > 0)
        credits.push(line('dependants', 'Dependants and applicable credits', r.dependants, r.dependants, `${r.dependants} dependant(s)`));
    if (r.carryforwardTuition > 0)
        carryforwards.push(line('carryforward_tuition', 'Tuition carryforward', r.carryforwardTuition, 0, 'Carried forward from prior years'));
    if (r.carryforwardDonations > 0)
        carryforwards.push(line('carryforward_donations', 'Donation carryforward', r.carryforwardDonations, 0, 'Carried forward from prior years'));
    if (r.carryforwardCapitalLosses > 0)
        carryforwards.push(line('carryforward_losses', 'Capital loss carryforward', r.carryforwardCapitalLosses, 0, 'Carried forward from prior years'));
    const deductionsTotal = deductions.reduce((s, l) => s + l.applied, 0);
    const creditsTotal = credits.reduce((s, l) => s + l.applied, 0);
    if (r.northernEligible)
        notes.push('Northern residency and travel amounts are supporting facts, not calculated credits.');
    if (r.northernTrips.length > 0)
        notes.push('Northern travel line includes trip detail for review.');
    if (r.rrspContribution > r.rrspRoomRemaining)
        notes.push('RRSP contribution exceeds room remaining; preparer review required.');
    if (r.dependants > 0)
        notes.push('Dependants line counts dependants; credit amounts depend on the filing position.');
    return {
        client,
        taxYear: r.taxYear,
        income: { lines: income, total: totalIncome },
        deductions,
        credits,
        carryforwards,
        totals: {
            totalIncome,
            totalDeductions: deductionsTotal,
            totalCredits: creditsTotal,
        },
        estimatedRefundOrOwing: null,
        estimateBasis: 'No CRA tax engine is wired up in this prototype. Refund or balance owing is intentionally not calculated.',
        preparerNotes: notes,
        generatedAt: new Date().toISOString(),
    };
}
//# sourceMappingURL=summary.js.map