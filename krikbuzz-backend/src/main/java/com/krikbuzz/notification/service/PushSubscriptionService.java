package com.krikbuzz.notification.service;

import com.krikbuzz.auth.entity.User;
import com.krikbuzz.auth.repository.UserRepository;
import com.krikbuzz.notification.entity.PushSubscription;
import com.krikbuzz.notification.repository.PushSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PushSubscriptionService {

    private final PushSubscriptionRepository pushSubscriptionRepository;
    private final UserRepository userRepository;

    @Transactional
    public void registerToken(UUID userId, String token) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        PushSubscription subscription = pushSubscriptionRepository
                .findByFcmToken(token)
                .orElseGet(PushSubscription::new);

        subscription.setUser(user);
        subscription.setFcmToken(token);

        pushSubscriptionRepository.save(subscription);
    }

    @Transactional
    public void unregisterToken(UUID userId, String token) {

        pushSubscriptionRepository.deleteByUser_IdAndFcmToken(
                userId,
                token
        );
    }
}