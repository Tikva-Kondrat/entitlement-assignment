"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require(".prisma/client/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)();
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
});
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
// Feature IDs that we'll use throughout the system
const FEATURES = {
    OFFLINE_MODE: 'offline_mode',
    BASIC_ANALYTICS: 'basic_analytics',
    CUSTOM_THEMES: 'custom_themes',
    PREMIUM_ACCESS: 'premium_access', // Premium
    ADVANCED_ANALYTICS: 'advanced_analytics', // Premium
    PRIORITY_SUPPORT: 'priority_support',
    API_ACCESS: 'api_access',
};
async function main() {
    console.log('🌱 Seeding database...');
    // Create features
    const features = [
        { id: FEATURES.OFFLINE_MODE, isPremium: false },
        { id: FEATURES.BASIC_ANALYTICS, isPremium: false },
        { id: FEATURES.CUSTOM_THEMES, isPremium: false },
        { id: FEATURES.PREMIUM_ACCESS, isPremium: true },
        { id: FEATURES.ADVANCED_ANALYTICS, isPremium: true },
        { id: FEATURES.PRIORITY_SUPPORT, isPremium: false },
        { id: FEATURES.API_ACCESS, isPremium: false },
    ];
    for (const feature of features) {
        await prisma.feature.upsert({
            where: { id: feature.id },
            update: {},
            create: feature,
        });
    }
    console.log('✅ Created features');
    // Create sample users
    const user1 = await prisma.user.upsert({
        where: { email: 'john.doe@example.com' },
        update: {},
        create: {
            email: 'john.doe@example.com',
            name: 'John Doe',
        },
    });
    const user2 = await prisma.user.upsert({
        where: { email: 'jane.smith@example.com' },
        update: {},
        create: {
            email: 'jane.smith@example.com',
            name: 'Jane Smith',
        },
    });
    const user3 = await prisma.user.upsert({
        where: { email: 'free.user@example.com' },
        update: {},
        create: {
            email: 'free.user@example.com',
            name: 'Free User',
        },
    });
    console.log('✅ Created users');
    // Create sample entitlements
    const now = new Date();
    const oneYearFromNow = new Date(now);
    oneYearFromNow.setFullYear(now.getFullYear() + 1);
    const sixMonthsFromNow = new Date(now);
    sixMonthsFromNow.setMonth(now.getMonth() + 6);
    const premiumEntitlement = await prisma.entitlement.upsert({
        where: { id: 'premium-entitlement-1' },
        update: {},
        create: {
            id: 'premium-entitlement-1',
            name: 'Premium Subscription',
            startsAt: now,
            endsAt: oneYearFromNow,
            hasPremiumFeatures: true,
            features: {
                create: [
                    { featureId: FEATURES.PREMIUM_ACCESS },
                    { featureId: FEATURES.OFFLINE_MODE },
                    { featureId: FEATURES.ADVANCED_ANALYTICS },
                    { featureId: FEATURES.CUSTOM_THEMES },
                    { featureId: FEATURES.PRIORITY_SUPPORT },
                ],
            },
        },
    });
    const basicEntitlement = await prisma.entitlement.upsert({
        where: { id: 'basic-entitlement-1' },
        update: {},
        create: {
            id: 'basic-entitlement-1',
            name: 'Basic Features',
            startsAt: now,
            endsAt: sixMonthsFromNow,
            hasPremiumFeatures: false,
            features: {
                create: [{ featureId: FEATURES.OFFLINE_MODE }],
            },
        },
    });
    // Create an expired entitlement for testing
    const expiredDate = new Date(now);
    expiredDate.setMonth(now.getMonth() - 1);
    const expiredEntitlement = await prisma.entitlement.upsert({
        where: { id: 'expired-entitlement-1' },
        update: {},
        create: {
            id: 'expired-entitlement-1',
            name: 'Expired Premium',
            startsAt: expiredDate,
            endsAt: new Date(expiredDate.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days later
            hasPremiumFeatures: true,
            features: {
                create: [{ featureId: FEATURES.PREMIUM_ACCESS }],
            },
        },
    });
    console.log('✅ Created entitlements');
    // Assign entitlements to users
    await prisma.userEntitlement.upsert({
        where: {
            userId_entitlementId: {
                userId: user1.id,
                entitlementId: premiumEntitlement.id,
            },
        },
        update: {},
        create: {
            userId: user1.id,
            entitlementId: premiumEntitlement.id,
        },
    });
    await prisma.userEntitlement.upsert({
        where: {
            userId_entitlementId: {
                userId: user2.id,
                entitlementId: basicEntitlement.id,
            },
        },
        update: {},
        create: {
            userId: user2.id,
            entitlementId: basicEntitlement.id,
        },
    });
    // user3 is a free user (no entitlements)
    console.log('✅ Assigned entitlements to users');
    // Create a sample group (bonus feature)
    const premiumGroup = await prisma.group.upsert({
        where: { name: 'Premium Users' },
        update: {},
        create: {
            name: 'Premium Users',
            description: 'Group for premium tier users',
        },
    });
    // Add user1 to the premium group
    await prisma.groupMember.upsert({
        where: {
            userId_groupId: {
                userId: user1.id,
                groupId: premiumGroup.id,
            },
        },
        update: {},
        create: {
            userId: user1.id,
            groupId: premiumGroup.id,
        },
    });
    // Assign an entitlement to the group
    const groupEntitlement = await prisma.entitlement.upsert({
        where: { id: 'group-entitlement-1' },
        update: {},
        create: {
            id: 'group-entitlement-1',
            name: 'Group Premium Features',
            startsAt: now,
            endsAt: oneYearFromNow,
            hasPremiumFeatures: true,
            features: {
                create: [{ featureId: FEATURES.ADVANCED_ANALYTICS }],
            },
        },
    });
    await prisma.groupEntitlement.upsert({
        where: {
            groupId_entitlementId: {
                groupId: premiumGroup.id,
                entitlementId: groupEntitlement.id,
            },
        },
        update: {},
        create: {
            groupId: premiumGroup.id,
            entitlementId: groupEntitlement.id,
        },
    });
    console.log('✅ Created groups and group entitlements');
    console.log('🎉 Seeding completed!');
    console.log('\nSample data:');
    console.log(`- User 1 (Premium): ${user1.email}`);
    console.log(`- User 2 (Basic): ${user2.email}`);
    console.log(`- User 3 (Free): ${user3.email}`);
}
main()
    .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map