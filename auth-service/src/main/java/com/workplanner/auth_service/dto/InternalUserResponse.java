package com.workplanner.auth_service.dto;

public class InternalUserResponse {

    private String userId;
    private String email;
    private String status;
    private String role;

    public InternalUserResponse(
            String userId,
            String email,
            String status,
            String role
    ) {
        this.userId = userId;
        this.email = email;
        this.status = status;
        this.role = role;
    }

    public String getUserId() { return userId; }
    public String getEmail() { return email; }
    public String getStatus() { return status; }
    public String getRole() { return role; }
}
