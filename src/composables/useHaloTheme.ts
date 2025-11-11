import { ref, computed, watch } from "vue";

// Theme definitions with metadata
export const HALO_THEMES = [
  {
    id: 'halo-dawn',
    name: 'HALO Dawn',
    description: 'Light theme with clean blues',
    icon: 'sun',
    iconColor: 'blue',
    isDark: false,
    previewColors: ["#A9CFFB", "#ECECEC", "#0513EF", "#FFFFFF"],
    cssClass: "halo-dawn",
  },
  {
    id: 'halo-night',
    name: 'HALO Night',
    description: 'Dark theme with deep space blues',
    icon: 'moon',
    iconColor: 'indigo',
    isDark: true,
    previewColors: ["#DA2A5A", "#1a1c24", "#ECECEC", "#0f6efd"],
    cssClass: "halo-night",
  },
  {
    id: "halo-nexus",
    name: "HALO Nexus",
    description: "Modern theme with vibrant teals",
    icon: "sunrise",
    iconColor: "teal",
    isDark: false,
    previewColors: ["#DA2A5A", "#ECECEC", "#111111", "#FFFFFF"],
    cssClass: "halo-nexus",
  },
  {
    id: "halo-legacy",
    name: "HALO Legacy",
    description: "Classic theme with traditional navy",
    icon: "wind",
    iconColor: "deep-purple",
    isDark: false,
    previewColors: ["#18C6C6", "#F9FBFC", " #887CFD", "#f5f7f9"],
    cssClass: "halo-legacy",
  },
  {
    id: "halo-Irish",
    name: "HALO Irish",
    description: "Irish theme with traditional colors",
    icon: "goal",
    iconColor: "deep-purple",
    isDark: false,
    previewColors: ["#14975f", "#ECECEC", "#f7853c", "#FFFFFF"],
    cssClass: "halo-irish",
  },
];

export const useHaloTheme = () => {
  // State
  const currentThemeId = ref<string>("halo-dawn");
  const isAutoDetectEnabled = ref(false);
  const isTransitioning = ref(false);
  const themeVersion = ref(0);
  const currentTheme = computed(() => {
    const theme =
      HALO_THEMES.find((t) => t.id === currentThemeId.value) || HALO_THEMES[0];
    return { ...theme, version: themeVersion.value };
  });

  const isDark = computed(() => currentTheme.value.isDark);

  const themeColors = computed(() => {
    // Return theme-specific colors based on current theme
    const theme = currentTheme.value;
    return {
      primary: theme.previewColors[0],
      secondary: theme.previewColors[1],
      accent: theme.previewColors[2],
      background: theme.previewColors[3],
    };
  });

  // Methods
  const setTheme = async (themeId: string, skipTransition = false) => {
    const theme = HALO_THEMES.find((t) => t.id === themeId);
    if (!theme) {
      console.warn(`Theme ${themeId} not found`);
      return;
    }

    if (!skipTransition) {
      isTransitioning.value = true;
    }
    currentThemeId.value = themeId;

    // Apply theme class to document body
    if (process.client) {
      // Remove existing theme classes
      document.body.classList.remove(...HALO_THEMES.map((t) => t.cssClass));
      // Add new theme class
      document.body.classList.add(theme.cssClass);

      // Save to localStorage
      localStorage.setItem("halo-theme", themeId);

      // Emit custom event for other components
      window.dispatchEvent(
        new CustomEvent("theme-changed", {
          detail: { themeId, theme },
        })
      );
    }
    // Reset transition state after animation
    if (!skipTransition) {
      setTimeout(() => {
        isTransitioning.value = false;
      }, 300);
    }
  };

  const toggleTheme = () => {
    const currentIndex = HALO_THEMES.findIndex(
      (t) => t.id === currentThemeId.value
    );
    const nextIndex = (currentIndex + 1) % HALO_THEMES.length;
    setTheme(HALO_THEMES[nextIndex].id);
  };

  const setAutoDetect = (enabled: boolean) => {
    isAutoDetectEnabled.value = enabled;

    if (process.client) {
      localStorage.setItem("halo-theme-auto", enabled.toString());

      if (enabled) {
        detectSystemTheme();
        // Set up listener
        if (window.matchMedia) {
          const darkModeQuery = window.matchMedia(
            "(prefers-color-scheme: dark)"
          );
          darkModeQuery.addEventListener("change", handleSystemThemeChange);
        }
      } else {
        // Remove listener
        if (window.matchMedia) {
          const darkModeQuery = window.matchMedia(
            "(prefers-color-scheme: dark)"
          );
          darkModeQuery.removeEventListener("change", handleSystemThemeChange);
        }
      }
    }
  };

  const detectSystemTheme = () => {
    if (!process.client || !window.matchMedia) return;

    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const themeId = prefersDark ? "halo-night" : "halo-dawn";
    setTheme(themeId, true); // Skip transition for auto-detect
  };

  const handleSystemThemeChange = (e: MediaQueryListEvent) => {
    if (isAutoDetectEnabled.value) {
      const themeId = e.matches ? "halo-night" : "halo-dawn";
      setTheme(themeId, true);
    }
  };

  const scheduleTheme = (schedule: {
    light: { start: string; theme: string };
    dark: { start: string; theme: string };
  }) => {
    if (!process.client) return;

    const checkSchedule = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentTime = currentHour * 60 + currentMinute;

      const parseTime = (timeStr: string) => {
        const [hours, minutes] = timeStr.split(":").map(Number);
        return hours * 60 + minutes;
      };

      const lightStart = parseTime(schedule.light.start);
      const darkStart = parseTime(schedule.dark.start);

      if (currentTime >= lightStart && currentTime < darkStart) {
        setTheme(schedule.light.theme, true);
      } else {
        setTheme(schedule.dark.theme, true);
      }
    };

    // Check immediately
    checkSchedule();

    // Set up interval to check every minute
    const intervalId = setInterval(checkSchedule, 60000);

    // Return cleanup function
    return () => clearInterval(intervalId);
  };

  // Initialize from localStorage
  const initialize = () => {
    if (!process.client) return;

    const savedTheme = localStorage.getItem("halo-theme");
    const autoDetect = localStorage.getItem("halo-theme-auto") === "true";

    isAutoDetectEnabled.value = autoDetect;

    if (autoDetect) {
      detectSystemTheme();
      // Set up listener
      if (window.matchMedia) {
        const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
        darkModeQuery.addEventListener("change", handleSystemThemeChange);
      }
    } else if (savedTheme && HALO_THEMES.find((t) => t.id === savedTheme)) {
      setTheme(savedTheme, true);
    }
  };

  // Initialize theme on mount
  const initializeTheme = () => {
    if (process.client) {
      // Apply the current theme class immediately
      const theme = currentTheme.value;
      document.body.classList.add(theme.cssClass);
    }
  };

  if (process.client) {
    initialize();
  }

  return {
    // State
    currentTheme,
    currentThemeId,
    isDark,
    isAutoDetectEnabled,
    isTransitioning,
    themeColors,

    // Constants
    themes: HALO_THEMES,

    // Methods
    setTheme,
    toggleTheme,
    setAutoDetect,
    detectSystemTheme,
    scheduleTheme,
    initialize,
    initializeTheme,
  };
};
