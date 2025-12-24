import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// TODO: Import your ActivityLog entity
// import { ActivityLog } from '@/database/schemas/activity-log.schema';
import { ActivityLogService } from './activity-log.service';
import { ActivityLogInterceptor } from '@/common/interceptors/activity-log.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';

/**
 * Activity Log Module
 * 
 * This module provides activity logging functionality.
 * 
 * TODO: 
 * 1. Create an ActivityLog entity/schema
 * 2. Import it in the TypeOrmModule.forFeature array
 * 3. Implement ActivityLogService
 * 4. Configure the interceptor if you want global logging
 */
@Global()   
@Module({
    imports: [
        // TODO: Add your ActivityLog entity
        // TypeOrmModule.forFeature([ActivityLog]),
    ],
    providers: [
        ActivityLogService,
        // TODO: Uncomment to enable global activity logging
        // {
        //     provide: APP_INTERCEPTOR,
        //     useClass: ActivityLogInterceptor,
        // },
    ],
    exports: [ActivityLogService],
})
export class ActivityLogModule { }

