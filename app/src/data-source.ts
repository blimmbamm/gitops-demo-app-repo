import { DataSource } from 'typeorm';
import { Product } from './products/product.entity';
import { InitialSchema1754050000000 } from './migrations/1754050000000-InitialSchema';

/**
 * Builds a DataSource from the current DB_* environment variables.
 * Used by the TypeORM CLI and by migration-path tests (after env is set).
 */
export function createAppDataSource(): DataSource {
  return new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [Product],
    migrations: [InitialSchema1754050000000],
    synchronize: false,
  });
}

export default createAppDataSource();
