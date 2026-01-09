const mongoose = require("mongoose");

const sellerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    storeName: { type: String, required: true },
    phone: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "active", "blocked"],
      default: "pending"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("SellerProfile", sellerProfileSchema);
