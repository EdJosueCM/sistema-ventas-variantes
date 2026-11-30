// Secciones de la interfaz para las características opcionales.
// Solo se muestran si la variante activa las habilita (GET /api/config).
(function () {
  const has = (feature) => state.config && state.config.features.includes(feature);
  const container = document.getElementById('optional-sections');

  function renderDiscountField() {
    if (!has('descuentos') || document.getElementById('discount-code')) return;
    document.getElementById('extra-sale-fields').innerHTML =
      '<label class="field"><span>Código de descuento</span>'
      + '<input id="discount-code" name="discountCode" placeholder="BIENVENIDA10" autocomplete="off"></label>';
  }

  async function renderReports() {
    if (!has('reportes')) return;
    const r = await api('/api/reports/summary');
    const max = Math.max(1, ...r.topProducts.map((p) => p.quantity));
    const bars = r.topProducts.map((p) => `
        <li title="${esc(p.name)}: ${esc(p.quantity)} unidades">
          <span>${esc(p.name)}</span>
          <span><span class="bar" style="width:${(p.quantity / max) * 100}%"></span></span>
          <span class="bar-value">${esc(p.quantity)}</span>
        </li>`).join('') || '<li class="empty">Todavía no hay ventas para analizar.</li>';
    const exportButton = has('exportacion')
      ? '<button id="export-btn" type="button" class="secondary">Exportar ventas a CSV</button>'
      : '';
    container.innerHTML = `
      <section class="panel reports" aria-labelledby="reports-title">
        <div class="panel-head">
          <h2 id="reports-title">Reportes estadísticos</h2>
          ${exportButton}
        </div>
        <div class="kpis">
          <div class="kpi"><span class="kpi-label">Ventas</span><span class="kpi-value">${r.totalSales}</span></div>
          <div class="kpi"><span class="kpi-label">Ingresos</span><span class="kpi-value">${money(r.revenue)}</span></div>
          <div class="kpi"><span class="kpi-label">Ticket promedio</span><span class="kpi-value">${money(r.averageTicket)}</span></div>
        </div>
        <h3>Productos más vendidos (unidades)</h3>
        <ul class="bars">${bars}</ul>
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
