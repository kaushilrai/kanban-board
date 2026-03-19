package com.workplanner.data.task.dto;

import jakarta.validation.constraints.NotNull;

public class TaskPaymentRequest {

    @NotNull
    private Double paymentAmount;

    public Double getPaymentAmount() {
        return paymentAmount;
    }

    public void setPaymentAmount(Double paymentAmount) {
        this.paymentAmount = paymentAmount;
    }
}
