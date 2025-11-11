import { Browser, Page } from '@playwright/test'

export class AuthHelper {
  constructor(private browser: Browser) {}

  async loginAsAdmin(page: Page) {
    await this.login(page, 'admin@example.com', 'AdminPassword123!')
  }

  async loginAsUser(page: Page) {
    await this.login(page, 'user@example.com', 'UserPassword123!')
  }

  async login(page: Page, email: string, password: string) {
    // Navigate to login page
    await page.goto('/login')
    
    // Fill login form
    await page.fill('[data-testid="email-input"]', email)
    await page.fill('[data-testid="password-input"]', password)
    
    // Submit form
    await page.click('[data-testid="login-button"]')
    
    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard', { timeout: 10000 })
    
    // Verify user is logged in
    await page.waitForSelector('[data-testid="user-menu"]', { timeout: 5000 })
  }

  async logout(page: Page) {
    // Click user menu
    await page.click('[data-testid="user-menu"]')
    
    // Click logout
    await page.click('[data-testid="logout-button"]')
    
    // Wait for redirect to login
    await page.waitForURL('/login', { timeout: 5000 })
  }

  async getCurrentUser(page: Page) {
    // Get user info from auth store
    return await page.evaluate(() => {
      const authStore = (window as any).__pinia?.state?.value?.auth
      return authStore?.user || null
    })
  }

  async isAdmin(page: Page): Promise<boolean> {
    const user = await this.getCurrentUser(page)
    const groups = user?.['cognito:groups'] || user?.groups || []
    return groups.includes('admin') || groups.includes('Admin')
  }

  async hasPermission(page: Page, permission: string): Promise<boolean> {
    const user = await this.getCurrentUser(page)
    const groups = user?.['cognito:groups'] || user?.groups || []
    
    // Admin has all permissions
    if (groups.includes('admin') || groups.includes('Admin')) {
      return true
    }
    
    return groups.includes(permission)
  }

  async mockAdminUser(page: Page) {
    // Mock admin user for testing without real auth
    await page.evaluate(() => {
      const authStore = (window as any).__pinia?.state?.value?.auth
      if (authStore) {
        authStore.isLoggedIn = true
        authStore.user = {
          username: 'admin@example.com',
          email: 'admin@example.com',
          'cognito:groups': ['admin'],
          groups: ['admin']
        }
        authStore.token = 'mock-token'
        authStore.idToken = 'mock-id-token'
      }
    })
  }

  async mockRegularUser(page: Page) {
    // Mock regular user for testing without real auth
    await page.evaluate(() => {
      const authStore = (window as any).__pinia?.state?.value?.auth
      if (authStore) {
        authStore.isLoggedIn = true
        authStore.user = {
          username: 'user@example.com',
          email: 'user@example.com',
          'cognito:groups': ['user'],
          groups: ['user']
        }
        authStore.token = 'mock-token'
        authStore.idToken = 'mock-id-token'
      }
    })
  }
}