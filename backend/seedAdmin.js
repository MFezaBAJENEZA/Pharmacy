const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        const email = "fezabajeneza9@gmail.com";
        const password = "admin123";
        const adminExists = await User.findOne({ email });

        if (adminExists) {
            console.log("Admin user already exists");
            process.exit(0);
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const adminUser = new User({
            name: "Feza Admin",
            email,
            password: hashedPassword,
            role: "admin",
            isActive: true,
            isVerified: true
        });

        await adminUser.save();
        console.log("Admin user created successfully");
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);

        process.exit(0);
    } catch (error) {
        console.error("Error seeding admin:", error);
        process.exit(1);
    }
};

seedAdmin();
