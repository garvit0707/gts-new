<template>
  <div class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader title="Country Configuration" description="Manage country-specific product configurations"
        iconName="mdi-globe-model">
        <div class="flex items-center gap-2"> 
          <span>
            {{ filteredCountries.length === 1
        ? filteredCountries.length + ' country configured'
        : filteredCountries.length + ' countries configured' }}
          </span>
          <!-- Refresh -->
          <Button variant="outline" size="sm" @click="loadConfiguration" :disabled="loading">
            <Icon name="refresh" size="16" :class="{ 'animate-spin': loading }" class="mr-2" /> Refresh
          </Button>
          <!-- Add New Country -->
          <Button @click="openAddCountryDialog" size="sm" variant="default">
            <Icon name="mdi-plus" size="16" class="mr-2" />
            Add Country
          </Button>
        </div>
      </PageHeader>
    </Card>
    <!-- Countries Data Table -->
    <DataTable :headers="headers" :items="filteredCountries" :loading="loading" :showHeader="false" :searchable="true"
      :showRefreshButton="false" class="country-data-table" headerIcon="mdi-earth" title="Configured Countries"
      :subTitle="filteredCountries.length === 1
        ? filteredCountries.length + ' country configured'
        : filteredCountries.length + ' countries configured'">
      <template #item.country="{ item }">
        <div class="flex items-center gap-3">
          <div class="w-8 max-h-10 bg-primary rounded-full flex items-center justify-center text-accent-foreground p-1">
            <span class="text-sm font-semibold  uppercase  flex justify-between items-center">{{
              item.country.substring(0, 2) }}</span>
          </div>
          <span class="font-medium  capitalize">{{ item.country }}</span>
        </div>
      </template>

      <template #item.productIds="{ item }">
        <div class="flex flex-wrap gap-2 py-1">
          <div v-for="productId in item.productIds" :key="productId"
            class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-sm font-medium group transition-all bg-primary hover:bg-accent/90 text-accent-foreground hover:text-accent-foreground cursor-pointer">
            <span class="font-mono text-xs">{{ productId }}</span>
            <button @click.stop="confirmProductDeletion(item, productId)"
              class="opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500 dark:hover:text-red-400 -mr-1">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="m18 6-12 12"></path>
                <path d="m6 6 12 12"></path>
              </svg>
            </button>
          </div>
          <div v-if="!item.productIds || item.productIds.length === 0"
            class="text-sm text-muted-foreground italic py-1">
            No products configured
          </div>
        </div>
      </template>

      <template #item.actions="{ item }">
        <div class="flex items-center justify-end">
          <Button variant="outline" size="sm" @click="openManageProductsDialog(item)">
            <svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4"></path>
              <path d="M4 7v10l8 4"></path>
              <path d="M12 11v10"></path>
            </svg>
            Manage Products
          </Button>
        </div>
      </template>
    </DataTable>


    <!-- Add Country Dialog -->
    <Dialog v-model:open="addCountryDialog">
      <div class="bg-card rounded-lg shadow-2xl border min-w-[400px] w-full mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between p-3 border-b bg-background rounded-lg">
          <div class="flex items-center space-x-3">
            <div class="flex items-center justify-center w-8 h-8 bg-primary rounded-lg leading-none">
              <Icon name="mdi-web" size="16" class="text-accent-foreground" />

            </div>
            <h3 class="text-lg font-semibold text-accent-background">Add New Country</h3>
          </div>
          <Button variant="outline" size="sm" @click="addCountryDialog = false" class="leading-none">
            <Icon name="mdi-close" size="16" class="" />
          </Button>
        </div>

        <!-- Content -->
        <div class="p-3 space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-accent-background">Country Name</label>
            <Input v-model="newCountry.name" placeholder="Enter country name" class="w-full"
              @keyup.enter="addCountry" />
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between space-x-3 p-3 border-t  rounded-b-xl">
          <Button variant="outline" @click="addCountryDialog = false" class="px-4">Cancel</Button>
          <Button @click="addCountry" :disabled="!newCountry.name || saving" class="px-4">
            <svg v-if="saving" class="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2">
              <path d="M21 12a9 9 0 11-6.219-8.56"></path>
            </svg>
            Add Country
          </Button>
        </div>
      </div>
    </Dialog>

    <!-- Manage Products Dialog -->
    <Dialog v-model:open="manageProductsDialog">
      <div
        class="bg-background rounded-lg shadow-2xl lg-[80vw] xl:w-[60vw] mx-auto overflow-hidden flex flex-col max-h-[90vh] border nav-scroller">
        <!-- Professional Header -->
        <div class="bg-primary  p-3 border-b flex-shrink-0">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-2xl font-semibold text-accent-foreground">
                Product Management - {{ selectedCountry?.country }}
              </h3>
              <p class="text-sm text-accent-foreground mt-1">
                Manage product configurations for this country
              </p>
            </div>
            <Button variant="outline" size="sm" @click="manageProductsDialog = false"
              class="border border-accent-foreground h-8 w-8 p-0 text-accent-foreground hover:text-accent-foreground/80 hover:border-accent-foreground/80">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m18 6-12 12"></path>
                <path d="m6 6 12 12"></path>
              </svg>
            </Button>
          </div>
        </div>

        <!-- Content -->
        <div class="bg-card p-3 flex-1 overflow-y-auto">
          <!-- Add Product Form -->
          <div class="bg-background rounded-lg shadow-sm border  p-3 mb-3">
            <button @click="showAddForm = !showAddForm" class="flex items-center justify-between w-full text-left">
              <div class="flex items-center space-x-2">
                <Button class="m-0 p-2">
                  <svg class="w-5 h-5 text-accent-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="2">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg></Button>
                <h4 class="text-lg font-semibold text-accent-background">Add New Product</h4>
              </div>
              <svg :class="['w-5 h-5 text-gray-400 transition-transform', showAddForm ? 'rotate-180' : '']"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <div v-if="showAddForm" class="mt-6 space-y-4">
              <div class="flex justify-between gap-5">
                <label class="block min-w-[200px] text-sm font-medium text-accent-background mb-2">Product Code</label>
                <div class="w-full">
                  <Input v-model="newProductId" placeholder="Enter product ID (e.g., SAU, DTP-jeddah)"
                    @keyup.enter="addProductId" class="w-full bg-card" />
                  <p class="text-xs text-accent-background mt-2">Use format: TYPE-location for location-specific
                    products</p>
                </div>
                <Button @click="addProductId" :disabled="!newProductId || saving" class="">
                  <svg v-if="saving" class="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2">
                    <path d="M21 12a9 9 0 11-6.219-8.56"></path>
                  </svg>
                  <svg v-else class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="2">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  Add Product
                </Button>
              </div>

            </div>
          </div>
          <div class="bg-background rounded-lg shadow-sm border  p-3">
            <!-- Search and Filter Bar -->
            <div class="bg-card rounded-lg shadow-sm border  p-2 mb-4">
              <div class="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <h4 class="text-lg font-semibold text-accent-foreground dark:text-white">Active Products</h4>

                <div class="flex items-center space-x-4">
                  <div class="relative">
                    <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                      viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="11" cy="11" r="8"></circle>
                      <path d="m21 21-4.35-4.35"></path>
                    </svg>
                    <Input v-model="productSearch" placeholder="Search products by code, location, or type..."
                      class="pl-10 w-full" />
                  </div>
                  <Button variant="outline" size="sm" @click="selectAll">
                    {{ selectedProducts.length === filteredProducts.length ? 'Deselect All' : 'Select All' }}
                  </Button>
                  <select v-model="productFilter" class="pl-0 pr-4  py-2 border  rounded-lg bg-background text-sm">
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <Button v-if="selectedProducts.length > 0" variant="destructive" size="sm" @click="bulkDelete">
                    Delete Selected ({{ selectedProducts.length }})
                  </Button>
                </div>
              </div>
            </div>

            <!-- Products Section -->
            <div class="space-y-4">
              <!-- Product Cards Grid -->
              <div v-if="filteredProducts && filteredProducts.length > 0"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div v-for="product in filteredProducts" :key="product.id"
                  class="bg-card rounded-lg shadow-sm border  p-2 hover:shadow-md transition-shadow">
                  <!-- Card Header -->
                  <div class="flex items-start justify-between mb-4">
                    <div class="flex items-start space-x-2">
                      <Icon name="mdi-package" size="20" class="text-green-500 leading-none mb-0 mt-1" />
                      <span class="font-mono text-lg font-semibold text-foreground">{{ product.id
                        }}</span>
                    </div>
                    <div class="flex flex-row items-center justify-between gap-3 mt-1">
                      <span
                        class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        Active
                      </span>
                      <Checkbox :modelValue="selectedProducts.includes(product.id)"
                        @update:modelValue="toggleProductSelection(product.id)" size="small" />
                    </div>
                  </div>

                  <!-- Product Details -->
                  <div class=" mb-4">
                    <div class="flex justify-between items-center">
                      <div v-if="product.location" class="flex items-center text-sm text-foreground gap-1">
                        <Icon name="mdi-map-marker" size="16" class=" text-accent-background leading-none mb-0" />
                        <span>{{ product.location }}</span>
                      </div>
                      <div v-else class="flex items-center text-sm text-foreground gap-1">
                        <Icon name="mdi-map-marker-alert" size="16" class="text-accent leading-none mb-0" />
                        <span> No Location</span>
                      </div>
                      <div class="flex items-center space-x-1">
                        <button @click="editProduct(product)"
                          class="px-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
                          title="Edit product">
                          <Icon name="mdi-pencil-box-outline" size="16"
                            class="text-accent-background leading-none mb-0 hover:text-accent" />
                        </button>
                        <button @click="confirmProductDeletion(selectedCountry, product.id)"
                          class="px-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                          title="Delete product">
                          <Icon name="mdi-trash-can" size="16" class="text-accent leading-none mb-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!-- Empty State -->
              <div v-else class="text-center py-12">
                <Icon name="mdi-package-variant-closed-remove" class="text-primary w-12 h-12" />

                <h5 class="text-lg font-medium text-accent-foreground dark:text-white mb-2">No products found</h5>
                <p class="text-sm text-muted-foreground">
                  {{ productSearch ? 'Try adjusting your search criteria' : 'Add your first product to get started' }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="bg-background dark:bg-gray-800 px-6 py-4 border-t dark:border-gray-700 flex-shrink-0">
          <div class="flex items-center justify-between">
            <span class="text-sm text-muted-foreground dark:text-gray-400">
              {{ filteredProducts?.length || 0 }} of {{ selectedCountry?.productIds?.length || 0 }} products
            </span>
            <Button variant="outline" @click="manageProductsDialog = false">
              Close
            </Button>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- Confirm Delete Dialog -->
    <Dialog v-model:open="confirmDialog">
      <div
        class="bg-background  rounded-xl shadow-2xl border  w-[500px]  mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b  ">
          <div class="flex items-center space-x-3">
            <div class="flex items-center justify-center w-8 h-8 bg-primary rounded-lg">
              <svg class="w-5 h-5 text-accent-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2">
                <path d="M3 6h18"></path>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-accent-background">Confirm Deletion</h3>
          </div>
          <Button variant="ghost" size="sm" @click="confirmDialog = false"
            class="h-8 w-8 p-0 text-accent-foreground dark:hover:text-gray-200">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m18 6-12 12"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </Button>
        </div>

        <!-- Content -->
        <div class="px-4 py-6 bg-card">
          <div class="flex items-start space-x-4">
            <div class="flex-shrink-0">
              <div class="flex items-center justify-center w-10 h-10 bg-background border rounded-full">
                <svg class="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="2">
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
                  <path d="M12 9v4"></path>
                  <path d="m12 17 .01 0"></path>
                </svg>
              </div>
            </div>
            <div class="flex-1">
              <p class="text-accent-background font-medium mb-2">
                Delete Product ID?
              </p>
              <p class="text-muted-foreground text-sm">
                Are you sure you want to delete <strong class="text-accent-background">"{{ productToDelete
                  }}"</strong> from
                <strong class="text-accent-background">"{{ selectedCountry?.country }}"</strong>?
              </p>
              <p class="text-muted-foreground text-xs mt-2">
                This action cannot be undone and will be saved immediately.
              </p>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div
          class="flex items-center justify-between space-x-3 p-6 border-t bg-background rounded-b-xl">
          <Button variant="outline" @click="confirmDialog = false" class="px-4">Cancel</Button>
          <Button variant="danger" @click="deleteProductId" :disabled="saving" class="px-4">
            <svg v-if="saving" class="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2">
              <path d="M21 12a9 9 0 11-6.219-8.56"></path>
            </svg>
            <svg v-else class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18"></path>
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
            </svg>
            Delete
          </Button>
        </div>
      </div>
    </Dialog>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import { useConfigurationApi } from '~/composables/api/useConfigurationApi'

// Components are auto-imported by Nuxt from ~/components/ui/

// Define layout
definePageMeta({
  layout: 'dashboard'
})

const toast = useToast()

// API composable
const { doLoadConfiguration, doUpdateCountryConfiguration } = useConfigurationApi()

// State
const loading = ref(false)
const saving = ref(false)
const search = ref('')
const sortBy = ref('country')
const sortDesc = ref(false)

// Dialog states
const addCountryDialog = ref(false)
const manageProductsDialog = ref(false)
const confirmDialog = ref(false)

// Form data
const newCountry = ref({
  name: ''
})
const newProductId = ref('')
const selectedCountry = ref(null)
const productToDelete = ref(null)

// Countries data
const countries = ref([])

// New properties for improved UI
const showAddForm = ref(true)
const productSearch = ref('')
const productFilter = ref('all')
const selectedProducts = ref([])

// Table headers
const headers = [
  { title: 'Country', key: 'country', sortable: true, width: '250px' },
  { title: 'Product IDs', key: 'productIds', sortable: false },
  { title: 'Actions', key: 'actions', sortable: false, width: '180px', align: 'right' }
]

// Computed
const filteredCountries = computed(() => {
  let filtered = countries.value

  // Search filter
  if (search.value) {
    const query = search.value.toLowerCase()
    filtered = filtered.filter(country => 
      country.country.toLowerCase().includes(query) ||
      (country.productIds && country.productIds.some(id => 
        id.toLowerCase().includes(query)
      ))
    )
  }

  return filtered
})

// Transform product IDs into proper objects with location info
const filteredProducts = computed(() => {
  if (!selectedCountry.value || !selectedCountry.value.productIds) {
    return []
  }

  // Transform productIds into product objects
  let products = selectedCountry.value.productIds.map(id => {
    const parts = id.split('-')
    return {
      id: id,
      type: parts[0] || id,
      location: parts.length > 1 ? parts.slice(1).join('-') : null
    }
  })

  // Apply search filter
  if (productSearch.value) {
    const query = productSearch.value.toLowerCase()
    products = products.filter(product => 
      product.id.toLowerCase().includes(query) ||
      (product.location && product.location.toLowerCase().includes(query))
    )
  }

  // Apply status filter
  if (productFilter.value !== 'all') {
    // For now all products are active, but this is where filtering would happen
  }

  return products
})

// Methods
const loadConfiguration = async () => {
  loading.value = true
  try {
    const response = await doLoadConfiguration('countries', 'ALL')
    console.log('Configuration loaded:', response)
    console.log('Response data:', response.data)
    console.log('First item:', response.data?.[0])
    
    // Transform the data structure for the data table
    if (response?.data?.[0]?.configuration) {
      countries.value = Object.entries(response.data[0].configuration).map(
        ([country, productIds]) => ({
          country,
          productIds: productIds || []
        })
      )
      console.log('Countries loaded:', countries.value)
    } else {
      console.log('No configuration found in response')
      countries.value = []
    }
    toast.success('Configuration loaded successfully')
  } catch (error) {
    console.error('Failed to load configuration:', error)
    toast.error('Failed to load configuration')
  } finally {
    loading.value = false
  }
}

const saveConfiguration = async () => {
  try {
    // Transform the data table format back to the server format
    const configuration = Object.fromEntries(
      countries.value.map(({ country, productIds }) => [country, productIds])
    )

    const payload = {
      configuration
    }

    console.log('Saving configuration:', payload)
    
    await doUpdateCountryConfiguration(payload)
    toast.success('Configuration saved successfully')
  } catch (error) {
    console.error('Failed to save configuration:', error)
    toast.error('Failed to save configuration')
    throw error
  }
}

const openAddCountryDialog = () => {
  newCountry.value = { name: '' }
  addCountryDialog.value = true
}

const openManageProductsDialog = (country) => {
  selectedCountry.value = country
  newProductId.value = ''
  showAddForm.value = true
  productSearch.value = ''
  productFilter.value = 'all'
  selectedProducts.value = []
  manageProductsDialog.value = true
}

const addCountry = async () => {
  if (!newCountry.value.name) return

  saving.value = true
  try {
    const country = {
      country: newCountry.value.name.toLowerCase(),
      productIds: []
    }

    countries.value.push(country)
    await saveConfiguration()
    addCountryDialog.value = false
    toast.success('Country added successfully')
  } catch (error) {
    toast.error('Failed to add country')
  } finally {
    saving.value = false
  }
}

const addProductId = async () => {
  if (!newProductId.value || !selectedCountry.value) return

  saving.value = true
  try {
    if (!selectedCountry.value.productIds.includes(newProductId.value)) {
      selectedCountry.value.productIds.push(newProductId.value)
      await saveConfiguration()
      toast.success('Product ID added successfully')
    } else {
      toast.warning('Product ID already exists for this country')
    }

    newProductId.value = ''
  } catch (error) {
    toast.error('Failed to add product ID')
  } finally {
    saving.value = false
  }
}

const confirmProductDeletion = (country, productId) => {
  selectedCountry.value = country
  productToDelete.value = productId
  confirmDialog.value = true
}

const deleteProductId = async () => {
  if (!selectedCountry.value || !productToDelete.value) return

  saving.value = true
  try {
    selectedCountry.value.productIds = selectedCountry.value.productIds.filter(
      (id) => id !== productToDelete.value
    )

    await saveConfiguration()
    confirmDialog.value = false
    toast.success('Product ID deleted successfully')
  } catch (error) {
    toast.error('Failed to delete product ID')
  } finally {
    saving.value = false
  }
}

// Methods for improved modal
const toggleProductSelection = (productId) => {
  const index = selectedProducts.value.indexOf(productId)
  if (index > -1) {
    selectedProducts.value.splice(index, 1)
  } else {
    selectedProducts.value.push(productId)
  }
}

const selectAll = () => {
  if (selectedProducts.value.length === filteredProducts.value.length) {
    selectedProducts.value = []
  } else {
    selectedProducts.value = filteredProducts.value.map(p => p.id)
  }
}

const bulkDelete = async () => {
  if (selectedProducts.value.length === 0) return
  
  const count = selectedProducts.value.length
  const confirmMessage = `Are you sure you want to delete ${count} product${count > 1 ? 's' : ''}?`
  if (!confirm(confirmMessage)) return
  
  saving.value = true
  try {
    // Remove selected products from the country
    selectedCountry.value.productIds = selectedCountry.value.productIds.filter(
      id => !selectedProducts.value.includes(id)
    )
    
    await saveConfiguration()
    selectedProducts.value = []
    toast.success(`${count} product${count > 1 ? 's' : ''} deleted successfully`)
  } catch (error) {
    toast.error('Failed to delete products')
  } finally {
    saving.value = false
  }
}

const editProduct = (product) => {
  // For now, we'll show a simple prompt to edit the product ID
  const newProductId = prompt('Edit product ID:', product.id)
  if (newProductId && newProductId !== product.id) {
    const index = selectedCountry.value.productIds.indexOf(product.id)
    if (index > -1) {
      selectedCountry.value.productIds[index] = newProductId
      saveConfiguration()
      toast.success('Product updated successfully')
    }
  }
}

// Initialize
onMounted(() => {
  loadConfiguration()
})
</script>

<style scoped>
.country-config-page {
  @apply p-6;
}

.country-data-table {
  @apply min-h-[400px];
}
</style>