import React, { useState } from "react";
import { Plus, X, Search, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface IngredientSelectorProps {
  selectedIngredients: string[];
  onChange: (ingredients: string[]) => void;
}

const CATEGORIES = [
  {
    name: "Proteins & Pulses",
    items: ["Chicken", "Beef", "Pork", "Salmon", "Tofu", "Eggs", "Chickpeas", "Lentils", "Shrimp"],
    color: "bg-[#E8E4D9] border-[#1A1A1A]/10 text-[#1A1A1A] hover:bg-[#1A1A1A]/5",
  },
  {
    name: "Vegetables & Aromatics",
    items: ["Tomato", "Onion", "Garlic", "Spinach", "Potato", "Carrot", "Bell Pepper", "Broccoli", "Ginger", "Chili", "Mushroom", "Zucchini"],
    color: "bg-[#E8E4D9] border-[#1A1A1A]/10 text-[#1A1A1A] hover:bg-[#1A1A1A]/5",
  },
  {
    name: "Grains & Liquids",
    items: ["Rice", "Pasta", "Flour", "Bread", "Oats", "Soy Sauce", "Coconut Milk", "Lemon", "Lime", "Honey"],
    color: "bg-[#E8E4D9] border-[#1A1A1A]/10 text-[#1A1A1A] hover:bg-[#1A1A1A]/5",
  },
  {
    name: "Dairy & Cheese",
    items: ["Cheese", "Milk", "Yogurt", "Butter", "Heavy Cream", "Parmesan"],
    color: "bg-[#E8E4D9] border-[#1A1A1A]/10 text-[#1A1A1A] hover:bg-[#1A1A1A]/5",
  },
];

export default function IngredientSelector({ selectedIngredients, onChange }: IngredientSelectorProps) {
  const [inputValue, setInputValue] = useState("");

  const handleAdd = (ingredient: string) => {
    const clean = ingredient.trim();
    if (!clean) return;
    
    // Check for duplicate (case-insensitive)
    const exists = selectedIngredients.some(
      (item) => item.toLowerCase() === clean.toLowerCase()
    );
    
    if (!exists) {
      onChange([...selectedIngredients, clean]);
    }
    setInputValue("");
  };

  const handleRemove = (indexToRemove: number) => {
    onChange(selectedIngredients.filter((_, index) => index !== indexToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd(inputValue);
    }
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#1A1A1A]/10 shadow-xs" id="ingredient-selector">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-serif font-bold text-[#C7522A] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C7522A]" />
            1. What's in your pantry?
          </h2>
          <p className="text-stone-500 text-[11px] uppercase tracking-wider font-semibold mt-0.5">Select or enter ingredients</p>
        </div>
        {selectedIngredients.length > 0 && (
          <button
            onClick={clearAll}
            className="text-xs font-bold text-[#1A1A1A]/40 hover:text-[#C7522A] uppercase tracking-widest transition-colors cursor-pointer"
            id="clear-ingredients-btn"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Input container */}
      <div className="relative flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 w-4 h-4" />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add tomato, chicken, chickpea..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-xl text-[#1A1A1A] text-xs font-medium focus:outline-none focus:border-[#C7522A] focus:ring-1 focus:ring-[#C7522A]/20 transition-all placeholder:text-stone-400"
            id="ingredient-search-input"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleAdd(inputValue)}
          className="px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#C7522A] text-white rounded-xl font-bold uppercase tracking-wider text-xs transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
          id="add-ingredient-btn"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </motion.button>
      </div>

      {/* Selected ingredients list */}
      {selectedIngredients.length > 0 ? (
        <div className="mb-6">
          <p className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.15em] mb-2">My Current Pantry</p>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 bg-[#F9F7F2] rounded-xl border border-dashed border-[#1A1A1A]/10">
            <AnimatePresence>
              {selectedIngredients.map((ingredient, idx) => (
                <motion.span
                  key={ingredient + "-" + idx}
                  initial={{ opacity: 0, scale: 0.8, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -5 }}
                  transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C7522A] text-white font-bold text-[10px] uppercase rounded-full shadow-xs"
                  id={`selected-ingredient-${idx}`}
                >
                  {ingredient}
                  <button
                    onClick={() => handleRemove(idx)}
                    className="p-0.5 hover:bg-black/10 rounded-full text-white/80 hover:text-white transition-colors cursor-pointer"
                    aria-label={`Remove ${ingredient}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 text-center rounded-xl border border-dashed border-[#1A1A1A]/10 bg-[#F9F7F2]">
          <p className="text-stone-400 text-xs italic">Your pantry is empty. Choose ingredients below to start!</p>
        </div>
      )}

      {/* Suggested ingredients by category */}
      <div className="space-y-4">
        {CATEGORIES.map((cat, catIdx) => (
          <div key={catIdx}>
            <h4 className="text-[10px] font-bold text-[#1A1A1A]/40 uppercase tracking-[0.15em] mb-2">{cat.name}</h4>
            <div className="flex flex-wrap gap-1.5">
              {cat.items.map((item, itemIdx) => {
                const isSelected = selectedIngredients.some(
                  (selected) => selected.toLowerCase() === item.toLowerCase()
                );
                return (
                  <motion.button
                    key={itemIdx}
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      if (isSelected) {
                        const idx = selectedIngredients.findIndex(
                          (selected) => selected.toLowerCase() === item.toLowerCase()
                        );
                        if (idx !== -1) handleRemove(idx);
                      } else {
                        handleAdd(item);
                      }
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                      isSelected
                        ? "bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-xs scale-95"
                        : `${cat.color}`
                    }`}
                    id={`suggested-ingredient-${cat.name.replace(/\s+/g, "-")}-${item.toLowerCase()}`}
                  >
                    {!isSelected && <Plus className="w-2.5 h-2.5 opacity-60" />}
                    {item}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
