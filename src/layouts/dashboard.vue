<template>
  <div class="min-h-screen max-h-screen bg-background flex">
    <!-- App Drawer -->
    <AppDrawer />

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col">
      <!-- Top App Bar -->
      <header class="h-16 bg-card border-b border-border flex items-center px-4 sticky top-0 z-1">
        <!-- Page Title -->
        <h1 v-if="isCollapsed" class="text-lg font-semibold text-foreground">
          {{ pageTitle.split("-")[0] }}
        </h1>
        <Spacer />

        <!-- Theme Selector -->
        <ThemeSelector />

        <!-- User Menu -->
        <div class="relative ml-4" ref="userMenuButton">
          <Button variant="ghost" size="sm" @click="toggleUserMenu" class="group relative h-9 w-9 p-0 bg-transparent">
            <Icon name="mdi-account" size="20" class="text-primary group-hover:text-white" />
          </Button>
          <!-- User Menu Dropdown with Teleport -->
          <Teleport to="body">
            <!-- Click outside to close user menu backdrop -->
            <div v-if="userMenuOpen" class="fixed inset-0" style="z-index: 9998" @click="userMenuOpen = false"></div>

            <!-- User Menu Dropdown -->
            <div v-if="userMenuOpen" class="fixed bg-card rounded-lg shadow-lg" :style="{
              zIndex: 9999,
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
              width: '320px'
            }" @click.stop @mousedown.stop>
              <Card class="user-menu-card">
                <CardHeader class="pb-2">
                  <div class="flex items-center">
                    <Avatar size="48" class="bg-primary text-primary-foreground mr-3 leading-[2.6rem]">
                      <Icon name="mdi-account" size="40" />
                    </Avatar>
                    <div class="flex-1 min-w-0">
                      <h3 class="text-sm font-medium text-foreground truncate">
                        {{ userName }}
                      </h3>
                      <p class="text-sm text-muted-foreground truncate">
                        {{ userEmail }}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <!-- Roles Section -->
                <CardContent v-if="userRoles.length > 0" class="pt-2 pb-2">
                  <div class="flex items-center justify-between mb-2">
                    <p class="text-xs text-foreground">
                      Roles & Permissions ({{ userRoles.length }})
                    </p>
                    <Button v-if="userRoles.length > 5" variant="ghost" size="sm"
                      @click.stop="expandedRoles = !expandedRoles" class="h-6 text-xs">
                      {{ expandedRoles ? "Show Less" : "Show All" }}
                      <Icon :name="expandedRoles ? 'mdi-chevron-up' : 'mdi-chevron-down'
                        " size="16" class="ml-1" />
                    </Button>
                  </div>

                  <!-- Search box for roles when expanded -->
                  <div v-if="expandedRoles && userRoles.length > 10" class="relative flex items-center mb-2 h-8">
                    <Icon name="mdi-magnify" size="16" class="absolute left-2 text-foreground mb-1" />
                    <Input v-model="roleSearch" placeholder="Search roles..." class="pl-8 h-8 w-full" />
                  </div>

                  <div :class="['roles-container', { expanded: expandedRoles }]">
                    <Chip v-for="(role, index) in filteredRoles" :key="index" size="sm" :variant="getRoleVariant(role)"
                      class="mr-1 rounded-sm leading-[0.9rem] px-1">
                      <Icon v-if="getRoleIcon(role)" :name="getRoleIcon(role)" size="12" />
                      <span class="text-xs px-2 py-1 ">{{ formatRole(role) }}</span>
                    </Chip>

                    <!-- Show count of hidden roles if not expanded -->
                    <Chip v-if="!expandedRoles && remainingRolesCount > 0" size="sm" variant="outline"
                      class="m-1 cursor-pointer" @click.stop="expandedRoles = true">
                      +{{ remainingRolesCount }} more
                    </Chip>

                    <!-- No results message -->
                    <p v-if="
                      expandedRoles && roleSearch && filteredRoles.length === 0
                    " class="text-xs text-muted-foreground text-center py-2">
                      No roles matching "{{ roleSearch }}"
                    </p>
                  </div>

                  <!-- Role count summary -->
                  <p v-if="expandedRoles" class="text-xs text-muted-foreground mt-2 mb-0 flex items-center">
                    <Icon name="mdi-information" size="12" class="mr-1" />
                    Contact support if any roles are missing or incorrect
                  </p>
                </CardContent>

                <Divider />

                <!-- Token Expiration Info -->
                <CardContent v-if="tokenExpiration" class="pt-4 pb-2">
                  <div class="flex items-center justify-between">
                    <div class="text-xs text-foreground flex items-center">
                      <Icon name="mdi-clock-outline" size="12" class="mr-1 mb-1" />
                      Token expires
                    </div>
                    <div class="text-xs font-medium text-foreground" :class="tokenExpirationColor">
                      {{ tokenExpirationText }}
                    </div>
                  </div>
                </CardContent>

                <!-- Actions -->
                <CardContent class="pt-2 flex flex-col space-y-2">
                  <!-- Copy Cognito Token (non-production only) -->
                  <Button v-if="!isProduction" variant="outline" size="sm" @click="copyCognitoToken" class="w-full">
                    <Icon name="mdi-content-copy" size="16" class="mr-2" />
                    Copy Cognito Token
                  </Button>

                  <Button variant="outline" size="sm" @click="logout" class="w-full">
                    <Icon name="mdi-logout" size="16" class="mr-2" />
                    Logout
                  </Button>
                </CardContent>
              </Card>
            </div>
          </Teleport>
        </div>
        <div class="relative ml-4" ref="userMenuButton">

          <Button @click="logout" class="group relative h-9 w-9 p-0 bg-transparent">
            <Icon name="log-out" size="18" class="text-primary group-hover:text-white" />
          </Button>
        </div>
      </header>

      <!-- Main Content -->
      <main class="flex-1 pl-4 py-4 pr-4 overflow-y-auto dash-nav-scroller">
        <slot />
      </main>

      <!-- Global Toast Container -->
      <ToastContainer />
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import ThemeSelector from "~/components/ThemeSelectorShadcn.vue";
import AppDrawer from "~/components/AppDrawer.vue";
import ToastContainer from "~/components/global/ToastContainer.vue";
import { useToast } from "~/composables/useToast";
import { useTokenRenewal } from "~/composables/useTokenRenewal";

// Import shadcn-vue components
import Button from "~/components/ui/Button.vue";
import Card from "~/components/ui/Card.vue";
import CardHeader from "~/components/ui/CardHeader.vue";
import CardContent from "~/components/ui/CardContent.vue";
import Avatar from "~/components/ui/Avatar.vue";
import Icon from "~/components/ui/Icon.vue";
import Spacer from "~/components/ui/Spacer.vue";
import Input from "~/components/ui/Input.vue";
import Chip from "~/components/ui/Chip.vue";
import Divider from "~/components/ui/Divider.vue";


// Import stores and composables
import { useAuthStore } from "~/stores/auth";
import { useAppStore } from "~/stores/app";
import { useRouter, useRoute } from "vue-router";

const authStore = useAuthStore();
const appStore = useAppStore();
const router = useRouter();
const route = useRoute();
const isCollapsed = computed(() => !appStore.drawer)

// UI state
const expandedRoles = ref(false);
const roleSearch = ref("");
const userMenuOpen = ref(false);
const menuPosition = ref({ top: 0, left: 0 });
const userMenuButton = ref<HTMLElement | null>(null);

// Page title mapping
const pageTitle = computed(() => {
  const path = route.path;

  // Map routes to user-friendly titles
  const titleMap: Record<string, string> = {
    "/dashboard": "GTS Admin - Dashboard",
    "/configuration": "GTS Admin - Configuration",
    "/user_admin": "GTS Admin - User Administration",
    "/billing": "GTS Admin - Billing",
    "/batch-billing": "GTS Admin - Batch Billing",
    "/scheduling_management": "GTS Admin - Scheduling Management",
    "/unbatched": "GTS Admin - Unbatched Records",
    "/process-and-sort": "GTS Admin - Process & Sort",
    "/email_log": "GTS Admin - Email Log",
    "/hal-optimized": "GTS Admin - HAL Optimized",
    "/manifester": "GTS Admin - Manifester",
    "/awbs": "GTS Admin - AWB Management",
    "/applications": "GTS Admin - Applications",
    "/trends": "GTS Admin - Trends",
    "/payments": "GTS Admin - Payments",
    "/invoices": "GTS Admin - Invoices",
    "/surcharge": "GTS Admin - Surcharge",
    "/courier_tracking": "GTS Admin - Courier Tracking",
    "/country_config": "GTS Admin - Country Config",
    "/email_templates": "GTS Admin - Email Templates",
    "/email_template_audit": "GTS Admin - Email Template Audit",
    "/create_batch": "GTS Admin - Create Batch",
    "/start_batch": "GTS Admin - Start Batch",
    "/start_batch_v0": "GTS Admin - Start Batch V0",
    "/status_updater": "GTS Admin - Status Updater",
    "/process_passports": "GTS Admin - Process Passports",
    "/process_bulk_passports": "GTS Admin - Process Bulk Passports",
    "/print_labels": "GTS Admin - Print Labels",
    "/print_div_labels": "GTS Admin - Print Division Labels",
    "/undelivered": "GTS Admin - Undelivered",
    "/dtp_optimized": "GTS Admin - DTP Optimized",
    "/test-hal": "GTS Admin - Test HAL",
    "/hal": "GTS Admin - HAL",
    "/hal_optimized": "GTS Admin - HAL Optimized",
    "/mrv/daily_transactions": "GTS Admin - MRV Daily Transactions",
    "/mrv/daily_errors": "GTS Admin - MRV Daily Errors",
    "/mrv/daily_settlements": "GTS Admin - MRV Daily Settlements",
  };

  // Check for store routes (dynamic routes)
  if (path.startsWith("/store/")) {
    if (path.includes("/dropoff/")) return "GTS Admin - Store Dropoff";
    if (path.includes("/pickup/")) return "GTS Admin - Store Pickup";
    if (path.includes("/checklist/")) return "GTS Admin - Store Checklist";
    if (path.includes("/reserve/")) return "GTS Admin - Store Reserve";
    return "GTS Admin - Store Management";
  }

  // Check for uploads routes
  if (path.startsWith("/uploads/")) {
    return "GTS Admin - Upload Management";
  }

  // Return mapped title or default
  return titleMap[path] || "GTS Admin - Dashboard";
});

// Get user info
const user = computed(() => authStore.currentUser);
const userEmail = computed(() => user.value?.email || "user@example.com");
const userName = computed(() => {
  if (user.value?.username) return user.value.username;
  if (user.value?.email) return user.value.email.split("@")[0];
  return "User";
});

// Process user roles
const userRoles = computed(() => user.value?.groups || []);

// Filter roles based on search
const filteredRoles = computed(() => {
  const roles = expandedRoles.value
    ? userRoles.value
    : userRoles.value.slice(0, 5);

  if (!roleSearch.value || !expandedRoles.value) {
    return roles;
  }

  const searchTerm = roleSearch.value.toLowerCase();
  return userRoles.value.filter(
    (role) =>
      formatRole(role).toLowerCase().includes(searchTerm) ||
      role.toLowerCase().includes(searchTerm)
  );
});

const remainingRolesCount = computed(() => {
  return Math.max(0, userRoles.value.length - 5);
});

// Format role names for display
const formatRole = (role: string) => {
  // Convert country codes to readable names
  const countryNames: Record<string, string> = {
    bulgaria: "Bulgaria",
    madinah: "Madinah",
    norway: "Norway",
    germany: "Germany",
    sweden: "Sweden",
    tonga: "Tonga",
    indonesia: "Indonesia",
    usa: "USA",
    tracking: "Tracking",
    office: "Office",
    philippines: "Philippines",
    beijing: "Beijing",
    austria: "Austria",
    uae: "UAE",
    admin: "Admin",
    bangladesh: "Bangladesh",
    slovakia: "Slovakia",
    united_arab_emirates: "UAE",
    cambodia: "Cambodia",
    qatar: "Qatar",
    poland: "Poland",
    al_jouf: "Al Jouf",
    switzerland: "Switzerland",
    denmark: "Denmark",
    override_payment: "Override Payment",
    riyadh: "Riyadh",
    czech_republic: "Czech Republic",
    turkey: "Turkey",
    saudi_arabia: "Saudi Arabia",
    australia: "Australia",
    moldova: "Moldova",
    romania: "Romania",
    china: "China",
    turkiye: "Türkiye",
    billing: "Billing",
    hong_kong: "Hong Kong",
  };

  return (
    countryNames[role.toLowerCase()] ||
    role.charAt(0).toUpperCase() + role.slice(1)
  );
};

// Get variant for role chip
const getRoleVariant = (role: string) => {
  // Special roles get special variants
  if (role.toLowerCase() === "admin") return "success";
  if (role.toLowerCase() === "billing") return "success";
  if (role.toLowerCase() === "tracking") return "warning";
  if (role.toLowerCase() === "office") return "destructive";
  if (role.toLowerCase() === "override_payment") return "outline";

  // Countries get default variant
  return "default";
};

// Get icon for role
const getRoleIcon = (role: string) => {
  const roleIcons: Record<string, string> = {
    admin: "mdi-shield-crown",
    billing: "mdi-currency-usd",
    tracking: "mdi-map-marker-path",
    office: "mdi-office-building",
    override_payment: "mdi-cash-check",
  };

  const lowerRole = role.toLowerCase();
  if (roleIcons[lowerRole]) {
    return roleIcons[lowerRole];
  }

  // Return flag icon for countries
  return "mdi-flag-variant";
};

// Check if in production environment
const isProduction = computed(() => {
  const runtimeConfig = useRuntimeConfig();
  return (
    runtimeConfig.public.nodeEnv === "production" ||
    process.env.NODE_ENV === "production"
  );
});

// Token expiration calculations
const tokenExpiration = computed(() => {
  const token = authStore.token || authStore.idToken;
  if (!token) return null;

  try {
    // Parse JWT token
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (payload.exp) {
      return new Date(payload.exp * 1000);
    }
  } catch (error) {
    console.error("Error parsing token:", error);
  }
  return null;
});

const tokenExpirationText = computed(() => {
  if (!tokenExpiration.value) return "";

  const now = new Date();
  const exp = tokenExpiration.value;
  const diffMs = exp.getTime() - now.getTime();

  if (diffMs < 0) return "Expired";

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `in ${diffDays} day${diffDays > 1 ? "s" : ""}`;
  if (diffHours > 0) return `in ${diffHours} hour${diffHours > 1 ? "s" : ""}`;
  if (diffMins > 0) return `in ${diffMins} minute${diffMins > 1 ? "s" : ""}`;
  return "in less than a minute";
});

const tokenExpirationColor = computed(() => {
  if (!tokenExpiration.value) return "";

  const now = new Date();
  const exp = tokenExpiration.value;
  const diffMs = exp.getTime() - now.getTime();

  if (diffMs < 0) return "text-error";
  if (diffMs < 300000) return "text-error"; // Less than 5 minutes
  if (diffMs < 3600000) return "text-warning"; // Less than 1 hour
  return "text-success";
});

// Toggle user menu and calculate position
const toggleUserMenu = () => {
  try {
    if (!userMenuOpen.value && userMenuButton.value) {
      const rect = userMenuButton.value.getBoundingClientRect();
      const menuWidth = 320;
      const margin = 7;
      
      // Calculate position with edge detection
      let left = rect.right - menuWidth -50;
      let top = rect.bottom + margin;
      
      // Ensure menu doesn't go off the left edge
      if (left < margin) {
        left = margin;
      }
      
      // Ensure menu doesn't go off the right edge
      if (left + menuWidth > window.innerWidth - margin) {
        left = window.innerWidth - menuWidth - margin;
      }
      
      // Ensure menu doesn't go off the bottom edge
      const estimatedMenuHeight = 400; // Approximate height
      if (top + estimatedMenuHeight > window.innerHeight - margin) {
        // Position above the button instead
        top = rect.top - estimatedMenuHeight - margin;
      }
      
      menuPosition.value = { top, left };
    }
    userMenuOpen.value = !userMenuOpen.value;
  } catch (error) {
    console.error('[Dashboard] Error toggling user menu:', error);
    // Fallback: just toggle the menu without positioning
    userMenuOpen.value = !userMenuOpen.value;
  }
};

// Copy Cognito token to clipboard
const copyCognitoToken = async () => {
  console.log("🔵 copyCognitoToken function called!");
  
  try {
    const token = authStore.token || authStore.idToken;

    if (!token) {
      // Show error toast
      if (process.client) {
        const toast = useToast();
        toast.error("No authentication token found");
      }
      console.error("No token found");
      return;
    }

    // Check if clipboard API is available
    if (!navigator.clipboard) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = token;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      try {
        document.execCommand("copy");
        textArea.remove();

        // Show success toast
        if (process.client) {
          const toast = useToast();
          toast.success("Cognito token copied to clipboard");
        }

        userMenuOpen.value = false;
        console.log("Cognito token copied to clipboard (fallback)");
      } catch (fallbackError) {
        console.error("Fallback copy failed:", fallbackError);
        // Show error toast
        if (process.client) {
          const toast = useToast();
          toast.error("Failed to copy token to clipboard");
        }
      }
      return;
    }

    await navigator.clipboard.writeText(token);

    // Show success toast
    if (process.client) {
      const toast = useToast();
      toast.success("Cognito token copied to clipboard");
    }

    // Close user menu
    userMenuOpen.value = false;
    console.log("Cognito token copied to clipboard");
  } catch (error) {
    console.error("Failed to copy token:", error);

    // Show error toast
    if (process.client) {
      const toast = useToast();
      toast.error("Failed to copy token to clipboard");
    }
  }
};

// Logout function
const logout = async () => {
  userMenuOpen.value = false; // Close the menu
  await authStore.logout();
  await router.push("/login");
};

// Initialize automatic token renewal
const { isRenewing } = useTokenRenewal({
  checkInterval: 60000, // Check every minute
  renewBeforeExpiry: 300, // Renew 5 minutes before expiry
  onRenewalStart: () => {
    console.log("[Dashboard] Token renewal started");
  },
  onRenewalSuccess: () => {
    console.log("[Dashboard] Token renewal successful");
    const toast = useToast();
    toast.success("Session renewed automatically", {
      duration: 3000,
    });
  },
  onRenewalError: (error: string) => {
    console.error("[Dashboard] Token renewal failed:", error);
    const toast = useToast();
    toast.warning("Session will expire soon. Please save your work.", {
      duration: 8000,
    });
  },
});

// Handle escape key to close user menu
const handleEscapeKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && userMenuOpen.value) {
    userMenuOpen.value = false;
  }
};

// Add and remove escape key listener
onMounted(() => {
  document.addEventListener('keydown', handleEscapeKey);
});

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscapeKey);
});
</script>

<style scoped>
.user-menu-card {
  min-width: 320px;
  max-width: 420px;
}

.roles-container {
  max-height: 100px;
  overflow-y: auto;
  transition: max-height 0.3s ease;
  word-break: break-word;
}

.roles-container.expanded {
  max-height: 240px;
}

.roles-container::-webkit-scrollbar {
  width: 6px;
}

.roles-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.roles-container::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.roles-container::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Hover effect for clickable chips */
.v-chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Ensure proper text truncation */
.text-truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dash-nav-scroller {
    width: 100%;
    height: 300px;
    overflow-y: auto;
  }

  /* Scrollbar width */
  .dash-nav-scroller::-webkit-scrollbar {
    width: 8px;
    /* vertical scrollbar width */
    height: 8px;
    /* horizontal scrollbar height */
  }

  /* Scrollbar track */
  .dash-nav-scroller::-webkit-scrollbar-track {
    background: #121828;
    border-radius: 4px;
  }

  /* Scrollbar handle */
  .dash-nav-scroller::-webkit-scrollbar-thumb {
    background: hsl(var(--background));
    border-radius: 4px;
  }

  /* Scrollbar handle on hover */
  .dash-nav-scroller::-webkit-scrollbar-thumb:hover {
    background: hsl(var(--background));
  }

  /* Firefox support */
  .dash-nav-scroller {
    scrollbar-width: thin;
      scrollbar-color: hsl(var(--primary)) hsl(var(--background));
  }
</style>
