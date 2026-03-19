package com.workplanner.auth_service.service;

import com.workplanner.auth_service.exception.InvalidResetTokenException;
import com.workplanner.auth_service.exception.ResetTokenExpiredException;
import com.workplanner.auth_service.exception.ResetTokenUsedException;
import com.workplanner.auth_service.model.PasswordResetToken;
import com.workplanner.auth_service.model.User;
import com.workplanner.auth_service.repository.PasswordResetTokenRepository;
import com.workplanner.auth_service.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class PasswordService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private MailService mailService;

    @Value("${spring.mail.enabled:true}")
    private boolean mailEnabled;

    // ================= FORGOT PASSWORD =================
    public void forgotPassword(String email) {

        if (!mailEnabled) {
            return;
        }

        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return; // do not expose user existence
        }

        // Invalidate previous unused token
        passwordResetTokenRepository
                .findTopByEmailAndUsedFalseOrderByExpiryTimeDesc(email)
                .ifPresent(oldToken -> {
                    oldToken.setUsed(true);
                    passwordResetTokenRepository.save(oldToken);
                });

        PasswordResetToken token = new PasswordResetToken();
        token.setEmail(email);
        token.setToken(UUID.randomUUID().toString());
        token.setExpiryTime(LocalDateTime.now().plusMinutes(15));
        token.setUsed(false);

        passwordResetTokenRepository.save(token);

        mailService.sendResetPasswordMail(email, token.getToken());
    }

    // ================= RESET PASSWORD =================
    public void resetPassword(String tokenValue, String newPassword) {

        PasswordResetToken token = passwordResetTokenRepository
                .findByToken(tokenValue)
                .orElseThrow(() ->
                        new InvalidResetTokenException("Invalid reset token")
                );

        if (token.isUsed()) {
            throw new ResetTokenUsedException("Reset token already used");
        }

        if (token.isExpired()) {
            throw new ResetTokenExpiredException("Reset token expired");
        }

        User user = userRepository.findByEmail(token.getEmail())
                .orElseThrow(() ->
                        new InvalidResetTokenException("User not found for reset token")
                );

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        token.setUsed(true);
        passwordResetTokenRepository.save(token);
    }
}
