import type { HttpMethod, PublicRoute, RoleRoute } from '~~/server/types/auth';

export const publicRoutes: PublicRoute[] = [
  { path: '/api/health', methods: ['GET'] },
  { path: '/api/auth/login', methods: ['POST'] },
  { path: '/api/auth/logout', methods: ['POST'] },
  { path: '/api/auth/revalidate', methods: ['GET'] },
  { path: '/api/user/register', methods: ['POST'] },
];

export const roleRoutes: RoleRoute[] = [
  // Workout (personal-only mutations)
  { path: '/api/workout/register', methods: ['POST'], roles: ['personal'] },
  { path: '/api/workout/:id', methods: ['PUT', 'DELETE'], roles: ['personal'] },

  // Exercise (personal-only mutations)
  { path: '/api/exercise/register', methods: ['POST'], roles: ['personal'] },
  { path: '/api/exercise/update', methods: ['PUT'], roles: ['personal'] },

  // User (personal-only student management)
  { path: '/api/user/new', methods: ['POST'], roles: ['personal'] },
  { path: '/api/user/:id', methods: ['GET', 'PUT', 'DELETE'], roles: ['personal'] },

  // Personal
  { path: '/api/personal/team', methods: ['GET'], roles: ['personal'] },

  // Workout User (GlobalWorkout)
  { path: '/api/workout-user/set', methods: ['POST'], roles: ['personal'] },
  { path: '/api/workout-user/reorder', methods: ['PUT'], roles: ['personal'] },
  { path: '/api/workout-user/:id', methods: ['DELETE'], roles: ['personal'] },
];

function normalizePathname(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function matchesApiRoute(
  pathname: string,
  method: string,
  route: { path: string; methods?: HttpMethod[] }
): boolean {
  const normalizedPath = normalizePathname(pathname);
  const upperMethod = method.toUpperCase() as HttpMethod;

  if (route.methods && !route.methods.includes(upperMethod)) {
    return false;
  }

  if (route.path.includes(':id')) {
    const pattern = new RegExp(`^${route.path.replace(':id', '[^/]+')}$`);
    return pattern.test(normalizedPath);
  }

  return normalizedPath === route.path;
}
