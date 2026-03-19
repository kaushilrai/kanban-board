package com.workplanner.auth_service.service;

import com.workplanner.auth_service.model.User;
import com.workplanner.auth_service.model.UserRole;
import com.workplanner.auth_service.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;

@Service
public class UserProfileService {

    private final UserRepository userRepository;

    public UserProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String uploadProfileImage(User user, MultipartFile image) throws IOException {

        if (image == null || image.isEmpty()) {
            throw new RuntimeException("Image file is required");
        }

        UserRole userRole = user.getUserRoles()
                .stream()
                .findFirst()
                .orElseThrow(() -> new RuntimeException("User role not found"));

        String roleName = userRole.getRole().getRoleName(); // ROLE_EMPLOYEE

        String folderRole;
        if ("ROLE_EMPLOYEE".equals(roleName)) {
            folderRole = "EMPLOYEE";
        } else if ("ROLE_MANAGER".equals(roleName)) {
            folderRole = "MANAGER";
        } else {
            throw new RuntimeException("Unsupported role: " + roleName);
        }

        String userId = user.getUserId();

        String projectRoot = System.getProperty("user.dir");
        String baseDir = projectRoot + File.separator + "uploads"
                + File.separator + "profile" + File.separator;
        String roleDir = baseDir + folderRole + File.separator;

        File directory = new File(roleDir);
        if (!directory.exists()) {
            if (!directory.mkdirs()) {
                throw new RuntimeException("Could not create directory: " + roleDir);
            }
        }

        String filePath = roleDir + userId + ".jpg";
        File destination = new File(filePath);

        image.transferTo(destination);

        String publicUrl =
                "/uploads/profile/" + folderRole + "/" + userId + ".jpg";

        user.setProfileImageUrl(publicUrl);
        userRepository.save(user);

        return publicUrl;
    }
}
