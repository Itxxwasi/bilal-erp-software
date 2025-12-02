import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const companySchema = createBaseSchema({
  name: { type: String, required: true },
  legalName: { type: String },
  taxId: { type: String },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  contact: {
    phone: String,
    email: String,
    website: String,
  },
  currency: { type: String, default: 'USD' },
  fiscalYearStart: { type: String, default: '01-01' }, // MM-DD format
  settings: {
    trackInventory: { type: Boolean, default: true },
    trackBatches: { type: Boolean, default: false },
    trackSerials: { type: Boolean, default: false },
    costingMethod: { type: String, enum: ['FIFO', 'AVERAGE'], default: 'FIFO' },
    taxRounding: { type: String, enum: ['round', 'floor', 'ceil'], default: 'round' },
  },
}, {
  timestamps: true,
});

companySchema.index({ name: 1 });
companySchema.index({ taxId: 1 });

export default mongoose.models.Company || mongoose.model('Company', companySchema);

