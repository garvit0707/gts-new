import { ref, readonly } from "vue";
import axios from "axios";
import { setupApiInterceptors } from '~/composables/useApiInterceptor';
import type {
  ApiResponse,
  ApiError,
  AtlasApiMethods,
  SearchInAtlasRequest,
  SearchInAtlasResponse,
  MarkDocumentTrackerRequest,
  MarkDocumentTrackerResponse,
  GenerateDocumentTrackerRequest,
  GenerateDocumentTrackerResponse,
  FindDocumentTrackersRequest,
  FindDocumentTrackersResponse,
  MyBillingRolesResponse,
  BatchRecordRequest,
  BatchRecordResponse,
  SearchVariationRequest,
  SearchVariationResponse,
  LoadAppointmentsRequest,
  LoadAppointmentsResponse,
  LoadUnbatchedRequest,
  LoadUnbatchedResponse,
  Applicant,
  AtlasCallResponse,
} from "./types/atlas.types";

// Helper function to decompress data - preserving original logic
async function decompress(data: any): Promise<any> {
  try {
    // Only decompress on client side
    if (process.client) {
      const { decompress: decompressLib } = await import('compress-json')
      return decompressLib(data)
    } else {
      return data
    }
  } catch (error) {
    return data
  }
}

/**
 * Atlas API composable - handles Atlas search, document tracking, and appointment operations
 * Preserves exact API calls from the original services/atlas.ts implementation
 */
export const useAtlasApi = () => {
  const config = useRuntimeConfig();
  const { $apiClient } = useNuxtApp();

  // Create dedicated Atlas API client with correct base URL
  const atlasClient = axios.create({
    baseURL: config.public.searchAtlasUrl,
    timeout: 30000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Setup comprehensive interceptors (includes token validation and 401 handling)
  setupApiInterceptors(atlasClient);
  const loading = ref(false);
  const error = ref<ApiError | null>(null);

  // Helper function to handle API calls with loading state
  const handleApiCall = async <T>(
    apiCall: () => Promise<ApiResponse<T>>
  ): Promise<T> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiCall();
      return response.data;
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

  // Utility methods for ACS UID handling - preserving exact logic
  const isAcsUid = (uid: string): boolean => {
    return uid && uid.startsWith("ACS_");
  };

  const ensureAcsPrefix = (uid: string, isAcs: boolean): string => {
    if (isAcs && uid && !isAcsUid(uid)) {
      return `ACS_${uid}`;
    }
    return uid;
  };

  /**
   * Internal Atlas Call - Preserves exact implementation
   * Original: this.apiClient.post(`${process.env.searchAtlasUrl || '/atlas'}/${endpoint}`, options)
   * Fixed: Use dedicated Atlas client with correct base URL
   */
  const intDoAtlasCall = async (
    endpoint: string,
    options: any
  ): Promise<AtlasCallResponse> => {
    const items = await atlasClient.post(`/${endpoint}`, options);

    try {
      if (items.data.body) {
        items.data = JSON.parse(items.data.body);
      }
    } catch (error) {
      items.data = items.data.body;
    }

    return items;
  };

  /**
   * My Billing Roles - Preserves exact implementation
   * Original: this.intDoAtlasCall('my_prefixes', {}).then((response: any) => response.data)
   */
  const doMyBillingRoles = async (): Promise<MyBillingRolesResponse> => {
    const response = await intDoAtlasCall("my_prefixes", {});
    return response.data;
  };

  /**
   * Search in Atlas - Preserves exact implementation with retry logic and array support
   * Original: Complex implementation with ACS prefix handling, array processing, and retry logic
   */
  const doSearchInAtlas = async (
    refid: string | string[],
    field_name = "uid",
    atlas360 = true,
    isAcs = false
  ): Promise<ApiResponse<SearchInAtlasResponse>> => {
    // Handle both single refid and array of refids
    let searchTerms: string[] | string;
    if (Array.isArray(refid)) {
      // Process array of refids
      searchTerms = refid.map((id) => {
        // Apply ACS prefix if needed
        let processedId = id;
        if ((field_name === "uid" || field_name === "UID__c") && isAcs) {
          processedId = ensureAcsPrefix(id, true);
        }
        return processedId;
      });
    } else {
      // Process single refid
      let processedId = refid;
      if ((field_name === "uid" || field_name === "UID__c") && isAcs) {
        processedId = ensureAcsPrefix(refid, true);
      }
      searchTerms = processedId;
    }

    let attempt = 0;
    const maxAttempts = 2;
    while (attempt < maxAttempts) {
      try {
        const result = await intDoAtlasCall("search_in_atlas", {
          search_term: searchTerms,
          search_field: field_name,
          atlas360,
        });
        return result;
      } catch (error: any) {
        attempt++;
        if (attempt >= maxAttempts || error.response?.status !== 504) {
          throw error;
        }
        console.log("retrying search in Atlas!!!", error);
      }
    }

    // TypeScript requires a return statement here
    throw new Error("Search in Atlas failed after retries");
  };

  /**
   * Unbatch Record - Preserves exact implementation
   * Original: params.action = 'unbatched'; return this.intDoAtlasCall('batch_record', params)
   */
  const doUnbatchRecord = async (
    params: BatchRecordRequest
  ): Promise<ApiResponse<BatchRecordResponse>> => {
    const requestParams = { ...params, action: "unbatched" as const };
    return intDoAtlasCall("batch_record", requestParams);
  };

  /**
   * Remove from Batch - Preserves exact implementation
   * Original: params.action = 'remove'; return this.intDoAtlasCall('batch_record', params)
   */
  const doRemoveFromBatch = async (
    params: BatchRecordRequest
  ): Promise<ApiResponse<BatchRecordResponse>> => {
    const requestParams = { ...params, action: "remove" as const };
    return intDoAtlasCall("batch_record", requestParams);
  };

  /**
   * Search Variation in Atlas - Preserves exact implementation with ACS handling
   * Original: Complex implementation with ACS prefix handling for applicant UID
   */
  const doSearchVariationInAtlas = async (
    applicant: Applicant,
    isAcs = false
  ): Promise<ApiResponse<SearchVariationResponse>> => {
    // If applicant has UID, apply ACS prefix
    let processedApplicant = applicant;
    if (applicant.UID__c && isAcs) {
      processedApplicant = {
        ...applicant,
        UID__c: ensureAcsPrefix(applicant.UID__c, true),
      };
    }
    return intDoAtlasCall("search_in_atlas", { applicant: processedApplicant });
  };

  /**
   * Find Document Trackers - Preserves exact implementation
   * Original: this.intDoAtlasCall('document_trackers', { consulate, endDate })
   */
  const doFindDocumenTrackers = async (
    consulate: string,
    endDate: string
  ): Promise<ApiResponse<FindDocumentTrackersResponse>> => {
    return intDoAtlasCall("document_trackers", { consulate, endDate });
  };

  /**
   * Mark Document Trackers (Bulk) - Preserves exact implementation
   * Original: this.intDoAtlasCall('mark_dt', updates)
   */
  const doMarkDocumentTrackers = async (
    updates: MarkDocumentTrackerRequest[]
  ): Promise<ApiResponse<MarkDocumentTrackerResponse>> => {
    return intDoAtlasCall("mark_dt", updates);
  };

  /**
   * Mark Document Tracker (Single) - Preserves exact implementation with ACS handling
   * Original: Complex implementation with ACS prefix processing
   */
  const doMarkDocumentTracker = async (
    trackingNumber: string,
    uid: string,
    status: string,
    atlas360 = true,
    isAcs = false
  ): Promise<ApiResponse<MarkDocumentTrackerResponse>> => {
    const processedUid = ensureAcsPrefix(uid, isAcs);

    return intDoAtlasCall("mark_dt", {
      trackingNumber,
      uid: processedUid,
      newStatus: status,
      atlas360,
    });
  };

  /**
   * Generate Document Tracker - Preserves exact implementation with all parameters
   * Original: Complex implementation with ACS prefix handling and spread operator
   */
  const doGenerateDocumentTracker = async (
    contact_id: string,
    uid: string,
    passport_number: string,
    awb: string,
    batch_id: any,
    status = "Origination Scan",
    productCode: string | null = null,
    atlas360 = true,
    applicant: Applicant = {},
    isAcs = false
  ): Promise<ApiResponse<GenerateDocumentTrackerResponse>> => {
    const processedUid = ensureAcsPrefix(uid, isAcs);

    return await intDoAtlasCall("document_tracker", {
      contact_id,
      uid: processedUid,
      passport_number,
      awb,
      batch_id,
      status,
      productCode,
      atlas360,
      ...applicant,
    });
  };

  /**
   * Load Unbatched - Preserves exact implementation
   * Original: this.intDoAtlasCall('load_unbatched', { date })
   */
  const doLoadUnbatched = async (
    date: string
  ): Promise<ApiResponse<LoadUnbatchedResponse>> => {
    return intDoAtlasCall("load_unbatched", { date });
  };

  /**
   * Process Batch - Preserves exact implementation with decompression logic
   * Original: Complex implementation with decompression, sorting, and status handling
   */
  const doProcessBatch = async (
    batch_id: string,
    status: string | null = null
  ): Promise<any> => {
    const items = await intDoAtlasCall("process_batch", {
      batch_id,
      status,
    }).then(async (results: any) => {
      const decompressedData = await decompress(results.data);
      results.data = decompressedData.body;
      return results;
    });

    if (items.data) {
      items.data.sort((a: any, b: any) => {
        if (a.index === undefined && b.index === undefined) {
          return 0;
        }
        if (a.index === undefined) {
          return 1;
        }
        if (b.index === undefined) {
          return -1;
        }
        return a.index - b.index;
      });
    }

    return items;
  };

  /**
   * Convert Batch - Preserves exact implementation
   * Original: this.intDoAtlasCall('process_batch', { batch_id, status: null, convert: true })
   */
  const doConvertBatch = async (batch_id: string): Promise<any> => {
    return intDoAtlasCall("process_batch", {
      batch_id,
      status: null,
      convert: true,
    });
  };

  /**
   * Load Appointments - Preserves exact implementation
   * Original: this.intDoAtlasCall('load_appointments', { consulate, beginDate, endDate })
   */
  const doLoadAppointments = async (
    consulate: string,
    beginDate: string,
    endDate: string
  ): Promise<ApiResponse<LoadAppointmentsResponse>> => {
    return intDoAtlasCall("load_appointments", {
      consulate,
      beginDate,
      endDate,
    });
  };

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),

    // Utility methods
    ensureAcsPrefix,
    isAcsUid,

    // API Methods - All with exact signatures from services/atlas.ts
    doMyBillingRoles,
    doSearchInAtlas,
    doUnbatchRecord,
    doRemoveFromBatch,
    doSearchVariationInAtlas,
    doMarkDocumentTracker,
    doMarkDocumentTrackers,
    doGenerateDocumentTracker,
    doFindDocumenTrackers,
    doLoadAppointments,
    doLoadUnbatched,
    doProcessBatch,
    doConvertBatch,
  };
};
