package com.workplanner.data.task.controller;

import com.workplanner.data.task.dto.*;
import com.workplanner.data.task.entity.TaskStatus;
import com.workplanner.data.task.exception.TaskException;
import com.workplanner.data.task.service.TaskService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // ================= MANAGER =================

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> createTask(
            @Valid @RequestBody TaskRequest request,
            Authentication authentication
    ) {
        String managerUserId = authentication.getName();
        taskService.createTask(request, managerUserId);
        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    @GetMapping("/project/{projectId}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<TaskResponse>> getTasksByProject(
            @PathVariable String projectId
    ) {
        return ResponseEntity.ok(
                taskService.getTasksByProject(projectId)
        );
    }

    // ================= MANAGER APPROVAL QUEUE =================
    @GetMapping("/under-review")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<TaskResponse>> getUnderReviewTasks() {
        return ResponseEntity.ok(
                taskService.getUnderReviewTasks()
        );
    }

    @PutMapping("/{taskId}/approve")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> approveTask(
            @PathVariable String taskId,
            Authentication authentication
    ) {
        String managerUserId = authentication.getName();
        taskService.approveTask(taskId, managerUserId);
        return ResponseEntity.ok().build();
    }

    // ================= MANAGER: REJECT TASK =================
    @PutMapping("/{taskId}/reject")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> rejectTask(
            @PathVariable String taskId,
            @Valid @RequestBody TaskRejectRequest request,
            Authentication authentication
    ) {
        String managerUserId = authentication.getName();
        taskService.rejectTask(taskId, managerUserId, request.getReason());
        return ResponseEntity.ok().build();
    }

    // 🔥 NEW: Manager marks a completed task as PAID.
    @PutMapping("/{taskId}/pay")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> markTaskAsPaid(
            @PathVariable String taskId,
            @Valid @RequestBody TaskPaymentRequest request
    ) {
        taskService.markTaskAsPaid(taskId, request.getPaymentAmount());
        return ResponseEntity.ok().build();
    }

    // ================= MANAGER =================
    @GetMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<TaskResponse>> getAllTasks() {
        return ResponseEntity.ok(
                taskService.getAllTasks()
        );
    }

    // ================= EMPLOYEE =================
    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<List<TaskResponse>> getMyTasks(
            Authentication authentication
    ) {
        String userId = authentication.getName();
        return ResponseEntity.ok(
                taskService.getMyTasks(userId)
        );
    }

    // ================= EMPLOYEE: UPDATE STATUS =================
    @PutMapping("/{taskId}/status")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<Void> updateTaskStatus(
            @PathVariable String taskId,
            @Valid @RequestBody TaskStatusUpdateRequest request,
            Authentication authentication
    ) {
        String userId = authentication.getName();
        TaskStatus status;
        try {
            status = TaskStatus.valueOf(request.getStatus());
        } catch (IllegalArgumentException ex) {
            throw new TaskException(
                    "Invalid task status",
                    "INVALID_TASK_STATUS",
                    HttpStatus.BAD_REQUEST,
                    ex
            );
        }

        taskService.updateTaskStatus(taskId, userId, status);
        return ResponseEntity.ok().build();
    }
}
