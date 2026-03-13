const express = require("express");
const {
  listProducts,
  getProduct,
  createProduct,
  addReview
} = require("../controllers/productController");

const router = express.Router();

router.get("/", listProducts);
router.get("/:id", getProduct);
router.post("/", createProduct);
router.post("/:id/reviews", addReview);

module.exports = router;

