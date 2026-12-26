package com.krikbuzz.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterPushTokenRequest(

        @NotBlank(message = "FCM token is required")
        @Size(max = 4096, message = "FCM token is too long")
        String token

) {
}