import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useSearchApi } from './api/useSearchApi'

export const useProcessPassportsBase = () => {
  const route = useRoute()

  // Configuration state
  const config = ref({
    paidAfter: null,
    isHaloOnly: false,
    country: route.query.country || 'USA',
    productId: null,
    isInboundBatch: false,
    useHal: false,
    printNow: null,
    isAtlas360: route.query.atlas360 === 'true',
    consulate: route.query.consulate || '',
    use_courier: null,
    batch_id: route.query.batch_id || '',
    sort_by: null,
    no_legacy: false,
    ignore_atlas_status: false,
    skip_unpaid: false,
    email_unpaid: false,
    update_atlas: true,
    include_product: false,
    auto: false,
    product_prefix: route.query.product_prefix || '',
    createNow: null,
    isAcs: route.query.isAcs === 'true',
    isUsa: route.query.country === 'USA' || route.query.useUid === 'true'
  })

  // Reactive state for applicant and related data
  const applicant = ref<any>(null)
  const premiumApplicant = ref<boolean>(false)
  const parsedItems = ref<any[]>([])
  const parsedPrimaryApplicantItems = ref<any[]>([])
  const parsedOtherApplicantItems = ref<any[]>([])
  const applicantLoaded = ref<boolean>(false)
  const applicantAlreadyHasAWB = ref<boolean>(false)
  const existingTrackingNumber = ref<string | null>(null)
  const disableComponent = ref<boolean>(false)
  const dbRecord = ref<any>(null)
  const productRecord = ref<any>(null)
  const primaryApplicant = ref<any>(null)
  const otherApplicants = ref<any[]>([])
  const ignoreApplicantChanged = ref<boolean>(false)

  // Computed properties for backward compatibility
  const paidAfter = computed(() => config.value.paidAfter)
  const isHaloOnly = computed(() => config.value.isHaloOnly)
  const country = computed(() => config.value.country)
  const productId = computed(() => config.value.productId)
  const isInboundBatch = computed(() => config.value.isInboundBatch)
  const useHal = computed(() => config.value.useHal)
  const printNow = computed(() => config.value.printNow)
  const isAtlas360 = computed(() => config.value.isAtlas360)
  const consulate = computed(() => config.value.consulate)
  const use_courier = computed(() => config.value.use_courier)
  const batch_id = computed(() => config.value.batch_id)
  const sort_by = computed(() => config.value.sort_by)
  const no_legacy = computed(() => config.value.no_legacy)
  const ignore_atlas_status = computed(() => config.value.ignore_atlas_status)
  const skip_unpaid = computed(() => config.value.skip_unpaid)
  const email_unpaid = computed(() => config.value.email_unpaid)
  const update_atlas = computed(() => config.value.update_atlas)
  const include_product = computed(() => config.value.include_product)
  const auto = computed(() => config.value.auto)
  const product_prefix = computed(() => config.value.product_prefix)
  const createNow = computed(() => config.value.createNow)
  const isAcs = computed(() => config.value.isAcs)
  const isUsa = computed(() => config.value.isUsa)

  // Methods
  const getConfigValue = (key: string) => {
    return config.value[key as keyof typeof config.value]
  }

  const isConfigEnabled = (key: string) => {
    return Boolean(config.value[key as keyof typeof config.value])
  }

  const setConfigValue = (key: string, value: any) => {
    config.value[key as keyof typeof config.value] = value
  }

  // Utility functions adapted from mixin
  const doSearchCache = async (uid: string, isAcsFlag: boolean, searchCache: Record<string, any> = {}) => {
    const cacheKey = `${uid}_${isAcsFlag}`
    if (!(cacheKey in searchCache)) {
      if (isAcsFlag) {
        const result = await apiSearchDoSearchWithDualMode(uid, isAcsFlag)
        searchCache[cacheKey] = result
      } else {
        const processedUid = processUid(uid)
        const result = await apiSearchDoSearch(processedUid, isAcsFlag)
        searchCache[cacheKey] = result
      }
    }
    return searchCache[cacheKey] as { data: { Items: any[] } }
  }

  const { doSearch, doSearchWithDualMode } = useSearchApi()

  const apiSearchDoSearchWithDualMode = async (uid: string, isAcsFlag: boolean): Promise<{ data: { Items: any[] } }> => {
    return await doSearchWithDualMode(uid, isAcsFlag)
  }
  const apiSearchDoSearch = async (uid: string, isAcsFlag: boolean): Promise<{ data: { Items: any[] } }> => {
    return await doSearch(uid, isAcsFlag)
  }
  const processUid = (uid: string): string => {
    // TODO: Implement or import actual UID processing if needed
    // For now, assuming it's a simple function, possibly adding ACS_ prefix if needed
    // Based on usage in the code, it might be defined in acsUidMixin
    return uid // Placeholder, implement based on actual logic
  }

  const formatName = (address: any) => {
    if (!address.name2) {
      return address.name1
    } else if (address.name1 === address.name2) {
      address.name2 = ''
      return address.name1
    } else if (address.name1.endsWith(address.name2)) {
      address.name2 = ''
      return address.name1
    } else if (address.name1.length > 9) {
      return address.name1
    } else {
      const name2 = address.name2
      address.name2 = ''
      return `${address.name1} ${name2}`
    }
  }

  const showAddressForm = (element: any, onlyFulfilled = false) => {
    let result = false

    if (element.address === undefined) {
      if (element.paid && !element.fulfilled) {
        console.log(`Allowing paid record without address for location delivery: ${element?.cart?.internal_code}`)
        result = true
      } else {
        result = false
      }
    } else if (onlyFulfilled && element.fulfilled) {
      result = true
    } else if (element.paid && !element.fulfilled) {
      result = true
    } else if (element.skeletonRecord) {
      result = false
    } else if (!element.fulfilled && element?.product?.product.paid_offline) {
      result = true
    }

    if (result && paidAfter.value && element.paidAt) {
      if (element.paidAt < paidAfter.value) {
        result = false
      }
    }

    if (result && product_prefix.value) {
      result = element?.cart?.internal_code?.startsWith(product_prefix.value)
    }

    if (result) {
      const IW_PRODUCTS = ['ROU-COURIER-004', 'ROU-COURIER-005', 'ROU-COURIER-006']
      const internal_code = element?.cart?.internal_code
      const endsWith001 = internal_code && internal_code.endsWith('001')

      if (endsWith001 || IW_PRODUCTS.includes(internal_code)) {
        console.log(`showAddressForm: endsWith001 is ${endsWith001} and internal_code is ${internal_code}`)
        result = false
      }
    }

    if (result && element?.product?.product?.generate_label === true) {
      console.log(`showAddressForm: ignoring element with generate_label=true for product ${element?.product?.product?.name || 'unknown'}`)
      result = false
    }
    return result
  }

  const populateApplicant = (applicantObj: any, element: any) => {
    console.log(`no_legacy: ${no_legacy.value} ${consulate.value}`)
    if (no_legacy.value) {
      applicantObj.address = element.address
    } else {
      applicantObj.Name = formatName(element.address)
      applicantObj.Name2 = element.address.name2
      applicantObj.MailingStreet = element.address.street1
      applicantObj.MailingStreet2 = element.address.street2
      applicantObj.MailingCity = element.address.city
      applicantObj.MailingState = element.address.state
      applicantObj.MailingPostalCode = element.address.zip
      applicantObj.Email = element.address.email
      applicantObj.Phone = element.address.phone
    }
  }

  const asyncForEach = async (array: any[], callback: (item: any, index: number, arr: any[]) => Promise<void>) => {
    for (let index = 0; index < array.length; index++) {
      await callback(array[index], index, array)
    }
  }

  // Placeholder for doProductLookup API call
  const doProductLookup = async (consulate: string, internalCode: string, selectedVariantId: string) => {
    // TODO: Implement or import actual API call
    return { data: {} }
  }

  // Main loadApplicant function adapted from mixin
  const loadApplicant = async (val: any, onlyFulfilled = false) => {
    if (val) {
      applicantAlreadyHasAWB.value = false
      existingTrackingNumber.value = null
      disableComponent.value = false
      applicantLoaded.value = false
      premiumApplicant.value = false
      parsedItems.value = []
      parsedPrimaryApplicantItems.value = []
      parsedOtherApplicantItems.value = []
      dbRecord.value = null
      productRecord.value = null

      // console.log(`we will lookup ${val.UID__c}`)

      const aItems = isAcs.value
        ? await apiSearchDoSearchWithDualMode(val.UID__c, isAcs.value)
        : await apiSearchDoSearch(val.UID__c, isAcs.value)

      const parsedAItems: { Items: any[] } = aItems.data
      let parsedPAItems: { Items: any[] } | null = null
      const today = new Date().toISOString().split('T')[0]

      if (parsedAItems.Items) {
        parsedAItems.Items.sort((a: any, b: any) => {
          if (!a.createdAt) return -1
          if (!b.createdAt) return 1
          return b.createdAt.localeCompare(a.createdAt)
        })

        parsedAItems.Items.forEach((element: any) => {
          parsedItems.value.push(element)

          if (
            element.tracking_details &&
            element.tracking_details[val.UID__c] &&
            element.fulfilledAt &&
            element.fulfilledAt.startsWith(today)
          ) {
            applicantAlreadyHasAWB.value = true
            existingTrackingNumber.value = element.tracking_details[val.UID__c].trackingNumber
          }

          if (showAddressForm(element, onlyFulfilled) && !premiumApplicant.value) {
            premiumApplicant.value = true
            dbRecord.value = element
            if (element.address) {
              populateApplicant(applicant.value, element)
            }
          }
        })
      }

      if (primaryApplicant.value && !premiumApplicant.value) {
        const paItems = await doSearchCache(primaryApplicant.value.UID__c, isAcs.value)
        parsedPAItems = paItems.data

        if (parsedPAItems && parsedPAItems.Items) {
          const count = parsedPAItems.Items.filter(
            (elem: any) =>
              (elem?.paid || elem?.product?.product.paid_offline) && elem.addressDeletedAt === undefined
          ).length
          const isFixer = count > 2

          for (let index = 0; index < parsedPAItems.Items.length; index++) {
            const element = parsedPAItems.Items[index]
            if (!isFixer || element?.refids?.includes(val.UID__c)) {
              if (
                element.tracking_details &&
                element.tracking_details[val.UID__c] &&
                element.fulfilledAt &&
                element.fulfilledAt.startsWith(today)
              ) {
                applicantAlreadyHasAWB.value = true
                existingTrackingNumber.value = element.tracking_details[val.UID__c].trackingNumber
              }
              parsedPrimaryApplicantItems.value.push(element)

              const isBulkPurchase = element?.cart?.quantity > 1
              if (showAddressForm(element, onlyFulfilled) && isBulkPurchase) {
                premiumApplicant.value = true
                dbRecord.value = element
                if (element.address) {
                  populateApplicant(applicant.value, element)
                }
                break
              }
            }
          }
        }
      }

      if (otherApplicants.value && !premiumApplicant.value) {
        await asyncForEach(otherApplicants.value, async (e: any) => {
          try {
            const paItems = await doSearchCache(e.UID__c, isAcs.value)
            parsedPAItems = paItems.data
            if (parsedPAItems && parsedPAItems.Items) {
              const count = parsedPAItems.Items.filter(
                (elem: any) =>
                  (elem?.paid || elem?.product?.product.paid_offline) && elem.addressDeletedAt === undefined
              ).length
              const isFixer = count > 2

              for (let index = 0; index < parsedPAItems.Items.length; index++) {
                const element = parsedPAItems.Items[index]
                if (!isFixer || element?.refids?.includes(val.UID__c)) {
                  if (
                    element.tracking_details &&
                    element.tracking_details[val.UID__c] &&
                    element.fulfilledAt &&
                    element.fulfilledAt.startsWith(today)
                  ) {
                    applicantAlreadyHasAWB.value = true
                    existingTrackingNumber.value = element.tracking_details[val.UID__c].trackingNumber
                  }
                  parsedOtherApplicantItems.value.push(element)
                  const isBulkPurchase = element?.cart?.quantity > 1
                  if (showAddressForm(element, onlyFulfilled) && isBulkPurchase) {
                    premiumApplicant.value = true
                    dbRecord.value = element
                    if (element.address) {
                      populateApplicant(applicant.value, element)
                    }
                    break
                  }
                }
              }
            }
          } catch (error) {
            console.log(JSON.stringify(error))
          }
        })
      }

      applicant.value.show_address = premiumApplicant.value || (no_legacy.value && !dbRecord.value)

      if (useHal.value && !premiumApplicant.value) {
        applicant.value.show_address = false
      }

      if (include_product.value && dbRecord.value?.cart) {
        // console.log('looking up product')
        // TODO: Implement or import doProductLookup API call
        productRecord.value = await doProductLookup(String(consulate.value), dbRecord.value.cart.internal_code, dbRecord.value.cart.selectedVariantId)
        productRecord.value = productRecord.value.data
      }

      applicantLoaded.value = true
      // console.log(`we are a premium applicant ${premiumApplicant.value} ${JSON.stringify(dbRecord.value)} and should show the address ${applicant.value?.show_address}`)
    }
  }

  // Watcher to trigger loadApplicant on applicant change
  watch(applicant, async (val) => {
    if (val && !ignoreApplicantChanged.value) {
      await loadApplicant(val)
    }
  })

  return {
    // State
    config,
    applicant,
    premiumApplicant,
    parsedItems,
    parsedPrimaryApplicantItems,
    parsedOtherApplicantItems,
    applicantLoaded,
    applicantAlreadyHasAWB,
    existingTrackingNumber,
    disableComponent,
    dbRecord,
    productRecord,
    primaryApplicant,
    otherApplicants,
    ignoreApplicantChanged,

    // Computed
    paidAfter,
    isHaloOnly,
    country,
    productId,
    isInboundBatch,
    useHal,
    printNow,
    isAtlas360,
    consulate,
    use_courier,
    batch_id,
    sort_by,
    no_legacy,
    ignore_atlas_status,
    skip_unpaid,
    email_unpaid,
    update_atlas,
    include_product,
    auto,
    product_prefix,
    createNow,
    isAcs,
    isUsa,

    // Methods
    getConfigValue,
    isConfigEnabled,
    setConfigValue,
    loadApplicant,
    processUid,
    showAddressForm,
    populateApplicant,
    formatName
  }
}
