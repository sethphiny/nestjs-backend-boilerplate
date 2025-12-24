import { ModuleMetadata, Type, Provider } from "@nestjs/common";

/**
 * Mail Module Types
 * 
 * Type definitions for the mail module configuration.
 */

type MailUserAuth = {
    user: string;
    pass: string;
}

type TLS = {
    rejectUnauthorized?: boolean | false;
}

type MailTransportConfig = {
    host: string,
    port?: number | 465,
    secure?: boolean | true,
    auth: MailUserAuth,
    tls?: TLS
}

export type MailOptions = {
    transportConfig?: MailTransportConfig
}

export interface MailOptionsFactory {
    createMailOptionsOptions(): Promise<MailOptions> | MailOptions;
}

export interface MailOptionsAsync
    extends Pick<ModuleMetadata, 'imports'> {
    useExisting?: Type<MailOptionsFactory>;
    useClass?: Type<MailOptionsFactory>;
    useFactory?: (
        ...args: any[]
    ) => Promise<MailOptions> | MailOptions;
    inject?: any[];
    extraProviders?: Provider[];
}

export type SendMailArgs<T = object> = {
    from?: string;
    to?: string | Array<string>;
    cc?: string | Array<string>;
    bcc?: string | Array<string>;
    subject: string;
    template?: string;
    context: T;
}

