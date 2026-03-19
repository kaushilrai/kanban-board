package com.workplanner.data.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class CreateProjectRequest {

    @NotBlank
    private String projectName;

    private String description;
    private String priority;

    private LocalDate deadline;

    private double cost;

    /* ========= GETTERS ========= */

    public String getProjectName() {
        return projectName;
    }

    public String getDescription() {
        return description;
    }

    public String getPriority() {
        return priority;
    }

    public LocalDate getDeadline() {
        return deadline;
    }

    public double getCost() {
        return cost;
    }

    /* ========= SETTERS ========= */

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public void setDeadline(LocalDate deadline) {
        this.deadline = deadline;
    }

    public void setCost(double cost) {
        this.cost = cost;
    }
}
