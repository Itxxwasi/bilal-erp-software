// Sequence number generation utilities
import mongoose from 'mongoose';

const SequenceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  prefix: { type: String, default: '' },
  current: { type: Number, default: 0 },
  year: { type: Number },
  companyId: { type: mongoose.Schema.Types.ObjectId },
}, { timestamps: true });

export const Sequence = mongoose.models.Sequence || mongoose.model('Sequence', SequenceSchema);

/**
 * Generate next sequence number
 * @param {string} name - Sequence name (e.g., 'sales_invoice')
 * @param {string} prefix - Optional prefix (e.g., 'SI')
 * @param {number} year - Financial year
 * @param {string} companyId - Company ID
 * @returns {Promise<string>} - Formatted sequence number
 */
export async function getNextSequence(name, prefix = '', year = null, companyId = null) {
  const query = { name, prefix };
  if (year) query.year = year;
  if (companyId) query.companyId = companyId;

  const sequence = await Sequence.findOneAndUpdate(
    query,
    { $inc: { current: 1 } },
    { upsert: true, new: true }
  );

  const number = String(sequence.current).padStart(4, '0');
  const yearPart = year ? `${year}/` : '';
  return prefix ? `${prefix}${yearPart}${number}` : `${yearPart}${number}`;
}

