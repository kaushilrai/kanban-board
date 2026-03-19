package com.workplanner.data.task.service;

import com.workplanner.data.task.dto.TaskRequest;
import com.workplanner.data.task.dto.TaskResponse;
import com.workplanner.data.task.entity.TaskStatus;

import java.util.List;

public interface TaskService {

    // ===== MANAGER =====
    void createTask(TaskRequest request, String managerUserId);

    List<TaskResponse> getTasksByProject(String projectId);

    // ✅ Manager approval queue
    List<TaskResponse> getUnderReviewTasks();

    List<TaskResponse> getAllTasks();

    void approveTask(String taskId, String managerUserId);

    // 🔥 NEW: Manager rejects task with reason
    void rejectTask(String taskId, String managerUserId, String reason);

    // 🔥 NEW: Manager marks a completed task payment as PAID.
    void markTaskAsPaid(String taskId, Double amount);

    // ===== EMPLOYEE =====
    List<TaskResponse> getMyTasks(String userId);

    void updateTaskStatus(
            String taskId,
            String userId,
            TaskStatus status
    );
}
