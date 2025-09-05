import {defineStore} from "pinia";
import type {CreateMatchResult, EditMatchResult, EditTeam, FormattedMatch, Match, Team} from "~/types";
import {calculateTeamStats} from "~/utils/calculateTeamStats";
import type {Timeout} from "unenv/node/internal/timers/timeout";

interface TeamsResponse {
    teams: Team[];
    matches: Match[];
}

const FAVORITE_TEAM_ID_KEY = 'favoriteTeamId';

export const useTeamsStore = defineStore('teams', {
    state: (() => {
        return {
            fetched: false,
            favoriteTeamId: null as number | null,
            editTeam: null as Team | null,
            editMatchId: null as number | null,
            isLoading: false,
            rawTeams: [] as Team[],
            isLoadingMatches: false,
            allMatches: [] as Match[],
            //
            _showEditSuccessTimeout: undefined as ReturnType<typeof setTimeout> | undefined,
            showEditSuccess: false
        }
    }),
    actions: {
        toggleFavoriteTeam(team: Team) {
            if (import.meta.client) {
                if (this.favoriteTeamId == team.id) {
                    localStorage.removeItem(FAVORITE_TEAM_ID_KEY);
                    this.favoriteTeamId = null
                } else {
                    localStorage.setItem(FAVORITE_TEAM_ID_KEY, team.id.toString());
                    this.favoriteTeamId = team.id
                }
            }
        },
        async init() {
            if (import.meta.client) {
                this.favoriteTeamId = parseInt(localStorage.getItem(FAVORITE_TEAM_ID_KEY) ?? "") || null
            }
            // prevent from unnecessary reloading data
            if (this.fetched) return;
            else {
                this.fetched = true;
                await this.fetch();
            }
        },
        async fetch() {
            this.isLoading = true;
            try {
                // Add artificial delay to show loading state
                await new Promise(resolve => setTimeout(resolve, 800));
                const {data} = await useFetch<TeamsResponse>('/data/teams.json');
                // Store all matches
                this.allMatches = data.value?.matches || [];
                this.rawTeams = data.value?.teams || [];
                // rest will be filled up through getters
            } catch (error) {
                console.error('Error fetching teams:', error);
                this.rawTeams = [];
                this.allMatches = [];
            } finally {
                this.isLoading = false;
            }
        },
        updateTeam(teamData: EditTeam) {
            this.rawTeams = this.rawTeams.map((team) => {
                if (team.id !== team.id) return team;
                // could be {...team, ...teamData}
                return {
                    ...team,
                    coach: teamData.coach,
                    stadium: teamData.stadium,
                }
            })
            this.editTeam = null;
            this.triggerEditSuccess();
        },
        updateMatchResult(patch: EditMatchResult) {
            this.allMatches = this.allMatches.map((match) => {
                if (match.id === patch.id) {
                    return {
                        ...match,
                        homeScore: patch.homeScore,
                        awayScore: patch.awayScore,
                    }
                }
                return match
            })
            this.editMatchId = null;
            this.triggerEditSuccess();
        },
        createMatchResult(matchData: CreateMatchResult) {
            const id = Math.max(...this.allMatches.map(match => match.id), 0) + 1;
            const match: Match = {
                id,
                date: matchData.date,
                homeTeamId: matchData.homeTeamId,
                awayTeamId: matchData.awayTeamId,
                homeScore: matchData.homeScore,
                awayScore: matchData.awayScore,
            }
            this.allMatches = [...this.allMatches, match];
            this.editMatchId = null;
            this.triggerEditSuccess();
        },
        triggerEditSuccess(timeout = 3000) {
            clearTimeout(this._showEditSuccessTimeout);
            this.showEditSuccess = true;
            this._showEditSuccessTimeout = setTimeout(() => {
                this.showEditSuccess = false;
            }, timeout);
        }
    },
    getters: {
        teamsWithStats: (state) => calculateTeamStats(state.rawTeams, state.allMatches),
        teams(): Team[] {
            const sortedTeams = [...this.teamsWithStats].sort((a, b) => {
                // First sort by points
                if (b.points !== a.points) {
                    return b.points - a.points;
                }
                // If points are equal, sort by goal difference
                const aGoalDiff = a.goalsFor - a.goalsAgainst;
                const bGoalDiff = b.goalsFor - b.goalsAgainst;
                if (bGoalDiff !== aGoalDiff) {
                    return bGoalDiff - aGoalDiff;
                }
                // If the goal difference is equal, sort by goals scored
                if (b.goalsFor !== a.goalsFor) {
                    return b.goalsFor - a.goalsFor;
                }
                // If everything is equal, sort alphabetically
                return a.name.localeCompare(b.name);
            });

            // Assign positions
            sortedTeams.forEach((team, index) => {
                team.position = index + 1;
            });

            return sortedTeams;
        },
        // Add a new computed property for favorite team data
        favoriteTeam(): Team | null {
            if (!this.favoriteTeamId || !this.teams.length) return null;
            return this.teams.find(team => team.id === this.favoriteTeamId) || null;
        }
    }
});

/* Using setup function
export const useTeamsStore2 = defineStore('teams', () => {
    let fetched = false; // doesn't need to be reactive
    const favoriteTeamId = ref(null as number | null);
    const editTeam = ref(null as Team | null);
    const editMatchId = ref(null as number | null);
    const isLoading = ref(false);
    const rawTeams = ref([] as Team[]);
    const isLoadingMatches = ref(false);
    const allMatches = ref([] as Match[]);

    // could be used directly for setting favoriteTeamId
    const favoriteTeamIdReactive = computed({
        get: () => {
            if (import.meta.client) {
                return parseInt(localStorage.getItem(FAVORITE_TEAM_ID_KEY) ?? "") || null
            }
            return null;
        },
        set: (value: number | null) => {
            if (import.meta.client) {
                if (value)
                    localStorage.setItem(FAVORITE_TEAM_ID_KEY, value.toString());
                else localStorage.removeItem(FAVORITE_TEAM_ID_KEY);
            }
            // implement if required
        }
    })

    function toggleFavoriteTeam(team: Team | null) {
        favoriteTeamId.value = team?.id || null;
        if (import.meta.client) {
            if (team)
                localStorage.setItem(FAVORITE_TEAM_ID_KEY, team.id.toString());
            else localStorage.removeItem(FAVORITE_TEAM_ID_KEY);
        }
    }

    async function init() {
        if (import.meta.client) {
            favoriteTeamId.value = parseInt(localStorage.getItem(FAVORITE_TEAM_ID_KEY) ?? "") || null
        }
        // prevent from unnecessary reloading data
        if (fetched) return;
        else {
            fetched = true;
            await fetch();
        }
    }

    async function fetch() {
        isLoading.value = true;
        try {
            // Add artificial delay to show loading state
            await new Promise(resolve => setTimeout(resolve, 800));
            const {data} = await useFetch<TeamsResponse>('/data/teams.json');
            // Store all matches
            allMatches.value = data.value?.matches || [];
            rawTeams.value = data.value?.teams || [];
            // rest will be filled up through getters
        } catch (error) {
            console.error('Error fetching teams:', error);
            rawTeams.value = [];
            allMatches.value = [];
        } finally {
            isLoading.value = false;
        }
    }

    function updateTeam(teamData: EditTeam) {
        rawTeams.value = rawTeams.value.map((team) => {
            if (team.id !== team.id) return team;
            // could be {...team, ...teamData}
            return {
                ...team,
                coach: teamData.coach,
                stadium: teamData.stadium,
            }
        })
        editTeam.value = null
    }

    function updateMatchResult(patch: EditMatchResult) {
        allMatches.value = allMatches.value.map((match) => {
            if (match.id === patch.id) {
                return {
                    ...match,
                    homeScore: patch.homeScore,
                    awayScore: patch.awayScore,
                }
            }
            return match
        })
        editMatchId.value = null;
    }

    function createMatchResult(matchData: CreateMatchResult) {
        const id = Math.max(...allMatches.value.map(match => match.id), 0) + 1;
        const match: Match = {
            id,
            date: matchData.date,
            homeTeamId: matchData.homeTeamId,
            awayTeamId: matchData.awayTeamId,
            homeScore: matchData.homeScore,
            awayScore: matchData.awayScore,
        }
        allMatches.value = [...allMatches.value, match];
        editMatchId.value = null;
    }

    const teamsWithStats = computed(() => calculateTeamStats(rawTeams.value, allMatches.value));
    const teams = computed<Team[]>(() => {
        const sortedTeams = [...teamsWithStats.value].sort((a, b) => {
            // First sort by points
            if (b.points !== a.points) {
                return b.points - a.points;
            }
            // If points are equal, sort by goal difference
            const aGoalDiff = a.goalsFor - a.goalsAgainst;
            const bGoalDiff = b.goalsFor - b.goalsAgainst;
            if (bGoalDiff !== aGoalDiff) {
                return bGoalDiff - aGoalDiff;
            }
            // If the goal difference is equal, sort by goals scored
            if (b.goalsFor !== a.goalsFor) {
                return b.goalsFor - a.goalsFor;
            }
            // If everything is equal, sort alphabetically
            return a.name.localeCompare(b.name);
        });

        // Assign positions
        sortedTeams.forEach((team, index) => {
            team.position = index + 1;
        });

        return sortedTeams;
    });
    // Add a new computed property for favorite team data
    const favoriteTeam = computed<Team | null>(() => {
        if (!favoriteTeamId.value || !teams.value.length) return null;
        return teams.value.find(team => team.id === favoriteTeamId.value) || null;
    });

    return {
        rawTeams: readonly(rawTeams),
        allMatches: readonly(allMatches),
        favoriteTeamId,
        editTeam,
        editMatchId,
        isLoading,
        isLoadingMatches,
        toggleFavoriteTeam,
    }
});
*/