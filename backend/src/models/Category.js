import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const categorySchema = createBaseSchema({
  name: { type: String, required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  description: { type: String },
}, {
  timestamps: true,
});

categorySchema.index({ companyId: 1, name: 1 });
categorySchema.index({ companyId: 1, parentId: 1 });

export default mongoose.models.Category || mongoose.model('Category', categorySchema);

