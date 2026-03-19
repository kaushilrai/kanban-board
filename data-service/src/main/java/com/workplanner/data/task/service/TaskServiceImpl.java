package com.workplanner.data.task.service;

import com.workplanner.data.project.repository.ProjectAssignmentRepository;
import com.workplanner.data.task.client.AuthServiceClient;
import com.workplanner.data.task.dto.InternalUserResponse;
import com.workplanner.data.task.dto.TaskRequest;
import com.workplanner.data.task.dto.TaskResponse;
import com.workplanner.data.task.entity.Task;
import com.workplanner.data.task.entity.TaskStatus;
import com.workplanner.data.task.exception.TaskException;
import com.workplanner.data.task.repository.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final AuthServiceClient authServiceClient;
    private final ProjectAssignmentRepository assignmentRepository;

    public TaskServiceImpl(
            TaskRepository taskRepository,
            AuthServiceClient authServiceClient,
            ProjectAssignmentRepository assignmentRepository
    ) {
        this.taskRepository = taskRepository;
        this.authServiceClient = authServiceClient;
        this.assignmentRepository = assignmentRepository;
    }

    // ================= MANAGER: CREATE TASK =================
    @Transactional
    @Override
    public void createTask(TaskRequest request, String managerUserId) {

        // Auth Service validation
        InternalUserResponse user =
                authServiceClient.validateEmployee(
                        request.getAssignedToUserId()
                );

        if (user == null) {
            throw new TaskException(
                    "Invalid employee",
                    "INVALID_EMPLOYEE",
                    HttpStatus.BAD_REQUEST
            );
        }

        if (!"APPROVED".equals(user.getStatus())) {
            throw new TaskException(
                    "Employee is not approved",
                    "EMPLOYEE_NOT_APPROVED",
                    HttpStatus.FORBIDDEN
            );
        }

        if (!"ROLE_EMPLOYEE".equals(user.getRole())) {
            throw new TaskException(
                    "Task can be assigned only to employee",
                    "INVALID_EMPLOYEE_ROLE",
                    HttpStatus.FORBIDDEN
            );
        }

        Task task = new Task();
        task.setTaskId("TASK-" + UUID.randomUUID());
        task.setTaskName(request.getTaskName());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority());
        task.setDeadline(request.getDeadline());
        task.setProjectId(request.getProjectId());
        task.setAssignedToUserId(request.getAssignedToUserId());
        task.setCreatedBy(managerUserId);
        task.setStatus(TaskStatus.NEW);
        task.setRejectionReason(null);

        taskRepository.save(task);
    }

    // ================= MANAGER =================
    @Override
    public List<TaskResponse> getTasksByProject(String projectId) {
        return taskRepository.findByProjectId(projectId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TaskResponse> getUnderReviewTasks() {
        return taskRepository.findByStatus(TaskStatus.UNDER_REVIEW)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TaskResponse> getAllTasks() {
        return taskRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ================= EMPLOYEE =================
    @Override
    public List<TaskResponse> getMyTasks(String userId) {
        return taskRepository.findByAssignedToUserId(userId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ================= EMPLOYEE: UPDATE STATUS =================
    @Override
    public void updateTaskStatus(
            String taskId,
            String userId,
            TaskStatus newStatus
    ) {
        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new TaskException(
                        "Task not found",
                        "TASK_NOT_FOUND",
                        HttpStatus.NOT_FOUND
                ));

        if (!task.getAssignedToUserId().equals(userId)) {
            throw new TaskException(
                    "Unauthorized task update",
                    "TASK_UPDATE_FORBIDDEN",
                    HttpStatus.FORBIDDEN
            );
        }

        TaskStatus current = task.getStatus();

        boolean valid =
                (current == TaskStatus.NEW && newStatus == TaskStatus.IN_PROGRESS) ||
                        (current == TaskStatus.IN_PROGRESS && newStatus == TaskStatus.UNDER_REVIEW);

        if (!valid) {
            throw new TaskException(
                    "Invalid task status transition",
                    "INVALID_TASK_TRANSITION",
                    HttpStatus.CONFLICT
            );
        }

        task.setStatus(newStatus);
        taskRepository.save(task);
    }

    // ================= MANAGER =================
    @Override
    public void approveTask(String taskId, String managerUserId) {

        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new TaskException(
                        "Task not found",
                        "TASK_NOT_FOUND",
                        HttpStatus.NOT_FOUND
                ));

        if (task.getStatus() != TaskStatus.UNDER_REVIEW) {
            throw new TaskException(
                    "Task is not under review",
                    "TASK_NOT_UNDER_REVIEW",
                    HttpStatus.CONFLICT
            );
        }

        task.setStatus(TaskStatus.COMPLETED);
        task.setPaymentStatus("PENDING");
        task.setRejectionReason(null);
        taskRepository.save(task);
    }

    @Override
    public void rejectTask(String taskId, String managerUserId, String reason) {

        if (reason == null || reason.trim().isEmpty()) {
            throw new TaskException(
                    "Rejection reason is mandatory",
                    "REJECTION_REASON_REQUIRED",
                    HttpStatus.BAD_REQUEST
            );
        }

        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new TaskException(
                        "Task not found",
                        "TASK_NOT_FOUND",
                        HttpStatus.NOT_FOUND
                ));

        if (task.getStatus() != TaskStatus.UNDER_REVIEW) {
            throw new TaskException(
                    "Only tasks under review can be rejected",
                    "INVALID_TASK_REJECTION",
                    HttpStatus.CONFLICT
            );
        }

        task.setStatus(TaskStatus.IN_PROGRESS);
        task.setRejectionReason(reason);
        taskRepository.save(task);
    }

    // ================= MANAGER: PAYMENT =================
    @Override
    public void markTaskAsPaid(String taskId, Double amount) {

        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (task.getStatus() != TaskStatus.COMPLETED) {
            throw new RuntimeException("Only completed tasks can be paid");
        }

        task.setPaymentAmount(amount);
        task.setPaymentStatus("PAID");
        taskRepository.save(task);
    }

    // ================= ENTITY → DTO =================
    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getTaskId(),
                task.getTaskName(),
                task.getDescription(),
                task.getPriority(),
                task.getDeadline(),
                task.getStatus().name(),
                task.getProjectId(),
                task.getCreatedAt(),
                task.getUpdatedAt(),
                task.getPaymentStatus(),
                task.getPaymentAmount(),
                task.getAssignedToUserId()
        );
    }
}
