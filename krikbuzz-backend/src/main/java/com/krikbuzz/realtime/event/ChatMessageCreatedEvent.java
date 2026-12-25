package com.krikbuzz.realtime.event;

import com.krikbuzz.realtime.dto.ChatMessageEvent;

import java.util.UUID;

public record ChatMessageCreatedEvent(
        UUID matchId,
        ChatMessageEvent chatMessage
) {}