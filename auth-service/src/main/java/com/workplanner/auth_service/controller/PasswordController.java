package com.workplanner.auth_service.controller;

import com.workplanner.auth_service.service.PasswordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "${app.frontend.base-url}")
@RestController
@RequestMapping("/auth/password")
public class PasswordController {

    @Autowired
    private PasswordService passwordService;

    // ================= FORGOT PASSWORD =================
    @PostMapping("/forgot")
    public ResponseEntity<String> forgotPassword(
            @RequestBody Map<String, String> request
    ) {

        String email = request.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Email is required");
        }

        passwordService.forgotPassword(email);

        return ResponseEntity.ok(
                "If the email exists, a reset link has been sent"
        );
    }

    // ================= RESET PASSWORD =================
    @PostMapping("/reset")
    public ResponseEntity<String> resetPassword(
            @RequestBody Map<String, String> request
    ) {

        String token = request.get("token");
        String newPassword = request.get("newPassword");

        if (token == null || token.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Reset token is required");
        }

        if (newPassword == null || newPassword.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("New password is required");
        }

        passwordService.resetPassword(token, newPassword);

        return ResponseEntity.ok("Password reset successful");
    }
}
