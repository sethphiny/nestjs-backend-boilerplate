/**
 * Module Path Helper
 * 
 * Utilities for extracting module information from request paths.
 * Useful for permission systems and route organization.
 * 
 * TODO: Customize these functions based on your routing structure
 */

/**
 * Extracts the module key from a request path
 * 
 * Examples:
 * - /v1/api/admin/users -> users
 * - /v1/api/admin/users/123 -> users
 * - /v1/api/admin/settings/profile -> settings
 * 
 * TODO: Customize the path pattern to match your routing structure
 */
export function extractModuleKeyFromPath(path: string): string | null {
  // Remove query strings
  const pathWithoutQuery = path.split('?')[0];
  
  // TODO: Update this pattern to match your API structure
  // Example pattern: /v1/api/{module} or /admin/{module}
  const pathMatch = pathWithoutQuery.match(/\/(?:v1\/api\/)?(?:admin\/)?([^\/]+)/);
  
  if (!pathMatch) {
    return null;
  }
  
  return pathMatch[1];
}

/**
 * Determines access level from HTTP method
 * 
 * READ: GET, HEAD, OPTIONS
 * WRITE: POST, PUT, PATCH, DELETE
 */
export function getAccessLevelFromMethod(method: string): 'READ' | 'WRITE' {
  const readMethods = ['GET', 'HEAD', 'OPTIONS'];
  return readMethods.includes(method.toUpperCase()) ? 'READ' : 'WRITE';
}

