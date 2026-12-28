import type { User } from './user';

export interface LoginPayload {
  userName: string;
  password: string;
  personal?: boolean;
}

export interface LoginResponse {
  statusCode: number;
  data: User & {
    isPersonal: boolean;
  };
  message: string;
}

export interface RevalidateResponse {
  statusCode: number;
  data: User & {
    isPersonal?: boolean;
  };
  message: string;
}

export interface LogoutResponse {
  statusCode: number;
  message: string;
}
