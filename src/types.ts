export interface ExtraIngredient {
  name: string;
  amount: string;
  isPantryStaple: boolean;
}

export interface NutritionalFacts {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
}

export interface Recipe {
  id: string;
  name: string;
  originalName: string;
  originCountry: string;
  originRegion?: string;
  cultureAndHistory: string;
  description: string;
  prepTime: number;
  cookTime: number;
  difficulty: "Easy" | "Medium" | "Hard" | string;
  servings: number;
  matchedIngredients: string[];
  extraIngredients: ExtraIngredient[];
  instructions: string[];
  nutritionalFacts: NutritionalFacts;
  proTips: string[];
  funFoodFact: string;
}

export interface MealPlan {
  [day: string]: Recipe[];
}

export interface GlobalDish {
  name: string;
  origin: string;
  description: string;
}
