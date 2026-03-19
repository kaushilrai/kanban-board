package com.workplanner.data.project.repository;

import com.workplanner.data.project.model.Project;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ProjectRepository
        extends MongoRepository<Project, String> {

    Optional<Project> findByProjectId(String projectId);

    boolean existsByProjectId(String projectId);
}
