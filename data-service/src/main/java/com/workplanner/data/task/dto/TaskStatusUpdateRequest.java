package com.workplanner.data.task.dto;

import jakarta.validation.constraints.NotBlank;

public class TaskStatusUpdateRequest {

    // Allowed values:
    // NEW | IN_PROGRESS | UNDER_REVIEW
    @NotBlank
    private String status;

    public TaskStatusUpdateRequest() {
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
