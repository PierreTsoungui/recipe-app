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
        if (password == null) return buildViolation(context, "Password must not be null");

        String[][] rules = {
                {".{8,}", "Password must be at least 8 characters long"},
                {".*[A-Z].*", "Password must contain at least one uppercase letter"},
                {".*[a-z].*", "Password must contain at least one lowercase letter"},
                {".*\\d.*", "Password must contain at least one number"},
                {".*[@$!%*?&].*", "Password must contain at least one special character"}
        };

        for (String[] rule : rules) {
            if (!password.matches(rule[0])) return buildViolation(context, rule[1]);
        }

        if (commonPasswordService.isCommonPassword(password))
            return buildViolation(context, "Password is too common");

        return true; // alles ok
    }

    private boolean buildViolation(ConstraintValidatorContext context, String message) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(message).addConstraintViolation();
        return false;
    }
}
