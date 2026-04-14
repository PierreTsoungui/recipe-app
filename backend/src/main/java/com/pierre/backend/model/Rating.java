package com.pierre.backend.model;


import jakarta.persistence.*;

@Entity
@Table(name = "ratings")
public class Rating {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private int ratingValue; // 1 to 5
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id",nullable = false)
    private User user; 
    @ManyToOne(optional = false)
    @JoinColumn(name = "recipe_id")
    private Recipe recipe;
}
