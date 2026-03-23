import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Recipe, Category, RecipeStep } from '../models/recipe.model';
import { ActivatedRoute, Router,RouterModule  } from '@angular/router';  
import { RecipeService } from '../services/recipe.service';
@Component({
  selector: 'app-recipe-editor',
  standalone: true,
  templateUrl: './recipe-editor.html',
  styleUrls: ['./recipe-editor.css'],
  imports: [CommonModule, ReactiveFormsModule,RouterModule ]
})
export class RecipeEditor implements OnInit {
  @ViewChild('imageInput') imageInput!: ElementRef;
  
  currentStep = 1;
  recipeForm!: FormGroup;
  isEditMode = false;
  recipeId: string | null = null;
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

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,        // <-- Neu
    private router: Router,   
    private recipeService: RecipeService

  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.addIngredient();

     this.recipeId = this.route.snapshot.paramMap.get('id');
     this.isEditMode = !!this.recipeId;
     
    if (this.isEditMode) {
      this.loadRecipeForEditing();
    } else {
      this.initializeCategories();
    }
  }

  private initializeForm(): void {
    this.recipeForm = this.fb.group({
      name: ['', Validators.required],
      additionalInfo: [''],
      portions: [0, [Validators.required, Validators.min(1)]],
      ingredients: this.fb.array([]),
      preparation: this.fb.group({
        workTime: this.fb.group({
          hours: [0],
          minutes: [0]
        }),
        cookTime: this.fb.group({
          hours: [0],
          minutes: [0]
        }),
        restTime: this.fb.group({
          days: [0],
          hours: [0],
          minutes: [0]
        }),
        waitTime: this.fb.group({
          hours: [0],
          minutes: [0]
        }),
        instructions: ['', Validators.required]
      }),
  
      image: ['']
    });
  }

  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  addIngredient(): void {
    const ingredientForm = this.fb.group({
      amount: [''],
      unit: [''],
      name: ['']
    });
    this.ingredients.push(ingredientForm);
  }

  removeIngredient(index: number): void {
    this.ingredients.removeAt(index);
  }


  hasValidIngredients(): boolean {
    return this.ingredients.controls.some(control => 
      control.get('name')?.value && control.get('name')?.value.trim() !== ''
    );
  }

  hasInvalidWorkTime(): boolean {
    const workTime = this.recipeForm.get('preparation.workTime')?.value;
    return !workTime?.hours && !workTime?.minutes;
  }

  nextStep(): void {
    if (this.currentStep < 5) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  saveDraft(): void {
    const draftRecipe = {
      ...this.recipeForm.value,
      status: 'draft'
    };
    localStorage.setItem('recipeDraft', JSON.stringify(draftRecipe));
    console.log('Draft saved:', draftRecipe);
    alert('Draft has been saved!');
  }

  submitRecipe(): void {
    if (this.recipeForm.valid) {
      const finalRecipe = {
        ...this.recipeForm.value,
        status: 'submitted'
      };
      console.log('Recipe submitted:', finalRecipe);
      alert('Recipe has been successfully submitted!');
    } else {
      alert('Please fill in all required fields!');
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.recipeForm.patchValue({ image: e.target.result });
        };
        reader.readAsDataURL(file);
      } else {
        alert('Please select only JPG files!');
      }
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.recipeForm.patchValue({ image: e.target.result });
        };
        reader.readAsDataURL(file);
      } else {
        alert('Please select only JPG files!');
      }
    }
  }

  triggerFileInput(): void {
    this.imageInput.nativeElement.click();
  }

  toggleCategory(index: number, event: any): void {
  // Category im Array aktualisieren
  this.categories[index].selected = event.target.checked;
  
  // Auch im FormArray aktualisieren (optional)
  const categoriesArray = this.recipeForm.get('categories') as FormArray;
  if (categoriesArray && categoriesArray.at(index)) {
    categoriesArray.at(index).setValue(event.target.checked);
  }
}

hasSelectedCategories(): boolean {
  return this.categories.some(c => c.selected);
}

private loadRecipeForEditing(): void {
    this.recipeService.getRecipeById(Number(this.recipeId!)).subscribe({
      next: (recipe) => {
        this.patchFormWithRecipe(recipe);
      },
      error: (err) => {
        console.error('Error loading recipe:', err);
        alert('Error loading recipe for editing');
        this.router.navigate(['/recipes']);
      }
    });
  }

  private patchFormWithRecipe(recipe: Recipe): void {
    // Basis-Informationen
    this.recipeForm.patchValue({
      name: recipe.name,
      additionalInfo: recipe.additionalInfo,
      portions: recipe.portions,
      preparation: recipe.preparation,
      image: recipe.image
    });

    // Zutaten löschen und neu befüllen
    while (this.ingredients.length) {
      this.ingredients.removeAt(0);
    }
    
    recipe.ingredients.forEach(ingredient => {
      this.ingredients.push(this.fb.group({
        amount: [ingredient.amount],
        unit: [ingredient.unit],
        name: [ingredient.name]
      }));
    });

    // Kategorien initialisieren und auswählen
    this.initializeCategoriesWithSelection(recipe.categories);
  }

  private initializeCategoriesWithSelection(selectedCategories: Category[]): void {
    const categoryControls = this.categories.map(category => {
      const isSelected = selectedCategories.some(sc => sc.id === category.id);
      return this.fb.control(isSelected);
    });
    this.recipeForm.setControl('categories', this.fb.array(categoryControls));
  }
  private initializeCategories(): void {
    const categoryControls = this.categories.map(() => 
      this.fb.control(false)
    );
    this.recipeForm.setControl('categories', this.fb.array(categoryControls));
}


}