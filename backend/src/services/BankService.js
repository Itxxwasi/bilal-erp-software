import BankAccount from '../models/BankAccount.js';
import BankTransaction from '../models/BankTransaction.js';
import Cheque from '../models/Cheque.js';
import { logger } from '../utils/logger.js';

export class BankService {
  static async importStatement(bankAccountId, transactions, companyId) {
    const imported = [];
    
    for (const tx of transactions) {
      // Check if already imported
      const existing = await BankTransaction.findOne({
        bankAccountId,
        companyId,
        importedId: tx.id,
      });

      if (!existing) {
        const bankTx = await BankTransaction.create({
          bankAccountId,
          companyId,
          date: new Date(tx.date),
          type: 'imported',
          amount: tx.amount, // Should be in cents
          reference: tx.reference,
          description: tx.description,
          importedFrom: tx.source,
          importedId: tx.id,
        });
        imported.push(bankTx);
      }
    }

    return imported;
  }

  static async matchTransactions(bankAccountId, companyId, options = {}) {
    const { fromDate, toDate } = options;
    
    const query = {
      bankAccountId,
      companyId,
      isReconciled: false,
    };

    if (fromDate || toDate) {
      query.date = {};
      if (fromDate) query.date.$gte = new Date(fromDate);
      if (toDate) query.date.$lte = new Date(toDate);
    }

    const bankTransactions = await BankTransaction.find(query).sort({ date: -1 });
    
    // TODO: Match with ERP transactions (payments, receipts, etc.)
    // This would involve matching by amount, date, and reference
    
    return bankTransactions;
  }

  static async reconcile(bankAccountId, matches, companyId, userId) {
    // matches: [{ bankTransactionId, erpTransactionId }]
    for (const match of matches) {
      await BankTransaction.findByIdAndUpdate(match.bankTransactionId, {
        isReconciled: true,
        reconciledAt: new Date(),
        matchedTransactionId: match.erpTransactionId,
      });
    }
  }

  static async transfer(fromAccountId, toAccountId, amount, date, description, companyId, userId) {
    // Create withdrawal from source account
    const withdrawal = await BankTransaction.create({
      bankAccountId: fromAccountId,
      companyId,
      date: new Date(date),
      type: 'transfer_out',
      amount: -amount, // Negative for withdrawal
      reference: `TRF-${Date.now()}`,
      description: description || `Transfer to account ${toAccountId}`,
      createdBy: userId,
    });

    // Create deposit to destination account
    const deposit = await BankTransaction.create({
      bankAccountId: toAccountId,
      companyId,
      date: new Date(date),
      type: 'transfer_in',
      amount: amount, // Positive for deposit
      reference: withdrawal.reference,
      description: description || `Transfer from account ${fromAccountId}`,
      createdBy: userId,
      relatedTransactionId: withdrawal._id,
    });

    // Link transactions
    withdrawal.relatedTransactionId = deposit._id;
    await withdrawal.save();

    return { withdrawal, deposit };
  }
}

