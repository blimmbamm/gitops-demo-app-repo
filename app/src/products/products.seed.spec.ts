import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { ProductsSeedService } from './products.seed';

describe('ProductsSeedService', () => {
  let seedService: ProductsSeedService;
  let config: { get: jest.Mock };
  let repository: jest.Mocked<
    Pick<Repository<Product>, 'count' | 'create' | 'save'>
  >;

  beforeEach(async () => {
    config = { get: jest.fn() };
    repository = {
      count: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsSeedService,
        { provide: ConfigService, useValue: config },
        { provide: getRepositoryToken(Product), useValue: repository },
      ],
    }).compile();

    seedService = module.get(ProductsSeedService);
  });

  it('does nothing when SEED_DEV_DATA is not true', async () => {
    config.get.mockReturnValue('false');

    await seedService.onApplicationBootstrap();

    expect(repository.count).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('skips seeding when products already exist', async () => {
    config.get.mockReturnValue('true');
    repository.count.mockResolvedValue(3);

    await seedService.onApplicationBootstrap();

    expect(repository.create).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('inserts sample products when the table is empty', async () => {
    config.get.mockReturnValue('true');
    repository.count.mockResolvedValue(0);
    const created = [{ name: 'Wireless Mouse' }] as Product[];
    repository.create.mockReturnValue(created as never);
    repository.save.mockResolvedValue(created as never);

    await seedService.onApplicationBootstrap();

    expect(repository.create).toHaveBeenCalled();
    expect(repository.save).toHaveBeenCalledWith(created);
  });
});
