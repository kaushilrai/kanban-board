package com.workplanner.auth_service.exception;

public class ResetTokenUsedException extends RuntimeException {
    public ResetTokenUsedException(String message) {
        super(message);
    }
}
