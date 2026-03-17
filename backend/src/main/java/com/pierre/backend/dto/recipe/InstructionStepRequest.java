package com.pierre.backend.dto.recipe;
import jakarta.validation.constraints.*;
import lombok.*;
@Getter
@Setter
public class InstructionStepRequest {

    @Min(value = 1, message = "Step number must be >= 1")
    private int stepNumber;

    @NotBlank(message = "Instruction text required")
    @Size(max = 1000)
    private String text;
}