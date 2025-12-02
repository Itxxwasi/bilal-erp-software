import Item from '../models/Item.js';
import Contact from '../models/Contact.js';
import { AuditService } from '../services/AuditService.js';
import { emitNotification } from '../config/socketio.js';
import { logger } from '../utils/logger.js';
import { getImportQueue } from '../config/jobs.js';

export class ImportExportController {
  // Export Items to CSV
  static async exportItems(request, reply) {
    try {
      const items = await Item.find({
        companyId: request.user.companyId,
        isActive: true,
      })
        .populate('categoryId', 'name')
        .select('sku name description unit salePrice purchasePrice taxRate barcode reorderLevel');

      const csvHeader = 'SKU,Name,Description,Unit,Sale Price,Purchase Price,Tax Rate (%),Barcode,Reorder Level\n';
      const csvRows = items.map(item => {
        const row = [
          item.sku || '',
          item.name || '',
          (item.description || '').replace(/,/g, ';'),
          item.unit || '',
          (item.salePrice / 100).toFixed(2),
          (item.purchasePrice / 100).toFixed(2),
          item.taxRate || 0,
          item.barcode || '',
          item.reorderLevel || 0,
        ];
        return row.join(',');
      }).join('\n');

      const csv = csvHeader + csvRows;

      reply.header('Content-Type', 'text/csv');
      reply.header('Content-Disposition', `attachment; filename=items_export_${Date.now()}.csv`);
      return reply.send(csv);
    } catch (error) {
      logger.error('Export items error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to export items',
          statusCode: 500,
        },
      });
    }
  }

  // Export Contacts to CSV
  static async exportContacts(request, reply) {
    try {
      const { type } = request.query; // 'customer' or 'supplier'
      const query = { companyId: request.user.companyId, isActive: true };
      if (type) query.type = type;

      const contacts = await Contact.find(query).select(
        'code name type email phone address creditLimit paymentTerms'
      );

      const csvHeader = 'Code,Name,Type,Email,Phone,Street,City,State,ZipCode,Country,Credit Limit,Payment Terms\n';
      const csvRows = contacts.map(contact => {
        const row = [
          contact.code || '',
          contact.name || '',
          contact.type || '',
          contact.email || '',
          contact.phone || '',
          (contact.address?.street || '').replace(/,/g, ';'),
          contact.address?.city || '',
          contact.address?.state || '',
          contact.address?.zipCode || '',
          contact.address?.country || '',
          contact.creditLimit ? (contact.creditLimit / 100).toFixed(2) : '0',
          contact.paymentTerms || '',
        ];
        return row.join(',');
      }).join('\n');

      const csv = csvHeader + csvRows;

      reply.header('Content-Type', 'text/csv');
      reply.header('Content-Disposition', `attachment; filename=contacts_export_${Date.now()}.csv`);
      return reply.send(csv);
    } catch (error) {
      logger.error('Export contacts error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to export contacts',
          statusCode: 500,
        },
      });
    }
  }

  // Import Items from CSV
  static async importItems(request, reply) {
    try {
      const { csvData } = request.body; // Expecting array of objects parsed from CSV
      
      // Add to background job queue
      const importQueue = getImportQueue();
      if (!importQueue) {
        throw new Error('Import queue not available. Redis may not be running.');
      }
      const job = await importQueue.add('import-items', {
        type: 'items',
        data: csvData,
        companyId: request.user.companyId,
        userId: request.user.id,
      });

      await AuditService.log({
        action: 'import',
        entityType: 'item',
        userId: request.user.id,
        companyId: request.user.companyId,
        metadata: { jobId: job.id, count: csvData.length },
      });

      emitNotification(request.user.companyId, {
        type: 'info',
        title: 'Import Started',
        message: `Items import job queued (${csvData.length} records)`,
        timestamp: new Date(),
      });

      return reply.send({
        success: true,
        message: 'Import job queued',
        jobId: job.id,
      });
    } catch (error) {
      logger.error('Import items error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to import items',
          statusCode: 400,
        },
      });
    }
  }

  // Import Contacts from CSV
  static async importContacts(request, reply) {
    try {
      const { csvData } = request.body;
      
      const importQueue = getImportQueue();
      if (!importQueue) {
        throw new Error('Import queue not available. Redis may not be running.');
      }
      const job = await importQueue.add('import-contacts', {
        type: 'contacts',
        data: csvData,
        companyId: request.user.companyId,
        userId: request.user.id,
      });

      await AuditService.log({
        action: 'import',
        entityType: 'contact',
        userId: request.user.id,
        companyId: request.user.companyId,
        metadata: { jobId: job.id, count: csvData.length },
      });

      return reply.send({
        success: true,
        message: 'Import job queued',
        jobId: job.id,
      });
    } catch (error) {
      logger.error('Import contacts error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to import contacts',
          statusCode: 400,
        },
      });
    }
  }

  // Get import job status
  static async getImportStatus(request, reply) {
    try {
      const { jobId } = request.params;
      const importQueue = getImportQueue();
      if (!importQueue) {
        return reply.status(503).send({
          error: {
            message: 'Import queue not available. Redis may not be running.',
            statusCode: 503,
          },
        });
      }
      const job = await importQueue.getJob(jobId);

      if (!job) {
        return reply.status(404).send({
          error: {
            message: 'Job not found',
            statusCode: 404,
          },
        });
      }

      const state = await job.getState();
      const progress = job.progress || {};

      return reply.send({
        success: true,
        data: {
          jobId: job.id,
          state,
          progress,
          result: job.returnvalue,
        },
      });
    } catch (error) {
      logger.error('Get import status error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to get job status',
          statusCode: 500,
        },
      });
    }
  }
}

