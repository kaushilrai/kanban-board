package com.workplanner.auth_service.repository;

import com.workplanner.auth_service.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import com.workplanner.auth_service.model.UserStatus;

import java.util.Optional;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    Optional<User> findByUserId(String userId);

    @Query("SELECT MAX(u.userId) FROM User u")
    String findLastUserId();
    List<User> findByStatus(UserStatus status);
}
