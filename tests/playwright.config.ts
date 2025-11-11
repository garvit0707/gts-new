import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright Configuration for Comprehensive Testing
 * Supporting all major browsers and devices
 */

export default defineConfig({
  testDir: './tests/e2e',
  
  /* Run tests in files in parallel */
  fullyParallel: true,
  
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/test-results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }]
  ],
  
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    
    /* Take screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Record video on failure */
    video: 'retain-on-failure',
    
    /* Global timeout for all tests */
    actionTimeout: 30000,
    navigationTimeout: 30000,
  },

  /* Configure projects for major browsers */
  projects: [
    // Desktop Browsers
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Additional Chrome-specific settings
        permissions: ['clipboard-read', 'clipboard-write'],
      },
    },

    {
      name: 'firefox',
      use: { 
        ...devices['Desktop Firefox'],
        // Firefox-specific settings
        launchOptions: {
          firefoxUserPrefs: {
            'dom.events.asyncClipboard.readText': true,
            'dom.events.testing.asyncClipboard': true,
          },
        },
      },
    },

    {
      name: 'webkit',
      use: { 
        ...devices['Desktop Safari'],
        // Safari-specific settings
      },
    },

    {
      name: 'edge',
      use: { 
        ...devices['Desktop Edge'],
        // Edge-specific settings
      },
    },

    // Mobile Browsers
    {
      name: 'Mobile Chrome',
      use: { 
        ...devices['Pixel 5'],
      },
    },
    {
      name: 'Mobile Safari',
      use: { 
        ...devices['iPhone 12'],
      },
    },

    // Tablet
    {
      name: 'iPad',
      use: {
        ...devices['iPad Pro'],
      },
    },

    // HALO Theme Testing - Test all 4 themes
    {
      name: 'Dawn Theme',
      use: { 
        ...devices['Desktop Chrome'],
        storageState: {
          cookies: [],
          origins: [{
            origin: process.env.BASE_URL || 'http://localhost:3000',
            localStorage: [
              { name: 'halo-theme', value: 'haloDawn' }
            ]
          }]
        }
      },
    },

    {
      name: 'Night Theme',
      use: { 
        ...devices['Desktop Chrome'],
        storageState: {
          cookies: [],
          origins: [{
            origin: process.env.BASE_URL || 'http://localhost:3000',
            localStorage: [
              { name: 'halo-theme', value: 'haloNight' }
            ]
          }]
        }
      },
    },

    {
      name: 'Nexus Theme',
      use: { 
        ...devices['Desktop Chrome'],
        storageState: {
          cookies: [],
          origins: [{
            origin: process.env.BASE_URL || 'http://localhost:3000',
            localStorage: [
              { name: 'halo-theme', value: 'haloNexus' }
            ]
          }]
        }
      },
    },

    {
      name: 'Legacy Theme',
      use: { 
        ...devices['Desktop Chrome'],
        storageState: {
          cookies: [],
          origins: [{
            origin: process.env.BASE_URL || 'http://localhost:3000',
            localStorage: [
              { name: 'halo-theme', value: 'haloLegacy' }
            ]
          }]
        }
      },
    },
  ],

  /* Run your local dev server before starting the tests */
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },

  /* Test timeouts */
  timeout: 60000,
  expect: {
    timeout: 10000,
  },

  /* Global test setup */
  globalSetup: './tests/global-setup.ts',
  globalTeardown: './tests/global-teardown.ts',
})