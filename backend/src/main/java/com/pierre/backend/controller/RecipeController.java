package com.pierre.backend.controller;

import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pierre.backend.dto.recipe.RecipeDTO;
import com.pierre.backend.dto.recipe.RecipeRequest;
import com.pierre.backend.model.User;
import com.pierre.backend.service.RecipeService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/recipes")
public class RecipeController {
   
    @Autowired
    private   RecipeService recipeService;
   

     @PreAuthorize("hasRole('WRITER')")
     @PostMapping
     public ResponseEntity<Map<String, String>> createRecipe(@Valid @RequestBody RecipeRequest recipeRequest, Authentication authentication) {
         Long userId = ((User) authentication.getPrincipal()).getId();
         recipeService.createRecipe(recipeRequest, userId);
         return ResponseEntity.ok(Map.of("message", "Recipe created successfully"));
    }
    
    @GetMapping("my")
    public ResponseEntity<List<RecipeDTO>> getMyRecipes(Authentication authentication) {
        Long userId = ((User) authentication.getPrincipal()).getId();
        List<RecipeDTO> recipes = recipeService.getRecipesByUser(userId);
        return ResponseEntity.ok(recipes);
    }
    
}
