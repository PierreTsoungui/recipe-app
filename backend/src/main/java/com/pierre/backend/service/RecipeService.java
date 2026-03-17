package com.pierre.backend.service;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pierre.backend.dto.recipe.IngredientsDTO;
import com.pierre.backend.dto.recipe.InstructionStepDTO;
import com.pierre.backend.dto.recipe.RecipeDTO;
import com.pierre.backend.dto.recipe.RecipeRequest;
import com.pierre.backend.model.Ingredient;
import com.pierre.backend.model.InstructionStep;
import com.pierre.backend.model.Recipe;

import com.pierre.backend.repository.RecipeRepository;
import com.pierre.backend.repository.UserRepository;

@Service
public class RecipeService {
    
    private static Logger logger = LoggerFactory.getLogger(RecipeService.class.getName());
    @Autowired
    private UserRepository userRepository;
    private RecipeRepository recipeRepository;

    public void createRecipe(RecipeRequest recipeRequest, Long userId) {

        Recipe recipe = new Recipe();
        recipe.setTitle(recipeRequest.getTitle());
        recipe.setDescription(recipeRequest.getDescription());
        recipe.setCategory(recipeRequest.getCategory());
        recipe.setUser(userRepository.findById(userId).get());
        recipe.setPublic(recipeRequest.isPublic());
    // Ingredients
    
    List<Ingredient> ingredientList = recipeRequest.getIngredients().stream()
        .map(ir -> {
            Ingredient ing = new Ingredient();
            ing.setName(ir.getName());
            ing.setQuantity(ir.getQuantity());
            ing.setRecipe(recipe);
            return ing;
        }).toList();
        recipe.setIngredients(ingredientList);

        // Instructions
        List<InstructionStep> instructionList = recipeRequest.getInstructions().stream()
            .map(ir -> {
            InstructionStep step = new InstructionStep();
            step.setStepNumber(ir.getStepNumber());
            step.setText(ir.getText());
            step.setRecipe(recipe);
            return step;
        }).toList();
        recipe.setInstructions(instructionList);

        recipeRepository.save(recipe);

        logger.info("Recipe " + recipe.getTitle() + " created successfully by user with ID " + userId);
    }

    public List<RecipeDTO> getRecipesByUser(Long userId) {
        return recipeRepository.findByUserId(userId).stream()
            .map(this::convertToDTO)
            .toList();
    }

    private RecipeDTO convertToDTO(Recipe recipe) {
        return RecipeDTO.builder()
            .id(recipe.getId())
            .title(recipe.getTitle())
            .description(recipe.getDescription())
            .category(recipe.getCategory())
            .isPublic(recipe.isPublic())
            .imageUrl(recipe.getImageUrl())
            .ingredients(recipe.getIngredients().stream()
                .map(i -> new IngredientsDTO(i.getName(), i.getQuantity(), i.getUnit()))
                .toList())
            .instructions(recipe.getInstructions().stream()
                .map(s -> new InstructionStepDTO(s.getStepNumber(), s.getText()))
                .toList())
            .userId(recipe.getUser().getId())
            .username(recipe.getUser().getUsername())
            .build();
    }

    
}
