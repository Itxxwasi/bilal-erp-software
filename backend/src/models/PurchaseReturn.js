import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const purchaseReturnLineSchema = new mongoose.Schema({
  originalInvoiceLineId: { type: mongoose.Schema.Types.ObjectId },
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  qty: { type: Number, required: true, min: 0 },
  unitPrice: { type: Number, required: true }, // in cents
  lineTotal: { type: Number, required: true }, // in cents
  taxAmount: { type: Number, default: 0 }, // in cents
  lineTotalWithTax: { type: Number, required: true }, // in cents
}, { _id: false });

const purchaseReturnSchema = createBaseSchema({
  returnNo: { type: String, required: true },
  date: { type: Date, required: true },
  originalInvoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseInvoice', required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  lines: [purchaseReturnLineSchema],
  subTotal: { type: Number, default: 0 }, // in cents
  taxTotal: { type: Number, default: 0 }, // in cents
  grandTotal: { type: Number, required: true }, // in cents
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

purchaseReturnSchema.index({ companyId: 1, returnNo: 1 }, { unique: true });
purchaseReturnSchema.index({ companyId: 1, originalInvoiceId: 1 });

export default mongoose.models.PurchaseReturn || mongoose.model('PurchaseReturn', purchaseReturnSchema);

