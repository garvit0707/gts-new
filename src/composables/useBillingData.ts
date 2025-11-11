import { useBillingApi } from '~/composables/api'
import type {
  BillingDayData,
  BillingItem,
  ExportRecord,
  ProcessedBillingData,
  LineItem,
  isBillingDayData,
  isLineItem
} from '../types/billing.types'

export const useBillingData = () => {
  const { getBilling: apiGetBilling } = useBillingApi();

  /**
   * Fetches billing data for a specific month, breaking the request into batches
   * Leverages local caching for performance when available
   * @param {string} month - Month in YYYY-MM format
   * @returns {Promise<BillingDayData[]>} - Combined billing data from all batches
   */
  const fetchBillingDataForMonth = async (
    month: string
  ): Promise<BillingDayData[]> => {
    let results: BillingDayData[] = [];

    try {
      // Make 4 sequential calls with suffixes 0-3
      for (let i = 0; i < 4; i++) {
        const monthWithSuffix = `${month}-${i}`;
        const response = await apiGetBilling(monthWithSuffix, false);

        if (response?.fromS3) {
          // Data was fetched from S3 (either cached or fresh large response)
          if (response.data && response.data.Items) {
            results = [...results, ...response.data.Items];
          }
        } else if (response.cached) {
          // Data from local cache (not S3)
          if (response.data && response.data.Items) {
            results = [...results, ...response.data.Items];
          }
        } else {
          // Fresh API response (direct, not from S3)
          if (response.data && response.data.Items) {
            results = [...results, ...response.data.Items];
          }
        }
      }
    } catch (error) {
      console.error(`Error loading billing data for ${month}:`, error);
    }

    return results;
  };

  /**
   * Processes billing data to compute various metrics
   * @param {BillingDayData[]} items - Billing data items
   * @param {string[] | string} productPrefixes - Product prefixes to filter by
   * @param {boolean} paidOnly - Whether to only include paid records
   * @returns {ProcessedBillingData} - Processed metrics and records for display/export
   */
  const processBillingData = (
    items: BillingDayData[],
    productPrefixes: string[] | string = [],
    paidOnly: boolean = false
  ): ProcessedBillingData => {
    let displayItems = [] as any[];
    let exportRecords = [] as any[];
    let total = 0;
    let paidCount = 0;
    let redirectCount = 0;

    if (!items || items.length === 0) {
      return {
        displayItems,
        exportRecords,
        metrics: { total, paidCount, redirectCount },
      };
    }

    // Convert single prefix to array for consistent processing
    const searchPrefixes =
      Array.isArray(productPrefixes) && productPrefixes.length > 0
        ? productPrefixes
        : productPrefixes
          ? [...productPrefixes]
          : [];

    items.forEach((day) => {
      let products = Object.keys(day.by_product || {});

      products.forEach((product) => {
        let dailyProductCount = 0;

        // Apply product filter - check for exact match or prefix match
        const matchesFilter =
          searchPrefixes.length === 0 ||
          searchPrefixes.includes(product) || // Exact match for full product names
          stringStartsWithAnyArrayElement(product, searchPrefixes); // Prefix match for backward compatibility
          
        if (matchesFilter) {
          const dayRecords = day.by_product[product] || {};

          Object.keys(dayRecords).forEach((key) => {
            const lineItem = dayRecords[key];

            // Apply paid filter if needed
            if (!paidOnly || (paidOnly && lineItem.paidAt)) {
              dailyProductCount += 1;
              total += 1;

              if (lineItem.paidAt) {
                paidCount += 1;
              }

              if (lineItem.isRedirect) {
                redirectCount += 1;
              }

              // Format date for export
              const formattedDate = day.rkey.substring(0, 10);

              // Determine credit status
              let credit = true;
              if (lineItem.credit !== undefined) {
                credit = lineItem.credit;
              }

              // Add to export records
              exportRecords.push({
                product,
                awb: key,
                createdAt: formattedDate,
                paidAt: lineItem.paidAt,
                uid: lineItem.uid,
                credit,
                isRedirect: lineItem.isRedirect || false,
                consulate: lineItem.consulate,
                surchargeAmount: lineItem.surchargeAmount || 0,
              });
            }
          });

          // Only add to display items if there are records for this product/day
          if (dailyProductCount > 0) {
            displayItems.push({
              rkey: day.rkey ? day.rkey.substring(0, 10) : "",
              product,
              totalCount: dailyProductCount,
            });
          }
        }
      });
    });
    return {
      displayItems,
      exportRecords,
      metrics: {
        total,
        paidCount,
        redirectCount,
      },
    };
  };

  /**
   * Helper to check if a string starts with any element in an array
   * @param {string} string - The string to check
   * @param {string[]} array - Array of potential prefixes
   * @returns {boolean} - True if string starts with any array element
   */
    const stringStartsWithAnyArrayElement = (
      string: string,
      array: string[]
    ): boolean => {
      if (!string || !array || array.length === 0) return false;

      const lCaseString = string.toLowerCase();
      for (let i = 0; i < array.length; i++) {
        try {
          if (array[i] && lCaseString.startsWith(array[i].toLowerCase())) {
            return true;
          }
        } catch (error) {
          //ignore..
        }
      }
      return false;
    };

  /**
   * Get an array of months between two dates
   * @param {string} start - Start month in YYYY-MM format
   * @param {string} end - End month in YYYY-MM format
   * @returns {string[]} - Array of months in YYYY-MM format
   */
  const getMonthsInRange = (start: string, end: string): string[] => {
    const result: string[] = [];
    let current = start;

    while (current <= end) {
      result.push(current);

      // Increment month
      const [year, month] = current.split("-").map(Number);
      const nextMonth = month + 1;
      if (nextMonth > 12) {
        current = `${year + 1}-${String(1).padStart(2, "0")}`;
      } else {
        current = `${year}-${String(nextMonth).padStart(2, "0")}`;
      }
    }

    return result;
  };

  /**
   * Prepare chart data from billing data
   * @param {BillingDayData[]} data - Processed billing data
   * @returns {any} - Data formatted for chart component
   */
  const prepareChartData = (data: BillingDayData[]): any => {
    let dataByMonth: Record<
      string,
      { total: number; paid: number; redirects: number }
    > = {};

    data.forEach((day) => {
      const month = day.rkey.substring(0, 7);
      if (!dataByMonth[month]) {
        dataByMonth[month] = { total: 0, paid: 0, redirects: 0 };
      }

      Object.keys(day.by_product || {}).forEach((product) => {
        Object.keys(day.by_product[product] || {}).forEach((key) => {
          const record = day.by_product[product][key];
          dataByMonth[month].total++;

          if (record.paidAt) {
            dataByMonth[month].paid++;
          }

          if (record.isRedirect) {
            dataByMonth[month].redirects++;
          }
        });
      });
    });

    // Sort months chronologically
    const sortedMonths = Object.keys(dataByMonth).sort();

    return {
      labels: sortedMonths,
      datasets: [
        {
          label: "Paid %",
          backgroundColor: "rgba(75, 192, 192, 0.2)",
          borderColor: "rgba(75, 192, 192, 1)",
          borderWidth: 1,
          data: sortedMonths.map((month) => {
            const monthData = dataByMonth[month];
            return monthData.total > 0
              ? ((monthData.paid / monthData.total) * 100).toFixed(1)
              : 0;
          }),
        },
        {
          label: "Redirect %",
          backgroundColor: "rgba(153, 102, 255, 0.2)",
          borderColor: "rgba(153, 102, 255, 1)",
          borderWidth: 1,
          data: sortedMonths.map((month) => {
            const monthData = dataByMonth[month];
            return monthData.total > 0
              ? ((monthData.redirects / monthData.total) * 100).toFixed(1)
              : 0;
          }),
        },
      ],
    };
  };

  return {
    fetchBillingDataForMonth,
    processBillingData,
    stringStartsWithAnyArrayElement,
    getMonthsInRange,
    prepareChartData,
  };
}