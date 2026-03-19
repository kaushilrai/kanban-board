package com.workplanner.auth_service.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.enabled:true}")
    private boolean mailEnabled;

    @Value("${app.frontend.base-url}")
    private String frontendBaseUrl;

    // ================= WELCOME MAIL =================
    public void sendWelcomeMail(String toEmail, String name) {

        if (!mailEnabled) {
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Welcome to Work Planner");

            message.setText(
                    "Hi " + name + ",\n\n" +
                            "Welcome to Work Planner!\n\n" +
                            "Your account has been successfully approved by the manager.\n\n" +
                            "You can now login and start using the system.\n\n" +
                            "Regards,\n" +
                            "Work Planner Team"
            );

            mailSender.send(message);

        } catch (Exception e) {
            // Do not break approval flow
        }
    }

    // ================= EMPLOYEE APPROVAL REQUEST MAIL =================
    public void sendEmployeeApprovalRequest(String employeeEmail, String employeeName) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo("manager@workplanner.com"); // manager email
            message.setSubject("New Employee Approval Required");

            message.setText(
                    "A new employee has registered and is waiting for approval.\n\n" +
                            "Name: " + employeeName + "\n" +
                            "Email: " + employeeEmail + "\n\n" +
                            "Please login to Manager Dashboard to approve or reject the account.\n\n" +
                            "Regards,\n" +
                            "Work Planner System"
            );

            mailSender.send(message);

        } catch (Exception e) {
            // Do not break registration flow
        }
    }

    // ================= EMPLOYEE REJECTION MAIL (NEW) =================
    public void sendRejectionMail(String toEmail, String name, String reason) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Work Planner – Account Registration Rejected");

            message.setText(
                    "Hi " + name + ",\n\n" +
                            "Thank you for registering with Work Planner.\n\n" +
                            "Unfortunately, your account registration has been rejected by the manager.\n\n" +
                            "Reason:\n" +
                            reason + "\n\n" +
                            "You may contact the administrator for further clarification.\n\n" +
                            "Regards,\n" +
                            "Work Planner Team"
            );

            mailSender.send(message);

        } catch (Exception e) {
            // Do not break rejection flow
        }
    }

    // ================= RESET PASSWORD MAIL =================
    public void sendResetPasswordMail(String toEmail, String token) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Reset your password");

            message.setText(
                    "Click the link below to reset your password:\n\n" +
                            frontendBaseUrl + "/reset-password?token=" + token +
                            "\n\nThis link is valid for 15 minutes.\n\n" +
                            "If you did not request this, please ignore this email.\n\n" +
                            "Regards,\n" +
                            "Work Planner Team"
            );

            mailSender.send(message);

        } catch (Exception e) {
            // Do not break password reset flow
        }
    }
}
