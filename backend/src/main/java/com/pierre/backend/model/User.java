package com.pierre.backend.model;

import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.userdetails.UserDetails;
@Getter
@Setter
@Entity
@Table(name = "users")
public class User{
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, unique = true)
  private String username;  
 @Column(nullable = false)
  private String email;
  @Column(nullable = false, unique = true)
  private String password;

  @Column(nullable = false)
  private String role= "READER";
  @Column(nullable = false)
  private boolean enabled = false;
  @OneToMany(mappedBy = "user")
   private List<Recipe> recipes;
}
