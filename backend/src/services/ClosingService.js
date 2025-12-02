import FiscalYear from '../models/FiscalYear.js';
import GeneralLedgerEntry from '../models/GeneralLedgerEntry.js';
import { logger } from '../utils/logger.js';

export class ClosingService {
  static async closePeriod(periodId, companyId, userId) {
    const fiscalYear = await FiscalYear.findOne({ companyId });
    if (!fiscalYear) throw new Error('Fiscal year not found');

    const period = fiscalYear.periods.id(periodId);
    if (!period) throw new Error('Period not found');
    if (period.isClosed) throw new Error('Period already closed');

    // Check if there are any transactions in the period
    const hasTransactions = await GeneralLedgerEntry.findOne({
      companyId,
      fiscalYearId: fiscalYear._id,
      period: period.period,
      date: {
        $gte: period.startDate,
        $lte: period.endDate,
      },
    });

    // Close the period
    period.isClosed = true;
    period.closedAt = new Date();
    period.closedBy = userId;
    await fiscalYear.save();

    return { period, hasTransactions: !!hasTransactions };
  }

  static async closeYear(fiscalYearId, companyId, userId) {
    const fiscalYear = await FiscalYear.findOne({
      _id: fiscalYearId,
      companyId,
    });

    if (!fiscalYear) throw new Error('Fiscal year not found');
    if (fiscalYear.isClosed) throw new Error('Fiscal year already closed');

    // Check all periods are closed
    const openPeriods = fiscalYear.periods.filter(p => !p.isClosed);
    if (openPeriods.length > 0) {
      throw new Error('All periods must be closed before closing the year');
    }

    // TODO: Carry forward retained earnings
    // TODO: Reset temporary accounts

    fiscalYear.isClosed = true;
    fiscalYear.closedAt = new Date();
    fiscalYear.closedBy = userId;
    await fiscalYear.save();

    return fiscalYear;
  }

  static async reopenPeriod(periodId, companyId, userId, reason) {
    // Only admins can reopen - this should be checked in controller
    const fiscalYear = await FiscalYear.findOne({ companyId });
    if (!fiscalYear) throw new Error('Fiscal year not found');

    const period = fiscalYear.periods.id(periodId);
    if (!period) throw new Error('Period not found');
    if (!period.isClosed) throw new Error('Period is not closed');

    // Audit log the reopen
    // TODO: Log to audit log

    period.isClosed = false;
    period.closedAt = undefined;
    period.closedBy = undefined;
    await fiscalYear.save();

    return period;
  }

  static async isPeriodLocked(companyId, date) {
    const fiscalYear = await FiscalYear.findOne({ companyId });
    if (!fiscalYear) return false;

    const period = fiscalYear.periods.find(p => {
      return date >= p.startDate && date <= p.endDate;
    });

    return period?.isClosed || false;
  }
}

