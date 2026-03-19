package com.workplanner.auth_service.exception;

public class InternalUserAccessException extends RuntimeException {
    public InternalUserAccessException(String message) {
        super(message);
    }
}
