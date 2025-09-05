<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <!-- Modals -->
  <EditTeamDetailsModal />
  <EditMatchResultModal />
</template>
<script setup lang="ts">
import EditTeamDetailsModal from "~/components/modals/EditTeamDetailsModal.vue";
import EditMatchResultModal from "~/components/modals/EditMatchResultModal.vue";
</script>
