const crypto = require("crypto");
const Order = require("../models/Order");

function makeOrderNumber() {
  // Short, human-friendly: e.g. LS-20260313-8F2A1C
  const date = new Date();
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `LS-${y}${m}${d}-${rand}`;
}

// POST /api/orders
async function createOrder(req, res) {
  const { items, customer, shipping } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Order items are required" });
  }
  if (!customer || !customer.name || !customer.email || !customer.address) {
    return res.status(400).json({ message: "Customer name/email/address are required" });
  }

  const normalizedItems = items.map((it) => ({
    productId: it.productId,
    name: it.name,
    price: Number(it.price),
    qty: Number(it.qty),
    imageUrl: it.imageUrl
  }));

  const subtotal = normalizedItems.reduce((sum, it) => sum + it.price * it.qty, 0);
  const shippingCost = typeof shipping === "number" ? shipping : 0;
  const total = subtotal + shippingCost;

  const order = await Order.create({
    orderNumber: makeOrderNumber(),
    items: normalizedItems,
    subtotal,
    shipping: shippingCost,
    total,
    customer,
    status: "PLACED",
    statusHistory: [{ status: "PLACED", note: "Order placed" }]
  });

  return res.status(201).json(order);
}

// GET /api/orders/:orderNumber
async function getOrderByNumber(req, res) {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber }).lean();
  if (!order) return res.status(404).json({ message: "Order not found" });
  return res.json(order);
}

// PATCH /api/orders/:orderNumber/status  { status, note }
async function updateOrderStatus(req, res) {
  const { status, note } = req.body || {};
  if (!status) return res.status(400).json({ message: "Status is required" });

  const order = await Order.findOne({ orderNumber: req.params.orderNumber });
  if (!order) return res.status(404).json({ message: "Order not found" });

  order.status = status;
  order.statusHistory.push({ status, note });
  await order.save();

  return res.json(order);
}

module.exports = {
  createOrder,
  getOrderByNumber,
  updateOrderStatus
};

