import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const bankTransactionSchema = createBaseSchema({
  bankAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'BankAccount', required: true },
  date: { type: Date, required: true },
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'transfer', 'cheque', 'imported'],
    required: true,
  },
  amount: { type: Number, required: true }, // in cents, positive for deposit, negative for withdrawal
  reference: { type: String },
  description: { type: String },
  chequeNo: { type: String },
  chequeDate: { type: Date },
  isReconciled: { type: Boolean, default: false },
  reconciledAt: { type: Date },
  matchedTransactionId: { type: mongoose.Schema.Types.ObjectId }, // Matched ERP transaction
  importedFrom: { type: String }, // Statement import source
  importedId: { type: String }, // Original statement line ID
}, {
  timestamps: true,
});

bankTransactionSchema.index({ companyId: 1, bankAccountId: 1, date: -1 });
bankTransactionSchema.index({ companyId: 1, isReconciled: 1 });
bankTransactionSchema.index({ companyId: 1, reference: 1 });

export default mongoose.models.BankTransaction || mongoose.model('BankTransaction', bankTransactionSchema);

