package com.krikbuzz.notification.repository;

import com.krikbuzz.notification.entity.PushSubscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PushSubscriptionRepository
        extends JpaRepository<PushSubscription, UUID> {

    List<PushSubscription> findAllByUser_Id(UUID userId);

    Optional<PushSubscription> findByFcmToken(String fcmToken);

    boolean existsByFcmToken(String fcmToken);

    void deleteByFcmToken(String fcmToken);

    void deleteAllByUser_Id(UUID userId);

    void deleteByUser_IdAndFcmToken(UUID userId, String fcmToken);
}