import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const fiscalYearSchema = createBaseSchema({
  year: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isClosed: { type: Boolean, default: false },
  closedAt: { type: Date },
  closedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  periods: [{
    period: { type: Number, required: true }, // 1-12 for months
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isClosed: { type: Boolean, default: false },
    closedAt: { type: Date },
    closedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  }],
}, {
  timestamps: true,
});

fiscalYearSchema.index({ companyId: 1, year: 1 }, { unique: true });
fiscalYearSchema.index({ companyId: 1, startDate: 1, endDate: 1 });

export default mongoose.models.FiscalYear || mongoose.model('FiscalYear', fiscalYearSchema);

