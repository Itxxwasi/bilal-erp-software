import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const priceListItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  price: { type: Number, required: true }, // in cents
  minQty: { type: Number, default: 1 },
}, { _id: false });

const priceListSchema = createBaseSchema({
  name: { type: String, required: true },
  type: { type: String, enum: ['sale', 'purchase'], required: true },
  isDefault: { type: Boolean, default: false },
  validFrom: { type: Date },
  validTo: { type: Date },
  items: [priceListItemSchema],
}, {
  timestamps: true,
});

priceListSchema.index({ companyId: 1, name: 1 });
priceListSchema.index({ companyId: 1, type: 1, isDefault: 1 });

export default mongoose.models.PriceList || mongoose.model('PriceList', priceListSchema);

