import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

async function createAdmin() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/krung_travel';
  const email = (process.env.ADMIN_EMAIL || 'admin@krungtravel.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@Krung2026!';
  const name = 'Krung Admin';

  console.log(`[Create Admin] Connecting to MongoDB: ${mongoUri.replace(/:[^:]*@/, ':****@')}`);

  try {
    await mongoose.connect(mongoUri);
    console.log('[Create Admin] Connected to database.');

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(`[Create Admin] Admin account (${email}) already exists with admin privileges.`);
      } else {
        existingUser.role = 'admin';
        await existingUser.save();
        console.log(`[Create Admin] Upgraded existing user (${email}) to admin role.`);
      }
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
        phone: '+66 2 123 4567',
      });
      console.log(`[Create Admin] Successfully created new administrator: ${email}`);
    }

    console.log('\n=======================================');
    console.log(`Admin Email: ${email}`);
    console.log(`Role: admin`);
    console.log('=======================================\n');

    process.exit(0);
  } catch (error) {
    console.error('[Create Admin Error]:', error.message);
    process.exit(1);
  }
}

createAdmin();
