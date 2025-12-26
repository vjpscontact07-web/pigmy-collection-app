import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@pigmy.com' },
        update: {},
        create: {
            email: 'admin@pigmy.com',
            password: adminPassword,
            role: 'ADMIN',
            name: 'Admin User',
            phone: '+919876543210',
        },
    });
    console.log('✅ Created admin user:', admin.email);

    // Create agent users
    const agent1Password = await bcrypt.hash('agent123', 10);
    const agent1 = await prisma.user.upsert({
        where: { email: 'agent1@pigmy.com' },
        update: {},
        create: {
            email: 'agent1@pigmy.com',
            password: agent1Password,
            role: 'AGENT',
            agentId: 'AGT001',
            name: 'Rajesh Kumar',
            phone: '+919876543211',
            commissionPercentage: 2.5,
        },
    });
    console.log('✅ Created agent 1:', agent1.email);

    const agent2Password = await bcrypt.hash('agent123', 10);
    const agent2 = await prisma.user.upsert({
        where: { email: 'agent2@pigmy.com' },
        update: {},
        create: {
            email: 'agent2@pigmy.com',
            password: agent2Password,
            role: 'AGENT',
            agentId: 'AGT002',
            name: 'Priya Sharma',
            phone: '+919876543212',
            commissionPercentage: 3.0,
        },
    });
    console.log('✅ Created agent 2:', agent2.email);

    // Create customers for agent 1
    const customers1 = await Promise.all([
        prisma.customer.create({
            data: {
                name: 'Vikas Patil',
                mobile: '+919876000001',
                address: 'Shop 1, Market Road',
                agentId: agent1.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Sunita Devi',
                mobile: '+919876000002',
                address: 'Shop 2, Main Street',
                agentId: agent1.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Ramesh Gupta',
                mobile: '+919876000003',
                address: 'Shop 3, Gandhi Chowk',
                agentId: agent1.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Anjali Singh',
                mobile: '+919876000004',
                address: 'Shop 4, Station Road',
                agentId: agent1.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Manoj Verma',
                mobile: '+919876000005',
                address: 'Shop 5, College Road',
                agentId: agent1.id,
            },
        }),
    ]);
    console.log(`✅ Created ${customers1.length} customers for agent 1`);

    // Create customers for agent 2
    const customers2 = await Promise.all([
        prisma.customer.create({
            data: {
                name: 'Deepak Yadav',
                mobile: '+919876000006',
                address: 'Shop 6, Bus Stand',
                agentId: agent2.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Kavita Joshi',
                mobile: '+919876000007',
                address: 'Shop 7, Temple Road',
                agentId: agent2.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Suresh Patel',
                mobile: '+919876000008',
                address: 'Shop 8, Railway Colony',
                agentId: agent2.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Rekha Desai',
                mobile: '+919876000009',
                address: 'Shop 9, New Market',
                agentId: agent2.id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Amit Thakur',
                mobile: '+919876000010',
                address: 'Shop 10, Old City',
                agentId: agent2.id,
            },
        }),
    ]);
    console.log(`✅ Created ${customers2.length} customers for agent 2`);

    // Create sample collections
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    await prisma.collection.createMany({
        data: [
            {
                customerId: customers1[0].id,
                agentId: agent1.id,
                amount: 100,
                date: today,
                remark: 'Daily collection',
            },
            {
                customerId: customers1[1].id,
                agentId: agent1.id,
                amount: 150,
                date: today,
            },
            {
                customerId: customers1[0].id,
                agentId: agent1.id,
                amount: 100,
                date: yesterday,
                remark: 'Previous day collection',
            },
            {
                customerId: customers2[0].id,
                agentId: agent2.id,
                amount: 200,
                date: today,
            },
            {
                customerId: customers2[1].id,
                agentId: agent2.id,
                amount: 120,
                date: today,
            },
        ],
    });
    console.log('✅ Created sample collections');

    // Create commission rules
    await prisma.commissionRule.createMany({
        data: [
            {
                agentId: agent1.id,
                percentage: 2.5,
                effectiveFrom: new Date('2024-01-01'),
            },
            {
                agentId: agent2.id,
                percentage: 3.0,
                effectiveFrom: new Date('2024-01-01'),
            },
        ],
    });
    console.log('✅ Created commission rules');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📝 Login credentials:');
    console.log('Admin: admin@pigmy.com / admin123');
    console.log('Agent 1: agent1@pigmy.com / agent123 (or AGT001 / agent123)');
    console.log('Agent 2: agent2@pigmy.com / agent123 (or AGT002 / agent123)');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
