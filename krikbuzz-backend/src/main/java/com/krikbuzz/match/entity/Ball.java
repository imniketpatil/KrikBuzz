
package com.krikbuzz.match.entity;

import com.krikbuzz.common.enums.BoundaryType;
import com.krikbuzz.common.enums.ExtraType;
import com.krikbuzz.common.enums.WicketType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "balls",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_match_seq",
                        columnNames = {"match_id", "seq"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class Ball {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @Column(nullable = false)
    private Long seq;

    @Column(nullable = false)
    private Integer innings;

    @Column(nullable = false)
    private Integer overNumber;

    @Column(nullable = false)
    private Integer deliveryInOver;

    @Column(nullable = false)
    private String striker;

    @Column(nullable = false)
    private String nonStriker;

    @Column(nullable = false)
    private String bowler;

    @Column(nullable = false)
    private Integer batterRuns = 0;

    @Column(nullable = false)
    private Integer wideRuns = 0;

    @Column(nullable = false)
    private Integer noBallRuns = 0;

    @Column(nullable = false)
    private Integer byeRuns = 0;

    @Column(nullable = false)
    private Integer legByeRuns = 0;

    @Column(nullable = false)
    private Integer penaltyRuns = 0;

    @Column(nullable = false)
    private Integer completedRuns = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BoundaryType boundaryType = BoundaryType.NONE;

    @Column(nullable = false)
    private Integer totalRuns = 0;

    @Column(nullable = false)
    private Boolean isLegalDelivery = true;

    @Column(nullable = false)
    private Boolean isWicket = false;

    @Enumerated(EnumType.STRING)
    private WicketType wicketType;

    private String dismissedBatter;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
