// models/Order.js
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
      sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true }
    }
  ],
  total: { type: Number, required: true },
  shippingFee: { type: Number, default: 0 },
  paymentMethod: { type: String, required: true },
  paymentStatus: {
    type: String,
    enum: ["PENDING", "PAID", "FAILED"],
    default: "PENDING"
  },
  shipping: {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, required: true },
    addressLine: { type: String, required: true }
  },
  status: {
    type: String,
    enum: ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"],
    default: "PENDING"
  },
  paymentReference: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
