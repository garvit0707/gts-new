<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <div class="bg-background border-b border-border/40">
      <div class="container mx-auto px-6 py-8">
        <div class="flex items-center justify-between">
          <div class="space-y-1">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-primary/10 rounded-lg">
                <Icon name="mdi-account-multiple" size="24" class="text-primary" />
              </div>
              <div>
                <h1 class="text-2xl font-semibold tracking-tight">User Management</h1>
                <p class="text-sm text-muted-foreground">Manage users, groups, and permissions</p>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="text-right">
              <p class="text-2xl font-semibold">{{ filteredUsers.length }}</p>
              <p class="text-xs text-muted-foreground">Total Users</p>
            </div>
            <Button @click="openCreateUserDialog" size="default" class="bg-primary hover:bg-primary/90">
              <Icon name="mdi-plus" size="16" class="mr-2" />
              Add User
            </Button>
            <Button
              variant="outline"
              size="icon"
              @click="exportUsers"
              :disabled="users.length === 0"
              title="Export CSV"
              class="h-9 w-9"
            >
              <Icon name="mdi-download" size="18" />
            </Button>
            <Button
              @click="openCreateGroupDialog"
              size="icon"
              variant="outline"
              title="New Group"
              class="h-9 w-9"
            >
              <Icon name="mdi-account-group-outline" size="18" />
            </Button>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-6 pt-8 pb-6">

      <!-- Users Table with DataTable Component -->
      <DataTable
        :items="filteredUsers || []"
        :headers="tableHeaders || []"
        :loading="loading"
        title="User Management"
        header-icon="mdi-account-multiple"
        :show-refresh-button="true"
        :searchable="true"
        search-placeholder="Search users..."
        :paginated="true"
        :items-per-page="25"
        :expandable="true"
        @refresh="refreshData"
        @item-click="handleRowClick"
      >
        <!-- Header Actions Slot ---->
        <template #header-actions>
          <div class="flex items-center gap-2">
            <!-- Group Filter in header -->
            <SelectAutocomplete
              v-model="groupFilters"
              :options="(availableGroups || []).map(g => ({ value: g.GroupName, label: g.GroupName }))"
              placeholder="Filter by groups..."
              multiple
              class="w-64"
              :clearable="true"
            >
              <template #prepend>
                <Icon name="mdi-account-group" size="16" />
              </template>
            </SelectAutocomplete>
          </div>
        </template>

        <!-- Stats Slot -->
        <template #stats>
          <div class="flex items-center gap-6 text-sm">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 rounded-full bg-green-500"></div>
              <span class="text-muted-foreground">Active:</span>
              <span class="font-medium">{{ confirmedCount }}</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 rounded-full bg-yellow-500"></div>
              <span class="text-muted-foreground">Pending:</span>
              <span class="font-medium">{{ pendingCount }}</span>
            </div>
          </div>
        </template>

        <!-- Email Column -->
        <template #item.Email="{ item }">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Icon name="mdi-account" size="16" class="text-primary" />
            </div>
            <div class="min-w-0">
              <div class="font-medium text-sm truncate">{{ item.Email }}</div>
              <div class="text-xs text-muted-foreground font-mono">{{ item.Username }}</div>
            </div>
          </div>
        </template>

        <!-- Status Column -->
        <template #item.UserStatus="{ item }">
          <div class="flex items-center gap-2">
            <div 
              :class="[
                'w-2 h-2 rounded-full',
                item.UserStatus === 'CONFIRMED' ? 'bg-green-500' : 'bg-yellow-500'
              ]"
            ></div>
            <span 
              :class="[
                'text-xs font-medium px-2.5 py-1 rounded-full',
                item.UserStatus === 'CONFIRMED' 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
              ]"
            >
              {{ item.UserStatus === 'CONFIRMED' ? 'Active' : 'Pending' }}
            </span>
          </div>
        </template>

        <!-- Groups Column -->
        <template #item.groups="{ item }">
          <div class="flex items-center gap-2">
            <Icon name="mdi-account-group" size="14" class="text-muted-foreground flex-shrink-0" />
            <span class="text-sm">{{ item.groups?.length || 0 }} group{{ (item.groups?.length || 0) !== 1 ? 's' : '' }}</span>
          </div>
        </template>

        <!-- Actions Column -->
        <template #item.actions="{ item }">
          <div class="flex items-center justify-end gap-1" @click.stop>
            <button
              @click.stop="openAddGroupDialog(item)"
              class="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary rounded-md transition-colors flex items-center justify-center"
              title="Add to Groups"
            >
              <Icon name="mdi-account-plus" size="18" />
            </button>

            <button
              @click.stop="openResetPasswordDialog(item)"
              class="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary rounded-md transition-colors flex items-center justify-center"
              title="Reset Password"
            >
              <Icon name="mdi-lock-reset" size="18" />
            </button>
            
            <button
              @click.stop="viewUserDetails(item)"
              class="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary rounded-md transition-colors flex items-center justify-center"
              title="View Details"
            >
              <Icon name="mdi-eye" size="18" />
            </button>
            
            <button
              @click.stop="toggleUserStatus(item)"
              class="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary rounded-md transition-colors flex items-center justify-center"
              :title="item.UserStatus === 'CONFIRMED' ? 'Disable User' : 'Enable User'"
            >
              <Icon :name="item.UserStatus === 'CONFIRMED' ? 'mdi-account-off' : 'mdi-account-check'" size="18" />
            </button>
            
            <button
              @click.stop="confirmDeleteUser(item)"
              class="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors flex items-center justify-center"
              title="Delete User"
            >
              <Icon name="mdi-delete" size="18" />
            </button>
          </div>
        </template>

        <!-- Expansion Content -->
        <template #expansion="{ item }">
          <div class="p-4 bg-muted/10 border border-border/40 rounded-lg">
            <div class="space-y-4">
              <!-- Groups Section -->
              <div>
                <div class="flex items-center justify-between mb-3">
                  <h4 class="text-sm font-medium flex items-center gap-2">
                    <Icon name="mdi-account-group" size="16" class="text-muted-foreground" />
                    Groups ({{ item.groups?.length || 0 }})
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    @click="openAddGroupDialog(item)"
                    class="h-8"
                  >
                    <Icon name="mdi-plus" size="14" class="mr-1" />
                    Add Group
                  </Button>
                </div>
                
                <div v-if="item.groups?.length" class="space-y-2">
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    <div
                      v-for="group in getVisibleGroups(item)"
                      :key="group"
                      class="flex items-center justify-between p-2.5 bg-background border border-border/60 rounded-md text-sm"
                    >
                      <div class="flex items-center gap-2">
                        <Icon name="mdi-shield-account" size="14" class="text-muted-foreground flex-shrink-0" />
                        <span class="font-medium">{{ group }}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        @click="confirmGroupDeletion(item, group)"
                        class="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Icon name="mdi-close" size="12" />
                      </Button>
                    </div>
                  </div>
                  
                  <Button
                    v-if="shouldShowMore(item)"
                    variant="ghost"
                    size="sm"
                    @click="toggleShowAll(item)"
                    class="h-8 text-xs"
                  >
                    <Icon 
                      :name="isShowingAll(item) ? 'mdi-chevron-up' : 'mdi-chevron-down'" 
                      size="14" 
                      class="mr-1" 
                    />
                    {{ isShowingAll(item) ? 'Show Less' : `Show ${(item.groups?.length || 0) - INITIAL_GROUPS_TO_SHOW} More` }}
                  </Button>
                </div>
                
                <div v-else class="flex items-center gap-2 p-4 bg-muted/30 rounded-md border border-dashed border-border">
                  <Icon name="mdi-information-outline" size="16" class="text-muted-foreground flex-shrink-0" />
                  <span class="text-sm text-muted-foreground">No groups assigned to this user</span>
                </div>
              </div>
              
              <!-- User Attributes -->
              <div v-if="item.Attributes?.length">
                <h4 class="text-sm font-medium mb-3 flex items-center gap-2">
                  <Icon name="mdi-card-account-details" size="16" class="text-muted-foreground" />
                  User Details
                </h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    v-for="attr in item.Attributes.slice(0, 6)"
                    :key="attr.Name"
                    class="flex items-center justify-between p-2.5 bg-background border border-border/60 rounded-md text-sm"
                  >
                    <span class="font-medium text-muted-foreground">{{ attr.Name }}:</span>
                    <span class="font-mono text-xs">{{ attr.Value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Confirm Dialog -->
    <Dialog :open="confirmDialog" @update:open="confirmDialog = $event">
      <div class="dialog-container max-w-md">
        <div class="dialog-header">
          <div class="flex items-center gap-2">
            <Icon name="mdi-alert" size="20" />
            <h2 class="text-lg font-semibold">Confirm Deletion</h2>
          </div>
          <Button variant="ghost" size="sm" @click="confirmDialog = false" class="h-8 w-8 p-0">
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>

        <div class="p-6">
          <p class="text-sm text-muted-foreground">
            Are you sure you want to remove <strong>{{ groupToDelete }}</strong> from 
            <strong>{{ selectedUser?.Email }}</strong>?
          </p>
        </div>

        <Divider />

        <div class="dialog-actions p-4">
          <div class="flex-1" />
          <div class="flex gap-2">
            <Button variant="ghost" @click="confirmDialog = false">Cancel</Button>
            <Button variant="destructive" @click="deleteUserFromGroup">
              <Icon name="mdi-delete" size="16" class="mr-2" />
              Remove
            </Button>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- Add to Group Dialog -->
    <Dialog :open="dialog" @update:open="dialog = $event">
      <div class="dialog-container max-w-lg">
        <div class="dialog-header">
          <div class="flex items-center gap-2">
            <Icon name="mdi-account-plus" size="20" />
            <h2 class="text-lg font-semibold">Add to Groups</h2>
          </div>
          <Button variant="ghost" size="sm" @click="dialog = false" class="h-8 w-8 p-0">
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>

        <div class="p-6">
          <div class="mb-4">
            <p class="text-sm text-muted-foreground">
              Add <strong>{{ selectedUser?.Email }}</strong> to groups:
            </p>
          </div>
          
          <div class="space-y-4">
            <Select
              v-model="selectedGroups"
              :options="(userAvailableGroups || []).map(g => ({ value: g, label: g }))"
              placeholder="Select Groups"
              multiple
              class="w-full"
            >
              <template #prepend>
                <Icon name="mdi-account-group" size="16" />
              </template>
            </Select>
          </div>
        </div>

        <Divider />

        <div class="dialog-actions p-4">
          <div class="flex-1" />
          <div class="flex gap-2">
            <Button variant="ghost" @click="dialog = false">Cancel</Button>
            <Button variant="default" @click="addUserToGroups">
              <Icon name="mdi-account-plus" size="16" class="mr-2" />
              Add to Groups
            </Button>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- Reset Password Dialog -->
    <Dialog :open="dialog2" @update:open="dialog2 = $event">
      <div class="dialog-container max-w-lg">
        <div class="dialog-header">
          <div class="flex items-center gap-2">
            <Icon name="mdi-lock-reset" size="20" />
            <h2 class="text-lg font-semibold">Reset Password</h2>
          </div>
          <Button variant="ghost" size="sm" @click="dialog2 = false" class="h-8 w-8 p-0">
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>

        <div class="p-6">
          <div class="mb-4">
            <p class="text-sm text-muted-foreground">
              Reset password for <strong>{{ selectedUser?.Email }}</strong>
            </p>
          </div>
          
          <div class="space-y-4">
            <div class="p-3 bg-muted rounded-lg">
              <p class="text-sm font-medium mb-1">Suggested Password:</p>
              <div class="font-mono text-sm bg-background border rounded px-2 py-1">
                {{ suggestedPassword }}
              </div>
            </div>

            <Input
              v-model="newUser.password"
              placeholder="New Password"
              type="password"
              class="w-full"
            >
              <template #prepend>
                <Icon name="mdi-lock" size="16" />
              </template>
            </Input>
          </div>
        </div>

        <Divider />

        <div class="dialog-actions p-4">
          <div class="flex-1" />
          <div class="flex gap-2">
            <Button variant="ghost" @click="dialog2 = false">Cancel</Button>
            <Button variant="default" @click="resetPassword">
              <Icon name="mdi-lock-reset" size="16" class="mr-2" />
              Reset Password
            </Button>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- Create User Dialog -->
    <Dialog :open="createUserDialog" @update:open="createUserDialog = $event">
      <div class="dialog-container max-w-lg">
        <div class="dialog-header">
          <div class="flex items-center gap-2">
            <Icon name="mdi-account-plus" size="20" />
            <h2 class="text-lg font-semibold">Create New User</h2>
          </div>
          <Button variant="ghost" size="sm" @click="createUserDialog = false" class="h-8 w-8 p-0">
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>

        <div class="p-6">
          <div class="space-y-4">
            <Input
              v-model="newUser.email"
              placeholder="Email Address"
              type="email"
              class="w-full"
            >
              <template #prepend>
                <Icon name="mdi-email" size="16" />
              </template>
            </Input>

            <div class="p-3 bg-muted rounded-lg">
              <p class="text-sm font-medium mb-1">Suggested Password:</p>
              <div class="font-mono text-sm bg-background border rounded px-2 py-1">
                {{ suggestedPassword }}
              </div>
            </div>

            <Input
              v-model="newUser.password"
              placeholder="Password"
              type="password"
              class="w-full"
            >
              <template #prepend>
                <Icon name="mdi-lock" size="16" />
              </template>
            </Input>
          </div>
        </div>

        <Divider />

        <div class="dialog-actions p-4">
          <div class="flex-1" />
          <div class="flex gap-2">
            <Button variant="ghost" @click="createUserDialog = false">Cancel</Button>
            <Button variant="default" @click="createUser" :disabled="!newUser.email || !newUser.password">
              <Icon name="mdi-account-plus" size="16" class="mr-2" />
              Create User
            </Button>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- Create Group Dialog -->
    <Dialog :open="createGroupDialog" @update:open="createGroupDialog = $event">
      <div class="dialog-container max-w-lg">
        <div class="dialog-header">
          <div class="flex items-center gap-2">
            <Icon name="mdi-account-group-outline" size="20" />
            <h2 class="text-lg font-semibold">Create New Group</h2>
          </div>
          <Button variant="ghost" size="sm" @click="createGroupDialog = false" class="h-8 w-8 p-0">
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>

        <div class="p-6">
          <div class="space-y-4">
            <Input
              v-model="newGroupName"
              placeholder="Group Name"
              class="w-full"
            >
              <template #prepend>
                <Icon name="mdi-account-group" size="16" />
              </template>
            </Input>
          </div>
        </div>

        <Divider />

        <div class="dialog-actions p-4">
          <div class="flex-1" />
          <div class="flex gap-2">
            <Button variant="ghost" @click="createGroupDialog = false">Cancel</Button>
            <Button variant="default" @click="createGroup" :disabled="!newGroupName">
              <Icon name="mdi-account-group-outline" size="16" class="mr-2" />
              Create Group
            </Button>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- Enhanced Snackbar with Icons -->
    <Snackbar
      v-model="snackbar"
      :timeout="timeout"
      :color="snackbar_color"
      :message="snackbar_message"
      location="top"
    />

    <!-- Floating Action Speed Dial -->
    <FAB
      v-model:open="speedDialOpen"
      :actions="floatingActions"
      position="bottom-right"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useCognitoApi } from '~/composables/api'

// Components are auto-imported by Nuxt from ~/components/ui/

// Page meta
definePageMeta({
  layout: 'dashboard'
})

// Types
interface User {
  Username: string
  Email: string
  UserStatus: string
  groups: string[]
  Attributes: Array<{ Name: string; Value: string }>
}

interface Group {
  GroupName: string
}

interface Filter {
  key: string
  type: string
  value: string
  text: string
}

// Constants
const BATCH_SIZE = 30
const BATCH_DELAY_MS = 1000
const MAX_RETRIES = 5
const INITIAL_GROUPS_TO_SHOW = 10

// Composables
const { doCognitoCall } = useCognitoApi()

// Table headers configuration for DataTable
const tableHeaders = ref([
  {
    key: 'Email',
    title: 'User',
    sortable: true,
    align: 'left',
    width: '35%'
  },
  {
    key: 'UserStatus',
    title: 'Status',
    sortable: true,
    align: 'left',
    width: '15%'
  },
  {
    key: 'groups',
    title: 'Groups',
    sortable: false,
    align: 'left',
    width: '20%'
  },
  {
    key: 'actions',
    title: 'Actions',
    sortable: false,
    align: 'right',
    width: '30%'
  }
])

// Floating actions configuration
const floatingActions = ref([
  {
    icon: 'mdi-account-plus',
    label: 'Create User',
    action: () => openCreateUserDialog(),
    color: 'bg-green-600 hover:bg-green-700'
  },
  {
    icon: 'mdi-account-group-outline',
    label: 'Create Group', 
    action: () => openCreateGroupDialog(),
    color: 'bg-blue-600 hover:bg-blue-700'
  },
  {
    icon: 'mdi-refresh',
    label: 'Refresh Data',
    action: () => refreshData(),
    color: 'bg-orange-600 hover:bg-orange-700'
  },
  {
    icon: 'mdi-download',
    label: 'Export Users',
    action: () => exportUsers(),
    color: 'bg-teal-600 hover:bg-teal-700',
    disabled: () => (users.value?.length || 0) === 0
  }
])

const users = ref<User[]>([])
const totalUsers = ref(0)
const pagination = ref({
  page: 1,
  itemsPerPage: 10,
})
const loading = ref(false)
const dialog = ref(false)
const dialog2 = ref(false)
const confirmDialog = ref(false)
const createUserDialog = ref(false)
const createGroupDialog = ref(false)
const selectedUser = ref<User | null>(null)
const groupToDelete = ref<string | null>(null)
const selectedGroups = ref<string[]>([])
const availableGroups = ref<Group[]>([])
const userAvailableGroups = ref<string[]>([])
const suggestedPassword = ref<string | null>(null)
const newUser = ref({
  email: '',
  password: '',
})
const newGroupName = ref('')
const paginationToken = ref<string | null>(null)
const groupFilters = ref<any[]>([])
const activeFilters = ref<Filter[]>([])
const allUsers = ref<User[]>([])
const expanded = ref<string[]>([])
const speedDialOpen = ref(false)
const showAllGroups = ref<Set<string>>(new Set())
const selectedItems = ref<string[]>([])
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(5000)
const emailFilter = ref('')
const tableSearch = ref('')

// Computed properties
const filteredUsers = computed(() => {
  let result = users.value

  // Apply group filter
  if (groupFilters.value.length > 0) {
    result = result.filter(user => 
      groupFilters.value.some(filter => {
        const groupName = filter.GroupName || filter
        return user.groups.includes(groupName)
      })
    )
  }

  return result
})

const confirmedCount = computed(() => 
  users.value.filter(user => user.UserStatus === 'CONFIRMED').length
)

const pendingCount = computed(() => 
  users.value.filter(user => user.UserStatus !== 'CONFIRMED').length
)

// Methods
const toggleExpand = (user: User) => {
  const username = user.Username
  const index = expanded.value.indexOf(username)
  if (index > -1) {
    expanded.value.splice(index, 1)
  } else {
    expanded.value.push(username)
  }
}

// Handle row click for expansion
const handleRowClick = (user: User) => {
  toggleExpand(user)
}

const fetchAllGroups = async () => {
  // Preserve exact API call as it was before
  const response = await doCognitoCall('list-groups')
  availableGroups.value = response.Groups
}

const getUserWithGroups = async (user: User, attempt = 0): Promise<User> => {
  try {
    // Preserve exact API call as it was before
    const { Groups } = await doCognitoCall(
      'list-user-groups',
      { username: user.Username }
    )

    const emailAttr = user.Attributes.find((a) => a.Name === 'email')
    return {
      ...user,
      groups: (Groups || []).map((g: Group) => g.GroupName).sort(),
      Email: emailAttr ? emailAttr.Value : 'No email',
    }
  } catch (err: any) {
    const isThrottle =
      err.statusCode === 500 ||
      (err.message && err.message.includes('with status code 500'))

    if (isThrottle && attempt < MAX_RETRIES) {
      // exponential backoff: 100ms, 200ms, 400ms, …
      const delay = Math.pow(2, attempt) * 100
      await new Promise((res) => setTimeout(res, delay))
      return getUserWithGroups(user, attempt + 1)
    }
    throw err
  }
}

const fetchUsers = async (append = false) => {
  loading.value = true

  // always add limit
  let url = `list-users?limit=${pagination.value.itemsPerPage}`

  if (paginationToken.value) {
    url += `&paginationToken=${encodeURIComponent(paginationToken.value)}`
  }

  // Preserve exact API call as it was before - pass URL as path, no params for GET
  const response = await doCognitoCall(url)

  const usersWithGroups: User[] = []
  const fetchedUsers = response.Users
  
  for (let i = 0; i < fetchedUsers.length; i += BATCH_SIZE) {
    const batch = fetchedUsers.slice(i, i + BATCH_SIZE)
    const results = await Promise.all(
      batch.map((u: User) => getUserWithGroups(u))
    )
    usersWithGroups.push(...results)

    // pause between batches (unless we're done)
    if (i + BATCH_SIZE < fetchedUsers.length) {
      await new Promise((res) => setTimeout(res, BATCH_DELAY_MS))
    }
  }

  if (append) {
    users.value = users.value.concat(usersWithGroups)
    allUsers.value = allUsers.value.concat(usersWithGroups)
  } else {
    users.value = usersWithGroups
    allUsers.value = [...usersWithGroups]
  }

  totalUsers.value = users.value.length
  paginationToken.value = response.PaginationToken

  if (paginationToken.value) {
    totalUsers.value += 1 // give us a next page
  }
  loading.value = false

  // Apply any existing filters
  if (emailFilter.value || groupFilters.value.length > 0) {
    applyFilters()
  }
}

const fetchMoreUsers = () => {
  fetchUsers(true)
}

const openAddGroupDialog = (user: User) => {
  userAvailableGroups.value = []
  selectedUser.value = user

  const arr1 = availableGroups.value
  for (let i = 0; i < arr1.length; i++) {
    const groupName = arr1[i].GroupName
    if (!selectedUser.value.groups.includes(groupName)) {
      userAvailableGroups.value.push(groupName)
    }
  }
  dialog.value = true
}

const openResetPasswordDialog = (user: User) => {
  selectedUser.value = user
  newUser.value = {
    email: '',
    password: '',
  }
  suggestedPassword.value = generateRandomPassword()
  dialog2.value = true
}

const addUserToGroups = async () => {
  try {
    for (const groupName of selectedGroups.value) {
      await addUserToGroup(groupName)
      selectedUser.value!.groups.push(groupName)
    }
    // Sort groups alphabetically after adding new ones
    selectedUser.value!.groups.sort()
    dialog.value = false
    showSnackbar(`Added ${selectedUser.value!.Email} to ${selectedGroups.value.length} group(s)`, 'success')
  } catch (error) {
    console.error('Error adding user to groups:', error)
    showSnackbar('Error adding user to groups', 'error')
  }
}

const addUserToGroup = (groupName: string) => {
  // Preserve exact API call as it was before
  return doCognitoCall('add-user-to-group', {
    username: selectedUser.value!.Username,
    groupName,
  })
}

const resetPassword = async () => {
  try {
    const payload = {
      Username: selectedUser.value!.Username,
      Password: newUser.value.password,
    }
    
    // Preserve exact API call as it was before
    await doCognitoCall('reset-user-password', payload)
    dialog2.value = false
    showSnackbar(`Password reset for ${selectedUser.value!.Email}`, 'success')
  } catch (error) {
    console.error('Error resetting password:', error)
    showSnackbar('Error resetting password', 'error')
  }
}

const confirmGroupDeletion = (user: User, group: string) => {
  selectedUser.value = user
  groupToDelete.value = group
  confirmDialog.value = true
}

const confirmDeleteUser = (user: User) => {
  selectedUser.value = user
  // You can implement user deletion logic here
  showSnackbar(`Delete user ${user.Email} - Not implemented`, 'info')
}

const deleteUserFromGroup = async () => {
  try {
    // Preserve exact API call as it was before
    await doCognitoCall('remove-user-from-group', {
      username: selectedUser.value!.Username,
      groupName: groupToDelete.value,
    })

    selectedUser.value!.groups = selectedUser.value!.groups.filter(
      (group) => group !== groupToDelete.value
    )
    confirmDialog.value = false
    showSnackbar(`Removed ${selectedUser.value!.Email} from ${groupToDelete.value}`, 'success')
  } catch (error) {
    console.error('Error removing user from group:', error)
    showSnackbar('Error removing user from group', 'error')
  }
}

const openCreateUserDialog = () => {
  newUser.value = {
    email: '',
    password: '',
  }
  suggestedPassword.value = generateRandomPassword()
  createUserDialog.value = true
}

const openCreateGroupDialog = () => {
  createGroupDialog.value = true
}

const createUser = async () => {
  try {
    // Preserve exact API call as it was before
    await doCognitoCall('create-user', {
      email: newUser.value.email,
      temporaryPassword: newUser.value.password,
    })
    createUserDialog.value = false
    showSnackbar(`User ${newUser.value.email} created successfully`, 'success')
    fetchUsers()
  } catch (error) {
    console.error('Error creating user:', error)
    showSnackbar('Error creating user', 'error')
  }
}

const createGroup = async () => {
  try {
    // Preserve exact API call as it was before
    await doCognitoCall('create-group', {
      groupName: newGroupName.value,
    })
    createGroupDialog.value = false
    showSnackbar(`Group ${newGroupName.value} created successfully`, 'success')
    fetchAllGroups()
  } catch (error) {
    console.error('Error creating group:', error)
    showSnackbar('Error creating group', 'error')
  }
}

const generateRandomPassword = () => {
  const length = Math.floor(Math.random() * 5) + 9
  const charset =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-='
  const charSetLength = charset.length

  const symbolCharset = '!@#$%^&*()_+~`|}{[]:;?><,./-='
  const symbolCharsetLength = symbolCharset.length

  const alphaNumericCharset =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const alphaNumericLength = alphaNumericCharset.length
  let password = ''

  const randomIndexSymbol = Math.floor(Math.random() * symbolCharsetLength)
  password += symbolCharset[randomIndexSymbol]

  // First, add 6 alphanumeric characters
  for (let i = 0; i < 6; i++) {
    const randomIndex = Math.floor(Math.random() * alphaNumericLength)
    password += alphaNumericCharset[randomIndex]
  }

  // Then, add the remaining characters to meet the desired length
  for (let i = 7; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charSetLength)
    password += charset[randomIndex]
  }

  // Shuffle the password to avoid predictable patterns
  password = password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('')

  return password
}

// Filter methods
const applyFilters = () => {
  updateActiveFilters()
  // Reset pagination when filtering
  pagination.value.page = 1
}

const updateActiveFilters = () => {
  activeFilters.value = []

  if (emailFilter.value) {
    activeFilters.value.push({
      key: `email-${emailFilter.value}`,
      type: 'email',
      value: emailFilter.value,
      text: `Email: ${emailFilter.value}`,
    })
  }

  groupFilters.value.forEach((group, index) => {
    const groupName = group.GroupName || group
    activeFilters.value.push({
      key: `group-${groupName}-${index}`,
      type: 'group',
      value: groupName,
      text: `Group: ${groupName}`,
    })
  })
}

const clearFilters = () => {
  emailFilter.value = ''
  groupFilters.value = []
  tableSearch.value = ''
  activeFilters.value = []
  pagination.value.page = 1
  showSnackbar('Filters cleared', 'success')
}

const showSnackbar = (message: string, color: string = 'success') => {
  snackbar_message.value = message
  snackbar_color.value = color
  snackbar.value = true
}

const removeFilter = (filter: Filter) => {
  if (filter.type === 'email') {
    emailFilter.value = ''
  } else if (filter.type === 'group') {
    groupFilters.value = groupFilters.value.filter((group) => {
      const groupName = group.GroupName || group
      return groupName !== filter.value
    })
  }
  applyFilters()
}

const removeGroupFilter = (group: any) => {
  groupFilters.value = groupFilters.value.filter((g) => {
    const groupName = g.GroupName || g
    const removeGroupName = group.GroupName || group
    return groupName !== removeGroupName
  })
}

const viewUserDetails = (user: User) => {
  // TODO: Implement view user details
  showSnackbar(`View details for ${user.Email}`, 'info')
  console.log('View details for:', user)
}

const toggleUserStatus = async (user: User) => {
  // TODO: Implement enable/disable user
  showSnackbar(`Status toggle for ${user.Email}`, 'info')
  console.log('Toggle status for:', user)
}

const refreshData = async () => {
  speedDialOpen.value = false
  await Promise.all([
    fetchUsers(),
    fetchAllGroups()
  ])
  showSnackbar('Data refreshed', 'success')
}

const exportUsers = () => {
  speedDialOpen.value = false
  // Convert users to CSV or JSON for export
  const dataStr = JSON.stringify(users.value, null, 2)
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
  
  const exportFileDefaultName = `users_export_${new Date().toISOString().split('T')[0]}.json`
  
  const linkElement = document.createElement('a')
  linkElement.setAttribute('href', dataUri)
  linkElement.setAttribute('download', exportFileDefaultName)
  linkElement.click()
  
  showSnackbar(`Exported ${users.value.length} users`, 'success')
}

// Group display methods
const getVisibleGroups = (user: User) => {
  if (!user.groups) return []
  if (isShowingAll(user) || user.groups.length <= INITIAL_GROUPS_TO_SHOW) {
    return user.groups
  }
  return user.groups.slice(0, INITIAL_GROUPS_TO_SHOW)
}

const shouldShowMore = (user: User) => {
  return (user.groups?.length || 0) > INITIAL_GROUPS_TO_SHOW
}

const isShowingAll = (user: User) => {
  return showAllGroups.value.has(user.Username)
}

const toggleShowAll = (user: User) => {
  if (showAllGroups.value.has(user.Username)) {
    showAllGroups.value.delete(user.Username)
  } else {
    showAllGroups.value.add(user.Username)
  }
}

// Watchers
watch(() => pagination.value.page, () => {
  fetchMoreUsers()
})

watch(() => pagination.value.itemsPerPage, () => {
  fetchUsers()
})

watch(emailFilter, () => {
  applyFilters()
})

watch(groupFilters, () => {
  applyFilters()
}, { deep: true })

// Lifecycle
onMounted(() => {
  fetchUsers()
  fetchAllGroups()
})
</script>

<style scoped>
/* Page layout improvements */
.container {
  max-width: 1400px;
}

/* Control panel hover effects */
.control-panel:hover {
  box-shadow: 0 2px 8px hsl(var(--shadow) / 0.08);
}

/* User card hover animations */
.group:hover {
  box-shadow: 0 1px 3px hsl(var(--shadow) / 0.08);
}

/* Status indicator animations */
.status-indicator {
  position: relative;
  overflow: hidden;
}

.status-indicator::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;      
  bottom: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transform: translateX(-100%);
  transition: transform 0.6s ease;
}

.group:hover .status-indicator::before {
  transform: translateX(100%);
}

/* Remove action-btn class as it's not needed anymore */

/* Group card improvements */
.group-card {
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.group-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px hsl(var(--shadow) / 0.12);
}

/* Dialog enhancements with modern styling */
.dialog-container {
  background-color: hsl(var(--background));
  border: 1px solid hsl(var(--border));
  border-radius: 0.75rem;
  overflow: hidden;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 25px -5px hsl(var(--shadow) / 0.1), 0 10px 10px -5px hsl(var(--shadow) / 0.04);
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.9));
  color: hsl(var(--primary-foreground));
  border-bottom: 1px solid hsl(var(--border));
}

.dialog-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-top: 1px solid hsl(var(--border));
  background: hsl(var(--muted) / 0.3);
}

/* Enhanced focus states */
.focus-ring:focus-visible {
  outline: 2px solid hsl(var(--primary));
  outline-offset: 2px;
}

/* Smooth transitions for interactive elements */
button, .clickable {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Loading state improvements */
@keyframes pulse-glow {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.loading-state {
  animation: pulse-glow 2s ease-in-out infinite;
}

/* Advanced mobile optimizations */
@media (max-width: 768px) {
  .container {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  .dialog-container {
    max-width: 95vw;
    margin: 1rem;
  }
  
  .dialog-header {
    padding: 1rem;
  }
  
  .dialog-actions {
    padding: 1rem;
    flex-direction: column;
    gap: 0.5rem;
  }
}

/* Accessibility improvements */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>