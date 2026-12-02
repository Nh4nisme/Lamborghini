// ForbiddenException.java (403)
package com.lamborghini.exception;

import org.springframework.http.HttpStatus;

public class ForbiddenException extends AppException {
    public ForbiddenException(String message) {
        super(HttpStatus.FORBIDDEN, message);
    }

    public ForbiddenException(String field, String message) {
        super(HttpStatus.FORBIDDEN, field, message);
    }
}