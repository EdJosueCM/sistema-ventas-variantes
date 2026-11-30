const express = require('express');
const { requireAuth } = require('../middleware/requireAuth');

function register(app, { store, pricingRules }) {
  store.discounts = [{ code: 'BIENVENIDA10', percent: 10 }];

  const router = express.Router();
  router.use(requireAuth(store));

  router.get('/', (req, res) => {
    res.json(store.discounts);
  });

  router.post('/', (req, res) => {
    const { code, percent } = req.body || {};
    if (!code || typeof percent !== 'number' || percent <= 0 || percent > 50) {
      return res.status(400).json({ error: 'El descuento debe tener código y un porcentaje entre 1 y 50' });
    }
    const normalized = code.trim().toUpperCase();
    if (store.discounts.some((d) => d.code === normalized)) {
      return res.status(409).json({ error: 'El código de descuento ya existe' });
    }
    const discount = { code: normalized, percent };
    store.discounts.push(discount);
    return res.status(201).json(discount);
  });

  app.use('/api/discounts', router);

  // Regla de precio que el módulo de ventas aplica cuando la venta incluye un código.
  pricingRules.push(({ total, body }) => {
    if (!body.discountCode) return null;
    const discount = store.discounts.find((d) => d.code === String(body.discountCode).toUpperCase());
    if (!discount) return null;
    const amount = (total * discount.percent) / 100;
    return {
      total: total - amount,
      adjustment: { type: 'descuento', code: discount.code, percent: discount.percent, amount: Math.round(amount * 100) / 100 },
    };
  });
}

module.exports = { register };
