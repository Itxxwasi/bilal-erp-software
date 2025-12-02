import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const warehouseSchema = createBaseSchema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isDefault: { type: Boolean, default: false },
}, {
  timestamps: true,
});

warehouseSchema.index({ companyId: 1, code: 1 }, { unique: true });
warehouseSchema.index({ companyId: 1, isDefault: 1 });

export default mongoose.models.Warehouse || mongoose.model('Warehouse', warehouseSchema);

