<script setup lang="ts">

import type {CreateMatchResult, EditMatchResult, FormattedMatch, Team} from "~/types";
import {ref} from "vue";
import {getMatchOpponents} from "~/utils/matchesCalculations";

const store = useTeamsStore();

const match = computed(() => {
  const id = store.editMatchId
  return store.allMatches.find(match => match.id == id) || null
})

const emit = defineEmits<{
  save: [match: EditMatchResult]
  create: [match: CreateMatchResult]
  cancel: []
}>()

const mode = computed(() => {
  if (match.value?.id) return 'edit'
  return 'create'
})

const editingMatch = computed(() => {
  if (match.value == null) return null
  const data = getMatchOpponents(match.value, store.teams)
  return {
    homeTeam: data.homeTeamName,
    awayTeam: data.awayTeamName
  }
})

const editHomeScore = ref<number>(0);
const editAwayScore = ref<number>(0);

const editHomeTeam = ref<Team | null>(null)
const editAwayTeam = ref<Team | null>(null)
const editDate = ref<string | null>(null)

watch(match, (match) => {
  editHomeTeam.value = null;
  editAwayTeam.value = null;
  if (!match) { // create new
    editHomeScore.value = 0;
    editAwayScore.value = 0;
    editDate.value = null;
    return;
  } else { // edit existing
    editDate.value = match.date
    editHomeScore.value = match.homeScore;
    editAwayScore.value = match.awayScore;
  }
}, {immediate: true})

function cancelEditMatch() {
  store.editMatchId = null
}

function saveMatchResult() {
  const id = match.value?.id
  if (!id) return
  const result: EditMatchResult = {
    id,
    homeScore: editHomeScore.value,
    awayScore: editAwayScore.value,
  }
  store.updateMatchResult(result)
}

function createMatchResult() {
  const homeTeamId = editHomeTeam.value?.id
  const awayTeamId = editAwayTeam.value?.id
  const date = editDate.value
  if (!homeTeamId || !awayTeamId || homeTeamId == awayTeamId) {
    alert("You must select two different teams to create a match result.")
    return;
  }
  if (date == null) {
    alert("You must select a date to create a match result.")
    return;
  }

  const result: CreateMatchResult = {
    date,
    homeTeamId: homeTeamId,
    awayTeamId: awayTeamId,
    homeScore: editHomeScore.value,
    awayScore: editAwayScore.value,
  }
  store.createMatchResult(result)
}
</script>

<template>
  <div v-if="store.editMatchId !== null" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full">
      <h3 v-if="mode == 'edit'" class="text-xl font-bold mb-4 dark:text-white">Edit Match Result</h3>
      <h3 v-else class="text-xl font-bold mb-4 dark:text-white">Create Match Result</h3>

      <div class="mb-6">
        <div class="flex items-center justify-between mb-4">
          <div class="text-center">
            <p v-if="mode == 'edit'" class="font-semibold dark:text-white">
              {{ editingMatch?.homeTeam }}
            </p>
            <select
                v-else
                class="form-input w-46"
                v-model="editHomeTeam"
            >
              <option v-for="team in store.teams" :key="team.id" :value="team">{{ team.name }}</option>
            </select>
            <p class="text-sm text-gray-500 dark:text-gray-400">(Home)</p>
          </div>

          <div class="text-center">
            <p class="font-semibold dark:text-white">vs</p>
          </div>

          <div class="text-center">
            <p v-if="mode == 'edit'" class="font-semibold dark:text-white">
              {{ editingMatch?.awayTeam }}
            </p>
            <select
                v-else
                class="form-input w-46"
                v-model="editAwayTeam"
            >
              <option v-for="team in store.teams" :key="team.id" :value="team">{{ team.name }}</option>
            </select>
            <p class="text-sm text-gray-500 dark:text-gray-400">(Away)</p>
          </div>
        </div>

        <div
            v-if="mode == 'create'"
            class="flex items-center justify-center space-x-4 mb-4"
        >
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Match date:</label>
          <input class="form-input" type="date" v-model="editDate"/>
        </div>

        <div class="flex items-center justify-center space-x-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Home Score</label>
            <input
                v-model.number="editHomeScore"
                type="number"
                min="0"
                max="7"
                class="w-16 form-input"
            />
          </div>

          <div class="text-xl font-bold dark:text-white">-</div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Away Score</label>
            <input
                v-model.number="editAwayScore"
                type="number"
                min="0"
                max="7"
                class="w-16 form-input"
            />
          </div>
        </div>
      </div>

      <div class="flex justify-end space-x-3">
        <button
            @click="cancelEditMatch"
            class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
        >
          Cancel
        </button>
        <button
            v-if="mode == 'edit'"
            @click="saveMatchResult"
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
        >
          Save Result
        </button>
        <button
            v-else-if="mode == 'create'"
            @click="createMatchResult"
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
        >
          Create Result
        </button>
      </div>
    </div>
  </div>
</template>