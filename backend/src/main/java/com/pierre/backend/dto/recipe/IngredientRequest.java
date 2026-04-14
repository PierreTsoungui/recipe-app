package com.pierre.backend.dto.recipe;
import jakarta.validation.constraints.*;
import lombok.*;
@Getter
@Setter
public class IngredientRequest {

    @NotBlank(message = "Ingredient name required")
    @Size(max = 255)
    private String name;

    @Positive(message = "Quantity must be positive")
    private Double quantity;

    @Size(max = 20)
    private String unit;
}