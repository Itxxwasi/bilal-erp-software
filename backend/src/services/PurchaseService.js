import PurchaseOrder from '../models/PurchaseOrder.js';
import GRN from '../models/GRN.js';
import PurchaseInvoice from '../models/PurchaseInvoice.js';
import { AccountingService } from './AccountingService.js';
import { InventoryService } from './InventoryService.js';
import { getNextSequence } from '../utils/sequence.js';
import { logger } from '../utils/logger.js';

export class PurchaseService {
  static async createPO(data, userId, companyId) {
    const poNo = await getNextSequence(
      'purchase_order',
      'PO',
      new Date(data.date).getFullYear(),
      companyId
    );

    const po = await PurchaseOrder.create({
      ...data,
      poNo,
      companyId,
    });

    return po;
  }

  static async createGRN(data, userId, companyId) {
    const grnNo = await getNextSequence(
      'grn',
      'GRN',
      new Date(data.date).getFullYear(),
      companyId
    );

    const grn = await GRN.create({
      ...data,
      grnNo,
      companyId,
    });

    return grn;
  }

  static async postGRN(grnId, userId) {
    const grn = await GRN.findById(grnId).populate('lines.itemId');
    if (!grn) throw new Error('GRN not found');
    if (grn.status === 'posted') throw new Error('GRN already posted');

    // Increase stock
    for (const line of grn.lines) {
      await InventoryService.updateStock(
        line.itemId._id,
        grn.warehouseId,
        line.qty,
        grn.companyId
      );
    }

    grn.status = 'posted';
    grn.postedAt = new Date();
    grn.postedBy = userId;
    await grn.save();

    return grn;
  }

  static async createPurchaseInvoice(data, userId, companyId) {
    const invoiceNo = await getNextSequence(
      'purchase_invoice',
      'PI',
      new Date(data.date).getFullYear(),
      companyId
    );

    const invoice = await PurchaseInvoice.create({
      ...data,
      invoiceNo,
      companyId,
    });

    return invoice;
  }

  static async validateMatching(invoice) {
    if (invoice.poId && invoice.grnId) {
      // Three-way matching
      const po = await PurchaseOrder.findById(invoice.poId);
      const grn = await GRN.findById(invoice.grnId);

      // Validate quantities match within tolerance
      // Simplified - should check line by line
      return true;
    } else if (invoice.poId) {
      // Two-way matching
      return true;
    }
    return true;
  }

  static async postPurchaseInvoice(invoiceId, userId) {
    const invoice = await PurchaseInvoice.findById(invoiceId).populate('supplierId');
    if (!invoice) throw new Error('Invoice not found');
    if (invoice.status === 'posted') throw new Error('Invoice already posted');

    // Validate matching
    await this.validateMatching(invoice);

    // Post to GL
    const glEntries = [];
    
    // Debit Inventory/Expense
    glEntries.push({
      accountId: 'INVENTORY', // Should be from COA
      debit: invoice.subTotal,
      credit: 0,
      description: `Purchase Invoice ${invoice.invoiceNo}`,
    });

    // Debit Tax Input
    if (invoice.taxTotal > 0) {
      glEntries.push({
        accountId: 'TAX_INPUT',
        debit: invoice.taxTotal,
        credit: 0,
        description: `Tax on Invoice ${invoice.invoiceNo}`,
      });
    }

    // Credit Accounts Payable
    glEntries.push({
      accountId: `AP_${invoice.supplierId._id}`,
      debit: 0,
      credit: invoice.grandTotal,
      description: `Purchase Invoice ${invoice.invoiceNo}`,
    });

    const glEntry = await AccountingService.postToGL({
      refType: 'purchase_invoice',
      refId: invoice._id,
      date: invoice.date,
      companyId: invoice.companyId,
      entries: glEntries,
      description: `Purchase Invoice ${invoice.invoiceNo}`,
      userId,
    });

    invoice.status = 'posted';
    invoice.postedAt = new Date();
    invoice.postedBy = userId;
    invoice.glEntryId = glEntry._id;
    await invoice.save();

    return { invoice, glEntry };
  }
}

