/**
 * Name of the default task queue
 */
export const TASK_QUEUE_NAME = 'default-task-queue';

/**
 * Task/Job names supported by the background worker
 */
export enum TaskName {
  SAMPLE_TASK = 'sample-task',
  SYSTEM_CLEANUP = 'system-cleanup',
  SEND_EMAIL = 'send-email',
}
