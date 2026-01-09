const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

// Models
const User = require("./models/User");
const Product = require("./models/Product");
const SellerProfile = require("./models/sellerprofile");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/pharmacy";

// Seeded emails to remove
const seededEmails = [
    "admin@pharmacy.rw",
    "fezabajeneza9@gmail.com",
    "seller1@pharmacy.rw",
    "seller2@pharmacy.rw",
    "seller3@pharmacy.rw"
];

const unseedDatabase = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("✅ Connected to MongoDB");

        // Find seeded users
        const seededUsers = await User.find({ email: { $in: seededEmails } });
        const seededUserIds = seededUsers.map(u => u._id);

        console.log(`\n🔍 Found ${seededUsers.length} seeded users`);

        // Delete products created by seeded sellers
        const deletedProducts = await Product.deleteMany({ sellerId: { $in: seededUserIds } });
        console.log(`🗑️  Deleted ${deletedProducts.deletedCount} products from seeded sellers`);

        // Delete seller profiles for seeded users
        const deletedProfiles = await SellerProfile.deleteMany({ userId: { $in: seededUserIds } });
        console.log(`🗑️  Deleted ${deletedProfiles.deletedCount} seller profiles`);

        // Delete seeded users
        const deletedUsers = await User.deleteMany({ email: { $in: seededEmails } });
        console.log(`🗑️  Deleted ${deletedUsers.deletedCount} seeded users`);

        console.log("\n✅ All seeded data has been removed!");
        console.log("\n📋 Removed users:");
        seededEmails.forEach(email => console.log(`   - ${email}`));

        process.exit(0);
    } catch (error) {
        console.error("❌ Unseed failed:", error);
        process.exit(1);
    }
};

unseedDatabase();
