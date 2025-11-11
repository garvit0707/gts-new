import { ref } from 'vue'
import { useAwbCreationGuard } from '~/composables/useAwbCreationGuard'
import { useUtilApi } from '~/composables/api/util'
import { useAtlasApi } from './api';


// Mutex implementation for sequential processing
const mutex = {
  isLocked: ref(false),
  queue: [] as (() => void)[],

  async lock(): Promise<void> {
    if (this.isLocked.value) {
      return new Promise((resolve) => {
        this.queue.push(resolve);
      });
    }
    this.isLocked.value = true;
    return Promise.resolve();
  },

  unlock(): void {
    if (this.queue.length > 0) {
      const resolve = this.queue.shift();
      resolve?.();
    } else {
      this.isLocked.value = false;
    }
  },
};

// AWB Creation Guard
const awbGuard = useAwbCreationGuard();

export const useGenerateLabel = () => {
  const { doSetupAWB } = useUtilApi();
  const { doGenerateDocumentTracker } = useAtlasApi();

  const parseAWBResponse = (obj: any) => {
    let trackingNumber = undefined;

    // common format for all future versions
    if (obj.gts && obj.gts.success) {
      trackingNumber = obj.gts.trackingNumber;
    }

    if (trackingNumber === undefined) {
      // see if we have an error message
      if (obj?.gts?.errorMessage) {
        throw obj.gts.errorMessage;
      } else {
        throw -1;
      }
    }

    return obj.gts;
  };

  const generateLabel = async (
    applicant: any,
    db_record: any,
    premium_applicant: boolean,
    labelEndpoint: string | null,
    config: any,
    snackbar: { message: any; color: any; show: any },
    user: any
  ) => {
    const refid = applicant.UID__c;

    // Check if AWB creation is allowed for this UID
    const guardResult = awbGuard.canCreateAwb(refid);
    if (!guardResult.allowed) {
      snackbar.message.value = guardResult.message;
      snackbar.color.value = "orange";
      snackbar.show.value = true;
      setTimeout(() => {
        snackbar.show.value = false;
      }, 3000);
      return false;
    }

    const applicantId = applicant.Id;
    const passportNumber = applicant.Passport_Number__c;

    let ourConsulate = config.consulate;
    let ourProductPrefix = config.product_prefix;
    const isAcs = config.isAcs;

    let courier = undefined;
    // support dynamic courier when there is a payment for now.
    if (premium_applicant && config.use_courier) {
      courier = config.use_courier;
    }

    // use a mutex to only do one after the other...
    await mutex.lock();

    let country = config.country ? config.country.toLowerCase() : null;
    let result = await doSetupAWB({
      applicant: applicant,
      db_record,
      paid: premium_applicant,
      consulate: ourConsulate,
      product_prefix: ourProductPrefix,
      country,
    }) as any;
    let hkey = result.hkey;

    // 20220204 race condition on the applicant , switch to saving everything in variables first
    if (!labelEndpoint) {
      mutex.unlock();
      throw new Error("labelEndpoint is null or undefined");
    }

    console.log("I am searching for user", user);
    result = await fetch(labelEndpoint, {
      method: "post",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        uuid: hkey,
        admin_portal: true,
        refid,
        courier, // allow us to specify!!
        isAcs, // Add isAcs flag
        createdBy: user?.value?.email || "Unknown", // Track who created the label
      }),
    })
      .then(async (response) => {
        let s = await response.text();
        let parsedObject = JSON.parse(s);

        if ("data" in parsedObject) {
          parsedObject = parsedObject.data;
        }

        let gtsResponse = parseAWBResponse(parsedObject);

        // Record successful AWB creation
        awbGuard.recordAwb(refid);

        snackbar.message.value = `AWB ${gtsResponse.trackingNumber} created`;
        snackbar.color.value = "green";
        snackbar.show.value = true;
        setTimeout(() => {
          snackbar.show.value = false;
        }, 3000);

        if (config.update_atlas) {
          // now send off a request to create a document tracker
          let newStatus = config.ignore_atlas_status
            ? "Origination Scan"
            : "Ready For Pickup";

          // can we pass in product code?
          await doGenerateDocumentTracker(
            applicantId,
            refid,
            passportNumber,
            gtsResponse.trackingNumber,
            config.batch_id,
            newStatus,
            db_record?.cart?.internal_code,
            config.isAtlas360,
            {}, // applicant object
            isAcs // Add isAcs flag
          );
        }

        return gtsResponse;
      })
      .catch((error) => {
        //20230505 - try and add an error message to it
        snackbar.message.value = `AWB failed: ${error}`;
        snackbar.color.value = "red";
        snackbar.show.value = true;
        setTimeout(() => {
          snackbar.show.value = false;
        }, 3000);
        return false;
      })
      .finally(() => {
        mutex.unlock();
      });

    return result;
  };

  return {
    generateLabel,
  };
};
