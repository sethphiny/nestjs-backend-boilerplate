import { SelectQueryBuilder } from 'typeorm';
import { PaginationQueryDto } from '../dto/pagination.dto';

/**
 * Generic paginated response type
 * Use this type for service method return types
 */
export interface PaginatedResponse<T> {
    results: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

/**
 * Pagination parameters extracted from query DTO
 */
export interface PaginationParams {
    page: number;
    limit: number;
    skip: number;
}

/**
 * Extract and normalize pagination parameters from a query DTO
 * 
 * @param queryDto Query DTO that extends PaginationQueryDto
 * @param defaultLimit Optional default limit (defaults to 10)
 * @returns Normalized pagination parameters
 * 
 * Usage:
 * ```typescript
 * const { page, limit, skip } = getPaginationParams(queryDto);
 * const [results, total] = await repository.findAndCount({
 *   skip,
 *   take: limit,
 * });
 * ```
 */
export function getPaginationParams(
    queryDto: PaginationQueryDto,
    defaultLimit: number = 10
): PaginationParams {
    const page = queryDto.page && queryDto.page > 0 ? queryDto.page : 1;
    const limit = queryDto.limit && queryDto.limit > 0 ? queryDto.limit : defaultLimit;
    const skip = (page - 1) * limit;

    return {
        page,
        limit,
        skip,
    };
}

/**
 * Apply pagination to a TypeORM query builder
 * 
 * @param queryBuilder TypeORM SelectQueryBuilder instance
 * @param page Page number (1-indexed)
 * @param limit Items per page
 * @returns The query builder with pagination applied
 */
export function applyPagination<T>(
    queryBuilder: SelectQueryBuilder<T>,
    page: number,
    limit: number
): SelectQueryBuilder<T> {
    const skip = (page - 1) * limit;
    return queryBuilder.skip(skip).take(limit);
}

/**
 * Create a standardized paginated response from getManyAndCount results
 * 
 * @param results Array of results from getManyAndCount
 * @param total Total count from getManyAndCount
 * @param page Current page number
 * @param limit Items per page
 * @returns Standardized paginated response object
 */
export function createPaginationResponse<T>(
    results: T[],
    total: number,
    page: number,
    limit: number
): PaginatedResponse<T> {
    const totalPages = Math.ceil(total / limit);

    return {
        results,
        total,
        page,
        limit,
        totalPages,
    };
}

/**
 * Helper to create paginated response from getManyAndCount tuple
 * 
 * @param getManyAndCountResult Tuple from getManyAndCount: [results, total]
 * @param page Current page number
 * @param limit Items per page
 * @returns Standardized paginated response object
 * 
 * Usage:
 * ```typescript
 * const [results, total] = await repository.findAndCount({ skip, take: limit });
 * return createPaginationResponseFromTuple([results, total], page, limit);
 * ```
 */
export function createPaginationResponseFromTuple<T>(
    getManyAndCountResult: [T[], number],
    page: number,
    limit: number
): PaginatedResponse<T> {
    const [results, total] = getManyAndCountResult;
    return createPaginationResponse(results, total, page, limit);
}

