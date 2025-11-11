/**
 * ACS UID Composable
 * Provides methods for handling ACS UIDs across all pages
 */
import { computed, readonly } from 'vue'
import { useRoute } from 'vue-router'
import { useAtlasApi } from '~/composables/api'

export const useAcsUid = () => {
  const route = useRoute()
  const { ensureAcsPrefix: apiEnsureAcsPrefix } = useAtlasApi()

  const isAcs = computed(() => {
    // Ensure route.query is available and handle undefined case
    return route.query?.isAcs === 'true'
  })

  const processUid = (uid: string): string => {
    // Use atlas service methods
    return apiEnsureAcsPrefix(uid, isAcs.value)
  }

  const processUids = (uids: string | string[]): string | string[] => {
    // Handle arrays of UIDs
    if (Array.isArray(uids)) {
      return uids.map(uid => processUid(uid))
    }
    return processUid(uids)
  }

  const displayUid = (uid: string) => {
    // Strip ACS prefix for display
    if (uid && uid.startsWith('ACS_')) {
      return {
        display: uid.substring(4),
        type: 'ACS',
        original: uid
      }
    }
    return {
      display: uid,
      type: 'Regular',
      original: uid
    }
  }

  return {
    isAcs: readonly(isAcs),
    processUid,
    processUids,
    displayUid
  }
}