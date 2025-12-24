import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { ROLES_KEY } from "../helpers/roles.helper";

/**
 * Roles Guard
 * 
 * This guard checks if the authenticated user has the required roles.
 * Must be used in combination with JwtGuard or another authentication guard.
 * 
 * TODO: Define your roles enum and update the type
 * Example:
 * ```typescript
 * export enum UserRoles {
 *   ADMIN = 'ADMIN',
 *   USER = 'USER',
 *   MODERATOR = 'MODERATOR',
 * }
 * ```
 * 
 * Usage:
 * ```typescript
 * import { UseGuards } from '@nestjs/common';
 * import { JwtGuard } from '@/common/guards/jwt.guard';
 * import { RolesGuard } from '@/common/guards/roles.guard';
 * import { Roles } from '@/common/helpers/roles.helper';
 * import { UserRoles } from '@/common/enums/user-roles.enum';
 * 
 * @Get('admin-only')
 * @UseGuards(JwtGuard, RolesGuard)
 * @Roles(UserRoles.ADMIN)
 * getAdminData(@Request() req) {
 *   return { message: 'Admin only data' };
 * }
 * ```
 */
@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<any[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        
        // If no roles are required, allow access
        if (!requiredRoles) {
            return true;
        }
        
        const request = context.switchToHttp().getRequest();
        
        // TODO: Update this to match your user object structure
        // The user should be attached by your JWT guard
        const user = request.user;
        
        if (!user) {
            throw new HttpException('Authentication required', HttpStatus.UNAUTHORIZED);
        }
        
        // TODO: Update this to match your user role property
        // Example: user.role, user.roles (array), etc.
        const userRole = user.role;
        
        // Check if user has one of the required roles
        return requiredRoles.some((role) => userRole === role);
    }
}

