package com.workplanner.data.project.service;

import com.workplanner.data.project.dto.AssignEmployeeRequest;
import com.workplanner.data.project.dto.AuthUserResponse;
import com.workplanner.data.project.dto.CreateProjectRequest;
import com.workplanner.data.project.exception.ProjectException;
import com.workplanner.data.project.model.Project;
import com.workplanner.data.project.model.ProjectAssignment;
import com.workplanner.data.project.model.ProjectStatus;
import com.workplanner.data.project.repository.ProjectAssignmentRepository;
import com.workplanner.data.project.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectAssignmentRepository assignmentRepository;
    private final RestTemplate restTemplate;

    @Value("${auth.service.base-url}")
    private String authServiceBaseUrl;

    public ProjectService(
            ProjectRepository projectRepository,
            ProjectAssignmentRepository assignmentRepository,
            RestTemplate restTemplate
    ) {
        this.projectRepository = projectRepository;
        this.assignmentRepository = assignmentRepository;
        this.restTemplate = restTemplate;
    }

    // =========================
    // CREATE PROJECT (MANAGER)
    // =========================
    public Project createProject(
            CreateProjectRequest request,
            String managerUserId
    ) {
        Project project = new Project();

        project.setProjectId(UUID.randomUUID().toString());
        project.setProjectName(request.getProjectName());
        project.setDescription(request.getDescription());
        project.setPriority(request.getPriority());
        project.setDeadline(request.getDeadline());
        project.setCost(request.getCost());

        project.setCreatedBy(managerUserId);
        project.setStatus(ProjectStatus.IN_PROGRESS);

        return projectRepository.save(project);
    }

    // =========================
    // GET ALL PROJECTS (MANAGER)
    // =========================
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    // =========================
    // COMPLETE PROJECT
    // =========================
    public void completeProject(String projectId) {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ProjectException(
                        "Project not found",
                        "PROJECT_NOT_FOUND",
                        HttpStatus.NOT_FOUND
                ));

        if (project.getStatus() == ProjectStatus.COMPLETED) {
            throw new ProjectException(
                    "Project already completed",
                    "PROJECT_ALREADY_COMPLETED",
                    HttpStatus.CONFLICT
            );
        }

        project.setStatus(ProjectStatus.COMPLETED);
        projectRepository.save(project);
    }

    // =========================
    // ASSIGN EMPLOYEE TO PROJECT
    // =========================
    public void assignEmployeeToProject(
            String projectId,
            AssignEmployeeRequest request
    ) {
        if (!projectRepository.existsById(projectId)) {
            throw new ProjectException(
                    "Project not found",
                    "PROJECT_NOT_FOUND",
                    HttpStatus.NOT_FOUND
            );
        }

        boolean alreadyAssigned =
                assignmentRepository.existsByProjectIdAndEmployeeUserId(
                        projectId,
                        request.getEmployeeUserId()
                );

        if (alreadyAssigned) {
            throw new ProjectException(
                    "Employee already assigned to project",
                    "EMPLOYEE_ALREADY_ASSIGNED",
                    HttpStatus.CONFLICT
            );
        }

        // =========================
        // AUTH SERVICE VALIDATION
        // =========================
        AuthUserResponse authUser;
        try {
            authUser = restTemplate.getForObject(
                    authServiceBaseUrl + "/auth/internal/users/{userId}",
                    AuthUserResponse.class,
                    request.getEmployeeUserId()
            );
        } catch (HttpClientErrorException ex) {
            throw new ProjectException(
                    "Employee not found in Auth Service",
                    "EMPLOYEE_NOT_FOUND",
                    HttpStatus.BAD_REQUEST,
                    ex
            );
        }

        if (!"APPROVED".equals(authUser.getStatus())) {
            throw new ProjectException(
                    "Employee is not approved",
                    "EMPLOYEE_NOT_APPROVED",
                    HttpStatus.FORBIDDEN
            );
        }

        if (!"ROLE_EMPLOYEE".equals(authUser.getRole())) {
            throw new ProjectException(
                    "User is not an employee",
                    "INVALID_EMPLOYEE_ROLE",
                    HttpStatus.FORBIDDEN
            );
        }

        // =========================
        // SAVE ASSIGNMENT (SNAPSHOT)
        // =========================
        ProjectAssignment assignment = new ProjectAssignment();
        assignment.setProjectId(projectId);
        assignment.setEmployeeUserId(request.getEmployeeUserId());

        // Snapshot fields for frontend (as decided)
        assignment.setEmployeeName(request.getEmployeeName());
        assignment.setEmail(request.getEmail());

        assignmentRepository.save(assignment);
    }

    // =========================
    // GET PROJECT ASSIGNMENTS
    // =========================
    public List<ProjectAssignment> getProjectAssignments(String projectId) {

        if (!projectRepository.existsById(projectId)) {
            throw new ProjectException(
                    "Project not found",
                    "PROJECT_NOT_FOUND",
                    HttpStatus.NOT_FOUND
            );
        }

        return assignmentRepository.findByProjectId(projectId);
    }
}
