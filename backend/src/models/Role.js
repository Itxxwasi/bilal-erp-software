import mongoose from 'mongoose';
import { createBaseSchema } from './BaseModel.js';

const permissionSchema = new mongoose.Schema({
  module: { type: String, required: true }, // sales, purchase, inventory, etc.
  actions: [{ type: String }], // create, read, update, delete, post, approve, etc.
  fieldRestrictions: [{ type: String }], // price, discount, etc.
}, { _id: false });

const roleSchema = createBaseSchema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  permissions: [permissionSchema],
  isSystem: { type: Boolean, default: false }, // System roles cannot be deleted
}, {
  timestamps: true,
});

roleSchema.index({ name: 1 });
roleSchema.index({ companyId: 1 });

export default mongoose.models.Role || mongoose.model('Role', roleSchema);

