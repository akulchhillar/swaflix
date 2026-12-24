import { ref, computed } from 'vue'

const mediaType = ref(null)
const mediaId = ref(null)

export function useSelectedMedia() {
  const hasSelectedMedia = computed(
    () => Boolean(mediaType.value) && mediaId.value !== null && mediaId.value !== ''
  )

  function setSelectedMedia(type, id) {
    mediaType.value = type ?? null
    mediaId.value = id ?? null
  }

  function clearSelectedMedia() {
    mediaType.value = null
    mediaId.value = null
  }

  return {
    mediaType,
    mediaId,
    hasSelectedMedia,
    setSelectedMedia,
    clearSelectedMedia,
  }
}