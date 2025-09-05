<script setup lang="ts">
import { SortDirection, SortField } from "~/types/enums";
import type { Team } from "~/types";
import { computed, onMounted } from "vue";
import { useTeamsStore } from "~/stores/teamsStore";
import TableHeaderCell from "~/components/TableHeaderCell.vue";

const router = useRouter();
const store = useTeamsStore();

const sortBy = ref(SortField.Position);
const sortDirection = ref(SortDirection.Asc);
// Update the selectTeam function to use the new function
const selectTeam = (team: Team) => {
  router.push(`/${team.id}`);
};

function toggleSortDirection(field: SortField) {
  if (sortBy.value === field) {
    // Toggle direction if clicking the same field
    sortDirection.value =
      sortDirection.value === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc;
  } else {
    // Set new field and reset direction to ascending
    sortBy.value = field;
    sortDirection.value = SortDirection.Asc;
  }
}

const filteredAndSortedTeams = computed<Team[]>(() => {
  const filtered = store.teams;
  const sortByKey = sortBy.value;
  // Then sort the filtered results
  return [...filtered].sort((a, b) => {
    let comparison: number;
    if (sortByKey === SortField.Name) {
      comparison = a.name.localeCompare(b.name);
    } else if (sortByKey === SortField.Points) {
      comparison = a.points - b.points;
    } else if (sortByKey === SortField.Wins) {
      comparison = a.wins - b.wins;
    } else if (sortByKey === SortField.Draws) {
      comparison = a.draws - b.draws;
    } else if (sortByKey === SortField.Losses) {
      comparison = a.losses - b.losses;
    } else if (sortByKey === SortField.GoalsFor) {
      comparison = a.goalsFor - b.goalsFor;
    } else if (sortByKey === SortField.GoalsAgainst) {
      comparison = a.goalsAgainst - b.goalsAgainst;
    } else {
      // Default sort by position
      comparison = a.position - b.position;
    }
    // Reverse for descending order
    return sortDirection.value === SortDirection.Asc ? comparison : -comparison;
  });
});

onMounted(() => {
  store.init();
});
</script>

<template>
  <div
    v-if="!store.isLoading"
    class="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden mb-8"
  >
    <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
      <thead class="bg-gray-50 dark:bg-gray-700">
        <tr>
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.Position"
            :sort-direction="sortDirection"
            content="Pos"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.Name"
            :sort-direction="sortDirection"
            content="Team"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.Points"
            :sort-direction="sortDirection"
            content="Points"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell :sort-by="sortBy" :sort-direction="sortDirection" content="Played" />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.Wins"
            :sort-direction="sortDirection"
            content="W"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.Draws"
            :sort-direction="sortDirection"
            content="D"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.Losses"
            :sort-direction="sortDirection"
            content="L"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.GoalsFor"
            :sort-direction="sortDirection"
            content="GF"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-key="SortField.GoalsAgainst"
            :sort-direction="sortDirection"
            content="DA"
            @set-sort-field="toggleSortDirection"
          />
          <TableHeaderCell
            :sort-by="sortBy"
            :sort-direction="sortDirection"
            content="Form"
            @set-sort-field="toggleSortDirection"
          />
        </tr>
      </thead>
      <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
        <tr
          v-for="team in filteredAndSortedTeams"
          :key="team.id"
          class="hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
          :class="{
            'bg-blue-50 dark:bg-blue-900/20': store.favoriteTeamId === team.id,
          }"
          @click="selectTeam(team)"
        >
          <TableCell>{{ team.position }}</TableCell>
          <td class="px-6 py-4 whitespace-nowrap">
            <div class="flex items-center">
              <div class="text-sm font-medium text-gray-900 dark:text-white">
                {{ team.name }}
              </div>
              <FavoriteStar
                :is-favorite="store.favoriteTeamId === team.id"
                @click.stop="store.toggleFavoriteTeam(team)"
              />
            </div>
          </td>
          <TableCell>{{ team.points }}</TableCell>
          <TableCell>{{ gamesPlayed(team) }}</TableCell>
          <TableCell>{{ team.wins }}</TableCell>
          <TableCell>{{ team.draws }}</TableCell>
          <TableCell>{{ team.losses }}</TableCell>
          <TableCell>{{ team.goalsFor }}</TableCell>
          <TableCell>{{ team.goalsAgainst }}</TableCell>
          <td class="px-6 py-4 whitespace-nowrap">
            <div class="flex space-x-1">
              <MatchResultsDots :match-results="team.recentForm" />
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <!-- eslint-disable-next-line vue/no-multiple-template-root -->
  <FavoriteTeamInfo v-if="store.favoriteTeam" :favorite-team="store.favoriteTeam" />
</template>
