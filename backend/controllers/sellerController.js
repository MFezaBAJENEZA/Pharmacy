const SellerProfile = require("../models/sellerprofile");
const Order = require("../models/Order");

exports.getProfile = async (req, res) => {
  try {
    const profile = await SellerProfile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    let profile = await SellerProfile.findOne({ userId: req.user.id });
    if (!profile) {
      profile = new SellerProfile({ userId: req.user.id, ...req.body });
    } else {
      Object.assign(profile, req.body);
    }
    await profile.save();
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ "items.sellerId": req.user.id })
      .populate("userId", "name email")
      .populate("items.productId");

    // Filter items to only show those belonging to this seller
    const filteredOrders = orders.map(order => {
      const orderObj = order.toObject();
      orderObj.items = orderObj.items.filter(item =>
        item.sellerId.toString() === req.user.id.toString() ||
        (item.productId && item.productId.sellerId && item.productId.sellerId.toString() === req.user.id.toString())
      );
      return orderObj;
    });

    res.json(filteredOrders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllSellers = async (req, res) => {
  try {
    const sellers = await SellerProfile.find().populate("userId", "name email");
    res.json(sellers);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
