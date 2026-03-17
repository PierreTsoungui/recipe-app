package com.pierre.backend.dto.recipe;

import java.util.List;
import lombok.*;
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecipeDTO {

    private Long id;
    private String title;
    private String description;
    private String category;
    private String imageUrl;
    private boolean isPublic;
    // Zutaten
    private List<IngredientsDTO> ingredients;

    // Schritte
    private List<InstructionStepDTO> instructions;

    // Optional: Ersteller
    private Long userId;
    private String username;
}