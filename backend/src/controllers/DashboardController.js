import SalesInvoice from '../models/SalesInvoice.js';
import PurchaseInvoice from '../models/PurchaseInvoice.js';
import Item from '../models/Item.js';
import { logger } from '../utils/logger.js';
import { emitToDashboard } from '../config/socketio.js';

export class DashboardController {
  static async getKPIs(request, reply) {
    try {
      const companyId = request.user.companyId;
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const startOfYear = new Date(today.getFullYear(), 0, 1);

      // Total Sales (this month)
      const salesThisMonth = await SalesInvoice.aggregate([
        {
          $match: {
            companyId: companyId,
            status: 'posted',
            date: { $gte: startOfMonth },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$grandTotal' },
            count: { $sum: 1 },
          },
        },
      ]);

      // Pending Orders (draft invoices)
      const pendingOrders = await SalesInvoice.countDocuments({
        companyId,
        status: 'draft',
      });

      // Low Stock Items
      const lowStockItems = await Item.countDocuments({
        companyId,
        isActive: true,
        trackInventory: true,
        $expr: {
          $lt: [
            { $sum: '$warehouseStocks.qty' },
            '$reorderLevel',
          ],
        },
      });

      // Total Purchases (this month)
      const purchasesThisMonth = await PurchaseInvoice.aggregate([
        {
          $match: {
            companyId,
            status: 'posted',
            date: { $gte: startOfMonth },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$grandTotal' },
          },
        },
      ]);

      return reply.send({
        success: true,
        data: {
          totalSales: salesThisMonth[0]?.total || 0,
          salesCount: salesThisMonth[0]?.count || 0,
          pendingOrders,
          lowStockItems,
          totalPurchases: purchasesThisMonth[0]?.total || 0,
        },
      });
    } catch (error) {
      logger.error('Get KPIs error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to fetch KPIs', statusCode: 500 },
      });
    }
  }

  static async getRecentTransactions(request, reply) {
    try {
      const companyId = request.user.companyId;
      const limit = parseInt(request.query.limit) || 10;

      const [sales, purchases] = await Promise.all([
        SalesInvoice.find({ companyId, status: 'posted' })
          .populate('customerId', 'name')
          .sort({ date: -1 })
          .limit(limit)
          .select('invoiceNo date customerId grandTotal'),
        PurchaseInvoice.find({ companyId, status: 'posted' })
          .populate('supplierId', 'name')
          .sort({ date: -1 })
          .limit(limit)
          .select('invoiceNo date supplierId grandTotal'),
      ]);

      return reply.send({
        success: true,
        data: {
          sales,
          purchases,
        },
      });
    } catch (error) {
      logger.error('Get recent transactions error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to fetch transactions', statusCode: 500 },
      });
    }
  }
}

