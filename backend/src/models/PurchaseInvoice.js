import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const purchaseInvoiceLineSchema = new mongoose.Schema({
  grnLineId: { type: mongoose.Schema.Types.ObjectId },
  poLineId: { type: mongoose.Schema.Types.ObjectId },
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  qty: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  unitPrice: { type: Number, required: true }, // in cents
  taxRate: { type: Number, default: 0 }, // percentage
  lineTotal: { type: Number, required: true }, // in cents
  taxAmount: { type: Number, default: 0 }, // in cents
  lineTotalWithTax: { type: Number, required: true }, // in cents
}, { _id: false });

const purchaseInvoiceSchema = createBaseSchema({
  invoiceNo: { type: String, required: true },
  date: { type: Date, required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  poId: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder' },
  grnId: { type: mongoose.Schema.Types.ObjectId, ref: 'GRN' },
  lines: [purchaseInvoiceLineSchema],
  subTotal: { type: Number, default: 0 }, // in cents
  taxTotal: { type: Number, default: 0 }, // in cents
  grandTotal: { type: Number, required: true }, // in cents
  paidAmount: { type: Number, default: 0 }, // in cents
  balance: { type: Number, default: 0 }, // in cents
  status: {
    type: String,
    enum: ['draft', 'posted'],
    default: 'draft',
  },
  postedAt: { type: Date },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  glEntryId: { type: mongoose.Schema.Types.ObjectId, ref: 'GeneralLedgerEntry' },
  notes: { type: String },
}, {
  timestamps: true,
});

purchaseInvoiceSchema.index({ companyId: 1, invoiceNo: 1 }, { unique: true });
purchaseInvoiceSchema.index({ companyId: 1, supplierId: 1, date: -1 });
purchaseInvoiceSchema.index({ companyId: 1, poId: 1 });
purchaseInvoiceSchema.index({ companyId: 1, grnId: 1 });

export default mongoose.models.PurchaseInvoice || mongoose.model('PurchaseInvoice', purchaseInvoiceSchema);

