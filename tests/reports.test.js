const { createApp, loginAs, request } = require('./helpers');

describe('Reportes estadísticos (Premium)', () => {
  test('genera el resumen de ventas', async () => {
    const app = createApp('premium');
    const token = await loginAs(app);
    const sell = (items) => request(app).post('/api/sales').set('Authorization', token).send({ customerId: 1, items });
    await sell([{ productId: 1, quantity: 2 }]);
    await sell([{ productId: 2, quantity: 4 }]);

    const res = await request(app).get('/api/reports/summary').set('Authorization', token);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ totalSales: 2, revenue: 100, averageTicket: 50 });
    expect(res.body.topProducts[0]).toEqual({ name: 'Mouse', quantity: 4 });
  });

  test('requiere sesión iniciada', async () => {
    const res = await request(createApp('premium')).get('/api/reports/summary');
    expect(res.status).toBe(401);
  });
});
