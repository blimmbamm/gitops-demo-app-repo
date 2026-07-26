import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../src/products/product.entity';
import { ProductsService } from '../src/products/products.service';
import {
  startTestPostgres,
  stopTestPostgres,
  type TestPostgres,
} from './helpers/postgres';

describe('ProductsService (integration)', () => {
  let postgres: TestPostgres;
  let service: ProductsService;
  let moduleRef: TestingModule;

  beforeAll(async () => {
    postgres = await startTestPostgres();

    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_HOST,
          port: Number(process.env.DB_PORT),
          username: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME,
          entities: [Product],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Product]),
      ],
      providers: [ProductsService],
    }).compile();

    service = moduleRef.get(ProductsService);
  }, 120000);

  afterAll(async () => {
    await moduleRef?.close();
    await stopTestPostgres(postgres);
  });

  it('persists products and supports full CRUD', async () => {
    const older = await service.create({
      name: 'Older Product',
      price: 10,
      stock: 1,
    });
    // Ensure distinct createdAt ordering
    await new Promise((resolve) => setTimeout(resolve, 20));
    const newer = await service.create({
      name: 'USB-C Hub',
      description: '7-in-1 hub',
      price: 49.5,
      stock: 80,
    });

    expect(newer.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(newer.price).toBe('49.50');
    expect(newer.description).toBe('7-in-1 hub');
    expect(newer.stock).toBe(80);

    const found = await service.findOne(newer.id);
    expect(found.name).toBe('USB-C Hub');
    expect(found.price).toBe('49.50');

    const all = await service.findAll();
    expect(all.map((p) => p.id)).toEqual([newer.id, older.id]);

    const updated = await service.update(newer.id, {
      name: 'USB-C Hub Pro',
      price: 54.99,
      stock: 70,
    });
    expect(updated.name).toBe('USB-C Hub Pro');
    expect(updated.price).toBe('54.99');
    expect(updated.stock).toBe(70);

    await service.remove(newer.id);
    await expect(service.findOne(newer.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    const remaining = await service.findAll();
    expect(remaining.map((p) => p.id)).toEqual([older.id]);
  });

  it('applies create defaults for optional fields', async () => {
    const product = await service.create({
      name: 'Minimal',
      price: 1,
    });

    expect(product.description).toBeNull();
    expect(product.stock).toBe(0);
    expect(product.price).toBe('1.00');
  });
});
