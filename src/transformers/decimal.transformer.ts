import { TransformFnParams } from "class-transformer";
import Decimal from "decimal.js";
import { ValueTransformer } from "typeorm";

/**
 * Decimal Transformer for TypeORM
 * 
 * This transformer handles Decimal.js values in TypeORM entities.
 * Use this when you need precise decimal arithmetic (e.g., for money, percentages).
 * 
 * Usage in Entity:
 * ```typescript
 * import { Column } from 'typeorm';
 * import { DecimalTransformer } from '@/transformers/decimal.transformer';
 * 
 * @Entity('products')
 * export class Product extends BaseEntity {
 *   @Column({
 *     type: 'decimal',
 *     precision: 10,
 *     scale: 2,
 *     transformer: new DecimalTransformer(),
 *   })
 *   price: Decimal;
 * }
 * ```
 */
export class DecimalTransformer implements ValueTransformer {
    /**
     * Used to marshal Decimal when writing to the database.
     */
    to(decimal?: Decimal): string {
        return decimal?.toString();
    }
    
    /**
     * Used to unmarshal Decimal when reading from the database.
     */
    from(decimal?: string): Decimal | null {
        return decimal ? new Decimal(decimal) : null;
    }
}

/**
 * Transform Decimal to string with specified decimal places
 * 
 * Usage in DTOs:
 * ```typescript
 * import { Transform } from 'class-transformer';
 * import { DecimalToString } from '@/transformers/decimal.transformer';
 * 
 * export class ProductDto {
 *   @Transform(DecimalToString(2))
 *   price: string; // Will be formatted to 2 decimal places
 * }
 * ```
 */
export const DecimalToString = (decimals: number = 2) => (params: TransformFnParams) => 
    params.value?.toFixed?.(decimals) || params.value;

/**
 * Transform string to Decimal
 * 
 * Usage in DTOs:
 * ```typescript
 * import { Transform } from 'class-transformer';
 * import { StringToDecimal } from '@/transformers/decimal.transformer';
 * 
 * export class CreateProductDto {
 *   @Transform(StringToDecimal)
 *   price: Decimal; // Will convert string to Decimal
 * }
 * ```
 */
export const StringToDecimal = (params: TransformFnParams) => new Decimal(params.value);

