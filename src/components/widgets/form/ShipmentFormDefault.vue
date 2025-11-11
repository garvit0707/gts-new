<template>
  <Card class="bg-background my-3 p-3"> <!-- Applicant Info -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <!-- Company or Contact Name -->
      <div>
        <p class="text-sm text-accent-background">Company or Contact Name *</p>
        <Input id="fullname" v-model="localApplicant.Name" type="text" maxlength="35" required class="mt-2 bg-card"
          :class="{ 'border-red-500': errors.fullname }" />
        <p v-if="errors.fullname" class="mt-1 text-sm text-red-600">{{ errors.fullname }}</p>
      </div>

      <!-- Optional Contact Name -->
      <div>
        <p class="text-sm text-accent-background">Optional Contact Name</p>
        <Input id="name2" v-model="localApplicant.Name2" type="text" maxlength="35" class="mt-2 bg-card" />
      </div>

      <!-- Email -->
      <div>
        <p class="text-sm text-accent-background">Email *</p>
        <Input id="email" v-model="localApplicant.Email" type="email" required class="mt-2 bg-card"
          :class="{ 'border-red-500': errors.email }" />
        <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
      </div>

      <!-- Phone -->
      <div>
        <p class="text-sm text-accent-background">Phone</p>
        <Input id="phone" v-model="localApplicant.Phone" type="tel" maxlength="29" placeholder="(###) ### - ####"
          class="mt-2 bg-card" />
      </div>
    </div>

    <!-- Shipping Address -->
    <template v-if="localApplicant.show_address || true">
      <div class="py-4 mt-4 border-t">
        <h2 class="text-lg font-bold text-muted-foreground mb-3">Shipping Address</h2>

        <div class="flex items-center gap-2 text-gray-800 mb-2">
          <p class="min-w-[100px] text-sm text-muted-foreground">Street 1 *</p>
          <Input id="street1" v-model="localApplicant.MailingStreet" type="text" :maxlength="isHal ? undefined : 35"
            required class=" bg-card" :class="{ 'border-red-500': errors.street1 }" />
        </div>
        <p v-if="errors.street1" class="ml-[100px] text-sm text-red-600 mb-2">{{ errors.street1 }}</p>

        <div class="flex items-center gap-2 text-gray-800 mb-2">
          <p class="min-w-[100px] text-sm text-muted-foreground">Street 2</p>
          <Input id="street2" v-model="localApplicant.MailingStreet2" type="text" :maxlength="isHal ? undefined : 35"
            class=" bg-card" />
        </div>

        <div class="flex items-center gap-2 text-gray-800 mb-2">
          <p class="min-w-[100px] text-sm text-muted-foreground">City *</p>
          <Input id="city" v-model="localApplicant.MailingCity" type="text" maxlength="30" required
            :class="{ 'border-red-500': errors.city }" class=" bg-card" />
        </div>
        <p v-if="errors.city" class="ml-[100px] text-sm text-red-600 mb-2">{{ errors.city }}</p>

        <div class="flex items-center gap-2 text-gray-800">
          <p class="min-w-[100px] text-sm text-muted-foreground">Zip Code *</p>
          <Input id="zipcode" v-model="localApplicant.MailingPostalCode" type="text" maxlength="10" required
            :class="{ 'border-red-500': errors.zipcode }" class=" bg-card" />
        </div>
        <p v-if="errors.zipcode" class="ml-[100px] text-sm text-red-600">{{ errors.zipcode }}</p>
      </div>
    </template>
  </Card>

</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import Card from '~/components/ui/Card.vue'
import Input from '~/components/ui/Input.vue'

interface Applicant {
  Name?: string
  Name2?: string
  Email?: string
  Phone?: string
  show_address?: boolean
  MailingStreet?: string
  MailingStreet2?: string
  MailingCity?: string
  MailingPostalCode?: string
  address?: any
}

interface Props {
  applicant: Applicant
}

const props = defineProps<Props>()
const config = useRuntimeConfig()
const emit = defineEmits<{
  setEndpointUrl: [url: string]
  updateApplicant: [applicant: any]
}>()

// Reactive data
const localApplicant = reactive({ ...props.applicant })
const isHal = ref(false)
const errors = reactive({
  fullname: '',
  email: '',
  street1: '',
  city: '',
  zipcode: ''
})

// Watch for prop changes
watch(() => props.applicant, (newApplicant) => {
  Object.assign(localApplicant, newApplicant)
})

// Watch localApplicant changes to emit updateApplicant event
watch(localApplicant, (newVal) => {
  emit('updateApplicant', { ...newVal })
}, { deep: true })

// Methods
const validateField = (field: string, value: string) => {
  switch (field) {
    case 'fullname':
      if (!value.trim()) {
        errors.fullname = 'Company or Contact Name is required'
      } else if (value.length > 35) {
        errors.fullname = 'Name must be 35 characters or less'
      } else {
        errors.fullname = ''
      }
      break
    case 'email':
      if (!value.trim()) {
        errors.email = 'Email is required'
      } else if (!/\S+@\S+\.\S+/.test(value)) {
        errors.email = 'Please enter a valid email address'
      } else {
        errors.email = ''
      }
      break
    case 'street1':
      if (!value.trim()) {
        errors.street1 = 'Street 1 is required'
      } else if (!isHal.value && value.length > 35) {
        errors.street1 = 'Street 1 must be 35 characters or less'
      } else {
        errors.street1 = ''
      }
      break
    case 'city':
      if (!value.trim()) {
        errors.city = 'City is required'
      } else if (value.length > 30) {
        errors.city = 'City must be 30 characters or less'
      } else {
        errors.city = ''
      }
      break
    case 'zipcode':
      if (!value.trim()) {
        errors.zipcode = 'Zip Code is required'
      } else if (value.length > 10) {
        errors.zipcode = 'Zip Code must be 10 characters or less'
      } else {
        errors.zipcode = ''
      }
      break
  }
}

// Watch localApplicant changes for validation
watch(() => localApplicant.Name, (value) => validateField('fullname', value || ''))
watch(() => localApplicant.Email, (value) => validateField('email', value || ''))
watch(() => localApplicant.MailingStreet, (value) => validateField('street1', value || ''))
watch(() => localApplicant.MailingCity, (value) => validateField('city', value || ''))
watch(() => localApplicant.MailingPostalCode, (value) => validateField('zipcode', value || ''))

watch(
  () => props.applicant,
  () => {
    if (localApplicant.Name && localApplicant.Name.length > 35) {
      localApplicant.Name = localApplicant.Name.substring(0, 35)
    }

    if (!props.applicant.Name2) {
      localApplicant.Name2 = props.applicant.Name
    }

    if (localApplicant.Name2 && localApplicant.Name2.length > 35) {
      localApplicant.Name2 = localApplicant.Name2.substring(0, 35)
    }
  },
  { deep: true, immediate: true } // ✅ Important
)

onMounted(() => {
  if (props.applicant) {
    isHal.value = props.applicant?.address === undefined
    emit('setEndpointUrl', config.public.commonLabelUrl  || '')
  }
})
</script>
