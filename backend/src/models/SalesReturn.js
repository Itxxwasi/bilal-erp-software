import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const salesReturnLineSchema = new mongoose.Schema({
  originalInvoiceLineId: { type: mongoose.Schema.Types.ObjectId },
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  qty: { type: Number, required: true, min: 0 },
  unitPrice: { type: Number, required: true }, // in cents
  lineTotal: { type: Number, required: true }, // in cents
  taxAmount: { type: Number, default: 0 }, // in cents
  lineTotalWithTax: { type: Number, required: true }, // in cents
}, { _id: false });

const salesReturnSchema = createBaseSchema({
  returnNo: { type: String, required: true },
  date: { type: Date, required: true },
  originalInvoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesInvoice', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  lines: [salesReturnLineSchema],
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

salesReturnSchema.index({ companyId: 1, returnNo: 1 }, { unique: true });
salesReturnSchema.index({ companyId: 1, originalInvoiceId: 1 });
salesReturnSchema.index({ companyId: 1, date: -1 });

export default mongoose.models.SalesReturn || mongoose.model('SalesReturn', salesReturnSchema);

