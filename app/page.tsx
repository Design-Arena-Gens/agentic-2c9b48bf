'use client';

import { useState } from 'react';
import IngredientInput from './components/IngredientInput';
import RecipeList from './components/RecipeList';
import RecipeDetails from './components/RecipeDetails';
import { Recipe, DietaryFilter } from './types';

export default function Home() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [matchedRecipes, setMatchedRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [dietaryFilters, setDietaryFilters] = useState<DietaryFilter[]>([]);
  const [maxCookingTime, setMaxCookingTime] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-primary-700 mb-3">
            🍳 Smart Recipe Generator
          </h1>
          <p className="text-lg text-gray-600">
            Discover delicious recipes based on your available ingredients
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <IngredientInput
              selectedIngredients={selectedIngredients}
              setSelectedIngredients={setSelectedIngredients}
              setMatchedRecipes={setMatchedRecipes}
              dietaryFilters={dietaryFilters}
              setDietaryFilters={setDietaryFilters}
              maxCookingTime={maxCookingTime}
              setMaxCookingTime={setMaxCookingTime}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
            />
          </div>

          <div className="lg:col-span-1">
            <RecipeList
              recipes={matchedRecipes}
              selectedIngredients={selectedIngredients}
              onSelectRecipe={setSelectedRecipe}
              selectedRecipe={selectedRecipe}
            />
          </div>

          <div className="lg:col-span-1">
            {selectedRecipe && (
              <RecipeDetails recipe={selectedRecipe} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
