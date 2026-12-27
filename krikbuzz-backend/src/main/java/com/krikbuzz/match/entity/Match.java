
package com.krikbuzz.match.entity;

import com.krikbuzz.common.enums.MatchResultType;
import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.common.enums.SimulationStatus;
import com.krikbuzz.common.enums.TossDecision;
import com.krikbuzz.team.entity.Team;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "matches")
@Getter
@Setter
@NoArgsConstructor
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team1_id", nullable = false)
    private Team team1;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team2_id", nullable = false)
    private Team team2;

    private String venue;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MatchStatus status = MatchStatus.UPCOMING;

    private LocalDateTime scheduledAt;

    @Column(nullable = false)
    private Integer totalOvers;

    @Enumerated(EnumType.STRING)
    @Column(name = "simulation_status", nullable = false)
    private SimulationStatus simulationStatus = SimulationStatus.STOPPED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "toss_winner_team_id")
    private Team tossWinner;

    @Enumerated(EnumType.STRING)
    @Column(name = "toss_decision")
    private TossDecision tossDecision;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batting_first_team_id")
    private Team battingFirst;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bowling_first_team_id")
    private Team bowlingFirst;

    // Currently active batting team
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "current_batting_team_id")
    private Team currentBattingTeam;

    // Currently active bowling team
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "current_bowling_team_id")
    private Team currentBowlingTeam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winning_team_id")
    private Team winningTeam;

    @Enumerated(EnumType.STRING)
    private MatchResultType resultType;

    private Integer winningMargin;

    @Column(name = "auto_start_enabled", nullable = false)
    private boolean autoStartEnabled = false;

    private String resultDescription;

    private LocalDateTime startedAt;

    private LocalDateTime completedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
