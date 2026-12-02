package com.lamborghini.exception;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiErrorResponse(
        int status,
        String message,
        String field,
        Long retryAfterSeconds
) {
    public ApiErrorResponse(int status, String message) {
        this(status, message, null, null);
    }

    public ApiErrorResponse(int status, String message, String field) {
        this(status, message, field, null);
    }
}