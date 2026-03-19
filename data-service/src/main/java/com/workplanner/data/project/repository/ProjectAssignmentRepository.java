package com.workplanner.data.project.repository;

import com.workplanner.data.project.model.ProjectAssignment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProjectAssignmentRepository
        extends MongoRepository<ProjectAssignment, String> {

    List<ProjectAssignment> findByProjectId(String projectId);

    boolean existsByProjectIdAndEmployeeUserId(
            String projectId,
            String employeeUserId
    );
}

