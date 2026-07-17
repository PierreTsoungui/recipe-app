// recipe.model.ts
export interface Recipe {
  id: number;
  title: string;
  addInformation: string;
  servings: number;
  ingredients: Ingredient[];
  instructions: InstructionStep[];
  preparation: Preparation;
  categories: Category[];
  imageUrl?: string;
  status: 'draft' | 'submitted';
  ownerId: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  isPublic: boolean;
  category: string;
  userId?: number;
  username?: string;
  workTimeInMinutes : number ;
  cookTimeInMinutes: number ;
  waitingTimeInMinutes: number;
  restTimeInMinutes : number;
  avgRating: number; // Durchschnittliche Bewertung
  ratingCount: number; // Anzahl der Bewertungen
  userRating: number; // Rating des aktuellen Benutzers für dieses Rezept

}

export interface Ingredient {
  quantity: number;
  unit: string;
  name: string;
}

export interface Preparation {
  workTime: TimeSpan;
  cookTime: TimeSpan;
  restTime: TimeSpan;
  waitTime: TimeSpan;
  instructions: InstructionStep[];  // Backend verwendet 'instructions'
}

export interface InstructionStep {
  stepNumber: number;
  text: string;  // Backend erwartet 'text' für die Beschreibung
}

export interface TimeSpan {
  days?: number;
  hours: number;
  minutes: number;
}

export interface Category {
  id: string;
  name: string;
  group: string;
  selected: boolean;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;

  completed: boolean;
}

// Backend-spezifische Interfaces
export interface IngredientRequest {
  quantity: number;
  unit: string;
  name: string;
}

export interface InstructionStepRequest {
  stepNumber: number;
  text: string;
}
