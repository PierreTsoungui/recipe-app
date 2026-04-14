package com.pierre.backend.validator;

import java.lang.annotation.*;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;

@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = StrongPasswordValidator.class)
public @interface StrongPassword {

    String message() default "Invalid password";
    Class<?>[] groups() default {} ; 
    Class<? extends Payload>[] payload() default {};
    
}
