import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { REDIS_URL, REDIS_OPTIONS } from '@/config/redis';

/**
 * Global Queue Module
 * 
 * Configures BullMQ connection settings globally, reusing Redis URL and options.
 */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: () => {
        let connectionOptions: any = {};
        
        try {
          const url = new URL(REDIS_URL);
          connectionOptions = {
            host: url.hostname,
            port: parseInt(url.port, 10) || 6379,
            username: url.username ? decodeURIComponent(url.username) : undefined,
            password: url.password ? decodeURIComponent(url.password) : undefined,
            db: url.pathname && url.pathname !== '/' ? parseInt(url.pathname.substring(1), 10) : 0,
            ...REDIS_OPTIONS,
          };
          
          if (url.protocol === 'rediss:') {
            connectionOptions.tls = {};
          }
        } catch (error) {
          console.error('[QueueModule] Invalid REDIS_URL provided, falling back to localhost options', error.message);
          connectionOptions = {
            host: 'localhost',
            port: 6379,
            ...REDIS_OPTIONS,
          };
        }

        return {
          connection: connectionOptions,
          defaultJobOptions: {
            removeOnComplete: 100, // Keep last 100 completed jobs in Redis
            removeOnFail: 500,     // Keep last 500 failed jobs for debugging
            attempts: 3,           // Retry up to 3 times by default
            backoff: {
              type: 'exponential',
              delay: 1000,         // Wait 1s, then 2s, then 4s...
            },
          },
        };
      },
    }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
