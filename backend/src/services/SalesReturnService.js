import SalesReturn from '../models/SalesReturn.js';
import SalesInvoice from '../models/SalesInvoice.js';
import { AccountingService } from './AccountingService.js';
import { InventoryService } from './InventoryService.js';
import { getNextSequence } from '../utils/sequence.js';
import { logger } from '../utils/logger.js';

export class SalesReturnService {
  static async createReturn(data, userId, companyId) {
    const returnNo = await getNextSequence(
      'sales_return',
      'SR',
      new Date(data.date).getFullYear(),
      companyId
    );

    const returnDoc = await SalesReturn.create({
      ...data,
      returnNo,
      companyId,
    });

    return returnDoc;
  }

  static async postReturn(returnId, userId) {
    const returnDoc = await SalesReturn.findById(returnId)
      .populate('originalInvoiceId')
      .populate('customerId');
    
    if (!returnDoc) throw new Error('Return not found');
    if (returnDoc.status === 'posted') throw new Error('Return already posted');

    // Reverse stock
    for (const line of returnDoc.lines) {
      if (line.qty > 0) {
        await InventoryService.updateStock(
          line.itemId,
          returnDoc.warehouseId,
          line.qty,
          returnDoc.companyId
        );
      }
    }

    // Reverse GL entries
    const glEntries = [];
    
    // Credit Accounts Receivable (reverse)
    glEntries.push({
      accountId: `AR_${returnDoc.customerId._id}`,
      debit: 0,
      credit: returnDoc.grandTotal,
      description: `Sales Return ${returnDoc.returnNo}`,
    });

    // Debit Sales Revenue (reverse)
    glEntries.push({
      accountId: 'SALES_REVENUE',
      debit: returnDoc.subTotal,
      credit: 0,
      description: `Sales Return ${returnDoc.returnNo}`,
    });

    // Debit Tax Liability (reverse)
    if (returnDoc.taxTotal > 0) {
      glEntries.push({
        accountId: 'TAX_OUTPUT',
        debit: returnDoc.taxTotal,
        credit: 0,
        description: `Tax reversal for Return ${returnDoc.returnNo}`,
      });
    }

    // Reverse COGS (Credit COGS, Debit Inventory)
    // Calculate COGS reversal based on original invoice cost
    for (const line of returnDoc.lines) {
      // TODO: Get original cost from invoice or use current average cost
      // For now, using simplified approach
    }

    const glEntry = await AccountingService.postToGL({
      refType: 'sales_return',
      refId: returnDoc._id,
      date: returnDoc.date,
      companyId: returnDoc.companyId,
      entries: glEntries,
      description: `Sales Return ${returnDoc.returnNo}`,
      userId,
    });

    returnDoc.status = 'posted';
    returnDoc.postedAt = new Date();
    returnDoc.postedBy = userId;
    returnDoc.glEntryId = glEntry._id;
    await returnDoc.save();

    return { return: returnDoc, glEntry };
  }
}

