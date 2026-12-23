
package com.krikbuzz.match.service;

import lombok.Getter;
import lombok.Setter;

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
