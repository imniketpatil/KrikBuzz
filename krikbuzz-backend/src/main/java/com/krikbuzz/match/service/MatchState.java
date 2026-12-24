
package com.krikbuzz.match.service;

import lombok.Getter;
import lombok.Setter;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

    private List<String> bowlingLineup = new java.util.ArrayList<>();

    private Map<String, Integer> oversBowledByBowler = new HashMap<>();

    private int currentBowlerOver = -1;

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
