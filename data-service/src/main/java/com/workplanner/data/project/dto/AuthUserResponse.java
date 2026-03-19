package com.workplanner.data.project.dto;

public class AuthUserResponse {

    private String userId;
    private String status;
    private String role;

    public String getUserId() {
        return userId;
    }

    public String getStatus() {
        return status;
    }

    public String getRole() {
        return role;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
