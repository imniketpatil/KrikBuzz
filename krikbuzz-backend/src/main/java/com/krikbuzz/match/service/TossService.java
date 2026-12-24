
package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.TossDecision;
import com.krikbuzz.team.entity.Team;
import org.springframework.stereotype.Service;

import java.util.concurrent.ThreadLocalRandom;

@Service
public class TossService {

    public TossResult conductToss(Team team1, Team team2) {

        // 1. Randomly select the toss winner
        Team tossWinner = ThreadLocalRandom.current().nextBoolean()
                ? team1
                : team2;

        // 2. Randomly select BAT or BOWL
        TossDecision decision = ThreadLocalRandom.current().nextBoolean()
                ? TossDecision.BAT
                : TossDecision.BOWL;

        // 3. Determine batting and bowling teams
        Team battingFirst = decision == TossDecision.BAT
                ? tossWinner
                : (tossWinner.equals(team1) ? team2 : team1);

        Team bowlingFirst = battingFirst.equals(team1)
                ? team2
                : team1;

        return new TossResult(
                tossWinner,
                decision,
                battingFirst,
                bowlingFirst
        );
    }

    public record TossResult(
            Team tossWinner,
            TossDecision decision,
            Team battingFirst,
            Team bowlingFirst
    ) {}
}
