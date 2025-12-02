import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const allocationLineSchema = new mongoose.Schema({
  invoiceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  invoiceType: { type: String, enum: ['sales', 'purchase'], required: true },
  invoiceNo: { type: String, required: true },
  allocatedAmount: { type: Number, required: true }, // in cents
  discount: { type: Number, default: 0 }, // in cents
  writeOff: { type: Number, default: 0 }, // in cents
}, { _id: false });

const paymentAllocationSchema = createBaseSchema({
  voucherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Voucher', required: true },
  voucherNo: { type: String, required: true },
  type: {
    type: String,
    enum: ['payment', 'receipt'],
    required: true,
  },
  date: { type: Date, required: true },
  contactId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  bankAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'BankAccount' },
  totalAmount: { type: Number, required: true }, // in cents
  allocations: [allocationLineSchema],
  unallocatedAmount: { type: Number, default: 0 }, // in cents
  status: {
    type: String,
    enum: ['draft', 'allocated', 'posted'],
    default: 'draft',
  },
  notes: { type: String },
}, {
  timestamps: true,
});

paymentAllocationSchema.pre('save', function(next) {
  const totalAllocated = this.allocations.reduce((sum, a) => sum + a.allocatedAmount, 0);
  this.unallocatedAmount = this.totalAmount - totalAllocated;
  next();
});

paymentAllocationSchema.index({ companyId: 1, voucherId: 1 });
paymentAllocationSchema.index({ companyId: 1, contactId: 1, date: -1 });
paymentAllocationSchema.index({ companyId: 1, type: 1, status: 1 });

export default mongoose.models.PaymentAllocation || mongoose.model('PaymentAllocation', paymentAllocationSchema);

