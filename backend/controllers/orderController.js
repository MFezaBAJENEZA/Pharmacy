const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

exports.createOrder = async (req, res) => {
  try {
    const { shipping, paymentMethod, items: frontendItems } = req.body;

    let orderItems = [];

    // If items are provided in the body (frontend-driven cart)
    if (frontendItems && frontendItems.length > 0) {
      for (const item of frontendItems) {
        const product = await Product.findById(item._id || item.productId);
        if (product) {
          orderItems.push({
            productId: product._id,
            sellerId: product.sellerId,
            quantity: item.quantity,
            price: product.price
          });
        }
      }
    } else {
      // Fallback to database cart (legacy/session-driven cart)
      const cart = await Cart.findOne({ userId: req.user.id }).populate("items.productId");
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }
      orderItems = cart.items.map(item => ({
        productId: item.productId._id,
        sellerId: item.productId.sellerId,
        quantity: item.quantity,
        price: item.productId.price
      }));

      // Clear cart after order creation if using DB cart
      cart.items = [];
      await cart.save();
    }

    if (orderItems.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const subtotal = orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const shippingFee = 2000;
    const total = subtotal + shippingFee;

    const order = await Order.create({
      userId: req.user.id,
      items: orderItems,
      total,
      shippingFee,
      paymentMethod,
      shipping,
      status: "PENDING"
    });

    res.status(201).json(order);
  } catch (error) {
    console.error("Create Order Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).populate("items.productId");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("userId", "name email").populate("items.productId");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ "items.sellerId": req.user.id })
      .populate("userId", "name email")
      .populate("items.productId");

    // Transform orders to only include items belonging to this seller and adjust totals
    const sellerOrders = orders.map(order => {
      const orderObj = order.toObject();
      const sellerItems = orderObj.items.filter(item =>
        item.sellerId.toString() === req.user.id ||
        (item.productId && item.productId.sellerId && item.productId.sellerId.toString() === req.user.id)
      );

      const sellerTotal = sellerItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

      return {
        ...orderObj,
        items: sellerItems,
        total: sellerTotal
      };
    });

    res.json(sellerOrders);
  } catch (error) {
    console.error("Get Seller Orders Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
