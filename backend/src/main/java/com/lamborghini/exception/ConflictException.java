// ConflictException.java (409)
package com.lamborghini.exception;

import org.springframework.http.HttpStatus;

public class ConflictException extends AppException {
    public ConflictException(String message) {
        super(HttpStatus.CONFLICT, message);
    }

    public ConflictException(String field, String message) {
        super(HttpStatus.CONFLICT, field, message);
    }
}