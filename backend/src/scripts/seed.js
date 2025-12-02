import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDB, disconnectDB } from '../config/database.js';
import { logger } from '../utils/logger.js';
import Company from '../models/Company.js';
import Role from '../models/Role.js';
import User from '../models/User.js';

// Helper to create company without circular dependency
async function createOrGetCompany() {
  let company = await Company.findOne({ name: 'Default Company' });
  
  if (!company) {
    logger.info('Creating default company...');
    // Create company document directly using mongoose
    const tempId = new mongoose.Types.ObjectId();
    company = await Company.create({
      name: 'Default Company',
      legalName: 'Default Company Ltd',
      currency: 'USD',
      fiscalYearStart: '01-01',
      settings: {
        trackInventory: true,
        trackBatches: false,
        trackSerials: false,
        costingMethod: 'FIFO',
        taxRounding: 'round',
      },
      companyId: tempId, // Temporary ID
      isActive: true,
    });
    
    // Update companyId to itself
    company.companyId = company._id;
    await company.save();
    logger.info(`✅ Company created: ${company.name} (ID: ${company._id})`);
  } else {
    logger.info(`✅ Company already exists: ${company.name} (ID: ${company._id})`);
    // Ensure companyId is set to itself
    if (!company.companyId || company.companyId.toString() !== company._id.toString()) {
      company.companyId = company._id;
      await company.save();
    }
  }
  
  return company;
}

async function seedDatabase() {
  try {
    // Connect to database
    await connectDB();
    logger.info('Connected to MongoDB');

    // Step 1: Create or get default company
    const company = await createOrGetCompany();

    const companyId = company._id;

    // Step 2: Create or get Super Admin role
    let superAdminRole = await Role.findOne({ 
      name: 'Super Admin',
      companyId: companyId 
    });

    if (!superAdminRole) {
      logger.info('Creating Super Admin role...');
      
      // Full permissions for all modules
      const allModules = [
        'items', 'contacts', 'warehouses', 'categories', 'pricelists',
        'sales', 'purchase', 'inventory', 'accounting', 'bank',
        'reports', 'closing', 'dashboard', 'admin'
      ];
      
      const allActions = ['create', 'read', 'update', 'delete', 'post', 'approve', 'view'];
      
      const permissions = allModules.map(module => ({
        module,
        actions: allActions,
        fieldRestrictions: [], // No restrictions for Super Admin
      }));

      superAdminRole = await Role.create({
        name: 'Super Admin',
        description: 'Full system access with all permissions',
        permissions,
        isSystem: true,
        companyId: companyId,
        isActive: true,
      });
      logger.info(`✅ Super Admin role created (ID: ${superAdminRole._id})`);
    } else {
      logger.info(`✅ Super Admin role already exists (ID: ${superAdminRole._id})`);
    }

    // Step 3: Create or update admin user
    let adminUser = await User.findOne({ 
      username: 'admin',
      companyId: companyId 
    });

    if (!adminUser) {
      logger.info('Creating admin user...');
      
      // Create user with plain password - the pre-save hook will hash it
      adminUser = await User.create({
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123', // Will be hashed by pre-save hook
        firstName: 'Admin',
        lastName: 'User',
        roleId: superAdminRole._id,
        companyId: companyId,
        isActive: true,
      });
      logger.info(`✅ Admin user created: admin / admin123`);
    } else {
      // Update password if user exists - set directly to trigger pre-save hook
      logger.info('Admin user already exists. Updating password...');
      adminUser.set('password', 'admin123'); // Will be hashed by pre-save hook
      adminUser.roleId = superAdminRole._id;
      adminUser.isActive = true;
      await adminUser.save();
      logger.info(`✅ Admin user password updated: admin / admin123`);
    }

    logger.info('');
    logger.info('═══════════════════════════════════════════════════════');
    logger.info('✅ Database seeding completed successfully!');
    logger.info('');
    logger.info('Login Credentials:');
    logger.info('  Username: admin');
    logger.info('  Password: admin123');
    logger.info('');
    logger.info('Company ID:', companyId.toString());
    logger.info('═══════════════════════════════════════════════════════');
    logger.info('');

  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await disconnectDB();
  }
}

// Run seed
seedDatabase()
  .then(() => {
    logger.info('Seed script completed');
    process.exit(0);
  })
  .catch((error) => {
    logger.error('Seed script failed:', error);
    process.exit(1);
  });

