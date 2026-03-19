package com.workplanner.auth_service.dto;

import java.time.LocalDateTime;

public class PendingUserResponse {

    private String userId;
    private String name;
    private String email;
    private String status;
    private LocalDateTime createdAt;

    public PendingUserResponse(String userId, String name, String email, String status, LocalDateTime createdAt) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.status = status;
        this.createdAt = createdAt;
    }

    public String getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
