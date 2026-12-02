// NotFoundException.java (404) — sửa lại file NotFoundException hiện có
package com.lamborghini.exception;

import org.springframework.http.HttpStatus;

public class NotFoundException extends AppException {
    public NotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }

    public NotFoundException(String field, String message) {
        super(HttpStatus.NOT_FOUND, field, message);
    }
}