import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, AbstractControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Category, RecipeStep } from '../models/recipe.model';
import { RecipeService } from '../services/recipe.service';

@Component({
  selector: 'app-recipe-editor',
  standalone: true,
  templateUrl: './recipe-editor.html',
  styleUrls: ['./recipe-editor.css'],
  imports: [CommonModule, ReactiveFormsModule, RouterModule]
})
export class RecipeEditor implements OnInit {
  @ViewChild('imageInput') imageInput!: ElementRef;

  // UI State
  currentStep = 1;
  isEditMode = false;
  recipeId: string | null = null;

  // Form
  recipeForm!: FormGroup;

  // Static Data
  steps: RecipeStep[] = [
    { stepNumber: 1, title: 'Recipe', completed: false },
    { stepNumber: 2, title: 'Preparation', completed: false },
    { stepNumber: 3, title: 'Categories', completed: false },
    { stepNumber: 4, title: 'Recipe Image', completed: false },
    { stepNumber: 5, title: 'Preview', completed: false }
  ];

  categories: Category[] = [
    { id: 'baking', name: 'Baking & Desserts', group: 'main', selected: false },
    { id: 'drinks', name: 'Drinks', group: 'main', selected: false },
    { id: 'meal-type', name: 'Meal Type', group: 'main', selected: false },
    { id: 'regional', name: 'Regional', group: 'main', selected: false },
    { id: 'seasonal', name: 'Seasonal', group: 'main', selected: false },
    { id: 'special', name: 'Special', group: 'main', selected: false },
    { id: 'preparation', name: 'Preparation Methods', group: 'main', selected: false }
  ];

  // Message State
  messages: string[] = [];
  messageType: 'success' | 'error' | 'info' = 'info';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService
  ) {}

  // ==================== LIFECYCLE ====================

  ngOnInit(): void {
    this.initializeForm();
    this.recipeId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.recipeId;

    if (this.isEditMode) {
      this.loadRecipeForEditing();
    } else {
      this.initNewRecipe();
    }
  }

  // ==================== INITIALIZATION ====================

  private initializeForm(): void {
    this.recipeForm = this.fb.group({
      title: ['', Validators.required],
      isPublic: [true, Validators.required],
      addInformation: [''],
      portion: [1, [Validators.required, Validators.min(1)]],
      ingredients: this.fb.array([]),
      difficulty: ['', Validators.required],
      preparation: this.fb.group({
        workTime: this.fb.group({ hours: [0], minutes: [0] }),
        cookTime: this.fb.group({ hours: [0], minutes: [0] }),
        restTime: this.fb.group({ days: [0], hours: [0], minutes: [0] }),
        waitTime: this.fb.group({ hours: [0], minutes: [0] }),
        instructions: this.fb.array([])
      }),
      imageUrl: [''],
      category: ['']
    });
  }

  private initNewRecipe(): void {
    this.addIngredient();
    this.initializeCategories();
    this.addInstructionStep();
    this.recipeForm.patchValue({ isPublic: true });
  }

  // ==================== FORM GETTERS ====================

  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  get instructions(): FormArray {
    return this.recipeForm.get('preparation.instructions') as FormArray;
  }

  // ==================== INGREDIENTS ====================

  addIngredient(): void {
    const ingredientForm = this.fb.group({
      amount: [1, [Validators.required, Validators.min(0.001)]],
      unit: [''],
      name: ['', Validators.required]
    });
    this.ingredients.push(ingredientForm);
  }

  removeIngredient(index: number): void {
    this.ingredients.removeAt(index);
  }

  hasValidIngredients(): boolean {
    return this.ingredients.controls.some(control =>
      control.get('name')?.value?.trim()
    );
  }

  // ==================== INSTRUCTIONS ====================

  addInstructionStep(): void {
    const stepForm = this.fb.group({
      stepNumber: [this.instructions.length + 1],
      text: ['', Validators.required]
    });
    this.instructions.push(stepForm);
  }

  removeInstructionStep(index: number): void {
    this.instructions.removeAt(index);
    this.updateStepNumbers();
  }

  private updateStepNumbers(): void {
    this.instructions.controls.forEach((control, index) => {
      control.get('stepNumber')?.setValue(index + 1);
    });
  }

  // ==================== VALIDATION ====================

  hasInvalidCookTime(): boolean {
    const cookTime = this.recipeForm.get('preparation.cookTime')?.value;
    const hours = cookTime?.hours || 0;
    const minutes = cookTime?.minutes || 0;
    return hours === 0 && minutes === 0;
  }

  // ==================== STEP NAVIGATION ====================

  nextStep(): void {
    this.clearMessage();
    if (this.currentStep < 5) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    this.clearMessage();
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  // ==================== MESSAGE HANDLING ====================

  showMessage(text: string, type: 'success' | 'error' | 'info' = 'info'): void {
    this.messages = [text];
    this.messageType = type;
    if (type === 'success') {
      setTimeout(() => this.clearMessage(), 3000);
    }
  }

  showMessages(messages: string[], type: 'success' | 'error' | 'info'): void {
    this.messages = messages;
    this.messageType = type;
    if (type === 'success') {
      setTimeout(() => this.clearMessage(), 3000);
    }
  }

  clearMessage(): void {
    this.messages = [];
  }

  // ==================== DRAFT ====================

  saveDraft(): void {
    const draftRecipe = {
      ...this.recipeForm.value,
      status: 'draft',
      savedAt: new Date().toISOString()
    };
    localStorage.setItem('recipeDraft', JSON.stringify(draftRecipe));
    this.showMessage('Draft saved successfully!', 'success');
  }

  // ==================== SUBMIT ====================

  submitRecipe(): void {
    this.clearMessage();
    this.clearFormErrors();

    if (!this.recipeForm.valid) {
      this.showMessage('Please fill in all required fields.', 'error');
      return;
    }

    if (this.hasInvalidCookTime()) {
      this.showMessage('Cook time is required.', 'error');
      return;
    }

    const formValue = this.recipeForm.value;
    const ingredients = this.prepareIngredients(formValue);
    if (!ingredients) return;

    const instructions = this.prepareInstructions(formValue);
    if (!instructions) return;

    const selectedCategory = this.categories.find(c => c.selected);
    const recipeRequest = {
      title: formValue.title,
      isPublic: formValue.isPublic,
      addInformation: formValue.addInformation || '',
      servings: formValue.portion,
      difficulty: formValue.difficulty,
      ingredients,
      instructions,
      imageUrl: formValue.imageUrl || '',
      category: selectedCategory?.name || '',
      workTimeInMinutes: this.convertToMinutes(formValue.preparation.workTime),
      cookTimeInMinutes: this.convertToMinutes(formValue.preparation.cookTime) || 1,
      waitingTimeInMinutes: this.convertToMinutes(formValue.preparation.waitTime),
      restTimeInMinutes: this.convertRestTimeToMinutes(formValue.preparation.restTime)
    };

    if (this.isEditMode) {
      this.updateRecipe(recipeRequest);
    } else {
      this.createRecipe(recipeRequest);
    }
  }

  private prepareIngredients(formValue: any): any[] | false {
    const ingredients = formValue.ingredients
      .filter((ing: any) => ing.name?.trim())
      .map((ing: any) => ({
        quantity: Number(ing.amount) || 0,
        unit: ing.unit || '',
        name: ing.name.trim()
      }))
      .filter((ing: any) => ing.quantity > 0);

    if (ingredients.length === 0) {
      this.showMessage('Add at least one valid ingredient with quantity > 0.', 'error');
      return false;
    }
    return ingredients;
  }

  private prepareInstructions(formValue: any): any[] | false {
    const instructions = formValue.preparation.instructions
      .filter((inst: any) => inst.text?.trim())
      .map((inst: any, index: number) => ({
        stepNumber: index + 1,
        text: inst.text.trim()
      }));

    if (instructions.length === 0) {
      this.showMessage('Add at least one instruction step.', 'error');
      return false;
    }
    return instructions;
  }

  private createRecipe(recipeRequest: any): void {
    this.recipeService.createRecipe(recipeRequest).subscribe({
      next: (res: any) => {
        const recipeId = res.message?.[1];
        if (recipeId) {
          this.showMessage('Recipe created!', 'success');
          setTimeout(() => this.router.navigate(['/recipes', recipeId]), 1500);
        }
      },
      error: (err) => this.handleSubmitError(err)
    });
  }

  private updateRecipe(recipeRequest: any): void {
    this.recipeService.updateRecipe(Number(this.recipeId!), recipeRequest).subscribe({
      next: () => {
        this.showMessage('Recipe updated!', 'success');
        setTimeout(() => this.router.navigate(['/recipes', this.recipeId]), 1500);
      },
      error: (err) => this.handleSubmitError(err)
    });
  }

  // ==================== ERROR HANDLING ====================

  private handleSubmitError(err: any): void {
    const errorBody = err?.error;
    this.clearFormErrors();

    if (errorBody && typeof errorBody === 'object') {
      const messages: string[] = [];

      Object.keys(errorBody).forEach(field => {
        const fieldError = errorBody[field];
        const errorMessage = Array.isArray(fieldError) ? fieldError[0] : fieldError;
        const formControl = this.getFormControlForField(field);

        if (formControl) {
          formControl.setErrors({ serverError: errorMessage });
          formControl.markAsTouched();
        }

        messages.push(`${this.formatFieldName(field)}: ${errorMessage}`);
      });

      if (messages.length) {
        this.showMessages(messages, 'error');
      }
    } else {
      this.showMessage(err?.message || 'Submission failed.', 'error');
    }
  }

  onFieldChange(field: string): void {
    const control = this.getFormControlForField(field);
    if (control?.hasError('serverError')) {
      const { serverError, ...restErrors } = control.errors!;
      control.setErrors(Object.keys(restErrors).length ? restErrors : null);
    }
  }

  private clearFormErrors(): void {
    const clearErrors = (group: FormGroup | FormArray) => {
      Object.keys(group.controls).forEach(key => {
        const control = group.get(key);
        if (control instanceof FormGroup || control instanceof FormArray) {
          clearErrors(control);
        } else if (control?.errors?.['serverError']) {
          const { serverError, ...rest } = control.errors;
          control.setErrors(Object.keys(rest).length ? rest : null);
        }
      });
    };
    clearErrors(this.recipeForm);
  }

  private getFormControlForField(field: string): AbstractControl | null {
    const mapping: Record<string, string> = {
      'title': 'title',
      'category': 'category',
      'ingredients': 'ingredients',
      'instructions': 'preparation.instructions',
      'cookTimeInMinutes': 'preparation.cookTime',
      'workTimeInMinutes': 'preparation.workTime',
      'waitingTimeInMinutes': 'preparation.waitTime',
      'restTimeInMinutes': 'preparation.restTime',
      'servings': 'portion',
      'difficulty': 'difficulty',
      'imageUrl': 'imageUrl',
      'addInformation': 'addInformation'
    };
    const path = mapping[field];
    return path ? this.recipeForm.get(path) : null;
  }

  private formatFieldName(field: string): string {
    const names: Record<string, string> = {
      'title': 'Title',
      'category': 'Category',
      'ingredients': 'Ingredients',
      'instructions': 'Instructions',
      'cookTimeInMinutes': 'Cooking time',
      'workTimeInMinutes': 'Preparation time',
      'waitingTimeInMinutes': 'Waiting time',
      'restTimeInMinutes': 'Resting time',
      'servings': 'Portions',
      'difficulty': 'Difficulty',
      'imageUrl': 'Image URL',
      'addInformation': 'Additional information'
    };
    return names[field] || field;
  }

  // ==================== TIME CONVERSION ====================

  private convertToMinutes(time: { hours: number; minutes: number }): number {
    return (time.hours || 0) * 60 + (time.minutes || 0);
  }

  private convertRestTimeToMinutes(time: { days: number; hours: number; minutes: number }): number {
    return (time.days || 0) * 24 * 60 + (time.hours || 0) * 60 + (time.minutes || 0);
  }

  // ==================== IMAGE HANDLING ====================

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.match(/image\/jpe?g/)) {
      this.showMessage('Only JPG files are allowed.', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.showMessage('Image must be less than 5MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.recipeForm.patchValue({ imageUrl: e.target.result });
      this.showMessage('Image loaded!', 'success');
    };
    reader.readAsDataURL(file);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.onFileSelected({ target: { files: [file] } });
    }
  }

  triggerFileInput(): void {
    this.imageInput.nativeElement.click();
  }

  removeImage(): void {
    this.recipeForm.patchValue({ imageUrl: '' });
    this.imageInput.nativeElement.value = '';
  }

  // ==================== CATEGORIES ====================

  selectCategory(index: number): void {
    this.categories.forEach((c, i) => c.selected = i === index);
  }

  hasSelectedCategories(): boolean {
    return this.categories.some(c => c.selected);
  }

  getSelectedCategoryName(): string {
    return this.categories.find(c => c.selected)?.name || '';
  }

  private initializeCategories(): void {
    this.categories.forEach(c => c.selected = false);
  }

  // ==================== EDIT MODE ====================

  private loadRecipeForEditing(): void {
    this.recipeService.getRecipeById(Number(this.recipeId!)).subscribe({
      next: (recipe) => this.patchFormWithRecipe(recipe),
      error: () => {
        this.showMessage('Error loading recipe', 'error');
        setTimeout(() => this.router.navigate(['/home']), 1500);
      }
    });
  }

  private patchFormWithRecipe(recipe: any): void {
    // Basic Info
    this.recipeForm.patchValue({
      title: recipe.title,
      isPublic: recipe.isPublic,
      addInformation: recipe.addInformation || '',
      portion: recipe.servings || 1,
      imageUrl: recipe.imageUrl || '',
      category: recipe.category,
      difficulty: recipe.difficulty
    });

    // Time Values
    this.recipeForm.patchValue({
      preparation: {
        workTime: {
          hours: Math.floor((recipe.workTimeInMinutes || 0) / 60),
          minutes: (recipe.workTimeInMinutes || 0) % 60
        },
        cookTime: {
          hours: Math.floor((recipe.cookTimeInMinutes || 0) / 60),
          minutes: (recipe.cookTimeInMinutes || 0) % 60
        },
        waitTime: {
          hours: Math.floor((recipe.waitingTimeInMinutes || 0) / 60),
          minutes: (recipe.waitingTimeInMinutes || 0) % 60
        },
        restTime: {
          days: Math.floor((recipe.restTimeInMinutes || 0) / 1440),
          hours: Math.floor(((recipe.restTimeInMinutes || 0) % 1440) / 60),
          minutes: (recipe.restTimeInMinutes || 0) % 60
        }
      }
    });

    // Ingredients
    while (this.ingredients.length) {
      this.ingredients.removeAt(0);
    }

    if (recipe.ingredients?.length) {
      recipe.ingredients.forEach((ing: any) => {
        this.ingredients.push(this.fb.group({
          amount: [ing.quantity || 0],
          unit: [ing.unit || ''],
          name: [ing.name || '', Validators.required]
        }));
      });
    } else {
      this.addIngredient();
    }

    // Instructions
    while (this.instructions.length) {
      this.instructions.removeAt(0);
    }

    if (recipe.instructions?.length) {
      recipe.instructions.forEach((inst: any) => {
        this.instructions.push(this.fb.group({
          stepNumber: [inst.stepNumber],
          text: [inst.text || '', Validators.required]
        }));
      });
    } else {
      this.addInstructionStep();
    }

    // Category
    if (recipe.category) {
      const idx = this.categories.findIndex(c => c.name === recipe.category);
      if (idx !== -1) {
        this.categories[idx].selected = true;
      }
    }
  }
}
