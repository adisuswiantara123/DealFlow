import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dealflow.com' },
    update: {},
    create: {
      name: 'Admin DealFlow',
      email: 'admin@dealflow.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create demo user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@dealflow.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'user@dealflow.com',
      password: userPassword,
      role: 'USER',
    },
  });
  console.log('✅ Demo user created:', user.email);

  // Create companies
  const companies = await Promise.all([
    prisma.company.create({
      data: {
        name: 'PT Teknologi Nusantara',
        industry: 'Technology',
        email: 'info@teknusantara.co.id',
        phone: '+62 21 5555 0001',
        address: 'Jl. Sudirman No. 1, Jakarta Selatan',
      },
    }),
    prisma.company.create({
      data: {
        name: 'CV Maju Bersama',
        industry: 'Manufacturing',
        email: 'contact@majubersama.com',
        phone: '+62 21 5555 0002',
        address: 'Jl. Gatot Subroto No. 15, Jakarta',
      },
    }),
    prisma.company.create({
      data: {
        name: 'PT Solusi Digital Indonesia',
        industry: 'Software',
        email: 'hello@solusdigital.id',
        phone: '+62 21 5555 0003',
        address: 'Jl. TB Simatupang No. 88, Jakarta Selatan',
      },
    }),
    prisma.company.create({
      data: {
        name: 'PT Karya Mandiri',
        industry: 'Consulting',
        email: 'info@karyamandiri.co.id',
        phone: '+62 21 5555 0004',
        address: 'Jl. Kuningan No. 22, Jakarta Selatan',
      },
    }),
    prisma.company.create({
      data: {
        name: 'PT Bumi Energi',
        industry: 'Energy',
        email: 'contact@bumienergi.com',
        phone: '+62 21 5555 0005',
        address: 'Jl. Rasuna Said No. 5, Jakarta Selatan',
      },
    }),
    prisma.company.create({
      data: {
        name: 'PT Indo Logistik',
        industry: 'Logistics',
        email: 'info@indologistik.co.id',
        phone: '+62 21 5555 0006',
        address: 'Jl. Thamrin No. 10, Jakarta Pusat',
      },
    }),
    prisma.company.create({
      data: {
        name: 'PT Citra Media',
        industry: 'Media',
        email: 'hello@citramedia.id',
        phone: '+62 21 5555 0007',
        address: 'Jl. Senayan No. 33, Jakarta Selatan',
      },
    }),
    prisma.company.create({
      data: {
        name: 'PT Sentosa Finance',
        industry: 'Finance',
        email: 'info@sentosafinance.co.id',
        phone: '+62 21 5555 0008',
        address: 'Jl. MH Thamrin No. 51, Jakarta Pusat',
      },
    }),
  ]);
  console.log(`✅ ${companies.length} companies created`);

  // Create contacts
  const contacts = await Promise.all([
    prisma.contact.create({
      data: {
        name: 'Budi Santoso',
        email: 'budi@teknusantara.co.id',
        position: 'CEO',
        phone: '+62 812 0001 0001',
        companyId: companies[0].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Siti Rahayu',
        email: 'siti@teknusantara.co.id',
        position: 'CTO',
        phone: '+62 812 0001 0002',
        companyId: companies[0].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Ahmad Hidayat',
        email: 'ahmad@majubersama.com',
        position: 'Direktur',
        phone: '+62 812 0002 0001',
        companyId: companies[1].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Dewi Lestari',
        email: 'dewi@solusdigital.id',
        position: 'Product Manager',
        phone: '+62 812 0003 0001',
        companyId: companies[2].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Eko Prasetyo',
        email: 'eko@karyamandiri.co.id',
        position: 'Manager IT',
        phone: '+62 812 0004 0001',
        companyId: companies[3].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Rina Marlina',
        email: 'rina@bumienergi.com',
        position: 'VP Sales',
        phone: '+62 812 0005 0001',
        companyId: companies[4].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Fajar Nugroho',
        email: 'fajar@indologistik.co.id',
        position: 'Procurement Manager',
        phone: '+62 812 0006 0001',
        companyId: companies[5].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Maya Puspita',
        email: 'maya@citramedia.id',
        position: 'Creative Director',
        phone: '+62 812 0007 0001',
        companyId: companies[6].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Rendi Wijaya',
        email: 'rendi@sentosafinance.co.id',
        position: 'CFO',
        phone: '+62 812 0008 0001',
        companyId: companies[7].id,
      },
    }),
    prisma.contact.create({
      data: {
        name: 'Lisa Permata',
        email: 'lisa@sentosafinance.co.id',
        position: 'Head of Operations',
        phone: '+62 812 0008 0002',
        companyId: companies[7].id,
      },
    }),
  ]);
  console.log(`✅ ${contacts.length} contacts created`);

  // Create deals
  const deals = await Promise.all([
    prisma.deal.create({
      data: {
        title: 'Enterprise ERP Implementation',
        amount: 500000000,
        status: 'NEGOTIATION',
        companyId: companies[0].id,
        contactId: contacts[0].id,
        closingDate: new Date('2026-06-30'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Cloud Migration Project',
        amount: 250000000,
        status: 'CONTACTED',
        companyId: companies[0].id,
        contactId: contacts[1].id,
        closingDate: new Date('2026-07-15'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Manufacturing Automation',
        amount: 750000000,
        status: 'WON',
        companyId: companies[1].id,
        contactId: contacts[2].id,
        closingDate: new Date('2026-03-01'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Mobile App Development',
        amount: 180000000,
        status: 'LEAD',
        companyId: companies[2].id,
        contactId: contacts[3].id,
      },
    }),
    prisma.deal.create({
      data: {
        title: 'IT Consulting Package',
        amount: 120000000,
        status: 'CONTACTED',
        companyId: companies[3].id,
        contactId: contacts[4].id,
        closingDate: new Date('2026-08-01'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Solar Panel Installation',
        amount: 2000000000,
        status: 'NEGOTIATION',
        companyId: companies[4].id,
        contactId: contacts[5].id,
        closingDate: new Date('2026-09-15'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Fleet Management System',
        amount: 350000000,
        status: 'LEAD',
        companyId: companies[5].id,
        contactId: contacts[6].id,
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Digital Marketing Campaign',
        amount: 85000000,
        status: 'LOST',
        companyId: companies[6].id,
        contactId: contacts[7].id,
        closingDate: new Date('2026-02-28'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Financial System Upgrade',
        amount: 450000000,
        status: 'WON',
        companyId: companies[7].id,
        contactId: contacts[8].id,
        closingDate: new Date('2026-04-01'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Data Analytics Platform',
        amount: 300000000,
        status: 'LEAD',
        companyId: companies[7].id,
        contactId: contacts[9].id,
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Cybersecurity Audit',
        amount: 95000000,
        status: 'CONTACTED',
        companyId: companies[2].id,
        contactId: contacts[3].id,
        closingDate: new Date('2026-05-30'),
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Warehouse Management System',
        amount: 420000000,
        status: 'NEGOTIATION',
        companyId: companies[5].id,
        contactId: contacts[6].id,
        closingDate: new Date('2026-10-01'),
      },
    }),
  ]);
  console.log(`✅ ${deals.length} deals created`);

  console.log('\n🎉 Seed completed successfully!');
  console.log('📧 Admin login: admin@dealflow.com / admin123');
  console.log('📧 User login: user@dealflow.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
