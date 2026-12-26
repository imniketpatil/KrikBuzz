package com.krikbuzz.ai.entity;

import com.krikbuzz.match.entity.Match;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "ai_innings_summaries",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_match_innings_summary",
                        columnNames = {"match_id", "innings"}
                )
        }
)
@Getter
@Setter
public class AIInningsSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @Column(nullable = false)
    private Integer innings;

    @Column(nullable = false)
    private String teamName;

    @Column(nullable = false)
    private Integer totalRuns;

    @Column(nullable = false)
    private Integer wickets;

    @Column(nullable = false)
    private Integer legalBalls;

    @Column(nullable = false)
    private Double runRate;

    @Column(nullable = false, length = 1000)
    private String highlightOne;

    @Column(nullable = false, length = 1000)
    private String highlightTwo;

    @Column(nullable = false, length = 1000)
    private String highlightThree;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}