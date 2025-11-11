const puppeteer = require('puppeteer');

async function testBillingPage() {
  console.log('🧪 Testing billing page for runtime errors...');
  
  let browser;
  try {
    browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Capture console errors
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Capture page errors
    const pageErrors = [];
    page.on('pageerror', error => {
      pageErrors.push(error.message);
    });
    
    console.log('📍 Navigating to http://localhost:3000/billing');
    await page.goto('http://localhost:3000/billing', { 
      waitUntil: 'networkidle0',
      timeout: 30000 
    });
    
    // Wait a bit for any async errors
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('📊 Test Results:');
    console.log(`   Console Errors: ${consoleErrors.length}`);
    console.log(`   Page Errors: ${pageErrors.length}`);
    
    if (consoleErrors.length > 0) {
      console.log('\n❌ Console Errors:');
      consoleErrors.forEach((error, i) => {
        console.log(`   ${i + 1}. ${error}`);
      });
    }
    
    if (pageErrors.length > 0) {
      console.log('\n❌ Page Errors:');
      pageErrors.forEach((error, i) => {
        console.log(`   ${i + 1}. ${error}`);
      });
    }
    
    if (consoleErrors.length === 0 && pageErrors.length === 0) {
      console.log('\n✅ No errors found! Page loaded successfully.');
    }
    
    // Check if specific elements are present
    const headerExists = await page.$('.magic-header') !== null;
    const tableExists = await page.$('.billing-table') !== null;
    
    // Get page content for debugging
    const bodyText = await page.$eval('body', el => el.textContent.slice(0, 200));
    const currentUrl = page.url();
    
    console.log(`\n🎯 Element Check:`);
    console.log(`   Magic Header: ${headerExists ? '✅' : '❌'}`);
    console.log(`   Billing Table: ${tableExists ? '✅' : '❌'}`);
    console.log(`   Current URL: ${currentUrl}`);
    console.log(`   Body text: ${bodyText}...`);
    
    // Check if there's a Vue app div
    const nuxtApp = await page.$('#__nuxt') !== null;
    console.log(`   Nuxt App Div: ${nuxtApp ? '✅' : '❌'}`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

testBillingPage();