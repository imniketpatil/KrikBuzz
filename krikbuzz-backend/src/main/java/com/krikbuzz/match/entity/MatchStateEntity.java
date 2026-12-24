
package com.krikbuzz.match.entity;

import com.krikbuzz.match.service.MatchState;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.*;

@Entity
@Table(name = "match_states")
@Getter
@Setter
@NoArgsConstructor
public class MatchStateEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false, unique = true)
    private Match match;

    @Column(nullable = false)
    private int innings;

    @Column(name = "total_runs", nullable = false)
    private int totalRuns;

    @Column(nullable = false)
    private int wickets;

    @Column(name = "legal_balls", nullable = false)
    private int legalBalls;

    @Column(name = "total_overs", nullable = false)
    private int totalOvers;

    private Integer targetRuns;

    private Integer firstInningsRuns;

    private String striker;

    private String nonStriker;

    @Column(name = "current_bowler")
    private String currentBowler;

    private UUID battingTeamId;

    private UUID bowlingTeamId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "batting_lineup", columnDefinition = "jsonb")
    private List<String> battingLineup = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "bowling_lineup", columnDefinition = "jsonb")
    private List<String> bowlingLineup = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "overs_bowled_by_bowler", columnDefinition = "jsonb")
    private Map<String, Integer> oversBowledByBowler = new HashMap<>();

    @Column(name = "current_bowler_over")
    private int currentBowlerOver;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "dismissed_batsmen", columnDefinition = "jsonb")
    private Set<String> dismissedBatsmen = new HashSet<>();

    @Column(name = "next_batter_index")
    private int nextBatterIndex;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
