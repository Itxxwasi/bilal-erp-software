import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const contactSchema = createBaseSchema({
  type: { type: String, enum: ['customer', 'supplier'], required: true },
  code: { type: String, required: true },
  name: { type: String, required: true },
  legalName: { type: String },
  taxId: { type: String },
  contactPerson: { type: String },
  email: { type: String },
  phone: { type: String },
  mobile: { type: String },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  // Customer specific
  creditLimit: { type: Number, default: 0 }, // in cents
  creditDays: { type: Number, default: 0 },
  // Supplier specific
  paymentTerms: { type: String },
  // Common
  openingBalance: { type: Number, default: 0 }, // in cents
  openingBalanceDate: { type: Date },
  notes: { type: String },
}, {
  timestamps: true,
});

contactSchema.index({ companyId: 1, type: 1, code: 1 }, { unique: true });
contactSchema.index({ companyId: 1, type: 1, name: 1 });
contactSchema.index({ companyId: 1, email: 1 });

// Virtual for outstanding balance (will be calculated)
contactSchema.virtual('outstandingBalance').get(function() {
  // This will be calculated from transactions
  return 0;
});

export default mongoose.models.Contact || mongoose.model('Contact', contactSchema);

