import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';
import * as readline from 'readline';

config();

interface SchemaConfig {
  name: string;
  envVar: string;
  displayName: string;
}

const SCHEMA_CONFIGS: SchemaConfig[] = [
  {
    name: 'sandbox',
    envVar: 'DATABASE_SCHEMA',
    displayName: 'Sandbox Schema',
  },
];

function getSchemaName(schemaKey: string): string {
  const config = SCHEMA_CONFIGS.find(c => c.name === schemaKey);
  if (!config) {
    throw new Error(`Unknown schema: ${schemaKey}`);
  }
  return process.env[config.envVar] || `${schemaKey}_schema`;
}

function parseSchemaArg(schemaArg: string): string[] {
  if (!schemaArg) return [];

  const normalized = schemaArg.toLowerCase().trim();

  if (normalized === 'all') {
    return SCHEMA_CONFIGS.map(c => c.name);
  }

  const schemas = normalized.split(',').map(s => s.trim()).filter(Boolean);

  // Validate schema names
  for (const schema of schemas) {
    if (!SCHEMA_CONFIGS.find(c => c.name === schema)) {
      throw new Error(`Unknown schema: ${schema}. Available schemas: ${SCHEMA_CONFIGS.map(c => c.name).join(', ')}, all`);
    }
  }

  return schemas;
}

function parseCliArgs(): { migrationName: string; schemas: string[] | null } {
  const args = process.argv.slice(2);
  let migrationName = '';
  let schemaArg: string | null = null;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--schema=')) {
      schemaArg = arg.split('=')[1];
    } else if (arg === '--schema' && i + 1 < args.length) {
      schemaArg = args[i + 1];
      i++;
    } else if (!migrationName && !arg.startsWith('--')) {
      migrationName = arg;
    }
  }

  return {
    migrationName,
    schemas: schemaArg ? parseSchemaArg(schemaArg) : null,
  };
}

function createReadlineInterface(): readline.Interface {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

async function promptSchemaSelection(): Promise<string[]> {
  const rl = createReadlineInterface();

  return new Promise((resolve) => {
    console.log('\n📋 Select schema(s) to generate migration for:');
    SCHEMA_CONFIGS.forEach((config, index) => {
      const schemaName = getSchemaName(config.name);
      console.log(`  ${index + 1}. ${config.displayName} (${schemaName})`);
    });
    console.log(`  ${SCHEMA_CONFIGS.length + 1}. All schemas`);
    console.log(`  0. Cancel\n`);

    rl.question('Enter your choice (comma-separated numbers, e.g., 1,2,3): ', (answer) => {
      rl.close();

      const choices = answer
        .split(',')
        .map(c => parseInt(c.trim()))
        .filter(n => !isNaN(n));

      if (choices.length === 0) {
        console.log('❌ No valid selection. Exiting.');
        process.exit(1);
      }

      const selectedSchemas: string[] = [];

      for (const choice of choices) {
        if (choice === 0) {
          console.log('Cancelled.');
          process.exit(0);
        } else if (choice === SCHEMA_CONFIGS.length + 1) {
          // All schemas selected
          resolve(SCHEMA_CONFIGS.map(c => c.name));
          return;
        } else if (choice >= 1 && choice <= SCHEMA_CONFIGS.length) {
          const schemaKey = SCHEMA_CONFIGS[choice - 1].name;
          if (!selectedSchemas.includes(schemaKey)) {
            selectedSchemas.push(schemaKey);
          }
        }
      }

      if (selectedSchemas.length === 0) {
        console.log('❌ No valid schemas selected. Exiting.');
        process.exit(1);
      }

      resolve(selectedSchemas);
    });
  });
}

async function generateMigrationForSchema(
  schemaKey: string,
  entitiesPath: string,
): Promise<{ upQueries: any[]; downQueries: any[] }> {
  const schemaName = getSchemaName(schemaKey);

  const dbUrl = process.env.DATABASE_URL;
  const isLocalHost = dbUrl?.includes('localhost') || dbUrl?.includes('127.0.0.1');

  const dataSource = new DataSource({
    type: 'postgres',
    url: dbUrl,
    schema: schemaName,
    entities: [entitiesPath],
    migrations: [],
    synchronize: false,
    ssl: isLocalHost ? false : { rejectUnauthorized: false },
    logging: ['error', 'warn'],
  });

  try {
    await dataSource.initialize();

    // Generate SQL changes by comparing entities with database schema
    const sqlInMemory = await dataSource.driver.createSchemaBuilder().log();

    return {
      upQueries: sqlInMemory.upQueries || [],
      downQueries: sqlInMemory.downQueries || [],
    };
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

function formatQuery(query: string, isUp: boolean): string {
  let safeQuery = query.trim();

  // Add IF NOT EXISTS to CREATE INDEX statements (for up migrations)
  if (isUp && /^CREATE\s+INDEX/i.test(safeQuery) && !/IF\s+NOT\s+EXISTS/i.test(safeQuery)) {
    safeQuery = safeQuery.replace(/^CREATE\s+INDEX/i, 'CREATE INDEX IF NOT EXISTS');
  }

  // Add IF EXISTS to DROP INDEX statements (for down migrations)
  if (!isUp && /^DROP\s+INDEX/i.test(safeQuery) && !/IF\s+EXISTS/i.test(safeQuery)) {
    safeQuery = safeQuery.replace(/^DROP\s+INDEX/i, 'DROP INDEX IF EXISTS');
  }

  // Escape backticks and dollar signs in the query
  const escapedQuery = safeQuery
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\${/g, '\\${');

  // Handle multi-line queries
  const lines = escapedQuery.split('\n');
  if (lines.length === 1) {
    return `        await queryRunner.query(\`${escapedQuery}\`);`;
  } else {
    // Multi-line query with proper formatting
    const formattedLines = lines.map((line, index) => {
      if (index === 0) {
        return `        await queryRunner.query(\`${line}`;
      } else if (index === lines.length - 1) {
        return `        ${line}\`);`;
      } else {
        return `        ${line}`;
      }
    });
    return formattedLines.join('\n');
  }
}

/**
 * Extract table names from CREATE TABLE and ALTER TABLE queries
 */
function extractTableNamesFromQueries(queries: any[]): Set<string> {
  const tableNames = new Set<string>();

  for (const query of queries) {
    const queryStr = query.query || '';

    // Match CREATE TABLE "schema"."table_name" or CREATE TABLE table_name
    let match = queryStr.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:["']?(\w+)["']?\.)?["']?(\w+)["']?/i);
    if (match) {
      const tableName = match[2] || match[1];
      if (tableName) {
        tableNames.add(tableName.toLowerCase());
      }
    }

    // Match ALTER TABLE "schema"."table_name" or ALTER TABLE table_name
    match = queryStr.match(/ALTER\s+TABLE\s+(?:["']?(\w+)["']?\.)?["']?(\w+)["']?/i);
    if (match) {
      const tableName = match[2] || match[1];
      if (tableName) {
        tableNames.add(tableName.toLowerCase());
      }
    }

    // Match DROP TABLE "schema"."table_name" or DROP TABLE table_name
    match = queryStr.match(/DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:["']?(\w+)["']?\.)?["']?(\w+)["']?/i);
    if (match) {
      const tableName = match[2] || match[1];
      if (tableName) {
        tableNames.add(tableName.toLowerCase());
      }
    }
  }

  return tableNames;
}

/**
 * Note: Cross-schema foreign key constraints for Merchants references are no longer generated
 * since relationship mappings have been removed from schemas. Merchant references are now
 * handled at the application level using SchemaQueryService utility methods.
 */

async function generateMigration() {
  const { migrationName, schemas: cliSchemas } = parseCliArgs();

  if (!migrationName) {
    console.error('❌ Error: Migration name is required');
    console.log('\nUsage:');
    console.log('  pnpm migration:generate <MigrationName> [--schema=<schemas>]');
    console.log('\nExamples:');
    console.log('  pnpm migration:generate AddUserTable');
    console.log('  pnpm migration:generate AddUserTable --schema=test');
    console.log('  pnpm migration:generate AddUserTable --schema=test,live');
    console.log('  pnpm migration:generate AddUserTable --schema=all');
    console.log('\nAvailable schemas: test, live, all');
    process.exit(1);
  }

  // Validate migration name (alphanumeric and underscores only)
  if (!/^[A-Za-z0-9_]+$/.test(migrationName)) {
    console.error('❌ Error: Migration name can only contain letters, numbers, and underscores');
    process.exit(1);
  }

  // Determine which schemas to use
  let selectedSchemas: string[];
  if (cliSchemas && cliSchemas.length > 0) {
    selectedSchemas = cliSchemas;
    console.log(`🚀 Generating migration: ${migrationName}`);
    console.log(`📋 Selected schemas: ${selectedSchemas.map(s => getSchemaName(s)).join(', ')}\n`);
  } else {
    selectedSchemas = await promptSchemaSelection();
    console.log(`\n🚀 Generating migration: ${migrationName}`);
    console.log(`📋 Selected schemas: ${selectedSchemas.map(s => getSchemaName(s)).join(', ')}\n`);
  }

  try {
    // Get the migrations directory
    const migrationsPath = path.resolve(__dirname, '../../src/database/migrations');
    const entitiesPath = path.resolve(__dirname, '../../src/**/*.schema{.ts,.js}');

    // Ensure migrations directory exists
    if (!fs.existsSync(migrationsPath)) {
      fs.mkdirSync(migrationsPath, { recursive: true });
    }

    // Generate migrations for each selected schema
    const schemaResults: Record<string, { upQueries: any[]; downQueries: any[] }> = {};
    let totalUpQueries = 0;
    let totalDownQueries = 0;

    for (const schemaKey of selectedSchemas) {
      const schemaName = getSchemaName(schemaKey);
      console.log(`🔍 Analyzing schema: ${schemaName}...`);

      try {
        const result = await generateMigrationForSchema(schemaKey, entitiesPath);
        schemaResults[schemaKey] = result;
        totalUpQueries += result.upQueries.length;
        totalDownQueries += result.downQueries.length;

        if (result.upQueries.length > 0 || result.downQueries.length > 0) {
          console.log(`  ✓ Found ${result.upQueries.length} up query/queries, ${result.downQueries.length} down query/queries`);
        } else {
          console.log(`  ⚠️  No changes detected`);
        }
      } catch (error) {
        console.error(`  ❌ Failed to analyze schema ${schemaName}:`, error instanceof Error ? error.message : error);
        throw error;
      }
    }

    console.log('');

    // Check if there are any changes across all schemas
    if (totalUpQueries === 0 && totalDownQueries === 0) {
      console.log('⚠️  No changes detected in any schema. Migration file not created.');
      console.log('   This usually means your entities are already in sync with the database.\n');
      return;
    }

    // Generate the migration file content
    const timestamp = Date.now();
    const migrationFileName = `${timestamp}-${migrationName}`;
    const migrationFilePath = path.join(migrationsPath, `${migrationFileName}.ts`);

    // Build up and down queries with schema sections
    const upQueriesBySchema: string[] = [];
    const downQueriesBySchema: string[] = [];

    for (const schemaKey of selectedSchemas) {
      const schemaName = getSchemaName(schemaKey);
      const result = schemaResults[schemaKey];

      if (result.upQueries.length > 0 || result.downQueries.length > 0) {
        // Add schema comment and SET search_path
        const schemaDisplayName = SCHEMA_CONFIGS.find(c => c.name === schemaKey)?.displayName || schemaKey;

        if (result.upQueries.length > 0) {
          upQueriesBySchema.push(`        // Schema: ${schemaDisplayName} (${schemaName})`);
          upQueriesBySchema.push(`        await queryRunner.query(\`SET search_path TO "${schemaName}", public\`);`);
          upQueriesBySchema.push('');
          upQueriesBySchema.push(
            ...result.upQueries.map(q => formatQuery(q.query, true))
          );
          upQueriesBySchema.push('');
        }

        if (result.downQueries.length > 0) {
          downQueriesBySchema.push(`        // Schema: ${schemaDisplayName} (${schemaName})`);
          downQueriesBySchema.push(`        await queryRunner.query(\`SET search_path TO "${schemaName}", public\`);`);
          downQueriesBySchema.push('');
          downQueriesBySchema.push(
            ...result.downQueries.map(q => formatQuery(q.query, false))
          );
          downQueriesBySchema.push('');
        }
      }
    }

    // Remove trailing empty lines
    if (upQueriesBySchema.length > 0 && upQueriesBySchema[upQueriesBySchema.length - 1] === '') {
      upQueriesBySchema.pop();
    }
    if (downQueriesBySchema.length > 0 && downQueriesBySchema[downQueriesBySchema.length - 1] === '') {
      downQueriesBySchema.pop();
    }

    const upQueriesFormatted = upQueriesBySchema.length > 0
      ? upQueriesBySchema.join('\n\n')
      : '        // No up queries';

    const downQueriesFormatted = downQueriesBySchema.length > 0
      ? downQueriesBySchema.join('\n\n')
      : '        // No down queries';

    const migrationContent = `import { MigrationInterface, QueryRunner } from 'typeorm';

export class ${migrationName}${timestamp} implements MigrationInterface {
    name = '${migrationName}${timestamp}'

    public async up(queryRunner: QueryRunner): Promise<void> {
${upQueriesFormatted}
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
${downQueriesFormatted}
    }
}
`;

    // Write the migration file
    fs.writeFileSync(migrationFilePath, migrationContent, 'utf8');

    console.log(`✅ Migration generated successfully!`);
    console.log(`   File: ${migrationFilePath}`);
    console.log(`   Schemas: ${selectedSchemas.map(s => getSchemaName(s)).join(', ')}`);
    console.log(`   Changes: ${totalUpQueries} up query/queries, ${totalDownQueries} down query/queries\n`);

  } catch (error) {
    console.error('\n❌ Failed to generate migration');
    if (error instanceof Error) {
      console.error('   Error:', error.message);
      if (error.stack) {
        console.error('\n   Stack trace:', error.stack);
      }
    }
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  generateMigration().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { generateMigration };
