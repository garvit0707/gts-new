import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    drawer: true, // Default to open
    notifications: [] as any[],
    loading: false,
  }),

  actions: {
    setDrawer(value: boolean) {
      this.drawer = value
    },
    
    toggleDrawer() {
      this.drawer = !this.drawer
    },
    
    setLoading(value: boolean) {
      this.loading = value
    },
    
    addNotification(notification: any) {
      this.notifications.push({
        id: Date.now(),
        ...notification
      })
    },
    
    removeNotification(id: number) {
      const index = this.notifications.findIndex(n => n.id === id)
      if (index > -1) {
        this.notifications.splice(index, 1)
      }
    }
  }
})