package com.krikbuzz.ai.dto;

public record OverDetailsResponse(

        Integer innings,

        Integer overNumber,

        Integer deliveryInOver,

        String striker,

        String nonStriker,

        String bowler,

        Integer batterRuns,

        Integer totalRuns,

        Integer wideRuns,

        Integer noBallRuns,

        Integer byeRuns,

        Integer legByeRuns,

        Boolean isWicket,

        String wicketType,

        String dismissedBatter,

        String boundaryType,

        Boolean isLegalDelivery

) {}