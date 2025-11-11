# API Setup Documentation

## Overview
The API client has been migrated from Nuxt 2 to Nuxt 3 with the following changes:

### Key Files
- `/src/plugins/apiClient.client.ts` - Axios client configuration with auth interceptors
- `/src/composables/useApi.ts` - API service methods (replaces the old $api services)
- `/src/stores/auth.ts` - Authentication store using AWS Amplify
- `/src/stores/user.ts` - User preferences store

## Configuration

### Environment Variables
Copy `.env.example` to `.env` and configure:

```bash
# API Configuration
NUXT_PUBLIC_API_BASE=https://dev-http-admin.gtspremium.com
NODE_ENV=development

# AWS Cognito Configuration
NUXT_PUBLIC_COGNITO_USER_POOL_ID=eu-west-1_wd2goO87B
NUXT_PUBLIC_COGNITO_CLIENT_ID=6u6fbu3kg0i6tqqa5btt09nm7o
NUXT_PUBLIC_COGNITO_DOMAIN=gtspremium-admin.auth.eu-west-1.amazoncognito.com
NUXT_PUBLIC_AWS_REGION=eu-west-1
```

### API URLs
The API URLs are configured in `nuxt.config.ts`:
- Development: `https://dev-http-admin.gtspremium.com`
- Production: `https://http-api-admin.gtspremium.com`

## Usage

### In Components/Pages
```typescript
import { useApi } from '@/composables/useApi';

const api = useApi();

// Load configuration
const response = await api.configuration.doLoadConfiguration('courier');

// Update configuration
await api.configuration.doUpdateConfiguration(item);
```

### Authentication
The API client automatically adds the authentication token from the auth store to all requests. The token is the ID token from AWS Cognito.

### Headers
- `Authorization`: ID token from AWS Cognito (added automatically)
- `X-User-View-Mode`: Added when user view mode is enabled in the user store

## Migration Notes

### From Nuxt 2
- Replace `this.$api` with `const api = useApi()`
- The response structure remains the same for compatibility
- All service methods return the full axios response object

### Error Handling
- 401 errors automatically redirect to `/login`
- Other errors are logged to console
- API methods return empty data on error to maintain compatibility

## Troubleshooting

### "useUserStore is not defined" Error
This has been fixed by accessing stores through the Pinia instance inside the interceptor.

### API Not Working
1. Check that you're logged in (auth token must be present)
2. Verify the API URLs in nuxt.config.ts
3. Check browser console for specific error messages
4. Ensure CORS is properly configured on the backend

### Testing API
You can test the API directly in any component:
```typescript
const api = useApi();
const testAPI = async () => {
  try {
    const response = await api.configuration.doLoadConfiguration('courier');
    console.log('API Response:', response);
  } catch (error) {
    console.error('API Error:', error);
  }
};
```