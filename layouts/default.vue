<script setup lang="ts">
const store = useTeamsStore();

function addMatchResult() {
  store.editMatchId = 0;
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
    <!-- Header -->
    <header class="bg-white dark:bg-blue-800 shadow-md">
      <div class="container mx-auto px-4 py-4">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Polish Football League</h1>
          <button
            class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
            @click="addMatchResult"
          >
            Add match result
          </button>
        </div>
      </div>
    </header>

    <main class="container mx-auto grow px-4 py-8">
      <div v-if="store.isLoading" class="flex justify-center items-center py-20">
        <div
          class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"
        ></div>
      </div>
      <slot v-else></slot>
    </main>

    <!-- Footer -->
    <footer class="bg-gray-100 dark:bg-blue-800 py-6 mt-12">
      <div class="container mx-auto px-4">
        <div class="text-center text-gray-600 dark:text-gray-400">
          <p>© {{ new Date().getFullYear() }} Polish Football League. All rights reserved.</p>
          <p class="mt-2 text-sm">Data is for demonstration purposes only.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped></style>
