package com.pierre.backend.dto.recipe;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InstructionStepDTO {
    private int stepNumber;
    private String text;
}