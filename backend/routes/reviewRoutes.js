const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const reviewController = require("../controllers/reviewController");

// Public routes
router.get("/", reviewController.getAllReviews);   // <--- function igomba kuba iriho
router.get("/:id", reviewController.getReviewById);

// Authenticated routes
router.post("/", auth, reviewController.createReview);
router.delete("/:id", auth, reviewController.deleteReview);

module.exports = router;
