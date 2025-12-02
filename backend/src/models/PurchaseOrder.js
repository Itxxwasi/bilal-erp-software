import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const poLineSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  qty: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  unitPrice: { type: Number, required: true }, // in cents
  expectedDate: { type: Date },
  receivedQty: { type: Number, default: 0 },
  lineTotal: { type: Number, required: true }, // in cents
}, { _id: false });

const purchaseOrderSchema = createBaseSchema({
  poNo: { type: String, required: true },
  date: { type: Date, required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  lines: [poLineSchema],
  subTotal: { type: Number, default: 0 }, // in cents
  taxTotal: { type: Number, default: 0 }, // in cents
  grandTotal: { type: Number, required: true }, // in cents
  status: {
    type: String,
    enum: ['draft', 'approved', 'partially_received', 'received', 'cancelled'],
    default: 'draft',
  },
  approvedAt: { type: Date },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String },
}, {
  timestamps: true,
});

purchaseOrderSchema.index({ companyId: 1, poNo: 1 }, { unique: true });
purchaseOrderSchema.index({ companyId: 1, supplierId: 1, date: -1 });
purchaseOrderSchema.index({ companyId: 1, status: 1 });

export default mongoose.models.PurchaseOrder || mongoose.model('PurchaseOrder', purchaseOrderSchema);

