<template>
  <div class="email-rule-editor space-y-2" :class="sendEmailImmediately ? 'p-0' : 'p-3 rounded-lg bg-background'">
    <!-- Header -->
    <Card class="p-3">
      <PageHeader :title="'Email Rule Configuration'" :description="'Configure when and how emails should be sent'"
        iconName="mdi-email" :showStatus="false" :showRefresh="false">
        <div class="p-3 bg-background rounded-lg border">
          <div class="flex items-center justify-between gap-5">
            <div class="min-w-[220px]">
              <label class="font-medium text-accent-background">Send Email Immediately</label>
              <p class="text-sm text-muted-foreground">
                {{ sendEmailImmediately ? 'Emails will be sent right away' : 'Emails will be scheduled for later' }}
              </p>
            </div>
            <Switch :modelValue="sendEmailImmediately"
              @update:modelValue="$emit('update:sendEmailImmediately', $event)" />
            <span class="px-2 py-1 text-xs font-medium rounded-full" :class="{
              'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200': sendEmailImmediately,
              'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200': !sendEmailImmediately
            }">
              {{ sendEmailImmediately ? 'Immediate' : 'Scheduled' }}
            </span>
          </div>
        </div>
      </PageHeader>
    </Card>
    <!-- Content -->
    <Card v-if="!sendEmailImmediately" class="p-3">
      <h4 class="font-semibold text-accent-background mb-3 flex items-center leading-none py-2">
        <Icon name="mdi-calendar-clock" size="16" class="mr-2" />
        Schedule Configuration
      </h4>
      <div   class="grid grid-cols-12 gap-4">
        <div class="col-span-12 lg:col-span-6 bg-background rounded-lg p-3 border" >
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Days in Future -->
            <div class="space-y-2">
              <label class="text-sm font-medium text-accent-background flex items-center leading-none">
                <Icon name="mdi-calendar-plus" size="14" class="mr-1 text-accent-background" />
                Days in Future
              </label>

              <input :value="modelValue?.daysInFuture || 0"
                @input="updateRule('daysInFuture', parseInt($event.target.value))" type="number" min="0" placeholder="0"
                class="flex h-9 w-full rounded-md border border-input bg-card dark:bg-gray-800 text-foreground px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 dark:placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" />
              <p class="text-xs text-accent-background">Number of days from today</p>
            </div>

            <!-- Send Time -->
            <div class="space-y-2">
              <label class="text-sm font-medium text-accent-background flex items-center leading-none">
                <Icon name="mdi-clock-outline" size="14" class="mr-1 text-accent-background" />
                Send Time
              </label>
              <input :value="modelValue?.sendTime || '00:00'" @input="updateRule('sendTime', $event.target.value)"
                type="time"
                class="flex h-9 w-full rounded-md border border-input bg-card dark:bg-gray-800 text-foreground px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 dark:placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" />
              <p class="text-xs text-accent-background">24-hour format (HH:MM)</p>
            </div>

            <!-- Timezone -->
            <div class="space-y-2">
              <label class="text-sm font-medium text-accent-background flex items-center leading-none">
                <Icon name="mdi-earth" size="14" class="mr-1 text-accent-background" />
                Timezone
              </label>
              <select :value="modelValue?.timezone || 'UTC'" @change="updateRule('timezone', $event.target.value)"
                class="flex h-9 w-full rounded-md border border-input bg-card dark:bg-gray-800 text-foreground px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 dark:placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                <option v-for="option in timezoneOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
              <p class="text-xs text-accent-background">Select your timezone</p>
            </div>
          </div>
        </div>
        <div  class="col-span-12 text-accent-background lg:col-span-6 bg-background rounded-lg p-3 border flex justify-between">
          <div class="flex justify-between items-start flex-col">
            <div class="flex items-center mb-2 leading-none">
              <Icon name="mdi-information" size="16" class="mr-2" />
              <span class="font-medium">Schedule Preview</span>
            </div>
            <p v-if="modelValue" class="bg-card py-2 px-3 rounded-lg border">{{ getSchedulePreview() }}</p>
          </div>
          <div v-if="modelValue" class="flex justify-between items-center flex-col">
             <button @click="$emit('delete:sendEmailRule')"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded transition-colors">
              <Icon name="mdi-delete" size="16" class="mr-1" />
              Delete Email Rule
            </button>
            <div>
              <h4 class="text-sm font-medium text-accent-background">Danger Zone</h4>
              <p class="text-xs text-muted-foreground">This action cannot be undone</p>
            </div>
           
          </div>
        </div>

      </div>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// UI Components
import Switch from '~/components/ui/Switch.vue';
import Icon from '~/components/ui/Icon.vue';
import Card from './ui/Card.vue';
import PageHeader from './ui/PageHeader.vue';

interface EmailRule {
  daysInFuture?: number;
  sendTime?: string;
  timezone?: string;
}

// Props
const props = defineProps<{
  modelValue?: EmailRule;
  sendEmailImmediately?: boolean;
}>();

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: EmailRule];
  'update:sendEmailImmediately': [value: boolean];
  'delete:sendEmailRule': [];
}>();

// Data
const timezoneOptions = [
  { label: 'UTC', value: 'UTC' },
  { label: 'Eastern Time (New York)', value: 'America/New_York' },
  { label: 'Central Time (Chicago)', value: 'America/Chicago' },
  { label: 'Mountain Time (Denver)', value: 'America/Denver' },
  { label: 'Pacific Time (Los Angeles)', value: 'America/Los_Angeles' },
  { label: 'London', value: 'Europe/London' },
  { label: 'Paris', value: 'Europe/Paris' },
  { label: 'Berlin', value: 'Europe/Berlin' },
  { label: 'Tokyo', value: 'Asia/Tokyo' },
  { label: 'Shanghai', value: 'Asia/Shanghai' },
  { label: 'Kolkata', value: 'Asia/Kolkata' },
  { label: 'Sydney', value: 'Australia/Sydney' },
];

// Methods
const updateRule = (field: keyof EmailRule, value: any) => {
  const updatedRule = {
    ...props.modelValue,
    [field]: value,
  };
  emit('update:modelValue', updatedRule);
};

const getSchedulePreview = () => {
  if (!props.modelValue) return '';
  
  const days = props.modelValue.daysInFuture || 0;
  const time = props.modelValue.sendTime || '00:00';
  const timezone = props.modelValue.timezone || 'UTC';
  
  let dayText = '';
  if (days === 0) {
    dayText = 'Email will be sent today';
  } else if (days === 1) {
    dayText = 'Email will be sent tomorrow';
  } else {
    dayText = `Email will be sent in ${days} days`;
  }
  
  return `${dayText} at ${time} ${timezone}`;
};
</script>

<style scoped>
.email-rule-editor {
  transition: all 0.3s ease;
}

.email-rule-editor:hover {
  transform: translateY(-1px);
}
</style>