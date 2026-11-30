// Secciones de la interfaz para las características opcionales.
// Solo se muestran si la variante activa las habilita (GET /api/config).
(function () {
  const has = (feature) => state.config && state.config.features.includes(feature);
  const container = document.getElementById('optional-sections');

  function renderDiscountField() {
    if (!has('descuentos') || document.getElementById('discount-code')) return;
    document.getElementById('extra-sale-fields').innerHTML =
      '<input id="discount-code" name="discountCode" placeholder="Código de descuento (BIENVENIDA10)">';
  }

  async function renderReports() {
    if (!has('reportes')) return;
    const r = await api('/api/reports/summary');
    const top = r.topProducts.map((p) => `<li>${esc(p.name)}: ${esc(p.quantity)} u.</li>`).join('') || '<li class="muted">Sin ventas</li>';
    const exportLink = has('exportacion')
      ? '<p><button id="export-btn" type="button">Exportar ventas a CSV</button></p>'
      : '';
    container.innerHTML = `
      <section>
        <h2>Reportes estadísticos</h2>
        <p>Ventas: <b>${r.totalSales}</b> · Ingresos: <b>${money(r.revenue)}</b> · Ticket promedio: <b>${money(r.averageTicket)}</b></p>
        <p>Productos más vendidos:</p><ul>${top}</ul>
        ${exportLink}
      </section>`;

    const btn = document.getElementById('export-btn');
    if (btn) btn.addEventListener('click', exportCsv);
  }

  async function exportCsv() {
    const res = await fetch('/api/reports/export.csv', { headers: { Authorization: `Bearer ${state.token}` } });
    const url = URL.createObjectURL(await res.blob());
    const a = Object.assign(document.createElement('a'), { href: url, download: 'reporte-ventas.csv' });
    a.click();
    URL.revokeObjectURL(url);
  }

  document.addEventListener('data-refreshed', () => {
    renderDiscountField();
    renderReports();
  });
})();
