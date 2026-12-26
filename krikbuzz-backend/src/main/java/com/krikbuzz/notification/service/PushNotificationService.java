package com.krikbuzz.notification.service;

import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PushNotificationService {

    private final FirebaseApp firebaseApp;

    public String sendToToken(String token, String title, String body) {

        try {
            Message message = Message.builder()
                    .setToken(token)
                    .setNotification(
                            Notification.builder()
                                    .setTitle(title)
                                    .setBody(body)
                                    .build()
                    )
                    .build();

            return FirebaseMessaging.getInstance(firebaseApp).send(message);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to send push notification: " + e.getMessage(), e
            );
        }
    }
}