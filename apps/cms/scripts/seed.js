const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create admin user
    const adminEmail = 'admin@thmanya.com';
    const adminPassword = 'admin123456';

    // Check if admin user already exists
    const existingAdmin = await prisma.adminUser.findUnique({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      console.log(
        `ℹ️  Admin user with email ${adminEmail} already exists. Skipping...`,
      );
    } else {
      // Hash the password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

      // Create the admin user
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
