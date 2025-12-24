import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';
import { envConfig } from './config/env';
import { DatabaseModule } from './database/database.module';

/**
 * Main Application Module
 * 
 * This is the root module of your NestJS application.
 * 
 * TODO: Add your business modules here:
 * - Import your API modules (e.g., ApiModule)
 * - Import any shared modules (e.g., MailModule, ActivityLogModule)
 * - Import any feature modules
 * 
 * Example:
 * ```typescript
 * import { ApiModule } from './api/api.module';
 * import { MailModule } from './common/libs/mail/mail.module';
 * 
 * @Module({
 *   imports: [
 *     // ... existing imports
 *     ApiModule,
 *     MailModule.forRootAsync(),
 *   ]
 * })
 * ```
 */
@Module({
  imports: [
    // Global configuration module - loads environment variables
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
    }),
    // Task scheduling module (for cron jobs)
    ScheduleModule.forRoot(),
    // Database module - configure your database connection
    DatabaseModule,
    // TODO: Add your business modules here
    // Example: ApiModule, MailModule, ActivityLogModule, etc.
  ]
})
export class AppModule { }

