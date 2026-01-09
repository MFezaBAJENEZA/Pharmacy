const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const { addToCart, getCart } = require("../controllers/cartController");

router.get("/", auth, getCart);
router.post("/", auth, addToCart);

module.exports = router;