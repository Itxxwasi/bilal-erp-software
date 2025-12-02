import { Queue, Worker } from 'bullmq';
import { getRedisClient } from './redis.js';
import { processPdfJob } from '../jobs/pdfGeneration.js';
import { processImportJob } from '../jobs/import.js';
import { logger } from '../utils/logger.js';

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
};

// Lazy initialization - queues will be created when needed
let pdfQueue = null;
let importQueue = null;
let pdfWorker = null;
let importWorker = null;
let queuesInitialized = false;

const initializeQueues = () => {
  if (queuesInitialized) return;
  
  try {
    pdfQueue = new Queue('pdf-generation', { 
      connection,
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: false,
      },
    });
    importQueue = new Queue('bulk-import', { 
      connection,
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: false,
      },
    });
    
    // Workers - initialize but handle connection errors
    try {
      pdfWorker = new Worker('pdf-generation', processPdfJob, { 
        connection,
        limiter: {
          max: 10,
          duration: 1000,
        },
      });
      
      importWorker = new Worker('bulk-import', processImportJob, { 
        connection,
        limiter: {
          max: 5,
          duration: 1000,
        },
      });
      
      // Handle worker errors gracefully
      pdfWorker.on('error', (err) => {
        logger.warn('PDF Worker error:', err.message);
      });
      
      importWorker.on('error', (err) => {
        logger.warn('Import Worker error:', err.message);
      });
    } catch (workerError) {
      logger.warn('Workers not initialized (Redis may not be available):', workerError.message);
    }
    
    queuesInitialized = true;
    setupWorkerEvents();
    logger.info('Job queues initialized');
  } catch (error) {
    logger.warn('Job queues initialization failed (Redis may not be available):', error.message);
    logger.warn('Background jobs will not be available without Redis');
  }
};

// Export getters that initialize on first access
export const getPdfQueue = () => {
  if (!pdfQueue) initializeQueues();
  return pdfQueue;
};

export const getImportQueue = () => {
  if (!importQueue) initializeQueues();
  return importQueue;
};

// Setup event handlers when workers are initialized
const setupWorkerEvents = () => {
  if (pdfWorker) {
    pdfWorker.on('completed', (job) => {
      logger.info(`PDF job ${job.id} completed`);
    });

    pdfWorker.on('failed', (job, err) => {
      logger.error(`PDF job ${job.id} failed:`, err);
    });
  }

  if (importWorker) {
    importWorker.on('completed', async (job) => {
      logger.info(`Import job ${job.id} completed`);
      const { companyId } = job.data;
      if (companyId) {
        const { emitNotification } = await import('./socketio.js');
        emitNotification(companyId, {
          type: 'success',
          title: 'Import Completed',
          message: `Import job completed successfully`,
          timestamp: new Date(),
        });
      }
    });

    importWorker.on('failed', async (job, err) => {
      logger.error(`Import job ${job.id} failed:`, err);
      const { companyId } = job.data;
      if (companyId) {
        const { emitNotification } = await import('./socketio.js');
        emitNotification(companyId, {
          type: 'error',
          title: 'Import Failed',
          message: `Import job failed: ${err.message}`,
          timestamp: new Date(),
        });
      }
    });
  }
};

// Initialize queues on module load (but handle errors gracefully)
// Don't initialize immediately - let it fail gracefully if Redis is not available
// Queues will be initialized when first accessed via getters

// For backward compatibility
export { pdfQueue, importQueue, pdfWorker, importWorker };

