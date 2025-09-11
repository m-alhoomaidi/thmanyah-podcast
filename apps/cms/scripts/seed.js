const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    const adminEmail = 'admin@thmanya.com';
    const adminPassword = 'admin123456';

    const existingAdmin = await prisma.adminUser.findUnique({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      console.log(
        `ℹ️  Admin user with email ${adminEmail} already exists. Skipping...`,
      );
    } else {
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

      const adminUser = await prisma.adminUser.create({
        data: {
          email: adminEmail,
          passwordHash: passwordHash,
          role: 'ADMIN',
          isActive: true,
        },
      });

      console.log('✅ Admin user created successfully:');
      console.log(`   📧 Email: ${adminUser.email}`);
      console.log(`   🔑 Password: ${adminPassword}`);
      console.log(`   👑 Role: ${adminUser.role}`);
      console.log(`   📅 Created: ${adminUser.createdAt}`);
    }
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
