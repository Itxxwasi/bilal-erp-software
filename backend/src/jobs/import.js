import Item from '../models/Item.js';
import Contact from '../models/Contact.js';
import { logger } from '../utils/logger.js';

// Bulk import job processor
export async function processImportJob(job) {
  const { type, data, companyId, userId } = job.data;
  let imported = 0;
  let errors = [];

  try {
    if (type === 'items') {
      for (let i = 0; i < data.length; i++) {
        try {
          const itemData = data[i];
          // Convert prices from dollars to cents
          if (itemData.salePrice) itemData.salePrice = Math.round(itemData.salePrice * 100);
          if (itemData.purchasePrice) itemData.purchasePrice = Math.round(itemData.purchasePrice * 100);
          
          await Item.findOneAndUpdate(
            { sku: itemData.sku, companyId },
            {
              ...itemData,
              companyId,
              isActive: true,
            },
            { upsert: true, new: true }
          );
          imported++;
          
          // Update progress
          await job.updateProgress({ imported, total: data.length, current: i + 1 });
        } catch (error) {
          errors.push({ row: i + 1, error: error.message, data: itemData });
          logger.error(`Import item error at row ${i + 1}:`, error);
        }
      }
    } else if (type === 'contacts') {
      for (let i = 0; i < data.length; i++) {
        try {
          const contactData = data[i];
          // Convert credit limit from dollars to cents
          if (contactData.creditLimit) {
            contactData.creditLimit = Math.round(contactData.creditLimit * 100);
          }
          
          await Contact.findOneAndUpdate(
            { code: contactData.code, companyId },
            {
              ...contactData,
              companyId,
              isActive: true,
            },
            { upsert: true, new: true }
          );
          imported++;
          
          await job.updateProgress({ imported, total: data.length, current: i + 1 });
        } catch (error) {
          errors.push({ row: i + 1, error: error.message, data: contactData });
          logger.error(`Import contact error at row ${i + 1}:`, error);
        }
      }
    }

    return {
      success: true,
      imported,
      total: data.length,
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (error) {
    logger.error('Import job error:', error);
    throw error;
  }
}

