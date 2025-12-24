import { ExecutionContext, createParamDecorator } from "@nestjs/common";

/**
 * Current User Decorator
 * 
 * Extracts the authenticated user from the request.
 * Use this decorator in your controllers to get the current user.
 * 
 * TODO: Customize based on your user object structure
 * 
 * Usage:
 * ```typescript
 * import { CurrentUser } from '@/common/decorators/current-user.decorator';
 * 
 * @Get('profile')
 * @UseGuards(JwtGuard)
 * getProfile(@CurrentUser() user: User) {
 *   return user;
 * }
 * 
 * // Or get a specific property
 * @Get('profile')
 * @UseGuards(JwtGuard)
 * getProfile(@CurrentUser('email') email: string) {
 *   return { email };
 * }
 * ```
 */
export const CurrentUser = createParamDecorator(
    (data: string, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const user = request.user; // Set by your JWT guard
        
        // If a specific property is requested, return that property
        return data ? user?.[data] : user;
    },
);

