const express = require("express");
const {
  createOrder,
  getOrderByNumber,
  updateOrderStatus
} = require("../controllers/orderController");

const router = express.Router();

router.post("/", createOrder);
router.get("/:orderNumber", getOrderByNumber);
router.patch("/:orderNumber/status", updateOrderStatus);

module.exports = router;

