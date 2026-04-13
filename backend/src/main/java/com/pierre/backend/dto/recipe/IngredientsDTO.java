package com.pierre.backend.dto.recipe;


import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IngredientsDTO {
    private String name;
    private Double quantity;
    private String unit;

}