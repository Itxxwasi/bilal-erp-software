import GeneralLedgerEntry from '../models/GeneralLedgerEntry.js';
import Voucher from '../models/Voucher.js';
import ChartOfAccounts from '../models/ChartOfAccounts.js';
import { getNextSequence } from '../utils/sequence.js';
import { logger } from '../utils/logger.js';

export class AccountingService {
  /**
   * Post entries to General Ledger
   * @param {Object} params
   * @returns {Promise<GeneralLedgerEntry>}
   */
  static async postToGL({
    refType,
    refId,
    date,
    companyId,
    fiscalYearId,
    period,
    entries,
    description,
    userId,
  }) {
    // Validate double-entry
    const totalDebit = entries.reduce((sum, e) => sum + (e.debit || 0), 0);
    const totalCredit = entries.reduce((sum, e) => sum + (e.credit || 0), 0);

    if (totalDebit !== totalCredit) {
      throw new Error('Double-entry validation failed: debits must equal credits');
    }

    // Validate all accounts exist and belong to company
    const accountIds = entries.map(e => e.accountId);
    const accounts = await ChartOfAccounts.find({
      _id: { $in: accountIds },
      companyId,
    });

    if (accounts.length !== accountIds.length) {
      throw new Error('One or more accounts not found');
    }

    // Create GL entry
    const glEntry = await GeneralLedgerEntry.create({
      refType,
      refId,
      date,
      companyId,
      fiscalYearId,
      period,
      entries,
      description,
      createdBy: userId,
    });

    return glEntry;
  }

  /**
   * Post a voucher to GL
   */
  static async postVoucher(voucherId, userId) {
    const voucher = await Voucher.findById(voucherId);
    if (!voucher) {
      throw new Error('Voucher not found');
    }

    if (voucher.status === 'posted') {
      throw new Error('Voucher already posted');
    }

    // Get fiscal year and period for the date
    // TODO: Implement fiscal year lookup

    const glEntry = await this.postToGL({
      refType: voucher.type,
      refId: voucher._id,
      date: voucher.date,
      companyId: voucher.companyId,
      entries: voucher.lines.map(line => ({
        accountId: line.accountId,
        debit: line.debit,
        credit: line.credit,
        description: line.description,
      })),
      description: voucher.reference || `Voucher ${voucher.voucherNo}`,
      userId,
    });

    // Update voucher
    voucher.status = 'posted';
    voucher.postedAt = new Date();
    voucher.postedBy = userId;
    voucher.glEntryId = glEntry._id;
    await voucher.save();

    return { voucher, glEntry };
  }

  /**
   * Get account balance
   */
  static async getAccountBalance(accountId, companyId, asOfDate = null) {
    const query = {
      companyId,
      'entries.accountId': accountId,
    };
    if (asOfDate) {
      query.date = { $lte: asOfDate };
    }

    const entries = await GeneralLedgerEntry.find(query);

    let balance = 0;
    entries.forEach(entry => {
      const line = entry.entries.find(e => e.accountId.toString() === accountId.toString());
      if (line) {
        balance += (line.debit || 0) - (line.credit || 0);
      }
    });

    return balance;
  }

  /**
   * Get ledger for an account
   */
  static async getLedger(accountId, companyId, options = {}) {
    const { fromDate, toDate, page = 1, limit = 50 } = options;
    const skip = (page - 1) * limit;

    const query = {
      companyId,
      'entries.accountId': accountId,
    };

    if (fromDate || toDate) {
      query.date = {};
      if (fromDate) query.date.$gte = new Date(fromDate);
      if (toDate) query.date.$lte = new Date(toDate);
    }

    const [entries, total] = await Promise.all([
      GeneralLedgerEntry.find(query)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'username'),
      GeneralLedgerEntry.countDocuments(query),
    ]);

    // Calculate running balance
    let runningBalance = 0;
    const ledger = entries.map(entry => {
      const line = entry.entries.find(e => e.accountId.toString() === accountId.toString());
      const debit = line?.debit || 0;
      const credit = line?.credit || 0;
      runningBalance += (debit - credit);

      return {
        ...entry.toObject(),
        debit,
        credit,
        balance: runningBalance,
      };
    });

    return {
      data: ledger,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

