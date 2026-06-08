import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';
import { envConfig } from './config/env';
import { DatabaseModule } from './database/database.module';
import { MailModule } from './common/libs/mail/mail.module';
import { QueueModule } from './common/libs/queue/queue.module';
import { TaskQueueModule } from './common/libs/queue/task-queue.module';
import { TaskQueueWorkerModule } from './common/libs/queue/task-queue-worker.module';

const processType = process.env.PROCESS_TYPE || 'all';

const imports = [
  // Global configuration module - loads environment variables
  ConfigModule.forRoot({
    isGlobal: true,
    load: [envConfig],
  }),
  // Task scheduling module (for standard local crons)
  ScheduleModule.forRoot(),
  // Database module - configure your database connection
  DatabaseModule,
  // Mail module (Global)
  MailModule.forRootAsync(),
  // Global queue module (BullMQ configuration)
  QueueModule,
  // Task Queue Module (Client/Producers)
  TaskQueueModule,
];

// If processType is 'all' or 'worker', bootstrap background worker processors
if (processType === 'all' || processType === 'worker') {
  imports.push(TaskQueueWorkerModule);
}

/**
 * Main Application Module
 * 
 * Supports dynamic configuration based on PROCESS_TYPE (web, worker, all)
 */
@Module({
  imports,
})
export class AppModule { }

