import PurchaseReturn from '../models/PurchaseReturn.js';
import PurchaseInvoice from '../models/PurchaseInvoice.js';
import { AccountingService } from './AccountingService.js';
import { InventoryService } from './InventoryService.js';
import { getNextSequence } from '../utils/sequence.js';
import { logger } from '../utils/logger.js';

export class PurchaseReturnService {
  static async createReturn(data, userId, companyId) {
    const returnNo = await getNextSequence(
      'purchase_return',
      'PR',
      new Date(data.date).getFullYear(),
      companyId
    );

    const returnDoc = await PurchaseReturn.create({
      ...data,
      returnNo,
      companyId,
    });

    return returnDoc;
  }

  static async postReturn(returnId, userId) {
    const returnDoc = await PurchaseReturn.findById(returnId)
      .populate('originalInvoiceId')
      .populate('supplierId');
    
    if (!returnDoc) throw new Error('Return not found');
    if (returnDoc.status === 'posted') throw new Error('Return already posted');

    // Reverse stock (decrease)
    for (const line of returnDoc.lines) {
      if (line.qty > 0) {
        await InventoryService.updateStock(
          line.itemId,
          returnDoc.warehouseId,
          -line.qty,
          returnDoc.companyId
        );
      }
    }

    // Reverse GL entries
    const glEntries = [];
    
    // Debit Accounts Payable (reverse)
    glEntries.push({
      accountId: `AP_${returnDoc.supplierId._id}`,
      debit: returnDoc.grandTotal,
      credit: 0,
      description: `Purchase Return ${returnDoc.returnNo}`,
    });

    // Credit Inventory/Expense (reverse)
    glEntries.push({
      accountId: 'INVENTORY',
      debit: 0,
      credit: returnDoc.subTotal,
      description: `Purchase Return ${returnDoc.returnNo}`,
    });

    // Credit Tax Input (reverse)
    if (returnDoc.taxTotal > 0) {
      glEntries.push({
        accountId: 'TAX_INPUT',
        debit: 0,
        credit: returnDoc.taxTotal,
        description: `Tax reversal for Return ${returnDoc.returnNo}`,
      });
    }

    const glEntry = await AccountingService.postToGL({
      refType: 'purchase_return',
      refId: returnDoc._id,
      date: returnDoc.date,
      companyId: returnDoc.companyId,
      entries: glEntries,
      description: `Purchase Return ${returnDoc.returnNo}`,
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

