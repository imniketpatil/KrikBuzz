
package com.krikbuzz.auth.controller;

import com.krikbuzz.auth.dto.AuthResponse;
import com.krikbuzz.auth.dto.LoginRequest;
import com.krikbuzz.auth.dto.SignupRequest;
import com.krikbuzz.auth.service.AuthService;

import com.krikbuzz.common.dto.ApiResponse;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<AuthResponse>> signup(
            @Valid @RequestBody SignupRequest request
    ) {

        AuthResponse response = authService.signup(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.<AuthResponse>builder()
                        .message("User Created Successfully")
                        .status(HttpStatus.CREATED.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true)
                        .build());
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request
    ) {

        AuthResponse response = authService.login(request);

        return ResponseEntity.status(HttpStatus.OK).body(
                ApiResponse.<AuthResponse>builder()
                        .message("User LoggedIn Successfully")
                        .status(HttpStatus.CREATED.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true)
                        .build()
        );
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(userDetails.getUsername());
    }
}
