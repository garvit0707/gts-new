<template>
  <div class="min-h-screen bg-gradient-to-br from-background to-muted/20">
    <div class="container mx-auto p-6 max-w-7xl">
      <!-- Header Section with improved spacing and visual hierarchy -->
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-foreground mb-2">Surcharge Configuration</h1>
        <p class="text-muted-foreground">Manage country-specific surcharges and consulate rules</p>
      </div>

      <!-- Control Panel with better visual design -->
      <Card class="mb-6 border-border/50 shadow-sm hover:shadow-md transition-shadow">
        <CardContent class="p-6">
          <div class="flex flex-col lg:flex-row gap-4">
            <!-- Country Selector with improved styling -->
            <div class="lg:w-80">
              <label class="text-sm font-medium text-muted-foreground mb-2 block">
                Select Country
              </label>
              <div class="relative">
                <Select
                  v-model="selectedIso"
                  :options="isoOptions"
                  placeholder="Choose a country..."
                  class="w-full"
                  @update:modelValue="loadSurchargeFile"
                />
                <div class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Icon name="mdi-earth" size="18" class="text-muted-foreground" />
                </div>
              </div>
            </div>

            <!-- Action Buttons with improved grouping and spacing -->
            <div class="flex-1 flex flex-wrap gap-2 lg:justify-end items-end">
              <div class="flex gap-2">
                <Button
                  variant="default"
                  size="default"
                  @click="newFile"
                  class="shadow-sm"
                >
                  <Icon name="mdi-file-plus-outline" size="18" class="mr-2" />
                  New
                </Button>

                <Button
                  variant="outline"
                  size="default"
                  @click="triggerImport"
                  :disabled="!selectedIso"
                >
                  <Icon name="mdi-upload" size="18" class="mr-2" />
                  Import
                </Button>

                <Button
                  variant="outline"
                  size="default"
                  @click="openCloneDialog"
                  :disabled="!selectedIso || !surchargeData"
                >
                  <Icon name="mdi-content-copy" size="18" class="mr-2" />
                  Clone
                </Button>

                <Button
                  variant="outline"
                  size="default"
                  @click="exportJson"
                  :disabled="!selectedIso || !surchargeData"
                >
                  <Icon name="mdi-download" size="18" class="mr-2" />
                  Export
                </Button>
              </div>

              <div class="flex gap-2">
                <Button
                  variant="destructive"
                  size="default"
                  @click="confirmDelete"
                  :disabled="!selectedIso || !surchargeData"
                >
                  <Icon name="mdi-delete-outline" size="18" class="mr-2" />
                  Delete
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  @click="refreshData"
                  :disabled="loadingFile"
                >
                  <Icon name="mdi-refresh" size="20" :class="{ 'animate-spin': loadingFile }" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Loading Indicator -->
      <Transition name="fade">
        <div v-if="loadingFile" class="mb-6">
          <div class="h-1 bg-muted rounded-full overflow-hidden">
            <div class="h-full bg-primary rounded-full animate-progress"></div>
          </div>
        </div>
      </Transition>

      <!-- Main Content Area -->
      <Transition name="slide-fade">
        <div v-if="surchargeData && selectedIso" class="space-y-6">
          <!-- Environment Configuration with improved visual design -->
          <Card class="border-border/50 shadow-sm">
            <CardHeader class="pb-4">
              <div class="flex items-center gap-2">
                <div class="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon name="mdi-cloud-outline" size="18" class="text-primary" />
                </div>
                <CardTitle class="text-lg">Environment Configuration</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div class="space-y-3">
                <p class="text-sm text-muted-foreground">
                  Select environments where consulate rules should be active
                </p>
                <div class="flex flex-wrap gap-6">
                  <label 
                    v-for="env in environments" 
                    :key="env.value"
                    class="flex items-center gap-3 cursor-pointer group"
                  >
                    <Checkbox
                      :id="`env-${env.value}`"
                      :checked="surchargeData.enableConsulateRulesInEnv?.includes(env.value)"
                      @update:checked="toggleEnvironment(env.value)"
                      class="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <div class="flex items-center gap-2">
                      <Icon :name="env.icon" size="16" class="text-muted-foreground group-hover:text-foreground transition-colors" />
                      <span class="text-sm font-medium group-hover:text-foreground transition-colors">
                        {{ env.label }}
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          <!-- Consulate Rules with improved table design -->
          <Card class="border-border/50 shadow-sm">
            <CardHeader class="pb-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <div class="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Icon name="mdi-city" size="18" class="text-blue-500" />
                  </div>
                  <div>
                    <CardTitle class="text-lg">Consulate Rules</CardTitle>
                    <p class="text-sm text-muted-foreground mt-1">
                      Configure city-specific surcharges and prefix rules
                    </p>
                  </div>
                </div>
                <Button size="default" @click="addConsulateRule" class="shadow-sm">
                  <Icon name="mdi-plus" size="18" class="mr-2" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div v-if="consulateRulesArray.length > 0" class="overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr class="border-b border-border">
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">City</th>
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Amount</th>
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Description</th>
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Prefix Type</th>
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Prefixes</th>
                      <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr 
                      v-for="(item, index) in consulateRulesArray" 
                      :key="index"
                      class="border-b border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      <td class="py-3 px-4">
                        <Input
                          v-model="item.city"
                          placeholder="e.g., Berlin"
                          class="w-full min-w-[120px]"
                          @blur="updateConsulateRuleCityKey(index, item.city)"
                        />
                      </td>
                      <td class="py-3 px-4">
                        <Input
                          v-model.number="item.surcharge.amount"
                          type="number"
                          step="0.01"
                          placeholder="10.00"
                          class="w-full min-w-[100px]"
                        />
                      </td>
                      <td class="py-3 px-4">
                        <Input
                          v-model="item.surcharge.description"
                          placeholder="e.g., Regional fee"
                          class="w-full min-w-[150px]"
                        />
                      </td>
                      <td class="py-3 px-4">
                        <Select
                          v-model="item.prefixType"
                          :options="prefixTypeOptions"
                          class="w-full min-w-[130px]"
                        />
                      </td>
                      <td class="py-3 px-4">
                        <div class="min-w-[200px]">
                          <PrefixInput
                            v-model="item.prefixes"
                            :type="item.prefixType"
                            @update:modelValue="updateConsulateRulePrefixes(index, $event)"
                          />
                        </div>
                      </td>
                      <td class="py-3 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          @click="removeConsulateRule(index)"
                          class="hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Icon name="mdi-delete-outline" size="18" />
                        </Button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="py-12 text-center">
                <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-4">
                  <Icon name="mdi-city" size="24" class="text-muted-foreground" />
                </div>
                <p class="text-muted-foreground mb-3">No consulate rules configured</p>
                <Button variant="outline" size="sm" @click="addConsulateRule">
                  <Icon name="mdi-plus" size="16" class="mr-2" />
                  Add Your First Rule
                </Button>
              </div>
            </CardContent>
          </Card>

          <!-- Redirect Fee with improved layout -->
          <Card class="border-border/50 shadow-sm">
            <CardHeader class="pb-4">
              <div class="flex items-center gap-2">
                <div class="h-8 w-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <Icon name="mdi-redirect" size="18" class="text-orange-500" />
                </div>
                <CardTitle class="text-lg">Redirect Fee</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="text-sm font-medium text-muted-foreground mb-2 block">
                    Amount
                  </label>
                  <Input
                    v-model.number="surchargeData.Redirect.amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    class="w-full"
                  />
                </div>
                <div>
                  <label class="text-sm font-medium text-muted-foreground mb-2 block">
                    Description
                  </label>
                  <Input
                    v-model="surchargeData.Redirect.description"
                    placeholder="e.g., Processing fee for redirected packages"
                    class="w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <!-- General Surcharges with improved design -->
          <Card class="border-border/50 shadow-sm">
            <CardHeader class="pb-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <div class="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <Icon name="mdi-cash-plus" size="18" class="text-green-500" />
                  </div>
                  <div>
                    <CardTitle class="text-lg">General Surcharges</CardTitle>
                    <p class="text-sm text-muted-foreground mt-1">
                      Configure prefix-based surcharge rules
                    </p>
                  </div>
                </div>
                <Button size="default" @click="addSurcharge" class="shadow-sm">
                  <Icon name="mdi-plus" size="18" class="mr-2" />
                  Add Surcharge
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div v-if="surchargeData.surcharges?.length > 0" class="space-y-3">
                <div 
                  v-for="(item, index) in surchargeData.surcharges" 
                  :key="index"
                  class="p-4 rounded-lg border border-border/50 hover:border-border hover:bg-muted/30 transition-all"
                >
                  <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div class="md:col-span-5">
                      <label class="text-sm font-medium text-muted-foreground mb-2 block">
                        Prefixes
                      </label>
                      <PrefixInput
                        v-model="item.prefixes"
                        type="included"
                        :show-paste="true"
                        :show-type-indicator="true"
                        placeholder="Enter prefix (e.g., 089, 0172)"
                      />
                    </div>
                    <div class="md:col-span-3">
                      <label class="text-sm font-medium text-muted-foreground mb-2 block">
                        Amount
                      </label>
                      <Input
                        v-model.number="item.amount"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        class="w-full"
                      />
                    </div>
                    <div class="md:col-span-3">
                      <label class="text-sm font-medium text-muted-foreground mb-2 block">
                        Description
                      </label>
                      <Input
                        v-model="item.description"
                        placeholder="Surcharge description"
                        class="w-full"
                      />
                    </div>
                    <div class="md:col-span-1 flex items-end justify-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        @click="removeSurcharge(index)"
                        class="hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Icon name="mdi-delete-outline" size="18" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="py-12 text-center">
                <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-4">
                  <Icon name="mdi-cash-plus" size="24" class="text-muted-foreground" />
                </div>
                <p class="text-muted-foreground mb-3">No surcharges configured</p>
                <Button variant="outline" size="sm" @click="addSurcharge">
                  <Icon name="mdi-plus" size="16" class="mr-2" />
                  Add Your First Surcharge
                </Button>
              </div>
            </CardContent>
          </Card>

          <!-- Product Surcharges with enhanced UI -->
          <Card class="border-border/50 shadow-sm">
            <CardHeader class="pb-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <div class="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Icon name="mdi-package-variant" size="18" class="text-purple-500" />
                  </div>
                  <div>
                    <CardTitle class="text-lg">Product Surcharge Overrides</CardTitle>
                    <p class="text-sm text-muted-foreground mt-1">
                      Set product-specific surcharge amounts
                    </p>
                  </div>
                </div>
                <Button size="default" @click="addProductSurcharge" class="shadow-sm">
                  <Icon name="mdi-plus" size="18" class="mr-2" />
                  Add Override
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div v-if="productSurchargesArray.length > 0" class="overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr class="border-b border-border">
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Product ID</th>
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Base Amount</th>
                      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Override Amount</th>
                      <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr 
                      v-for="(item, index) in productSurchargesArray" 
                      :key="index"
                      class="border-b border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      <td class="py-3 px-4">
                        <Input
                          v-model="item.productId"
                          placeholder="e.g., PROD-001"
                          class="w-full font-mono"
                        />
                      </td>
                      <td class="py-3 px-4">
                        <Input
                          v-model.number="item.baseAmount"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          class="w-full"
                        />
                      </td>
                      <td class="py-3 px-4">
                        <Input
                          v-model.number="item.overrideAmount"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          class="w-full"
                        />
                      </td>
                      <td class="py-3 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          @click="removeProductSurcharge(index)"
                          class="hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Icon name="mdi-delete-outline" size="18" />
                        </Button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="py-12 text-center">
                <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-4">
                  <Icon name="mdi-package-variant" size="24" class="text-muted-foreground" />
                </div>
                <p class="text-muted-foreground mb-3">No product overrides configured</p>
                <Button variant="outline" size="sm" @click="addProductSurcharge">
                  <Icon name="mdi-plus" size="16" class="mr-2" />
                  Add Your First Override
                </Button>
              </div>
            </CardContent>
          </Card>

          <!-- Save Status Card -->
          <Card class="border-border/50 shadow-sm bg-muted/30">
            <CardContent class="p-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <Icon name="mdi-information-outline" size="20" class="text-muted-foreground" />
                  <span class="text-sm text-muted-foreground">
                    Configuration for <strong class="text-foreground">{{ selectedIso?.toUpperCase() }}</strong>
                  </span>
                </div>
                <Button 
                  @click="saveSurchargeFile" 
                  :disabled="saving"
                  class="shadow-sm"
                >
                  <Icon name="mdi-content-save" size="18" class="mr-2" />
                  {{ saving ? 'Saving...' : 'Save Changes' }}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Transition>

      <!-- Empty State -->
      <div v-if="!surchargeData && !selectedIso && !loadingFile && !loadingList" class="mt-12">
        <Card class="border-border/50 shadow-sm">
          <CardContent class="py-16 text-center">
            <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <Icon name="mdi-earth" size="32" class="text-muted-foreground" />
            </div>
            <h3 class="text-lg font-semibold mb-2">No Country Selected</h3>
            <p class="text-muted-foreground mb-6 max-w-md mx-auto">
              Select a country from the dropdown above to view or configure its surcharge settings
            </p>
            <Button @click="() => document.querySelector('select')?.focus()">
              <Icon name="mdi-arrow-up" size="18" class="mr-2" />
              Select Country
            </Button>
          </CardContent>
        </Card>
      </div>

      <!-- Hidden file input -->
      <input
        ref="fileInput"
        type="file"
        accept=".json"
        class="hidden"
        @change="importJson"
      />

      <!-- Clone Dialog -->
      <Dialog v-model:open="showCloneDialog">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clone Configuration</DialogTitle>
            <DialogDescription>
              Copy the current configuration to another country
            </DialogDescription>
          </DialogHeader>
          <div class="space-y-4 py-4">
            <div>
              <label class="text-sm font-medium mb-2 block">
                Target Country Code
              </label>
              <Input
                v-model="cloneIsoInput"
                placeholder="e.g., US, GB, FR"
                class="w-full uppercase"
                maxlength="2"
              />
            </div>
            <p class="text-sm text-muted-foreground">
              This will copy all settings from <strong>{{ selectedIso?.toUpperCase() }}</strong> to the new country.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" @click="showCloneDialog = false">
              Cancel
            </Button>
            <Button @click="cloneSurchargeFile" :disabled="!cloneIsoInput || cloneIsoInput.length !== 2">
              <Icon name="mdi-content-copy" size="18" class="mr-2" />
              Clone Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <!-- Delete Confirmation Dialog -->
      <Dialog v-model:open="showDeleteDialog">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Configuration</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the surcharge configuration for {{ selectedIso?.toUpperCase() }}?
            </DialogDescription>
          </DialogHeader>
          <div class="py-4">
            <Alert variant="destructive">
              <Icon name="mdi-alert" size="18" class="mr-2" />
              <AlertDescription>
                This action cannot be undone. All surcharge settings for this country will be permanently deleted.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button variant="outline" @click="showDeleteDialog = false">
              Cancel
            </Button>
            <Button variant="destructive" @click="deleteSurchargeFile">
              <Icon name="mdi-delete" size="18" class="mr-2" />
              Delete Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <!-- Floating Action Buttons -->
      <HaloFloatingActions
        :actions="fabActions"
        openIcon="mdi-dots-vertical"
        closeIcon="mdi-close"
        mainVariant="default"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import { useSurchargeApi } from '~/composables/api'

// Import shadcn components
// Components are auto-imported by Nuxt from ~/components/ui/

// Import custom prefix input component
import PrefixInput from '~/components/PrefixInput.vue'

// Define layout
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const toast = useToast()
const { doLoadSurchargeList, doLoadSurchargeFile, doSaveSurchargeFile, doDeleteSurchargeFile } = useSurchargeApi()

// Default structure
const DEFAULT_SURCHARGE_DATA = () => ({
  enableConsulateRulesInEnv: [],
  consulateRules: {},
  Redirect: { amount: null, description: '' },
  surcharges: [],
  productSurcharges: {}
})

// State
const selectedIso = ref(null)
const surchargeData = ref(null)
const isoCodes = ref([])
const loadingList = ref(false)
const loadingFile = ref(false)
const saving = ref(false)
const showCloneDialog = ref(false)
const showDeleteDialog = ref(false)
const cloneIsoInput = ref('')
const fileInput = ref(null)

// Environment configuration
const environments = [
  { value: 'development', label: 'Development', icon: 'mdi-code-tags' },
  { value: 'staging', label: 'Staging', icon: 'mdi-test-tube' },
  { value: 'production', label: 'Production', icon: 'mdi-rocket-launch' }
]

// Computed
const isoOptions = computed(() => 
  isoCodes.value.map(iso => ({
    value: iso,
    label: iso.toUpperCase()
  }))
)

const prefixTypeOptions = [
  { value: 'excluded', label: 'Excluded' },
  { value: 'included', label: 'Included' }
]

const consulateHeaders = [
  { text: 'City', value: 'city', width: '20%' },
  { text: 'Amount', value: 'amount', width: '15%' },
  { text: 'Description', value: 'description', width: '20%' },
  { text: 'Type', value: 'prefixType', width: '15%' },
  { text: 'Prefixes', value: 'prefixes', width: '25%' },
  { text: '', value: 'actions', width: '5%' }
]

const consulateRulesArray = computed({
  get() {
    if (!surchargeData.value?.consulateRules) return []
    return Object.entries(surchargeData.value.consulateRules).map(([city, data]) => ({
      city,
      surcharge: data.surcharge || { amount: null, description: '' },
      prefixType: data.prefixType || 'excluded',
      prefixes: Array.isArray(data.prefixes) ? data.prefixes : []
    }))
  },
  set(value) {
    if (!surchargeData.value) return
    const rules = {}
    value.forEach(item => {
      if (item.city) {
        rules[item.city] = {
          surcharge: item.surcharge,
          prefixType: item.prefixType,
          prefixes: Array.isArray(item.prefixes) ? item.prefixes : []
        }
      }
    })
    surchargeData.value.consulateRules = rules
  }
})

const productSurchargesArray = computed({
  get() {
    if (!surchargeData.value?.productSurcharges) return []
    return Object.entries(surchargeData.value.productSurcharges).map(([productId, amounts]) => ({
      productId,
      baseAmount: amounts.baseAmount || 0,
      overrideAmount: amounts.overrideAmount || 0
    }))
  },
  set(value) {
    if (!surchargeData.value) return
    const products = {}
    value.forEach(item => {
      if (item.productId) {
        products[item.productId] = {
          baseAmount: item.baseAmount || 0,
          overrideAmount: item.overrideAmount || 0
        }
      }
    })
    surchargeData.value.productSurcharges = products
  }
})

// Floating Action Button Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-content-save',
    title: 'Save Changes',
    handler: () => saveSurchargeFile(),
    enabled: !!surchargeData.value && !!selectedIso.value && !saving.value,
    variant: 'default'
  },
  {
    icon: 'mdi-file-plus',
    title: 'New File',
    handler: () => newFile(),
    enabled: true
  },
  {
    icon: 'mdi-content-copy',
    title: 'Clone Configuration',
    handler: () => openCloneDialog(),
    enabled: !!selectedIso.value && !!surchargeData.value
  },
  {
    icon: 'mdi-download',
    title: 'Export JSON',
    handler: () => exportJson(),
    enabled: !!surchargeData.value
  }
])

// Methods
const loadIsoCodes = async () => {
  loadingList.value = true
  try {
    const response = await doLoadSurchargeList()
    // The response is already the array, not wrapped in .data
    isoCodes.value = Array.isArray(response) ? response : (response.data || [])
  } catch (error) {
    console.error('Error loading ISO codes:', error)
    toast.error('Failed to load country list')
  } finally {
    loadingList.value = false
  }
}

const loadSurchargeFile = async () => {
  if (!selectedIso.value) {
    surchargeData.value = null
    return
  }

  loadingFile.value = true
  try {
    const response = await doLoadSurchargeFile(selectedIso.value)
    // Handle the response - it might be the data directly or wrapped in .data
    surchargeData.value = response || DEFAULT_SURCHARGE_DATA()
    
    // Ensure arrays are properly initialized
    if (!Array.isArray(surchargeData.value.enableConsulateRulesInEnv)) {
      surchargeData.value.enableConsulateRulesInEnv = []
    }
    if (!Array.isArray(surchargeData.value.surcharges)) {
      surchargeData.value.surcharges = []
    }
    if (!surchargeData.value.consulateRules) {
      surchargeData.value.consulateRules = {}
    }
    if (!surchargeData.value.productSurcharges) {
      surchargeData.value.productSurcharges = {}
    }
    if (!surchargeData.value.Redirect) {
      surchargeData.value.Redirect = { amount: null, description: '' }
    }
    
    toast.success(`Loaded configuration for ${selectedIso.value.toUpperCase()}`)
  } catch (error) {
    console.error('Error loading surcharge file:', error)
    if (error.response?.status === 404) {
      surchargeData.value = DEFAULT_SURCHARGE_DATA()
      toast.info(`No configuration found for ${selectedIso.value.toUpperCase()}. Starting with defaults.`)
    } else {
      toast.error('Failed to load surcharge configuration')
    }
  } finally {
    loadingFile.value = false
  }
}

const saveSurchargeFile = async () => {
  if (!selectedIso.value || !surchargeData.value) return

  saving.value = true
  try {
    // Clean up the data before saving
    const dataToSave = {
      ...surchargeData.value,
      consulateRules: consulateRulesArray.value.reduce((acc, rule) => {
        if (rule.city) {
          acc[rule.city] = {
            surcharge: rule.surcharge,
            prefixType: rule.prefixType,
            prefixes: Array.isArray(rule.prefixes) ? rule.prefixes : []
          }
        }
        return acc
      }, {}),
      productSurcharges: productSurchargesArray.value.reduce((acc, product) => {
        if (product.productId) {
          acc[product.productId] = {
            baseAmount: product.baseAmount || 0,
            overrideAmount: product.overrideAmount || 0
          }
        }
        return acc
      }, {})
    }

    await doSaveSurchargeFile(selectedIso.value, dataToSave)
    toast.success(`Configuration saved for ${selectedIso.value.toUpperCase()}`)
  } catch (error) {
    console.error('Error saving surcharge file:', error)
    toast.error('Failed to save configuration')
  } finally {
    saving.value = false
  }
}

const deleteSurchargeFile = async () => {
  if (!selectedIso.value) return

  try {
    await doDeleteSurchargeFile(selectedIso.value)
    toast.success(`Configuration deleted for ${selectedIso.value.toUpperCase()}`)
    surchargeData.value = null
    selectedIso.value = null
    showDeleteDialog.value = false
    await loadIsoCodes()
  } catch (error) {
    console.error('Error deleting surcharge file:', error)
    toast.error('Failed to delete configuration')
  }
}

const newFile = () => {
  const potentialIso = prompt('Enter a new ISO country code (2 letters):')
  if (!potentialIso || potentialIso.length !== 2) {
    toast.warning('Please enter a valid 2-letter ISO code')
    return
  }
  
  const normalizedIso = potentialIso.toLowerCase()
  if (isoCodes.value.includes(normalizedIso)) {
    toast.warning(`ISO code "${normalizedIso}" already exists. Select it from the list to edit.`)
    return
  }
  
  isoCodes.value.push(normalizedIso)
  isoCodes.value.sort()
  selectedIso.value = normalizedIso
  surchargeData.value = DEFAULT_SURCHARGE_DATA()
  toast.success(`Created new configuration for ${normalizedIso.toUpperCase()}`)
}

const triggerImport = () => {
  fileInput.value?.click()
}

const importJson = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    const text = await file.text()
    const data = JSON.parse(text)
    surchargeData.value = data
    toast.success('Configuration imported successfully')
  } catch (error) {
    console.error('Error importing JSON:', error)
    toast.error('Failed to import configuration. Please check the file format.')
  }
  
  // Clear the input
  event.target.value = ''
}

const exportJson = () => {
  if (!surchargeData.value) return

  const dataStr = JSON.stringify(surchargeData.value, null, 2)
  const blob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `surcharge-${selectedIso.value}.json`
  link.click()
  URL.revokeObjectURL(url)
  toast.success('Configuration exported successfully')
}

const openCloneDialog = () => {
  cloneIsoInput.value = ''
  showCloneDialog.value = true
}

const cloneSurchargeFile = async () => {
  if (!cloneIsoInput.value || !surchargeData.value) return

  const targetIso = cloneIsoInput.value.toLowerCase()
  
  try {
    await doSaveSurchargeFile(targetIso, surchargeData.value)
    
    if (!isoCodes.value.includes(targetIso)) {
      isoCodes.value.push(targetIso)
      isoCodes.value.sort()
    }
    
    selectedIso.value = targetIso
    showCloneDialog.value = false
    toast.success(`Configuration cloned to ${targetIso.toUpperCase()}`)
    await loadSurchargeFile()
  } catch (error) {
    console.error('Error cloning configuration:', error)
    toast.error('Failed to clone configuration')
  }
}

const confirmDelete = () => {
  showDeleteDialog.value = true
}

const refreshData = () => {
  loadSurchargeFile()
}

const toggleEnvironment = (env) => {
  if (!surchargeData.value) return
  
  if (!Array.isArray(surchargeData.value.enableConsulateRulesInEnv)) {
    surchargeData.value.enableConsulateRulesInEnv = []
  }
  
  const index = surchargeData.value.enableConsulateRulesInEnv.indexOf(env)
  if (index > -1) {
    surchargeData.value.enableConsulateRulesInEnv.splice(index, 1)
  } else {
    surchargeData.value.enableConsulateRulesInEnv.push(env)
  }
}

// Consulate Rules Methods
const addConsulateRule = () => {
  const newRules = [...consulateRulesArray.value]
  newRules.push({
    city: '',
    surcharge: { amount: null, description: '' },
    prefixType: 'excluded',
    prefixes: []
  })
  consulateRulesArray.value = newRules
}

const removeConsulateRule = (index) => {
  const newRules = [...consulateRulesArray.value]
  newRules.splice(index, 1)
  consulateRulesArray.value = newRules
}

const updateConsulateRuleCityKey = (index, newCity) => {
  const newRules = [...consulateRulesArray.value]
  newRules[index].city = newCity
  consulateRulesArray.value = newRules
}

const updateConsulateRulePrefixes = (index, prefixes) => {
  const newRules = [...consulateRulesArray.value]
  newRules[index].prefixes = Array.isArray(prefixes) ? prefixes : []
  consulateRulesArray.value = newRules
}

// Surcharge Methods
const addSurcharge = () => {
  if (!surchargeData.value) return
  if (!Array.isArray(surchargeData.value.surcharges)) {
    surchargeData.value.surcharges = []
  }
  surchargeData.value.surcharges.push({
    prefixes: [],
    amount: null,
    description: ''
  })
}

const removeSurcharge = (index) => {
  if (!surchargeData.value?.surcharges) return
  surchargeData.value.surcharges.splice(index, 1)
}

const handlePrefixPaste = (event, item) => {
  const pastedText = event.clipboardData?.getData('text')
  if (!pastedText) return

  event.preventDefault()
  
  // Parse the pasted text (comma or newline separated)
  const prefixes = pastedText
    .split(/[,\n]/)
    .map(p => p.trim())
    .filter(p => p.length > 0)
  
  // Merge with existing prefixes
  const existingPrefixes = Array.isArray(item.prefix) ? item.prefix : []
  item.prefix = [...new Set([...existingPrefixes, ...prefixes])]
  
  toast.success(`Added ${prefixes.length} prefixes`)
}

// Product Surcharge Methods
const addProductSurcharge = () => {
  const newProducts = [...productSurchargesArray.value]
  newProducts.push({
    productId: '',
    baseAmount: 0,
    overrideAmount: 0
  })
  productSurchargesArray.value = newProducts
}

const removeProductSurcharge = (index) => {
  const newProducts = [...productSurchargesArray.value]
  newProducts.splice(index, 1)
  productSurchargesArray.value = newProducts
}

// Lifecycle
onMounted(() => {
  loadIsoCodes()
})
</script>

<style scoped>
/* Animation classes */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.2s ease-in;
}

.slide-fade-enter-from {
  transform: translateY(20px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

/* Progress animation */
@keyframes progress {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

.animate-progress {
  animation: progress 1.5s ease-in-out infinite;
}

/* Custom scrollbar for tables */
.overflow-x-auto {
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.overflow-x-auto::-webkit-scrollbar {
  height: 6px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  background: transparent;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.dark .overflow-x-auto::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
}
</style>