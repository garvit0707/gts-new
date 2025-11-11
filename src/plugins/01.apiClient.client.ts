import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { setupApiInterceptors } from '~/composables/useApiInterceptor';

export default defineNuxtPlugin({
  name: 'apiClient',
  setup(nuxtApp) {
  const config = useRuntimeConfig();

  // Create axios instance with base configuration
  const apiClient: AxiosInstance = axios.create({
    baseURL: config.public.applicationsURL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    }
  });

  // Setup comprehensive interceptors (includes token validation and 401 handling)
  setupApiInterceptors(apiClient);
  
  // Add additional request interceptor for User View Mode header
  apiClient.interceptors.request.use(
    (config) => {
      // Debug log for GET requests with params
      if (config.method === 'get' && config.params) {
        console.log('[API Client] GET request to:', config.url);
        console.log('[API Client] Query params:', config.params);
      }
      
      // Import stores inside the interceptor to ensure they're available
      const { $pinia } = nuxtApp;
      
      if ($pinia) {
        try {
          // Get user store through pinia instance
          const userStore = $pinia._s.get('user');
          
          // Add X-User-View-Mode header if userViewMode is true
          if (userStore && userStore.userViewMode) {
            config.headers['X-User-View-Mode'] = 'true';
          }
        } catch (e) {
          // User store might not be initialized yet
        }
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

    return {
      provide: {
        apiClient
      }
    };
  }
});