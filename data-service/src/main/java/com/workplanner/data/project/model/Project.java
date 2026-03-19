package com.workplanner.data.project.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "projects")
public class Project {

    @Id
    private String projectId;

    private String projectName;
    private String description;
    private String priority;
    private LocalDate deadline;
    private double cost;

    // Owner (manager userId from Auth Service)
    private String createdBy;

    // Lifecycle status
    private ProjectStatus status;

    // Audit fields
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Project() {
        // default lifecycle start
        this.status = ProjectStatus.IN_PROGRESS;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    /* =======================
       GETTERS
       ======================= */

    public String getProjectId() {
        return projectId;
    }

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

    public String getCreatedBy() {
        return createdBy;
    }

    public ProjectStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    /* =======================
       SETTERS
       ======================= */

    public void setProjectId(String projectId) {
        this.projectId = projectId;
    }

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

    /**
     * Must be set ONLY ONCE during creation (service-controlled).
     */
    public void setCreatedBy(String createdBy) {
        if (this.createdBy == null) {
            this.createdBy = createdBy;
        }
    }

    /**
     * Lifecycle updates must be controlled by service layer.
     */
    public void setStatus(ProjectStatus status) {
        this.status = status;
        this.updatedAt = LocalDateTime.now();
    }
}
