import { compareSync, hashSync, genSaltSync } from "bcryptjs";

/**
 * Authentication Helper Utilities
 * 
 * Provides password hashing and comparison functions.
 * Uses bcryptjs for secure password handling.
 * 
 * Usage:
 * ```typescript
 * import { AuthHelper } from '@/common/helpers/auth.helper';
 * 
 * // Hash a password before storing
 * const hashedPassword = AuthHelper.hashPassword('userPassword123');
 * 
 * // Compare password with hash
 * const isValid = AuthHelper.comparePassword('userPassword123', hashedPassword);
 * ```
 */
export class AuthHelper {
    /**
     * Hash a password using bcrypt
     * 
     * @param password - Plain text password
     * @returns Hashed password
     */
    static hashPassword(password: string): string {
        const salt = genSaltSync(10);
        return hashSync(password, salt);
    }

    /**
     * Compare a plain text password with a hashed password
     * 
     * @param password - Plain text password
     * @param hashedPassword - Hashed password to compare against
     * @returns True if passwords match, false otherwise
     */
    static comparePassword(password: string, hashedPassword: string): boolean {
        return compareSync(password, hashedPassword);
    }
}

