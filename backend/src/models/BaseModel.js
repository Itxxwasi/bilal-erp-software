import mongoose from 'mongoose';

// Base schema with common fields
const baseSchemaOptions = {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
};

export function createBaseSchema(definition = {}, options = {}) {
  const schema = new mongoose.Schema(
    {
      ...definition,
      createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
      isActive: { type: Boolean, default: true },
    },
    { ...baseSchemaOptions, ...options }
  );

  // Add indexes
  schema.index({ companyId: 1 });
  schema.index({ createdAt: -1 });
  schema.index({ isActive: 1 });

  return schema;
}

