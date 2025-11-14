'use client';

import { useState, useRef, ChangeEvent } from 'react';
import { X, Upload, Search, AlertCircle } from 'lucide-react';
import { Recipe, DietaryFilter } from '../types';
import recipesData from '../../data/recipes.json';

interface IngredientInputProps {
  selectedIngredients: string[];
  setSelectedIngredients: (ingredients: string[]) => void;
  setMatchedRecipes: (recipes: Recipe[]) => void;
  dietaryFilters: DietaryFilter[];
  setDietaryFilters: (filters: DietaryFilter[]) => void;
  maxCookingTime: number | null;
  setMaxCookingTime: (time: number | null) => void;
  difficulty: string | null;
  setDifficulty: (difficulty: string | null) => void;
}

const commonIngredients = [
  'tomato', 'onion', 'garlic', 'chicken', 'beef', 'rice', 'pasta',
  'cheese', 'egg', 'milk', 'butter', 'olive oil', 'salt', 'pepper',
  'flour', 'sugar', 'lemon', 'carrot', 'potato', 'broccoli', 'spinach',
  'mushroom', 'bell pepper', 'cucumber', 'avocado', 'lettuce', 'bread',
  'soy sauce', 'ginger', 'basil', 'cilantro', 'parsley', 'thyme'
];

export default function IngredientInput({
  selectedIngredients,
  setSelectedIngredients,
  setMatchedRecipes,
  dietaryFilters,
  setDietaryFilters,
  maxCookingTime,
  setMaxCookingTime,
  difficulty,
  setDifficulty,
}: IngredientInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setError('');

    if (value.length > 0) {
      const filtered = commonIngredients.filter(
        ing => ing.toLowerCase().includes(value.toLowerCase()) &&
        !selectedIngredients.includes(ing)
      );
      setSuggestions(filtered.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  };

  const addIngredient = (ingredient: string) => {
    if (!ingredient.trim()) {
      setError('Please enter an ingredient');
      return;
    }

    const normalized = ingredient.toLowerCase().trim();

    if (selectedIngredients.includes(normalized)) {
      setError('This ingredient is already added');
      return;
    }

    const newIngredients = [...selectedIngredients, normalized];
    setSelectedIngredients(newIngredients);
    setInputValue('');
    setSuggestions([]);
    generateRecipes(newIngredients, dietaryFilters, maxCookingTime, difficulty);
  };

  const removeIngredient = (ingredient: string) => {
    const newIngredients = selectedIngredients.filter(i => i !== ingredient);
    setSelectedIngredients(newIngredients);
    generateRecipes(newIngredients, dietaryFilters, maxCookingTime, difficulty);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageError('');
    setIsProcessingImage(true);

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setImageError('Please upload a valid image file');
      setIsProcessingImage(false);
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image size must be less than 5MB');
      setIsProcessingImage(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/detect-ingredients', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process image');
      }

      const data = await response.json();

      if (data.ingredients && data.ingredients.length > 0) {
        const newIngredients = [...selectedIngredients];
        data.ingredients.forEach((ing: string) => {
          if (!newIngredients.includes(ing.toLowerCase())) {
            newIngredients.push(ing.toLowerCase());
          }
        });
        setSelectedIngredients(newIngredients);
        generateRecipes(newIngredients, dietaryFilters, maxCookingTime, difficulty);
      } else {
        setImageError('No ingredients detected in the image');
      }
    } catch (err) {
      setImageError('Failed to process image. Please try again.');
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const toggleDietaryFilter = (filter: DietaryFilter) => {
    const newFilters = dietaryFilters.includes(filter)
      ? dietaryFilters.filter(f => f !== filter)
      : [...dietaryFilters, filter];
    setDietaryFilters(newFilters);
    generateRecipes(selectedIngredients, newFilters, maxCookingTime, difficulty);
  };

  const handleCookingTimeChange = (time: string) => {
    const timeValue = time ? parseInt(time) : null;
    setMaxCookingTime(timeValue);
    generateRecipes(selectedIngredients, dietaryFilters, timeValue, difficulty);
  };

  const handleDifficultyChange = (diff: string) => {
    const diffValue = diff || null;
    setDifficulty(diffValue);
    generateRecipes(selectedIngredients, dietaryFilters, maxCookingTime, diffValue);
  };

  const generateRecipes = (
    ingredients: string[],
    filters: DietaryFilter[],
    maxTime: number | null,
    diff: string | null
  ) => {
    if (ingredients.length === 0) {
      setMatchedRecipes([]);
      return;
    }

    const recipes = recipesData as Recipe[];
    let filtered = recipes.filter(recipe => {
      // Dietary filters
      if (filters.length > 0) {
        if (!filters.every(filter => recipe.dietary.includes(filter))) {
          return false;
        }
      }

      // Cooking time filter
      if (maxTime && recipe.cookingTime > maxTime) {
        return false;
      }

      // Difficulty filter
      if (diff && recipe.difficulty !== diff) {
        return false;
      }

      return true;
    });

    // Calculate match scores
    const scoredRecipes = filtered.map(recipe => {
      const matchingIngredients = recipe.ingredients.filter(ing =>
        ingredients.some(userIng =>
          ing.toLowerCase().includes(userIng) ||
          userIng.includes(ing.toLowerCase())
        )
      );

      const matchScore = Math.round(
        (matchingIngredients.length / recipe.ingredients.length) * 100
      );

      return {
        ...recipe,
        matchScore,
      };
    });

    // Sort by match score
    const sorted = scoredRecipes
      .filter(r => r.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore);

    setMatchedRecipes(sorted);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Ingredients</h2>

      {/* Text Input */}
      <div className="relative mb-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={(e) => e.key === 'Enter' && addIngredient(inputValue)}
              placeholder="Type an ingredient..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:outline-none"
            />
            <Search className="absolute right-3 top-3.5 text-gray-400" size={20} />
          </div>
          <button
            onClick={() => addIngredient(inputValue)}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
          >
            Add
          </button>
        </div>

        {/* Autocomplete Suggestions */}
        {suggestions.length > 0 && (
          <div className="absolute z-10 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg">
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => addIngredient(suggestion)}
                className="w-full px-4 py-2 text-left hover:bg-primary-50 first:rounded-t-xl last:rounded-b-xl transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertCircle size={18} />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Image Upload */}
      <div className="mb-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
          id="image-upload"
        />
        <label
          htmlFor="image-upload"
          className={`flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors ${
            isProcessingImage ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Upload size={20} className="text-gray-500" />
          <span className="text-gray-600">
            {isProcessingImage ? 'Processing...' : 'Upload ingredient photo'}
          </span>
        </label>
      </div>

      {imageError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertCircle size={18} />
          <span className="text-sm">{imageError}</span>
        </div>
      )}

      {/* Selected Ingredients */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          Selected ({selectedIngredients.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {selectedIngredients.map((ingredient, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-100 text-primary-800 rounded-full text-sm font-medium"
            >
              {ingredient}
              <button
                onClick={() => removeIngredient(ingredient)}
                className="hover:bg-primary-200 rounded-full p-0.5 transition-colors"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4 pt-4 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700">Filters</h3>

        {/* Dietary Filters */}
        <div>
          <label className="text-xs text-gray-600 mb-2 block">Dietary Preferences</label>
          <div className="flex flex-wrap gap-2">
            {(['vegetarian', 'vegan', 'gluten-free'] as DietaryFilter[]).map(filter => (
              <button
                key={filter}
                onClick={() => toggleDietaryFilter(filter)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  dietaryFilters.includes(filter)
                    ? 'bg-green-100 text-green-800 border-2 border-green-500'
                    : 'bg-gray-100 text-gray-700 border-2 border-transparent hover:border-gray-300'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Cooking Time */}
        <div>
          <label className="text-xs text-gray-600 mb-2 block">Max Cooking Time</label>
          <select
            value={maxCookingTime || ''}
            onChange={(e) => handleCookingTimeChange(e.target.value)}
            className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:outline-none text-sm"
          >
            <option value="">Any</option>
            <option value="15">15 min</option>
            <option value="30">30 min</option>
            <option value="45">45 min</option>
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
          </select>
        </div>

        {/* Difficulty */}
        <div>
          <label className="text-xs text-gray-600 mb-2 block">Difficulty</label>
          <select
            value={difficulty || ''}
            onChange={(e) => handleDifficultyChange(e.target.value)}
            className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:outline-none text-sm"
          >
            <option value="">Any</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>
    </div>
  );
}
