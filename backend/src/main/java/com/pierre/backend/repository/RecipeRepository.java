package com.pierre.backend.repository;
    
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.pierre.backend.model.Recipe;
import java.util.List;
import java.util.Optional;

@Repository
    public interface RecipeRepository extends JpaRepository<Recipe, Long> {
        List<Recipe> findByTitleContainingIgnoreCase(String title);
        List<Recipe> findByCategory(String category);
        List<Recipe> findByUser_Id(Long userId);
        List<Recipe> findByIsPublicTrue();

}

