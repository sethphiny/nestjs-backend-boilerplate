import { ISendMailOptions, MailerService } from "@nestjs-modules/mailer";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SendMailArgs } from "./types";

/**
 * Mail Service (Skeleton)
 * 
 * This service provides methods for sending emails.
 * 
 * TODO: Implement email sending methods based on your needs:
 * 1. Create email templates in templates/ directory
 * 2. Implement methods for different email types (welcome, password reset, etc.)
 * 3. Customize the base template context
 * 
 * Usage:
 * ```typescript
 * import { Inject } from '@nestjs/common';
 * import { MAIL_SERVICE_TOKEN, MailService } from '@/common/libs/mail/mail.service';
 * 
 * constructor(
 *   @Inject(MAIL_SERVICE_TOKEN)
 *   private readonly mailService: MailService,
 * ) {}
 * 
 * async sendWelcomeEmail(userEmail: string, userName: string) {
 *   await this.mailService.sendMail({
 *     to: userEmail,
 *     subject: 'Welcome!',
 *     template: 'welcome',
 *     context: { name: userName },
 *   });
 * }
 * ```
 */
@Injectable()
export class MailService {
    constructor(
        private readonly mailerService: MailerService,
        private readonly configService: ConfigService,
    ) { }

    /**
     * Get sender information
     */
    private hostSender() {
        const mailConfig = this.configService.get('app.mailConfig');
        const senderName = mailConfig?.name || 'Your App Name';
        const senderEmail = mailConfig?.auth?.user || '';
        return `${senderName} ${senderEmail}`;
    }

    /**
     * Base template context available to all email templates
     */
    private baseTemplateContext() {
        const mailConfig = this.configService.get('app.mailConfig');
        return {
            brandName: mailConfig?.name || 'Your App Name',
            logoUrl: mailConfig?.logoUrl || '',
            websiteUrl: mailConfig?.websiteUrl || '',
            supportEmail: mailConfig?.supportEmail || mailConfig?.auth?.user || '',
            year: new Date().getFullYear(),
        };
    }

    /**
     * Send an email internally with merged context
     * 
     * @param mail - Email options
     */
    private async executeSendMail(mail: ISendMailOptions): Promise<void> {
        const mergedContext = {
            ...this.baseTemplateContext(),
            ...(mail.context || {}),
        };

        await this.mailerService.sendMail({ ...mail, context: mergedContext });
    }

    /**
     * Send a generic email
     * 
     * TODO: Implement specific email methods based on your needs
     * Example: sendWelcomeEmail, sendPasswordResetEmail, etc.
     */
    async sendMail(args: SendMailArgs): Promise<void> {
        await this.executeSendMail({
            from: args.from || this.hostSender(),
            to: args.to,
            cc: args.cc,
            bcc: args.bcc,
            subject: args.subject,
            template: args.template,
            context: args.context,
        });
    }
}

