import { ref } from 'vue'

const mutex = {
  isLocked: false,
  queue: [] as (() => void)[],

  lock(): Promise<void> {
    if (this.isLocked) {
      return new Promise((resolve) => {
        this.queue.push(resolve)
      })
    }
    this.isLocked = true
    return Promise.resolve()
  },

  unlock(): void {
    if (this.queue.length > 0) {
      const resolve = this.queue.shift()
      if (resolve) resolve()
    } else {
      this.isLocked = false
    }
  },
}

interface Config {
  no_legacy: { value: boolean }
  consulate: { value: string }
  product_prefix: { value: string }
  isAcs: { value: boolean }
  country: { value: string }
  use_courier: { value: any }
  update_atlas: { value: boolean }
  ignore_atlas_status: { value: boolean }
  batch_id: { value: string }
  isAtlas360: { value: boolean }
}

interface Api {
  util: {
    doSetupAWB: (params: any) => Promise<any>
  }
  atlas: {
    doGenerateDocumentTracker: (...args: any[]) => Promise<any>
  }
}

interface Auth {
  user: { value: { email?: string } | null }
}

export function useProcessPassportsLogic(config: Config, api: Api, auth: Auth) {
  // Reactive state
  const parsedItems = ref<any[]>([])
  const parsedPrimaryApplicantItems = ref<any[]>([])
  const parsedOtherApplicantItems = ref<any[]>([])
  const snackbar = ref(false)
  const snackbar_message = ref('')
  const snackbar_color = ref('green')
  const disable_component = ref(false)
  const timeout = ref(8000)
  const applicantLoaded = ref(false)
  const applicant = ref<any>(null)
  const db_record = ref<any>(null)
  const product_record = ref<any>(null)
  const primary_applicant = ref<any>(null)
  const other_applicants = ref<any[]>([])
  const premium_applicant = ref(false)
  const existingTrackingNumber = ref<string | null>(null)
  const applicantAlreadyHasAWB = ref(false)

  // Helper functions
  function parseAWBResponse(obj: any): any {
    let trackingNumber: string | undefined

    if (obj.gts && obj.gts.success) {
      trackingNumber = obj.gts.trackingNumber
    }

    if (trackingNumber === undefined) {
      if (obj?.gts?.errorMessage) {
        throw obj.gts.errorMessage
      } else {
        throw -1
      }
    }

    return obj.gts
  }

  function formatName(address: any): string {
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

  function populateApplicant(element: any): void {
    if (!applicant.value) return
    if (config.no_legacy.value) {
      applicant.value.address = element.address
    } else {
      applicant.value.Name = formatName(element.address)
      applicant.value.Name2 = element.address.name2
      applicant.value.MailingStreet = element.address.street1
      applicant.value.MailingStreet2 = element.address.street2
      applicant.value.MailingCity = element.address.city
      applicant.value.MailingState = element.address.state
      applicant.value.MailingPostalCode = element.address.zip
      applicant.value.Email = element.address.email
      applicant.value.Phone = element.address.phone
    }
  }

  async function asyncForEach<T>(array: T[], callback: (item: T, index: number, arr: T[]) => Promise<void>): Promise<void> {
    for (let index = 0; index < array.length; index++) {
      await callback(array[index], index, array)
    }
  }

  async function generateLabel(
    applicantParam: any,
    db_recordParam: any,
    premium_applicantParam: boolean,
    labelEndpoint: string = process.env.commonLabelUrl || ''
  ): Promise<any> {
    const refid = applicantParam.UID__c

    // TODO: Implement AWB guard logic once migrated
    // const guardResult = awbGuard.canCreateAwb(refid)
    // if (!guardResult.allowed) {
    //   snackbar_message.value = guardResult.message
    //   snackbar_color.value = 'orange'
    //   snackbar.value = true
    //   disable_component.value = false
    //   return false
    // }

    disable_component.value = true
    const applicantId = applicantParam.Id
    const passportNumber = applicantParam.Passport_Number__c
    const ourConsulate = config.consulate.value
    const ourProductPrefix = config.product_prefix.value
    const isAcs = config.isAcs.value

    let courier: any = undefined
    if (premium_applicantParam && config.use_courier.value) {
      courier = config.use_courier.value
    }

    await mutex.lock()

    const country = config.country.value ? config.country.value.toLowerCase() : null

    const result = await api.util.doSetupAWB({
      applicant: applicantParam,
      db_record: db_recordParam,
      paid: premium_applicantParam,
      consulate: ourConsulate,
      product_prefix: ourProductPrefix,
      country,
    })

    const hkey = result.data.hkey

    const fetchResult = await fetch(labelEndpoint, {
      method: 'post',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        uuid: hkey,
        admin_portal: true,
        refid,
        courier,
        isAcs,
        createdBy: auth.user.value?.email || 'Unknown',
      }),
    })

    try {
      const s = await fetchResult.text()
      const parsedObject = JSON.parse(s)

      const data = 'data' in parsedObject ? parsedObject.data : parsedObject

      const gtsResponse = parseAWBResponse(data)

      // TODO: Record AWB creation once guard is implemented
      // awbGuard.recordAwb(refid)

      snackbar_message.value = `AWB ${gtsResponse.trackingNumber} created`
      snackbar_color.value = 'green'
      snackbar.value = true

      if (config.update_atlas.value) {
        const newStatus = config.ignore_atlas_status.value
          ? 'Origination Scan'
          : 'Ready For Pickup'

        await api.atlas.doGenerateDocumentTracker(
          applicantId,
          refid,
          passportNumber,
          gtsResponse.trackingNumber,
          config.batch_id.value,
          newStatus,
          db_recordParam?.cart?.internal_code,
          config.isAtlas360.value,
          {},
          isAcs
        )
      }

      return gtsResponse
    } catch (error: any) {
      snackbar_message.value = `AWB failed: ${error}`
      snackbar_color.value = 'red'
      snackbar.value = true
      disable_component.value = false
      return false
    } finally {
      mutex.unlock()
    }
  }

  // TODO: Add loadApplicant, showAddressForm, handlePrintNow, doPrintOne, etc.

  return {
    parsedItems,
    parsedPrimaryApplicantItems,
    parsedOtherApplicantItems,
    snackbar,
    snackbar_message,
    snackbar_color,
    disable_component,
    timeout,
    applicantLoaded,
    applicant,
    db_record,
    product_record,
    primary_applicant,
    other_applicants,
    premium_applicant,
    applicantAlreadyHasAWB,
    existingTrackingNumber,
    generateLabel,
    populateApplicant,
    asyncForEach,
    formatName,
    parseAWBResponse,
  }
}
 