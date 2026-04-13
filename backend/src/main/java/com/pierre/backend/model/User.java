package com.pierre.backend.model;

import java.util.List;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;

@Getter        
@Setter
@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email"),
        @Index(name = "idx_users_username", columnList = "username")
})
public class User{
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, unique = true)
  private String username;
 @Column(nullable = false,unique = true)
  private String email;
  @Column(nullable = false)
  private String password;

  @Column(nullable = false)
  private String role= "READER";
  @Column(nullable = false)
  private boolean enabled = false;
   @OneToMany(mappedBy = "user")
   private List<Recipe> recipes;
}
     