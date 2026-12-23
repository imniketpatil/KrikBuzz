package com.krikbuzz.match.dto;

import java.util.UUID;

public record DeliveryResponse(

        UUID id,
        Long seq,

        Integer innings,
        Integer overNumber,
        Integer deliveryInOver,

        String striker,
        String nonStriker,
        String bowler,

        Integer batterRuns,
        Integer totalRuns,

        boolean legalDelivery,
        boolean wicket

) {}