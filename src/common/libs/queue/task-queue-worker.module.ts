import { Module } from '@nestjs/common';
import { TaskQueueProcessor } from './task-queue.processor';
import { TaskQueueModule } from './task-queue.module';

/**
 * Task Queue Worker Module (Consumer/Processor side)
 * 
 * Registers the background processor (worker). 
 * This module is conditionally loaded depending on whether background processing is enabled.
 */
@Module({
  imports: [TaskQueueModule],
  providers: [TaskQueueProcessor],
})
export class TaskQueueWorkerModule {}
