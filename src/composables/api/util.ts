import axios from "axios";
import { setupApiInterceptors } from '~/composables/useApiInterceptor';

export const useUtilApi = () => {  
  const config = useRuntimeConfig();
  const { $apiClient } = useNuxtApp();

  // Create API client
  const apiClient = axios.create({
    baseURL: config.public.applicationsURL,
    timeout: 30000,
    headers: {
      "Content-Type": "application/json",
    },
  });
  setupApiInterceptors(apiClient);

  // doAwbLookup API call
  const doAwbLookup = async (awb: string) => {
    const items = await apiClient.post(`${process.env.applicationsURL}/awbLookup`, {
      awb: awb.toLowerCase(),
    });
    return items.data;
  }

  // doForceRelationship API call
  const doForceRelationship = async (uuid: string) => {
    const items = await apiClient.post(`${process.env.applicationsURL}/force_relationship`, {
      uuid,
    });
    return items.data;
  }

  // doErrorsSearch API call
  const doErrorsSearch = async (account: string, date: string) => {
    const items = await apiClient.get(`/fees/errors/${account}/${date}`);
    return items.data;
  }

  // doTransactionsSearch API call
  const doTransactionsSearch = async (account: string, date: string) => {
    const items = await apiClient.get(`/fees/transactions/${account}/${date}`);
    return items.data;
  }

  // doDelete API call
  const doDelete = async (hkey: string, rkey: string) => {
    const items = await apiClient.post('/delete', { hkey, rkey });
    return items.data;
  }

  // doUpdate API call
  const doUpdate = async (record: any) => {
    const items = await apiClient.post('/update', { record });
    return items.data;
  }

  // doSaveAppointments API call
  const doSaveAppointments = async (appointments: any) => {
    const items = await apiClient.post('/save_appointments', { appointments });
    return items.data;
  }

  // doSaveReminders API call
  const doSaveReminders = async (awbs: any) => {
    const items = await apiClient.post('/save_reminders', { awbs });
    return items.data;
  }

  // doGetReservations API call
  const doGetReservations = async (city: string) => {
    try {
      const result = await apiClient.get(`/get_hal_reservations/${city}`);
      return result.data;
    } catch (error) {
      throw new Error(`doGetReservations API error: ${error}`);
    }
  }

  // doGetMetrics API call
  const doGetMetrics = async (
    country: string,
    city: string,
    startDate: string,
    endDate: string,
    includeEventData = true,
    includeUidDetails = false
  ) => {
    try {
      const result = await apiClient.get('/get_hal_metrics', {
        params: {
          country,
          city,
          startDate,
          endDate,
          includeEventData,
          includeUidDetails,
        },
      });
      return result.data;
    } catch (error) {
      throw new Error(`doGetMetrics API error: ${error}`);
    }
  }

  // doGetHalReturns API call
  const doGetHalReturns = async (
    cityName: string,
    startDate: string,
    endDate: string,
    appointmentFilter: string | null = null,
    includeDetails = false
  ) => {
    const params: Record<string, any> = {
      cityName,
      startDate,
      endDate,
    };
    if (appointmentFilter !== null) {
      params.appointmentFilter = appointmentFilter;
    }
    if (includeDetails) {
      params.includeDetails = 'true';
    }

    try {
      const result = await apiClient.get('/hal/returns', { params });
      return result.data;
    } catch (error) {
      throw new Error(`doGetHalReturns API error: ${error}`);
    }
  }

  // doGetProfileImage API call
  const doGetProfileImage = async (params: { trackingNumber: string; uid: string }) => {
    try {
      const result = await apiClient.get(`/get_profile_image/${params.trackingNumber}/${params.uid}`);
      return result.data;
    } catch (error) {
      throw new Error(`doGetProfileImage API error: ${error}`);
    }
  }

  // doMoveHALtoDTP API call
  const doMoveHALtoDTP = async (hkey: string, rkey: string, hal: any) => {
    try {
      const result = await apiClient.post('/move_hal_to_dtp', { hkey, rkey, hal });
      return result.data;
    } catch (error) {
      throw new Error(`doMoveHALtoDTP API error: ${error}`);
    }
  }

  // doUpdateHALDocument API call
  const doUpdateHALDocument = async (hkey: string, rkey: string, trackingNumber: string) => {
    try {
      const result = await apiClient.post('/remove_awb_from_hal', { hkey, rkey, trackingNumber });
      return result.data;
    } catch (error) {
      throw new Error(`doUpdateHALDocument API error: ${error}`);
    }
  }

  // doSetupAWB API call
  const doSetupAWB = async (params: any) => {
    try {
      const result = await apiClient.post('/setup_awb', params);
      return result.data;
    } catch (error) {
      throw new Error(`doSetupAWB API error: ${error}`);
    }
  }

  // doProductLookup API call
  const doProductLookup = async (consulate: string, internal_code: string, variant_id: string | null = null) => {
    try {
      const result = await apiClient.post('/product_lookup', { consulate, internal_code, variant_id });
      return result.data;
    } catch (error) {
      throw new Error(`doProductLookup API error: ${error}`);
    }
  }

  // doLoadHal API call
  const doLoadHal = async () => {
    try {
      const result = await apiClient.get('/load_hal');
      return result.data;
    } catch (error) {
      throw new Error(`doLoadHal API error: ${error}`);
    }
  }

  // doLoadDtp API call
  const doLoadDtp = async () => {
    try {
      const result = await apiClient.get('/load_dtp');
      return result.data;
    } catch (error) {
      throw new Error(`doLoadDtp API error: ${error}`);
    }
  }

  // doAddToBin API call
  const doAddToBin = async (city: string, bin: string, divider: string, awb: string) => {
    try {
      const result = await apiClient.post('/add_to_bin', { city, bin, divider, awb });
      return result.data;
    } catch (error) {
      throw new Error(`doAddToBin API error: ${error}`);
    }
  }

  // doListBins API call
  const doListBins = async (city: string) => {
    try {
      const result = await apiClient.get(`/list_bins/${city}`);
      return result.data;
    } catch (error) {
      throw new Error(`doListBins API error: ${error}`);
    }
  }

  // doRemoveFromBin API call
  const doRemoveFromBin = async (awb: string, location: Record<string, any>) => {
    try {
      const result = await apiClient.post('/remove_from_bin', { awb, ...location });
      return result.data;
    } catch (error) {
      throw new Error(`doRemoveFromBin API error: ${error}`);
    }
  }

  // doListBucket API call
  const doListBucket = async (city: string) => {
    if (!city) {
      console.error('City parameter is required');
      return [];
    }
    try {
      const result = await apiClient.get(`/list_bucket/${city.toLowerCase()}`);
      const files = result.data.files || [];
      return files.map((file: any) => ({
        filename: file.metadata.filename,
        presignedUrl: file.url,
        uploadDate: file.metadata.date,
        size: file.size,
      }));
    } catch (error) {
      console.error('Error listing S3 bucket files:', error);
      return [];
    }
  }

  return {
    doAwbLookup,
    doForceRelationship,
    doErrorsSearch,
    doTransactionsSearch,
    doDelete,
    doUpdate,
    doSaveAppointments,
    doSaveReminders,
    doGetReservations,
    doGetMetrics,
    doGetHalReturns,
    doGetProfileImage,
    doMoveHALtoDTP,
    doUpdateHALDocument,
    doSetupAWB,
    doProductLookup,
    doLoadHal,
    doLoadDtp,
    doAddToBin,
    doListBins,
    doRemoveFromBin,
    doListBucket,
  }
}
