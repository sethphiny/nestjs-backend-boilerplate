import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { json, urlencoded } from 'express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Application Bootstrap
 * 
 * This file initializes and configures your NestJS application.
 * Customize the Swagger documentation, security settings, and middleware as needed.
 */
async function bootstrap() {
  const processType = process.env.PROCESS_TYPE || 'all';

  if (processType === 'worker') {
    // Bootstrap standalone background worker context (no HTTP/Express server)
    const app = await NestFactory.createApplicationContext(AppModule);
    
    // Enable shutdown hooks for graceful worker shutdown (releases Redis locks)
    app.enableShutdownHooks();
    
    console.info(`⚙️ [WORKER]: Standalone background worker process initialized successfully`);
    return;
  }

  // Bootstrap full HTTP application server
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Serve static files from public folder (if needed)
  const publicPath = path.join(process.cwd(), 'public');
  if (fs.existsSync(publicPath)) {
    app.useStaticAssets(publicPath);
  }

  // Set global API prefix (e.g., /v1/api)
  app.setGlobalPrefix('/v1/api');
  
  // Global validation pipe - validates and transforms incoming data
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      transform: true, // Automatically transform payloads to DTO instances
    }),
  );

  // Body parsing middleware
  app.use(urlencoded({ extended: true }));
  app.use(cookieParser());
  
  // TODO: Add custom middleware for webhook signature verification if needed
  // Example: Preserve raw body for webhook signature verification
  // app.use((req: Request, res: Response, next: NextFunction) => {
  //   if (req.path.includes('/webhook') && req.method === 'POST') {
  //     // Handle raw body preservation
  //   }
  //   next();
  // });
  
  app.use(json({ limit: '10mb' }));
  
  // Security middleware
  app.use(helmet()); // Sets various HTTP headers for security
  app.enableCors(); // Enable CORS - configure origins in production
  
  // Rate limiting - protect against brute force attacks
  app.use(
    rateLimit({
      windowMs: 1 * 60 * 1000, // 1 minute
      max: 200, // Limit each IP to 200 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
    }),
  );

  // Swagger API Documentation Setup
  // TODO: Customize the Swagger configuration for your API
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Your API Name')
    .setDescription('API documentation for your application')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    // TODO: Add more authentication methods if needed (API keys, etc.)
    // .addApiKey(
    //   {
    //     type: 'apiKey',
    //     name: 'X-API-Key',
    //     in: 'header',
    //     description: 'Enter your API key',
    //   },
    //   'api-key',
    // )
    .addTag('API', 'Main API endpoints')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  
  // Setup Swagger UI endpoint
  SwaggerModule.setup('v1/api/docs', app, swaggerDocument, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
    },
  });

  // Optional: Save Swagger JSON to file for external tools (Postman, etc.)
  const docsDir = path.join(process.cwd(), 'docs');
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }
  const swaggerJsonPath = path.join(docsDir, 'swagger.json');
  fs.writeFileSync(swaggerJsonPath, JSON.stringify(swaggerDocument, null, 2), 'utf8');

  // Enable shutdown hooks for graceful shutdown
  app.enableShutdownHooks();

  // Start the application
  const port = +process.env.PORT || 3000;
  await app.listen(port);
  const baseUrl = await app.getUrl();
  console.log(`[WEB]: Server is running on: ${baseUrl}`);
  console.log(`[DOCS]: API documentation available at ${baseUrl}/v1/api/docs`);
}

bootstrap().catch(error => {
  console.error('Failed to initialize application', error.message);
  process.exit(1);
});

