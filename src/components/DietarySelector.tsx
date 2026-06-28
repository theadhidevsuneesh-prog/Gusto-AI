import React from "react";
import { ShieldCheck, Globe, Check } from "lucide-react";
import { motion } from "motion/react";

interface DietarySelectorProps {
  dietaryRestrictions: string[];
  onChangeDietary: (restrictions: string[]) => void;
  cuisinePreference: string;
  onChangeCuisine: (cuisine: string) => void;
}

const DIETARY_OPTIONS = [
  { id: "vegetarian", label: "Vegetarian", desc: "No meat or fish" },
  { id: "vegan", label: "Vegan", desc: "Plant-based only" },
  { id: "gluten-free", label: "Gluten-Free", desc: "No wheat/barley/rye" },
  { id: "dairy-free", label: "Dairy-Free", desc: "No lactose/milk" },
  { id: "keto", label: "Keto", desc: "Low carb, high fat" },
  { id: "nut-free", label: "Nut-Free", desc: "Safe for nut allergies" },
  { id: "halal", label: "Halal", desc: "Halal certified" },
  { id: "kosher", label: "Kosher", desc: "Kosher compliant" },
];

const CUISINES = [
  { id: "", label: "🌍 All / Global Cuisine" },
  { id: "asian", label: "🥢 Asian (East/Southeast)" },
  { id: "indian", label: "🌶️ Indian & South Asian" },
  { id: "mediterranean", label: "🌿 Mediterranean & Italian" },
  { id: "latin-american", label: "🌮 Latin American & Mexican" },
  { id: "middle-eastern", label: "🥙 Middle Eastern" },
  { id: "european", label: "🥖 European (French, Spanish, etc)" },
  { id: "african", label: "🍲 African (North, West, East)" },
];

export default function DietarySelector({
  dietaryRestrictions,
  onChangeDietary,
  cuisinePreference,
  onChangeCuisine,
}: DietarySelectorProps) {
  
  const toggleRestriction = (id: string) => {
    if (dietaryRestrictions.includes(id)) {
      onChangeDietary(dietaryRestrictions.filter((r) => r !== id));
    } else {
      onChangeDietary([...dietaryRestrictions, id]);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#1A1A1A]/10 shadow-xs" id="dietary-selector">
      <h2 className="text-lg font-serif font-bold text-[#C7522A] flex items-center gap-2 mb-1">
        <ShieldCheck className="w-4 h-4 text-[#C7522A]" />
        2. Preferences & Diets
      </h2>
      <p className="text-stone-500 text-[11px] uppercase tracking-wider font-semibold mb-5">Filter by food requirements</p>

      {/* Dietary Restrictions section */}
      <div className="mb-6">
        <h3 className="text-[10px] font-bold text-[#1A1A1A]/40 uppercase tracking-[0.15em] mb-3">Dietary Needs</h3>
        <div className="grid grid-cols-2 gap-2">
          {DIETARY_OPTIONS.map((opt) => {
            const isChecked = dietaryRestrictions.includes(opt.id);
            return (
              <motion.button
                key={opt.id}
                whileHover={{ scale: 1.02, y: -0.5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleRestriction(opt.id)}
                className={`flex items-start gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isChecked
                    ? "bg-[#F9F7F2] border-[#C7522A]/45 text-[#C7522A]"
                    : "bg-[#F9F7F2]/40 border-[#1A1A1A]/10 text-stone-700 hover:bg-[#F9F7F2]"
                }`}
                id={`dietary-opt-${opt.id}`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded mt-0.5 border flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? "bg-[#C7522A] border-[#C7522A] text-white"
                      : "border-stone-300 bg-white"
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <div>
                  <p className="font-bold text-[10px] uppercase tracking-wider leading-none">{opt.label}</p>
                  <p className="text-[9px] text-stone-400 mt-1 leading-none font-medium">{opt.desc}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Cuisine Preferences section */}
      <div>
        <h3 className="text-[10px] font-bold text-[#1A1A1A]/40 uppercase tracking-[0.15em] mb-3 flex items-center gap-1">
          <Globe className="w-3 h-3 text-stone-400" />
          Cuisine Origin
        </h3>
        <div className="space-y-1.5">
          {CUISINES.map((cuis) => {
            const isSelected = cuisinePreference === cuis.id;
            return (
              <motion.button
                key={cuis.id}
                whileHover={{ scale: 1.01, x: 2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onChangeCuisine(cuis.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                  isSelected
                    ? "bg-[#1A1A1A] border-[#1A1A1A] text-white font-bold shadow-xs"
                    : "bg-[#F9F7F2]/40 border-[#1A1A1A]/10 text-stone-700 hover:bg-[#F9F7F2]"
                }`}
                id={`cuisine-opt-${cuis.id || "global"}`}
              >
                <span>{cuis.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
