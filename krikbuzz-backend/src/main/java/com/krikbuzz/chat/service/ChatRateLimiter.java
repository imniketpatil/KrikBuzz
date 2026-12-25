package com.krikbuzz.chat.service;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Component
public class ChatRateLimiter {

    private static final int MAX_MESSAGES = 5;
    private static final long WINDOW_SECONDS = 10;

    private final Map<UUID, Deque<Instant>> userMessages = new HashMap<>();

    public synchronized boolean isAllowed(UUID userId) {

        Instant now = Instant.now();

        Deque<Instant> timestamps = userMessages.computeIfAbsent(
                userId,
                id -> new ArrayDeque<>()
        );

        // Remove timestamps older than 10 seconds
        while (!timestamps.isEmpty()
                && timestamps.peekFirst().isBefore(
                now.minusSeconds(WINDOW_SECONDS))) {
            timestamps.pollFirst();
        }

        if (timestamps.size() >= MAX_MESSAGES) {
            return false;
        }

        timestamps.addLast(now);

        return true;
    }
}