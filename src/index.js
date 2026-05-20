const express = require('express');
const requestRoutes = require('./routes/requests');
const productRoutes = require('./routes/products');

const app = express();
app.use(express.json());

// Part 1 - Rate limiter routes
app.use('/', requestRoutes);

// Part 2 - Product catalog routes
app.use('/', productRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});