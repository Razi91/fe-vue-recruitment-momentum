import type {FormattedMatch, Match, Team} from "~/types";
import {MatchResult} from "~/types/enums";

interface GetTeamMatchesParams {
    allMatches: Match[];
    teams: Team[];
    teamId: number;
    limit?: number;
}

// Combine the two match-getting functions into one with an optional limit parameter
// this way it's easier to test without depending on the store
export function getTeamMatches(params: GetTeamMatchesParams): FormattedMatch[] {
    const {
        allMatches,
        teams,
        teamId,
        limit,
    } = params;
    if (!teamId || !allMatches.length) return [];

    // Filter matches for the team
    const matches = allMatches.filter(match =>
        match.homeTeamId === teamId || match.awayTeamId === teamId
    );

    // Sort matches by date (most recent first)
    const sortedMatches = [...matches].sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    // Apply limit if provided
    const limitedMatches = limit ? sortedMatches.slice(0, limit) : sortedMatches;

    // Format matches for display
    return limitedMatches.map(match => {
        const isHome = match.homeTeamId === teamId;
        const {
            homeTeamName,
            awayTeamName
        } = getMatchOpponents(match, teams)

        // Determine result for the team
        let result: MatchResult;
        if (isHome) {
            result = match.homeScore > match.awayScore ? MatchResult.Win :
                (match.homeScore < match.awayScore ? MatchResult.Loss : MatchResult.Draw);
        } else {
            result = match.awayScore > match.homeScore ? MatchResult.Win :
                (match.awayScore < match.homeScore ? MatchResult.Loss : MatchResult.Draw);
        }

        return {
            id: match.id,
            date: match.date,
            homeTeam: homeTeamName,
            awayTeam: awayTeamName,
            homeScore: match.homeScore,
            awayScore: match.awayScore,
            result,
            isHome
        };
    });
}

export function getMatchOpponents(match: Match, teams: Team[]) {
    const homeTeamObj = teams.find(t => t.id === match.homeTeamId);
    const awayTeamObj = teams.find(t => t.id === match.awayTeamId);
    return {
        homeTeamName: homeTeamObj?.name  || 'Unknown Team',
        awayTeamName: awayTeamObj?.name  || 'Unknown Team',
    }
}

// Computed property to calculate games played for each team
// Computed is unnecessary overhead, since it's just a sum of 3 numbers
export function gamesPlayed(team: Team): number {
    return team.wins + team.draws + team.losses;
}