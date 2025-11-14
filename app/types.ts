export interface Recipe {
  id: number;
  title: string;
  ingredients: string[];
  instructions: string[];
  cookingTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  dietary: string[];
  cuisine: string;
  servings: number;
  image: string;
  matchScore?: number;
}

export type DietaryFilter = 'vegetarian' | 'vegan' | 'gluten-free';
