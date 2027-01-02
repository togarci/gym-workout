import tailwindcss from '@tailwindcss/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  runtimeConfig: {
    jwtSecret: '',
    jwtRefreshSecret: '',
    databaseUrl: '',
    cookieSecure: true,
    public: {},
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  nitro: {
    experimental: {
      openAPI: true,
    },
  },

  components: [
    {
      path: '~/components',
      pathPrefix: false,
      extensions: ['.vue'],
      ignore: ['**/*.docs.vue', '**/*.spec.ts'],
    },
  ],

  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
    '@nuxt/test-utils/module',
    'pinia-plugin-persistedstate/nuxt',
  ],

  pinia: {
    storesDirs: ['./stores/**'],
  },

  routeRules: {
    '/auth/signIn': { prerender: true },
    '/personal/auth/signUp': { prerender: true },
  },

  vite: {
    plugins: [tailwindcss()],
  },
  css: ['./app/assets/tailwind.config.css'],

  app: {
    head: {
      title: 'Gym Workout',
      htmlAttrs: {
        lang: 'pt-br',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Um aplicativo para salvar treinos de academia',
        },
        { name: 'format-detection', content: 'telephone=yes' },
        { name: 'theme-color', content: '#090D0D' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      display: 'standalone',
      orientation: 'portrait',
      theme_color: '#090D0D',
      background_color: '#090D0D',
      start_url: '/',
      scope: '/',
      name: 'Gym App',
      short_name: 'GYM',
      description: 'Aplicativo para salvar treinos de academia',
      icons: [
        {
          src: '/web-app-manifest-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'maskable',
        },
        {
          src: '/web-app-manifest-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },

    devOptions: {
      enabled: true,
    },
  },
});
