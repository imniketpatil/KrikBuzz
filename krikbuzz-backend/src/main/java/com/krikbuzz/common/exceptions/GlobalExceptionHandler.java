
package com.krikbuzz.common.exceptions;

import com.krikbuzz.common.dto.ApiResponse;

import com.krikbuzz.common.exceptions.GuideLineViolationError;
import org.springframework.context.support.DefaultMessageSourceResolvable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadRequest(
            BadRequestException ex
    ) {
        return buildError(ex.getMessage(), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleArgumentTypeMismatch(
            MethodArgumentTypeMismatchException ex
    ) {
        return buildError(
                "Invalid value for parameter '" + ex.getName() + "'",
                HttpStatus.BAD_REQUEST
        );
    }

    @ExceptionHandler(GuideLineViolationError.class)
    public ResponseEntity<ApiResponse<Void>> handleGuideLineViolationError(
            GuideLineViolationError ex
    ) {
        return buildError(ex.getMessage(), HttpStatus.UNPROCESSABLE_ENTITY);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(
            Exception ex
    ) {
        return buildError(ex.getMessage(), HttpStatus.FORBIDDEN);
    }

    private ResponseEntity<ApiResponse<Void>> buildError(
            String message,
            HttpStatus status
    ) {

        ApiResponse<Void> response =
                ApiResponse.<Void>builder()
                        .message(message)
                        .status(status.name())
                        .data(null)
                        .timestamp(LocalDateTime.now())
                        .success(false)
                        .build();

        return ResponseEntity.status(status).body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgument(
            IllegalArgumentException ex
    ) {
        return buildError(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCredentials() {
        return buildError(
                "Invalid email or password",
                HttpStatus.UNAUTHORIZED
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(
            MethodArgumentNotValidException ex
    ) {

        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .findFirst()
                .map(DefaultMessageSourceResolvable::getDefaultMessage)
                .orElse("Invalid request data");

        return buildError(message, HttpStatus.BAD_REQUEST);
    }
}
