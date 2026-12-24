
package com.krikbuzz.match.service;

import lombok.Getter;
import lombok.Setter;

import java.util.*;

@Getter
@Setter
public class MatchState {

    private int innings;

    private int totalRuns;

    private int wickets;

    private int legalBalls;

    private int totalOvers;

    private Integer targetRuns;

    private Integer firstInningsRuns;

    private String striker;

    private String nonStriker;

    private String currentBowler;

    // Active batting and bowling team IDs
    private UUID battingTeamId;

    private UUID bowlingTeamId;

    // Complete batting lineup
    private List<String> battingLineup = new ArrayList<>();

    // Available bowlers
    private List<String> bowlingLineup = new ArrayList<>();

    // Number of completed overs by each bowler
    private Map<String, Integer> oversBowledByBowler = new HashMap<>();

    private int currentBowlerOver = -1;

    // Players who have already been dismissed
    private Set<String> dismissedBatsmen = new HashSet<>();

    // Next batting lineup index
    private int nextBatterIndex = 2;

    public double getRunRate() {

        if (legalBalls == 0) {
            return 0.0;
        }

        return (double) totalRuns * 6 / legalBalls;
    }

    public int getCurrentOver() {
        return legalBalls / 6;
    }

    public int getBallsInCurrentOver() {
        return legalBalls % 6;
    }
}
