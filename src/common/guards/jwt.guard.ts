import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { Observable } from "rxjs";
import * as jwt from "jsonwebtoken";
import { ConfigService } from "@nestjs/config";

/**
 * Generic JWT Authentication Guard
 * 
 * This guard validates JWT tokens and attaches user information to the request.
 * 
 * TODO: Customize this guard based on your authentication needs:
 * - Update user lookup logic (replace AuthService with your service)
 * - Adjust token validation logic
 * - Customize error messages
 * - Add role/permission checks if needed
 * 
 * Usage:
 * ```typescript
 * import { UseGuards } from '@nestjs/common';
 * import { JwtGuard } from '@/common/guards/jwt.guard';
 * 
 * @Get('protected')
 * @UseGuards(JwtGuard)
 * getProtectedData(@Request() req) {
 *   // req.user will contain the authenticated user
 *   return req.user;
 * }
 * ```
 */
@Injectable()
export class JwtGuard implements CanActivate {
    constructor(
        // TODO: Inject your authentication service
        // private readonly authService: AuthService,
        private readonly configService: ConfigService,
    ) { }

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean | any | Promise<boolean | any> | Observable<boolean | any>> {
        const request = context.switchToHttp().getRequest();
        const headers = request.headers;
        const bearerToken = headers.authorization?.split(' ')?.[1];
        
        if (!bearerToken) {
            throw new HttpException('Please sign in to continue', HttpStatus.UNAUTHORIZED);
        }
        
        try {
            const jwtSecret = this.configService.get<string>('app.jwt.secret') 
                || process.env.JWT_SECRET 
                || 'YOUR_SECRET_KEY_CHANGE_IN_PRODUCTION';
            
            const decoded = jwt.verify(bearerToken, jwtSecret) as any;
            
            // TODO: Implement user lookup logic
            // Example:
            // const user = await this.authService.findOneById(decoded.userId);
            // if (!user) {
            //     throw new HttpException('User not found', HttpStatus.NOT_FOUND);
            // }
            // request.user = user;
            
            // For now, attach decoded token to request
            // Replace this with actual user lookup
            request.user = decoded;
            
            return true;
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                throw new HttpException('Your session has expired. Please sign in again', HttpStatus.UNAUTHORIZED);
            } else if (error.name === 'JsonWebTokenError') {
                throw new HttpException('Invalid authentication. Please sign in again', HttpStatus.UNAUTHORIZED);
            } else {
                throw new HttpException('Authentication failed. Please sign in again', HttpStatus.UNAUTHORIZED);
            }
        }
    }
}

