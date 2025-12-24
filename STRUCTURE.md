# NestJS Boilerplate - Folder Structure

This document shows the complete folder structure of the boilerplate.

```
nestjs-boilerplate/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── env.ts
│   ├── config/
│   │   ├── env.ts
│   │   └── redis.ts
│   ├── database/
│   │   ├── database.module.ts
│   │   ├── data-source.ts
│   │   ├── schemas/
│   │   │   └── base.schema.ts
│   │   ├── repositories/
│   │   │   └── base-schema.repository.ts
│   │   └── migrations/
│   │       └── .gitkeep
│   ├── common/
│   │   ├── dto/
│   │   │   └── pagination.dto.ts
│   │   ├── guards/
│   │   │   ├── common-guards.module.ts
│   │   │   ├── jwt.guard.ts
│   │   │   ├── roles.guard.ts
│   │   │   └── webhook-security.guard.ts
│   │   ├── interceptors/
│   │   │   ├── response.interceptor.ts
│   │   │   └── activity-log.interceptor.ts
│   │   ├── helpers/
│   │   │   ├── auth.helper.ts
│   │   │   ├── roles.helper.ts
│   │   │   └── module-path.helper.ts
│   │   ├── utils/
│   │   │   ├── pagination.util.ts
│   │   │   └── webhook-security.util.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   └── index.ts
│   │   ├── libs/
│   │   │   ├── activity-log/
│   │   │   │   ├── activity-log.module.ts
│   │   │   │   └── activity-log.service.ts
│   │   │   └── mail/
│   │   │       ├── mail.module.ts
│   │   │       ├── mail.service.ts
│   │   │       ├── types.ts
│   │   │       ├── constants/
│   │   │       │   └── index.ts
│   │   │       └── templates/
│   │   │           └── .gitkeep
│   │   └── interface/
│   │       └── environment.ts
│   ├── interceptors/
│   │   └── response.interceptor.ts
│   └── transformers/
│       └── decimal.transformer.ts
├── .env.example
├── package.json
├── tsconfig.json
├── nest-cli.json
├── README.md
└── STRUCTURE.md
```

## File Count Summary

- **TypeScript Files**: ~35 source files
- **Configuration Files**: 4 (package.json, tsconfig.json, nest-cli.json, .env.example)
- **Documentation**: 2 (README.md, STRUCTURE.md)

## Key Directories

### `/src`
Main source code directory containing all application code.

### `/src/config`
Environment and service configuration files.

### `/src/database`
Database-related code including:
- Database module configuration
- Base entity class
- Base repository class
- Migrations directory

### `/src/common`
Reusable utilities and infrastructure:
- **dto/**: Data Transfer Objects (pagination)
- **guards/**: Authentication and authorization guards
- **interceptors/**: Request/response interceptors
- **helpers/**: Utility helper functions
- **utils/**: General utility functions
- **decorators/**: Custom parameter decorators
- **libs/**: Reusable library modules (mail, activity-log)
- **interface/**: TypeScript interfaces

### `/src/interceptors`
Global response interceptors.

### `/src/transformers`
Value transformers for TypeORM and class-transformer.

## What's Included

✅ Core NestJS infrastructure
✅ Database setup with TypeORM
✅ Authentication guards (JWT, Roles)
✅ Pagination utilities
✅ Mail service skeleton
✅ Activity logging skeleton
✅ Swagger/OpenAPI documentation
✅ Security middleware
✅ Environment configuration
✅ TypeScript path aliases

## What's NOT Included

❌ Business logic modules
❌ Real database entities (only base schema)
❌ Actual migrations (only structure)
❌ Secrets or credentials
❌ Project-specific code
❌ Email templates (only structure)

