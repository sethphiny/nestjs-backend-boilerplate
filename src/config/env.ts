/**
 * Environment Configuration
 * 
 * This file defines the structure of your application's environment configuration.
 * All environment variables should be loaded here and validated.
 * 
 * TODO: Customize this configuration based on your application's needs:
 * - Add database configuration
 * - Add third-party service API keys
 * - Add mail service configuration
 * - Add any other environment-specific settings
 * 
 * IMPORTANT: Never commit actual secrets or API keys to version control.
 * Always use environment variables and provide a .env.example file.
 */
export const envConfig = () => ({
  // Server configuration
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database configuration
  // TODO: Configure your database connection
  database: {
    url: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/dbname',
    // Optional: Schema configuration for multi-tenant or environment-based schemas
    // schemaTest: process.env.DATABASE_SCHEMA_TEST || 'test',
    // schemaLive: process.env.DATABASE_SCHEMA_LIVE || 'live',
    sync: {
      // WARNING: Set to false in production! Only use synchronize in development.
      cleanupOrphanedData: process.env.DATABASE_SYNC_CLEANUP_ORPHANED_DATA === 'true' || false,
    },
  },
  
  // Process type: 'all' (web + workers), 'web' (API only), or 'worker' (standalone background worker)
  processType: process.env.PROCESS_TYPE || 'all',

  // Queue configurations
  queue: {
    concurrency: parseInt(process.env.QUEUE_CONCURRENCY, 10) || 5,
  },
  
  // Application configuration
  app: {
    name: process.env.APP_NAME || 'nestjs-app',
    version: process.env.APP_VERSION || '1.0.0',
    
    // JWT configuration
    jwt: {
      secret: process.env.JWT_SECRET || 'YOUR_JWT_SECRET_CHANGE_IN_PRODUCTION',
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
    
    // Mail service configuration
    // TODO: Configure your mail service (SMTP, SendGrid, etc.)
    mailConfig: {
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.MAIL_PORT, 10) || 465,
      secure: process.env.MAIL_SECURE === 'true' || true,
      auth: {
        user: process.env.MAIL_USER || '',
        pass: process.env.MAIL_PASS || '',
      },
      name: process.env.MAIL_NAME || 'Your App Name',
      logoUrl: process.env.MAIL_LOGO_URL || '',
      supportEmail: process.env.MAIL_SUPPORT_EMAIL || process.env.MAIL_USER || '',
      websiteUrl: process.env.MAIL_WEBSITE_URL || '',
      tls: {
        rejectUnauthorized: process.env.MAIL_TLS_REJECT_UNAUTHORIZED === 'true' || false,
      },
    },
    
    // TODO: Add third-party service configurations
    // Example: Payment provider, external APIs, etc.
    // paystack: {
    //   live: {
    //     secretKey: process.env.PAYSTACK_SECRET_KEY_LIVE || '',
    //     publicKey: process.env.PAYSTACK_PUBLIC_KEY_LIVE || '',
    //   },
    //   test: {
    //     secretKey: process.env.PAYSTACK_SECRET_KEY_TEST || '',
    //     publicKey: process.env.PAYSTACK_PUBLIC_KEY_TEST || '',
    //   },
    // },
  },
});

