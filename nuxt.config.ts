// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  srcDir: "src/",
  compatibilityDate: "2025-07-22",
  ssr: false,
  devtools: { enabled: true },

  // Component auto-import configuration
  components: [
    {
      path: '~/components/ui',
      pathPrefix: false, // Import as 'Button' not 'UiButton'
      global: false      // Only import components that are actually used
    },
    {
      path: '~/components',
      pathPrefix: false,
      global: false
    }
  ],

  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxtjs/google-fonts",
    "@pinia/nuxt",
    "@vueuse/nuxt",
  ],

  css: ["~/assets/css/main.css", "@mdi/font/css/materialdesignicons.min.css"],

  nitro: {
    preset: "static",
    experimental: {
      wasm: true,
    },
    routeRules: {
      "/.well-known/**": {
        cors: true,
        headers: { "access-control-allow-methods": "GET" },
      },
    },
  },

  vite: {
    define: {
      "process.env.DEBUG": false,
      global: "globalThis",
    },
    optimizeDeps: {
      include: [
        "core-js/es/array/to-reversed",
        "core-js/es/array/to-sorted",
        "core-js/es/array/to-spliced",
        "core-js/es/array/with",
        "buffer",
        "vue",
        "vue-router",
        "@vue/runtime-core",
        "@vue/runtime-dom",
      ],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'ui-components': [
              './src/components/ui/Button.vue',
              './src/components/ui/Card.vue',
              './src/components/ui/Input.vue',
              './src/components/ui/Select.vue',
              './src/components/ui/Icon.vue',
              './src/components/ui/Badge.vue',
            ],
          },
        },
      },
    },
  },

  runtimeConfig: {
    public: {
      apiBase:
        process.env.NUXT_PUBLIC_API_BASE ||
        "https://dev-http-admin.gtspremium.com",
      applicationsURL:
        process.env.NODE_ENV === "production"
          ? "https://http-api-admin.gtspremium.com"
          : "https://dev-http-admin.gtspremium.com",
      publicWebsiteUrl:
        process.env.NODE_ENV === "production"
          ? "https://www.gtspremium.com"
          : "http://staging.gtspremium.com.s3-website-eu-west-1.amazonaws.com",
      searchAtlasUrl:
        process.env.NODE_ENV === "production"
          ? "https://rest-api-admin.gtspremium.com/atlas"
          : "https://dev-rest-admin.gtspremium.com/atlas",
      commonLabelUrl:
        process.env.NODE_ENV === "production"
          ? "https://yvqpxiu0lj.execute-api.eu-west-1.amazonaws.com/prod/generate_label"
          : "https://935ig1l3li.execute-api.eu-west-1.amazonaws.com/dev/generate_label",
      nimbusUrl:
        process.env.NODE_ENV === "production"
          ? "https://h2x10nj519.execute-api.eu-west-1.amazonaws.com/"
          : "https://hventhchni.execute-api.eu-west-1.amazonaws.com/",
      refundUrl:
        process.env.NODE_ENV === "production"
          ? "https://oyyzeyxr70.execute-api.eu-west-1.amazonaws.com/prod/refund"
          : "https://o1gw1fvh3e.execute-api.eu-west-1.amazonaws.com/dev/refund",
      cognitoUserPoolId:
        process.env.NUXT_PUBLIC_COGNITO_USER_POOL_ID || "eu-west-1_wd2goO87B",
      cognitoClientId:
        process.env.NUXT_PUBLIC_COGNITO_CLIENT_ID ||
        "6u6fbu3kg0i6tqqa5btt09nm7o",
      cognitoDomain:
        process.env.NUXT_PUBLIC_COGNITO_DOMAIN ||
        "gtspremium-admin.auth.eu-west-1.amazoncognito.com",
      awsRegion: process.env.NUXT_PUBLIC_AWS_REGION || "eu-west-1",
      jspmEnabled: process.env.NUXT_PUBLIC_JSPM_ENABLED || "false",
    },
  },

  googleFonts: {
    families: {
      Roboto: [100, 300, 400, 500, 700, 900],
    },
    display: "swap",
    download: true,
    inject: true,
  },

  devServer: {
    port: 3000,
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  experimental: {
    payloadExtraction: false,
  },

  // Environment-specific configurations
  $production: {
    runtimeConfig: {
      public: {
        applicationsURL: "https://http-api-admin.gtspremium.com",
        publicWebsiteUrl: "https://www.gtspremium.com",
        searchAtlasUrl: "https://rest-api-admin.gtspremium.com/atlas",
        commonLabelUrl: "https://http-api-admin.gtspremium.com/generate_label",
        nimbusUrl: "https://h2x10nj519.execute-api.eu-west-1.amazonaws.com/",
        refundUrl:
          "https://oyyzeyxr70.execute-api.eu-west-1.amazonaws.com/prod/refund",
      },
    },
  },

  $staging: {
    runtimeConfig: {
      public: {
        applicationsURL: "https://dev-http-admin.gtspremium.com",
        publicWebsiteUrl:
          "http://staging.gtspremium.com.s3-website-eu-west-1.amazonaws.com",
        searchAtlasUrl: "https://dev-rest-admin.gtspremium.com/atlas",
        commonLabelUrl: "https://dev-http-admin.gtspremium.com/generate_label",
        nimbusUrl: "https://hventhchni.execute-api.eu-west-1.amazonaws.com/",
        refundUrl:
          "https://o1gw1fvh3e.execute-api.eu-west-1.amazonaws.com/dev/refund",
      },
    },
  },
});
