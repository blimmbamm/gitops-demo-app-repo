import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let repository: jest.Mocked<
    Pick<Repository<Product>, 'find' | 'findOne' | 'create' | 'save' | 'remove'>
  >;

  const existing: Product = {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Wireless Mouse',
    description: 'Ergonomic',
    price: '29.99',
    stock: 100,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(async () => {
    repository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get(ProductsService);
  });

  describe('findAll', () => {
    it('returns products ordered by createdAt DESC', async () => {
      repository.find.mockResolvedValue([existing]);

      await expect(service.findAll()).resolves.toEqual([existing]);
      expect(repository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('findOne', () => {
    it('returns a product when found', async () => {
      repository.findOne.mockResolvedValue(existing);

      await expect(service.findOne(existing.id)).resolves.toEqual(existing);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: existing.id },
      });
    });

    it('throws NotFoundException when missing', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne(existing.id)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('maps dto fields, formats price, and applies defaults', async () => {
      const created = {
        name: 'USB-C Hub',
        description: null,
        price: '49.50',
        stock: 0,
      } as Product;
      const saved = { ...existing, ...created };

      repository.create.mockReturnValue(created);
      repository.save.mockResolvedValue(saved);

      const result = await service.create({
        name: 'USB-C Hub',
        price: 49.5,
      });

      expect(repository.create).toHaveBeenCalledWith({
        name: 'USB-C Hub',
        description: null,
        price: '49.50',
        stock: 0,
      });
      expect(repository.save).toHaveBeenCalledWith(created);
      expect(result).toEqual(saved);
    });

    it('passes through optional description and stock', async () => {
      const created = {
        name: 'Keyboard',
        description: 'Mechanical',
        price: '119.00',
        stock: 45,
      } as Product;

      repository.create.mockReturnValue(created);
      repository.save.mockResolvedValue({ ...existing, ...created });

      await service.create({
        name: 'Keyboard',
        description: 'Mechanical',
        price: 119,
        stock: 45,
      });

      expect(repository.create).toHaveBeenCalledWith({
        name: 'Keyboard',
        description: 'Mechanical',
        price: '119.00',
        stock: 45,
      });
    });
  });

  describe('update', () => {
    it('updates only provided fields', async () => {
      const product = { ...existing };
      repository.findOne.mockResolvedValue(product);
      repository.save.mockImplementation(async (entity) => entity as Product);

      const result = await service.update(existing.id, {
        name: 'Updated Mouse',
        price: 39.9,
      });

      expect(result.name).toBe('Updated Mouse');
      expect(result.price).toBe('39.90');
      expect(result.description).toBe(existing.description);
      expect(result.stock).toBe(existing.stock);
      expect(repository.save).toHaveBeenCalledWith(product);
    });

    it('throws NotFoundException when product is missing', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(
        service.update(existing.id, { name: 'Nope' }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('removes an existing product', async () => {
      repository.findOne.mockResolvedValue(existing);
      repository.remove.mockResolvedValue(existing);

      await expect(service.remove(existing.id)).resolves.toBeUndefined();
      expect(repository.remove).toHaveBeenCalledWith(existing);
    });

    it('throws NotFoundException when product is missing', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.remove(existing.id)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(repository.remove).not.toHaveBeenCalled();
    });
  });
});
