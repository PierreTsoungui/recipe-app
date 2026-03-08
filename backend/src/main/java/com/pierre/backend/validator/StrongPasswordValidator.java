package com.pierre.backend.validator;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.pierre.backend.service.CommonPasswordService;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

@Component
public class StrongPasswordValidator implements ConstraintValidator<StrongPassword, String> {

   @Autowired
    private CommonPasswordService commonPasswordService;


    @Override
    public boolean isValid(String password, ConstraintValidatorContext context) {
        if (password == null) {
            return false;
        }
        if (commonPasswordService.isCommonPassword(password)) return false;

        // 3. Prüfen auf Großbuchstaben, Kleinbuchstaben, Zahl, Sonderzeichen
        boolean hasUpper = password.matches(".*[A-Z].*");
        boolean hasLower = password.matches(".*[a-z].*");
        boolean hasDigit = password.matches(".*\\d.*");
        boolean hasSpecial = password.matches(".*[@$!%*?&].*");

        return hasUpper && hasLower && hasDigit && hasSpecial;
    }
    
    
}
