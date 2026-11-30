const { requireAuth } = require('../middleware/requireAuth');

const escape = (value) => `"${String(value).replace(/"/g, '""')}"`;

function toCsv(sales) {
  const header = ['id', 'fecha', 'cliente', 'vendedor', 'productos', 'subtotal', 'total'];
  const rows = sales.map((sale) => [
    sale.id,
    sale.date,
    sale.customerId,
    sale.seller,
    sale.items.map((i) => `${i.name} x${i.quantity}`).join('; '),
    sale.subtotal.toFixed(2),
    sale.total.toFixed(2),
  ]);
  return [header, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}

function register(app, { store }) {
  app.get('/api/reports/export.csv', requireAuth(store), (req, res) => {
    res.type('text/csv');
    res.attachment('reporte-ventas.csv');
    res.send(toCsv(store.sales));
  });
}

module.exports = { register, toCsv };
