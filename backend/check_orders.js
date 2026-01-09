const mongoose = require("mongoose");
const Order = require("./models/Order");
const User = require("./models/User");
const Product = require("./models/Product");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log("Connected to DB...");
        const orders = await Order.find().populate('userId').populate('items.productId');
        console.log(`Found ${orders.length} orders total.`);

        orders.forEach(o => {
            console.log("------------------------------------------------");
            console.log(`Order ID: ${o._id}`);
            console.log(`User: ${o.userId ? `${o.userId.name} (${o.userId.email}) [${o.userId.role}]` : 'UNKNOWN USER'}`);
            console.log(`User ID: ${o.userId ? o.userId._id : o.userId}`);
            console.log(`Status: ${o.status}`);
            console.log(`Payment: ${o.paymentMethod} - ${o.paymentStatus}`);
            console.log(`Total: ${o.total}`);
            console.log(`Items: ${o.items.length}`);
        });

        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
