import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import {
  startMigratedTestPostgres,
  stopTestPostgres,
  type TestPostgres,
} from './helpers/postgres';

describe('Products API (migration path)', () => {
  let postgres: TestPostgres;
  let app: INestApplication<App>;

  beforeAll(async () => {
    postgres = await startMigratedTestPostgres();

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

  it('runs CRUD against schema applied only via migrations', async () => {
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
});
