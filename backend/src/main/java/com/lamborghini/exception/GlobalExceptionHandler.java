package com.lamborghini.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(FieldValidationExcrption.class)
    public ResponseEntity<Map<String, Object>> handleFieldValidation(
            FieldValidationExcrption ex) {

        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                        "message", ex.getMessage()
                ));
    }

    @ExceptionHandler(AccountLockedException.class)
    public ResponseEntity<Map<String, Object>> handleAccountLocked(
            AccountLockedException ex) {

        return ResponseEntity
                .status(HttpStatus.LOCKED)
                .body(Map.of(
                        "message", "Tài khoản của bạn đang bị khóa",
                        "retryAfterSeconds", ex.getRetryAfterSeconds()
                ));
    }

    // Trả kèm lý do lỗi (vd "Tài khoản chưa được gán vào showroom nào") để frontend hiển thị
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(
            ResponseStatusException ex) {

        String message = ex.getReason() != null ? ex.getReason() : ex.getStatusCode().toString();
        return ResponseEntity
                .status(ex.getStatusCode())
                .body(Map.of(
                        "status", ex.getStatusCode().value(),
                        "message", message
                ));
    }
}
