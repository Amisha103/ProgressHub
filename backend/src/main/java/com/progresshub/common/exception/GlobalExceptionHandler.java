package com.progresshub.common.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import com.progresshub.common.exception.ResourceNotFoundException;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(EmailAlreadyExistsException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public Map<String, Object> handleEmailAlreadyExists(
            EmailAlreadyExistsException exception
    ) {
        return Map.of(
                "status", 409,
                "message", exception.getMessage()
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, Object> handleValidationErrors(
            MethodArgumentNotValidException exception
    ) {
        Map<String, String> errors = new HashMap<>();

        exception.getBindingResult()
                .getFieldErrors()
                .forEach(error ->
                        errors.put(error.getField(), error.getDefaultMessage())
                );

        return Map.of(
                "status", 400,
                "message", "Validation failed",
                "errors", errors
        );
    }
    @ExceptionHandler(InvalidCredentialsException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public Map<String, Object> handleInvalidCredentials(
            InvalidCredentialsException exception
    ) {
        return Map.of(
                "status", 401,
                "message", exception.getMessage()
        );
    }
    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public Map<String, Object> handleConflict(Exception exception) {
        return Map.of("status", 409,
                "message", "This conflicts with existing data. It may already exist or be in use.");
    }

    @ExceptionHandler(com.google.genai.errors.ServerException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    public Map<String, Object> handleAiBusy(Exception exception) {
        return Map.of("status", 503,
                "message", "Steppie is busy right now. Please try again in a few minutes.");
    }

    @ExceptionHandler(com.google.genai.errors.ClientException.class)
    @ResponseStatus(HttpStatus.BAD_GATEWAY)
    public Map<String, Object> handleAiRejected(Exception exception) {
        exception.printStackTrace();
        return Map.of("status", 502,
                "message", "Steppie couldn't process that request. Please try again later.");
    }
    @ExceptionHandler(org.springframework.web.server.ResponseStatusException.class)
    public org.springframework.http.ResponseEntity<Map<String, Object>> handleStatus(
            org.springframework.web.server.ResponseStatusException exception) {
        int status = exception.getStatusCode().value();
        String message = exception.getReason() != null
                ? exception.getReason() : "Request failed.";

        return org.springframework.http.ResponseEntity.status(status)
                .body(Map.of("status", status, "message", message));
    }
    @ExceptionHandler(RuntimeException.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public Map<String, Object> handleUnexpected(RuntimeException exception) {
        exception.printStackTrace();   // keeps the real cause in your console
        return Map.of("status", 500,
                "message", "Something went wrong. Please try again.");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, Object> handleIllegalArgument(
            IllegalArgumentException exception
    ) {
        return Map.of(
                "status", 400,
                "message", exception.getMessage()
        );
    }
    @ExceptionHandler(ResourceNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public Map<String, Object> handleResourceNotFound(
            ResourceNotFoundException exception
    ) {
        return Map.of(
                "status", 404,
                "message", exception.getMessage()
        );
    }

}