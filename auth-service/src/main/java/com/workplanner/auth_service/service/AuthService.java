package com.workplanner.auth_service.service;

import com.workplanner.auth_service.dto.*;
import com.workplanner.auth_service.exception.EmailAlreadyExistsException;
import com.workplanner.auth_service.exception.InvalidCredentialsException;
import com.workplanner.auth_service.exception.UserNotFoundException;
import com.workplanner.auth_service.model.*;
import com.workplanner.auth_service.repository.*;
import com.workplanner.auth_service.security.JwtUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.io.File;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRoleRepository userRoleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private MailService mailService;

    // ================= REGISTER =================
    public void register(RegisterRequest request) {

        userRepository.findByEmail(request.email).ifPresent(existingUser -> {

            if (existingUser.getStatus() == UserStatus.PENDING) {
                throw new EmailAlreadyExistsException(
                        "Account already registered and pending manager approval"
                );
            }

            if (existingUser.getStatus() == UserStatus.REJECTED) {
                throw new EmailAlreadyExistsException(
                        "Your account was rejected. Please contact the manager"
                );
            }

            if (existingUser.getStatus() == UserStatus.APPROVED) {
                throw new EmailAlreadyExistsException(
                        "Email already registered"
                );
            }
        });

        String lastCode = userRepository.findLastUserId();
        String newCode = generateNextEmployeeCode(lastCode);

        User user = new User();
        user.setUserId(newCode);
        user.setName(request.name);
        user.setEmail(request.email);
        user.setPassword(passwordEncoder.encode(request.password));
        user.setStatus(UserStatus.PENDING);
        user.setRejectionReason(null);

        userRepository.save(user);

        Role role = roleRepository.findByRoleName("ROLE_EMPLOYEE")
                .orElseThrow(() -> new RuntimeException("EMPLOYEE role not found"));

        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setRole(role);
        userRoleRepository.save(userRole);

        mailService.sendEmployeeApprovalRequest(user.getEmail(), user.getName());
    }

    // ================= LOGIN =================
    public AuthResponse login(LoginRequest request) {

        // ===== MANAGER LOGIN (HARDCODED) =====
        if ("manager@workplanner.com".equals(request.email)
                && "Manager123".equals(request.password)) {

            String token = jwtUtil.generateToken(
                    "MANAGER_001",
                    "ROLE_MANAGER",
                    "Manager"
            );

            AuthResponse response = new AuthResponse();
            response.token = token;
            response.userId = "MANAGER_001";
            response.role = "ROLE_MANAGER";

            String managerImagePath =
                    System.getProperty("user.dir")
                            + File.separator + "uploads"
                            + File.separator + "profile"
                            + File.separator + "MANAGER"
                            + File.separator + "MANAGER_001.jpg";

            File managerImage = new File(managerImagePath);
            response.profileImageUrl =
                    managerImage.exists()
                            ? "/uploads/profile/MANAGER/MANAGER_001.jpg"
                            : null;

            return response;
        }

        User user = userRepository.findByEmail(request.email)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.password, user.getPassword())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        // 🔥 STATUS-AWARE LOGIN HANDLING
        if (user.getStatus() == UserStatus.PENDING) {
            throw new InvalidCredentialsException(
                    "Your account is pending manager approval"
            );
        }

        if (user.getStatus() == UserStatus.REJECTED) {
            throw new InvalidCredentialsException(
                    "Your account was rejected. Please contact the manager"
            );
        }

        // APPROVED ONLY
        List<UserRole> roles = userRoleRepository.findByUser(user);
        Role role = roles.get(0).getRole();

        String token = jwtUtil.generateToken(
                user.getUserId(),
                role.getRoleName(),
                user.getName()
        );

        AuthResponse response = new AuthResponse();
        response.token = token;
        response.userId = user.getUserId();
        response.role = role.getRoleName();
        response.profileImageUrl = user.getProfileImageUrl();

        return response;
    }

    // ================= APPROVE =================
    public void approveEmployee(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (user.getStatus() == UserStatus.APPROVED) return;

        user.setStatus(UserStatus.APPROVED);
        user.setRejectionReason(null);
        userRepository.save(user);

        mailService.sendWelcomeMail(user.getEmail(), user.getName());
    }

    // ================= REJECT =================
    public void rejectEmployee(String email, String reason) {

        if (reason == null || reason.trim().isEmpty()) {
            throw new IllegalArgumentException("Rejection reason is mandatory");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        user.setStatus(UserStatus.REJECTED);
        user.setRejectionReason(reason);
        userRepository.save(user);

        mailService.sendRejectionMail(user.getEmail(), user.getName(), reason);
    }

    // ================= PENDING USERS =================
    public List<PendingUserResponse> getPendingUsers() {
        return userRepository.findByStatus(UserStatus.PENDING)
                .stream()
                .map(user -> new PendingUserResponse(
                        user.getUserId(),
                        user.getName(),
                        user.getEmail(),
                        user.getStatus().name(),
                        user.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    // ================= APPROVED EMPLOYEES =================
    public List<ApprovedEmployeeResponse> getApprovedEmployees() {
        return userRepository.findByStatus(UserStatus.APPROVED)
                .stream()
                .map(user -> new ApprovedEmployeeResponse(
                        user.getUserId(),
                        user.getName(),
                        user.getEmail()
                ))
                .collect(Collectors.toList());
    }

    // ================= HELPER =================
    private String generateNextEmployeeCode(String lastCode) {
        if (lastCode == null) return "EMP001";
        int num = Integer.parseInt(lastCode.substring(3));
        return String.format("EMP%03d", num + 1);
    }
}
