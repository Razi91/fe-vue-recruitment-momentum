<script setup lang="ts">
import type { FormattedMatch, Team } from "~/types";
import { computed, onMounted, ref } from "vue";

const route = useRoute();
const router = useRouter();
const store = useTeamsStore();

function goBack() {
  router.push("/");
}

onMounted(() => {
  store.init();
});

const selectedTeam = computed(() => {
  const selectedId = parseInt(route.params.teamId.toString()) || null;
  return store.teams.find((team) => team.id === selectedId) || null;
});

const teamMatches = ref<FormattedMatch[]>([]);
const isLoadingMatches = ref(false);

function recalculateMatches(team: Team) {
  isLoadingMatches.value = true;
  // since it's called synchronously, it shouldn't ever be needed
  // but I assume the calculations could be done asynchronously on server or inside a worker
  // so I'll keep this logic here
  try {
    // Get all matches for the team
    teamMatches.value = getTeamMatches({
      allMatches: store.allMatches,
      teams: store.rawTeams,
      teamId: team.id,
    });
  } catch (error) {
    console.error("Error fetching team matches:", error);
    teamMatches.value = [];
  } finally {
    isLoadingMatches.value = false;
  }
}

// could be done with AsyncComputed from VueUse instead
watch(
  selectedTeam,
  (newTeam) => {
    if (newTeam) recalculateMatches(newTeam);
  },
  { immediate: true },
);

function startEditingTeamDetails() {
  store.editTeam = selectedTeam.value;
}

function startEditingMatch(match: FormattedMatch) {
  store.editMatchId = match.id;
}
</script>

<template>
  <div v-if="selectedTeam != null" class="team-details py-6">
    <div class="flex justify-between items-center mb-6">
      <button
        class="flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        @click="goBack"
      >
        <SvgIcon icon-name="back" class="mr-1" type="stroke" />
        Back to Teams
      </button>

      <!-- Favorite Button in Team Details -->
      <button
        class="flex items-center px-3 py-2 rounded-md transition-colors"
        :class="{
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200':
            store.favoriteTeamId === selectedTeam.id,
          'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600':
            store.favoriteTeamId !== selectedTeam.id,
        }"
        @click.stop="store.toggleFavoriteTeam(selectedTeam)"
      >
        <SvgIcon class="mr-1" icon-name="star" type="fill" />
        {{ store.favoriteTeamId === selectedTeam.id ? "Favorite Team" : "Set as Favorite" }}
      </button>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      <div class="bg-gradient-to-r from-blue-500 to-blue-700 p-6 text-white">
        <h2 class="text-3xl font-bold">{{ selectedTeam.name }}</h2>
        <p class="text-blue-100">
          Position: #{{ selectedTeam.position }} • Points:
          {{ selectedTeam.points }}
        </p>
      </div>

      <div class="p-6">
        <div class="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
          <div>
            <div class="flex items-center mb-4">
              <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
                {{ selectedTeam.name }}
              </h2>
              <span
                class="ml-3 px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
              >
                #{{ selectedTeam.position }}
              </span>
            </div>

            <div class="space-y-3">
              <div class="flex items-center space-x-2">
                <SvgIcon
                  class="h-5 w-5 text-gray-500 dark:text-gray-400"
                  icon-name="calendar"
                  type="stroke"
                />
                <p class="dark:text-gray-300">
                  <strong>Founded:</strong> {{ selectedTeam.founded }}
                </p>
              </div>
              <div class="flex items-center space-x-2">
                <SvgIcon
                  class="h-5 w-5 text-gray-500 dark:text-gray-400"
                  icon-name="building"
                  type="stroke"
                />
                <p class="dark:text-gray-300">
                  <strong>Stadium:</strong> {{ selectedTeam.stadium }}
                  <button
                    class="ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
                    @click="startEditingTeamDetails"
                  >
                    Edit
                  </button>
                </p>
              </div>
              <div class="flex items-center space-x-2">
                <SvgIcon
                  icon-name="coach"
                  class="h-5 w-5 text-gray-500 dark:text-gray-400"
                  type="stroke"
                />
                <p class="dark:text-gray-300"><strong>Coach:</strong> {{ selectedTeam.coach }}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 class="text-xl font-semibold mb-4 dark:text-white">Team Stats</h3>
            <div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <ScoreCard label="Points" :value="selectedTeam.points" />
              <ScoreCard label="Goals Scored" :value="selectedTeam.goalsFor" />
              <ScoreCard label="Goals Conceded" :value="selectedTeam.goalsAgainst" />
            </div>
          </div>
        </div>
      </div>
      <!-- Match History Section -->
      <div class="p-6 border-t border-gray-200 dark:border-gray-700">
        <h3 class="text-xl font-semibold mb-4 dark:text-white">All Matches</h3>

        <!-- Success Message -->
        <div
          v-if="store.showEditSuccess"
          class="mb-4 p-3 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-md flex items-center"
        >
          <SvgIcon icon-name="check" type="stroke" />
          Match result updated successfully! Standings have been recalculated.
        </div>

        <!-- Loading State -->
        <div v-if="isLoadingMatches" class="flex justify-center items-center py-8">
          <div
            class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"
          ></div>
        </div>

        <!-- No Matches -->
        <div
          v-else-if="teamMatches.length === 0"
          class="text-center py-8 text-gray-500 dark:text-gray-400"
        >
          No match history available
        </div>

        <!-- Matches List -->
        <div v-else>
          <!-- Recent Form Display -->
          <div class="mb-6">
            <h4 class="text-lg font-medium mb-2 dark:text-white">Recent Form</h4>
            <div class="flex space-x-3">
              <MatchResultsDots :match-results="selectedTeam.recentForm" size="lg" />
            </div>
            <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Most recent match on the right
            </p>
          </div>

          <!-- Match Statistics Summary -->
          <div class="mb-6 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <h4 class="text-lg font-medium mb-3 dark:text-white">Season Summary</h4>
            <div class="grid grid-cols-4 gap-4">
              <div class="text-center">
                <p class="text-sm text-gray-500 dark:text-gray-400">Played</p>
                <p class="text-2xl font-bold dark:text-white">
                  {{ gamesPlayed(selectedTeam) }}
                </p>
              </div>
              <div class="text-center">
                <p class="text-sm text-gray-500 dark:text-gray-400">Won</p>
                <p class="text-2xl font-bold text-green-600 dark:text-green-400">
                  {{ selectedTeam.wins }}
                </p>
              </div>
              <div class="text-center">
                <p class="text-sm text-gray-500 dark:text-gray-400">Drawn</p>
                <p class="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                  {{ selectedTeam.draws }}
                </p>
              </div>
              <div class="text-center">
                <p class="text-sm text-gray-500 dark:text-gray-400">Lost</p>
                <p class="text-2xl font-bold text-red-600 dark:text-red-400">
                  {{ selectedTeam.losses }}
                </p>
              </div>
            </div>
          </div>
          <!-- All Matches Table -->
          <MatchResultTable :matches="teamMatches" with-actions @edit-result="startEditingMatch" />
        </div>
      </div>
    </div>
  </div>
</template>
