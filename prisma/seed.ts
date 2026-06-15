import { PrismaClient, UserRole, MerchantStatus, PaymentStatus, Currency } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('Admin@123456', 12);
  const merchantPassword = await bcrypt.hash('Merchant@123456', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@paymentgateway.com' },
    update: {},
    create: {
      email: 'admin@paymentgateway.com',
      passwordHash: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: UserRole.ADMIN,
      isActive: true,
    },
  });
  console.log('Admin user created:', adminUser.email);

  const merchant = await prisma.merchant.upsert({
    where: { businessEmail: 'merchant@example.com' },
    update: {},
    create: {
      companyName: 'Demo Merchant Inc.',
      businessEmail: 'merchant@example.com',
      businessPhone: '+1234567890',
      websiteUrl: 'https://demo-merchant.com',
      description: 'A demo merchant for testing',
      status: MerchantStatus.ACTIVE,
      country: 'US',
      currency: Currency.USD,
      webhookUrl: 'https://webhook.example.com/hooks/stripe',
    },
  });
  console.log('Merchant created:', merchant.companyName);

  const merchantUser = await prisma.user.upsert({
    where: { email: 'merchant@example.com' },
    update: {},
    create: {
      email: 'merchant@example.com',
      passwordHash: merchantPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.MERCHANT,
      isActive: true,
      merchantId: merchant.id,
    },
  });
  console.log('Merchant user created:', merchantUser.email);

  const apiKeyHash = await bcrypt.hash('pgw_live_demo_abcdef1234567890abcdef1234567890abcdef12', 12);
  await prisma.apiKey.upsert({
    where: { id: 'demo-api-key-id' },
    update: {},
    create: {
      id: 'demo-api-key-id',
      keyPrefix: 'pgw_live_demo_ab',
      keyHash: apiKeyHash,
      name: 'Demo API Key',
      merchantId: merchant.id,
      userId: merchantUser.id,
      isActive: true,
    },
  });
  console.log('API key created');

  const payment1 = await prisma.payment.create({
    data: {
      amount: 2999,
      currency: Currency.USD,
      status: PaymentStatus.SUCCEEDED,
      description: 'Test payment 1',
      merchantId: merchant.id,
      customerEmail: 'customer1@example.com',
      customerName: 'Alice Johnson',
      stripePaymentIntentId: 'pi_test_' + uuidv4().replace(/-/g, ''),
      refundedAmount: 0,
    },
  });
  console.log('Test payment 1 created:', payment1.id);

  const payment2 = await prisma.payment.create({
    data: {
      amount: 5000,
      currency: Currency.EUR,
      status: PaymentStatus.PENDING,
      description: 'Test payment 2',
      merchantId: merchant.id,
      customerEmail: 'customer2@example.com',
      customerName: 'Bob Smith',
      stripePaymentIntentId: 'pi_test_' + uuidv4().replace(/-/g, ''),
      refundedAmount: 0,
    },
  });
  console.log('Test payment 2 created:', payment2.id);

  await prisma.transaction.create({
    data: {
      type: 'PAYMENT',
      amount: 2999,
      currency: Currency.USD,
      status: 'SUCCEEDED',
      paymentId: payment1.id,
      stripeId: payment1.stripePaymentIntentId,
      description: 'Initial payment transaction',
    },
  });
  console.log('Transaction created');

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
