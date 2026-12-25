package com.krikbuzz.ai.dto;

public record FallOfWicketResponse(
        Integer wicketNumber,
        Integer teamScore,
        String dismissedBatter,
        Integer overNumber,
        Integer deliveryInOver
) {}