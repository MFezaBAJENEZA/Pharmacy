const momo = require("../utils/momo");
const Order = require("../models/Order");

exports.processPayment = async (req, res) => {
  try {
    const { orderId, paymentMethod, phone } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (paymentMethod === "MoMo") {
      if (!phone) return res.status(400).json({ message: "Phone number required for MoMo" });
      const referenceId = await momo.requestToPay(order.total, phone, order._id.toString());

      // Auto-confirm for Sandbox/Test Mode as requested
      order.paymentReference = referenceId;
      order.paymentStatus = "PAID";
      order.status = "PAID";
      await order.save();

      return res.json({ message: "MoMo payment successful (Sandbox)", referenceId, status: "PAID" });
    } else if (paymentMethod === "Card") {
      const stripe = require("../utils/stripe");

      // Create PaymentIntent
      // Note: Stripe amounts are in cents/smallest unit. 
      // For RWF, it's a zero-decimal currency, but let's assume default behavior for simplicity or use EUR if testing.
      const paymentIntent = await stripe.paymentIntents.create({
        amount: order.total,
        currency: 'rwf', // Assuming RWF
        metadata: { orderId: order._id.toString() },
        description: `Pharmaceutical Order #${order._id}`
      });

      order.paymentReference = paymentIntent.id;
      await order.save();

      return res.json({
        message: "Stripe PaymentIntent created",
        clientSecret: paymentIntent.client_secret
      });
    } else {
      // Placeholder for Card/PayPal
      order.paymentStatus = "PAID";
      order.status = "PAID";
      await order.save();
      return res.json({ message: "Payment successful (Simulated)", status: "PAID" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Payment failed" });
  }
};

exports.checkStatus = async (req, res) => {
  try {
    const { referenceId } = req.params;
    const status = await momo.getPaymentStatus(referenceId);

    // If status is successful, update order
    // MTN Sandbox status can be "SUCCESSFUL" or "PENDING" or "FAILED"
    if (status.status === "SUCCESSFUL") {
      const order = await Order.findOne({ paymentReference: referenceId });
      if (order && order.paymentStatus !== "PAID") {
        order.paymentStatus = "PAID";
        order.status = "PAID";
        await order.save();
      }
    }

    res.json(status);
  } catch (err) {
    res.status(500).json({ message: "Failed to check status" });
  }
};
