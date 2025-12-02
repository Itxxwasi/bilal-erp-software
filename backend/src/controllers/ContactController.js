import Contact from '../models/Contact.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class ContactController {
  static async create(request, reply) {
    try {
      const contactData = { ...request.body, companyId: request.user.companyId };
      const contact = await Contact.create(contactData);

      await AuditService.log({
        action: 'create',
        entityType: 'contact',
        entityId: contact._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: contact,
      });
    } catch (error) {
      logger.error('Create contact error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create contact',
          statusCode: 400,
        },
      });
    }
  }

  static async list(request, reply) {
    try {
      const { page = 1, limit = 20, search, type } = request.query;
      const skip = (page - 1) * limit;

      const query = { companyId: request.user.companyId };
      if (type) query.type = type;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { code: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ];
      }

      const [contacts, total] = await Promise.all([
        Contact.find(query)
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ createdAt: -1 }),
        Contact.countDocuments(query),
      ]);

      return reply.send({
        success: true,
        data: contacts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error('List contacts error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch contacts',
          statusCode: 500,
        },
      });
    }
  }

  static async getById(request, reply) {
    try {
      const contact = await Contact.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      });

      if (!contact) {
        return reply.status(404).send({
          error: {
            message: 'Contact not found',
            statusCode: 404,
          },
        });
      }

      return reply.send({
        success: true,
        data: contact,
      });
    } catch (error) {
      logger.error('Get contact error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch contact',
          statusCode: 500,
        },
      });
    }
  }

  static async update(request, reply) {
    try {
      const contact = await Contact.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        request.body,
        { new: true, runValidators: true }
      );

      if (!contact) {
        return reply.status(404).send({
          error: {
            message: 'Contact not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'update',
        entityType: 'contact',
        entityId: contact._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: contact,
      });
    } catch (error) {
      logger.error('Update contact error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update contact',
          statusCode: 400,
        },
      });
    }
  }

  static async delete(request, reply) {
    try {
      const contact = await Contact.findOneAndDelete({
        _id: request.params.id,
        companyId: request.user.companyId,
      });

      if (!contact) {
        return reply.status(404).send({
          error: {
            message: 'Contact not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'delete',
        entityType: 'contact',
        entityId: contact._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        message: 'Contact deleted successfully',
      });
    } catch (error) {
      logger.error('Delete contact error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to delete contact',
          statusCode: 500,
        },
      });
    }
  }

  static async search(request, reply) {
    try {
      const { q, type, limit = 10 } = request.query;
      if (!q || q.length < 2) {
        return reply.send({
          success: true,
          data: [],
        });
      }

      const query = {
        companyId: request.user.companyId,
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { code: { $regex: q, $options: 'i' } },
        ],
      };
      if (type) query.type = type;

      const contacts = await Contact.find(query)
        .limit(parseInt(limit))
        .select('_id code name type creditLimit');

      return reply.send({
        success: true,
        data: contacts,
      });
    } catch (error) {
      logger.error('Search contacts error:', error);
      return reply.status(500).send({
        error: {
          message: 'Search failed',
          statusCode: 500,
        },
      });
    }
  }
}

