import SalesInvoice from '../models/SalesInvoice.js';
import Item from '../models/Item.js';
import Contact from '../models/Contact.js';
import { AccountingService } from './AccountingService.js';
import { InventoryService } from './InventoryService.js';
import { getNextSequence } from '../utils/sequence.js';
import { logger } from '../utils/logger.js';

export class SalesService {
  static async createInvoice(data, userId, companyId) {
    const invoiceNo = await getNextSequence(
      'sales_invoice',
      'SI',
      new Date(data.date).getFullYear(),
      companyId
    );

    const invoice = await SalesInvoice.create({
      ...data,
      invoiceNo,
      companyId,
    });

    return invoice;
  }

  static async validateStock(invoice) {
    for (const line of invoice.lines) {
      const item = await Item.findById(line.itemId);
      if (!item || !item.trackInventory) continue;

      const warehouseStock = item.warehouseStocks.find(
        ws => ws.warehouseId.toString() === invoice.warehouseId.toString()
      );

      const availableQty = (warehouseStock?.qty || 0) - (warehouseStock?.reserved || 0);
      if (availableQty < line.qty) {
        throw new Error(`Insufficient stock for item ${item.name}. Available: ${availableQty}, Required: ${line.qty}`);
      }
    }
  }

  static async postInvoice(invoiceId, userId) {
    const invoice = await SalesInvoice.findById(invoiceId).populate('customerId');
    if (!invoice) throw new Error('Invoice not found');
    if (invoice.status === 'posted') throw new Error('Invoice already posted');

    // Validate stock
    await this.validateStock(invoice);

    // Post to GL
    const glEntries = [];
    
    // Debit Accounts Receivable
    glEntries.push({
      accountId: `AR_${invoice.customerId._id}`, // This should be a proper account lookup
      debit: invoice.grandTotal,
      credit: 0,
      description: `Sales Invoice ${invoice.invoiceNo}`,
    });

    // Credit Sales Revenue
    glEntries.push({
      accountId: 'SALES_REVENUE', // Should be from COA
      debit: 0,
      credit: invoice.subTotal - invoice.discountTotal,
      description: `Sales Invoice ${invoice.invoiceNo}`,
    });

    // Credit Tax Liability
    if (invoice.taxTotal > 0) {
      glEntries.push({
        accountId: 'TAX_OUTPUT',
        debit: 0,
        credit: invoice.taxTotal,
        description: `Tax on Invoice ${invoice.invoiceNo}`,
      });
    }

    // Reduce stock and calculate COGS
    const cogsEntries = [];
    let totalCogs = 0;

    for (const line of invoice.lines) {
      const item = await Item.findById(line.itemId);
      if (!item || !item.trackInventory) continue;

      // Reduce stock
      await InventoryService.updateStock(
        line.itemId,
        invoice.warehouseId,
        -line.qty,
        invoice.companyId
      );

      // Calculate COGS using average cost
      const warehouseStock = item.warehouseStocks.find(
        ws => ws.warehouseId.toString() === invoice.warehouseId.toString()
      );
      const averageCost = warehouseStock?.averageCost || item.purchasePrice || 0;
      const cogsAmount = line.qty * averageCost;
      totalCogs += cogsAmount;

      // Update item average cost if needed (for FIFO, this would be more complex)
      if (warehouseStock && warehouseStock.qty > 0) {
        // Average cost is maintained by InventoryService on purchase
      }
    }

    // Add COGS entries if applicable
    if (totalCogs > 0) {
      cogsEntries.push({
        accountId: 'COGS', // Should be from COA
        debit: totalCogs,
        credit: 0,
        description: `COGS for Invoice ${invoice.invoiceNo}`,
      });

      cogsEntries.push({
        accountId: 'INVENTORY', // Should be from COA
        debit: 0,
        credit: totalCogs,
        description: `Inventory reduction for Invoice ${invoice.invoiceNo}`,
      });
    }

    const glEntry = await AccountingService.postToGL({
      refType: 'sales_invoice',
      refId: invoice._id,
      date: invoice.date,
      companyId: invoice.companyId,
      entries: [...glEntries, ...cogsEntries],
      description: `Sales Invoice ${invoice.invoiceNo}`,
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

