package com.shopreply.crm.exception;

import java.time.Instant;

public record ErrorResponse(String message, String code, Instant timestamp) {
    public static ErrorResponse of(String message, String code) {
        return new ErrorResponse(message, code, Instant.now());
    }
}
