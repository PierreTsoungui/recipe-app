package com.pierre.backend.dto.recipe;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.*;
@Getter
@Setter

public class RecipeRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must be at most 255 characters")
    private String title;

    @Size(max = 1000, message = "Description too long")
    private String description;

    @NotBlank(message = "Category is required")
    private String category;

    @Size(max = 255)
    private String imageUrl;

    @NotEmpty(message = "Recipe must have at least one ingredient")
    private List<IngredientRequest> ingredients;

    @NotEmpty(message = "Recipe must have at least one instruction")
    private List<InstructionStepRequest> instructions;

    private boolean isPublic;
}