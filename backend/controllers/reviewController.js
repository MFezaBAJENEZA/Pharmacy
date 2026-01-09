const Review = require("../models/Review");
const Order = require("../models/Order");

// Get all reviews (admin/global)
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("userId", "name email")
      .populate("productId", "name price");
    res.json(reviews);
  } catch (error) {
    console.error("Get All Reviews Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get reviews for a specific product
exports.getReviewById = async (req, res) => {
  try {
    // Note: Parameter 'id' here is expected to be the Product ID from frontend
    const reviews = await Review.find({ productId: req.params.id })
      .populate("userId", "name email")
      .populate("productId", "name price");
    res.json(reviews);
  } catch (error) {
    console.error("Get Product Reviews Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Create a new review (authenticated + purchase verified)
exports.createReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    if (!productId || !rating)
      return res.status(400).json({ message: "Product and rating are required" });

    // VERIFY PURCHASE: Check if user has an order containing this product
    const order = await Order.findOne({
      userId: req.user.id,
      "items.productId": productId,
      status: { $in: ["PAID", "SHIPPED", "DELIVERED"] }
    });

    if (!order) {
      return res.status(403).json({ message: "You can only review products you have purchased." });
    }

    const review = await Review.create({
      userId: req.user.id,
      productId,
      rating,
      comment,
    });

    res.status(201).json(review);
  } catch (error) {
    console.error("Create Review Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete a review (authenticated, only owner)
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    if (review.userId.toString() !== req.user.id)
      return res.status(403).json({ message: "Unauthorized" });

    await review.remove();
    res.json({ message: "Review deleted" });
  } catch (error) {
    console.error("Delete Review Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
