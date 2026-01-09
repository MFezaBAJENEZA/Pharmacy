const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

dotenv.config();

// Models
const User = require("./models/User");
const Product = require("./models/Product");
const SellerProfile = require("./models/sellerprofile");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/pharmacy";

const seedDatabase = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("✅ Connected to MongoDB");

        // Clear existing data
        await Product.deleteMany({});
        await SellerProfile.deleteMany({});
        console.log("🗑️  Cleared existing products and sellers");

        // Check if admin exists
        let admin = await User.findOne({ email: "admin@pharmacy.rw" });
        if (!admin) {
            admin = await User.create({
                name: "Admin User",
                email: "admin@pharmacy.rw",
                password: await bcrypt.hash("admin123", 10),
                role: "admin",
                isActive: true,
                isVerified: true
            });
            console.log("👤 Created admin user");
        }

        // Create seller users
        const sellers = [];
        const sellerData = [
            { name: "Kigali Pharmacy", email: "seller1@pharmacy.rw" },
            { name: "Remera Drugstore", email: "seller2@pharmacy.rw" },
            { name: "City Med", email: "seller3@pharmacy.rw" }
        ];

        for (const s of sellerData) {
            let user = await User.findOne({ email: s.email });
            if (!user) {
                user = await User.create({
                    name: s.name,
                    email: s.email,
                    password: await bcrypt.hash("seller123", 10),
                    role: "seller",
                    isActive: true,
                    isVerified: true
                });
            }
            sellers.push(user);

            // Create seller profile
            await SellerProfile.findOneAndUpdate(
                { userId: user._id },
                { userId: user._id, storeName: s.name, status: "active" },
                { upsert: true }
            );
        }
        console.log("🏪 Created 3 seller accounts");

        // Create products
        const categories = ["Pain Relief", "Vitamins", "First Aid", "Skin Care", "Cold & Flu", "Digestive"];

        const productNames = [
            { name: "Paracetamol 500mg", cat: "Pain Relief", price: 1500, desc: "Effective pain relief and fever reducer. Pack of 20 tablets." },
            { name: "Ibuprofen 400mg", cat: "Pain Relief", price: 2000, desc: "Anti-inflammatory pain relief. Pack of 30 tablets." },
            { name: "Aspirin 100mg", cat: "Pain Relief", price: 1200, desc: "Blood thinner and pain relief. Pack of 50 tablets." },
            { name: "Vitamin C 1000mg", cat: "Vitamins", price: 8500, desc: "Immune system booster. 60 effervescent tablets." },
            { name: "Vitamin D3 2000IU", cat: "Vitamins", price: 12000, desc: "Bone health and immunity. 90 softgels." },
            { name: "Multivitamin Complex", cat: "Vitamins", price: 15000, desc: "Complete daily nutrition. 100 tablets." },
            { name: "Omega-3 Fish Oil", cat: "Vitamins", price: 18000, desc: "Heart and brain health. 120 capsules." },
            { name: "Bandage Roll 5cm", cat: "First Aid", price: 800, desc: "Sterile elastic bandage for wounds." },
            { name: "First Aid Kit Complete", cat: "First Aid", price: 25000, desc: "Comprehensive emergency kit with 50+ items." },
            { name: "Antiseptic Solution", cat: "First Aid", price: 3500, desc: "Wound cleaning and disinfection. 250ml bottle." },
            { name: "Sunscreen SPF 50", cat: "Skin Care", price: 9500, desc: "High protection sunscreen. 100ml tube." },
            { name: "Moisturizing Cream", cat: "Skin Care", price: 7500, desc: "Daily hydration for all skin types. 200ml." },
            { name: "Aloe Vera Gel", cat: "Skin Care", price: 4500, desc: "Soothing gel for burns and irritation. 150ml." },
            { name: "Cold & Flu Relief", cat: "Cold & Flu", price: 5500, desc: "Fast-acting cold symptom relief. 24 capsules." },
            { name: "Cough Syrup", cat: "Cold & Flu", price: 4000, desc: "Effective cough suppressant. 200ml bottle." },
            { name: "Nasal Spray", cat: "Cold & Flu", price: 3000, desc: "Decongestion nasal spray. 15ml." },
            { name: "Antacid Tablets", cat: "Digestive", price: 2500, desc: "Fast heartburn relief. 40 chewable tablets." },
            { name: "Probiotic Capsules", cat: "Digestive", price: 22000, desc: "Gut health support. 60 capsules." },
            { name: "Laxative Syrup", cat: "Digestive", price: 3500, desc: "Gentle constipation relief. 150ml." },
            { name: "Electrolyte Powder", cat: "Digestive", price: 5000, desc: "Rehydration salts. 20 sachets." }
        ];

        const products = [];
        for (let i = 0; i < productNames.length; i++) {
            const p = productNames[i];
            const seller = sellers[i % sellers.length];

            products.push({
                name: p.name,
                description: p.desc,
                price: p.price,
                stock: Math.floor(Math.random() * 100) + 10,
                category: p.cat,
                imageUrl: "", // No placeholder images
                sellerId: seller._id
            });
        }

        await Product.insertMany(products);
        console.log(`💊 Created ${products.length} products`);

        console.log("\n✅ Database seeded successfully!");
        console.log("\n📋 Login Credentials:");
        console.log("   Admin: admin@pharmacy.rw / admin123");
        console.log("   Seller: seller1@pharmacy.rw / seller123");

        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
};

seedDatabase();
