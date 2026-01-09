const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const SellerProfile = require("../models/SellerProfile");
const orderController = require("../controllers/orderController");

// ---------------------------
// GET seller orders (Seller only)
// ---------------------------
router.get("/orders", auth, roleMiddleware("seller"), orderController.getSellerOrders);

// ---------------------------
// GET all sellers (Admin only)
// ---------------------------
router.get("/", auth, roleMiddleware("admin"), async (req, res) => {
  try {
    const sellers = await SellerProfile.find().populate("userId", "name email role");
    res.json(sellers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ---------------------------
// GET seller profile (Seller only)
// ---------------------------
router.get("/me", auth, roleMiddleware("seller"), async (req, res) => {
  try {
    const seller = await SellerProfile.findOne({ userId: req.user.id });
    if (!seller) return res.status(404).json({ message: "Seller profile not found" });
    res.json(seller);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ---------------------------
// CREATE/UPDATE seller profile (Seller only)
// ---------------------------
router.post("/me", auth, roleMiddleware("seller"), async (req, res) => {
  try {
    let seller = await SellerProfile.findOne({ userId: req.user.id });
    if (!seller) {
      // Create new seller profile
      seller = new SellerProfile({
        userId: req.user.id,
        storeName: req.body.storeName,
        phone: req.body.phone
      });
    } else {
      // Update existing profile
      if (req.body.storeName) seller.storeName = req.body.storeName;
      if (req.body.phone) seller.phone = req.body.phone;
    }

    await seller.save();
    res.json(seller);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ---------------------------
// Admin: Approve/Block seller
// ---------------------------
router.put("/status/:sellerId", auth, roleMiddleware("admin"), async (req, res) => {
  try {
    const seller = await SellerProfile.findById(req.params.sellerId);
    if (!seller) return res.status(404).json({ message: "Seller not found" });

    const { status } = req.body;
    if (!["pending", "active", "blocked"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    seller.status = status;
    await seller.save();
    res.json(seller);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
