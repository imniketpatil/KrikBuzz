package com.krikbuzz.notification.consumer;

import com.krikbuzz.config.RabbitMQConfig;
import com.krikbuzz.notification.event.WicketCreatedEvent;
import com.krikbuzz.notification.repository.PushSubscriptionRepository;
import com.krikbuzz.notification.service.PushNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class WicketNotificationConsumer {

    private final PushSubscriptionRepository pushSubscriptionRepository;
    private final PushNotificationService pushNotificationService;

    @RabbitListener(queues = RabbitMQConfig.PUSH_NOTIFICATION_QUEUE)
    public void consumeWicketEvent(WicketCreatedEvent event) {

        log.info("Received wicket event for match: {}", event.matchId());

        var subscriptions = pushSubscriptionRepository.findAll();

        String title = "WICKET!";

        String body = event.batsmanName() + " is out! "
                + event.bowlerName() + " takes the wicket. "
                + "Over: " + event.overNumber() + "."
                + event.ballNumber();

        for (var subscription : subscriptions) {
            try {
                String messageId = pushNotificationService.sendToToken(
                        subscription.getFcmToken(),
                        title,
                        body
                );

                log.info(
                        "FCM notification sent successfully. Subscription: {}, Message ID: {}",
                        subscription.getId(),
                        messageId
                );

            } catch (Exception e) {
                log.error(
                        "Failed to send wicket notification. Subscription: {}",
                        subscription.getId(),
                        e
                );
            }
        }

        log.info(
                "Wicket notification processing completed. Match: {}, Devices: {}",
                event.matchId(),
                subscriptions.size()
        );
    }
}