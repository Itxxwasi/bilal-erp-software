import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const warehouseStockSchema = new mongoose.Schema({
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  qty: { type: Number, default: 0 },
  reserved: { type: Number, default: 0 },
  averageCost: { type: Number, default: 0 }, // in cents
}, { _id: false });

const itemSchema = createBaseSchema({
  sku: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  unit: { type: String, required: true, default: 'pcs' },
  trackInventory: { type: Boolean, default: true },
  salePrice: { type: Number, default: 0 }, // in cents
  purchasePrice: { type: Number, default: 0 }, // in cents
  taxRate: { type: Number, default: 0 }, // percentage
  barcode: { type: String },
  warehouseStocks: [warehouseStockSchema],
  reorderLevel: { type: Number, default: 0 },
  reorderQty: { type: Number, default: 0 },
  trackBatches: { type: Boolean, default: false },
  trackSerials: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
});

itemSchema.index({ companyId: 1, sku: 1 }, { unique: true });
itemSchema.index({ companyId: 1, name: 1 });
itemSchema.index({ companyId: 1, barcode: 1 });
itemSchema.index({ companyId: 1, categoryId: 1 });
itemSchema.index({ 'warehouseStocks.warehouseId': 1 });

export default mongoose.models.Item || mongoose.model('Item', itemSchema);

