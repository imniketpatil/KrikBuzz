package com.krikbuzz.realtime.dto;

import com.krikbuzz.common.enums.WicketType;

public record BallMessage(
        String type,
        Long seq,
        Integer innings,
        Integer overNumber,
        Integer deliveryInOver,
        String striker,
        String nonStriker,
        String bowler,
        Integer batterRuns,
        Integer totalRuns,
        Boolean isLegalDelivery,
        Boolean isWicket,
        WicketType wicketType
) {
}