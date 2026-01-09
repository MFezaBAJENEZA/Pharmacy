const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const paymentController = require("../controllers/paymentController");

// Process payment
router.post("/process", auth, paymentController.processPayment);

// Check payment status (e.g. for MoMo)
router.get("/status/:referenceId", auth, paymentController.checkStatus);

module.exports = router;
