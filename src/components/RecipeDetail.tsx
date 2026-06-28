import React from "react";
import { 
  X, Clock, Users, Flame, Globe, Check, Info, 
  HelpCircle, Sparkles, BookOpen, Utensils, Award, Calendar, Heart
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Recipe } from "../types";

interface RecipeDetailProps {
  recipe: Recipe;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (recipe: Recipe) => void;
  onAddToPlanner: (recipe: Recipe, day: string) => void;
}

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function RecipeDetail({
  recipe,
  onClose,
  isFavorite,
  onToggleFavorite,
  onAddToPlanner,
}: RecipeDetailProps) {
  
  const [showPlannerDropdown, setShowPlannerDropdown] = React.useState(false);
  const [planSuccessMsg, setPlanSuccessMsg] = React.useState("");

  const handleSelectDay = (day: string) => {
    onAddToPlanner(recipe, day);
    setShowPlannerDropdown(false);
    setPlanSuccessMsg(`Added to ${day}!`);
    setTimeout(() => setPlanSuccessMsg(""), 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#1A1A1A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      id="recipe-detail-overlay"
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.93, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="bg-[#F9F7F2] rounded-3xl w-full max-w-4xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col border border-[#1A1A1A]/10"
        onClick={(e) => e.stopPropagation()}
        id={`recipe-detail-container-${recipe.id}`}
      >
        {/* Header Hero Area in deep terracotta */}
        <div className="bg-[#C7522A] text-white p-6 md:p-8 relative shrink-0">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/35 rounded-full text-white cursor-pointer transition-colors"
            id="close-recipe-detail-btn"
          >
            <X className="w-5 h-5" />
          </motion.button>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/20 text-white font-bold text-[10px] tracking-wider uppercase rounded-full">
              <Globe className="w-3 h-3" />
              {recipe.originCountry} {recipe.originRegion ? `(${recipe.originRegion})` : ""}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/20 text-white font-bold text-[10px] tracking-wider uppercase rounded-full">
              <Award className="w-3 h-3" />
              {recipe.difficulty}
            </span>
          </div>

          <h2 className="text-2xl md:text-3.5xl font-serif italic font-bold leading-tight mb-1">
            {recipe.name}
          </h2>

          {recipe.originalName && recipe.originalName.toLowerCase() !== recipe.name.toLowerCase() && (
            <p className="text-amber-100 italic text-xs md:text-sm font-serif opacity-90 tracking-wider mb-4">
              Authentic Regional Pronunciation: {recipe.originalName}
            </p>
          )}

          {/* Quick Metrics Dashboard */}
          <div className="flex flex-wrap gap-4 md:gap-6 mt-4 pt-4 border-t border-white/10 text-[10px] font-bold uppercase tracking-widest">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-200" />
              <div>
                <p className="text-white/60 leading-none">PREP TIME</p>
                <p className="font-bold text-xs mt-1">{recipe.prepTime} mins</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 border-l border-white/10 pl-4 md:pl-6">
              <Clock className="w-4 h-4 text-amber-200" />
              <div>
                <p className="text-white/60 leading-none">COOK TIME</p>
                <p className="font-bold text-xs mt-1">{recipe.cookTime} mins</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 border-l border-white/10 pl-4 md:pl-6">
              <Users className="w-4 h-4 text-amber-200" />
              <div>
                <p className="text-white/60 leading-none">SERVINGS</p>
                <p className="font-bold text-xs mt-1">{recipe.servings} servings</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 border-l border-white/10 pl-4 md:pl-6">
              <Flame className="w-4 h-4 text-amber-200" />
              <div>
                <p className="text-white/60 leading-none">EST. CALORIES</p>
                <p className="font-bold text-xs mt-1">{recipe.nutritionalFacts.calories} kcal</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Main Content Area */}
        <div className="overflow-y-auto p-6 md:p-8 space-y-6 md:space-y-8 flex-1 bg-[#F9F7F2]">
          
          {/* Section: Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white border border-[#1A1A1A]/10 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Save to my cultural collection?</p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onToggleFavorite(recipe)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border cursor-pointer ${
                  isFavorite 
                    ? "bg-rose-50 border-rose-200 text-rose-600" 
                    : "bg-[#F9F7F2] border-[#1A1A1A]/10 text-stone-600 hover:bg-[#E8E4D9]"
                }`}
                id={`detail-favorite-btn-${recipe.id}`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-rose-600 text-rose-600" : ""}`} />
                {isFavorite ? "Saved to Library" : "Save to Library"}
              </motion.button>
            </div>

            <div className="relative">
              <div className="flex items-center gap-2">
                <AnimatePresence>
                  {planSuccessMsg && (
                    <motion.span 
                      initial={{ opacity: 0, scale: 0.9, x: 10 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="text-[10px] uppercase tracking-wider text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100"
                    >
                      {planSuccessMsg}
                    </motion.span>
                  )}
                </AnimatePresence>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowPlannerDropdown(!showPlannerDropdown)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#1A1A1A] hover:bg-[#C7522A] text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  id={`add-to-planner-btn-${recipe.id}`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Schedule Menu
                </motion.button>
              </div>

              <AnimatePresence>
                {showPlannerDropdown && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 5 }}
                    transition={{ type: "spring", duration: 0.25 }}
                    className="absolute right-0 bottom-full mb-2 w-48 bg-white border border-[#1A1A1A]/10 rounded-xl shadow-lg z-50 py-1.5"
                  >
                    <p className="px-3.5 py-1.5 text-[9px] font-bold text-stone-400 uppercase tracking-widest">Select a Day</p>
                    {DAYS_OF_WEEK.map((day) => (
                      <button
                        key={day}
                        onClick={() => handleSelectDay(day)}
                        className="w-full text-left px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-[#F9F7F2] transition-colors cursor-pointer"
                        id={`select-day-${day}`}
                      >
                        {day}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Section: Culture & History */}
          <div className="bg-[#E8E4D9] p-5 md:p-6 rounded-2xl border border-[#1A1A1A]/5 shadow-xs" id="culture-history-section">
            <h3 className="text-xs font-bold text-[#C7522A] uppercase tracking-[0.15em] mb-3 flex items-center gap-2 border-b border-[#1A1A1A]/5 pb-2">
              <BookOpen className="w-4 h-4 text-[#C7522A]" />
              The Food Story & Culinary Heritage
            </h3>
            <p className="text-stone-800 text-sm leading-relaxed font-serif italic text-justify">
              "{recipe.cultureAndHistory}"
            </p>
          </div>

          {/* Section: Ingredients Split */}
          <div className="grid md:grid-cols-2 gap-6" id="ingredients-section">
            {/* Matched from Pantry */}
            <div className="bg-white p-5 rounded-2xl border border-[#1A1A1A]/10 shadow-xs">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#C7522A] mb-3 flex items-center gap-1.5 border-b border-stone-50 pb-2">
                <Check className="w-3.5 h-3.5 text-[#C7522A] stroke-[3]" />
                From Your Pantry ({recipe.matchedIngredients.length})
              </h4>
              <ul className="space-y-2">
                {recipe.matchedIngredients.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs font-bold uppercase tracking-wider text-stone-700 bg-[#F9F7F2] p-2 rounded-lg">
                    <span className="w-1.5 h-1.5 bg-[#C7522A] rounded-full mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Extra needed */}
            <div className="bg-white p-5 rounded-2xl border border-[#1A1A1A]/10 shadow-xs">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-700 mb-3 flex items-center gap-1.5 border-b border-stone-100 pb-2">
                <Utensils className="w-3.5 h-3.5 text-stone-500" />
                Required Additions ({recipe.extraIngredients.length})
              </h4>
              <ul className="space-y-2">
                {recipe.extraIngredients.map((item, idx) => (
                  <li key={idx} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#F9F7F2]/50 border border-stone-100">
                    <div className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-stone-400 rounded-full mt-1.5 shrink-0" />
                      <div>
                        <span className="font-bold text-stone-800 text-[11px] uppercase tracking-wider">{item.name}</span>
                        {item.isPantryStaple && (
                          <span className="ml-1.5 px-1.5 py-0.5 bg-[#E8E4D9] text-[#1A1A1A]/60 rounded text-[8px] font-bold tracking-widest">STAPLE</span>
                        )}
                      </div>
                    </div>
                    <span className="text-stone-500 font-mono text-xs">{item.amount}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section: Preparation Steps */}
          <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#1A1A1A]/10 shadow-xs" id="instructions-section">
            <h3 className="text-xs font-bold text-[#C7522A] uppercase tracking-[0.15em] mb-4 flex items-center gap-2 border-b border-stone-100 pb-2">
              <Utensils className="w-4 h-4 text-[#C7522A]" />
              Step-by-Step Instructions
            </h3>
            <div className="space-y-4">
              {recipe.instructions.map((step, idx) => (
                <div key={idx} className="flex gap-4 items-start">
                  <span className="w-6 h-6 rounded-full bg-[#C7522A] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-stone-700 text-xs md:text-sm leading-relaxed pt-0.5">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Nutritional Dashboard */}
          <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#1A1A1A]/10 shadow-xs" id="nutrition-section">
            <h3 className="text-xs font-bold text-stone-700 uppercase tracking-[0.15em] mb-4 flex items-center gap-2 border-b border-stone-100 pb-2">
              <Flame className="w-4 h-4 text-[#C7522A]" />
              Nutritional Profile (Per Serving)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="bg-[#F9F7F2] border border-[#1A1A1A]/10 p-3 rounded-xl text-center">
                <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/40">Calories</span>
                <p className="text-base font-bold text-[#1A1A1A] mt-1">{recipe.nutritionalFacts.calories}</p>
                <span className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold">kcal</span>
              </div>
              <div className="bg-[#F9F7F2] border border-[#1A1A1A]/10 p-3 rounded-xl text-center">
                <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/40">Protein</span>
                <p className="text-base font-bold text-[#C7522A] mt-1">{recipe.nutritionalFacts.protein}</p>
                <span className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold">grams</span>
              </div>
              <div className="bg-[#F9F7F2] border border-[#1A1A1A]/10 p-3 rounded-xl text-center">
                <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/40">Carbs</span>
                <p className="text-base font-bold text-[#1A1A1A] mt-1">{recipe.nutritionalFacts.carbs}</p>
                <span className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold">grams</span>
              </div>
              <div className="bg-[#F9F7F2] border border-[#1A1A1A]/10 p-3 rounded-xl text-center">
                <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/40">Fat</span>
                <p className="text-base font-bold text-stone-700 mt-1">{recipe.nutritionalFacts.fat}</p>
                <span className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold">grams</span>
              </div>
              <div className="bg-[#F9F7F2] border border-[#1A1A1A]/10 p-3 rounded-xl text-center col-span-2 md:col-span-1">
                <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/40">Fiber</span>
                <p className="text-base font-bold text-stone-700 mt-1">{recipe.nutritionalFacts.fiber}</p>
                <span className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold">grams</span>
              </div>
            </div>
          </div>

          {/* Section: Chef Pro Tips & Food Trivia */}
          <div className="grid md:grid-cols-2 gap-6" id="tips-facts-section">
            {/* Pro-Tips */}
            <div className="bg-[#E8E4D9]/60 border border-[#1A1A1A]/10 p-5 rounded-2xl shadow-xs">
              <h4 className="text-xs font-bold text-[#C7522A] uppercase tracking-widest mb-3 flex items-center gap-1.5 border-b border-[#1A1A1A]/10 pb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#C7522A] fill-current" />
                Chef's Secrets & Pro-Tips
              </h4>
              <ul className="space-y-2.5">
                {recipe.proTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-stone-800">
                    <span className="w-1.5 h-1.5 bg-[#C7522A] rounded-full mt-1.5 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Fun Fact */}
            <div className="bg-[#F9F7F2] border border-[#1A1A1A]/10 p-5 rounded-2xl shadow-xs">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest mb-3 flex items-center gap-1.5 border-b border-[#1A1A1A]/10 pb-2">
                <Info className="w-3.5 h-3.5 text-stone-500" />
                Quirky Culinary Trivia
              </h4>
              <p className="text-xs text-stone-800 leading-relaxed font-serif italic bg-white/60 p-3 rounded-xl border border-[#1A1A1A]/5">
                "{recipe.funFoodFact}"
              </p>
            </div>
          </div>

        </div>

        {/* Footer info banner */}
        <div className="bg-stone-100 border-t border-stone-200 py-3.5 px-6 md:px-8 shrink-0 flex items-center justify-between text-[10px] text-stone-400 font-bold uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            Calculated culinary profiles.
          </span>
          <span className="font-mono">RECIPE SPEC: {recipe.id.toUpperCase()}</span>
        </div>

      </motion.div>
    </motion.div>
  );
}
