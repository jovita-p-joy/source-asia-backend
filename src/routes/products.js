const express = require('express');
const router = express.Router();
const {
  createProduct,
  listProducts,
  getProductById,
  addMedia
} = require('../store/productStore');

// POST /products
router.post('/products', (req, res) => {
  const { name, sku, image_urls = [], video_urls = [] } = req.body;

  // Validate required fields
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'name is required and must be a non-empty string'
    });
  }

  if (!sku || typeof sku !== 'string' || sku.trim() === '') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'sku is required and must be a non-empty string'
    });
  }

  if (!Array.isArray(image_urls) || !Array.isArray(video_urls)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'image_urls and video_urls must be arrays'
    });
  }

  const result = createProduct({ name: name.trim(), sku: sku.trim(), image_urls, video_urls });

  if (result.error === 'conflict') {
    return res.status(409).json({ error: 'Conflict', message: result.message });
  }

  if (result.error === 'validation') {
    return res.status(400).json({ error: 'Bad Request', message: result.message });
  }

  return res.status(201).json(result.product);
});

// GET /products
router.get('/products', (req, res) => {
  const { limit = 20, offset = 0 } = req.query;

  const result = listProducts({ limit, offset });
  return res.status(200).json(result);
});

// GET /products/:id
router.get('/products/:id', (req, res) => {
  const product = getProductById(req.params.id);

  if (!product) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Product with id '${req.params.id}' not found`
    });
  }

  return res.status(200).json(product);
});

// POST /products/:id/media
router.post('/products/:id/media', (req, res) => {
  const { image_urls = [], video_urls = [] } = req.body;

  if (!Array.isArray(image_urls) || !Array.isArray(video_urls)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'image_urls and video_urls must be arrays'
    });
  }

  const result = addMedia(req.params.id, { image_urls, video_urls });

  if (result.error === 'not_found') {
    return res.status(404).json({ error: 'Not Found', message: result.message });
  }

  if (result.error === 'validation') {
    return res.status(400).json({ error: 'Bad Request', message: result.message });
  }

  return res.status(200).json(result.product);
});

module.exports = router;