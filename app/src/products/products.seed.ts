import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

const DEV_PRODUCTS: Array<{
  name: string;
  description: string;
  price: string;
  stock: number;
}> = [
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse with silent clicks',
    price: '29.99',
    stock: 100,
  },
  {
    name: 'Mechanical Keyboard',
    description: 'Compact mechanical keyboard with hot-swap switches',
    price: '119.00',
    stock: 45,
  },
  {
    name: 'USB-C Hub',
    description: '7-in-1 USB-C hub with HDMI and SD card reader',
    price: '49.50',
    stock: 80,
  },
  {
    name: 'Monitor Stand',
    description: 'Adjustable aluminum monitor stand with cable tray',
    price: '64.00',
    stock: 30,
  },
];

@Injectable()
export class ProductsSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ProductsSeedService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (this.config.get<string>('SEED_DEV_DATA') !== 'true') {
      return;
    }

    const existing = await this.productsRepository.count();
    if (existing > 0) {
      this.logger.log(
        `Skipping seed (${existing} product(s) already present)`,
      );
      return;
    }

    const products = this.productsRepository.create(DEV_PRODUCTS);
    await this.productsRepository.save(products);
    this.logger.log(`Seeded ${products.length} products`);
  }
}
