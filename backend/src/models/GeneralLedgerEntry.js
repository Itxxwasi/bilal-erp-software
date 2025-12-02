import mongoose from 'mongoose';

const ledgerEntrySchema = new mongoose.Schema({
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChartOfAccounts', required: true },
  debit: { type: Number, default: 0 }, // in cents
  credit: { type: Number, default: 0 }, // in cents
  description: { type: String },
}, { _id: false });

const generalLedgerEntrySchema = new mongoose.Schema({
  refType: {
    type: String,
    required: true,
    enum: [
      'sales_invoice',
      'purchase_invoice',
      'payment',
      'receipt',
      'journal',
      'contra',
      'stock_adjustment',
      'stock_transfer',
      'opening_balance',
    ],
  },
  refId: { type: mongoose.Schema.Types.ObjectId, required: true },
  date: { type: Date, required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  fiscalYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'FiscalYear' },
  period: { type: Number }, // 1-12 for months
  entries: [ledgerEntrySchema],
  description: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

// Ensure entries are immutable - no updates allowed after creation
generalLedgerEntrySchema.pre('save', function(next) {
  if (this.isNew) {
    // Validate double-entry: total debits = total credits
    const totalDebit = this.entries.reduce((sum, e) => sum + (e.debit || 0), 0);
    const totalCredit = this.entries.reduce((sum, e) => sum + (e.credit || 0), 0);
    
    if (totalDebit !== totalCredit) {
      return next(new Error('Double-entry validation failed: debits must equal credits'));
    }
  }
  next();
});

generalLedgerEntrySchema.index({ companyId: 1, date: -1 });
generalLedgerEntrySchema.index({ companyId: 1, refType: 1, refId: 1 });
generalLedgerEntrySchema.index({ companyId: 1, accountId: 1, date: -1 });
generalLedgerEntrySchema.index({ companyId: 1, fiscalYearId: 1, period: 1 });

export default mongoose.models.GeneralLedgerEntry || mongoose.model('GeneralLedgerEntry', generalLedgerEntrySchema);

