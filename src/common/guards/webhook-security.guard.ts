import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Webhook Security Guard
 * 
 * Validates webhook URLs to prevent SSRF (Server-Side Request Forgery) attacks.
 * Ensures webhook URLs:
 * - Use HTTPS (in production)
 * - Don't point to private/internal IP addresses
 * - Have valid format
 * 
 * Usage:
 * ```typescript
 * import { UseGuards } from '@nestjs/common';
 * import { WebhookSecurityGuard } from '@/common/guards/webhook-security.guard';
 * 
 * @Post('webhook')
 * @UseGuards(WebhookSecurityGuard)
 * createWebhook(@Body() dto: CreateWebhookDto) {
 *   // Guard validates dto.url automatically
 * }
 * ```
 */
@Injectable()
export class WebhookSecurityGuard implements CanActivate {
    private readonly ALLOWED_PROTOCOLS = ['https:'];
    private readonly BLOCKED_IP_RANGES = [
        /^10\./,
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
        /^192\.168\./,
        /^127\./,
        /^169\.254\./,
        /^::1$/,
        /^fc00:/,
        /^fe80:/,
    ];

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        const url = request.body?.url || request.query?.url;

        if (!url) {
            return true; // Let validation pipes handle missing URL
        }

        this.validateWebhookUrl(url);
        return true;
    }

    /**
     * Validate webhook URL for security
     * 
     * @param url - Webhook URL to validate
     * @throws BadRequestException if URL is invalid or insecure
     */
    validateWebhookUrl(url: string): void {
        try {
            const urlObj = new URL(url);

            // Check protocol (HTTPS only, except localhost for development)
            const allowHttp = process.env.WEBHOOK_ALLOW_HTTP === 'true';
            if (!allowHttp && !this.ALLOWED_PROTOCOLS.includes(urlObj.protocol)) {
                throw new BadRequestException(
                    'Webhook URLs must use HTTPS protocol. HTTP is only allowed in development mode.',
                );
            }

            // Allow localhost in development
            if (urlObj.hostname === 'localhost' || urlObj.hostname === '127.0.0.1') {
                if (process.env.NODE_ENV === 'production') {
                    throw new BadRequestException('Localhost URLs are not allowed in production');
                }
                return; // Allow localhost in development
            }

            // Check for SSRF vulnerabilities - block private IP ranges
            const hostname = urlObj.hostname.toLowerCase();
            for (const pattern of this.BLOCKED_IP_RANGES) {
                if (pattern.test(hostname)) {
                    throw new BadRequestException(
                        'Webhook URLs cannot point to private or internal IP addresses',
                    );
                }
            }

            // Validate URL format
            if (!urlObj.hostname || !urlObj.hostname.includes('.')) {
                throw new BadRequestException('Invalid webhook URL format');
            }
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('Invalid webhook URL format');
        }
    }

    /**
     * Check if URL is safe (for testing endpoint)
     * 
     * @param url - URL to check
     * @returns Object with isValid and reason
     */
    checkUrlSafety(url: string): { isValid: boolean; reason?: string } {
        try {
            this.validateWebhookUrl(url);
            return { isValid: true };
        } catch (error) {
            return {
                isValid: false,
                reason: error instanceof BadRequestException ? error.message : 'Invalid URL',
            };
        }
    }
}

