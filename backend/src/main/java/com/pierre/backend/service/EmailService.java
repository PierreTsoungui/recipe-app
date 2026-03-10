package com.pierre.backend.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.logging.Logger;

import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.FileCopyUtils;
import org.springframework.mail.javamail.JavaMailSender;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.MessagingException;

@Service
public class EmailService {
    
   private final  JavaMailSender mailSender;    
   private final Logger logger=Logger.getLogger(EmailService.class.getName());
    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    
    }
    

    private String  loadTemplate(String templateName,Map<String,String> variables) throws IOException { 
           ClassPathResource resource = new ClassPathResource("templates/" + templateName);
            byte[] bdata = FileCopyUtils.copyToByteArray(resource.getInputStream());    
            String content = new String(bdata, StandardCharsets.UTF_8);
            for(Map.Entry<String,String> entry:variables.entrySet()){
                content = content.replace("{{"+entry.getKey()+"}}", entry.getValue());
            }
            return content; 
    }

     private void sendEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("noreply@recippapp.com");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true); // true = HTML
            mailSender.send(message);
            logger.info("Sent email to: " + to);
        } catch (MessagingException e) {
            throw new RuntimeException("Fehler beim Senden der Email", e);
        }
    }

    // -------------------- Verifizierungs-Email --------------------
    public void sendVerificationEmail(String to, String username, String verificationToken) throws IOException {
        String verificationUrl = "http://localhost:3000/verify-email/" + verificationToken;
        String htmlContent = loadTemplate(
                "verification-email.html",
                Map.of(
                        "username", username,
                        "verificationUrl", verificationUrl
                )
        );
        sendEmail(to, "Email-Verifizierung - Recipp App", htmlContent);
    }

    public void sendPasswordResetEmail(String to, String username, String resetToken) throws IOException {
        String resetUrl = "http://localhost:3000/reset-password/" + resetToken;
        String htmlContent = loadTemplate(
                "password-reset-email.html",
                Map.of(
                        "username", username,
                        "resetUrl", resetUrl
                )
        );
        sendEmail(to, "Passwort zurücksetzen - Recipp App", htmlContent);
    }

    
}
