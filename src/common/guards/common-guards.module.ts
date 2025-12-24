import { Module } from '@nestjs/common';
import { WebhookSecurityGuard } from './webhook-security.guard';

/**
 * Common Guards Module
 * 
 * This module exports guards that can be used across your application.
 * 
 * TODO: Add your custom guards here as you create them
 */
@Module({
    providers: [
        WebhookSecurityGuard,
        // TODO: Add other guards here
    ],
    exports: [
        WebhookSecurityGuard,
        // TODO: Export other guards here
    ],
})
export class CommonGuardsModule {}

