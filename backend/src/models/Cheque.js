import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const chequeSchema = createBaseSchema({
  chequeNo: { type: String, required: true },
  bankAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'BankAccount', required: true },
  type: {
    type: String,
    enum: ['issued', 'received'],
    required: true,
  },
  date: { type: Date, required: true },
  amount: { type: Number, required: true }, // in cents
  payee: { type: String },
  status: {
    type: String,
    enum: ['issued', 'presented', 'cleared', 'bounced', 'cancelled'],
    default: 'issued',
  },
  clearedDate: { type: Date },
  bouncedDate: { type: Date },
  bouncedReason: { type: String },
  relatedTransactionId: { type: mongoose.Schema.Types.ObjectId },
  notes: { type: String },
}, {
  timestamps: true,
});

chequeSchema.index({ companyId: 1, chequeNo: 1, bankAccountId: 1 }, { unique: true });
chequeSchema.index({ companyId: 1, status: 1 });

export default mongoose.models.Cheque || mongoose.model('Cheque', chequeSchema);

