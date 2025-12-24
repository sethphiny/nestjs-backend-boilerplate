# NestJS Backend Boilerplate

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.x-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)
![NestJS](https://img.shields.io/badge/NestJS-11.x-red.svg)

A clean, production-ready NestJS backend boilerplate containing only infrastructure code - no business logic. This boilerplate provides a solid foundation for building scalable NestJS applications with best practices already configured out of the box.

## 🌟 Features

This boilerplate includes everything you need to start building a production-ready backend API:

- ✅ **TypeORM** with PostgreSQL integration
- ✅ **JWT Authentication** with guards and helpers
- ✅ **Role-Based Access Control (RBAC)** guards
- ✅ **Swagger/OpenAPI** documentation
- ✅ **Redis** integration (optional)
- ✅ **Mail Service** skeleton with templates
- ✅ **Activity Logging** framework
- ✅ **Security Middleware** (Helmet, CORS, Rate Limiting)
- ✅ **Database Migrations** support
- ✅ **TypeScript** with path aliases
- ✅ **ESLint & Prettier** configured
- ✅ **Jest** testing setup
- ✅ **Global Validation Pipes**
- ✅ **Response Interceptors**
- ✅ **Pagination Utilities**

## 📦 Installation

### Clone the repository

```bash
git clone https://github.com/yourusername/nestjs-backend-boilerplate.git
cd nestjs-backend-boilerplate
```

### Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

## 📋 Table of Contents

- [Features](#-features)
- [Installation](#-installation)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Configuration](#%EF%B8%8F-configuration)
- [Database Setup](#%EF%B8%8F-database-setup)
- [Authentication Setup](#-authentication-setup)
- [Adding Business Logic](#%EF%B8%8F-adding-business-logic)
- [Available Scripts](#-available-scripts)
- [Architecture Overview](#%EF%B8%8F-architecture-overview)
- [Contributing](#-contributing)
- [License](#-license)

## 📁 Project Structure

```
nestjs-boilerplate/
├── src/
│   ├── app.module.ts              # Root application module
│   ├── main.ts                    # Application bootstrap
│   ├── env.ts                     # Environment config export
│   ├── config/
│   │   ├── env.ts                 # Environment configuration
│   │   └── redis.ts               # Redis configuration
│   ├── database/
│   │   ├── database.module.ts     # Database module
│   │   ├── data-source.ts         # TypeORM data source
│   │   ├── schemas/
│   │   │   └── base.schema.ts     # Base entity class
│   │   ├── repositories/
│   │   │   └── base-schema.repository.ts
│   │   └── migrations/            # Database migrations
│   ├── common/
│   │   ├── dto/
│   │   │   └── pagination.dto.ts  # Pagination DTOs
│   │   ├── guards/
│   │   │   ├── jwt.guard.ts       # JWT authentication guard
│   │   │   ├── roles.guard.ts     # Role-based access guard
│   │   │   └── webhook-security.guard.ts
│   │   ├── interceptors/
│   │   │   ├── response.interceptor.ts
│   │   │   └── activity-log.interceptor.ts
│   │   ├── helpers/
│   │   │   ├── auth.helper.ts     # Password hashing utilities
│   │   │   ├── roles.helper.ts    # Role decorators
│   │   │   └── module-path.helper.ts
│   │   ├── utils/
│   │   │   ├── pagination.util.ts
│   │   │   └── webhook-security.util.ts
│   │   ├── decorators/
│   │   │   └── current-user.decorator.ts
│   │   ├── libs/
│   │   │   ├── activity-log/      # Activity logging skeleton
│   │   │   └── mail/              # Mail service skeleton
│   │   └── interface/
│   │       └── environment.ts     # Environment types
│   ├── interceptors/
│   │   └── response.interceptor.ts
│   └── transformers/
│       └── decimal.transformer.ts
├── .env.example                   # Environment variables template
├── package.json
├── tsconfig.json
└── nest-cli.json
```

## 🚀 Quick Start

### 1. Configure Environment Variables

Copy the example environment file and update it with your values:

```bash
cp .env.example .env
```

Edit `.env` and configure:
- Database connection string
- JWT secret key
- Mail service credentials (if needed)
- Other application-specific variables

### 2. Set Up Database

1. Create a PostgreSQL database
2. Update `DATABASE_URL` in your `.env` file
3. Run migrations (once you create them):

```bash
npm run migration:run
```

### 3. Start the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The application will be available at `http://localhost:3000`
API documentation will be available at `http://localhost:3000/v1/api/docs`

## ⚙️ Configuration

### Environment Variables

All configuration is managed through environment variables. See `.env.example` for all available options.

Key configuration areas:
- **Database**: `DATABASE_URL`, schema configuration
- **JWT**: `JWT_SECRET`, `JWT_EXPIRES_IN`
- **Mail**: SMTP configuration
- **Redis**: `REDIS_URL` (optional)

### TypeScript Path Aliases

The project uses path aliases for cleaner imports:

```typescript
import { PaginationQueryDto } from '@/common/dto/pagination.dto';
import { JwtGuard } from '@/common/guards/jwt.guard';
import { BaseEntity } from '@/database/schemas/base.schema';
```

Available aliases:
- `@/*` → `src/*`
- `@config/*` → `src/config/*`
- `@database/*` → `src/database/*`
- `@api/*` → `src/api/*`
- `@common/*` → `src/common/*`

## 🗄️ Database Setup

### Creating Entities

1. Create a new schema file extending `BaseEntity`:

```typescript
// src/database/schemas/user.schema.ts
import { Entity, Column } from 'typeorm';
import { BaseEntity } from './base.schema';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column()
  passwordHash: string;
}
```

2. Register the entity in `DatabaseModule`:

```typescript
// src/database/database.module.ts
import { User } from './schemas/user.schema';

// Entities are auto-discovered via the pattern:
// entities: [__dirname + '/../**/*.schema{.ts,.js}']
```

### Creating Migrations

```bash
# Generate a migration
npm run migration:generate -- -n CreateUserTable

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## 🔐 Authentication Setup

### 1. Create User Entity

See [Database Setup](#database-setup) for creating entities.

### 2. Implement Auth Service

Create an authentication service:

```typescript
// src/api/auth/auth.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from '@/database/schemas/user.schema';
import { AuthHelper } from '@/common/helpers/auth.helper';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) return null;

    const isValid = AuthHelper.comparePassword(password, user.passwordHash);
    return isValid ? user : null;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
```

### 3. Update JWT Guard

Update `src/common/guards/jwt.guard.ts` to use your auth service:

```typescript
constructor(
  private readonly authService: AuthService, // Add this
  private readonly configService: ConfigService,
) { }

// In canActivate method:
const user = await this.authService.findOneById(decoded.userId);
if (!user) {
  throw new HttpException('User not found', HttpStatus.NOT_FOUND);
}
request.user = user;
```

### 4. Create Auth Module

```typescript
// src/api/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '@/database/schemas/user.schema';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('app.jwt.secret'),
        signOptions: { expiresIn: '7d' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
```

## 🏗️ Adding Business Logic

### Creating a Module

1. Generate a new module:

```bash
nest g module api/users
nest g controller api/users
nest g service api/users
```

2. Create your entity (see [Database Setup](#database-setup))

3. Create DTOs:

```typescript
// src/api/users/dto/create-user.dto.ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

4. Implement your service:

```typescript
// src/api/users/users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/database/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { AuthHelper } from '@/common/helpers/auth.helper';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const user = this.userRepo.create({
      email: dto.email,
      name: dto.name,
      passwordHash: AuthHelper.hashPassword(dto.password),
    });
    return await this.userRepo.save(user);
  }

  async findAll(): Promise<User[]> {
    return await this.userRepo.find();
  }
}
```

5. Create your controller:

```typescript
// src/api/users/users.controller.ts
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtGuard } from '@/common/guards/jwt.guard';
import { successResponse } from '@/interceptors/response.interceptor';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    const user = await this.usersService.create(dto);
    return successResponse('User created successfully', user);
  }

  @Get()
  @UseGuards(JwtGuard)
  async findAll() {
    const users = await this.usersService.findAll();
    return successResponse('Users retrieved successfully', users);
  }
}
```

6. Register the module in `AppModule`:

```typescript
// src/app.module.ts
import { UsersModule } from './api/users/users.module';

@Module({
  imports: [
    // ... existing imports
    UsersModule,
  ],
})
export class AppModule {}
```

## 📜 Available Scripts

- `npm run build` - Build the application
- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot reload
- `npm run start:debug` - Start in debug mode
- `npm run start:prod` - Start in production mode
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run test` - Run unit tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:cov` - Run tests with coverage
- `npm run test:e2e` - Run end-to-end tests
- `npm run migration:generate` - Generate a new migration
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert the last migration

## 🏛️ Architecture Overview

### Module Structure

The boilerplate follows NestJS best practices:

- **Feature Modules**: Business logic organized by feature (e.g., `api/users`, `api/auth`)
- **Shared Modules**: Reusable infrastructure (e.g., `common/libs/mail`, `common/libs/activity-log`)
- **Core Modules**: Application-wide modules (e.g., `DatabaseModule`, `ConfigModule`)

### Security

- **Helmet**: Sets security HTTP headers
- **CORS**: Configured for cross-origin requests
- **Rate Limiting**: Protects against brute force attacks
- **JWT Authentication**: Token-based authentication
- **Input Validation**: Global validation pipes with class-validator
- **Webhook Security**: SSRF protection for webhook URLs

### Database

- **TypeORM**: Object-relational mapping
- **Migrations**: Version-controlled database changes
- **Base Entity**: Common fields (id, createdOn, updatedOn) for all entities
- **Multi-Schema Support**: Skeleton for multi-tenant applications

### Logging

- **Activity Log Skeleton**: Framework for logging user actions
- **Console Logging**: Basic console logging configured
- **TODO**: Implement full activity logging based on your needs

## 📝 Next Steps

1. **Set up your database** and create your first entity
2. **Implement authentication** using the provided guards
3. **Create your first feature module** following the examples
4. **Configure mail service** if you need email functionality
5. **Set up activity logging** if you need audit trails
6. **Add your business logic** following NestJS best practices

## 🤝 Contributing

Contributions are welcome! If you have suggestions, bug reports, or want to add new features, please feel free to:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Please make sure to:
- Follow the existing code style
- Write or update tests as needed
- Update the README if you add new features
- Keep commits atomic and well-described

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⭐ Star History

If you find this boilerplate useful, please consider giving it a star ⭐ on GitHub!

## 💡 Tips

- **Read the comments**: All files contain TODO comments and usage examples
- **Start small**: Begin with one feature module and expand
- **Follow patterns**: Use existing code as examples for new features
- **Use TypeScript**: Leverage type safety for better code quality
- **Test your code**: Write unit and e2e tests as you develop

## 🆘 Troubleshooting

### Database Connection Issues

- Verify `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Check firewall settings

### JWT Errors

- Verify `JWT_SECRET` is set in `.env`
- Ensure token format is correct (Bearer token)
- Check token expiration

### Module Not Found Errors

- Verify path aliases in `tsconfig.json`
- Check import paths match your structure
- Ensure modules are registered in `AppModule`

---

**Happy Coding! 🚀**

