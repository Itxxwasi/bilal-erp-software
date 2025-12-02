import PaymentAllocation from '../models/PaymentAllocation.js';
import SalesInvoice from '../models/SalesInvoice.js';
import PurchaseInvoice from '../models/PurchaseInvoice.js';
import Voucher from '../models/Voucher.js';
import { AccountingService } from './AccountingService.js';
import { getNextSequence } from '../utils/sequence.js';
import { logger } from '../utils/logger.js';

export class PaymentAllocationService {
  static async createAllocation(data, userId, companyId) {
    const allocation = await PaymentAllocation.create({
      ...data,
      companyId,
    });

    return allocation;
  }

  static async allocateToInvoices(allocationId, allocations, userId) {
    const allocation = await PaymentAllocation.findById(allocationId);
    if (!allocation) throw new Error('Allocation not found');
    if (allocation.status === 'posted') throw new Error('Allocation already posted');

    // Validate allocations
    let totalAllocated = 0;
    for (const alloc of allocations) {
      totalAllocated += alloc.allocatedAmount;
      
      // Update invoice paid amount
      if (alloc.invoiceType === 'sales') {
        const invoice = await SalesInvoice.findById(alloc.invoiceId);
        if (!invoice) throw new Error(`Sales invoice ${alloc.invoiceNo} not found`);
        invoice.paidAmount = (invoice.paidAmount || 0) + alloc.allocatedAmount;
        invoice.balance = invoice.grandTotal - invoice.paidAmount;
        await invoice.save();
      } else if (alloc.invoiceType === 'purchase') {
        const invoice = await PurchaseInvoice.findById(alloc.invoiceId);
        if (!invoice) throw new Error(`Purchase invoice ${alloc.invoiceNo} not found`);
        invoice.paidAmount = (invoice.paidAmount || 0) + alloc.allocatedAmount;
        invoice.balance = invoice.grandTotal - invoice.paidAmount;
        await invoice.save();
      }
    }

    if (totalAllocated > allocation.totalAmount) {
      throw new Error('Total allocated amount exceeds payment amount');
    }

    allocation.allocations = allocations;
    allocation.status = 'allocated';
    await allocation.save();

    return allocation;
  }

  static async postAllocation(allocationId, userId) {
    const allocation = await PaymentAllocation.findById(allocationId)
      .populate('contactId')
      .populate('bankAccountId');
    
    if (!allocation) throw new Error('Allocation not found');
    if (allocation.status === 'posted') throw new Error('Allocation already posted');
    if (allocation.allocations.length === 0) throw new Error('No allocations to post');

    // Get or create voucher
    let voucher = await Voucher.findById(allocation.voucherId);
    if (!voucher) {
      // Create voucher if it doesn't exist
      const voucherNo = await getNextSequence(
        allocation.type === 'receipt' ? 'receipt' : 'payment',
        allocation.type === 'receipt' ? 'RCP' : 'PAY',
        new Date(allocation.date).getFullYear(),
        allocation.companyId
      );

      voucher = await Voucher.create({
        voucherNo,
        type: allocation.type,
        date: allocation.date,
        companyId: allocation.companyId,
        lines: [],
        status: 'draft',
      });
    }

    // Build GL entries
    const glEntries = [];

    // Debit/Credit Bank or Cash
    const bankAccountCode = allocation.bankAccountId?.accountCode || 'CASH';
    if (allocation.type === 'receipt') {
      // Receipt: Debit Bank/Cash, Credit AR
      glEntries.push({
        accountId: bankAccountCode,
        debit: allocation.totalAmount,
        credit: 0,
        description: `${allocation.type} ${allocation.voucherNo}`,
      });
    } else {
      // Payment: Debit AP, Credit Bank/Cash
      glEntries.push({
        accountId: bankAccountCode,
        debit: 0,
        credit: allocation.totalAmount,
        description: `${allocation.type} ${allocation.voucherNo}`,
      });
    }

    // Allocate to invoices
    for (const alloc of allocation.allocations) {
      if (allocation.type === 'receipt') {
        // Receipt: Credit AR account
        glEntries.push({
          accountId: `AR_${allocation.contactId._id}`,
          debit: 0,
          credit: alloc.allocatedAmount,
          description: `Receipt allocation to ${alloc.invoiceNo}`,
        });
      } else {
        // Payment: Debit AP account
        glEntries.push({
          accountId: `AP_${allocation.contactId._id}`,
          debit: alloc.allocatedAmount,
          credit: 0,
          description: `Payment allocation to ${alloc.invoiceNo}`,
        });
      }
    }

    // Post to GL
    const glEntry = await AccountingService.postToGL({
      refType: allocation.type,
      refId: allocation._id,
      date: allocation.date,
      companyId: allocation.companyId,
      entries: glEntries,
      description: `${allocation.type} ${allocation.voucherNo}`,
      userId,
    });

    // Update voucher
    voucher.lines = glEntries.map(e => ({
      accountId: e.accountId,
      debit: e.debit,
      credit: e.credit,
      description: e.description,
    }));
    voucher.status = 'posted';
    voucher.postedAt = new Date();
    voucher.postedBy = userId;
    voucher.glEntryId = glEntry._id;
    await voucher.save();

    // Update allocation
    allocation.status = 'posted';
    allocation.voucherId = voucher._id;
    await allocation.save();

    return { allocation, voucher, glEntry };
  }

  static async getUnallocatedInvoices(contactId, type, companyId) {
    if (type === 'receipt') {
      // Get sales invoices with balance
      const invoices = await SalesInvoice.find({
        companyId,
        customerId: contactId,
        status: 'posted',
        $expr: { $gt: [{ $subtract: ['$grandTotal', { $ifNull: ['$paidAmount', 0] }] }, 0] },
      }).sort({ date: 1 });

      return invoices.map(inv => ({
        invoiceId: inv._id,
        invoiceNo: inv.invoiceNo,
        date: inv.date,
        total: inv.grandTotal,
        paid: inv.paidAmount || 0,
        balance: inv.grandTotal - (inv.paidAmount || 0),
      }));
    } else {
      // Get purchase invoices with balance
      const invoices = await PurchaseInvoice.find({
        companyId,
        supplierId: contactId,
        status: 'posted',
        $expr: { $gt: [{ $subtract: ['$grandTotal', { $ifNull: ['$paidAmount', 0] }] }, 0] },
      }).sort({ date: 1 });

      return invoices.map(inv => ({
        invoiceId: inv._id,
        invoiceNo: inv.invoiceNo,
        date: inv.date,
        total: inv.grandTotal,
        paid: inv.paidAmount || 0,
        balance: inv.grandTotal - (inv.paidAmount || 0),
      }));
    }
  }
}

