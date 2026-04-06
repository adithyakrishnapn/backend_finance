const dotenv = require('dotenv');
dotenv.config();

const bcrypt = require('bcryptjs');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Transaction = require('../src/models/Transaction');

async function seed() {
  await connectDB();

  const adminCount = await User.countDocuments();
  if (adminCount > 0) {
    console.log('Seed skipped because users already exist.');
    process.exit(0);
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeMe123!', saltRounds);

  const admin = await User.create({
    name: process.env.ADMIN_NAME || 'System Admin',
    email: (process.env.ADMIN_EMAIL || 'admin@finance.local').toLowerCase(),
    passwordHash,
    role: 'admin',
    status: 'active',
  });

  const transactions = [
    {
      amount: 12000,
      type: 'income',
      category: 'Revenue',
      date: new Date(),
      notes: 'Demo revenue entry',
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    {
      amount: 2500,
      type: 'expense',
      category: 'Operations',
      date: new Date(),
      notes: 'Demo expense entry',
      createdBy: admin._id,
      updatedBy: admin._id,
    },
  ];

  await Transaction.insertMany(transactions);
  console.log('Seed completed successfully.');
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
