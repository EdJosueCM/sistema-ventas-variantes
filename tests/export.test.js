const { createApp, loginAs, request } = require('./helpers');

describe('Exportación de reportes (Premium)', () => {
  test('exporta las ventas en formato CSV', async () => {
    const app = createApp('premium');
    const token = await loginAs(app);
    await request(app).post('/api/sales').set('Authorization', token)
      .send({ customerId: 1, items: [{ productId: 1, quantity: 1 }] });

    const res = await request(app).get('/api/reports/export.csv').set('Authorization', token);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text.split('\n')).toHaveLength(2);
    expect(res.text).toContain('"Teclado x1"');
  });

  test('una variable de entorno puede desactivar la exportación', async () => {
    const app = createApp('premium', { FEATURE_EXPORTACION: 'false' });
    const token = await loginAs(app);
    const res = await request(app).get('/api/reports/export.csv').set('Authorization', token);
    expect(res.status).toBe(404);
  });

  test('la variante premium habilita todas las características opcionales', async () => {
    const res = await request(createApp('premium')).get('/api/config');
    expect(res.body.features).toEqual(expect.arrayContaining(['reportes', 'descuentos', 'exportacion']));
  });
});
