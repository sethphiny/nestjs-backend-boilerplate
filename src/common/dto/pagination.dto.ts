import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Base DTO for pagination query parameters
 * 
 * Extend this class in your query DTOs to include pagination support.
 * 
 * Usage:
 * ```typescript
 * import { PaginationQueryDto } from '@/common/dto/pagination.dto';
 * 
 * export class GetUsersQueryDto extends PaginationQueryDto {
 *   @IsOptional()
 *   @IsString()
 *   search?: string;
 * }
 * ```
 */
export class PaginationQueryDto {
    @ApiPropertyOptional({ 
        description: 'Page number', 
        default: 1, 
        minimum: 1,
        example: 1 
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number;

    @ApiPropertyOptional({ 
        description: 'Items per page', 
        default: 10, 
        minimum: 1, 
        maximum: 100,
        example: 10 
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @Max(100)
    limit?: number;
}

/**
 * Generic paginated response DTO
 * 
 * Use this as a base for paginated API responses.
 * 
 * Usage:
 * ```typescript
 * import { PaginatedResponseDto } from '@/common/dto/pagination.dto';
 * 
 * export class UserResponseDto {
 *   id: string;
 *   email: string;
 * }
 * 
 * export class PaginatedUsersResponseDto extends PaginatedResponseDto<UserResponseDto> {
 *   results: UserResponseDto[];
 * }
 * ```
 */
export class PaginatedResponseDto<T> {
    @ApiProperty({ description: 'Array of paginated items', type: Array })
    results: T[];

    @ApiProperty({ description: 'Total count of items', example: 100 })
    total: number;

    @ApiProperty({ description: 'Current page number', example: 1 })
    page: number;

    @ApiProperty({ description: 'Items per page', example: 10 })
    limit: number;

    @ApiProperty({ description: 'Total number of pages', example: 10 })
    totalPages: number;
}

