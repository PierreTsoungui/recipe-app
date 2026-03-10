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
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Password must not be null").addConstraintViolation();
            return false;
        }

        if (password.length() < 8) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Password must be at least 8 characters long").addConstraintViolation();
            return false;
        }

        if (!password.matches(".*[A-Z].*")) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Password must contain at least one uppercase letter").addConstraintViolation();
            return false;
        }

        if (!password.matches(".*[a-z].*")) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Password must contain at least one lowercase letter").addConstraintViolation();
            return false;
        }

        if (!password.matches(".*\\d.*")) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Password must contain at least one number").addConstraintViolation();
            return false;
        }

        if (!password.matches(".*[@$!%*?&].*")) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Password must contain at least one special character").addConstraintViolation();
            return false;
        }

        if (commonPasswordService.isCommonPassword(password)) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Password is too common").addConstraintViolation();
            return false;
        }

        return true; // alles ok
    }
    
}
