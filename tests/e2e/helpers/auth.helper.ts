import { Page } from '@playwright/test';
import testData from '../fixtures/test-data.json';

export class AuthHelper {
  constructor(private page: Page) {}

  /**
   * Generate a mock JWT token for testing
   */
  generateMockJWT(user: typeof testData.testUsers.admin): string {
    const header = {
      alg: 'RS256',
      typ: 'JWT'
    };

    const payload = {
      sub: '1234567890',
      'cognito:username': user.username,
      'cognito:groups': user.groups,
      email: user.email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24), // 24 hours
      aud: 'test-audience',
      iss: 'https://cognito-idp.us-east-1.amazonaws.com/test'
    };

    // Create a mock JWT (not cryptographically valid, but sufficient for testing)
    const encodedHeader = btoa(JSON.stringify(header));
    const encodedPayload = btoa(JSON.stringify(payload));
    const mockSignature = 'mock-signature';

    return `${encodedHeader}.${encodedPayload}.${mockSignature}`;
  }

  /**
   * Authenticate a user by injecting JWT into browser storage
   */
  async authenticateUser(userType: 'admin' | 'regularUser' = 'admin'): Promise<void> {
    const user = testData.testUsers[userType];
    const token = this.generateMockJWT(user);

    // Navigate to the app first
    await this.page.goto('/');

    // Inject the authentication token
    await this.page.evaluate((authData) => {
      const { token, user } = authData;
      
      // Set the JWT token in session storage
      sessionStorage.setItem('idToken', token);
      
      // Parse token and set up Pinia auth store
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      const authState = {
        isLoggedIn: true,
        user: {
          username: payload['cognito:username'],
          email: payload.email,
          groups: payload['cognito:groups'],
          'cognito:groups': payload['cognito:groups'],
          attributes: [
            { Name: 'email', Value: payload.email },
            { Name: 'sub', Value: payload.sub }
          ]
        },
        token: token,
        idToken: token,
        loading: false,
        sessionExpired: false
      };
      
      // Store in localStorage for Pinia persistence
      localStorage.setItem('pinia-auth', JSON.stringify(authState));
    }, { token, user });

    // Reload the page to trigger auth guards
    await this.page.reload();
    
    // Wait for navigation to complete
    await this.page.waitForLoadState('networkidle');
    
    // Verify we're authenticated (should redirect to dashboard)
    await this.page.waitForURL('**/dashboard', { timeout: 5000 });
  }

  /**
   * Logout the current user
   */
  async logout(): Promise<void> {
    await this.page.evaluate(() => {
      sessionStorage.clear();
      localStorage.clear();
    });
    await this.page.reload();
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    return await this.page.evaluate(() => {
      const token = sessionStorage.getItem('idToken');
      const authState = localStorage.getItem('pinia-auth');
      return !!(token && authState);
    });
  }

  /**
   * Get current user's groups
   */
  async getUserGroups(): Promise<string[]> {
    return await this.page.evaluate(() => {
      const authState = localStorage.getItem('pinia-auth');
      if (authState) {
        const parsed = JSON.parse(authState);
        return parsed.user?.['cognito:groups'] || [];
      }
      return [];
    });
  }
}