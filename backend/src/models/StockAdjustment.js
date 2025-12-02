import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const adjustmentLineSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  qtyBefore: { type: Number, required: true },
  qtyAfter: { type: Number, required: true },
  qtyDifference: { type: Number, required: true }, // positive = increase, negative = decrease
  reason: { type: String },
}, { _id: false });

const stockAdjustmentSchema = createBaseSchema({
  adjustmentNo: { type: String, required: true },
  date: { type: Date, required: true },
  adjustmentType: {
    type: String,
    enum: ['count', 'damage', 'loss', 'found', 'other'],
    required: true,
  },
  lines: [adjustmentLineSchema],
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

stockAdjustmentSchema.index({ companyId: 1, adjustmentNo: 1 }, { unique: true });
stockAdjustmentSchema.index({ companyId: 1, date: -1 });

export default mongoose.models.StockAdjustment || mongoose.model('StockAdjustment', stockAdjustmentSchema);

