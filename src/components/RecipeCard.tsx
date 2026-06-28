import React from "react";
import { Clock, Award, Globe, Heart, CheckCircle2, ChevronRight } from "lucide-react";
import { Recipe } from "../types";

interface RecipeCardProps {
  recipe: Recipe;
  onSelect: (recipe: Recipe) => void;
  isFavorite: boolean;
  onToggleFavorite: (recipe: Recipe) => void;
  selectedPantry: string[];
}

export default function RecipeCard({
  recipe,
  onSelect,
  isFavorite,
  onToggleFavorite,
  selectedPantry,
}: RecipeCardProps) {
  
  // Calculate matched ingredients count
  const matchCount = recipe.matchedIngredients.length;
  const totalIngredientsInRecipe = recipe.matchedIngredients.length + recipe.extraIngredients.length;
  
  // Percent of recipe's ingredients that are in the user's pantry
  const pantryPercentage = totalIngredientsInRecipe > 0 
    ? Math.round((matchCount / totalIngredientsInRecipe) * 100) 
    : 0;

  return (
    <div 
      className="bg-white border border-[#1A1A1A]/10 rounded-2xl overflow-hidden hover:border-[#C7522A] hover:shadow-md transition-all flex flex-col group h-full relative"
      id={`recipe-card-${recipe.id}`}
    >
      {/* Decorative Food Icon background for Artistic Flair */}
      <div className="absolute top-4 left-4 text-2xl opacity-20 group-hover:scale-110 transition-transform select-none pointer-events-none">
        {recipe.originCountry.toLowerCase().includes("mexic") ? "🌮" : 
         recipe.originCountry.toLowerCase().includes("maroc") || recipe.originCountry.toLowerCase().includes("moroc") ? "🥘" :
         recipe.originCountry.toLowerCase().includes("indi") ? "🍛" : 
         recipe.originCountry.toLowerCase().includes("singap") || recipe.originCountry.toLowerCase().includes("china") || recipe.originCountry.toLowerCase().includes("japan") ? "🥢" : "🍲"}
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between pt-12">
        <div>
          <div className="flex justify-between items-start gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F9F7F2] border border-[#1A1A1A]/10 text-[#C7522A] font-bold text-[9px] uppercase tracking-widest rounded-lg">
              <Globe className="w-2.5 h-2.5" />
              {recipe.originCountry} {recipe.originRegion ? `• ${recipe.originRegion}` : ""}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-[#C7522A] uppercase tracking-wider">
                {pantryPercentage}% Match
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(recipe);
                }}
                className={`p-1.5 rounded-full border transition-all cursor-pointer ${
                  isFavorite 
                    ? "bg-rose-50 border-rose-200 text-rose-500 hover:bg-rose-100" 
                    : "bg-[#F9F7F2] border-[#1A1A1A]/10 text-stone-400 hover:text-stone-600 hover:bg-stone-100"
                }`}
                title={isFavorite ? "Remove from Favorites" : "Save to Favorites"}
                id={`favorite-btn-${recipe.id}`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-rose-500" : ""}`} />
              </button>
            </div>
          </div>

          <h3 className="text-xl font-serif italic font-bold text-[#1A1A1A] leading-tight group-hover:text-[#C7522A] transition-colors mb-1 pt-1">
            {recipe.name}
          </h3>
          
          {recipe.originalName && recipe.originalName.toLowerCase() !== recipe.name.toLowerCase() && (
            <p className="text-[10px] font-bold tracking-wider uppercase text-stone-400 italic mb-3">
              "{recipe.originalName}"
            </p>
          )}

          <p className="text-stone-500 text-xs leading-relaxed line-clamp-3 mb-4">
            {recipe.description}
          </p>
        </div>

        {/* Cooking & Historical Metrics Area */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-dashed border-[#1A1A1A]/10 text-center bg-[#F9F7F2]/50 rounded-xl px-2">
            <div className="flex flex-col items-center justify-center">
              <span className="text-stone-400 text-[9px] uppercase font-bold tracking-wider flex items-center gap-0.5">
                <Clock className="w-2.5 h-2.5 text-stone-400" />
                Time
              </span>
              <span className="text-[#1A1A1A] font-bold text-xs mt-0.5">
                {recipe.prepTime + recipe.cookTime}m
              </span>
            </div>
            <div className="flex flex-col items-center justify-center border-x border-[#1A1A1A]/10">
              <span className="text-stone-400 text-[9px] uppercase font-bold tracking-wider flex items-center gap-0.5">
                <Award className="w-2.5 h-2.5 text-stone-400" />
                Level
              </span>
              <span className="text-[#1A1A1A] font-bold text-xs mt-0.5">
                {recipe.difficulty}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-stone-400 text-[9px] uppercase font-bold tracking-wider">
                Calories
              </span>
              <span className="text-[#1A1A1A] font-bold text-xs mt-0.5">
                {recipe.nutritionalFacts.calories}
              </span>
            </div>
          </div>

          {/* Matches bar */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-stone-500">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C7522A]" />
                {matchCount} pantry matches
              </span>
              <span className="text-[#C7522A]">
                {matchCount}/{totalIngredientsInRecipe} ingredients
              </span>
            </div>
            <div className="w-full bg-[#E8E4D9] rounded-full h-1 overflow-hidden">
              <div 
                className="bg-[#C7522A] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(pantryPercentage, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Button footer */}
      <button
        onClick={() => onSelect(recipe)}
        className="w-full bg-[#1A1A1A] group-hover:bg-[#C7522A] py-3 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white transition-all cursor-pointer"
        id={`view-recipe-btn-${recipe.id}`}
      >
        View Cultural Recipe Steps
        <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
}
