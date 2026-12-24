<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSelectedMedia } from '@/composables/useSelectedMedia'

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'
const POSTER_SIZE = 'w500'

const query = ref('')
const submittedQuery = ref('')
const isLoading = ref(false)
const results = ref([])
const router = useRouter()
const { setSelectedMedia } = useSelectedMedia()

const hasSearched = computed(() => submittedQuery.value.trim().length > 0)
let activeController = null

function getPosterUrl(posterPath, size = POSTER_SIZE) {
  if (!posterPath) return ''
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`
}

function getTitle(item) {
  return item.title || item.name || 'Untitled'
}

function getReleaseDate(item) {
  return item.release_date || item.first_air_date || 'Release date N/A'
}

async function runSearch() {
  const trimmed = query.value.trim()
  submittedQuery.value = trimmed

  if (!trimmed) {
    activeController?.abort()
    results.value = []
    isLoading.value = false
    return
  }

  activeController?.abort()
  const controller = new AbortController()
  activeController = controller

  isLoading.value = true

  const params = new URLSearchParams({
    query: trimmed,
    include_adult: 'true',
    language: 'en-US',
  })
  const url = `https://api.themoviedb.org/3/search/multi?${params}`
  const tmdbToken = import.meta.env.VITE_TMDB_BEARER_TOKEN

  const options = {
    method: 'GET',
    signal: controller.signal,
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${tmdbToken}`,
    },
  }

  try {
    const res = await fetch(url, options)
    if (!res.ok) {
      throw new Error(`TMDB request failed with status ${res.status}`)
    }
    const data = await res.json()
    const raw = Array.isArray(data.results) ? data.results : []
    results.value = raw.filter((item) => item.media_type !== 'person')
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error(err)
      results.value = []
    }
  } finally {
    if (activeController === controller) {
      isLoading.value = false
    }
  }
}

function clearSearch() {
  query.value = ''
  submittedQuery.value = ''
  results.value = []
}

function goToWatch(item) {
  const type = item.media_type ?? (item.title ? 'movie' : 'tv')
  setSelectedMedia(type, item.id)
  router.push('/watch')
}
</script>

<template>


    <header class="w-full border-b border-base-300/70 px-4 py-5 text-center">
      <h1 class="text-3xl sm:text-4xl font-bold tracking-tight">
        <RouterLink to="/" class="transition hover:text-primary">
          Swaflix
        </RouterLink>
      </h1>
     
    </header>


  <main
    class="min-h-dvh w-full bg-base-100 text-base-content px-4 transition-all duration-300 flex flex-col"
    :class="hasSearched ? 'justify-start pt-10 pb-16' : 'justify-center pb-12'"
  >
    <div class="w-full max-w-6xl mx-auto">
      <!-- Centered Search Box -->
      <form @submit.prevent="runSearch" class="w-full max-w-2xl mx-auto">
        <label for="search-input" class="sr-only">Search movies or TV series</label>
        <div
          class="flex items-center gap-2 rounded-2xl border border-base-300 bg-base-200/80 p-2 pl-4 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 transition"
        >
          <svg
            class="h-5 w-5 shrink-0 text-base-content/60"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.35-4.35" />
          </svg>

          <input
            id="search-input"
            v-model="query"
            type="search"
            placeholder="Find a movie or show..."
            autocomplete="off"
            class="w-full bg-transparent py-2 text-base text-base-content placeholder:text-base-content/50 focus:outline-none"
          />

          <button
            v-if="query"
            type="button"
            @click="clearSearch"
            class="rounded-xl px-2.5 py-1.5 text-sm text-base-content/65 hover:bg-base-300/70 hover:text-base-content transition cursor-pointer"
          >
            Clear
          </button>

          <button
            type="submit"
            class="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-content hover:opacity-90 active:scale-[0.99] transition cursor-pointer shrink-0"
          >
            Search
          </button>
        </div>
      </form>

      <!-- Results Area (only shown after a search) -->
      <section v-if="hasSearched" class="mt-8 space-y-4" aria-live="polite">
        <div class="flex items-center justify-between px-1 text-sm text-base-content/65">
          <span>
            Titles matching <strong class="font-medium text-base-content">"{{ submittedQuery }}"</strong>
          </span>
          <span>{{ results.length }} {{ results.length === 1 ? 'title' : 'titles' }}</span>
        </div>

        <div v-if="isLoading" class="rounded-2xl border border-base-300 bg-base-200/60 p-6 text-sm text-base-content/70">
          Searching catalog...
        </div>

        <div
          v-else-if="results.length === 0"
          class="rounded-2xl border border-base-300 bg-base-200/60 p-8 text-center"
        >
          <p class="font-medium text-base-content">No movies or series found</p>
          <p class="mt-1 text-sm text-base-content/65">Try another title, year, or genre.</p>
        </div>

        <!-- 1 column on mobile, grid on desktop -->
        <ul v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <li
            v-for="item in results"
            :key="`${item.media_type ?? 'media'}-${item.id}`"
            @click="goToWatch(item)"
            class="group flex sm:flex-col gap-4 sm:gap-3 rounded-2xl border border-base-300 bg-base-200/60 p-3.5 hover:border-primary/50 hover:bg-base-200 transition cursor-pointer"
          >
            <div class="h-32 w-22 sm:h-auto sm:w-full sm:aspect-[2/3] shrink-0 overflow-hidden rounded-xl border border-base-300 bg-base-100">
              <img
                v-if="item.poster_path"
                :src="getPosterUrl(item.poster_path)"
                :alt="`${getTitle(item)} poster`"
                loading="lazy"
                class="h-full w-full object-cover group-hover:scale-[1.02] transition duration-300"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center px-2 text-center text-xs text-base-content/50"
              >
                No poster
              </div>
            </div>

            <div class="min-w-0 flex-1 flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <h2 class="font-semibold text-base text-base-content line-clamp-1">
                    {{ getTitle(item) }}
                  </h2>

                  <span
                    v-if="item.vote_average"
                    class="rounded-full border border-base-300 bg-base-100 px-2 py-0.5 text-xs font-medium text-base-content/85 shrink-0"
                  >
                    ★ {{ Number(item.vote_average).toFixed(1) }}
                  </span>
                </div>

                <p class="mt-1 text-xs text-base-content/60">
                  {{ getReleaseDate(item) }}
                </p>
              </div>

              <p class="mt-2 text-xs sm:text-sm leading-relaxed text-base-content/75 line-clamp-3">
                {{ item.overview || 'No overview available.' }}
              </p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>