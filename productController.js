const Product = require("../models/Product");

function parseNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function escapeRegex(s) {
  return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/products?search=&category=&minPrice=&maxPrice=&inStock=&sort=price_asc|price_desc|name_asc|name_desc|rating_desc&tags=tag1,tag2
async function listProducts(req, res) {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    inStock,
    sort = "name_asc",
    tags
  } = req.query;

  const filter = {};

  if (search) {
    const q = escapeRegex(search);
    filter.$or = [{ name: new RegExp(q, "i") }, { description: new RegExp(q, "i") }];
  }
  if (category) filter.category = category;

  const min = parseNumber(minPrice, undefined);
  const max = parseNumber(maxPrice, undefined);
  if (min !== undefined || max !== undefined) {
    filter.price = {};
    if (min !== undefined) filter.price.$gte = min;
    if (max !== undefined) filter.price.$lte = max;
  }

  if (typeof inStock !== "undefined") {
    filter.inStock = String(inStock).toLowerCase() === "true";
  }

  if (tags) {
    const tagList = String(tags)
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (tagList.length > 0) filter.tags = { $in: tagList };
  }

  let sortSpec = { name: 1 };
  if (sort === "price_asc") sortSpec = { price: 1, name: 1 };
  if (sort === "price_desc") sortSpec = { price: -1, name: 1 };
  if (sort === "name_desc") sortSpec = { name: -1 };
  if (sort === "rating_desc") sortSpec = { "reviews.rating": -1 };

  const products = await Product.find(filter).sort(sortSpec).lean({ virtuals: true });
  return res.json({ items: products });
}

// GET /api/products/:id
async function getProduct(req, res) {
  const product = await Product.findById(req.params.id).lean({ virtuals: true });
  if (!product) return res.status(404).json({ message: "Product not found" });
  return res.json(product);
}

// POST /api/products (admin-lite; for demo purposes)
async function createProduct(req, res) {
  const { name, description, price, imageUrl, category, tags, inStock, stockQty } = req.body || {};
  if (!name || !description || typeof price === "undefined" || !imageUrl || !category) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const product = await Product.create({
    name,
    description,
    price,
    imageUrl,
    category,
    tags: Array.isArray(tags) ? tags : [],
    inStock: typeof inStock === "boolean" ? inStock : true,
    stockQty: typeof stockQty === "number" ? stockQty : 0
  });
  return res.status(201).json(product);
}

// POST /api/products/:id/reviews
async function addReview(req, res) {
  const { name, rating, comment } = req.body || {};
  if (!name || !rating || !comment) {
    return res.status(400).json({ message: "Missing required review fields" });
  }

  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  product.reviews.push({ name, rating, comment });
  await product.save();

  const updated = await Product.findById(req.params.id).lean({ virtuals: true });
  return res.status(201).json(updated);
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  addReview
};

