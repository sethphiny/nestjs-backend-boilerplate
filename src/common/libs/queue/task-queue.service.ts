import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { TASK_QUEUE_NAME, TaskName } from './task-queue.constant';

/**
 * Task Queue Service
 * 
 * Provides methods for dispatching background jobs (producers) 
 * and handles scheduling of repeatable tasks (concurrency-safe crons).
 */
@Injectable()
export class TaskQueueService implements OnModuleInit {
  constructor(
    @InjectQueue(TASK_QUEUE_NAME) private readonly taskQueue: Queue,
  ) {}

  /**
   * Automatically initialize repeatable jobs on module startup
   */
  async onModuleInit() {
    await this.scheduleSystemCleanup();
  }

  /**
   * Schedule a repeatable cleanup job (replaces traditional crons)
   * Coordinated via Redis so it only runs once across all nodes.
   */
  async scheduleSystemCleanup() {
    // Daily at midnight by default: '0 0 * * *'
    const cronExpression = process.env.SYSTEM_CLEANUP_CRON || '0 0 * * *';
    
    try {
      const repeatableJobs = await this.taskQueue.getRepeatableJobs();
      const existing = repeatableJobs.find(job => job.name === TaskName.SYSTEM_CLEANUP);
      
      // If cron pattern changed, remove the old repeatable job configuration
      if (existing && existing.pattern !== cronExpression) {
        await this.taskQueue.removeRepeatableByKey(existing.key);
        console.info(`[Queue] Removed outdated repeatable configuration for: ${TaskName.SYSTEM_CLEANUP}`);
      }

      await this.taskQueue.add(
        TaskName.SYSTEM_CLEANUP,
        { triggeredAt: new Date().toISOString() },
        {
          repeat: { pattern: cronExpression },
          jobId: TaskName.SYSTEM_CLEANUP, // Idempotency identifier
        },
      );
      console.info(`[Queue] Configured repeatable job "${TaskName.SYSTEM_CLEANUP}" | Cron: "${cronExpression}"`);
    } catch (error) {
      console.error(`[Queue] Failed to schedule repeatable job "${TaskName.SYSTEM_CLEANUP}":`, error.message);
    }
  }

  /**
   * Dispatch a sample asynchronous task
   */
  async dispatchSampleTask(userId: string, action: string, metadata?: any) {
    const job = await this.taskQueue.add(TaskName.SAMPLE_TASK, {
      userId,
      action,
      metadata,
      timestamp: new Date().toISOString(),
    });
    console.info(`[Queue] Dispatched job: ${TaskName.SAMPLE_TASK} | Job ID: ${job.id}`);
    return job;
  }

  /**
   * Dispatch a background email sending job
   */
  async dispatchSendEmail(to: string, subject: string, body: string, context?: any) {
    const job = await this.taskQueue.add(
      TaskName.SEND_EMAIL,
      { to, subject, body, context },
      {
        attempts: 5, // Retry up to 5 times for mail delivery
        backoff: {
          type: 'exponential',
          delay: 5000, // Wait 5s, 10s, 20s...
        },
      },
    );
    console.info(`[Queue] Dispatched job: ${TaskName.SEND_EMAIL} | Job ID: ${job.id}`);
    return job;
  }
}
