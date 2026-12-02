// UnauthorizedException.java (401)
package com.lamborghini.exception;

import org.springframework.http.HttpStatus;

public class UnauthorizedException extends AppException {
    public UnauthorizedException(String message) {
        super(HttpStatus.UNAUTHORIZED, message);
    }

    public UnauthorizedException(String field, String message) {
        super(HttpStatus.UNAUTHORIZED, field, message);
    }
}