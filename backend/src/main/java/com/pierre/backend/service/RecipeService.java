package com.pierre.backend.service;

import java.util.List;
import java.util.Optional;

import com.pierre.backend.dto.recipe.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pierre.backend.model.Ingredient;
import com.pierre.backend.model.InstructionStep;
import com.pierre.backend.model.Rating;
import com.pierre.backend.model.Recipe;
import com.pierre.backend.model.User;
import com.pierre.backend.repository.RatingRepository;
import com.pierre.backend.repository.RecipeRepository;
import com.pierre.backend.repository.UserRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class RecipeService {

    private static final Logger log = LoggerFactory.getLogger(RecipeService.class);

    private final UserRepository userRepository;
    private final RecipeRepository recipeRepository;
    private final RatingRepository ratingRepository;

    // ==================== CREATE ====================

    public Long createRecipe(RecipeRequest request, Long userId) {
        log.info("Creating recipe for user: {}", userId);

        User user = getUserById(userId);
        Recipe recipe = buildRecipeFromRequest(request, user);

        recipe.setIngredients(buildIngredients(request.getIngredients(), recipe));
        recipe.setInstructions(buildInstructions(request.getInstructions(), recipe));

        Recipe saved = recipeRepository.save(recipe);
        log.info("Recipe created: {} (ID: {})", saved.getTitle(), saved.getId());

        return saved.getId();
    }

    // ==================== UPDATE ====================

    public void updateRecipe(Long recipeId, RecipeRequest request, Long userId) {
        log.info("Updating recipe: {} by user: {}", recipeId, userId);

        Recipe recipe = getRecipeAndValidateOwner(recipeId, userId);

        updateRecipeFields(recipe, request);
        updateIngredients(recipe, request.getIngredients());
        updateInstructions(recipe, request.getInstructions());

        recipeRepository.save(recipe);
        log.info("Recipe updated: {}", recipeId);
    }

    // ==================== DELETE ====================

    public void deleteRecipe(Long recipeId, Long userId) {
        log.info("Deleting recipe: {} by user: {}", recipeId, userId);

        Recipe recipe = getRecipeAndValidateOwner(recipeId, userId);

        try {
            recipeRepository.delete(recipe);
            log.info("Recipe deleted: {}", recipeId);
        } catch (Exception e) {
            log.error("Failed to delete recipe: {}", e.getMessage());
            throw new RuntimeException("Failed to delete recipe");
        }
    }

    // ==================== READ ====================

    public RecipeDTO getRecipeById(Long id, long userId) {
        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Recipe not found with id: " + id));
        RecipeDTO r = convertToDTO(recipe);
        r.setUserRating(getRating(id, userId));
        return r;
    }

    public List<RecipeDTO> getAllPublicRecipes() {
        return recipeRepository.findByIsPublicTrue().stream()
                .map(this::convertToDTO)
                .toList();
    }

    public List<RecipeDTO> getRecipesByUser(Long userId) {
        return recipeRepository.findByUser_Id(userId).stream()
                .map(this::convertToDTO)
                .toList();
    }

    // ==================== PRIVATE HELPERS ====================

    private User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }

    private Recipe getRecipeAndValidateOwner(Long recipeId, Long userId) {
        Recipe recipe = recipeRepository.findById(recipeId)
                .orElseThrow(() -> new RuntimeException("Recipe not found with id: " + recipeId));

        if (!recipe.getUser().getId().equals(userId)) {
            throw new RuntimeException("You are not authorized to modify this recipe");
        }
        return recipe;
    }

    private Recipe buildRecipeFromRequest(RecipeRequest request, User user) {
        return Recipe.builder()
                .title(request.getTitle())
                .category(request.getCategory())
                .addInformation(request.getAddInformation())
                .servings(request.getServings())
                .imageUrl(request.getImageUrl())
                .difficulty(request.getDifficulty())
                .workTime(request.getWorkTimeInMinutes())
                .cookTime(request.getCookTimeInMinutes())
                .waitingTime(request.getWaitingTimeInMinutes())
                .restTime(request.getRestTimeInMinutes())
                .isPublic(request.isPublic())
                .user(user)
                .build();
    }

    private void updateRecipeFields(Recipe recipe, RecipeRequest request) {
        recipe.setTitle(request.getTitle());
        recipe.setCategory(request.getCategory());
        recipe.setAddInformation(request.getAddInformation());
        recipe.setServings(request.getServings());
        recipe.setImageUrl(request.getImageUrl());
        recipe.setDifficulty(request.getDifficulty());
        recipe.setWorkTime(request.getWorkTimeInMinutes());
        recipe.setCookTime(request.getCookTimeInMinutes());
        recipe.setWaitingTime(request.getWaitingTimeInMinutes());
        recipe.setRestTime(request.getRestTimeInMinutes());
        recipe.setPublic(request.isPublic());
    }

    private List<Ingredient> buildIngredients(List<IngredientRequest> requests, Recipe recipe) {
        if (requests == null || requests.isEmpty()) {
            return List.of();
        }

        return requests.stream()
                .map(ir -> Ingredient.builder()
                        .name(ir.getName())
                        .quantity(ir.getQuantity())
                        .unit(ir.getUnit())
                        .recipe(recipe)
                        .build())
                .toList();
    }

    private void updateIngredients(Recipe recipe, List<IngredientRequest> newIngredients) {
        recipe.getIngredients().clear();

        if (newIngredients != null && !newIngredients.isEmpty()) {
            List<Ingredient> ingredients = newIngredients.stream()
                    .map(ir -> Ingredient.builder()
                            .name(ir.getName())
                            .quantity(ir.getQuantity())
                            .unit(ir.getUnit())
                            .recipe(recipe)
                            .build())
                    .toList();
            recipe.getIngredients().addAll(ingredients);
        }
    }

    private List<InstructionStep> buildInstructions(List<InstructionStepRequest> requests, Recipe recipe) {
        if (requests == null || requests.isEmpty()) {
            return List.of();
        }

        return requests.stream()
                .map(ir -> InstructionStep.builder()
                        .stepNumber(ir.getStepNumber())
                        .text(ir.getText())
                        .recipe(recipe)
                        .build())
                .toList();
    }

    private void updateInstructions(Recipe recipe, List<InstructionStepRequest> newInstructions) {
        recipe.getInstructions().clear();

        if (newInstructions != null && !newInstructions.isEmpty()) {
            List<InstructionStep> instructions = newInstructions.stream()
                    .map(ir -> InstructionStep.builder()
                            .stepNumber(ir.getStepNumber())
                            .text(ir.getText())
                            .recipe(recipe)
                            .build())
                    .toList();
            recipe.getInstructions().addAll(instructions);
        }
    }

    private RecipeDTO convertToDTO(Recipe recipe) {
        return RecipeDTO.builder()
                .id(recipe.getId())
                .title(recipe.getTitle())
                .category(recipe.getCategory())
                .isPublic(recipe.isPublic())
                .imageUrl(recipe.getImageUrl())
                .difficulty(recipe.getDifficulty())
                .addInformation(recipe.getAddInformation())
                .servings(recipe.getServings())
                .workTimeInMinutes(recipe.getWorkTime())
                .cookTimeInMinutes(recipe.getCookTime())
                .waitingTimeInMinutes(recipe.getWaitingTime())
                .restTimeInMinutes(recipe.getRestTime())
                .avgRating(recipe.getRatings().stream()
                        .mapToInt(Rating::getRatingValue)
                        .average()
                        .orElse(0.0))
                .ratingCount(recipe.getRatings().size())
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
     public void rateRecipe(Long recipeId, int rating, Long userId) {
         if (rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }

        Recipe recipe = recipeRepository.findById(recipeId)
            .orElseThrow(() -> new RuntimeException("Recipe not found"));

        Rating recipeRating = ratingRepository.findByRecipeIdAndUserId(recipeId, userId)
            .orElseGet(() -> Rating.builder()
                    .user(getUserById(userId))
                    .recipe(recipe)
                    .build());

        recipeRating.setRatingValue(rating);
        recipe.getRatings().add(recipeRating);
        ratingRepository.save(recipeRating);

    log.info("User {} rated recipe {} with {}", userId, recipeId, rating);
    }

    public  void deleteRating(Long recipeId, Long userId) {
        Rating rating = ratingRepository.findByRecipeIdAndUserId(recipeId, userId)
                .orElseThrow(() -> new RuntimeException("The rating does not exist "));

        ratingRepository.delete(rating);
        log.info("User {} deleted rating for recipe {}", userId, recipeId);
    }

    public int getRating(Long recipeId, Long userId) {
        Optional<Rating> ratingOpt = ratingRepository.findByRecipeIdAndUserId(recipeId, userId);
        return ratingOpt.map(Rating::getRatingValue).orElse(0); // Return 0 if no rating exists
       
    }
}