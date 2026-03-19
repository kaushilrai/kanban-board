package com.workplanner.data.task.repository;

import com.workplanner.data.task.entity.Task;
import com.workplanner.data.task.entity.TaskStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends MongoRepository<Task, String> {

    // ===== Manager views =====
    List<Task> findByProjectId(String projectId);

    List<Task> findByStatus(TaskStatus status); // UNDER_REVIEW

    // ===== Employee Kanban =====
    List<Task> findByAssignedToUserId(String assignedToUserId);

    List<Task> findByAssignedToUserIdAndStatus(
            String assignedToUserId,
            TaskStatus status
    );

    // ===== Validation / updates =====
    Optional<Task> findByTaskId(String taskId);
}
