package com.workplanner.auth_service.controller;

import com.workplanner.auth_service.model.User;
import com.workplanner.auth_service.repository.UserRepository;
import com.workplanner.auth_service.service.UserProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.Map;

@RestController
@RequestMapping("/auth/profile")
public class UserProfileController {

    private final UserProfileService userProfileService;
    private final UserRepository userRepository;

    public UserProfileController(
            UserProfileService userProfileService,
            UserRepository userRepository
    ) {
        this.userProfileService = userProfileService;
        this.userRepository = userRepository;
    }

    /**
     * Upload / replace profile image
     */
    @PostMapping("/image")
    public ResponseEntity<Map<String, String>> uploadProfileImage(
            @RequestParam("image") MultipartFile image,
            Authentication authentication
    ) throws Exception {

        String userId = (String) authentication.getPrincipal();

        // ===== MANAGER (NO DB) =====
        if ("MANAGER_001".equals(userId)) {

            String projectRoot = System.getProperty("user.dir");
            String roleDir = projectRoot + File.separator +
                    "uploads" + File.separator +
                    "profile" + File.separator +
                    "MANAGER" + File.separator;

            File directory = new File(roleDir);
            if (!directory.exists() && !directory.mkdirs()) {
                throw new RuntimeException("Could not create manager directory");
            }

            File destination = new File(roleDir + "MANAGER_001.jpg");
            image.transferTo(destination);

            return ResponseEntity.ok(
                    Map.of(
                            "profileImageUrl",
                            "/uploads/profile/MANAGER/MANAGER_001.jpg"
                    )
            );
        }

        // ===== EMPLOYEE (DB BACKED) =====
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String imageUrl = userProfileService.uploadProfileImage(user, image);

        return ResponseEntity.ok(
                Map.of("profileImageUrl", imageUrl)
        );
    }
}
