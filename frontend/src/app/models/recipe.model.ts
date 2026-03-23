// recipe.model.ts
export interface Recipe {
  id?: string;
  name: string;
  additionalInfo: string;
  portions: number;
  ingredients: Ingredient[];
  preparation: Preparation;
  categories: Category[];
  image?: string;
  status: 'draft' | 'submitted';
  ownerId: number
}

export interface Ingredient {
  amount: number;
  unit: string;
  name: string;
}

export interface Preparation {
  workTime: TimeSpan;
  cookTime: TimeSpan;
  restTime: TimeSpan;
  waitTime: TimeSpan;
 instructionSteps: { stepNumber: number; description: string; }[];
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