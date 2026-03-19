package com.workplanner.auth_service.controller;

import com.workplanner.auth_service.dto.*;
import com.workplanner.auth_service.service.AuthService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "${app.frontend.base-url}")
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    // ================= REGISTER =================
    @PostMapping("/register")
    public ResponseEntity<Void> register(
            @Valid @RequestBody RegisterRequest request
    ) {
        authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // ================= LOGIN =================
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @RequestBody LoginRequest request
    ) {
        return ResponseEntity.ok(authService.login(request));
    }

    // ================= APPROVE =================
    @PutMapping("/approve/{email}")
    public ResponseEntity<Void> approveEmployee(
            @PathVariable String email
    ) {
        authService.approveEmployee(email);
        return ResponseEntity.noContent().build();
    }

    // ================= REJECT (WITH REASON) =================
    @PutMapping("/reject/{email}")
    public ResponseEntity<Void> rejectEmployee(
            @PathVariable String email,
            @Valid @RequestBody RejectRequest request
    ) {
        authService.rejectEmployee(email, request.getReason());
        return ResponseEntity.noContent().build();
    }

    // ================= PENDING USERS =================
    @GetMapping("/pending")
    public ResponseEntity<List<PendingUserResponse>> getPendingUsers() {
        return ResponseEntity.ok(authService.getPendingUsers());
    }

    // ================= APPROVED EMPLOYEES =================
    @GetMapping("/employees/approved")
    public ResponseEntity<List<ApprovedEmployeeResponse>> getApprovedEmployees() {
        return ResponseEntity.ok(authService.getApprovedEmployees());
    }
}
