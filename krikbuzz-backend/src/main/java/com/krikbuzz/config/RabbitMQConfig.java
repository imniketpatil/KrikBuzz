package com.krikbuzz.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.amqp.support.converter.SimpleMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String AI_COMMENTARY_QUEUE =
            "krikbuzz.ai.commentary.queue";

    public static final String BALL_CREATED_ROUTING_KEY =
            "match.ball.created";

    public static final String MATCH_EVENTS_EXCHANGE =
            "krikbuzz.match.events";

    public static final String PREDICTION_SCORING_QUEUE =
            "krikbuzz.prediction.scoring.queue";

    public static final String OVER_COMPLETED_ROUTING_KEY =
            "match.over.completed";

    @Bean
    public DirectExchange matchEventsExchange() {
        return new DirectExchange(MATCH_EVENTS_EXCHANGE);
    }

    @Bean
    public Queue aiCommentaryQueue() {
        return new Queue(AI_COMMENTARY_QUEUE, true);
    }

    @Bean
    public Binding aiCommentaryBinding(
            Queue aiCommentaryQueue,
            DirectExchange matchEventsExchange
    ) {
        return BindingBuilder
                .bind(aiCommentaryQueue)
                .to(matchEventsExchange)
                .with(BALL_CREATED_ROUTING_KEY);
    }

    @Bean
    public Queue predictionScoringQueue() {
        return new Queue(PREDICTION_SCORING_QUEUE, true);
    }

    @Bean
    public MessageConverter messageConverter() {
        SimpleMessageConverter converter = new SimpleMessageConverter();

        converter.addAllowedListPatterns(
                "com.krikbuzz.prediction.event.*",
                "com.krikbuzz.realtime.event.*",
                "com.krikbuzz.realtime.dto.*",
                "java.util.UUID",
                "java.lang.Integer",
                "java.lang.Long",
                "java.lang.Boolean",
                "java.lang.Number",
                "java.lang.String"
        );

        return converter;
    }

    @Bean
    public Binding predictionScoringBinding(
            Queue predictionScoringQueue,
            DirectExchange matchEventsExchange
    ) {
        return BindingBuilder
                .bind(predictionScoringQueue)
                .to(matchEventsExchange)
                .with(OVER_COMPLETED_ROUTING_KEY);
    }
}