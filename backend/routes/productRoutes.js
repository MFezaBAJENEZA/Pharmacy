const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const productController = require("../controllers/productController");

// PUBLIC
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProductById);

const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads"));
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// SELLER & ADMIN
router.post("/", auth, role("seller"), upload.single("image"), productController.createProduct);
router.put("/:id", auth, role("seller"), upload.single("image"), productController.updateProduct);
router.delete("/:id", auth, role("seller", "admin"), productController.deleteProduct);

module.exports = router;
