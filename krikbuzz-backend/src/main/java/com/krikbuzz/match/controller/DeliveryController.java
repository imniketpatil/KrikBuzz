package com.krikbuzz.match.controller;

import com.krikbuzz.match.dto.DeliveryRequest;
import com.krikbuzz.match.dto.DeliveryResponse;
import com.krikbuzz.match.service.DeliveryProcessingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class DeliveryController {

    private final DeliveryProcessingService deliveryProcessingService;

    @PostMapping("/{matchId}/deliveries")
    public ResponseEntity<DeliveryResponse> processDelivery(
            @PathVariable UUID matchId,
            @Valid @RequestBody DeliveryRequest request
    ) {
        DeliveryResponse response =
                deliveryProcessingService.processDelivery(matchId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}