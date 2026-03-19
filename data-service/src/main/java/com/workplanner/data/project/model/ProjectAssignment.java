package com.workplanner.data.project.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "project_assignments")
public class ProjectAssignment {

    @Id
    private String id;

    private String projectId;
    private String employeeUserId;
    private String employeeName;
    private String email;

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getEmployeeUserId() { return employeeUserId; }
    public void setEmployeeUserId(String employeeUserId) { this.employeeUserId = employeeUserId; }

    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }


}
