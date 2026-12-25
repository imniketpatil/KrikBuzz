package com.krikbuzz.ai.tool;

import com.krikbuzz.ai.dto.*;
import com.krikbuzz.ai.service.MatchStatisticsService;
import org.springframework.ai.tool.annotation.Tool;

import java.util.List;
import java.util.UUID;

public class MatchStatisticsTools {

    private final UUID matchId;
    private final MatchStatisticsService matchStatisticsService;

    public MatchStatisticsTools(
            UUID matchId,
            MatchStatisticsService matchStatisticsService
    ) {
        this.matchId = matchId;
        this.matchStatisticsService = matchStatisticsService;
    }

    @Tool(description = """
            Get the current summary of this cricket match.
            Returns teams, venue, current innings, score, wickets,
            overs, run rate, target, striker, non-striker and bowler.
            Use this tool for questions about the current match situation.
            """)
    public MatchSummaryResponse getMatchSummary() {
        return matchStatisticsService.getMatchSummary(matchId);
    }

    @Tool(description = """
        Get batting statistics for all batters in a specific innings
        of the current match.
        Returns player names and runs scored.
        Use this tool when users ask who scored the most runs,
        how many runs players scored, or request batting statistics.
        """)
    public List<BattingStatsResponse> getBattingStats(Integer innings) {

        return matchStatisticsService.getBattingStats(matchId, innings);
    }

    @Tool(description = """
        Get bowling statistics for all bowlers in a specific innings
        of the current match.
        Returns bowler names and wickets taken.
        Use this tool when users ask who took the most wickets,
        how many wickets a bowler took, or request bowling statistics.
        """)
    public List<BowlingStatsResponse> getBowlingStats(Integer innings) {

        return matchStatisticsService.getBowlingStats(matchId, innings);
    }

    @Tool(description = """
        Get all delivery details for a specific over of the current match.
        Requires the innings number and over number.
        Returns batter, bowler, runs, extras, wickets, dismissal details
        and boundary information for every delivery.
        Use this tool when users ask what happened in a particular over,
        how many runs were scored in an over, or whether a wicket fell.
        """)
    public List<OverDetailsResponse> getOverDetails(
            Integer innings,
            Integer overNumber
    ) {
        return matchStatisticsService.getOverDetails(
                matchId,
                innings,
                overNumber
        );
    }

    @Tool(description = """
        Get the most recent deliveries of the current match.
        Requires the number of deliveries to retrieve.
        Returns delivery sequence, innings, over, batter, bowler,
        runs, wickets and extras.
        Use this tool when users ask about the last few balls,
        recent deliveries or what happened recently.
        """)
    public List<RecentBallResponse> getRecentBalls(Integer limit) {

        return matchStatisticsService.getRecentBalls(matchId, limit);
    }

    @Tool(description = """
        Get detailed batting statistics for a specific player
        in a particular innings of the current match.
        Returns runs, balls faced, fours, sixes and strike rate.
        Use this tool when users ask about an individual batter's
        performance or strike rate.
        """)
    public PlayerBattingStatsResponse getPlayerBattingStats(
            Integer innings,
            String playerName
    ) {
        return matchStatisticsService.getPlayerBattingStats(
                matchId,
                innings,
                playerName
        );
    }

    @Tool(description = """
        Get detailed bowling statistics for a specific bowler.
        Returns runs conceded, legal balls, wickets and economy.
        """)
    public PlayerBowlingStatsResponse getPlayerBowlingStats(
            Integer innings,
            String bowlerName
    ) {
        return matchStatisticsService.getPlayerBowlingStats(
                matchId, innings, bowlerName
        );
    }

    @Tool(description = """
        IMPORTANT: Use this tool whenever the user asks how a batter
        performed against a particular bowler.

        Examples:
        - How many runs did Kohli score against Bumrah?
        - Who scored the most runs against Bumrah?
        - Compare Rohit and Kohli against Bumrah.

        Returns each batter's runs, balls faced, fours, sixes
        and strike rate against the specified bowler.

        Do not use getPlayerBattingStats for bowler-specific questions.
        """)
    public List<PlayerBattingStatsResponse> getBattingStatsAgainstBowler(
            Integer innings,
            String bowlerName
    ) {
        return matchStatisticsService.getBattingStatsAgainstBowler(
                matchId, innings, bowlerName
        );
    }

    @Tool(description = """
        Get a complete innings summary including score, wickets,
        overs, run rate, powerplay performance and fall of wickets.
        """)
    public InningsSummaryResponse getInningsSummary(Integer innings) {
        return matchStatisticsService.getInningsSummary(matchId, innings);
    }

    @Tool(description = """
        Compare the batting performance of two players in an innings.
        Returns runs, balls faced, boundaries and strike rate.
        """)
    public PlayerComparisonResponse compareBatters(
            Integer innings,
            String player1,
            String player2
    ) {
        return matchStatisticsService.compareBatters(
                matchId, innings, player1, player2
        );
    }

    @Tool(description = """
        Compare the bowling performance of two bowlers in an innings.
        Returns runs conceded, legal balls, wickets and economy.
        """)
    public PlayerComparisonResponse compareBowlers(
            Integer innings,
            String bowler1,
            String bowler2
    ) {
        return matchStatisticsService.compareBowlers(
                matchId, innings, bowler1, bowler2
        );
    }
}