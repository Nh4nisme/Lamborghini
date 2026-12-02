package com.lamborghini.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public abstract class AppException extends RuntimeException {
    private final HttpStatus status;
    private final String field;

    protected AppException(HttpStatus status, String message) {
        this(status, null, message);
    }

    protected AppException(HttpStatus status, String field, String message) {
        super(message);
        this.status = status;
        this.field = field;
    }
}