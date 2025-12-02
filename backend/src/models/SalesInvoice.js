import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const salesInvoiceLineSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  qty: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  unitPrice: { type: Number, required: true }, // in cents
  discount: { type: Number, default: 0 }, // in cents or percentage
  discountType: { type: String, enum: ['amount', 'percent'], default: 'amount' },
  taxRate: { type: Number, default: 0 }, // percentage
  lineTotal: { type: Number, required: true }, // in cents (after discount, before tax)
  taxAmount: { type: Number, default: 0 }, // in cents
  lineTotalWithTax: { type: Number, required: true }, // in cents
  description: { type: String },
}, { _id: false });

const salesInvoiceSchema = createBaseSchema({
  invoiceNo: { type: String, required: true },
  date: { type: Date, required: true },
  salesType: { type: String, enum: ['retail', 'wholesale'], default: 'retail' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  salespersonId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  currency: { type: String, default: 'USD' },
  lines: [salesInvoiceLineSchema],
  subTotal: { type: Number, default: 0 }, // in cents
  discountTotal: { type: Number, default: 0 }, // in cents
  taxTotal: { type: Number, default: 0 }, // in cents
  shipping: { type: Number, default: 0 }, // in cents
  adjustments: { type: Number, default: 0 }, // in cents
  grandTotal: { type: Number, required: true }, // in cents
  paidAmount: { type: Number, default: 0 }, // in cents
  balance: { type: Number, default: 0 }, // in cents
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

salesInvoiceSchema.pre('save', function(next) {
  // Calculate totals
  this.subTotal = this.lines.reduce((sum, line) => sum + line.lineTotal, 0);
  this.discountTotal = this.lines.reduce((sum, line) => {
    if (line.discountType === 'percent') {
      return sum + (line.lineTotal * line.discount / 100);
    }
    return sum + line.discount;
  }, 0);
  this.taxTotal = this.lines.reduce((sum, line) => sum + line.taxAmount, 0);
  this.grandTotal = this.subTotal - this.discountTotal + this.taxTotal + this.shipping + this.adjustments;
  this.balance = this.grandTotal - this.paidAmount;
  next();
});

salesInvoiceSchema.index({ companyId: 1, invoiceNo: 1 }, { unique: true });
salesInvoiceSchema.index({ companyId: 1, customerId: 1, date: -1 });
salesInvoiceSchema.index({ companyId: 1, date: -1 });
salesInvoiceSchema.index({ companyId: 1, status: 1 });

export default mongoose.models.SalesInvoice || mongoose.model('SalesInvoice', salesInvoiceSchema);

