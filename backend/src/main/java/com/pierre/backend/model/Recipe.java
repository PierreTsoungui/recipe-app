package com.pierre.backend.model;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.DynamicUpdate;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DynamicUpdate
@Table(name = "recipes", indexes = {
        @Index(name = "idx_recipes_user_id", columnList = "user_id"),
        @Index(name = "idx_recipes_is_public", columnList = "is_public"),
        @Index(name = "idx_recipes_category", columnList = "category")
})
public class Recipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String category;

    @Column(length = 1000)
    private String addInformation;

    @Column(nullable = false)
    private String difficulty;

    @Column(length = 255)
    private String imageUrl;

    @Column(nullable = false)
    @Builder.Default
    private boolean isPublic = false;

    @Column(nullable = false)
    private int servings;


    @Builder.Default
    @Column(nullable = false)
    private int workTime = 0;

    @Column(nullable = false)
    private int cookTime;


    @Builder.Default
    @Column(nullable = false)
    private int waitingTime = 0;


    @Builder.Default
    @Column(nullable = false)
    private int restTime = 0;

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("stepNumber ASC")
    private List<InstructionStep> instructions;

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Ingredient> ingredients;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Builder.Default
    @OneToMany(mappedBy = "recipe", orphanRemoval = true)
    private List<Rating> ratings = new ArrayList<>();
}