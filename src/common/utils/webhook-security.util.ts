import { BadRequestException } from '@nestjs/common';

/**
 * Webhook Security Utilities
 * 
 * These utilities help secure webhook endpoints by:
 * - Sanitizing webhook payloads
 * - Validating webhook URLs
 * - Generating unique event IDs for idempotency
 * 
 * TODO: Customize these utilities based on your webhook requirements
 */

/**
 * Sanitize webhook payload to prevent injection attacks
 * 
 * @param payload - Payload to sanitize
 * @param maxSize - Maximum payload size in bytes (default: 1MB)
 * @returns Sanitized payload
 */
export function sanitizeWebhookPayload(payload: any, maxSize: number = 1048576): any {
    if (!payload) {
        return payload;
    }

    // Check payload size
    const payloadString = JSON.stringify(payload);
    const payloadSize = Buffer.byteLength(payloadString, 'utf8');

    if (payloadSize > maxSize) {
        throw new BadRequestException(
            `Webhook payload exceeds maximum size of ${maxSize / 1024 / 1024}MB`,
        );
    }

    // Deep clone to avoid mutating original
    const sanitized = JSON.parse(JSON.stringify(payload));

    // Recursively sanitize strings (remove potential script tags, etc.)
    return sanitizeObject(sanitized);
}

/**
 * Recursively sanitize object values
 */
function sanitizeObject(obj: any): any {
    if (obj === null || obj === undefined) {
        return obj;
    }

    if (typeof obj === 'string') {
        // Remove potential XSS vectors (basic sanitization)
        return obj
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .trim();
    }

    if (Array.isArray(obj)) {
        return obj.map((item) => sanitizeObject(item));
    }

    if (typeof obj === 'object') {
        const sanitized: any = {};
        for (const [key, value] of Object.entries(obj)) {
            // Sanitize keys as well
            const sanitizedKey = key.replace(/[<>]/g, '');
            sanitized[sanitizedKey] = sanitizeObject(value);
        }
        return sanitized;
    }

    return obj;
}

/**
 * Generate unique event ID for webhook idempotency
 * 
 * @returns Unique event ID
 */
export function generateEventId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    return `evt_${timestamp}_${random}`;
}

/**
 * Validate entity ID format (example: UUID validation)
 * 
 * TODO: Customize this based on your ID format requirements
 * 
 * @param id - ID to validate
 * @param entityName - Name of the entity (for error messages)
 * @throws BadRequestException if invalid
 */
export function validateEntityId(id: string, entityName: string = 'Entity'): void {
    if (!id) {
        throw new BadRequestException(`${entityName} ID is required`);
    }

    // UUID v4 format validation
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
        throw new BadRequestException(`Invalid ${entityName} ID format`);
    }
}

