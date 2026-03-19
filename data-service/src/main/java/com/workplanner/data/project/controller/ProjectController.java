package com.workplanner.data.project.controller;

import com.workplanner.data.project.dto.AssignEmployeeRequest;
import com.workplanner.data.project.dto.CreateProjectRequest;
import com.workplanner.data.project.model.Project;
import com.workplanner.data.project.model.ProjectAssignment;
import com.workplanner.data.project.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    // =========================
    // CREATE PROJECT (MANAGER)
    // =========================
    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Project> createProject(
            @Valid @RequestBody CreateProjectRequest request,
            Authentication authentication
    ) {
        Project createdProject =
                projectService.createProject(request, authentication.getName());

        return new ResponseEntity<>(createdProject, HttpStatus.CREATED);
    }

    // =========================
    // GET ALL PROJECTS (MANAGER)
    // =========================
    @GetMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<Project>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    // =========================
    // ASSIGN EMPLOYEE (MANAGER)
    // =========================
    @PostMapping("/{projectId}/assign")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> assignEmployee(
            @PathVariable String projectId,
            @Valid @RequestBody AssignEmployeeRequest request
    ) {
        projectService.assignEmployeeToProject(projectId, request);
        return ResponseEntity.ok().build();
    }

    // =========================
    // GET PROJECT ASSIGNMENTS
    // =========================
    @GetMapping("/{projectId}/assignments")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<ProjectAssignment>> getAssignments(
            @PathVariable String projectId
    ) {
        return ResponseEntity.ok(
                projectService.getProjectAssignments(projectId)
        );
    }

    // =========================
    // COMPLETE PROJECT (MANAGER)
    // =========================
    @PutMapping("/{projectId}/complete")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> completeProject(
            @PathVariable String projectId
    ) {
        projectService.completeProject(projectId);
        return ResponseEntity.ok().build();
    }
}
