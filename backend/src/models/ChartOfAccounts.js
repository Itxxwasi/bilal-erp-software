import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const accountSchema = createBaseSchema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['asset', 'liability', 'equity', 'revenue', 'expense'],
    required: true,
  },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChartOfAccounts' },
  isGroup: { type: Boolean, default: false },
  openingBalance: { type: Number, default: 0 }, // in cents, debit positive
  openingBalanceDate: { type: Date },
  isSystem: { type: Boolean, default: false }, // System accounts cannot be deleted
  notes: { type: String },
}, {
  timestamps: true,
});

accountSchema.index({ companyId: 1, code: 1 }, { unique: true });
accountSchema.index({ companyId: 1, type: 1 });
accountSchema.index({ companyId: 1, parentId: 1 });

// Virtual for current balance (will be calculated from GL entries)
accountSchema.virtual('balance').get(function() {
  return 0; // Will be calculated
});

export default mongoose.models.ChartOfAccounts || mongoose.model('ChartOfAccounts', accountSchema);

