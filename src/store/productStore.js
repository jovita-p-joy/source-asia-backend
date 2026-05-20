const { randomUUID } = require('crypto');

const products = {};
const mediaStore = {};

const MAX_URLS = 20;
const MAX_URL_LENGTH = 2048;

function isValidUrl(url) {
  if (typeof url !== 'string') return false;
  if (url.length > MAX_URL_LENGTH) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function createProduct({ name, sku, image_urls = [], video_urls = [] }) {
  const exists = Object.values(products).find(p => p.sku === sku);
  if (exists) return { error: 'conflict', message: `SKU '${sku}' already exists` };

  if (image_urls.length > MAX_URLS || video_urls.length > MAX_URLS) {
    return { error: 'validation', message: `Max ${MAX_URLS} URLs allowed per array` };
  }

  for (const url of [...image_urls, ...video_urls]) {
    if (!isValidUrl(url)) {
      return { error: 'validation', message: `Invalid URL: ${url}` };
    }
  }

  const id = randomUUID();
  const now = new Date().toISOString();

  products[id] = {
    id, name, sku,
    image_count: image_urls.length,
    video_count: video_urls.length,
    thumbnail_url: image_urls[0] || null,
    created_at: now
  };

  mediaStore[id] = { image_urls, video_urls };

  return { success: true, product: { ...products[id], image_urls, video_urls } };
}

function listProducts({ limit = 20, offset = 0 }) {
  limit = Math.min(Number(limit), 100);
  offset = Number(offset);
  const all = Object.values(products);
  const paginated = all.slice(offset, offset + limit);
  return { total: all.length, limit, offset, products: paginated };
}

function getProductById(id) {
  const product = products[id];
  if (!product) return null;
  const media = mediaStore[id] || { image_urls: [], video_urls: [] };
  return { ...product, ...media };
}

function addMedia(id, { image_urls = [], video_urls = [] }) {
  if (!products[id]) return { error: 'not_found', message: 'Product not found' };

  if (image_urls.length === 0 && video_urls.length === 0) {
    return { error: 'validation', message: 'At least one URL is required' };
  }

  if (image_urls.length > MAX_URLS || video_urls.length > MAX_URLS) {
    return { error: 'validation', message: `Max ${MAX_URLS} URLs allowed per array` };
  }

  for (const url of [...image_urls, ...video_urls]) {
    if (!isValidUrl(url)) {
      return { error: 'validation', message: `Invalid URL: ${url}` };
    }
  }

  mediaStore[id].image_urls.push(...image_urls);
  mediaStore[id].video_urls.push(...video_urls);
  products[id].image_count = mediaStore[id].image_urls.length;
  products[id].video_count = mediaStore[id].video_urls.length;
  if (!products[id].thumbnail_url && image_urls.length > 0) {
    products[id].thumbnail_url = image_urls[0];
  }

  return { success: true, product: { ...products[id], ...mediaStore[id] } };
}

module.exports = { createProduct, listProducts, getProductById, addMedia };