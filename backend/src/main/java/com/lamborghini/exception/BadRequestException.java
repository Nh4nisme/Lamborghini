// BadRequestException.java (400)
package com.lamborghini.exception;

import org.springframework.http.HttpStatus;

public class BadRequestException extends AppException {
    public BadRequestException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }

    public BadRequestException(String field, String message) {
        super(HttpStatus.BAD_REQUEST, field, message);
    }
}