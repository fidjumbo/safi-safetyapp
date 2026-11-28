import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

await connectDB();
const email = String(process.env.ADMIN_EMAIL || '').toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || '';
if (!email || password.length < 12) {
  console.error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters in .env');
  process.exit(1);
}
const existing = await User.findOne({ email });
if (existing) {
  console.log('Admin already exists:', email);
} else {
  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    firstName: process.env.ADMIN_NAME || 'SAFI',
    lastName: 'Administrator',
    email, phone: 'Not provided',
    passwordHash, role: 'ADMIN', status: 'APPROVED'
  });
  console.log('Admin created:', email);
}
process.exit(0);
