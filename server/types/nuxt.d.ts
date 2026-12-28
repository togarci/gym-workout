declare module 'nuxt/schema' {
  interface RuntimeConfig {
    jwtSecret: string;
    jwtRefreshSecret: string;
    databaseUrl: string;
    cookieSecure: boolean;
  }
}

export {};
