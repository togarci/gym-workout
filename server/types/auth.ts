export interface LoginBody {
  userName?: string;
  password?: string;
  personal?: boolean;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface PublicRoute {
  path: string;
  methods?: HttpMethod[];
}

export interface RoleRoute {
  path: string;
  methods?: HttpMethod[];
  roles: string[];
}

export interface JwtTokenPayload {
  id: number;
  role?: number | null;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser {
  id: number;
  userName: string;
  email: string;
  roleId: number | null;
  role: {
    id: number;
    name: string;
  } | null;
  personal: {
    id: number;
  } | null;
  global: {
    id: number;
    personalId: number;
  } | null;
}
