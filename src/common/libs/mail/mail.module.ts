import { DynamicModule, Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { MAIL_MODULE_OPTIONS, MAIL_SERVICE_TOKEN } from "./constants";
import { MailOptions } from "./types";
import { MailService } from "./mail.service";
import { MailerModule } from "@nestjs-modules/mailer";
import { join } from "path";

/**
 * Mail Module
 * 
 * This module provides email sending functionality using @nestjs-modules/mailer.
 * 
 * TODO: Configure your email service:
 * 1. Set up SMTP credentials in your .env file
 * 2. Create email templates in the templates/ directory
 * 3. Customize the MailService methods for your use cases
 * 
 * Usage:
 * ```typescript
 * import { MailModule } from './common/libs/mail/mail.module';
 * 
 * @Module({
 *   imports: [
 *     MailModule.forRootAsync(),
 *   ],
 * })
 * export class AppModule {}
 * ```
 */
@Global()
@Module({})
export class MailModule {
    static forRootAsync(): DynamicModule {
        return {
            module: MailModule,
            imports: [
                ConfigModule,
                MailerModule.forRootAsync({
                    imports: [ConfigModule],
                    useFactory: async (configService: ConfigService) => {
                        const mailConfig = configService.get('app.mailConfig');
                        return {
                            transport: {
                                host: mailConfig?.host || 'smtp.gmail.com',
                                port: mailConfig?.port || 465,
                                secure: mailConfig?.secure !== false,
                                auth: {
                                    user: mailConfig?.auth?.user || '',
                                    pass: mailConfig?.auth?.pass || '',
                                },
                                tls: {
                                    rejectUnauthorized: mailConfig?.tls?.rejectUnauthorized || false,
                                },
                            },
                            template: {
                                dir: join(__dirname, './templates'),
                                adapter: new HandlebarsAdapter(),
                                options: {
                                    strict: true,
                                },
                            },
                            options: {
                                partials: {
                                    dir: join(__dirname, './templates/_partials'),
                                    options: {
                                        strict: true,
                                    },
                                },
                            },
                        };
                    },
                    inject: [ConfigService],
                }),
            ],
            providers: [
                {
                    provide: MAIL_MODULE_OPTIONS,
                    useFactory: async (configService: ConfigService) => {
                        const mailConfig = configService.get('app.mailConfig');
                        return {
                            transportConfig: {
                                host: mailConfig?.host || 'smtp.gmail.com',
                                port: mailConfig?.port || 465,
                                secure: mailConfig?.secure !== false,
                                auth: {
                                    user: mailConfig?.auth?.user || '',
                                    pass: mailConfig?.auth?.pass || '',
                                },
                                tls: {
                                    rejectUnauthorized: mailConfig?.tls?.rejectUnauthorized || false,
                                },
                            },
                        };
                    },
                    inject: [ConfigService],
                },
                {
                    provide: MAIL_SERVICE_TOKEN,
                    useClass: MailService
                }
            ],
            exports: [
                {
                    provide: MAIL_SERVICE_TOKEN,
                    useClass: MailService
                }
            ]
        };
    }
}

