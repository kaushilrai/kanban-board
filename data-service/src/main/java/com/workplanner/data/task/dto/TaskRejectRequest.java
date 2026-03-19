package com.workplanner.data.task.dto;

import jakarta.validation.constraints.NotBlank;

public class TaskRejectRequest {

    @NotBlank(message = "Rejection reason is mandatory")
    private String reason;

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
