const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      quantity: Number,
      price: Number
    }
  ]
});

module.exports = mongoose.model("Cart", cartSchema);
