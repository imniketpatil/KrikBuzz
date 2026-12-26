package com.krikbuzz.match.event;

import com.krikbuzz.match.dto.MatchSummaryResponse;
import com.krikbuzz.match.service.MatchSummaryService;
import com.krikbuzz.realtime.dto.MatchCompletedMessage;
import com.krikbuzz.realtime.publisher.RedisEventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class MatchCompletedEventPublisher {

    private final MatchSummaryService matchSummaryService;
    private final RedisEventPublisher redisEventPublisher;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleMatchCompleted(MatchCompletedEvent event) {

        MatchSummaryResponse summary =
                matchSummaryService.getMatchSummary(event.matchId());

        MatchCompletedMessage message = new MatchCompletedMessage(
                "match-completed",
                event.matchId(),
                summary
        );

        redisEventPublisher.publish(
                event.matchId(),
                "match-completed",
                message
        );
    }
}