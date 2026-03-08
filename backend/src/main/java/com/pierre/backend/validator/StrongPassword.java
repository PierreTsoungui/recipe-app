package com.pierre.backend.validator;

import java.lang.annotation.*;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;

@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = StrongPasswordValidator.class)
public @interface StrongPassword {

    String message() default"Password must be at least 8 characters long, contain uppercase and lowercase letters, a number, and a special character, and must not be a common password.";    
    Class<?>[] groups() default {}; 
    Class<? extends Payload>[] payload() default {};
    
}
