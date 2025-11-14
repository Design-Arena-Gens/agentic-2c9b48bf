'use client';

import { Clock, ChefHat, Award } from 'lucide-react';
import { Recipe } from '../types';

interface RecipeListProps {
  recipes: Recipe[];
  selectedIngredients: string[];
  onSelectRecipe: (recipe: Recipe) => void;
  selectedRecipe: Recipe | null;
}

export default function RecipeList({
  recipes,
  selectedIngredients,
  onSelectRecipe,
  selectedRecipe,
}: RecipeListProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-600 bg-green-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'hard':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 50) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-orange-600 bg-orange-50 border-orange-200';
  };

  if (selectedIngredients.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          Start Adding Ingredients
        </h3>
        <p className="text-gray-500">
          Add ingredients to discover matching recipes
        </p>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-6xl mb-4">😕</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No Recipes Found
        </h3>
        <p className="text-gray-500">
          Try adjusting your filters or adding different ingredients
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Matched Recipes ({recipes.length})
      </h2>

      <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
        {recipes.map((recipe) => (
          <button
            key={recipe.id}
            onClick={() => onSelectRecipe(recipe)}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all hover:shadow-md ${
              selectedRecipe?.id === recipe.id
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-primary-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="text-4xl">{recipe.image}</div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-800 line-clamp-2">
                    {recipe.title}
                  </h3>
                  <div
                    className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold border-2 shrink-0 ${getMatchScoreColor(
                      recipe.matchScore || 0
                    )}`}
                  >
                    <Award size={14} />
                    {recipe.matchScore}%
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mb-2">
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    <span>{recipe.cookingTime} min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ChefHat size={14} />
                    <span className={`px-2 py-0.5 rounded-full ${getDifficultyColor(recipe.difficulty)}`}>
                      {recipe.difficulty}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {recipe.dietary.map((diet, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full"
                    >
                      {diet}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
