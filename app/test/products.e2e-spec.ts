import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import {
  startTestPostgres,
  stopTestPostgres,
  type TestPostgres,
} from './helpers/postgres';

describe('Products API (e2e)', () => {
  let postgres: TestPostgres;
  let app: INestApplication<App>;

  beforeAll(async () => {
    postgres = await startTestPostgres();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  }, 120000);

  afterAll(async () => {
    await app?.close();
    await stopTestPostgres(postgres);
  });

  it('runs the full CRUD happy path', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/products')
      .send({
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse',
        price: 29.99,
        stock: 100,
      })
      .expect(201);

    const id = createRes.body.id as string;
    expect(id).toBeDefined();
    expect(createRes.body.price).toBe('29.99');

    const listRes = await request(app.getHttpServer())
      .get('/products')
      .expect(200);
    expect(listRes.body.some((p: { id: string }) => p.id === id)).toBe(true);

    await request(app.getHttpServer())
      .get(`/products/${id}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.name).toBe('Wireless Mouse');
      });

    await request(app.getHttpServer())
      .patch(`/products/${id}`)
      .send({ name: 'Wireless Mouse Pro', stock: 90 })
      .expect(200)
      .expect(({ body }) => {
        expect(body.name).toBe('Wireless Mouse Pro');
        expect(body.stock).toBe(90);
        expect(body.price).toBe('29.99');
      });

    await request(app.getHttpServer()).delete(`/products/${id}`).expect(204);

    await request(app.getHttpServer()).get(`/products/${id}`).expect(404);
  });

  it('rejects invalid create payloads with 400', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ name: '', price: -1 })
      .expect(400);
  });

  it('rejects unknown fields with 400', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({
        name: 'Keyboard',
        price: 10,
        unexpected: true,
      })
      .expect(400);
  });

  it('rejects invalid UUID path params with 400', async () => {
    await request(app.getHttpServer()).get('/products/not-a-uuid').expect(400);
  });

  it('returns 404 for unknown product UUID', async () => {
    await request(app.getHttpServer())
      .get('/products/22222222-2222-2222-2222-222222222222')
      .expect(404);
  });
});
