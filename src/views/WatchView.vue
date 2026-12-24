<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSelectedMedia } from '@/composables/useSelectedMedia'

const { mediaType, mediaId, hasSelectedMedia } = useSelectedMedia()

const router = useRouter()
const watchurl = ref('')

onMounted(() => {
  if (!hasSelectedMedia.value) {
    router.replace('/')
    return
  }

  const type = mediaType.value
  const id = mediaId.value

  if (type === 'movie') {
    watchurl.value = `https://embed.vidrift.net/embed/movie/${id}?autoplay=0&download=1`
  } else {
    watchurl.value = `https://embed.vidrift.net/embed/tv/${id}/1/1?autoplay=0&download=1`
  }
})
</script>

<template>
  <div class="flex min-h-dvh w-full flex-col bg-base-100 text-base-content">
    <header class="w-full border-b border-base-300/70 px-4 py-5 text-center">
      <h1 class="text-3xl sm:text-4xl font-bold tracking-tight">
        <RouterLink to="/" class="transition hover:text-primary">
          Swaflix
        </RouterLink>
      </h1>
      <p class="mt-1.5 text-sm text-base-content/60">
        Watch · {{ mediaType === 'movie' ? 'Movie' : 'TV Show' }}
      </p>
    </header>

    <main class="flex flex-1 w-full items-center justify-center px-4 py-8">
      <div class="w-full max-w-4xl">
        <div class="relative aspect-video w-full overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-lg">
          <iframe
            :src="watchurl"
            class="h-full w-full border-0"
            allowfullscreen
            allow="autoplay; fullscreen"
          />
        </div>
      </div>
    </main>
  </div>
</template>