import type { AuthenticatedUser } from '~~/server/types/auth';

declare module 'h3' {
  interface H3EventContext {
    user?: AuthenticatedUser;
  }
}

export {};
