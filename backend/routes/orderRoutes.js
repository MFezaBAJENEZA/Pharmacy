const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const orderController = require("../controllers/orderController");

// CREATE ORDER - customer
router.post("/", auth, role("customer"), orderController.createOrder);

// GET MY ORDERS - customer
router.get("/me", auth, role("customer"), orderController.getMyOrders);

// GET ALL ORDERS - admin
router.get("/", auth, role("admin"), orderController.getAllOrders);

// UPDATE ORDER STATUS - admin
router.put("/status/:id", auth, role("admin"), orderController.updateOrderStatus);

module.exports = router;
