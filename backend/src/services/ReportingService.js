import GeneralLedgerEntry from '../models/GeneralLedgerEntry.js';
import ChartOfAccounts from '../models/ChartOfAccounts.js';
import SalesInvoice from '../models/SalesInvoice.js';
import PurchaseInvoice from '../models/PurchaseInvoice.js';
import { AccountingService } from './AccountingService.js';
import { logger } from '../utils/logger.js';

export class ReportingService {
  static async getTrialBalance(companyId, options = {}) {
    const { fromDate, toDate, includeZeroBalances = false } = options;

    // Get all accounts
    const accounts = await ChartOfAccounts.find({ companyId, isGroup: false });

    // Get GL entries for the period
    const query = {
      companyId,
      date: {},
    };
    if (fromDate) query.date.$gte = new Date(fromDate);
    if (toDate) query.date.$lte = new Date(toDate);

    const glEntries = await GeneralLedgerEntry.find(query);

    // Calculate balances
    const trialBalance = accounts.map(account => {
      let debit = 0;
      let credit = 0;

      glEntries.forEach(entry => {
        const line = entry.entries.find(
          e => e.accountId.toString() === account._id.toString()
        );
        if (line) {
          debit += line.debit || 0;
          credit += line.credit || 0;
        }
      });

      const balance = debit - credit;

      if (!includeZeroBalances && balance === 0) {
        return null;
      }

      return {
        account: {
          code: account.code,
          name: account.name,
          type: account.type,
        },
        debit,
        credit,
        balance,
      };
    }).filter(Boolean);

    return trialBalance;
  }

  static async getProfitAndLoss(companyId, options = {}) {
    const { fromDate, toDate } = options;

    // Revenue accounts
    const revenueAccounts = await ChartOfAccounts.find({
      companyId,
      type: 'revenue',
      isGroup: false,
    });

    // Expense accounts
    const expenseAccounts = await ChartOfAccounts.find({
      companyId,
      type: 'expense',
      isGroup: false,
    });

    const query = {
      companyId,
      date: {},
    };
    if (fromDate) query.date.$gte = new Date(fromDate);
    if (toDate) query.date.$lte = new Date(toDate);

    const glEntries = await GeneralLedgerEntry.find(query);

    // Calculate revenue
    let totalRevenue = 0;
    revenueAccounts.forEach(account => {
      glEntries.forEach(entry => {
        const line = entry.entries.find(
          e => e.accountId.toString() === account._id.toString()
        );
        if (line) {
          totalRevenue += (line.credit || 0) - (line.debit || 0);
        }
      });
    });

    // Calculate expenses
    let totalExpenses = 0;
    expenseAccounts.forEach(account => {
      glEntries.forEach(entry => {
        const line = entry.entries.find(
          e => e.accountId.toString() === account._id.toString()
        );
        if (line) {
          totalExpenses += (line.debit || 0) - (line.credit || 0);
        }
      });
    });

    const netProfit = totalRevenue - totalExpenses;

    return {
      revenue: totalRevenue,
      expenses: totalExpenses,
      netProfit,
    };
  }

  static async getBalanceSheet(companyId, options = {}) {
    const { asOfDate } = options;

    const query = {
      companyId,
    };
    if (asOfDate) {
      query.date = { $lte: new Date(asOfDate) };
    }

    const glEntries = await GeneralLedgerEntry.find(query);
    const accounts = await ChartOfAccounts.find({ companyId, isGroup: false });

    const assets = [];
    const liabilities = [];
    const equity = [];

    accounts.forEach(account => {
      let debit = 0;
      let credit = 0;

      glEntries.forEach(entry => {
        const line = entry.entries.find(
          e => e.accountId.toString() === account._id.toString()
        );
        if (line) {
          debit += line.debit || 0;
          credit += line.credit || 0;
        }
      });

      const balance = debit - credit;
      const accountData = {
        code: account.code,
        name: account.name,
        balance,
      };

      if (account.type === 'asset') {
        assets.push(accountData);
      } else if (account.type === 'liability') {
        liabilities.push(accountData);
      } else if (account.type === 'equity') {
        equity.push(accountData);
      }
    });

    const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + l.balance, 0);
    const totalEquity = equity.reduce((sum, e) => sum + e.balance, 0);

    return {
      assets,
      liabilities,
      equity,
      totalAssets,
      totalLiabilities,
      totalEquity,
      balance: totalAssets === (totalLiabilities + totalEquity),
    };
  }

  static async getSalesReport(companyId, options = {}) {
    const { fromDate, toDate, customerId } = options;

    const query = {
      companyId,
      status: 'posted',
      date: {},
    };
    if (fromDate) query.date.$gte = new Date(fromDate);
    if (toDate) query.date.$lte = new Date(toDate);
    if (customerId) query.customerId = customerId;

    const invoices = await SalesInvoice.find(query)
      .populate('customerId', 'name code')
      .sort({ date: -1 });

    const totalSales = invoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const totalTax = invoices.reduce((sum, inv) => sum + inv.taxTotal, 0);

    return {
      invoices,
      summary: {
        count: invoices.length,
        totalSales,
        totalTax,
        netSales: totalSales - totalTax,
      },
    };
  }

  static async getPurchaseReport(companyId, options = {}) {
    const { fromDate, toDate, supplierId } = options;

    const query = {
      companyId,
      status: 'posted',
      date: {},
    };
    if (fromDate) query.date.$gte = new Date(fromDate);
    if (toDate) query.date.$lte = new Date(toDate);
    if (supplierId) query.supplierId = supplierId;

    const invoices = await PurchaseInvoice.find(query)
      .populate('supplierId', 'name code')
      .sort({ date: -1 });

    const totalPurchases = invoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const totalTax = invoices.reduce((sum, inv) => sum + inv.taxTotal, 0);

    return {
      invoices,
      summary: {
        count: invoices.length,
        totalPurchases,
        totalTax,
        netPurchases: totalPurchases - totalTax,
      },
    };
  }

  static async getAgingReceivables(companyId, options = {}) {
    const { asOfDate } = options;
    const cutoffDate = asOfDate ? new Date(asOfDate) : new Date();

    const invoices = await SalesInvoice.find({
      companyId,
      status: 'posted',
      balance: { $gt: 0 },
    })
      .populate('customerId', 'name code')
      .sort({ date: 1 });

    const aging = invoices.map(invoice => {
      const daysPastDue = Math.floor((cutoffDate - new Date(invoice.date)) / (1000 * 60 * 60 * 24));
      let bucket = 'current';
      
      if (daysPastDue > 90) bucket = 'over90';
      else if (daysPastDue > 60) bucket = 'over60';
      else if (daysPastDue > 30) bucket = 'over30';
      else if (daysPastDue > 0) bucket = 'current';

      return {
        invoiceNo: invoice.invoiceNo,
        date: invoice.date,
        customer: invoice.customerId,
        total: invoice.grandTotal,
        balance: invoice.balance || invoice.grandTotal - (invoice.paidAmount || 0),
        daysPastDue,
        bucket,
      };
    });

    const summary = {
      current: aging.filter(a => a.bucket === 'current').reduce((sum, a) => sum + a.balance, 0),
      over30: aging.filter(a => a.bucket === 'over30').reduce((sum, a) => sum + a.balance, 0),
      over60: aging.filter(a => a.bucket === 'over60').reduce((sum, a) => sum + a.balance, 0),
      over90: aging.filter(a => a.bucket === 'over90').reduce((sum, a) => sum + a.balance, 0),
    };
    summary.total = summary.current + summary.over30 + summary.over60 + summary.over90;

    return { aging, summary };
  }

  static async getAgingPayables(companyId, options = {}) {
    const { asOfDate } = options;
    const cutoffDate = asOfDate ? new Date(asOfDate) : new Date();

    const invoices = await PurchaseInvoice.find({
      companyId,
      status: 'posted',
      balance: { $gt: 0 },
    })
      .populate('supplierId', 'name code')
      .sort({ date: 1 });

    const aging = invoices.map(invoice => {
      const daysPastDue = Math.floor((cutoffDate - new Date(invoice.date)) / (1000 * 60 * 60 * 24));
      let bucket = 'current';
      
      if (daysPastDue > 90) bucket = 'over90';
      else if (daysPastDue > 60) bucket = 'over60';
      else if (daysPastDue > 30) bucket = 'over30';
      else if (daysPastDue > 0) bucket = 'current';

      return {
        invoiceNo: invoice.invoiceNo,
        date: invoice.date,
        supplier: invoice.supplierId,
        total: invoice.grandTotal,
        balance: invoice.balance || invoice.grandTotal - (invoice.paidAmount || 0),
        daysPastDue,
        bucket,
      };
    });

    const summary = {
      current: aging.filter(a => a.bucket === 'current').reduce((sum, a) => sum + a.balance, 0),
      over30: aging.filter(a => a.bucket === 'over30').reduce((sum, a) => sum + a.balance, 0),
      over60: aging.filter(a => a.bucket === 'over60').reduce((sum, a) => sum + a.balance, 0),
      over90: aging.filter(a => a.bucket === 'over90').reduce((sum, a) => sum + a.balance, 0),
    };
    summary.total = summary.current + summary.over30 + summary.over60 + summary.over90;

    return { aging, summary };
  }

  static async getCashFlow(companyId, options = {}) {
    const { fromDate, toDate } = options;

    const query = {
      companyId,
      date: {},
    };
    if (fromDate) query.date.$gte = new Date(fromDate);
    if (toDate) query.date.$lte = new Date(toDate);

    const glEntries = await GeneralLedgerEntry.find(query);

    // Get cash and bank accounts
    const cashAccounts = await ChartOfAccounts.find({
      companyId,
      type: 'asset',
      $or: [
        { code: { $regex: /^CASH/i } },
        { code: { $regex: /^BANK/i } },
        { name: { $regex: /cash|bank/i } },
      ],
      isGroup: false,
    });

    const cashAccountIds = cashAccounts.map(a => a._id);

    let operatingCash = 0;
    let investingCash = 0;
    let financingCash = 0;

    glEntries.forEach(entry => {
      entry.entries.forEach(line => {
        if (cashAccountIds.some(id => id.toString() === line.accountId.toString())) {
          // Cash movement
          const netChange = (line.debit || 0) - (line.credit || 0);
          
          // Categorize based on refType (simplified)
          if (entry.refType === 'sales_invoice' || entry.refType === 'payment') {
            operatingCash += netChange;
          } else if (entry.refType === 'purchase_invoice' || entry.refType === 'payment') {
            operatingCash += netChange;
          } else {
            operatingCash += netChange; // Default to operating
          }
        }
      });
    });

    const netCashFlow = operatingCash + investingCash + financingCash;

    return {
      operating: operatingCash,
      investing: investingCash,
      financing: financingCash,
      netCashFlow,
    };
  }
}

