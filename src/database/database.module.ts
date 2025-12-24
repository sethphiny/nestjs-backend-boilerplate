import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

/**
 * Database Module
 * 
 * This module configures the database connection using TypeORM.
 * 
 * TODO: Customize the database configuration:
 * - Update entity paths to match your schema location
 * - Configure migrations path
 * - Adjust SSL settings for production
 * - Add connection pooling options if needed
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        return {
          type: 'postgres', // Change to 'mysql', 'sqlite', etc. if needed
          url: configService.get('database.url'),
          // Optional: Use schema configuration for multi-tenant setups
          // schema: configService.get('database.schemaLive'),
          
          // Entity paths - update to match your schema location
          entities: [__dirname + '/../**/*.schema{.ts,.js}'],
          
          // Migrations path
          migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
          
          // WARNING: Set synchronize to false in production!
          // Use migrations instead for production deployments
          synchronize: false,
          
          // SSL configuration for production databases
          ssl: process.env.NODE_ENV === 'production' 
            ? { rejectUnauthorized: false } 
            : false,
          
          // Optional: Enable logging in development
          logging: process.env.NODE_ENV === 'development',
        };
      },
      inject: [ConfigService],
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule { }

