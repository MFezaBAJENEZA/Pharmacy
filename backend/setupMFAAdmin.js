const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

dotenv.config();

const setupMFAAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Database Connected");

        // CLEANUP: Remove ALL existing users for "Admin Only" mode
        await User.deleteMany({});
        console.log("🗑️  Cleared all existing users");

        const email = "fezabajeneza9@gmail.com";
        const password = "admin123";
        const hashedPassword = await bcrypt.hash(password, 10);

        // CREATE ADMIN in UNVERIFIED state for testing
        // This allows testing the first-time signup verification or login-MFA verify
        const adminUser = new User({
            name: "Main Admin",
            email,
            password: hashedPassword,
            role: "admin",
            isActive: true,
            isVerified: false, // Set to false to force initial verification test
        });

        await adminUser.save();
        console.log("\n💎 MFA Admin Setup Complete");
        console.log("----------------------------");
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);
        console.log("Status: UNVERIFIED (Ready for OTP Test)");
        console.log("----------------------------");
        console.log("\n👉 ACTION REQUIRED: Go to /login and use these credentials.");
        console.log("   Since isVerified is FALSE, the login will first prompt for verification.");

        process.exit(0);
    } catch (error) {
        console.error("❌ Setup failed:", error);
        process.exit(1);
    }
};

setupMFAAdmin();
