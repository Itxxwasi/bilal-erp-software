import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const transferLineSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  qty: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
}, { _id: false });

const stockTransferSchema = createBaseSchema({
  transferNo: { type: String, required: true },
  date: { type: Date, required: true },
  fromWarehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  toWarehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  lines: [transferLineSchema],
  status: {
    type: String,
    enum: ['draft', 'in_transit', 'completed'],
    default: 'draft',
  },
  completedAt: { type: Date },
  completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String },
}, {
  timestamps: true,
});

stockTransferSchema.index({ companyId: 1, transferNo: 1 }, { unique: true });
stockTransferSchema.index({ companyId: 1, date: -1 });

export default mongoose.models.StockTransfer || mongoose.model('StockTransfer', stockTransferSchema);

