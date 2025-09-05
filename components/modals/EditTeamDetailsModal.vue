<script setup lang="ts">
const store = useTeamsStore();

const team = computed(() => {
  return store.editTeam;
});

const editCoach = ref<string>("");
const editStadium = ref<string>("");

watch(
  team,
  (team) => {
    if (team) {
      editCoach.value = team.coach;
      editStadium.value = team.stadium;
    }
  },
  { immediate: true },
);

function cancelEditTeamDetails() {
  store.editTeam = null;
}

function saveTeamDetails() {
  const id = team.value?.id;
  if (id == null) return;
  store.updateTeam({
    id,
    coach: editCoach.value,
    stadium: editStadium.value,
  });
}
</script>

<template>
  <div
    v-if="team"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full">
      <h3 class="text-xl font-bold mb-4 dark:text-white">Edit Team Details</h3>

      <div class="space-y-4 mb-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >Coach</label
          >
          <input
            v-model="editCoach"
            type="text"
            class="w-full form-input"
            placeholder="Coach name"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >Stadium</label
          >
          <input
            v-model="editStadium"
            type="text"
            class="w-full form-input"
            placeholder="Stadium name"
          />
        </div>
      </div>

      <div class="flex justify-end space-x-3">
        <button
          class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
          @click="cancelEditTeamDetails"
        >
          Cancel
        </button>
        <button
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
          @click="saveTeamDetails"
        >
          Save Details
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
