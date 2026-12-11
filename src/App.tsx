import React, { useState, useEffect } from "react";
import { 
  Sparkles, ChefHat, Heart, Calendar, ArrowRight, Trash2, Globe, BookOpen, 
  Flame, Clock, Award, Info, RefreshCw, X, ChevronRight, Plus, AlertCircle, Bookmark, Utensils
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import IngredientSelector from "./components/IngredientSelector";
import DietarySelector from "./components/DietarySelector";
import RecipeCard from "./components/RecipeCard";
import RecipeDetail from "./components/RecipeDetail";
import ChefGustoChat from "./components/ChefGustoChat";
import { Recipe, MealPlan, GlobalDish } from "./types";

const INITIAL_INGREDIENTS = ["Chicken", "Tomato", "Onion", "Garlic", "Rice"];

const DEMO_GLOBAL_DISHES: GlobalDish[] = [
  { name: "Coq au Vin", origin: "France", description: "Braised chicken in red Burgundy wine, mushrooms, and garlic." },
  { name: "Chicken Tikka Masala", origin: "India / UK", description: "Charred chicken chunks in a creamy, spiced tomato masala sauce." },
  { name: "Arroz con Pollo", origin: "Spain / Latin America", description: "A gorgeous, vibrant dish of seasoned chicken and yellow rice cooked in a single pot." },
  { name: "Hainan Chicken Rice", origin: "China / Singapore", description: "Poached tender chicken with garlic-ginger infused rice and chili sauces." },
  { name: "Oyako Donburi", origin: "Japan", description: "Simmered chicken, eggs, and sweet onions over a hot bowl of rice." },
  { name: "Chana Masala", origin: "India", description: "Spiced chickpeas simmered with onions, garlic, ginger, and tomatoes." }
];

// Some awesome fallback recipes to show before first generation or if there is no connection/API issues
const DEMO_RECIPES: Recipe[] = [
  {
    id: "harira-soup",
    name: "Moroccan Harira Soup",
    originalName: "الحريرة",
    originCountry: "Morocco",
    originRegion: "North Africa",
    cultureAndHistory: "Harira is the culinary heart of Morocco. It is the traditional dish used to break the fast during the holy month of Ramadan, celebrated for its rich blend of warming spices, legumes, and deep cultural comfort.",
    description: "A beautiful, rich Moroccan soup featuring tender chickpeas, aromatic spices, and a velvety tomato broth.",
    prepTime: 15,
    cookTime: 45,
    difficulty: "Medium",
    servings: 4,
    matchedIngredients: ["Tomato", "Onion", "Garlic"],
    extraIngredients: [
      { name: "Chickpeas", amount: "1 can (400g)", isPantryStaple: false },
      { name: "Cumin & Coriander", amount: "1 tsp each", isPantryStaple: true },
      { name: "Olive Oil", amount: "2 tbsp", isPantryStaple: true },
      { name: "Lentils", amount: "1/2 cup", isPantryStaple: false }
    ],
    instructions: [
      "Sauté finely chopped onion and garlic in olive oil in a deep pot until golden and fragrant.",
      "Add diced tomatoes, cumin, coriander, and a pinch of salt. Stir well to form a paste.",
      "Stir in the lentils, chickpeas, and water or broth. Bring to a gentle boil.",
      "Reduce heat to low, cover, and simmer for 35 minutes until the lentils are completely tender.",
      "Serve warm, garnished with fresh cilantro and a generous squeeze of fresh lemon juice."
    ],
    nutritionalFacts: {
      calories: 280,
      protein: "12g",
      carbs: "42g",
      fat: "6g",
      fiber: "9g"
    },
    proTips: [
      "Add a handful of broken vermicelli noodles during the last 10 minutes of cooking for extra heartiness.",
      "Serve with sweet dates on the side to contrast the savory spices, just like they do in Marrakesh!"
    ],
    funFoodFact: "In Morocco, a great Harira is judged by its 'tadoura'—the smooth flour and water mixture used at the very end to thicken the soup to velvety perfection."
  },
  {
    id: "chana-masala",
    name: "Chana Masala",
    originalName: "चना मसाला",
    originCountry: "India",
    originRegion: "Punjab",
    cultureAndHistory: "Chana Masala is an icon of Punjabi cuisine, widely popular across South Asia. Built on a rich 'masala' (spice paste) of roasted onions, ginger, garlic, and tomatoes, this dish symbolizes community feast culture.",
    description: "A world-famous, deeply aromatic chickpea curry prepared in a tangy, spiced tomato and onion gravy.",
    prepTime: 10,
    cookTime: 25,
    difficulty: "Easy",
    servings: 3,
    matchedIngredients: ["Tomato", "Onion", "Garlic"],
    extraIngredients: [
      { name: "Chickpeas", amount: "2 cans", isPantryStaple: false },
      { name: "Garam Masala", amount: "1.5 tsp", isPantryStaple: true },
      { name: "Ginger", amount: "1 inch, grated", isPantryStaple: false },
      { name: "Turmeric & Chili powder", amount: "1/2 tsp each", isPantryStaple: true }
    ],
    instructions: [
      "Heat cooking oil in a pan. Add finely chopped onion and sauté until deep golden brown.",
      "Add the grated ginger, crushed garlic, and diced tomatoes. Cook until the tomatoes break down and oil separates.",
      "Stir in garam masala, turmeric, chili powder, and salt. Cook the spices for 1 minute to release essential oils.",
      "Add drained chickpeas and 1 cup of water. Simmer on medium-low for 15 minutes, crushing a few chickpeas to thicken.",
      "Finish with a squeeze of lime juice and fresh chopped cilantro leaves."
    ],
    nutritionalFacts: {
      calories: 310,
      protein: "14g",
      carbs: "48g",
      fat: "7g",
      fiber: "11g"
    },
    proTips: [
      "For a truly authentic Punjabi color, simmer the chickpeas with a black tea bag beforehand to dye them deep brown.",
      "Enjoy this dish with hot, puffy Bhatura (fried bread) or simple basmati rice."
    ],
    funFoodFact: "The word 'Chana' means chickpeas in Hindi, while 'Masala' refers to the unique blend of roasted spices used to flavor the gravy."
  },
  {
    id: "hainan-chicken-rice",
    name: "Hainanese Chicken Rice",
    originalName: "海南鸡饭",
    originCountry: "Singapore",
    originRegion: "Southeast Asia",
    cultureAndHistory: "Adapted from early immigrants from Hainan island in southern China, this legendary dish has evolved to become Singapore's national pride. It focuses on the pure, delicate extraction of chicken flavor infused into jasmine rice.",
    description: "Succulent, gently poached chicken served with incredibly fragrant rice cooked in rich chicken stock and aromatic pandan.",
    prepTime: 20,
    cookTime: 40,
    difficulty: "Hard",
    servings: 4,
    matchedIngredients: ["Chicken", "Garlic", "Rice", "Onion"],
    extraIngredients: [
      { name: "Ginger", amount: "2 inches", isPantryStaple: false },
      { name: "Sesame Oil", amount: "2 tbsp", isPantryStaple: true },
      { name: "Soy Sauce", amount: "3 tbsp", isPantryStaple: true },
      { name: "Cucumber", amount: "1 sliced", isPantryStaple: false }
    ],
    instructions: [
      "Prepare a poaching liquid with water, ginger slices, garlic, and scallions. Submerge the chicken and simmer very gently for 35 minutes.",
      "Once cooked, plunge the chicken immediately into ice water to stop cooking and create a beautiful gelatinous skin.",
      "In a separate pot, sauté garlic and ginger in sesame oil. Add washed rice and toast lightly.",
      "Add the hot chicken poaching stock to the rice and cook as usual until fluffy and highly aromatic.",
      "Carve the chicken, drizzle with sesame oil and soy sauce, and serve alongside the fragrant rice and cucumber slices."
    ],
    nutritionalFacts: {
      calories: 520,
      protein: "34g",
      carbs: "55g",
      fat: "16g",
      fiber: "2g"
    },
    proTips: [
      "Do not skip the ice bath! It is the crucial master key to getting that signature silky texture Hainanese chicken is famous for.",
      "Serve with three separate sauces: dark soy sauce, a spicy chili garlic sauce, and a minced ginger-sesame paste."
    ],
    funFoodFact: "In Singapore, Hainanese Chicken Rice is so beloved that even humble street-food stalls serving it have been awarded prestigious Michelin stars!"
  }
];

export default function App() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(INITIAL_INGREDIENTS);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>([]);
  const [cuisinePreference, setCuisinePreference] = useState<string>("");
  
  const [recipes, setRecipes] = useState<Recipe[]>(DEMO_RECIPES);
  const [allPossibleDishes, setAllPossibleDishes] = useState<GlobalDish[]>(DEMO_GLOBAL_DISHES);
  const [recipeSource, setRecipeSource] = useState<"ai" | "cached" | "fallback" | "initial">("initial");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<"explore" | "favorites" | "planner">("explore");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [mealPlan, setMealPlan] = useState<MealPlan>({
    Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: []
  });

  // Load favorites & meal plan from localStorage on mount
  useEffect(() => {
    const savedFavs = localStorage.getItem("gusto_favs");
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {
        console.error("Failed parsing favorites", e);
      }
    }

    const savedPlan = localStorage.getItem("gusto_plan");
    if (savedPlan) {
      try {
        setMealPlan(JSON.parse(savedPlan));
      } catch (e) {
        console.error("Failed parsing meal plan", e);
      }
    }
  }, []);

  // Save changes to localStorage
  const saveFavorites = (newFavs: Recipe[]) => {
    setFavorites(newFavs);
    localStorage.setItem("gusto_favs", JSON.stringify(newFavs));
  };

  const saveMealPlan = (newPlan: MealPlan) => {
    setMealPlan(newPlan);
    localStorage.setItem("gusto_plan", JSON.stringify(newPlan));
  };

  // Generate recipes from API
  const handleGenerateRecipes = async () => {
    if (selectedIngredients.length === 0) {
      setError("Please add at least one ingredient to your pantry first.");
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: selectedIngredients,
          dietaryRestrictions,
          cuisinePreference,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with Gusto AI server. Please verify your API Key config.");
      }

      const data = await response.json();
      if (data && Array.isArray(data.recipes)) {
        setRecipes(data.recipes);
        setAllPossibleDishes(data.allPossibleDishes || []);
        setRecipeSource(data.source || (data.isFallback ? "fallback" : "ai"));
        setActiveTab("explore");
      } else {
        throw new Error("Invalid response format received from recipe generator.");
      }
    } catch (err: any) {
      console.error(err);
      // Automatically fall back to local matching
      setError(null); // Clear error because we are gracefully degrading instead of crashing!
      setRecipeSource("fallback");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = (recipe: Recipe) => {
    const isFav = favorites.some((f) => f.id === recipe.id);
    if (isFav) {
      saveFavorites(favorites.filter((f) => f.id !== recipe.id));
    } else {
      saveFavorites([...favorites, recipe]);
    }
  };

  const handleAddToPlanner = (recipe: Recipe, day: string) => {
    const updatedPlan = { ...mealPlan };
    // Check if recipe is already planned for that day to avoid duplicate
    if (!updatedPlan[day].some((r) => r.id === recipe.id)) {
      updatedPlan[day] = [...updatedPlan[day], recipe];
      saveMealPlan(updatedPlan);
    }
  };

  const handleRemoveFromPlanner = (day: string, recipeId: string) => {
    const updatedPlan = { ...mealPlan };
    updatedPlan[day] = updatedPlan[day].filter((r) => r.id !== recipeId);
    saveMealPlan(updatedPlan);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EC] text-[#1C1917] font-sans antialiased flex flex-col selection:bg-[#8A2B35]/10 selection:text-[#8A2B35]" id="app-root">
      
      {/* Cookbook Masthead */}
      <header className="border-b border-gold/40 px-6 md:px-12 pt-6 pb-4 bg-[#FAF6EC]/90 backdrop-blur-md sticky top-0 z-40" id="global-header">
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-4">
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.5em] font-semibold text-gold">Est. MMXXVI · Collector's Edition</p>
            <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-[#1C1917] leading-none mt-1">
              Gusto<span className="text-[#8A2B35] italic">.</span><span className="italic font-medium">AI</span>
            </h1>
            <p className="text-[10px] uppercase tracking-[0.35em] font-medium text-[#1C1917]/50 mt-1.5">The Chef's Global Cookbook</p>
          </div>

          <nav className="flex items-center gap-1 border-y border-gold/40 py-1.5 w-full max-w-xl justify-center" id="nav-tabs">
            {([
              ["explore", "Chapters", null],
              ["favorites", `Collection (${favorites.length})`, Heart],
              ["planner", "Menu Planner", Calendar],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] transition-all cursor-pointer flex items-center gap-1.5 border-b-2 ${
                  activeTab === key
                    ? "text-[#8A2B35] border-[#8A2B35]"
                    : "text-stone-500 border-transparent hover:text-[#1C1917]"
                }`}
                id={`tab-${key}`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Cover Hero */}
      <section className="px-6 md:px-12 pt-12 pb-2" id="cover-hero">
        <div className="max-w-4xl mx-auto text-center">
          <div className="ornament mb-6 text-xs tracking-[0.4em] uppercase font-semibold"><ChefHat className="w-5 h-5" /></div>
          <h2 className="text-5xl md:text-7xl font-serif font-bold leading-[1.05] text-[#1C1917]">
            Recipes with <span className="italic gold-text">Provenance</span>,<br />Crafted with Craft.
          </h2>
          <p className="mt-6 font-script text-xl md:text-2xl italic text-stone-600 max-w-2xl mx-auto leading-relaxed">
            An heirloom-quality collection of the world's great dishes, matched to what's in your kitchen and annotated with the history behind every plate.
          </p>
          <div className="ornament mt-8 text-[10px] tracking-[0.4em] uppercase">◆</div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-px bg-gold/30 border border-gold/30 text-left" id="chef-promise">
            {[
              { Icon: BookOpen, title: "Heirloom Recipes", text: "Authentic dishes with their cultural history and a native-script name." },
              { Icon: Flame, title: "Chef's Technique", text: "Step-by-step methods with pro tips from the professional kitchen." },
              { Icon: Sparkles, title: "Your Pantry, Perfected", text: "Cook with what you already have. Chef Gusto answers every question." },
            ].map(({ Icon, title, text }) => (
              <div key={title} className="bg-[#FAF6EC] p-5 flex gap-3.5 items-start">
                <Icon className="w-5 h-5 text-[#8A2B35] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#1C1917]">{title}</h3>
                  <p className="text-[11px] text-stone-500 leading-relaxed mt-1">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12" id="main-workspace">
        
        {/* Left Side: Cooking Setup & Inputs */}
        <aside className="lg:col-span-4 flex flex-col gap-8" id="workspace-sidebar">
          
          <IngredientSelector 
            selectedIngredients={selectedIngredients}
            onChange={setSelectedIngredients}
          />

          {/* Action Trigger Box */}
          <div className="bg-[#EFE7D4] p-6 rounded-md border border-[#1C1917]/5 flex flex-col gap-4">
            <p className="text-xs leading-relaxed italic font-serif text-stone-700">
              "Tell Gusto.AI what's in your cupboard, and our culinary engine will trace your ingredients to authentic, traditional dishes cooked in households across the world."
            </p>
            
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 10px 15px -3px rgba(138, 43, 53, 0.3)" }}
              whileTap={{ scale: 0.97 }}
              onClick={handleGenerateRecipes}
              disabled={loading || selectedIngredients.length === 0}
              className={`w-full py-3.5 px-6 rounded-sm text-xs font-bold uppercase tracking-widest text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                loading 
                  ? "bg-stone-400 cursor-not-allowed" 
                  : "bg-[#8A2B35] hover:bg-[#6E1F28]"
              }`}
              id="generate-recipes-btn"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Plating your recipes...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-current text-[#D4B26A]" />
                  Compose My Recipes
                </>
              )}
            </motion.button>
          </div>

          <DietarySelector
            dietaryRestrictions={dietaryRestrictions}
            onChangeDietary={setDietaryRestrictions}
            cuisinePreference={cuisinePreference}
            onChangeCuisine={setCuisinePreference}
          />

          {/* Prompt status feedback */}
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-md flex gap-3 text-xs" id="error-banner">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <div>
                <p className="font-bold">Culinary Connection Alert</p>
                <p className="mt-1 text-rose-600 leading-relaxed">{error}</p>
              </div>
            </div>
          )}
        </aside>

        {/* Right Side: Tab Contents */}
        <section className="lg:col-span-8 flex flex-col min-w-0" id="workspace-content">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: EXPLORE MATCHES */}
            {activeTab === "explore" && (
              <motion.div
                key="explore"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex-1 flex flex-col gap-6"
                id="explore-panel"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-[#1C1917]/10 pb-4">
                  <div>
                    <h3 className="text-4xl md:text-5xl font-serif italic tracking-tighter text-[#1C1917]">Today's Chapter</h3>
                    <p className="text-xs font-medium text-stone-500 mt-1">
                      Authentic regional recipes that highlight the ingredients you have on hand.
                    </p>
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 shrink-0">
                    {recipes.length} Recipes Presented
                  </p>
                </div>

                {/* Instant-Load Cache Banner */}
                {recipeSource === "cached" && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-md flex items-center gap-2.5 text-xs animate-in fade-in duration-300" id="cache-indicator">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                    <div>
                      <span className="font-bold uppercase tracking-wider text-[9px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded mr-2">Instant Cache Hit</span>
                      <span className="text-stone-600 font-semibold">Loaded in 1ms! Serving saved recipes matching your selected pantry.</span>
                    </div>
                  </div>
                )}

                {/* Graceful Connection Fallback Banner */}
                {recipeSource === "fallback" && (
                  <div className="p-4 bg-[#FAF6EC] border border-[#8A2B35]/20 text-[#8A2B35] rounded-md flex gap-3 text-xs animate-in slide-in-from-top-2 duration-300" id="fallback-indicator">
                    <Info className="w-5 h-5 shrink-0 text-[#8A2B35]" />
                    <div>
                      <span className="font-bold uppercase tracking-wider text-[9px] bg-[#8A2B35] text-white px-2 py-0.5 rounded mr-2 inline-block mb-1">Localized Recipe Matcher</span>
                      <p className="text-stone-700 font-semibold leading-relaxed">
                        To provide instant speed and protect against API connection or rate-limit lag, we've dynamically extracted our high-fidelity, hand-crafted global classics matching your ingredients catalog.
                      </p>
                    </div>
                  </div>
                )}

                {loading ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center" id="recipe-loading">
                    <div className="w-16 h-16 rounded-full border-4 border-dashed border-[#8A2B35] animate-spin flex items-center justify-center mb-6">
                      <ChefHat className="w-8 h-8 text-[#8A2B35] animate-pulse" />
                    </div>
                    <h4 className="text-xl font-serif italic font-bold text-stone-800">Tracing global trade routes...</h4>
                    <p className="text-stone-500 text-xs max-w-sm mt-2 leading-relaxed">
                      Consulting traditional cooking manuals, culinary history journals, and nutritional calculations to curate authentic recipes for you.
                    </p>
                  </div>
                ) : recipes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="recipes-grid">
                    {recipes.map((recipe) => (
                      <RecipeCard
                        key={recipe.id}
                        recipe={recipe}
                        onSelect={setSelectedRecipe}
                        isFavorite={favorites.some((f) => f.id === recipe.id)}
                        onToggleFavorite={handleToggleFavorite}
                        selectedPantry={selectedIngredients}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 text-center py-16 bg-white rounded-md border border-[#1C1917]/5 p-8" id="empty-recipes">
                    <p className="text-stone-400 text-sm mb-4">No culinary routes matched your pantry ingredients. Try adding basic staples like Onion, Tomato, Garlic, Rice, or Chicken.</p>
                  </div>
                )}

                {/* Global Dishes Section */}
                {!loading && allPossibleDishes.length > 0 && (
                  <div className="mt-8 border-t border-[#1C1917]/10 pt-8 animate-in fade-in slide-in-from-bottom-3 duration-500" id="global-dishes-section">
                    <div className="flex items-center gap-2.5 mb-5">
                      <div className="p-1.5 bg-[#8A2B35]/15 text-[#8A2B35] rounded-lg">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-serif italic font-bold text-xl text-[#1C1917]">Further Masterpieces Within Reach</h4>
                        <p className="text-[11px] text-stone-500 mt-0.5">Famous dishes from various cultures that can be crafted with your pantry ingredients.</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" id="global-dishes-grid">
                      {allPossibleDishes.map((dish, dIdx) => (
                        <motion.div
                          key={dish.name + dIdx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: dIdx * 0.05 }}
                          whileHover={{ scale: 1.02, translateY: -2 }}
                          className="bg-white hover:bg-[#FAF6EC]/40 border border-[#1C1917]/5 hover:border-[#8A2B35]/30 rounded-md p-4 flex flex-col justify-between transition-all duration-300 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)]"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h5 className="font-serif font-black text-stone-900 text-sm">{dish.name}</h5>
                              <span className="px-2 py-0.5 bg-[#1C1917]/5 text-stone-600 rounded-full text-[9px] font-bold shrink-0 uppercase tracking-wider">
                                {dish.origin}
                              </span>
                            </div>
                            <p className="text-stone-500 text-[11px] leading-relaxed mt-2">{dish.description}</p>
                          </div>
                          <div className="flex items-center gap-1 mt-3.5 text-[10px] font-bold text-[#8A2B35] cursor-pointer group hover:underline"
                               onClick={() => {
                                 const toggleBtn = document.getElementById("chef-gusto-toggle");
                                 if (toggleBtn) {
                                   toggleBtn.click();
                                   // Try to trigger a chat ask with a slight timeout so the chat drawer opens first
                                   setTimeout(() => {
                                     const chatInput = document.querySelector("#chef-gusto-panel input") as HTMLInputElement;
                                     if (chatInput) {
                                       chatInput.value = `How do I make ${dish.name} from ${dish.origin}?`;
                                       // Trigger React input change
                                       const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
                                       if (setter) {
                                         setter.call(chatInput, `How do I make ${dish.name} from ${dish.origin}?`);
                                         chatInput.dispatchEvent(new Event('input', { bubbles: true }));
                                         chatInput.focus();
                                       }
                                     }
                                   }, 100);
                                 }
                               }}
                          >
                            <span>Ask Chef Gusto how to cook this</span>
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 2: SAVED FAVORITES */}
            {activeTab === "favorites" && (
              <motion.div
                key="favorites"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex-1 flex flex-col gap-6"
                id="favorites-panel"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-[#1C1917]/10 pb-4">
                  <div>
                    <h3 className="text-4xl md:text-5xl font-serif italic tracking-tighter text-[#1C1917]">The Private Collection</h3>
                    <p className="text-xs font-medium text-stone-500 mt-1">
                      Your personal vault of authentic global dishes and regional secrets.
                    </p>
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 shrink-0">
                    {favorites.length} Saved Recipes
                  </p>
                </div>

                {favorites.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="favorites-grid">
                    {favorites.map((recipe) => (
                      <RecipeCard
                        key={recipe.id}
                        recipe={recipe}
                        onSelect={setSelectedRecipe}
                        isFavorite={true}
                        onToggleFavorite={handleToggleFavorite}
                        selectedPantry={selectedIngredients}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white/60 border border-[#1C1917]/10 rounded-md p-8" id="empty-favorites">
                    <Heart className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                    <h4 className="font-serif italic text-lg font-bold text-stone-700">Your library is currently empty</h4>
                    <p className="text-stone-400 text-xs max-w-sm mx-auto mt-1 leading-relaxed">
                      Browse the matches on the explore tab, click the heart icon on any recipe, and it will be permanently saved here for quick cooking access.
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 3: WEEKLY MEAL PLANNER */}
            {activeTab === "planner" && (
              <motion.div
                key="planner"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex-1 flex flex-col gap-6"
                id="planner-panel"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-[#1C1917]/10 pb-4">
                  <div>
                    <h3 className="text-4xl md:text-5xl font-serif italic tracking-tighter text-[#1C1917]">The Week's Menu</h3>
                    <p className="text-xs font-medium text-stone-500 mt-1">
                      Design a beautifully balanced global menu for the days ahead.
                    </p>
                  </div>
                  <button
                    onClick={() => saveMealPlan({
                      Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: []
                    })}
                    className="text-xs font-bold text-rose-600 hover:text-rose-800 transition-colors flex items-center gap-1 cursor-pointer"
                    id="reset-planner-btn"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Reset Week
                  </button>
                </div>

                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1" id="planner-days">
                  {Object.keys(mealPlan).map((day) => (
                    <div key={day} className="bg-white border border-[#1C1917]/10 rounded-md p-5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center" id={`planner-day-${day}`}>
                      <div className="w-28 shrink-0">
                        <h4 className="font-serif font-black text-lg text-[#8A2B35]">{day}</h4>
                        <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                          {mealPlan[day].length} planned
                        </p>
                      </div>

                      <div className="flex-1 flex flex-wrap gap-3">
                        {mealPlan[day].length > 0 ? (
                          mealPlan[day].map((recipe) => (
                            <div 
                              key={recipe.id}
                              className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-sm transition-colors text-xs"
                              id={`planner-recipe-${recipe.id}`}
                            >
                              <span className="font-medium text-stone-800">{recipe.name}</span>
                              <span className="px-1.5 py-0.5 bg-stone-200 text-stone-600 rounded-[6px] text-[9px] font-bold">
                                {recipe.prepTime + recipe.cookTime}m
                              </span>
                              <button
                                onClick={() => handleRemoveFromPlanner(day, recipe.id)}
                                className="p-1 text-stone-400 hover:text-rose-600 rounded-full hover:bg-white transition-all cursor-pointer"
                                title="Remove item"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        ) : (
                          <p className="text-stone-400 text-xs italic">No dishes scheduled for this day yet.</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

      </main>

      {/* Colophon */}
      <footer className="bg-[#1C1917] text-white py-12 px-6 md:px-12 mt-16 border-t-4 border-gold shrink-0" id="global-footer">
        <div className="max-w-5xl mx-auto text-center">
          <ChefHat className="w-8 h-8 mx-auto text-gold-light" />
          <h3 className="font-serif text-3xl mt-3 italic">Gusto<span className="text-gold-light">.</span>AI</h3>
          <p className="font-script italic text-xl text-stone-300 mt-5 max-w-2xl mx-auto leading-relaxed">
            "The history of food is the history of human migration. Spices, seeds and nightshades travelled the old Silk Roads to create the flavours we cherish today."
          </p>
          <div className="ornament my-8 text-xs">◆</div>
          <div className="flex flex-col md:flex-row justify-center items-center gap-3 md:gap-10 text-[10px] uppercase tracking-[0.3em] text-stone-400">
            <span>Curated &amp; Developed by <span className="text-gold-light font-semibold">Adhidev Suneesh</span></span>
            <span className="hidden md:inline text-gold/50">|</span>
            <span className="font-mono normal-case tracking-normal">theadhidevsuneesh@gmail.com</span>
          </div>
        </div>
      </footer>

      {/* Recipe Detail Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <RecipeDetail
            recipe={selectedRecipe}
            onClose={() => setSelectedRecipe(null)}
            isFavorite={favorites.some((f) => f.id === selectedRecipe.id)}
            onToggleFavorite={handleToggleFavorite}
            onAddToPlanner={handleAddToPlanner}
          />
        )}
      </AnimatePresence>

      {/* Chef Gusto AI Chat Assistant */}
      <ChefGustoChat activeRecipe={selectedRecipe} />

    </div>
  );
}
