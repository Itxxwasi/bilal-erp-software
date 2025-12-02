import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDB, disconnectDB } from '../config/database.js';
import { logger } from '../utils/logger.js';
import User from '../models/User.js';
import Role from '../models/Role.js';

async function testLogin() {
  try {
    await connectDB();
    logger.info('Connected to MongoDB');

    const testUsername = 'admin';
    const testPassword = 'admin123';

    // Find user - username is stored in lowercase
    const user = await User.findOne({ username: testUsername.toLowerCase().trim() }).populate('roleId').select('+password');
    
    if (!user) {
      logger.error('❌ User not found:', testUsername);
      logger.info('Run: npm run seed');
      return;
    }

    logger.info('✅ User found:');
    logger.info('  Username:', user.username);
    logger.info('  Email:', user.email);
    logger.info('  Is Active:', user.isActive);
    logger.info('  Company ID:', user.companyId);
    logger.info('  Role ID:', user.roleId?._id);
    logger.info('  Password hash exists:', !!user.password);
    logger.info('  Password hash length:', user.password?.length);

    // Test password comparison
    if (user.password) {
      const isValid = await bcrypt.compare(testPassword, user.password);
      logger.info('');
      logger.info('Password comparison test:');
      logger.info('  Test password:', testPassword);
      logger.info('  Password valid:', isValid ? '✅ YES' : '❌ NO');
      
      if (!isValid) {
        logger.error('');
        logger.error('❌ Password comparison failed!');
        logger.error('This means the password in database does not match "admin123"');
        logger.error('');
        logger.error('Solution: Run seed script again to reset password');
        logger.error('  npm run seed');
      }
    } else {
      logger.error('❌ User has no password hash!');
    }

    // Test the login method
    logger.info('');
    logger.info('Testing AuthService.login() method...');
    try {
      const { AuthService } = await import('../services/AuthService.js');
      const loginUser = await AuthService.login(testUsername, testPassword);
      logger.info('✅ Login successful!');
      logger.info('  User ID:', loginUser._id);
    } catch (error) {
      logger.error('❌ Login failed:', error.message);
    }

  } catch (error) {
    logger.error('❌ Test failed:', error);
  } finally {
    await disconnectDB();
  }
}

testLogin()
  .then(() => {
    logger.info('');
    logger.info('Test completed');
    process.exit(0);
  })
  .catch((error) => {
    logger.error('Test error:', error);
    process.exit(1);
  });

