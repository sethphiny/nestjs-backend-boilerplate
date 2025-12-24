import { envConfig } from './config/env';

/**
 * Environment Configuration Export
 * 
 * This file provides a convenient way to access environment configuration.
 * Use this for simple access to config values throughout your application.
 * 
 * For more complex scenarios, use ConfigService from @nestjs/config instead.
 */
const config = envConfig();

export default {
  app: {
    jwt: {
      // TODO: Set JWT_SECRET in your .env file
      secret: process.env.JWT_SECRET || config.app.jwt?.secret || 'YOUR_SECRET_KEY_CHANGE_IN_PRODUCTION',
    },
  },
};

