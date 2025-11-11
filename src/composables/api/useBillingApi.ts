import { ref, readonly } from 'vue'
import { useBillingCache } from '@/composables/useCache'
import cacheService from '@/./utils/cache';

import type { 
  ApiResponse, 
  ApiError,
  BillingApiMethods,
  BillingRequest,
  BillingResponse,
  BatchBillingRequest,
  BatchBillingResponse,
  InvoicesRequest,
  InvoicesResponse
} from './types/billing.types'

// Helper function to decompress data - preserving exact logic
async function decompress(data: any): Promise<any> {
  try {
    // Only decompress on client side
    if (process.client) {
      const { decompress: decompressLib } = await import('compress-json')
      console.log('[BillingService] Decompressing data using compress-json library')
      return decompressLib(data)
    } else {
      console.log('[BillingService] Skipping decompression on server side')
      return data
    }
  } catch (error) {
    console.error('[BillingService] Failed to decompress data:', error)
    console.log('[BillingService] Returning original data')
    return data
  }
}

/**
 * Billing API composable - handles billing operations with modern caching
 * Modern Vue 3 implementation with reactive cache state management
 */
export const useBillingApi = () => {
  const { $apiClient } = useNuxtApp();
  const loading = ref(false);
  const error = ref<ApiError | null>(null);
  const progress = ref<{ status: string; message: string } | null>(null);

  // Modern cache composable with reactive state
  const cache = useBillingCache();

  // Helper function to handle API calls with loading state
  const handleApiCall = async <T>(apiCall: () => Promise<T>): Promise<T> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiCall();
      return response;
    } catch (err: any) {
      error.value = {
        message: err.message || "API call failed",
        status: err.response?.status,
        code: err.code,
        response: err.response,
      };
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Get Billing - Modern Vue 3 implementation with reactive caching
   * Enhanced with reactive cache state and efficient memory management
   */
  const getBilling = async (
    month: string,
    useCache = false,
    maxRetries = 3
  ): Promise<BillingResponse> => {
    const cacheKey = `billing-${month}`;
    error.value = null;
    loading.value = true;

    const setProgress = (p: { status: string; message: string }) => {
      progress.value = p;
    };

    try {
      if (useCache) {
        const cached = await cacheService.getCache(cacheKey);
        if (cached) {
          console.log(`✅ Using cached billing data for ${month}`);
          setProgress({ status: "complete", message: "Loaded from cache" });
          return {
            data: cached.data,
            cached: true,
            cachedAt: cached.cachedAt,
          };
        }
      }

      console.log(`🔄 Fetching fresh billing data for ${month}`);
      setProgress({
        status: "fetching",
        message: "Requesting billing data...",
      });

      let retryCount = 0;

      while (retryCount <= maxRetries) {
        try {
          const response = await $apiClient.post("/billing", { month });

          // Handle S3 download
          if (response.data?.downloadUrl) {
            const { downloadUrl, cached: s3Cached, size } = response.data;
            const cacheInfo = s3Cached
              ? " (from cache)"
              : " (generating fresh data)";
            const sizeInfo = size
              ? ` Size: ${(size / 1024 / 1024).toFixed(2)}MB`
              : "";

            setProgress({
              status: "downloading",
              message: `Downloading dataset${cacheInfo}.${sizeInfo}`,
            });

            const s3Response = await fetch(downloadUrl);
            if (!s3Response.ok) throw new Error("Failed to download data");

            const compressedData = await s3Response.json();

            setProgress({
              status: "decompressing",
              message: "Decompressing data...",
            });
            const decompressedData = await decompress(compressedData);

            if (useCache) {
              await cacheService.setCache(cacheKey, decompressedData);
            }

            setProgress({
              status: "complete",
              message: "Data loaded successfully",
            });

            return { data: decompressedData, cached: s3Cached, fromS3: true };
          }

          // Retryable error
          if (response.data?.error && response.data?.retry) {
            throw { status: 503, message: response.data.error, retry: true };
          }

          // Non-retry error
          if (response.data?.error) {
            throw new Error(response.data.error);
          }

          // Direct payload
          setProgress({
            status: "decompressing",
            message: "Processing data...",
          });
          const decompressedData = await decompress(response.data);

          if (useCache) {
            await cacheService.setCache(cacheKey, decompressedData);
          }

          setProgress({
            status: "complete",
            message: "Data loaded successfully",
          });

          return { data: decompressedData, cached: false, fromS3: false };
        } catch (err: any) {
          const isRetryable =
            err.status === 503 ||
            err.retry ||
            (err.response && err.response.status === 503);

          if (isRetryable && retryCount < maxRetries) {
            retryCount++;
            console.log(`⚠️ Retry ${retryCount}/${maxRetries}...`);
            setProgress({
              status: "retrying",
              message: `Service busy, retrying (${retryCount}/${maxRetries})...`,
            });
            await delay(2000 * retryCount);
            continue;
          }

          error.value = {
            message: err.message || String(err),
            status: err.response?.status,
            code: err.code,
            response: err.response,
          };
          setProgress({ status: "error", message: error.value.message });
          throw err;
        }
      }
    } finally {
      loading.value = false;
    }

    // fallback
    throw new Error("Failed to fetch billing data after retries");
  };

  /**
   * Get Batch Billing - Modern Vue 3 implementation with reactive caching
   * Enhanced with automatic cache warming and efficient memory management
   */
  const getBatchBilling = async (
    month: string,
    country: string
  ): Promise<BatchBillingResponse> => {
    return handleApiCall(async () => {
      const cacheKey = `batch-billing-${month}-${country}`;

      // Use modern cache composable
      const cached = await cache.get(cacheKey);
      if (cached) {
        console.log(
          `✅ Using cached batch billing data for ${month}, country: ${country}`
        );
        return {
          data: cached,
          cached: true,
          cachedAt: new Date(),
        };
      }

      console.log(
        `🔄 Fetching fresh batch billing data for ${month}, country: ${country}`
      );
      const results = await $apiClient.post("/batch_billing", {
        month,
        country,
      });
      results.data = await decompress(results.data);

      // Cache with modern composable
      await cache.set(cacheKey, results.data);

      return results;
    });
  };

  /**
   * Get Invoices - Preserves exact implementation
   * Original: this.apiClient.post('/invoices', { country, month })
   */
  const getInvoices = async (
    country: string,
    month: string
  ): Promise<ApiResponse<InvoicesResponse>> => {
    return $apiClient.post("/invoices", { country, month });
  };

  /**
   * Prefetch billing data for multiple months
   */
  const prefetchBillingData = async (months: string[]): Promise<void> => {
    await cache.prefetch(months, async (month) => {
      const response = await $apiClient.post("/billing", { month });
      return await decompress(response.data);
    });
  };

  /**
   * Warm cache with commonly requested billing data
   */
  const warmBillingCache = async (
    monthsData: Array<{ month: string; data: any }>
  ): Promise<void> => {
    const warmupData = monthsData.map(({ month, data }) => ({
      key: `billing-${month}`,
      data,
    }));
    await cache.warm(warmupData);
  };

  /**
   * Clear billing cache entries
   */
  const clearBillingCache = async (pattern?: string): Promise<void> => {
    if (pattern) {
      // Clear specific pattern (e.g., "billing-2024")
      // Note: This would require extending the cache composable with pattern matching
      console.log(`Clearing cache entries matching: ${pattern}`);
    } else {
      await cache.clear();
    }
  };

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    progress: readonly(progress),

    // Cache state (reactive)
    cacheStats: cache.stats,
    cacheLoading: cache.loading,
    cacheError: cache.error,

    // Core API methods
    getBilling,
    getBatchBilling,
    getInvoices,

    // Advanced caching methods
    prefetchBillingData,
    warmBillingCache,
    clearBillingCache,

    // Direct cache access
    cache: {
      get: cache.get,
      set: cache.set,
      remove: cache.remove,
      clear: cache.clear,
    },
  };
}