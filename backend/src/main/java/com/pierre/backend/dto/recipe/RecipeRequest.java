package com.pierre.backend.dto.recipe;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecipeRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must be at most 255 characters")
    private String title;

    @NotBlank(message = "Category is required")
    @Size(max = 255, message = "Category must be at most 255 characters")
    private String category;

    @Size(max = 255, message = "Image URL must be at most 255 characters")
    private String imageUrl;

    @Valid
    @NotEmpty(message = "Recipe must have at least one ingredient")
    private List<IngredientRequest> ingredients;

    @Valid
    @NotEmpty(message = "Recipe must have at least one instruction")
    private List<InstructionStepRequest> instructions;

    private boolean isPublic;

    @Size(max = 1000, message = "Additional information is too long")
    private String addInformation;

    @Min(value = 1, message = "Portion must be at least 1")
    private int servings;

    @Min(value = 0, message = "Work time cannot be negative")
    private int workTimeInMinutes;


    @NotNull(message = "Cook time is required")
    @Min(value = 1, message = "Cook time must be at least 1 minute")
    private int cookTimeInMinutes;


    @Min(value = 0, message = "Waiting time cannot be negative")
    private int waitingTimeInMinutes;


    @Min(value = 0, message = "Rest time cannot be negative")
    private int restTimeInMinutes;

    @NotBlank(message = "Difficulty is required")
    private String difficulty;
}