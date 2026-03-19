package com.workplanner.data.task.exception;

import org.springframework.http.HttpStatus;

public class TaskException extends RuntimeException {

    private final HttpStatus status;
    private final String errorCode;

    public TaskException(String message, String errorCode, HttpStatus status) {
        super(message);
        this.errorCode = errorCode;
        this.status = status;
    }

    public TaskException(
            String message,
            String errorCode,
            HttpStatus status,
            Throwable cause
    ) {
        super(message, cause);
        this.errorCode = errorCode;
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getErrorCode() {
        return errorCode;
    }
}
