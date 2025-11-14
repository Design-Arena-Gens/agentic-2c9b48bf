'use client';

import { Clock, Users, ChefHat, Award, Globe } from 'lucide-react';
import { Recipe } from '../types';

interface RecipeDetailsProps {
  recipe: Recipe;
}

export default function RecipeDetails({ recipe }: RecipeDetailsProps) {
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
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-orange-600';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
      <div className="text-center mb-6">
        <div className="text-7xl mb-4">{recipe.image}</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">{recipe.title}</h2>
        <p className="text-gray-600 flex items-center justify-center gap-2">
          <Globe size={16} />
          {recipe.cuisine}
        </p>
      </div>

      {/* Match Score */}
      <div className="mb-6 p-4 bg-gradient-to-r from-primary-50 to-pink-50 rounded-xl border-2 border-primary-200">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Match Score</span>
          <div className={`flex items-center gap-2 text-2xl font-bold ${getMatchScoreColor(recipe.matchScore || 0)}`}>
            <Award size={24} />
            {recipe.matchScore}%
          </div>
        </div>
        <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary-500 to-pink-500 transition-all duration-500"
            style={{ width: `${recipe.matchScore}%` }}
          />
        </div>
      </div>

      {/* Recipe Info */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-xl">
          <Clock className="mx-auto mb-1 text-blue-600" size={20} />
          <div className="text-xs text-gray-600">Time</div>
          <div className="font-semibold text-gray-800">{recipe.cookingTime}m</div>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-xl">
          <Users className="mx-auto mb-1 text-purple-600" size={20} />
          <div className="text-xs text-gray-600">Serves</div>
          <div className="font-semibold text-gray-800">{recipe.servings}</div>
        </div>
        <div className={`text-center p-3 rounded-xl ${getDifficultyColor(recipe.difficulty)}`}>
          <ChefHat className="mx-auto mb-1" size={20} />
          <div className="text-xs">Difficulty</div>
          <div className="font-semibold capitalize">{recipe.difficulty}</div>
        </div>
      </div>

      {/* Dietary Info */}
      {recipe.dietary.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Dietary</h3>
          <div className="flex flex-wrap gap-2">
            {recipe.dietary.map((diet, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
              >
                {diet}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Ingredients */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-3">Ingredients</h3>
        <ul className="space-y-2">
          {recipe.ingredients.map((ingredient, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-sm text-gray-700"
            >
              <span className="text-primary-500 mt-1">•</span>
              <span className="capitalize">{ingredient}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Instructions */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-3">Instructions</h3>
        <ol className="space-y-3">
          {recipe.instructions.map((instruction, idx) => (
            <li key={idx} className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                {idx + 1}
              </span>
              <span className="text-sm text-gray-700 pt-0.5">{instruction}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
