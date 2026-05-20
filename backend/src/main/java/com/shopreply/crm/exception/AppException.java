package com.shopreply.crm.exception;

import org.springframework.http.HttpStatus;

public class AppException extends RuntimeException {
    private final String code;
    private final HttpStatus status;

    public AppException(String message, String code, HttpStatus status) {
        super(message);
        this.code = code;
        this.status = status;
    }

    public static AppException notFound(String message, String code) {
        return new AppException(message, code, HttpStatus.NOT_FOUND);
    }

    public static AppException badRequest(String message, String code) {
        return new AppException(message, code, HttpStatus.BAD_REQUEST);
    }

    public static AppException conflict(String message, String code) {
        return new AppException(message, code, HttpStatus.CONFLICT);
    }

    public String getCode() {
        return code;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
