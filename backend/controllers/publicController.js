const User = require("../models/User");
const SellerProfile = require("../models/SellerProfile");
const Order = require("../models/Order");

exports.getPublicStats = async (req, res) => {
    try {
        // 1. Patients Served (Count of users with role 'customer')
        const patientsCount = await User.countDocuments({ role: 'customer' });

        // 2. Verified Sellers (Count of active seller profiles)
        const sellersCount = await SellerProfile.countDocuments({ status: 'active' });

        // 3. Trust Index (Calculated or semi-dynamic)
        // Let's base it on delivered orders. 
        const deliveredOrders = await Order.countDocuments({ status: 'DELIVERED' });

        // Base rating 4.5, goes up with more orders, max 4.9
        let trustIndex = 4.5 + (deliveredOrders * 0.01);
        if (trustIndex > 4.9) trustIndex = 4.9;

        res.json({
            patientsServed: patientsCount > 1000 ? `${(patientsCount / 1000).toFixed(1)}k+` : `${patientsCount}+`,
            verifiedSellers: `${sellersCount}+`,
            trustIndex: `${trustIndex.toFixed(1)}/5`
        });
    } catch (error) {
        console.error("Error fetching public stats:", error);
        res.status(500).json({ message: "Server error" });
    }
};
