import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import * as path from 'path';

config();

const defaultSchema = process.env.DATABASE_SCHEMA || 'public';

async function createSchemaIfNotExists(dataSource: DataSource, schemaName: string) {
  const queryRunner = dataSource.createQueryRunner();
  try {
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
    console.log(`✓ Schema "${schemaName}" ready`);
  } catch (error) {
    console.error(`✗ Failed to create schema "${schemaName}":`, error);
    throw error;
  } finally {
    await queryRunner.release();
  }
}

async function runMigrationsForSchema(
  dataSource: DataSource,
  schemaName: string,
  schemaType: 'default' | 'merchant',
) {
  console.log(`\n📦 Running migrations for schema: ${schemaName}`);

  const queryRunner = dataSource.createQueryRunner();
  try {
    // Set search path to the schema
    await queryRunner.query(`SET search_path TO "${schemaName}", public`);

    // Check if there are pending migrations
    const hasPendingMigrations = await dataSource.showMigrations();

    if (!hasPendingMigrations) {
      console.log(`  ✓ No pending migrations for ${schemaName}`);
      return;
    }

    // Run migrations
    await dataSource.runMigrations({
      transaction: 'all',
    });

    console.log(`  ✓ Migrations completed for ${schemaName}`);
  } catch (error) {
    console.error(`  ✗ Migration failed for ${schemaName}:`, error);
    throw error;
  } finally {
    await queryRunner.release();
  }
}

async function runAllMigrations() {
  console.log('🚀 Starting migration process...\n');

  const dbUrl = process.env.DATABASE_URL;
  const isLocalHost = dbUrl?.includes('localhost') || dbUrl?.includes('127.0.0.1');

  const dataSource = new DataSource({
    type: 'postgres',
    url: dbUrl,
    schema: defaultSchema,
    entities: [path.join(__dirname, '../../src/**/*.schema{.ts,.js}')],
    migrations: [path.join(__dirname, '../../src/database/migrations/**/*{.ts,.js}')],
    synchronize: false,
    ssl: isLocalHost ? false : { rejectUnauthorized: false },
    logging: ['error', 'warn'],
  });

  try {
    await dataSource.initialize();
    console.log('✓ Database connection established\n');

    // Create schemas if they don't exist
    console.log('📋 Creating schemas if needed...');
    console.log('');

    // Run migrations for default schema (merchants table, system tables)
    await runMigrationsForSchema(dataSource, defaultSchema, 'default');

    console.log('\n✅ All migrations completed successfully!');
  } catch (error) {
    console.error('\n❌ Migration process failed:', error);
    process.exit(1);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

// Run if executed directly
if (require.main === module) {
  runAllMigrations().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { runAllMigrations };

