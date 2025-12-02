import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const grnLineSchema = new mongoose.Schema({
  poLineId: { type: mongoose.Schema.Types.ObjectId },
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  qty: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  unitPrice: { type: Number, required: true }, // in cents
  batchNo: { type: String },
  serialNo: { type: String },
  expiryDate: { type: Date },
  lineTotal: { type: Number, required: true }, // in cents
}, { _id: false });

const grnSchema = createBaseSchema({
  grnNo: { type: String, required: true },
  date: { type: Date, required: true },
  poId: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder' },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  lines: [grnLineSchema],
  landedCost: { type: Number, default: 0 }, // in cents (freight, customs, etc.)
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
  notes: { type: String },
}, {
  timestamps: true,
});

grnSchema.index({ companyId: 1, grnNo: 1 }, { unique: true });
grnSchema.index({ companyId: 1, poId: 1 });
grnSchema.index({ companyId: 1, date: -1 });

export default mongoose.models.GRN || mongoose.model('GRN', grnSchema);

