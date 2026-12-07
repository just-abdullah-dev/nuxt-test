// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
  ],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Salt Index',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'description', content: 'A one-room archive of shorelines that moved.' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,560;0,9..144,700;1,9..144,560&family=IBM+Plex+Mono:wght@400;500&display=swap',
        },
      ],
    },
  },
  nitro: {
    externals: {
      external: ['better-sqlite3', 'pg'],
    },
  },
  devtools: { enabled: true },
  compatibilityDate: '2024-04-03',
})
