import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global test setup...');
  
  // You can perform any global setup here, such as:
  // - Setting up test databases
  // - Starting mock servers
  // - Preparing test data
  // - Warming up the application
  
  // Example: Pre-warm the application
  if (!process.env.CI) {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    try {
      // Visit the home page to ensure the app is running
      await page.goto(config.projects[0].use.baseURL || 'http://localhost:3000');
      await page.waitForLoadState('networkidle');
      console.log('✅ Application is running and ready for tests');
    } catch (error) {
      console.error('❌ Failed to reach application:', error);
      throw new Error('Application is not running. Please start the dev server.');
    } finally {
      await browser.close();
    }
  }
  
  // Store any global data that tests might need
  process.env.TEST_START_TIME = new Date().toISOString();
  
  console.log('✅ Global setup completed');
}

export default globalSetup;