// pdfkit is CommonJS and exports the class directly; the default import does
// not survive the CommonJS build, so take the callable export.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument = require('pdfkit');

import { InvoiceRecord } from './types';

/**
 * Data handed to the PDF renderer. Kept separate from the record so the layout
 * function has no I/O and can be exercised without a filesystem.
 */
export interface BuildInvoicePdfInput {
  invoice: InvoiceRecord;
  /** True when rendering a draft that has not been issued yet. */
  asDraft?: boolean;
}

const money = (n: number): string => `$${n.toFixed(2)}`;

/** Document label, used for the PDF title and headings. */
const invoiceLabel = (invoice: InvoiceRecord, asDraft: boolean): string =>
  asDraft ? `${invoice.number} (draft)` : invoice.number;

/**
 * Builds the PDF for an invoice in memory.
 *
 * Deliberately dependency-free apart from pdfkit: no network, no filesystem,
 * no clock calls (timestamps come from the record) so output is reproducible
 * for a given invoice state.
 */
export async function buildInvoicePdf({ invoice, asDraft = false }: BuildInvoicePdfInput): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'LETTER',
    margin: 54,
    info: {
      Title: `Invoice ${invoiceLabel(invoice, asDraft)}`,
      Author: 'RGB Tax & More Inc. (prototype)',
    },
  });

  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));

  const end = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const received = invoice.payments.reduce((s, p) => s + p.amount, 0);
  const outstanding = Math.round(Math.max(invoice.total - received, 0) * 100) / 100;

  // Page geometry: all column maths uses one origin and one width so nothing
  // can drift into a neighbouring cell.
  const pageMargin = 54;
  const contentWidth = doc.page.width - pageMargin * 2;
  // Five columns: client, year, service, charge, total. GST is shown in the
  // totals block rather than per row, which frees the width the service
  // descriptions need.
  const col = {
    client: 130,   // client name
    year: 42,      // tax year
    service: contentWidth - 130 - 42 - 90 - 75 - 90,
    charge: 90,
    total: 90,
  };
  const rowHeight = 24;

  const rightOf = (width: number): number => pageMargin + width;

  // Header -----------------------------------------------------------------
  doc.fontSize(20).text('RGB Tax & More Inc.');
  doc.fontSize(10).text('Tax preparation and filing services', { lineGap: 2 });
  doc.moveDown(0.6);
  doc.fontSize(18).text(invoiceLabel(invoice, asDraft), { align: 'right' });
  doc.fontSize(10).text(invoice.status.toUpperCase(), { align: 'right' });
  doc.moveDown(0.4);
  doc.moveTo(pageMargin, doc.y).lineTo(doc.page.width - pageMargin, doc.y).stroke();

  // Bill to ----------------------------------------------------------------
  doc.moveDown(0.6);
  doc.fontSize(11).text('Billed to:');
  doc.moveDown(-0.3);
  doc.fontSize(12).text(invoice.billToName);
  doc.moveDown(0.6);

  // Line items -------------------------------------------------------------
  doc.fontSize(11).text('Services');
  doc.moveDown(0.3);

  // Header row
  doc.fontSize(9);
  doc.text('CLIENT', pageMargin, doc.y, { height: rowHeight });
  doc.text('YEAR', rightOf(col.client), doc.y, { height: rowHeight });
  doc.text('SERVICE', rightOf(col.client + col.year), doc.y, { height: rowHeight, width: col.service });
  doc.text('CHARGE', rightOf(col.client + col.year + col.service), doc.y, {
    height: rowHeight, width: col.charge, align: 'right',
  });
  doc.text('TOTAL', rightOf(col.client + col.year + col.service + col.charge), doc.y, {
    height: rowHeight, width: col.total, align: 'right',
  });

  const headerBottom = doc.y + rowHeight;
  doc.moveTo(pageMargin, headerBottom).lineTo(doc.page.width - pageMargin, headerBottom).stroke();
  doc.moveDown(0.15);

  // Body rows: explicitly position each cell so text can never bleed across.
  doc.fontSize(10);
  for (const line of invoice.lines) {
    const top = doc.y;

    doc.text(line.clientName, pageMargin, top, { height: rowHeight });
    doc.text(String(line.taxYear), rightOf(col.client), top, { height: rowHeight });
    doc.text(line.description, rightOf(col.client + col.year), top, {
      height: rowHeight,
      width: col.service,
    });
    doc.text(money(line.charge), rightOf(col.client + col.year + col.service), top, {
      height: rowHeight, width: col.charge, align: 'right',
    });
    doc.text(money(line.total), rightOf(col.client + col.year + col.service + col.charge), top, {
      height: rowHeight, width: col.total, align: 'right',
    });

    doc.y = top + rowHeight;
    if (line !== invoice.lines[invoice.lines.length - 1]) {
      doc.moveTo(pageMargin, doc.y).lineTo(doc.page.width - pageMargin, doc.y).stroke();
      doc.moveDown(0.15);
    }
  }

  // Totals -----------------------------------------------------------------
  doc.moveDown(0.6);
  const totalsWidth = 190;
  const totalsLeft = doc.page.width - pageMargin - totalsWidth;
  doc.fontSize(10);
  doc.text('Subtotal', totalsLeft, doc.y, { width: totalsWidth, align: 'right' });
  doc.text(money(invoice.subtotal), totalsLeft, doc.y, { width: totalsWidth, align: 'right' });
  doc.text('GST (5%)', totalsLeft, doc.y, { width: totalsWidth, align: 'right' });
  doc.text(money(invoice.gst), totalsLeft, doc.y, { width: totalsWidth, align: 'right' });
  doc.moveDown(0.3);
  doc.fontSize(12).text('Total', totalsLeft, doc.y, { width: totalsWidth, align: 'right' });
  doc.fontSize(12).text(money(invoice.total), totalsLeft, doc.y, { width: totalsWidth, align: 'right' });
  doc.fontSize(10);

  // Payment position -------------------------------------------------------
  doc.moveDown(1);
  doc.fontSize(11).text('Payment position');
  doc.moveDown(0.3);
  doc.fontSize(10);
  doc.text(`Invoice total: ${money(invoice.total)}`);
  doc.text(`Received: ${money(received)}`);
  doc.text(`Outstanding: ${money(outstanding)}`);

  if (invoice.payments.length > 0) {
    doc.moveDown(0.5);
    doc.fontSize(11).text('Payments');
    doc.moveDown(0.3);
    doc.fontSize(10);
    for (const p of invoice.payments) {
      const payor = p.payorClientId ? ` (payor ${p.payorClientId})` : '';
      doc.text(
        `${p.id} · ${money(p.amount)} · ${p.method} · ${new Date(p.paidAt).toISOString().slice(0, 10)}${payor}`,
      );
    }
  }

  // Footer -----------------------------------------------------------------
  doc.moveDown(1);
  const footerY = doc.page.height - pageMargin - 40;
  doc.moveTo(pageMargin, footerY).lineTo(doc.page.width - pageMargin, footerY).stroke();
  doc.fontSize(8).text(
    'RGB Tax & More Inc. — prototype document. Figures are illustrative and were not calculated by a CRA tax engine. '
    + 'Only billing information is shared with a payor; individual tax information remains private.',
    pageMargin,
    footerY + 6,
    { width: doc.page.width - pageMargin * 2 },
  );

  doc.end();
  return await end;
}
