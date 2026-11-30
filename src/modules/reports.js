const express = require('express');
const { requireAuth } = require('../middleware/requireAuth');

const round = (value) => Math.round(value * 100) / 100;

function buildSummary(sales) {
  const revenue = round(sales.reduce((sum, sale) => sum + sale.total, 0));
  const units = {};
  for (const sale of sales) {
    for (const item of sale.items) {
      units[item.name] = (units[item.name] || 0) + item.quantity;
    }
  }
  const topProducts = Object.entries(units)
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return {
    totalSales: sales.length,
    revenue,
    averageTicket: sales.length ? round(revenue / sales.length) : 0,
    topProducts,
  };
}

function register(app, { store }) {
  const router = express.Router();
  router.use(requireAuth(store));

  router.get('/summary', (req, res) => {
    res.json(buildSummary(store.sales));
  });

  app.use('/api/reports', router);
}

module.exports = { register, buildSummary };
