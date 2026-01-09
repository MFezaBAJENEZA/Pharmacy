const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");
const SellerProfile = require("./models/sellerprofile");

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

const seedGeneral = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("✅ Connected to MongoDB");

        // CLEANUP
        await User.deleteMany({});
        await Product.deleteMany({});
        await SellerProfile.deleteMany({});
        console.log("🗑️  Cleared existing data");

        const commonPassword = await bcrypt.hash("password123", 10);
        const adminPassword = await bcrypt.hash("admin123", 10);

        // 1. CREATE ADMIN (User's real email)
        const admin = await User.create({
            name: "Main Admin",
            email: "fezabajeneza9@gmail.com",
            password: adminPassword,
            role: "admin",
            isActive: true,
            isVerified: true
        });
        console.log("👤 Created Admin: fezabajeneza9@gmail.com / admin123");

        // 2. CREATE SELLERS
        const sellerEmails = ["seller1@example.com", "seller2@example.com"];
        const sellers = [];
        for (const email of sellerEmails) {
            const user = await User.create({
                name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
                email,
                password: commonPassword,
                role: "seller",
                isActive: true,
                isVerified: true
            });

            await SellerProfile.create({
                userId: user._id,
                storeName: `${user.name}'s Pharmacy`,
                phone: "+250 788 000 000",
                status: "active"
            });
            sellers.push(user);
        }
        console.log("🏪 Created 2 Sellers: seller1@example.com, seller2@example.com / password123");

        // 3. CREATE CUSTOMERS
        const customerEmails = ["customer1@example.com", "customer2@example.com"];
        for (const email of customerEmails) {
            await User.create({
                name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
                email,
                password: commonPassword,
                role: "customer",
                isActive: true,
                isVerified: true
            });
        }
        console.log("🛒 Created 2 Customers: customer1@example.com, customer2@example.com / password123");

        // 4. CREATE SAMPLE PRODUCTS
        const products = [
            { name: "Paracetamol", category: "Pain Relief", price: 1500, desc: "Fast pain relief." },
            { name: "Vitamin C", category: "Vitamins", price: 8000, desc: "Immune support." },
            { name: "Bandages", category: "First Aid", price: 500, desc: "Sterile bandages." }
        ];

        for (let i = 0; i < products.length; i++) {
            await Product.create({
                name: products[i].name,
                description: products[i].desc,
                price: products[i].price,
                stock: 50,
                category: products[i].category,
                sellerId: sellers[i % sellers.length]._id,
                imageUrl: ""
            });
        }
        console.log(`💊 Created ${products.length} sample products`);

        console.log("\n✅ General Ecosystem Seeded Successfully!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
};

seedGeneral();
