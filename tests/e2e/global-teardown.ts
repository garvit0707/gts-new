import { FullConfig } from '@playwright/test';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global test teardown...');
  
  // You can perform any cleanup here, such as:
  // - Cleaning up test databases
  // - Stopping mock servers
  // - Removing test data
  // - Generating test reports
  
  // Example: Log test duration
  if (process.env.TEST_START_TIME) {
    const startTime = new Date(process.env.TEST_START_TIME);
    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();
    const minutes = Math.floor(duration / 60000);
    const seconds = ((duration % 60000) / 1000).toFixed(0);
    
    console.log(`⏱️  Total test duration: ${minutes}m ${seconds}s`);
  }
  
  // Clean up any resources
  // ...
  
  console.log('✅ Global teardown completed');
}

export default globalTeardown;