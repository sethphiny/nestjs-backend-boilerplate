import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject } from '@nestjs/common';
import { TASK_QUEUE_NAME, TaskName } from './task-queue.constant';
import { MAIL_SERVICE_TOKEN } from '@/common/libs/mail/constants';
import { MailService } from '@/common/libs/mail/mail.service';

/**
 * Task Queue Processor
 * 
 * Consumes jobs from the default task queue. 
 * Decorating this with @Processor registers it as a worker.
 */
@Processor(TASK_QUEUE_NAME)
export class TaskQueueProcessor extends WorkerHost {
  constructor(
    @Inject(MAIL_SERVICE_TOKEN)
    private readonly mailService: MailService,
  ) {
    super();
  }

  /**
   * Main entry point for processing jobs
   */
  async process(job: Job<any, any, string>): Promise<any> {
    console.info(`[Worker] Started processing job: ${job.name} (ID: ${job.id})`);
    
    try {
      let result;
      switch (job.name) {
        case TaskName.SAMPLE_TASK:
          result = await this.handleSampleTask(job);
          break;
        case TaskName.SYSTEM_CLEANUP:
          result = await this.handleSystemCleanup(job);
          break;
        case TaskName.SEND_EMAIL:
          result = await this.handleSendEmail(job);
          break;
        default:
          throw new Error(`[Worker] Unknown job name: ${job.name}`);
      }
      
      console.info(`[Worker] Successfully completed job: ${job.name} (ID: ${job.id})`);
      return result;
    } catch (error) {
      console.error(`[Worker] Failed job: ${job.name} (ID: ${job.id}) | Error:`, error.message);
      throw error; // Re-throw so BullMQ handles retries
    }
  }

  /**
   * Handle sample asynchronous task
   */
  private async handleSampleTask(job: Job<any>): Promise<any> {
    const { userId, action, timestamp } = job.data;
    
    // Simulate some CPU/IO work
    await new Promise((resolve) => setTimeout(resolve, 3000));
    
    return {
      processedAt: new Date().toISOString(),
      userId,
      action,
      originalTimestamp: timestamp,
      status: 'success',
    };
  }

  /**
   * Handle repeatable system cleanup job
   */
  private async handleSystemCleanup(job: Job<any>): Promise<any> {
    const { triggeredAt } = job.data;
    console.info(`[Worker] Cleaning up temporary files, cache, and logs... (triggered at ${triggeredAt})`);
    
    // Simulate database and cache cleanup
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    return {
      cleanedAt: new Date().toISOString(),
      status: 'success',
    };
  }

  /**
   * Handle background email sending
   */
  private async handleSendEmail(job: Job<any>): Promise<any> {
    const { to, subject, body, context } = job.data;
    
    console.info(`[Worker] Handing off email job to MailService... (Recipient: ${to})`);
    
    // Call the MailService (this handles SMTP under the hood)
    await this.mailService.sendMail({
      to,
      subject,
      template: 'generic', // Assuming a basic 'generic' template exists
      context: {
        body,
        ...context,
      },
    });
    
    return {
      sentTo: to,
      status: 'sent',
    };
  }
}
