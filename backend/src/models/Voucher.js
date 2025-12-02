import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const voucherLineSchema = new mongoose.Schema({
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChartOfAccounts', required: true },
  debit: { type: Number, default: 0 }, // in cents
  credit: { type: Number, default: 0 }, // in cents
  description: { type: String },
}, { _id: false });

const voucherSchema = createBaseSchema({
  voucherNo: { type: String, required: true },
  type: {
    type: String,
    enum: ['payment', 'receipt', 'journal', 'contra'],
    required: true,
  },
  date: { type: Date, required: true },
  reference: { type: String },
  lines: [voucherLineSchema],
  totalDebit: { type: Number, default: 0 }, // in cents
  totalCredit: { type: Number, default: 0 }, // in cents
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

voucherSchema.pre('save', function(next) {
  // Calculate totals
  this.totalDebit = this.lines.reduce((sum, line) => sum + (line.debit || 0), 0);
  this.totalCredit = this.lines.reduce((sum, line) => sum + (line.credit || 0), 0);
  next();
});

voucherSchema.index({ companyId: 1, voucherNo: 1 }, { unique: true });
voucherSchema.index({ companyId: 1, type: 1, date: -1 });
voucherSchema.index({ companyId: 1, status: 1 });

export default mongoose.models.Voucher || mongoose.model('Voucher', voucherSchema);

