package com.krikbuzz.prediction.event;

import com.krikbuzz.config.RabbitMQConfig;
import com.krikbuzz.prediction.service.PredictionScoringService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class OverCompletedEventConsumer {

    private final PredictionScoringService predictionScoringService;

    @RabbitListener(queues = RabbitMQConfig.PREDICTION_SCORING_QUEUE)
    public void consumeOverCompletedEvent(OverCompletedEvent event) {

        log.info(
                "Received over completed event. Match: {}, Innings: {}, Over: {}",
                event.matchId(),
                event.innings(),
                event.overNumber()
        );

        predictionScoringService.scoreOver(
                event.matchId(),
                event.innings(),
                event.overNumber()
        );
    }
}