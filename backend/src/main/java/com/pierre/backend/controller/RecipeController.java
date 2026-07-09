package com.pierre.backend.controller;


import java.util.List;
import java.util.Map;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.pierre.backend.dto.recipe.RecipeDTO;
import com.pierre.backend.dto.recipe.RecipeRequest;
import com.pierre.backend.service.RecipeService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;




@RestController
@RequiredArgsConstructor
@RequestMapping("/api/recipes")
public class RecipeController {


    private static final Logger logger = LoggerFactory.getLogger(RecipeController.class);

    private  final RecipeService recipeService;

    @PreAuthorize("hasRole('WRITER')")
     @PostMapping
     public ResponseEntity<Map<String, List<String>>> createRecipe(@Valid @RequestBody RecipeRequest recipeRequest, Authentication authentication) {
         Long userId = (Long) authentication.getPrincipal();
       Long id=  recipeService.createRecipe(recipeRequest, userId);
         return ResponseEntity.ok(Map.of("message", List.of("Recipe created successfully",String.valueOf(id))

         ));
    }
    
    @GetMapping("my")
    public ResponseEntity<List<RecipeDTO>> getMyRecipes(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        List<RecipeDTO> recipes = recipeService.getRecipesByUser(userId);
        return ResponseEntity.ok(recipes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RecipeDTO> getRecipeById(@PathVariable Long id, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal(); 
        RecipeDTO recipe = recipeService.getRecipeById(id, userId);
        logger.info("Recipe found: {}:", recipe.getId() );
        return ResponseEntity.ok(recipe);
    }

    @GetMapping
    public ResponseEntity<List<RecipeDTO>> getAllPublicRecipes(){
     List<RecipeDTO> recipes = recipeService.getAllPublicRecipes();
     logger.info(recipes.toString());
       return ResponseEntity.ok(recipes);
    }

    @PreAuthorize("hasRole('WRITER')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>>deleteRecipeById(@PathVariable Long id,Authentication authentication){
        Long userId = (Long) authentication.getPrincipal();
        logger.info("Delete request for recipe:{} " ,id);
        recipeService.deleteRecipe(id, userId);
        return ResponseEntity.ok(Map.of("message", "Recipe deleted successfully"));

    }

    @PreAuthorize("hasRole('WRITER')")
    @PatchMapping("/{id}")
    public ResponseEntity<Map<String, String>> updateRecipe(
            @PathVariable Long id,
            @Valid @RequestBody RecipeRequest recipeRequest,
            Authentication authentication) {

        Long userId = (Long) authentication.getPrincipal();
        recipeService.updateRecipe(id, recipeRequest, userId);

        return ResponseEntity.ok(Map.of(
                "message", "Recipe updated successfully")
        );
    }

    @PostMapping("/{id}/rating")
    public ResponseEntity<Map<String, String>> handleRating(@PathVariable Long id, @RequestParam int rating, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        recipeService.rateRecipe(id, rating, userId);
        return ResponseEntity.ok(Map.of("message", "Recipe rated successfully"));
    }
    
   @DeleteMapping("/{id}/rating")
    public ResponseEntity<Map<String, String>> deleteRating(@PathVariable Long id, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        recipeService.deleteRating(id, userId);
        return ResponseEntity.ok(Map.of("message", "Rating deleted successfully"));
    }

    @PutMapping("/{id}/rating")
    public ResponseEntity<Map<String, String>> updateRating(@PathVariable Long id, @RequestParam int rating, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        recipeService.rateRecipe(id, rating, userId);
        return ResponseEntity.ok(Map.of("message", "Rating updated successfully"));
    }
    @GetMapping("/{id}/rating")
    public ResponseEntity<Map<String, Integer>> getRating(@PathVariable Long id, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        int rating = recipeService.getRating(id, userId);
        return ResponseEntity.ok(Map.of("rating", rating));
    }
    
}
