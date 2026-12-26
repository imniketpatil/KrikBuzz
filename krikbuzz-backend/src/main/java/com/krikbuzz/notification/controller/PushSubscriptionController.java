package com.krikbuzz.notification.controller;

import com.krikbuzz.auth.security.CustomUserDetails;
import com.krikbuzz.notification.dto.RegisterPushTokenRequest;
import com.krikbuzz.notification.service.PushSubscriptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class PushSubscriptionController {

    private final PushSubscriptionService pushSubscriptionService;

    @DeleteMapping("/unregister")
    public ResponseEntity<Void> unregisterToken(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody RegisterPushTokenRequest request
    ) {

        pushSubscriptionService.unregisterToken(
                userDetails.getUserId(),
                request.token()
        );

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/register")
    public ResponseEntity<Void> registerToken(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody RegisterPushTokenRequest request
    ) {

        pushSubscriptionService.registerToken(
                userDetails.getUserId(),
                request.token()
        );

        return ResponseEntity.ok().build();
    }
}