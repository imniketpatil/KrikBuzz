package com.krikbuzz.match.simulator;

import com.krikbuzz.match.service.DeliveryProcessingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MatchSimulator {

    private final DeliveryProcessingService deliveryProcessingService;

}