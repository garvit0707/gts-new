<template>
  <Card class="p-3 mt-3 bg-background space-y-4">
    <div v-for="value in parsedItems" class="grid grid-cols-3 grid-rows-1 gap-4">
      <Card class="p-3 space-y-2">
        <h3 class="text-md text-accent-background border-b">General</h3>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Key</span>
          <span class="text-accent-background">{{ value.hkey || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Created At</span>
          <span class="text-accent-background">{{ value.createdAt || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Main Reference Id</span>
          <span class="text-accent-background">{{ value.refid || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Reference Ids</span>
          <span class="text-accent-background">{{ value.refids ? value.refids.join(', ') : 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Tracking Number</span>
          <span class="text-accent-background">{{ value.trackingNumber || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Paid</span>
          <span class="text-accent-background">{{ value.paid ? 'Yes' : 'No' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Fulfilled</span>
          <span class="text-accent-background">{{ value.fulfilledAt ? 'Yes' : 'No' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">IP Address</span>
          <span class="text-accent-background">{{ value.ipAddress || 'N/A' }}</span>
        </div>
      </Card>
      <Card class="p-3 space-y-2">
        <h3 class="text-md text-accent-background border-b">Address</h3>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Name1</span>
          <span class="text-accent-background">{{ value.address?.name1 || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Name2</span>
          <span class="text-accent-background">{{ value.address?.name2 || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Street 1</span>
          <span class="text-accent-background">{{ value.address?.street1 || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Street 2</span>
          <span class="text-accent-background">{{ value.address?.street2 || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Zip</span>
          <span class="text-accent-background">{{ value.address?.zip || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">City</span>
          <span class="text-accent-background">{{ value.address?.city || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">State</span>
          <span class="text-accent-background">{{ value.address?.state || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Country</span>
          <span class="text-accent-background">{{ value.address?.country || 'N/A' }}</span>
        </div>
      </Card>
      <Card class="p-3 space-y-2">
        <h3 class="text-md text-accent-background border-b">Cart</h3>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Name</span>
          <span class="text-accent-background">{{ value.cart?.name || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Product Code</span>
          <span class="text-accent-background">{{ value.cart?.productCode || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Quantity</span>
          <span class="text-accent-background">{{ value.cart?.quantity || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-muted-foreground">Is Redirect?</span>
          <span class="text-accent-background">{{ value.cart?.isRedirect ? 'Yes' : 'No' }}</span>
        </div>
      </Card>
    </div>
  </Card>
</template>

<script setup lang="ts">
import Card from '~/components/ui/Card.vue'

// Define the prop types
interface ParsedItem {
  hkey?: string
  createdAt?: string
  refid?: string
  refids?: string[]
  trackingNumber?: string
  paid?: boolean
  fulfilledAt?: string
  ipAddress?: string
  address?: {
    name1?: string
    name2?: string
    street1?: string
    street2?: string
    zip?: string
    city?: string
    state?: string
    country?: string
  }
  cart?: {
    name?: string
    productCode?: string
    quantity?: number
    isRedirect?: boolean
  }
}

interface Props {
  parsedItems: ParsedItem[]
}

// Define props with TypeScript
const props = defineProps<Props>()
</script>
