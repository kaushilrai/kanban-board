package com.workplanner.data.project.exception;

import com.workplanner.data.task.exception.TaskException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // ================= PROJECT EXCEPTIONS =================
    @ExceptionHandler(ProjectException.class)
    public ResponseEntity<ErrorResponse> handleProjectException(
            ProjectException ex
    ) {
        ErrorResponse response = new ErrorResponse(
                ex.getMessage(),
                ex.getErrorCode()
        );

        return new ResponseEntity<>(response, ex.getStatus());
    }

    // ================= TASK EXCEPTIONS =================
    @ExceptionHandler(TaskException.class)
    public ResponseEntity<ErrorResponse> handleTaskException(
            TaskException ex
    ) {
        ErrorResponse response = new ErrorResponse(
                ex.getMessage(),
                ex.getErrorCode()
        );

        return new ResponseEntity<>(response, ex.getStatus());
    }

    // ================= FALLBACK =================
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(
            Exception ex
    ) {
        log.error("Unhandled exception", ex);

        ErrorResponse response = new ErrorResponse(
                "Internal Server Error",
                "INTERNAL_ERROR"
        );

        return new ResponseEntity<>(
                response,
                HttpStatus.INTERNAL_SERVER_ERROR
        );
    }
}
