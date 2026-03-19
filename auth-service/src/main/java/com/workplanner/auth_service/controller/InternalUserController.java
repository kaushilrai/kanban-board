package com.workplanner.auth_service.controller;

import com.workplanner.auth_service.dto.InternalUserResponse;
import com.workplanner.auth_service.exception.InternalUserAccessException;
import com.workplanner.auth_service.exception.UserNotApprovedException;
import com.workplanner.auth_service.model.Role;
import com.workplanner.auth_service.model.User;
import com.workplanner.auth_service.model.UserRole;
import com.workplanner.auth_service.model.UserStatus;
import com.workplanner.auth_service.repository.UserRepository;
import com.workplanner.auth_service.repository.UserRoleRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/auth/internal")
public class InternalUserController {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;

    public InternalUserController(
            UserRepository userRepository,
            UserRoleRepository userRoleRepository
    ) {
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<InternalUserResponse> getUserByUserId(
            @PathVariable String userId
    ) {

        User user = userRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new InternalUserAccessException("User not found")
                );

        if (user.getStatus() != UserStatus.APPROVED) {
            throw new UserNotApprovedException("User not approved");
        }

        List<UserRole> roles = userRoleRepository.findByUser(user);
        if (roles.isEmpty()) {
            throw new InternalUserAccessException("Role not found");
        }

        Role role = roles.get(0).getRole();

        if (!"ROLE_EMPLOYEE".equals(role.getRoleName())) {
            throw new InternalUserAccessException("User is not an employee");
        }

        return ResponseEntity.ok(
                new InternalUserResponse(
                        user.getUserId(),
                        user.getEmail(),
                        user.getStatus().name(),
                        role.getRoleName()
                )
        );
    }
}
