import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const bankAccountSchema = createBaseSchema({
  accountNo: { type: String, required: true },
  accountName: { type: String, required: true },
  bankName: { type: String, required: true },
  branch: { type: String },
  ifscCode: { type: String },
  accountType: {
    type: String,
    enum: ['savings', 'current', 'deposit', 'loan'],
    default: 'current',
  },
  glAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChartOfAccounts' },
  openingBalance: { type: Number, default: 0 }, // in cents
  openingBalanceDate: { type: Date },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
});

bankAccountSchema.index({ companyId: 1, accountNo: 1 }, { unique: true });

export default mongoose.models.BankAccount || mongoose.model('BankAccount', bankAccountSchema);

