package com.pierre.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pierre.backend.model.Rating;
@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
   Optional<Rating> findByRecipeIdAndUserId(Long recipeId, Long userId);
}
