import { chromium, FullConfig } from '@playwright/test'

/**
 * Global test setup for Billing Component E2E tests
 * Prepares test environment and authentication
 */

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global test setup...')
  
  const { baseURL } = config.projects[0].use
  const browser = await chromium.launch()
  const page = await browser.newPage()
  
  try {
    // Set up test data and authentication if needed
    console.log('📝 Setting up test environment...')
    
    // Navigate to application
    await page.goto(baseURL || 'http://localhost:3000')
    
    // Setup authentication if required
    // This would depend on your authentication system
    // await page.goto('/login')
    // await page.fill('[name="username"]', process.env.TEST_USERNAME || 'testuser')
    // await page.fill('[name="password"]', process.env.TEST_PASSWORD || 'testpass')
    // await page.click('button[type="submit"]')
    // await page.waitForURL('/dashboard')
    
    // Save authentication state
    // await page.context().storageState({ path: 'tests/auth-state.json' })
    
    // Set up test database or mock API if needed
    console.log('🗄️  Setting up test data...')
    
    // Mock API endpoints for consistent testing
    await page.route('/api/billing', route => {
      const testData = {
        data: {
          Items: [
            {
              rkey: '2024-01-01',
              by_product: {
                'DHL': {
                  'AWB001': {
                    uid: 'user001',
                    paidAt: '2024-01-15',
                    credit: true,
                    isRedirect: false,
                    consulate: 'TEST_CONSULATE',
                    surchargeAmount: 50.00
                  }
                },
                'FedEx': {
                  'AWB002': {
                    uid: 'user002',
                    paidAt: undefined,
                    credit: false,
                    isRedirect: true,
                    consulate: 'TEST_CONSULATE_2',
                    surchargeAmount: 75.00
                  }
                }
              }
            },
            {
              rkey: '2024-01-02',
              by_product: {
                'UPS': {
                  'AWB003': {
                    uid: 'user003',
                    paidAt: '2024-01-16',
                    credit: true,
                    isRedirect: false,
                    consulate: 'TEST_CONSULATE',
                    surchargeAmount: 25.00
                  }
                }
              }
            }
          ]
        }
      }
      
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(testData)
      })
    })
    
    // Mock user roles API
    await page.route('/api/atlas/my_prefixes', route => {
      const userRoles = {
        isAdmin: true,
        productPrefixes: ['DHL', 'FedEx', 'UPS'],
        countries: ['US', 'CA', 'GB']
      }
      
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(userRoles)
      })
    })
    
    // Set up localStorage for theme testing
    await page.evaluate(() => {
      localStorage.setItem('halo-theme', 'haloDawn')
      localStorage.setItem('product_prefix_favorite_groupings', JSON.stringify([
        {
          name: 'Test Favorite',
          prefixes: ['DHL', 'FedEx'],
          isDefault: true
        }
      ]))
    })
    
    console.log('✅ Global setup completed successfully')
    
  } catch (error) {
    console.error('❌ Global setup failed:', error)
    throw error
  } finally {
    await browser.close()
  }
}

export default globalSetup