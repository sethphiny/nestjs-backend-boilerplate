import { SetMetadata } from '@nestjs/common';

/**
 * Roles Helper
 * 
 * Provides decorators and utilities for role-based access control.
 * 
 * TODO: Define your application's roles enum
 * Example:
 * ```typescript
 * export enum UserRoles {
 *   ADMIN = 'ADMIN',
 *   USER = 'USER',
 *   MODERATOR = 'MODERATOR',
 * }
 * ```
 */

// Metadata key for roles
export const ROLES_KEY = 'roles';

/**
 * Decorator to specify required roles for a route handler
 * 
 * Usage:
 * ```typescript
 * import { Roles } from '@/common/helpers/roles.helper';
 * import { UserRoles } from '@/common/enums/user-roles.enum';
 * 
 * @Get('admin-only')
 * @Roles(UserRoles.ADMIN)
 * getAdminData() {
 *   // Only accessible by ADMIN role
 * }
 * ```
 * 
 * TODO: Replace 'any' with your roles enum type
 */
export const Roles = (...roles: any[]) => SetMetadata(ROLES_KEY, roles);

