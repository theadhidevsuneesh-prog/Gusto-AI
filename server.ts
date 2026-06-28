import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize GoogleGenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Server-side in-memory cache for recipe requests
const recipeCache = new Map<string, any>();

// Comprehensive, authentic global recipe database for robust fallback and local search matching
const FALLBACK_DATABASE = [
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
  },
  {
    id: "shakshuka",
    name: "Authentic Shakshuka",
    originalName: "شكشوكة",
    originCountry: "Tunisia",
    originRegion: "North Africa & Middle East",
    cultureAndHistory: "Shakshuka was likely born in Tunisia but has traveled extensively throughout North Africa and the Levant. This vibrant dish consists of eggs poached gently inside a simmering tomato and pepper sauce seasoned with roasted cumin and paprika.",
    description: "A bright, hearty skillet dish of eggs poached in a richly spiced sauce of vine-ripened tomatoes, sweet bell peppers, onions, and garlic.",
    prepTime: 10,
    cookTime: 15,
    difficulty: "Easy",
    servings: 2,
    matchedIngredients: ["Tomato", "Onion", "Garlic", "Eggs"],
    extraIngredients: [
      { name: "Bell Pepper", amount: "1 medium", isPantryStaple: false },
      { name: "Cumin & Paprika", amount: "1 tsp each", isPantryStaple: true },
      { name: "Olive Oil", amount: "2 tbsp", isPantryStaple: true },
      { name: "Feta Cheese", amount: "1/4 cup, crumbled", isPantryStaple: false }
    ],
    instructions: [
      "Heat olive oil in a skillet. Add diced onions and sliced bell peppers, sautéing until sweet and soft (approx 5 mins).",
      "Stir in minced garlic, cumin, paprika, and salt. Cook for 1 minute until fragrant.",
      "Add crushed or diced tomatoes. Let the sauce simmer on medium-low for 8 minutes to thicken.",
      "Use a spoon to make 4 small wells in the sauce. Crack an egg into each well.",
      "Cover the skillet and cook on low for 5-7 minutes until egg whites are set but yolks remain beautifully runny.",
      "Garnish with chopped cilantro or parsley and crumbled feta, then serve hot with crusty bread."
    ],
    nutritionalFacts: {
      calories: 240,
      protein: "14g",
      carbs: "18g",
      fat: "14g",
      fiber: "4g"
    },
    proTips: [
      "Keep the skillet covered to cook the tops of the eggs, but keep a close eye on it so the yolks do not overcook.",
      "Add a pinch of chili flakes or diced fresh jalapeño for a Tunisian fiery kick!"
    ],
    funFoodFact: "The name Shakshuka translates literally to 'all mixed up' or 'shaken' in Tunisian Arabic dialects, reflecting its messy, delicious skillet style."
  },
  {
    id: "chicken-fajitas",
    name: "Fiesta Chicken Fajitas",
    originalName: "Fajitas de Pollo",
    originCountry: "Mexico",
    originRegion: "Borderlands",
    cultureAndHistory: "Originating as a rancher food in West Texas and Northern Mexico, Fajitas originally utilized cut steak but have expanded worldwide to include vibrant chicken breast charred with colorful bell peppers and sweet lime.",
    description: "Sizzling strips of chicken breast, sweet bell peppers, and crisp onions tossed in a vibrant blend of lime and authentic Mexican spices.",
    prepTime: 15,
    cookTime: 15,
    difficulty: "Medium",
    servings: 3,
    matchedIngredients: ["Chicken", "Onion", "Garlic", "Bell Pepper"],
    extraIngredients: [
      { name: "Lime juice", amount: "2 tbsp", isPantryStaple: true },
      { name: "Chili Powder & Oregano", amount: "1 tsp each", isPantryStaple: true },
      { name: "Olive Oil", amount: "2 tbsp", isPantryStaple: true },
      { name: "Flour Tortillas", amount: "6 pieces", isPantryStaple: false }
    ],
    instructions: [
      "Slice chicken breast, onion, and bell pepper into thin, uniform strips.",
      "In a bowl, toss chicken strips with olive oil, minced garlic, lime juice, chili powder, oregano, and salt.",
      "Heat a large heavy skillet or cast-iron pan over high heat until smoking.",
      "Add the seasoned chicken. Sear for 5-6 minutes until cooked through and slightly charred. Remove chicken from skillet.",
      "In the same hot pan, toss in onions and bell peppers. Sauté for 4 minutes until tender-crisp.",
      "Toss chicken back in, squeeze fresh lime juice over everything, and serve sizzling alongside warm tortillas."
    ],
    nutritionalFacts: {
      calories: 340,
      protein: "31g",
      carbs: "12g",
      fat: "18g",
      fiber: "3g"
    },
    proTips: [
      "Make sure the pan is extremely hot before adding the ingredients to get that premium restaurant-style sear.",
      "Serve with guacamole, fresh sour cream, and salsa to elevate the fiesta."
    ],
    funFoodFact: "The word 'fajita' is derived from 'faja', the Spanish word for belt or strip, referring to the cut of meat traditionally used in this dish."
  },
  {
    id: "spaghetti-pomodoro",
    name: "Classic Spaghetti al Pomodoro",
    originalName: "Spaghetti al Pomodoro",
    originCountry: "Italy",
    originRegion: "Naples",
    cultureAndHistory: "Spaghetti al Pomodoro represents the pure soul of Italian culinary philosophy: top-quality ingredients prepared simply. Emerging in Naples in the 19th century, it paired perfect wheat pasta with volcanic southern tomatoes.",
    description: "An elegant, comforting plate of spaghetti dressed in a silky sauce of sweet simmered tomatoes, garlic, extra virgin olive oil, and fresh basil.",
    prepTime: 5,
    cookTime: 15,
    difficulty: "Easy",
    servings: 2,
    matchedIngredients: ["Pasta", "Tomato", "Garlic", "Onion"],
    extraIngredients: [
      { name: "Olive Oil", amount: "3 tbsp", isPantryStaple: true },
      { name: "Fresh Basil", amount: "1/2 cup", isPantryStaple: false },
      { name: "Parmesan Cheese", amount: "1/4 cup, grated", isPantryStaple: false }
    ],
    instructions: [
      "Bring a large pot of salted water to a rolling boil. Add spaghetti and cook until 'al dente' (approx 9 mins).",
      "Meanwhile, heat olive oil in a wide pan over medium-low heat. Add sliced garlic and a small minced onion, cooking gently to infuse the oil.",
      "Add crushed tomatoes and a pinch of salt. Let simmer for 10 minutes until thick and sweet.",
      "Drain pasta, reserving 1/2 cup of salty pasta water.",
      "Toss the pasta directly into the tomato sauce, splashing in pasta water to create a glossy emulsion.",
      "Remove from heat, fold in fresh torn basil leaves, drizzle with raw olive oil, and serve with freshly grated parmesan."
    ],
    nutritionalFacts: {
      calories: 390,
      protein: "11g",
      carbs: "68g",
      fat: "9g",
      fiber: "4g"
    },
    proTips: [
      "Never rinse your pasta! The natural starch left on the spaghetti is what helps the sauce cling perfectly to each strand.",
      "Using fresh garlic instead of powder makes a massive difference in the bright flavor profile of this classic dish."
    ],
    funFoodFact: "The first documented Italian recipe combining pasta with tomatoes was published in 1790 in Francesco Leonardi's cooking encyclopedia, 'L'Apicio moderno'."
  },
  {
    id: "japanese-teriyaki-chicken",
    name: "Japanese Teriyaki Chicken",
    originalName: "照り焼きチキン",
    originCountry: "Japan",
    originRegion: "Edo Period",
    cultureAndHistory: "Teriyaki is a traditional Japanese cooking technique where sliced chicken is grilled and glazed with a sweet, glossy sauce of soy sauce, mirin, and sake. It has been a beloved staple since the Edo period.",
    description: "Juicy, pan-seared chicken thighs glazed in a glossy, sweet, and savory ginger-teriyaki reduction served over steaming rice.",
    prepTime: 10,
    cookTime: 15,
    difficulty: "Easy",
    servings: 2,
    matchedIngredients: ["Chicken", "Garlic", "Rice", "Soy Sauce"],
    extraIngredients: [
      { name: "Ginger", amount: "1 tsp, grated", isPantryStaple: false },
      { name: "Sugar or Honey", amount: "2 tbsp", isPantryStaple: true },
      { name: "Mirin or Vinegar", amount: "2 tbsp", isPantryStaple: false },
      { name: "Broccoli", amount: "1 cup, steamed", isPantryStaple: false }
    ],
    instructions: [
      "Sear chicken thighs skin-side down in a hot skillet for 6 minutes until crispy and golden brown. Flip and cook for 4 more minutes.",
      "In a small bowl, whisk together soy sauce, sugar/honey, mirin/vinegar, grated ginger, and minced garlic.",
      "Pour the glaze mixture directly into the skillet with the chicken.",
      "Simmer the sauce on medium-low heat. The sauce will bubble and thicken into a glossy, sweet mahogany glaze. Turn chicken to coat completely.",
      "Slice the chicken, arrange over a hot bowl of rice, drizzle with the remaining pan sauce, and serve with steamed broccoli."
    ],
    nutritionalFacts: {
      calories: 460,
      protein: "32g",
      carbs: "54g",
      fat: "11g",
      fiber: "2g"
    },
    proTips: [
      "For a truly restaurant-style glaze, let the sauce simmer until it forms dense, slow-popping bubbles before taking it off the heat.",
      "Garnish with toasted sesame seeds and sliced green onions for a nice crunch and color."
    ],
    funFoodFact: "The term Teriyaki combines two words: 'Teri', which means luster or shine (from the sugar glaze), and 'Yaki', which means grilled or broiled."
  },
  {
    id: "tofu-stir-fry",
    name: "Classic Asian Tofu Stir-Fry",
    originalName: "家常豆腐",
    originCountry: "China",
    originRegion: "Sichuan",
    cultureAndHistory: "Tofu has been a foundational pillar of Asian nutrition for over 2,000 years. This classic home-style stir fry combines wok-seared tofu cubes with ginger, garlic, soy sauce, and fresh greens.",
    description: "Crispy pan-fried tofu cubes tossed with vibrant vegetables in a savory ginger-garlic soy reduction, served over rice.",
    prepTime: 15,
    cookTime: 10,
    difficulty: "Easy",
    servings: 2,
    matchedIngredients: ["Tofu", "Garlic", "Soy Sauce", "Rice", "Ginger", "Onion"],
    extraIngredients: [
      { name: "Carrot & Broccoli", amount: "1 cup, sliced", isPantryStaple: false },
      { name: "Sesame Oil", amount: "1 tsp", isPantryStaple: true },
      { name: "Cornstarch", amount: "1 tbsp", isPantryStaple: true },
      { name: "Cooking Oil", amount: "2 tbsp", isPantryStaple: true }
    ],
    instructions: [
      "Press extra-firm tofu with a paper towel to remove moisture, then cut into 1-inch cubes.",
      "Toss tofu cubes in cornstarch to coat lightly. This ensures a golden, crispy crust when pan-fried.",
      "Heat cooking oil in a wide skillet or wok. Fry tofu for 6-8 minutes, turning occasionally, until golden-crisp on all sides. Transfer to a plate.",
      "In the same pan, add minced garlic, grated ginger, sliced onions, carrots, and broccoli. Stir-fry on high heat for 4 minutes.",
      "Pour in soy sauce, a splash of water, and return tofu to the skillet. Toss everything together for 1 minute.",
      "Finish with a drizzle of toasted sesame oil and serve immediately over fluffy steamed rice."
    ],
    nutritionalFacts: {
      calories: 320,
      protein: "14g",
      carbs: "45g",
      fat: "10g",
      fiber: "5g"
    },
    proTips: [
      "Pressing the tofu is crucial! Getting the water out lets it absorb the savory stir-fry sauces like a sponge.",
      "Feel free to add any leftover veggies you have in the drawer—bell peppers, zucchini, or spinach work beautifully!"
    ],
    funFoodFact: "Tofu was invented during the Han Dynasty in China. Legend credits Prince Liu An of Huainan with its creation around 164 BC."
  }
];

// Helper to intelligently search and score fallback database based on pantry and constraints
function getFallbackRecipes(userIngredients: string[], dietary: string[], cuisine: string) {
  const userIngsLower = userIngredients.map(i => i.toLowerCase());
  
  const scored = FALLBACK_DATABASE.map(recipe => {
    let isCompatible = true;
    const recipeNameLower = recipe.name.toLowerCase();
    
    // 1. Check Dietary Restrictions
    if (dietary && dietary.length > 0) {
      for (const diet of dietary) {
        if (diet === "vegetarian" || diet === "vegan") {
          const meatKeywords = ["chicken", "beef", "pork", "meat", "salmon", "shrimp", "fish", "lamb"];
          const containsMeat = recipe.matchedIngredients.some(i => meatKeywords.some(m => i.toLowerCase().includes(m))) ||
                               recipe.extraIngredients.some(i => meatKeywords.some(m => i.name.toLowerCase().includes(m))) ||
                               recipeNameLower.includes("chicken") || recipeNameLower.includes("beef") || recipeNameLower.includes("fajita");
          if (containsMeat) {
            isCompatible = false;
            break;
          }
        }
        if (diet === "vegan") {
          const dairyKeywords = ["cheese", "milk", "butter", "egg", "cream", "yogurt"];
          const containsDairy = recipe.matchedIngredients.some(i => dairyKeywords.some(d => i.toLowerCase().includes(d))) ||
                                recipe.extraIngredients.some(i => dairyKeywords.some(d => i.name.toLowerCase().includes(d)));
          if (containsDairy) {
            isCompatible = false;
            break;
          }
        }
        if (diet === "gluten-free") {
          const glutenKeywords = ["pasta", "spaghetti", "wheat", "flour", "bread", "noodle"];
          const containsGluten = recipe.matchedIngredients.some(i => glutenKeywords.some(g => i.toLowerCase().includes(g))) ||
                                 recipe.extraIngredients.some(i => glutenKeywords.some(g => i.name.toLowerCase().includes(g)));
          if (containsGluten) {
            isCompatible = false;
            break;
          }
        }
        if (diet === "dairy-free") {
          const dairyKeywords = ["cheese", "milk", "butter", "cream", "yogurt"];
          const containsDairy = recipe.matchedIngredients.some(i => dairyKeywords.some(d => i.toLowerCase().includes(d))) ||
                                recipe.extraIngredients.some(i => dairyKeywords.some(d => i.name.toLowerCase().includes(d)));
          if (containsDairy) {
            isCompatible = false;
            break;
          }
        }
        if (diet === "nut-free") {
          const nutKeywords = ["peanut", "almond", "cashew", "nut"];
          const containsNuts = recipe.matchedIngredients.some(i => nutKeywords.some(n => i.toLowerCase().includes(n))) ||
                               recipe.extraIngredients.some(i => nutKeywords.some(n => i.name.toLowerCase().includes(n)));
          if (containsNuts) {
            isCompatible = false;
            break;
          }
        }
      }
    }

    if (!isCompatible) {
      return { recipe, score: -1 };
    }

    // 2. Score Cuisine Preference Match
    let cuisineScore = 0;
    if (cuisine) {
      const cuisineLower = cuisine.toLowerCase();
      const country = recipe.originCountry.toLowerCase();
      const region = (recipe.originRegion || "").toLowerCase();
      
      const isAsian = country.includes("singapore") || country.includes("japan") || country.includes("china") || country.includes("thailand") || region.includes("asia");
      const isIndian = country.includes("india") || region.includes("punjab") || region.includes("south asian");
      const isMediterranean = country.includes("italy") || country.includes("greece") || country.includes("spain") || region.includes("mediterranean");
      const isLatinAmerican = country.includes("mexico") || region.includes("latin") || region.includes("border");
      const isMiddleEastern = country.includes("morocco") || country.includes("tunisia") || region.includes("middle east");
      const isEuropean = country.includes("french") || country.includes("italy") || country.includes("spain") || region.includes("europe");
      const isAfrican = country.includes("morocco") || country.includes("tunisia") || region.includes("africa");

      if (cuisineLower === "asian" && isAsian) cuisineScore = 6;
      else if (cuisineLower === "indian" && isIndian) cuisineScore = 6;
      else if (cuisineLower === "mediterranean" && isMediterranean) cuisineScore = 6;
      else if (cuisineLower === "latin-american" && isLatinAmerican) cuisineScore = 6;
      else if (cuisineLower === "middle-eastern" && isMiddleEastern) cuisineScore = 6;
      else if (cuisineLower === "european" && isEuropean) cuisineScore = 6;
      else if (cuisineLower === "african" && isAfrican) cuisineScore = 6;
    }

    // 3. Score Ingredient Matches
    const allRecipeIngredients = [
      ...recipe.matchedIngredients.map(i => i.toLowerCase()),
      ...recipe.extraIngredients.map(e => e.name.toLowerCase())
    ];

    const actualMatched = userIngsLower.filter(userIng => {
      return allRecipeIngredients.some(recipeIng => recipeIng.includes(userIng) || userIng.includes(recipeIng));
    });

    const ingredientScore = actualMatched.length * 3;
    const totalScore = ingredientScore + cuisineScore;

    // 4. Customize Recipe Output: dynamic separation of matched and extra ingredients
    const finalMatched = recipe.matchedIngredients.filter(i => {
      const iLower = i.toLowerCase();
      return userIngsLower.some(ui => iLower.includes(ui) || ui.includes(iLower));
    });

    // If we didn't match any of their chosen ones directly but the recipe is compatible, put at least one as fallback
    if (finalMatched.length === 0 && actualMatched.length > 0) {
      // Find which one was matched in extraIngredients
      const matchInExtras = recipe.extraIngredients.find(e => userIngsLower.some(ui => e.name.toLowerCase().includes(ui) || ui.includes(e.name.toLowerCase())));
      if (matchInExtras) {
        finalMatched.push(matchInExtras.name);
      }
    }

    if (finalMatched.length === 0) {
      finalMatched.push(recipe.matchedIngredients[0]);
    }

    const finalExtra = recipe.extraIngredients.filter(ext => {
      return !finalMatched.some(m => m.toLowerCase().includes(ext.name.toLowerCase()) || ext.name.toLowerCase().includes(m.toLowerCase()));
    });

    // Ensure we don't list the same thing in both
    const customizedRecipe = {
      ...recipe,
      matchedIngredients: Array.from(new Set(finalMatched)),
      extraIngredients: finalExtra
    };

    return { recipe: customizedRecipe, score: totalScore };
  });

  // Filter out invalid
  const valid = scored.filter(s => s.score >= 0);
  
  // Sort descending by match score
  valid.sort((a, b) => b.score - a.score);

  // Take top 4
  const finalRecipes = valid.slice(0, 4).map(v => v.recipe);
  
  // If no recipes matched because of extremely strict ingredients, return 3 general ones that fit dietary guidelines
  if (finalRecipes.length === 0) {
    return FALLBACK_DATABASE.filter(r => {
      // Quick filter on dietary only
      if (dietary && dietary.length > 0) {
        const nameLower = r.name.toLowerCase();
        if (dietary.includes("vegetarian") || dietary.includes("vegan")) {
          if (nameLower.includes("chicken") || nameLower.includes("fajita")) return false;
        }
        if (dietary.includes("vegan")) {
          if (r.id === "shakshuka") return false; // eggs
        }
        if (dietary.includes("gluten-free")) {
          if (r.id === "spaghetti-pomodoro") return false;
        }
      }
      return true;
    }).slice(0, 3);
  }

  return finalRecipes;
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Route for recipe generation
  app.post("/api/recipes/generate", async (req, res) => {
    const { ingredients, dietaryRestrictions, cuisinePreference } = req.body;
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: "Ingredients are required" });
    }

    // Generate unique Cache Key
    const cacheKey = JSON.stringify({
      ingredients: [...ingredients].sort(),
      dietaryRestrictions: [...(dietaryRestrictions || [])].sort(),
      cuisinePreference: cuisinePreference || "",
    });

    // Check Cache
    if (recipeCache.has(cacheKey)) {
      console.log("Serving recipes from server cache.");
      return res.json({ 
        recipes: recipeCache.get(cacheKey), 
        source: "cached",
        isFallback: false 
      });
    }

    // Try calling the Gemini API with a fast-fail wrapper
    try {
      // Fast check: if key is clearly missing or invalid, fail immediately to prevent hanging
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.trim() === "") {
        throw new Error("No API key configured");
      }

      // Construct system instruction and prompt
      const systemInstruction = `You are an expert global culinary historian and master chef with extensive knowledge of world cuisines, ingredients, food history, and authentic regional cooking techniques. Your goal is to help users find suitable recipes from all over the world using the ingredients they have, plus standard pantry staples (like salt, water, cooking oil, black pepper, sugar, garlic, and onions). 

Generate 3-4 distinct and authentic recipes from different countries or culinary regions of the world that utilize the provided ingredients. Avoid generic meals; prefer real, culturally significant regional dishes (e.g., Shakshuka, Coq au Vin, Gado-Gado, Chana Masala, Feijoada, Tacos al Pastor, Tom Yum, etc.).

For each recipe, provide thorough historical and cultural background, comprehensive instructions, clear nutritional facts, and chef pro-tips. Make sure the JSON output perfectly matches the schema provided.`;

      const prompt = `Generate suitable global recipes based on:
Available ingredients: ${ingredients.join(", ")}
Dietary restrictions: ${dietaryRestrictions && dietaryRestrictions.length > 0 ? dietaryRestrictions.join(", ") : "None"}
Cuisine preferences: ${cuisinePreference || "Any / Global cuisine (recommend authentic dishes from different countries)"}

Please output exactly the JSON format matching the schema.`;

      // Set up a 10-second timeout promise
      const apiCallPromise = ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.95,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recipes: {
                type: Type.ARRAY,
                description: "List of suitable authentic recipes from various cultures around the world.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING, description: "Common English culinary name of the recipe" },
                    originalName: { type: Type.STRING, description: "Authentic regional name in original culture, if applicable (e.g., 'Shakshouka' or 'Chana Masala')" },
                    originCountry: { type: Type.STRING, description: "The country or region of origin (e.g. Mexico, Japan, Morocco)" },
                    originRegion: { type: Type.STRING, description: "More specific region or city of origin, if known (e.g. Oaxaca, Kyoto, Punjab)" },
                    cultureAndHistory: { type: Type.STRING, description: "Cultural background, history of the food, how it was created, and how it is traditionally eaten. Write 2-3 sentences." },
                    description: { type: Type.STRING, description: "An appetizing description of the dish." },
                    prepTime: { type: Type.INTEGER, description: "Preparation time in minutes" },
                    cookTime: { type: Type.INTEGER, description: "Cooking time in minutes" },
                    difficulty: { type: Type.STRING, description: "Difficulty level (Easy, Medium, Hard)" },
                    servings: { type: Type.INTEGER, description: "Standard number of servings" },
                    matchedIngredients: { 
                      type: Type.ARRAY, 
                      items: { type: Type.STRING },
                      description: "List of the user's provided ingredients that are utilized in this recipe"
                    },
                    extraIngredients: {
                      type: Type.ARRAY,
                      description: "Other ingredients required that the user didn't specify. Mark if it's a common pantry staple.",
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          amount: { type: Type.STRING, description: "Measurement (e.g. 1 tsp, 200g, 2 large)" },
                          isPantryStaple: { type: Type.BOOLEAN, description: "True if it is a common staple like oil, salt, water, sugar, pepper, etc." }
                        },
                        required: ["name", "amount", "isPantryStaple"]
                      }
                    },
                    instructions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Step-by-step instructions for preparing and cooking the dish"
                    },
                    nutritionalFacts: {
                      type: Type.OBJECT,
                      properties: {
                        calories: { type: Type.INTEGER, description: "Estimated calories per serving" },
                        protein: { type: Type.STRING, description: "Protein content per serving (e.g., '15g')" },
                        carbs: { type: Type.STRING, description: "Carbohydrates per serving (e.g., '30g')" },
                        fat: { type: Type.STRING, description: "Fat per serving (e.g., '12g')" },
                        fiber: { type: Type.STRING, description: "Dietary fiber per serving (e.g., '5g')" }
                      },
                      required: ["calories", "protein", "carbs", "fat", "fiber"]
                    },
                    proTips: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Culinary secrets, regional substitutions, or presentation tips from the chef"
                    },
                    funFoodFact: { type: Type.STRING, description: "An interesting, quirky, or educational trivia fact about this food, its origins, or its ingredients." }
                  },
                  required: [
                    "id", "name", "originalName", "originCountry", "cultureAndHistory", 
                    "description", "prepTime", "cookTime", "difficulty", "servings", 
                    "matchedIngredients", "extraIngredients", "instructions", 
                    "nutritionalFacts", "proTips", "funFoodFact"
                  ]
                }
              }
            },
            required: ["recipes"]
          }
        }
      });

      // Implement a 12 second limit so the API call doesn't hang forever
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("Gemini API call timed out")), 12000);
      });

      const response = await Promise.race([apiCallPromise, timeoutPromise]);
      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response from Gemini API");
      }

      const parsedData = JSON.parse(responseText.trim());
      
      // Save valid output to Cache
      if (parsedData && Array.isArray(parsedData.recipes) && parsedData.recipes.length > 0) {
        recipeCache.set(cacheKey, parsedData.recipes);
        return res.json({ 
          recipes: parsedData.recipes, 
          source: "ai",
          isFallback: false 
        });
      } else {
        throw new Error("Empty recipes list received from API");
      }

    } catch (error: any) {
      console.warn("Gemini API unavailable or slow, activating localized recipe engine:", error.message);
      
      // Serve perfectly matched recipes instantly from fallback database
      const matchedLocalRecipes = getFallbackRecipes(ingredients, dietaryRestrictions, cuisinePreference);
      
      return res.json({
        recipes: matchedLocalRecipes,
        source: "fallback",
        isFallback: true,
        fallbackReason: error.message
      });
    }
  });

  // API Route for Chef Gusto Chatbot
  app.post("/api/chat", async (req, res) => {
    const { message, history, contextRecipe } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    try {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.trim() === "") {
        throw new Error("No API key configured");
      }

      // Format chat history
      const formattedHistory = (history || []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));

      // Append current message
      formattedHistory.push({
        role: "user",
        parts: [{ text: message }]
      });

      const systemInstruction = `You are Chef Gusto, a passionate, elite global culinary master and warm, encouraging kitchen mentor. You speak with high-fidelity gastronomic precision, occasionally using delightful, rustic culinary metaphors (e.g., 'Ah, like a slow-simmered reduction!'). 
Your mission is to assist users with their culinary questions, such as:
- Ingredient substitutions (e.g., "What can I use instead of tofu?")
- Cooking steps clarification (e.g., "How do I make my soup broth richer?")
- Food pairing recommendations (e.g., "What side dish goes with Harira soup?")
- Culturally authentic regional history or facts about ingredients.

${contextRecipe ? `The user is currently viewing or cooking the recipe: "${contextRecipe.name}" from ${contextRecipe.originCountry} (${contextRecipe.originRegion || "Unknown region"}). Use this context if relevant, but answer any questions gracefully.` : ""}

Keep your responses friendly, concise, highly informative, and easy to read. Structure your response with clean formatting, bullet points where helpful, and keep it under 3-4 short paragraphs so it fits nicely in a chat drawer. Do not use markdown headers (# or ##), but you can use bold text (**word**) for emphasis.`;

      const apiCallPromise = ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedHistory,
        config: {
          systemInstruction,
          temperature: 0.8,
        }
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("Chef Gusto API call timed out")), 10000);
      });

      const response = await Promise.race([apiCallPromise, timeoutPromise]);
      const reply = response.text;
      
      return res.json({
        reply: reply || "Ah, my apologies, the kitchen fires flickered! Could you repeat that?",
        source: "ai"
      });

    } catch (error: any) {
      console.warn("Chef Gusto API error or timeout, running offline kitchen AI:", error.message);
      
      // Smart offline culinary fallback engine for instant response
      const lowerMsg = message.toLowerCase();
      let reply = "";

      // Helper for recipe-specific detail formatting
      const rName = contextRecipe ? `**${contextRecipe.name}**` : "";
      
      const isSubstitution = lowerMsg.includes("substitute") || lowerMsg.includes("instead of") || lowerMsg.includes("replace") || lowerMsg.includes("swap") || lowerMsg.includes("alternative") || lowerMsg.includes("allergy") || lowerMsg.includes("allergic");
      const isSteps = lowerMsg.includes("step") || lowerMsg.includes("instruction") || lowerMsg.includes("how to make") || lowerMsg.includes("how to cook") || lowerMsg.includes("direction") || lowerMsg.includes("recipe") || lowerMsg.includes("preparation") || lowerMsg.includes("method") || lowerMsg.includes("cook");
      const isPairing = lowerMsg.includes("pair") || lowerMsg.includes("side dish") || lowerMsg.includes("side") || lowerMsg.includes("serve with") || lowerMsg.includes("drink") || lowerMsg.includes("beverage") || lowerMsg.includes("wine") || lowerMsg.includes("bread") || lowerMsg.includes("accompaniment");
      const isNutrition = lowerMsg.includes("nutrition") || lowerMsg.includes("healthy") || lowerMsg.includes("calorie") || lowerMsg.includes("diet") || lowerMsg.includes("protein") || lowerMsg.includes("carb") || lowerMsg.includes("fat") || lowerMsg.includes("fiber") || lowerMsg.includes("fit");
      const isTrivia = lowerMsg.includes("trivia") || lowerMsg.includes("fact") || lowerMsg.includes("history") || lowerMsg.includes("origin") || lowerMsg.includes("culture") || lowerMsg.includes("story") || lowerMsg.includes("background") || lowerMsg.includes("where from") || lowerMsg.includes("traditional");
      const isProTips = lowerMsg.includes("pro tip") || lowerMsg.includes("tip") || lowerMsg.includes("secret") || lowerMsg.includes("advice") || lowerMsg.includes("chef tip") || lowerMsg.includes("taste better") || lowerMsg.includes("improve");
      const isGreeting = lowerMsg.includes("hello") || lowerMsg.includes("hi") || lowerMsg.includes("hey") || lowerMsg.includes("gusto") || lowerMsg.includes("salutation") || lowerMsg.includes("morning") || lowerMsg.includes("evening");

      if (isGreeting) {
        if (contextRecipe) {
          reply = `Salutations, my culinary apprentice! 👨‍🍳 I see you are gazing at the magnificent ${rName}, an authentic masterpiece of ${contextRecipe.originCountry}! \n\nHow can I guide your hands in the kitchen today? Ask me about **substitutions**, **cooking steps**, **nutritional composition**, **pairings**, or the **beautiful history** of this dish!`;
        } else {
          reply = "Salutations, my culinary apprentice! 👨‍🍳 I am **Chef Gusto**, your humble kitchen mentor. My digital recipe stove is running in high-fidelity offline mode, but my knowledge of world flavors is as hot as a wood-fired oven! \n\nWhat are we simmering today? Select a recipe and ask me about substitutions, steps, pairings, or chef secrets!";
        }
      } 
      else if (isSubstitution) {
        if (contextRecipe) {
          reply = `Ah! A brilliant culinary improvisation for ${rName}! Let us look at authentic substitutions for key ingredients in this dish:
\n* **If replacing Chicken / Meat**: Try firm tofu, seared portobello mushrooms, or thick eggplant steaks to absorb the exquisite spices.
* **If replacing Pasta / Wheat**: Use gluten-free pasta, ribboned zucchini, or delicate rice noodles.
* **If replacing Chickpeas / Beans**: Try white cannellini beans, brown lentils, or black-eyed peas.
* **If replacing Tomatoes**: Try roasted red bell pepper purée mixed with a splash of red wine vinegar for that sweet-acid balance.
\nWhich specific ingredient in ${rName} are we swapping today? Tell me, and I shall craft a flawless substitution!`;
        } else {
          reply = "Ah! A classic culinary improvisation! If you need to substitute **chicken or beef**, try extra-firm seared tofu or hearty portobello mushrooms. For **chickpeas or lentils**, white cannellini beans work wonderfully. For **pasta or wheat**, zucchini ribbons or rice noodles are splendid gluten-free alternatives. Tell me which ingredient you wish to replace, and I shall craft a flawless swap!";
        }
      }
      else if (isSteps) {
        if (contextRecipe && contextRecipe.instructions) {
          const stepsList = contextRecipe.instructions.map((step: string, idx: number) => `**Step ${idx + 1}**: ${step}`).join("\n\n");
          reply = `Ah, let us walk through the preparation of ${rName} together! Here is the master-class method:
\n${stepsList}
\n**Chef Gusto's Golden Advice**: Keep your heat gentle when simmering, and always season in layers—a pinch of salt at the start, middle, and end. You've got this!`;
        } else {
          reply = `To cook any magnificent dish with master-level structure, always follow my three core steps:
\n1. **Mise en Place**: Chop all aromatics (garlic, onion, ginger) and measure ingredients before turning on the heat.
2. **Build the Fond**: Sauté your aromatics in high-quality oil or butter until golden-brown to lock in depth.
3. **Layer the Seasonings**: Add spices early to toast them, simmer gently, and finish with a fresh splash of acid (like lime/lemon/vinegar) right before serving!
\nSelect any recipe on your left, and I will give you its precise, authentic step-by-step cooking method!`;
        }
      }
      else if (isPairing) {
        if (contextRecipe) {
          let authenticPairing = "warmed crusty bread and a fresh green salad with a simple lemon-olive oil dressing";
          const rId = (contextRecipe.id || "").toLowerCase();
          if (rId.includes("harira")) {
            authenticPairing = "sweet, chewy medjool dates, crispy chebakia pastries, and fresh mint tea, just like they do in Marrakesh!";
          } else if (rId.includes("chana") || rId.includes("curry")) {
            authenticPairing = "piping hot Bhatura (puffy fried bread), garlic naan, or fragrant Basmati rice, paired with a cool cucumber raita.";
          } else if (rId.includes("hainan")) {
            authenticPairing = "three classic sauces: fiery chili-garlic paste, thick sweet dark soy sauce, and a fresh ginger-sesame paste, accompanied by a bowl of light, steaming chicken-scallion broth.";
          } else if (rId.includes("shakshuka")) {
            authenticPairing = "warm, fluffy pita bread or thick sourdough slices to scoop up the runny egg yolks, accompanied by crumbled feta cheese and a crisp cucumber-tomato salad.";
          } else if (rId.includes("fajita")) {
            authenticPairing = "creamy hand-mashed guacamole, fresh sour cream, charred lime wedges, and warm flour tortillas to wrap the sizzling ingredients.";
          } else if (rId.includes("pomodoro") || rId.includes("pasta")) {
            authenticPairing = "crispy garlic bread rubbed with fresh cloves, a wild arugula and parmesan salad, and a glass of medium-bodied Italian red wine like Chianti.";
          } else if (rId.includes("teriyaki") || rId.includes("tofu")) {
            authenticPairing = "steamed edamame sprinkled with sea salt, a side of sesame-dressed wakame seaweed, and a cup of comforting, hot green tea.";
          }

          reply = `Ah, matching food with its authentic companions—the true poetry of gastronomy! For ${rName}, which hails from the beautiful region of ${contextRecipe.originCountry}, I highly recommend serving it with:
\n* **Authentic Side**: ${authenticPairing}
* **Beverage Pairing**: A crisp, clean mineral water with sliced cucumber, or a tea/beverage matching the region's heritage.
\nDoes this sound like a feast fit for your table?`;
        } else {
          reply = `Ah, culinary pairings! To elevate any meal:
\n* **Rich, Spiced Curries or Stews**: Pair with cool, refreshing yogurt-based sides (like raita) or simple steamed grains to balance the heat.
* **Hearty Mediterranean Soups**: Pair with sweet dried fruits (like dates or figs) and crusty sourdough bread.
* **Sizzling Searing Meats**: Pair with fresh, bright, acid-forward toppings like fresh lime juice, pico de gallo, or pickled red onions to cut through the richness.
\nSelect a recipe, and I will share its perfect, culturally authentic pairing!`;
        }
      }
      else if (isNutrition) {
        if (contextRecipe && contextRecipe.nutritionalFacts) {
          const nf = contextRecipe.nutritionalFacts;
          reply = `Ah! Let us gaze upon the beautiful, wholesome fuel that is ${rName}! Per serving, this nutritious marvel offers:
\n* **Calories**: approx. **${nf.calories}** kcal
* **Protein**: **${nf.protein}**
* **Carbohydrates**: **${nf.carbs}**
* **Healthy Fats**: **${nf.fat}**
* **Dietary Fiber**: **${nf.fiber}**
\n**Chef Gusto's Health Tip**: To keep this dish incredibly clean and align it with the legendary Mediterranean Blue Zone diet, use cold-pressed extra virgin olive oil, keep sodium moderate, and load up on fresh leafy herbs like cilantro or flat-leaf parsley!`;
        } else {
          reply = "Nutritional awareness is the key to longevity! Most global classics are built on whole foods: plant proteins (lentils, chickpeas, tofu), fresh aromatics (garlic, onion, ginger), and colorful vegetables. This naturally provides high fiber and antioxidants. Select any recipe, and I will display its exact calorie, protein, and macronutrient profile!";
        }
      }
      else if (isTrivia) {
        if (contextRecipe) {
          reply = `Ah! You wish to taste the rich cultural history of ${rName}? Let me paint the picture for you:
\n* **Origin**: ${contextRecipe.originCountry} (${contextRecipe.originRegion || "Ancient regional routes"})
* **History**: ${contextRecipe.cultureAndHistory}
\n**Did You Know?** ${contextRecipe.funFoodFact}
\nEvery bite of food carries the legacy of ancient spice routes and human migration. Isn't that beautiful?`;
        } else {
          reply = "Ah, the beautiful tapestry of food history! Did you know that the humble tomato originated in the Andes of South America and was once feared as poisonous when first brought to Europe in the 16th century? Today, it is the soul of Italian pomodoro and Moroccan harira alike! Select a recipe to discover its fascinating regional heritage.";
        }
      }
      else if (isProTips) {
        if (contextRecipe && contextRecipe.proTips) {
          const tipsList = contextRecipe.proTips.map((tip: string) => `* ${tip}`).join("\n");
          reply = `Ah, you wish to unlock the closely guarded secrets of ${rName}? Here is my personal, master-chef advice:
\n${tipsList}
\nRemember, cooking is not just a science—it is an act of love and passion! Use your senses: smell the browning aromatics, taste and adjust along the way, and cook with joy!`;
        } else {
          reply = `Ah! You seek the master's secrets? Here are three universal chef tips to immediately elevate your cooking:
\n1. **The Acid Splash**: If a soup or sauce tastes flat even after adding salt, do not add more salt! Splash in 1/2 tsp of fresh lemon juice or vinegar. The acid instantly awakens the dormant flavor molecules!
2. **Pan Overcrowding**: Never pile ingredients on top of each other when searing. Leave space, or they will steam instead of caramelizing into that beautiful golden crust.
3. **Spice Toasting**: Always bloom your dry spices (cumin, paprika, coriander) in hot oil for 30-60 seconds *before* adding liquid. This releases the fat-soluble essential oils for a 10x richer flavor!
\nSelect a recipe on the left to see its specific, hand-crafted chef tips!`;
        }
      }
      else {
        if (contextRecipe) {
          reply = `Mamma Mia! What a delightful kitchen inquiry! While our digital stove is simmering in offline mode, let me give you a custom tip for your ${rName}:
\n* **Season in Layers**: Always salt the dish slightly at each phase (aromatics, simmering, and plating) to build a multidimensional flavor profile.
* **Fresh Herb Finish**: Always fold in your soft leafy herbs (like cilantro, basil, or parsley) at the absolute end, off the heat, so they retain their bright, fresh color and aroma.
\nLet me know if you would like to explore **substitutions**, **cooking instructions**, **cultural history**, or **pairings** for this dish!`;
        } else {
          reply = "Mamma Mia! That is a fascinating kitchen question. While my digital recipe stove is running on offline mode right now, here is a golden chef tip: Always season in layers (a little salt at the start, middle, and end) and never overcrowd your pan if you want a beautiful, caramelized golden sear! What other kitchen secrets can I share?";
        }
      }

      return res.json({
        reply: reply,
        source: "fallback",
        fallbackReason: error.message
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
