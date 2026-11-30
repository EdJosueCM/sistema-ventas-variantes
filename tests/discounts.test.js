const { createApp, loginAs, request } = require('./helpers');

const saleWithCode = { customerId: 1, items: [{ productId: 3, quantity: 1 }], discountCode: 'bienvenida10' };

describe('Gestión de descuentos (Premium)', () => {
  test('aplica un código de descuento al total de la venta', async () => {
    const app = createApp('premium');
    const token = await loginAs(app);
    const res = await request(app).post('/api/sales').set('Authorization', token).send(saleWithCode);

    expect(res.body.subtotal).toBe(180);
    expect(res.body.total).toBe(162);
    expect(res.body.adjustments[0]).toMatchObject({ code: 'BIENVENIDA10', amount: 18 });
  });

  test('registra nuevos descuentos y valida el porcentaje', async () => {
    const app = createApp('premium');
    const token = await loginAs(app);

    const ok = await request(app).post('/api/discounts').set('Authorization', token).send({ code: 'navidad', percent: 20 });
    expect(ok.status).toBe(201);
    expect(ok.body.code).toBe('NAVIDAD');

    const invalid = await request(app).post('/api/discounts').set('Authorization', token).send({ code: 'TODO', percent: 90 });
    expect(invalid.status).toBe(400);
  });

  test('la variante básica ignora los códigos de descuento', async () => {
    const app = createApp('basica');
    const token = await loginAs(app);
    const res = await request(app).post('/api/sales').set('Authorization', token).send(saleWithCode);
    expect(res.body.total).toBe(180);
  });
});
