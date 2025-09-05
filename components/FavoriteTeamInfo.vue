<script setup lang="ts">
import type { FormattedMatch, Team } from "~/types";
import { computed } from "vue";

const { favoriteTeam } = defineProps<{
  favoriteTeam: Team;
}>();

const router = useRouter();
const store = useTeamsStore();

const favoriteTeamRecentMatches = computed<FormattedMatch[]>(() => {
  return getTeamMatches({
    allMatches: store.allMatches,
    teams: store.rawTeams,
    teamId: favoriteTeam.id,
    limit: 5,
  });
});

function selectTeam(team: Team) {
  router.push(`/${team.id}`);
}
</script>

<template>
  <div v-if="favoriteTeam" class="mb-8">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div class="p-4 bg-blue-50 dark:bg-blue-900 border-b border-blue-100 dark:border-blue-800">
        <div class="flex justify-between items-center">
          <h2 class="text-lg font-semibold text-blue-800 dark:text-blue-200">
            <span class="mr-2">⭐</span> {{ favoriteTeam.name }} - Recent Form
          </h2>
          <button
            class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
            @click="selectTeam(favoriteTeam)"
          >
            View Full Details
          </button>
        </div>
      </div>

      <div class="p-6">
        <div
          v-if="favoriteTeamRecentMatches.length === 0"
          class="text-center py-4 text-gray-500 dark:text-gray-400"
        >
          No recent matches available
        </div>
        <div v-else>
          <!-- Recent Form Display -->
          <div class="mt-2">
            <div class="flex space-x-3">
              <MatchResultsDots
                :match-results="favoriteTeamRecentMatches.map((match) => match.result)"
                size="lg"
              />
            </div>
            <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Most recent match on the right
            </p>
          </div>

          <!-- Recent Matches Table -->
          <MatchResultTable class="mt-6" :matches="favoriteTeamRecentMatches" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
