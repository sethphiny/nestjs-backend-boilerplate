import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TASK_QUEUE_NAME } from './task-queue.constant';
import { TaskQueueService } from './task-queue.service';

/**
 * Task Queue Module (Client/Producer side)
 * 
 * Registers the BullMQ queue client so other services can inject and dispatch jobs.
 */
@Global()
@Module({
  imports: [
    BullModule.registerQueue({
      name: TASK_QUEUE_NAME,
    }),
  ],
  providers: [TaskQueueService],
  exports: [BullModule, TaskQueueService],
})
export class TaskQueueModule {}
