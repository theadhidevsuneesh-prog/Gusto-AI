import express from "express";
import path from "path";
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
  },
  {
    id: "beef-stroganoff",
    name: "Classic Beef Stroganoff",
    originalName: "Бефстроганов",
    originCountry: "Russia",
    originRegion: "Siberia",
    cultureAndHistory: "Named after the highly influential Stroganov family of 19th-century Tsarist Russia, this legendary dish is a wonderful synthesis of classic French cooking (sautéing meat and pan sauces) with traditional Russian sour cream (Smetana).",
    description: "Tender, thin strips of seared beef cooked with caramelized mushrooms and onions in a rich, velvety, sour cream-infused reduction.",
    prepTime: 15,
    cookTime: 15,
    difficulty: "Medium",
    servings: 3,
    matchedIngredients: ["Beef", "Mushroom", "Onion", "Garlic"],
    extraIngredients: [
      { name: "Sour Cream or Heavy Cream", amount: "1/2 cup", isPantryStaple: false },
      { name: "Butter", amount: "2 tbsp", isPantryStaple: true },
      { name: "Beef Broth", amount: "1/2 cup", isPantryStaple: true },
      { name: "Egg Noodles or Pasta", amount: "250g", isPantryStaple: false }
    ],
    instructions: [
      "Slice the beef into thin, bite-sized strips and pat dry. Season generously with salt and black pepper.",
      "Melt butter in a wide skillet over high heat. Sear beef strips rapidly for 1-2 minutes until beautifully browned. Remove beef and set aside.",
      "In the same hot pan, add sliced mushrooms and onions. Sauté for 6 minutes until sweet, soft, and browned.",
      "Stir in minced garlic, beef broth, and let simmer for 2 minutes to deglaze the pan.",
      "Reduce heat to low, stir in the sour cream, return seared beef, and toss gently until the sauce is velvety and hot (do not boil sour cream). Serve over hot egg noodles."
    ],
    nutritionalFacts: {
      calories: 490,
      protein: "35g",
      carbs: "28g",
      fat: "25g",
      fiber: "2g"
    },
    proTips: [
      "For ultimate tenderness, slice your beef against the grain so the muscle fibers are short and easy to chew.",
      "Always stir sour cream in at the very end on low heat to prevent the cream from splitting or curdling."
    ],
    funFoodFact: "The first recipe for Stroganoff was published in Elena Molokhovets' famous Russian cookbook 'A Gift to Young Housewives' in 1871, which was the absolute bible of imperial Russian cuisine."
  },
  {
    id: "creamy-mushroom-pasta",
    name: "Creamy Garlic Mushroom Pasta",
    originalName: "Pasta ai Funghi",
    originCountry: "Italy",
    originRegion: "Tuscany",
    cultureAndHistory: "Hailing from the wooded hills of Tuscany, this rustic pasta dish celebrates wild or cultivated mushrooms simmered with freshly harvested garlic and sweet dairy cream, demonstrating the comfort of rustic Italian mountain cooking.",
    description: "Comforting pasta tossed in a luxurious, creamy garlic-parmesan sauce loaded with earthy sautéed mushrooms.",
    prepTime: 10,
    cookTime: 15,
    difficulty: "Easy",
    servings: 2,
    matchedIngredients: ["Pasta", "Mushroom", "Garlic", "Heavy Cream"],
    extraIngredients: [
      { name: "Butter", amount: "2 tbsp", isPantryStaple: true },
      { name: "Parmesan Cheese", amount: "1/3 cup, grated", isPantryStaple: false },
      { name: "Olive Oil", amount: "1 tbsp", isPantryStaple: true },
      { name: "Fresh Parsley", amount: "2 tbsp, chopped", isPantryStaple: false }
    ],
    instructions: [
      "Boil your pasta in a large pot of heavily salted water until perfectly al dente.",
      "Meanwhile, heat oil and butter in a skillet over medium heat. Add sliced mushrooms and sauté for 6-8 minutes until golden-brown and crisp.",
      "Add minced garlic and sauté for 1 minute until highly fragrant.",
      "Pour in the heavy cream and let it simmer gently for 3-4 minutes to thicken.",
      "Drain pasta, toss directly into the skillet with grated parmesan, chopped parsley, and a splash of reserved pasta water to form a velvety emulsion."
    ],
    nutritionalFacts: {
      calories: 540,
      protein: "14g",
      carbs: "62g",
      fat: "24g",
      fiber: "3g"
    },
    proTips: [
      "Do not wash mushrooms in water! They act like sponges and will absorb water, preventing them from browning. Instead, wipe clean with a damp paper towel.",
      "Use a blend of different mushrooms (shiitake, cremini, oyster) for a much richer, deeper umami profile."
    ],
    funFoodFact: "In Italy, searching for wild porcini mushrooms in autumn is a highly competitive, secret local sport, with families guarding their secret forest coordinates for generations!"
  },
  {
    id: "coconut-shrimp-curry",
    name: "Thai Coconut Shrimp Curry",
    originalName: "แกงเขียวหวานกุ้ง",
    originCountry: "Thailand",
    originRegion: "Phuket",
    cultureAndHistory: "Combining the sweet, rich creaminess of coastal Thai coconut milk with fiery chilies and aromatic ginger/galangal, this coastal Thai classic represents the delicate balance of sweet, spicy, salty, and sour that defines Thai gastronomy.",
    description: "Plump, tender shrimp simmered in a fragrant, mildly spiced coconut milk broth infused with ginger, garlic, and fresh lime.",
    prepTime: 10,
    cookTime: 12,
    difficulty: "Medium",
    servings: 3,
    matchedIngredients: ["Shrimp", "Coconut Milk", "Ginger", "Chili", "Garlic"],
    extraIngredients: [
      { name: "Lime juice", amount: "2 tbsp", isPantryStaple: true },
      { name: "Brown Sugar", amount: "1 tsp", isPantryStaple: true },
      { name: "Soy Sauce or Fish Sauce", amount: "1 tbsp", isPantryStaple: true },
      { name: "Rice", amount: "2 cups, cooked", isPantryStaple: false }
    ],
    instructions: [
      "Sauté grated ginger, minced garlic, and sliced red chilies in a splash of oil until highly fragrant (approx. 2 mins).",
      "Pour in the rich coconut milk, soy/fish sauce, and brown sugar. Bring to a gentle, bubbling simmer for 5 minutes.",
      "Add the raw peeled shrimp and cook for 3-4 minutes until they turn pink, plump, and perfectly opaque.",
      "Turn off the heat, squeeze in fresh lime juice, and stir well.",
      "Serve warm over hot, steaming bowls of jasmine rice."
    ],
    nutritionalFacts: {
      calories: 360,
      protein: "22g",
      carbs: "14g",
      fat: "26g",
      fiber: "1g"
    },
    proTips: [
      "Shrimp cooks incredibly fast! Avoid simmering them for more than 4 minutes, otherwise they will become tough and rubbery.",
      "Add fresh basil leaves or chopped cilantro at the very end for an extra burst of herbal freshness."
    ],
    funFoodFact: "In Thailand, coconut milk is traditionally pressed by hand from freshly grated mature coconuts, utilizing a sweet water extraction method that yields the rich 'head' cream and thin 'tail' milk."
  },
  {
    id: "salmon-lemon-glaze",
    name: "Seared Salmon with Lemon-Herb Glaze",
    originalName: "Laks med Sitronsaus",
    originCountry: "Norway",
    originRegion: "Oslofjord",
    cultureAndHistory: "Norway's cold, pristine fjords produce some of the finest salmon in the world. This Scandinavian classic highlights the fish's natural, rich oils balanced by a simple, elegant glaze of fresh lemon and sweet melted butter.",
    description: "Perfectly pan-seared salmon fillets with crispy skin, finished in a bright, sweet lemon-butter pan glaze.",
    prepTime: 10,
    cookTime: 10,
    difficulty: "Medium",
    servings: 2,
    matchedIngredients: ["Salmon", "Lemon", "Garlic", "Butter"],
    extraIngredients: [
      { name: "Olive Oil", amount: "1 tbsp", isPantryStaple: true },
      { name: "Black Pepper & Salt", amount: "1/2 tsp each", isPantryStaple: true },
      { name: "Fresh Dill or Parsley", amount: "2 tbsp, chopped", isPantryStaple: false }
    ],
    instructions: [
      "Pat salmon fillets completely dry with paper towels and season both sides with salt and black pepper.",
      "Heat olive oil and 1 tbsp butter in a skillet over medium-high heat.",
      "Place salmon skin-side down in the pan. Press down gently with a spatula for 10 seconds to prevent curling. Sear for 4-5 minutes until skin is crispy.",
      "Flip and sear for 3 minutes. Add minced garlic and the remaining butter. Squeeze fresh lemon juice directly into the pan.",
      "Spoon the melted lemon-butter sauce over the salmon for 1 minute, garnish with fresh dill, and serve immediately."
    ],
    nutritionalFacts: {
      calories: 410,
      protein: "34g",
      carbs: "2g",
      fat: "29g",
      fiber: "0g"
    },
    proTips: [
      "Always start searing skin-side down! This protects the delicate flesh from direct heat, rendering out fat to produce a thin, crispy skin.",
      "Do not overcook salmon; it is best enjoyed when the center remains slightly pink, soft, and moist."
    ],
    funFoodFact: "Norway revolutionized global seafood culture in the 1980s by introducing raw salmon to Japanese sushi masters, which is now the single most popular sushi topping in the world!"
  },
  {
    id: "french-toast",
    name: "Classic Parisian French Toast",
    originalName: "Pain Perdu",
    originCountry: "France",
    originRegion: "Paris",
    cultureAndHistory: "Translating literally to 'lost bread', this magnificent breakfast staple was invented by historical French cooks as a clever way to resurrect stale, dry bread that would otherwise be discarded, bathing it in sweet custard before frying.",
    description: "Thick, golden slices of bread soaked in a rich vanilla custard, pan-fried in butter, and drizzled with sweet honey.",
    prepTime: 5,
    cookTime: 8,
    difficulty: "Easy",
    servings: 2,
    matchedIngredients: ["Bread", "Eggs", "Milk", "Honey"],
    extraIngredients: [
      { name: "Butter", amount: "2 tbsp", isPantryStaple: true },
      { name: "Cinnamon", amount: "1/2 tsp", isPantryStaple: true },
      { name: "Vanilla Extract", amount: "1 tsp", isPantryStaple: false }
    ],
    instructions: [
      "In a shallow bowl, whisk together the eggs, milk, cinnamon, and vanilla extract until smooth.",
      "Place bread slices into the egg mixture, letting them soak for 30 seconds on each side to absorb the custard.",
      "Melt butter in a skillet over medium heat until bubbling.",
      "Fry the soaked bread slices for 3-4 minutes per side until golden brown and slightly puffed.",
      "Serve hot, dusted with cinnamon and finished with a rich drizzle of honey."
    ],
    nutritionalFacts: {
      calories: 340,
      protein: "12g",
      carbs: "45g",
      fat: "12g",
      fiber: "2g"
    },
    proTips: [
      "Slightly stale, dry, or thick-cut bread works infinitely better than fresh soft bread, as it acts like a firm sponge without breaking apart.",
      "Add a tiny pinch of salt to the custard mixture to highlight the sweet notes of the honey and cinnamon."
    ],
    funFoodFact: "The oldest known recipe for French toast is actually Roman, appearing in the 5th-century cooking compilation 'Apicius', where bread was soaked in milk and honey and fried."
  },
  {
    id: "spanish-tortilla",
    name: "Spanish Potato Tortilla",
    originalName: "Tortilla de Patatas",
    originCountry: "Spain",
    originRegion: "Andalusia",
    cultureAndHistory: "The absolute crown jewel of Spanish tapas bars. This humble, majestic skillet pie blends sliced potatoes and onions slow-cooked in olive oil, then bound together with whisked eggs into a thick, juicy omelette cake.",
    description: "An authentic, thick Spanish omelette packed with tender, olive-oil poached potatoes and caramelized onions.",
    prepTime: 15,
    cookTime: 20,
    difficulty: "Medium",
    servings: 4,
    matchedIngredients: ["Potato", "Onion", "Eggs"],
    extraIngredients: [
      { name: "Olive Oil", amount: "1/2 cup (for poaching)", isPantryStaple: true },
      { name: "Sea Salt", amount: "1 tsp", isPantryStaple: true }
    ],
    instructions: [
      "Peel potatoes and slice them into thin, uniform rounds. Finely slice the onion.",
      "Heat olive oil in a skillet. Cook potatoes and onions on medium-low heat, poaching them slowly until sweet and tender (approx. 12 mins). Do not brown them.",
      "Drain potatoes and onions, reserving the aromatic olive oil for later. Season them with salt.",
      "Whisk eggs in a large bowl. Fold in the warm poached potatoes and onions, letting them sit for 5 minutes to absorb the eggs.",
      "Heat 2 tbsp of reserved oil in a clean non-stick pan over medium heat. Pour in the egg mixture. Cook for 5 minutes, then use a flat plate to carefully flip the tortilla over and slide it back in to cook the other side for 3 minutes until set. Serve warm or room temperature."
    ],
    nutritionalFacts: {
      calories: 270,
      protein: "11g",
      carbs: "22g",
      fat: "15g",
      fiber: "3g"
    },
    proTips: [
      "Letting the cooked potatoes sit inside the whisked eggs before cooking is the secret key to achieving that signature, melt-in-the-mouth, juicy texture.",
      "Flip the tortilla with confidence! Place a flat plate firmly over the skillet, invert quickly in one smooth movement, and gently slide it back."
    ],
    funFoodFact: "In Spain, there is a legendary, friendly nationwide culinary debate between 'Sinvillistas' (who believe tortilla should NEVER contain onions) and 'Concebollistas' (who demand onions for sweetness)!"
  },
  {
    id: "spinach-chickpea-curry",
    name: "Creamy Spinach & Chickpea Curry",
    originalName: "Chana Saag",
    originCountry: "India",
    originRegion: "Kerala",
    cultureAndHistory: "An exquisite Southern Indian vegetarian masterpiece. This dish blends nutritious baby spinach with chickpeas, slow-cooked in sweet coconut milk and a roasted paste of garlic, onions, and warming ginger.",
    description: "A nourishing, mildly spiced curry cooked in rich coconut milk with tender chickpeas and wilted baby spinach.",
    prepTime: 10,
    cookTime: 15,
    difficulty: "Easy",
    servings: 3,
    matchedIngredients: ["Chickpeas", "Spinach", "Coconut Milk", "Garlic", "Onion"],
    extraIngredients: [
      { name: "Ginger", amount: "1 tsp, grated", isPantryStaple: false },
      { name: "Garam Masala & Turmeric", amount: "1 tsp each", isPantryStaple: true },
      { name: "Cooking Oil", amount: "2 tbsp", isPantryStaple: true }
    ],
    instructions: [
      "Heat cooking oil in a pan and sauté chopped onions, minced garlic, and grated ginger until golden.",
      "Add garam masala and turmeric, stirring for 1 minute until highly fragrant.",
      "Add drained chickpeas and pour in the rich coconut milk. Bring to a gentle simmer for 8 minutes.",
      "Add fresh spinach leaves. Cover the pan and let steam for 2 minutes, then stir until the spinach is fully wilted and dark green.",
      "Season with salt to taste and serve with rice or warm flatbread."
    ],
    nutritionalFacts: {
      calories: 310,
      protein: "11g",
      carbs: "34g",
      fat: "16g",
      fiber: "8g"
    },
    proTips: [
      "Wilt the spinach quickly under a closed lid to retain its vibrant, beautiful green color and fresh iron-rich nutrients.",
      "For a velvety texture, blend a small cup of the chickpea-coconut mixture and stir it back into the curry."
    ],
    funFoodFact: "In Southern India, coconut trees are referred to as 'Kalpavriksha', meaning the 'heavenly tree that provides all necessities of life', since every single part of the tree is utilized."
  },
  {
    id: "bircher-muesli",
    name: "Swiss Bircher Muesli",
    originalName: "Birchermüesli",
    originCountry: "Switzerland",
    originRegion: "Zurich",
    cultureAndHistory: "Developed around 1900 by the visionary Swiss physician Maximilian Bircher-Benner for patients in his sanitarium, this dish completely revolutionized global breakfasts by championing raw, raw-food nutrition including oats and fresh fruit.",
    description: "A refreshing, wholesome Swiss cold oat bowl soaked in milk and yogurt with honey and fresh lemon juice.",
    prepTime: 10,
    cookTime: 0,
    difficulty: "Easy",
    servings: 2,
    matchedIngredients: ["Oats", "Milk", "Yogurt", "Honey", "Lemon"],
    extraIngredients: [
      { name: "Apple", amount: "1 grated", isPantryStaple: false },
      { name: "Cinnamon", amount: "1/4 tsp", isPantryStaple: true },
      { name: "Walnuts or Almonds", amount: "2 tbsp, chopped", isPantryStaple: false }
    ],
    instructions: [
      "In a medium bowl, combine rolled oats, milk, yogurt, honey, and a pinch of cinnamon.",
      "Grate a fresh apple (including the skin!) directly into the bowl. Squeeze in fresh lemon juice immediately to prevent browning.",
      "Stir everything together thoroughly.",
      "Cover and place in the refrigerator for at least 2 hours (or overnight) to allow the oats to soften and absorb the sweet custard.",
      "Garnish with chopped walnuts and enjoy chilled."
    ],
    nutritionalFacts: {
      calories: 320,
      protein: "12g",
      carbs: "52g",
      fat: "8g",
      fiber: "6g"
    },
    proTips: [
      "Grating the apple directly into the mix provides a gorgeous rustic sweetness and structure, while lemon juice keeps it bright and fresh.",
      "You can add any seasonal fresh berries or a spoonful of chia seeds to customize this Swiss health classic."
    ],
    funFoodFact: "In Switzerland, Birchermüesli is so deeply woven into national culture that it is eaten not just for breakfast, but frequently as a light, cooling evening supper!"
  }
];

// Map common ingredient names to standardized culinary categories
function getIngredientCategory(ing: string): string {
  const name = ing.toLowerCase();
  if (["chicken", "beef", "pork", "steak", "turkey", "bacon", "lamb", "duck", "meat"].some(k => name.includes(k))) return "meat";
  if (["salmon", "shrimp", "tuna", "fish", "prawn", "crab", "lobster", "cod", "seafood"].some(k => name.includes(k))) return "seafood";
  if (["tofu", "tempeh", "seitan"].some(k => name.includes(k))) return "tofu";
  if (["egg", "eggs"].some(k => name.includes(k))) return "egg";
  if (["chickpea", "chickpeas", "lentil", "lentils", "bean", "beans", "peas", "pulse"].some(k => name.includes(k))) return "pulse";
  if (["mushroom", "mushrooms"].some(k => name.includes(k))) return "mushroom";
  if (["spinach", "kale", "lettuce", "cabbage", "greens"].some(k => name.includes(k))) return "green";
  if (["potato", "potatoes", "sweet potato", "sweet potatoes"].some(k => name.includes(k))) return "potato";
  if (["tomato", "tomatoes"].some(k => name.includes(k))) return "tomato";
  if (["broccoli", "cauliflower", "zucchini", "carrot", "carrots", "bell pepper", "peppers", "onion", "onions", "garlic", "ginger", "chili"].some(k => name.includes(k))) return "veg";
  if (["rice", "quinoa", "grain"].some(k => name.includes(k))) return "rice";
  if (["pasta", "spaghetti", "noodle", "noodles", "macaroni"].some(k => name.includes(k))) return "pasta";
  if (["oat", "oats", "oatmeal"].some(k => name.includes(k))) return "oat";
  if (["bread", "toast", "bagel", "tortilla", "flatbread"].some(k => name.includes(k))) return "bread";
  if (["cheese", "parmesan", "feta", "mozzarella", "cheddar"].some(k => name.includes(k))) return "cheese";
  if (["milk", "cream", "yogurt", "butter", "heavy cream"].some(k => name.includes(k))) return "dairy";
  if (["honey", "sugar", "maple", "syrup"].some(k => name.includes(k))) return "sweetener";
  return "other";
}

// Highly intelligent dynamic recipe compiler for unmatched ingredients
function synthesizeRecipesForIngredients(ingredients: string[], dietary: string[], cuisine: string): any[] {
  const result: any[] = [];
  const cleanIngs = ingredients.map(i => i.charAt(0).toUpperCase() + i.slice(1).toLowerCase());
  
  const count = 3; // Synthesize exactly 3 diverse dishes
  
  for (let idx = 0; idx < count; idx++) {
    let name = "";
    let originalName = "";
    let country = "Global";
    let region = "Fusion";
    let culture = "";
    let desc = "";
    let prep = 15;
    let cook = 20;
    let difficulty = "Easy";
    let matched = [...cleanIngs];
    let extras: { name: string, amount: string, isPantryStaple: boolean }[] = [];
    let instructions: string[] = [];
    let calories = 350;
    let protein = "12g";
    let carbs = "40g";
    let fat = "10g";
    let fiber = "4g";
    let proTips: string[] = [];
    let funFact = "";

    const hasMeat = cleanIngs.some(i => getIngredientCategory(i) === "meat");
    const hasSeafood = cleanIngs.some(i => getIngredientCategory(i) === "seafood");
    const hasTofu = cleanIngs.some(i => getIngredientCategory(i) === "tofu");
    const hasEgg = cleanIngs.some(i => getIngredientCategory(i) === "egg");
    const hasPulse = cleanIngs.some(i => getIngredientCategory(i) === "pulse");
    const hasPasta = cleanIngs.some(i => getIngredientCategory(i) === "pasta");
    const hasRice = cleanIngs.some(i => getIngredientCategory(i) === "rice");
    const hasOat = cleanIngs.some(i => getIngredientCategory(i) === "oat");
    const hasBread = cleanIngs.some(i => getIngredientCategory(i) === "bread");
    
    const primary = cleanIngs[0] || "Staples";
    const secondary = cleanIngs[1] || "Aromatics";

    if (idx === 0) {
      // Slot 0: Savory Pan-Sear, Sauté, or Skillet Specialty
      if (hasMeat || hasSeafood || hasTofu) {
        const proteinName = cleanIngs.find(i => ["meat", "seafood", "tofu"].includes(getIngredientCategory(i))) || primary;
        name = `Aromatic Sautéed ${proteinName} with Regional Spices`;
        originalName = `Sauté de ${proteinName}`;
        country = cuisine || "France";
        region = "Provence";
        culture = `This dish pays homage to standard home-style cooking techniques where a clean, rich glaze is emulsified on high heat to envelope pan-seared ${proteinName.toLowerCase()} alongside fresh seasonal aromatics.`;
        desc = `A rustic, golden pan-seared ${proteinName.toLowerCase()} recipe cooked with fresh garlic, onions, and finished in a vibrant regional reduction.`;
        prep = 15;
        cook = 15;
        difficulty = "Medium";
        extras = [
          { name: "Olive Oil", amount: "2 tbsp", isPantryStaple: true },
          { name: "Fresh Garlic", amount: "3 cloves", isPantryStaple: true },
          { name: "Black Pepper & Sea Salt", amount: "1 tsp each", isPantryStaple: true },
          { name: "Fresh Herbs (Thyme or Rosemary)", amount: "3 sprigs", isPantryStaple: false }
        ];
        instructions = [
          `Pat your ${proteinName.toLowerCase()} dry with a paper towel and season generously with sea salt and black pepper on all sides.`,
          `Heat olive oil in a wide, heavy-bottomed skillet over medium-high heat until hot.`,
          `Place the seasoned ${proteinName.toLowerCase()} in the skillet and sear for 5-6 minutes until a beautiful golden-brown crust forms.`,
          `Add minced garlic and crushed herbs to the pan, bathing the ${proteinName.toLowerCase()} in the fragrant hot oil using a spoon.`,
          `Cover and reduce heat slightly, cooking until the center is cooked through, then rest for 3 minutes before serving.`
        ];
        calories = 380;
        protein = "28g";
        carbs = "8g";
        fat = "14g";
        fiber = "1g";
        proTips = [
          `Do not move the ${proteinName.toLowerCase()} around during the first few minutes in the pan; this allows the signature crisp crust to develop.`,
          `A splash of fresh lemon juice or cooking wine at the very end will deglaze the pan and create a glossy, chef-quality sauce.`
        ];
        funFact = `The French word 'Sauté' translates literally to 'jumped' or 'bounced', referring to the chef's motion of tossing ingredients quickly in a hot pan!`;
      } else if (hasPasta) {
        name = `Rustic Herb Pasta with ${primary}`;
        originalName = `Pasta Rustica`;
        country = "Italy";
        region = "Tuscany";
        culture = `Tuscan 'cucina povera' focuses on transforming humble kitchen staples into delicious feasts. This pasta highlights the simple infusion of garlic and ${primary.toLowerCase()} into high-quality olive oil.`;
        desc = `Comforting wheat pasta tossed with sweet pan-seared ${primary.toLowerCase()}, fragrant minced garlic, and finished with fresh cracked pepper.`;
        prep = 10;
        cook = 15;
        difficulty = "Easy";
        extras = [
          { name: "Extra Virgin Olive Oil", amount: "3 tbsp", isPantryStaple: true },
          { name: "Garlic", amount: "4 cloves, sliced", isPantryStaple: true },
          { name: "Parmesan Cheese", amount: "1/4 cup, grated", isPantryStaple: false },
          { name: "Crushed Red Pepper", amount: "1/2 tsp", isPantryStaple: true }
        ];
        instructions = [
          `Bring a large pot of salted water to a rolling boil and cook your pasta until perfectly al dente.`,
          `Meanwhile, heat extra virgin olive oil in a pan over medium heat and add sliced garlic and red pepper flakes.`,
          `Gently toss in your ${primary.toLowerCase()} and sauté until tender, making sure the garlic turns golden but not burnt.`,
          `Drain the pasta, reserving a cup of the salty, starchy cooking water.`,
          `Add the pasta directly to the pan with a splash of pasta water, shaking vigorously to emulsify the oil into a silky sauce.`
        ];
        calories = 420;
        protein = "12g";
        carbs = "65g";
        fat = "11g";
        fiber = "3g";
        proTips = [
          `Save that pasta water! The starch released during boiling acts as a natural binding agent, helping the sauce stick to your pasta.`,
          `Top with fresh cracked black pepper and a drizzle of raw olive oil right before serving.`
        ];
        funFact = `In Italy, cooking pasta 'al dente' (literally 'to the tooth') is not just a preference, but a scientific standard that ensures better digestion and a lower glycemic index!`;
      } else if (hasOat) {
        name = `Golden Baked Oats with Caramelized ${primary}`;
        originalName = `Oat Skillet Cake`;
        country = "United Kingdom";
        region = "Scotland";
        culture = `Oats have been the agricultural backbone of Scotland for centuries. Traditionally boiled into savory porridges, this modern baking technique highlights the versatility of rustic whole-grain oats.`;
        desc = `A delicious, warm skillet bake with a golden, toasted oat crust, sweet ${primary.toLowerCase()}, and subtle warm spices.`;
        prep = 10;
        cook = 20;
        difficulty = "Easy";
        extras = [
          { name: "Milk or Water", amount: "1 cup", isPantryStaple: true },
          { name: "Butter or Coconut Oil", amount: "1 tbsp", isPantryStaple: true },
          { name: "Honey or Sugar", amount: "2 tbsp", isPantryStaple: true },
          { name: "Cinnamon", amount: "1/2 tsp", isPantryStaple: true }
        ];
        instructions = [
          `Preheat your oven to 375°F (190°C) and grease a small baking dish or oven-safe skillet with butter.`,
          `In a bowl, mix your oats with cinnamon, a pinch of salt, and your chosen sweetener.`,
          `Stir in the milk (or water) and fold in sliced pieces of your ${primary.toLowerCase()}.`,
          `Transfer the mixture to the skillet and bake for 18-20 minutes until the top is golden and the center is set.`,
          `Let cool for 2 minutes, then drizzle with honey and serve warm.`
        ];
        calories = 290;
        protein = "8g";
        carbs = "48g";
        fat = "6g";
        fiber = "6g";
        proTips = [
          `Add a handful of walnuts or almonds for a lovely crunch and healthy fats!`,
          `If you don't have an oven, you can cook this on the stovetop on very low heat under a tight lid for 15 minutes.`
        ];
        funFact = `The ancient Romans originally viewed oats as a crop fit only for animals, but the Scots proved them wrong by crafting magnificent energy-packed oat cakes that powered their highland warriors!`;
      } else {
        name = `Rustic Sautéed ${primary} and Veggie Medley`;
        originalName = `Sauté de Légumes`;
        country = "Greece";
        region = "Aegean Islands";
        culture = `The Mediterranean lifestyle is centered on celebrating fresh garden harvests. This dish showcases ${primary.toLowerCase()} gently caramelized with olive oil, garlic, and wild herbs.`;
        desc = `A colorful, vibrant, and nutritious skillet sauté featuring tender ${primary.toLowerCase()} and garden vegetables seasoned to perfection.`;
        prep = 10;
        cook = 12;
        difficulty = "Easy";
        extras = [
          { name: "Olive Oil", amount: "2 tbsp", isPantryStaple: true },
          { name: "Garlic", amount: "3 cloves, minced", isPantryStaple: true },
          { name: "Dried Oregano & Thyme", amount: "1 tsp", isPantryStaple: true },
          { name: "Lemon juice", amount: "1 tbsp", isPantryStaple: true }
        ];
        instructions = [
          `Wash and chop your ${primary.toLowerCase()} and any companion vegetables into uniform, bite-sized pieces.`,
          `Heat olive oil in a wide skillet over medium-high heat.`,
          `Sauté your onions and garlic first for 2 minutes to establish a highly fragrant base.`,
          `Add the chopped ${primary.toLowerCase()} and cook, tossing occasionally, for 8-10 minutes until tender and caramelized on the edges.`,
          `Turn off the heat, squeeze fresh lemon juice over, sprinkle with oregano, and serve warm.`
        ];
        calories = 180;
        protein = "4g";
        carbs = "16g";
        fat = "11g";
        fiber = "4g";
        proTips = [
          `For a richer experience, crumble some Greek feta cheese over the top right before serving!`,
          `Do not crowd the skillet; if there are too many vegetables, they will steam instead of caramelizing.`
        ];
        funFact = `In Greece, simple vegetable dishes are referred to as 'Lathera' (meaning cooked in olive oil), emphasizing the luxurious use of olive oil as a key nutritional ingredient rather than just a cooking medium!`;
      }
    } else if (idx === 1) {
      // Slot 1: Aromatic Curry, Pilaf, or Savory Legume Stew
      if (hasRice) {
        name = `Fragrant Global Rice Pilaf with ${primary}`;
        originalName = `Pilaf de Riz`;
        country = "India";
        region = "Kashmir";
        culture = `Pilaf is an ancient grain-cooking method that traveled across the Silk Road. By frying rice grains in oil before simmering, each grain stays beautifully separate and absorbs maximum flavor.`;
        desc = `Highly aromatic basmati rice cooked in a spiced broth with sweet caramelized ${primary.toLowerCase()} and savory garden herbs.`;
        prep = 10;
        cook = 20;
        difficulty = "Easy";
        extras = [
          { name: "Rice (Basmati or Jasmine)", amount: "1 cup", isPantryStaple: false },
          { name: "Cooking Oil or Butter", amount: "2 tbsp", isPantryStaple: true },
          { name: "Cumin & Turmeric", amount: "1/2 tsp each", isPantryStaple: true },
          { name: "Vegetable Broth or Water", amount: "2 cups", isPantryStaple: true }
        ];
        instructions = [
          `Rinse your rice in cold water until the water runs clear; this removes excess surface starch.`,
          `Heat oil in a heavy pot over medium heat and sauté your sliced ${primary.toLowerCase()} for 4 minutes until golden.`,
          `Add your rice, turmeric, cumin, and a pinch of salt. Stir-fry the raw rice grains for 2 minutes to toast them.`,
          `Pour in the hot broth or water, bring to a rolling boil, then cover with a tight lid.`,
          `Reduce heat to low and cook undisturbed for 15 minutes. Turn off heat and let steam covered for 5 minutes before fluffing.`
        ];
        calories = 340;
        protein = "6g";
        carbs = "62g";
        fat = "7g";
        fiber = "2g";
        proTips = [
          `Never open the lid while the rice is simmering! The steam trapped inside is what actually cooks the grains to soft, fluffy perfection.`,
          `Toss in toasted almonds or cashews at the end for an authentic Kashmiri royal texture.`
        ];
        funFact = `The oldest record of pilaf cooking dates back to the writings of Alexander the Great, who was served a magnificent golden rice banquet in Bactria in 328 BC!`;
      } else if (hasPulse) {
        const pulseName = cleanIngs.find(i => getIngredientCategory(i) === "pulse") || "Chickpeas";
        name = `Rich Golden Spiced ${pulseName} Stew`;
        originalName = `Chana Rasdar`;
        country = "India";
        region = "Punjab";
        culture = `In Punjab, warm legume stews form the hearty backbone of family cooking. Slow-simmering ${pulseName.toLowerCase()} with tomatoes and onions helps the spices meld into a rich, soothing gravy.`;
        desc = `A deeply satisfying, spicy legume curry prepared with slow-simmered tomatoes, onions, garlic, and fresh ${pulseName.toLowerCase()}.`;
        prep = 10;
        cook = 25;
        difficulty = "Easy";
        extras = [
          { name: "Tomato Paste or Diced Tomato", amount: "1 cup", isPantryStaple: false },
          { name: "Garam Masala", amount: "1 tsp", isPantryStaple: true },
          { name: "Ginger", amount: "1 inch, grated", isPantryStaple: false },
          { name: "Onion & Garlic", amount: "1 chopped, 3 cloves", isPantryStaple: true }
        ];
        instructions = [
          `Heat cooking oil in a deep pan. Sauté chopped onions and minced garlic until beautifully golden brown.`,
          `Add the grated ginger and diced tomatoes, cooking on medium heat until the tomatoes break down completely.`,
          `Stir in your garam masala and salt, cooking for 1 minute to release aromatic spice oils.`,
          `Pour in your cooked or canned ${pulseName.toLowerCase()} along with 1 cup of water, bring to a boil.`,
          `Reduce heat and simmer uncovered for 15 minutes, crushing a few legumes with your spoon to thicken the delicious gravy.`
        ];
        calories = 290;
        protein = "13g";
        carbs = "44g";
        fat = "5g";
        fiber = "10g";
        proTips = [
          `A squeeze of fresh lime juice right before serving cuts through the rich spices and brightens the entire dish!`,
          `Serve alongside simple basmati rice or flatbread for a complete, protein-packed meal.`
        ];
        funFact = `The word 'Garam Masala' translates to 'warm spice blend', designed in traditional Ayurvedic medicine to raise metabolic body heat and aid in optimal digestion!`;
      } else {
        name = `Warming Garden Broth with ${primary}`;
        originalName = `Soupe de Campagne`;
        country = "France";
        region = "Auvergne";
        culture = `French country soups are slow-simmered creations designed to stretch garden harvests into a comforting meal. It highlights the sweet, deeply aromatic release of onions and garlic in a warm broth.`;
        desc = `A nourishing, clear vegetable broth loaded with tender simmered ${primary.toLowerCase()}, fragrant aromatics, and rustic herbs.`;
        prep = 10;
        cook = 30;
        difficulty = "Easy";
        extras = [
          { name: "Olive Oil or Butter", amount: "1 tbsp", isPantryStaple: true },
          { name: "Onion & Garlic", amount: "1 chopped, 2 cloves", isPantryStaple: true },
          { name: "Vegetable Broth or Water", amount: "3 cups", isPantryStaple: true },
          { name: "Dried Bay Leaf & Parsley", amount: "1 each", isPantryStaple: false }
        ];
        instructions = [
          `In a deep pot, melt your butter or heat olive oil over medium heat. Sauté sliced onions and garlic until translucent.`,
          `Add your sliced ${primary.toLowerCase()} and cook for 5 minutes, allowing them to release their sweet natural juices.`,
          `Pour in the water or vegetable broth and add the bay leaf, salt, and black pepper.`,
          `Bring to a gentle boil, then cover, reduce heat to low, and let simmer slowly for 20 minutes.`,
          `Discard the bay leaf, ladle into deep bowls, and garnish with chopped fresh parsley.`
        ];
        calories = 140;
        protein = "3g";
        carbs = "18g";
        fat = "6g";
        fiber = "3g";
        proTips = [
          `If you have some stale bread, toast it with garlic and olive oil, place it at the bottom of the bowl, and pour the hot soup directly over it!`,
          `Add a pinch of grated parmesan cheese or a splash of cream to elevate the broth's depth.`
        ];
        funFact = `In historical European peasant households, a pot of soup was kept simmering constantly on the hearth fire, with new ingredients added daily to create a continuous, flavorful 'perpetual stew'!`;
      }
    } else {
      // Slot 2: Regional Flatbread, Salad, or Glazed Tapa Plate
      if (hasBread) {
        name = `Mediterranean Pan-Seared Garlic Toast with ${primary}`;
        originalName = `Bruschetta Rustica`;
        country = "Italy";
        region = "Umbria";
        culture = `Bruschetta was originally created by olive farmers in Umbria as a way to taste their freshly pressed olive oil on slices of bread charred over open wood fires.`;
        desc = `Crispy, olive-oil toasted bread rubbed with raw fresh garlic, topped with sautéed ${primary.toLowerCase()} and sea salt.`;
        prep = 5;
        cook = 5;
        difficulty = "Easy";
        extras = [
          { name: "Extra Virgin Olive Oil", amount: "2 tbsp", isPantryStaple: true },
          { name: "Fresh Garlic Cloves", amount: "2 whole", isPantryStaple: true },
          { name: "Coarse Sea Salt & Pepper", amount: "1/2 tsp each", isPantryStaple: true },
          { name: "Fresh Herbs (Basil or Parsley)", amount: "3 leaves", isPantryStaple: false }
        ];
        instructions = [
          `Slice your bread into thick, rustic slices.`,
          `Heat a dry skillet or grill pan over high heat, and toast the bread slices until golden brown and crispy on both sides.`,
          `Immediately upon removing from the pan, rub one side of the hot bread with a cut clove of raw garlic.`,
          `Meanwhile, lightly sauté your ${primary.toLowerCase()} in a teaspoon of olive oil with salt and pepper.`,
          `Spoon the ${primary.toLowerCase()} over the garlic-rubbed toast, drizzle with top-quality olive oil, and garnish with fresh herbs.`
        ];
        calories = 210;
        protein = "5g";
        carbs = "26g";
        fat = "9g";
        fiber = "2g";
        proTips = [
          `Make sure the bread is toasted very crispy; the rough texture acts like a grater to shave the raw garlic as you rub it!`,
          `A drizzle of balsamic vinegar glaze adds a beautiful sweet-tangy complexity.`
        ];
        funFact = `The word 'bruschetta' comes from the Roman dialect verb 'bruscare', which translates directly to 'to roast or char over coals'!`;
      } else {
        name = `Refreshing Lemon-Herb Sautéed ${primary} Plate`;
        originalName = `Insalata Calda de ${primary}`;
        country = "Spain";
        region = "Andalusia";
        culture = `Spanish tapas are small plates meant for sharing, designed to emphasize natural, vibrant ingredient pairings. This warm plate focuses on sweet pan-caramelization balanced with bright fresh citrus.`;
        desc = `A light, crisp, and beautifully balanced warm plate featuring pan-seared ${primary.toLowerCase()} dressed in a vibrant fresh lemon-herb vinaigrette.`;
        prep = 10;
        cook = 8;
        difficulty = "Easy";
        extras = [
          { name: "Fresh Lemon", amount: "1 whole", isPantryStaple: false },
          { name: "Olive Oil", amount: "2 tbsp", isPantryStaple: true },
          { name: "Dried Oregano & Thyme", amount: "1 tsp each", isPantryStaple: true },
          { name: "Honey", amount: "1 tsp", isPantryStaple: true }
        ];
        instructions = [
          `In a small bowl, whisk olive oil, fresh squeezed lemon juice, honey, dried herbs, and salt to form a bright dressing.`,
          `Slice your ${primary.toLowerCase()} into elegant, thin slices.`,
          `Sauté the ${primary.toLowerCase()} slices in a hot pan with a drop of oil for 4 minutes until they take on a sweet caramelized edge.`,
          `Arrange the warm ${primary.toLowerCase()} on a flat serving plate.`,
          `Drizzle the fresh lemon-herb dressing evenly over the plate and finish with fresh lemon zest.`
        ];
        calories = 160;
        protein = "2g";
        carbs = "12g";
        fat = "12g";
        fiber = "2g";
        proTips = [
          `You can serve this warm dish over a bed of fresh spinach or salad greens; the warm vinaigrette will wilt them perfectly.`,
          `Adding sliced toasted almonds on top provides a premium nuttiness and delightful crunch.`
        ];
        funFact = `The practice of Spanish 'Tapas' started when tavern owners began covering customers' wine glasses with small plates of savory snacks to keep fruit flies out of the sweet sherry!`;
      }
    }

    result.push({
      id: `synthetic-${idx}-${primary.toLowerCase()}-${country.toLowerCase()}`,
      name,
      originalName,
      originCountry: country,
      originRegion: region,
      cultureAndHistory: culture,
      description: desc,
      prepTime: prep,
      cookTime: cook,
      difficulty,
      servings: 2,
      matchedIngredients: matched,
      extraIngredients: extras,
      instructions,
      nutritionalFacts: {
        calories,
        protein,
        carbs,
        fat,
        fiber
      },
      proTips,
      funFoodFact: funFact
    });
  }

  return result;
}

// Helper to compile a highly diverse list of other global dishes using user ingredients
function getFallbackGlobalDishes(ingredients: string[]): any[] {
  const userIngsLower = ingredients.map(i => i.toLowerCase());
  const allDishes = [
    {
      keywords: ["chicken", "poultry", "meat"],
      dish: { name: "Coq au Vin", origin: "France", description: "An authentic rustic French braise of chicken, red wine, lardons, and fresh mushrooms." }
    },
    {
      keywords: ["chicken", "poultry", "curry"],
      dish: { name: "Chicken Tikka Masala", origin: "India / UK", description: "Tender charred clay-oven chicken in a highly aromatic spiced tomato-cream masala sauce." }
    },
    {
      keywords: ["chicken", "yakitori"],
      dish: { name: "Yakitori", origin: "Japan", description: "Sizzling skewered chicken parts glazed with sweet tare soy sauce and grilled over binchotan charcoal." }
    },
    {
      keywords: ["rice", "grain"],
      dish: { name: "Hyderabadi Biryani", origin: "India", description: "A majestic dish of parboiled fragrant basmati rice layered with raw spiced marinated meat, saffron, and mint." }
    },
    {
      keywords: ["rice", "arborio"],
      dish: { name: "Risotto alla Milanese", origin: "Italy", description: "Creamy Lombardian arborio rice gently simmered with saffron, white wine, and aged parmesan." }
    },
    {
      keywords: ["rice", "saffron"],
      dish: { name: "Paella Valenciana", origin: "Spain", description: "Saffron-scented rice cooked over open wood flame with rabbit, chicken, butter beans, and rosemary." }
    },
    {
      keywords: ["pasta", "wheat", "flour"],
      dish: { name: "Cacio e Pepe", origin: "Italy", description: "Roman pasta emulsified with coarse black pepper, pecorino romano cheese, and hot starchy pasta water." }
    },
    {
      keywords: ["pasta", "noodle"],
      dish: { name: "Tonkotsu Ramen", origin: "Japan", description: "Chilled wheat noodles in a rich, milky broth boiled from pork marrow bones for 16 hours, served with soft eggs." }
    },
    {
      keywords: ["flour", "bread"],
      dish: { name: "Garlic Naan", origin: "India / Central Asia", description: "Fluffy leavened flatbread brushed with garlic-infused butter and baked inside a high-heat clay tandoor." }
    },
    {
      keywords: ["chickpeas", "garbanzo", "pulse"],
      dish: { name: "Hummus bi Tahini", origin: "Lebanon / Middle East", description: "Satin-smooth purée of boiled chickpeas, nutty tahini, fresh garlic, lemon juice, and cold-pressed olive oil." }
    },
    {
      keywords: ["lentils", "pulse"],
      dish: { name: "Dal Tadka", origin: "India", description: "Creamy split yellow lentils tempered with hot ghee, toasted cumin, garlic, and dried whole red chilies." }
    },
    {
      keywords: ["chickpeas", "pulse"],
      dish: { name: "Falafel", origin: "Egypt", description: "Crispy herb-packed patties of ground fava beans or chickpeas fried until beautifully golden-brown." }
    },
    {
      keywords: ["tofu", "soy"],
      dish: { name: "Mapo Tofu", origin: "China (Sichuan)", description: "Silken tofu set in a fiery, bright red, oil-based sauce loaded with fermented broad bean paste and Sichuan peppercorns." }
    },
    {
      keywords: ["beef", "meat"],
      dish: { name: "Boeuf Bourguignon", origin: "France", description: "Thick beef chuck slow-braised in full-bodied Burgundy red wine, beef broth, carrots, garlic, and pearl onions." }
    },
    {
      keywords: ["beef", "taco"],
      dish: { name: "Carne Asada Tacos", origin: "Mexico", description: "Char-grilled lime-marinated skirt steak on warm hand-pressed corn tortillas, finished with cilantro and onion." }
    },
    {
      keywords: ["potato", "potatoes"],
      dish: { name: "Gnocchi di Patate", origin: "Italy", description: "Pillowy-soft potato dumplings made from riced potato, flour, and egg, tossed in simple sage-butter." }
    },
    {
      keywords: ["potato", "fries"],
      dish: { name: "Classic French Fries", origin: "Belgium / France", description: "Double-fried russet potato batons, crispy on the exterior and fluffy like a cloud inside, seasoned with sea salt." }
    },
    {
      keywords: ["tomato", "tomatoes"],
      dish: { name: "Gazpacho Andaluz", origin: "Spain", description: "A refreshing, chilled liquid salad purée of ripe heirloom tomatoes, cucumbers, bell peppers, garlic, and olive oil." }
    },
    {
      keywords: ["cheese", "dairy"],
      dish: { name: "Fondue Savoyarde", origin: "Switzerland / France", description: "A melted blend of Gruyère and Emmental cheeses with dry white wine and garlic, kept warm in a communal pot." }
    }
  ];

  const matched: any[] = [];
  
  // Find matches
  for (const item of allDishes) {
    const hasIngredient = item.keywords.some(keyword => {
      return userIngsLower.some(userIng => userIng.includes(keyword) || keyword.includes(userIng));
    });
    if (hasIngredient) {
      matched.push(item.dish);
    }
  }

  // If we don't have enough matches, pad with extremely famous general global dishes
  const generalDishes = [
    { name: "Pad Thai", origin: "Thailand", description: "Stir-fried sweet-savory rice noodles with tofu, peanuts, bean sprouts, and a tamarind-lime sauce." },
    { name: "Shakshuka", origin: "Tunisia / Israel", description: "Poached eggs nestled in a simmering, heavily spiced sauce of tomatoes, chili peppers, onions, and cumin." },
    { name: "Tacos al Pastor", origin: "Mexico", description: "Spit-roasted pork marinated in dried chilies and spices, shaved onto corn tortillas with fresh pineapple and cilantro." },
    { name: "Margherita Pizza", origin: "Italy", description: "Ancient style flatbread topped with sweet San Marzano tomatoes, fresh buffalo mozzarella, fragrant basil, and olive oil." },
    { name: "Sushi", origin: "Japan", description: "Vinegared medium-grain white rice accompanied by various fresh raw seafood, vegetables, and rice vinegar." }
  ];

  let finalDishes = [...matched];
  for (const general of generalDishes) {
    if (finalDishes.length >= 6) break;
    if (!finalDishes.some(d => d.name === general.name)) {
      finalDishes.push(general);
    }
  }

  return finalDishes.slice(0, 8);
}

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
          const meatKeywords = ["chicken", "beef", "pork", "meat", "salmon", "shrimp", "fish", "lamb", "ragu", "stroganoff", "fajita"];
          const containsMeat = recipe.matchedIngredients.some(i => meatKeywords.some(m => i.toLowerCase().includes(m))) ||
                               recipe.extraIngredients.some(i => meatKeywords.some(m => i.name.toLowerCase().includes(m))) ||
                               meatKeywords.some(m => recipeNameLower.includes(m));
          if (containsMeat) {
            isCompatible = false;
            break;
          }
        }
        if (diet === "vegan") {
          const dairyKeywords = ["cheese", "milk", "butter", "egg", "cream", "yogurt", "parmesan", "custard"];
          const containsDairy = recipe.matchedIngredients.some(i => dairyKeywords.some(d => i.toLowerCase().includes(d))) ||
                                recipe.extraIngredients.some(i => dairyKeywords.some(d => i.name.toLowerCase().includes(d))) ||
                                recipeNameLower.includes("toast") || recipeNameLower.includes("shakshuka") || recipeNameLower.includes("tortilla");
          if (containsDairy) {
            isCompatible = false;
            break;
          }
        }
        if (diet === "gluten-free") {
          const glutenKeywords = ["pasta", "spaghetti", "wheat", "flour", "bread", "noodle", "toast"];
          const containsGluten = recipe.matchedIngredients.some(i => glutenKeywords.some(g => i.toLowerCase().includes(g))) ||
                                 recipe.extraIngredients.some(i => glutenKeywords.some(g => i.name.toLowerCase().includes(g))) ||
                                 recipeNameLower.includes("pasta") || recipeNameLower.includes("spaghetti") || recipeNameLower.includes("toast");
          if (containsGluten) {
            isCompatible = false;
            break;
          }
        }
        if (diet === "dairy-free") {
          const dairyKeywords = ["cheese", "milk", "butter", "cream", "yogurt", "parmesan"];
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
      const isEuropean = country.includes("french") || country.includes("italy") || country.includes("spain") || region.includes("europe") || country.includes("norway") || country.includes("swiss");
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

    const customizedRecipe = {
      ...recipe,
      matchedIngredients: Array.from(new Set(finalMatched)),
      extraIngredients: finalExtra
    };

    return { recipe: customizedRecipe, score: actualMatched.length > 0 ? totalScore : -1 };
  });

  // Filter out invalid (only keep recipes that have actual matching ingredients, i.e. score > -1)
  const valid = scored.filter(s => s.score > 0);
  
  // Sort descending by match score
  valid.sort((a, b) => b.score - a.score);

  // Take top 4 matching recipes
  let finalRecipes = valid.slice(0, 4).map(v => v.recipe);
  
  // If we have less than 3 recipes matching, fill the rest with dynamically synthesized recipes
  if (finalRecipes.length < 3) {
    const needed = 3 - finalRecipes.length;
    const synthesized = synthesizeRecipesForIngredients(userIngredients, dietary, cuisine);
    finalRecipes = [...finalRecipes, ...synthesized.slice(0, needed)];
  }

  return finalRecipes;
}

export function createApp() {
  const app = express();
  app.use(express.json());

  // Graceful JSON body parser error handling to prevent HTML error pages
  app.use((err: any, req: any, res: any, next: any) => {
    if (err instanceof SyntaxError && 'status' in err && err.status === 400 && 'body' in err) {
      console.error("Malformed JSON received:", err.message);
      return res.status(400).json({ error: "Malformed JSON payload in request" });
    }
    next();
  });

  // Health checks (also used to verify the serverless deployment)
  const health = (name: string) => (_req: any, res: any) => {
    res.json({
      ok: true,
      endpoint: name,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
    });
  };
  app.get("/api/chat", health("chat"));
  app.get("/api/recipes/generate", health("recipes/generate"));

  // API Route for recipe generation
  app.post("/api/recipes/generate", async (req, res) => {
    const body = req.body || {};
    const ingredients = body.ingredients;
    const dietaryRestrictions = body.dietaryRestrictions;
    const cuisinePreference = body.cuisinePreference;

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
      const cached = recipeCache.get(cacheKey);
      return res.json({ 
        recipes: cached.recipes, 
        allPossibleDishes: cached.allPossibleDishes || [],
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

In addition to the 3-4 main fully-detailed recipes, you MUST compile a separate comprehensive list of 6-12 other dishes in the world that can be made using these ingredients (or small variations of them) in the 'allPossibleDishes' property. For each, specify its name, origin country, and a 1-sentence description.

For each of the 3-4 main recipes, provide thorough historical and cultural background, comprehensive instructions, clear nutritional facts, and chef pro-tips. Make sure the JSON output perfectly matches the schema provided.`;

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
              },
              allPossibleDishes: {
                type: Type.ARRAY,
                description: "List of other famous dishes in the world that can be made using these ingredients. Focus on broad cultural diversity.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Name of the dish" },
                    origin: { type: Type.STRING, description: "Country or culture of origin" },
                    description: { type: Type.STRING, description: "A 1-sentence description of how this dish is made with these ingredients" }
                  },
                  required: ["name", "origin", "description"]
                }
              }
            },
            required: ["recipes", "allPossibleDishes"]
          }
        }
      });

      // Implement a 35 second limit so the API call doesn't hang forever
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("Gemini API call timed out")), 35000);
      });

      const response = await Promise.race([apiCallPromise, timeoutPromise]);
      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response from Gemini API");
      }

      const parsedData = JSON.parse(responseText.trim());
      
      // Save valid output to Cache
      if (parsedData && Array.isArray(parsedData.recipes) && parsedData.recipes.length > 0) {
        recipeCache.set(cacheKey, parsedData);
        return res.json({ 
          recipes: parsedData.recipes, 
          allPossibleDishes: parsedData.allPossibleDishes || [],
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
      const fallbackDishesList = getFallbackGlobalDishes(ingredients);
      
      return res.json({
        recipes: matchedLocalRecipes,
        allPossibleDishes: fallbackDishesList,
        source: "fallback",
        isFallback: true,
        fallbackReason: error.message
      });
    }
  });

  // API Route for Chef Gusto Chatbot
  app.post("/api/chat", async (req, res) => {
    const body = req.body || {};
    const message = typeof body.message === "string" ? body.message.trim() : (body.message ? String(body.message).trim() : "");
    const history = body.history;
    const contextRecipe = body.contextRecipe;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    try {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.trim() === "") {
        throw new Error("No API key configured");
      }

      // Format chat history securely
      const formattedHistory = (history || [])
        .filter((msg: any) => msg && typeof msg === "object")
        .map((msg: any) => ({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text || "" }]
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
        setTimeout(() => reject(new Error("Chef Gusto API call timed out")), 25000);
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
      
      const hasWord = (...words: string[]) => words.some((w) => new RegExp("\\b" + w + "\\b", "i").test(lowerMsg));
      const isSubstitution = lowerMsg.includes("substitute") || lowerMsg.includes("instead of") || lowerMsg.includes("replace") || lowerMsg.includes("swap") || lowerMsg.includes("alternative") || lowerMsg.includes("allergy") || lowerMsg.includes("allergic");
      const isSteps = lowerMsg.includes("step") || lowerMsg.includes("instruction") || lowerMsg.includes("how to make") || lowerMsg.includes("how to cook") || lowerMsg.includes("direction") || lowerMsg.includes("recipe") || lowerMsg.includes("preparation") || lowerMsg.includes("method") || lowerMsg.includes("cook");
      const isPairing = hasWord("pair", "pairs", "pairing", "side dish", "sides?", "serve with", "drinks?", "beverage", "wine", "accompaniments?", "goes with", "go with");
      const isNutrition = hasWord("nutrition", "nutritional", "healthy", "healthier", "calories?", "diet", "protein", "carbs?", "carbohydrates?", "fat", "fiber", "macros?");
      const isTrivia = lowerMsg.includes("trivia") || lowerMsg.includes("fact") || lowerMsg.includes("history") || lowerMsg.includes("origin") || lowerMsg.includes("culture") || lowerMsg.includes("story") || lowerMsg.includes("background") || lowerMsg.includes("where from") || lowerMsg.includes("traditional");
      const isProTips = lowerMsg.includes("pro tip") || lowerMsg.includes("tip") || lowerMsg.includes("secret") || lowerMsg.includes("advice") || lowerMsg.includes("chef tip") || lowerMsg.includes("taste better") || lowerMsg.includes("improve");
      const isGreeting = hasWord("hello", "hi", "hey", "heya", "gusto", "salutations?", "morning", "evening", "namaste", "hola") || lowerMsg.includes("who are you") || lowerMsg.includes("your name") || lowerMsg.includes("about yourself");
      const isSmallTalk = lowerMsg.includes("how are you") || lowerMsg.includes("how is it going") || lowerMsg.includes("doing well") || lowerMsg.includes("how's it going");
      const isThankYou = hasWord("thanks?", "thank", "awesome", "great", "cool", "excellent", "perfect", "wonderful");
      const isSpicyAdjustment = hasWord("spicy", "spicier", "spice", "spices", "hot", "hotter", "heat", "chili", "chilies", "chilli", "mild", "milder");

      // Specific ingredient checking
      let specificIngredientSub = "";
      if (lowerMsg.includes("chicken") || lowerMsg.includes("beef") || lowerMsg.includes("pork") || lowerMsg.includes("meat")) {
        specificIngredientSub = "For meat (like chicken or beef), the ultimate chef-grade substitution is **extra-firm seared tofu**, **tempeh**, or thick slices of **portobello mushrooms** sautéed with a dash of soy sauce and smoked paprika to capture that rich umami flavor!";
      } else if (lowerMsg.includes("tofu")) {
        specificIngredientSub = "Replacing tofu? Use **tempeh** for a nutty texture, cooked **chickpeas or white beans** for extra protein, or **seared seitan** for an incredibly dense and satisfying bite!";
      } else if (lowerMsg.includes("egg") || lowerMsg.includes("eggs")) {
        specificIngredientSub = "To replace eggs in baking, use **1 tbsp ground flaxseed mixed with 3 tbsp water** (let sit for 5 minutes) per egg, or **1/4 cup applesauce**. For savory dishes or scrambles, **scrambled silken tofu** with a pinch of turmeric and black salt (kala namak) mimics egg texture beautifully!";
      } else if (lowerMsg.includes("milk") || lowerMsg.includes("cream") || lowerMsg.includes("dairy") || lowerMsg.includes("heavy cream")) {
        specificIngredientSub = "For dairy milk or heavy cream, use **canned full-fat coconut milk** (excellent for curries and soups), **unsweetened oat milk** (perfect neutral replacement), or blend **soaked raw cashews** with water until smooth for a luxurious, rich cashew cream!";
      } else if (lowerMsg.includes("cheese") || lowerMsg.includes("parmesan")) {
        specificIngredientSub = "To substitute cheese or parmesan, try **nutritional yeast flakes** for a nutty, savory cheese flavor, **artisanal cashew cheese**, or crumbled **vegan feta** made from tofu or almonds!";
      } else if (lowerMsg.includes("butter")) {
        specificIngredientSub = "For butter in cooking, **extra virgin olive oil** is spectacular. In baking, use **virgin coconut oil** (1:1 ratio) or **ripe mashed avocado** for a healthy fat replacement!";
      } else if (lowerMsg.includes("pasta") || lowerMsg.includes("wheat") || lowerMsg.includes("bread") || lowerMsg.includes("flour")) {
        specificIngredientSub = "Looking for a gluten-free swap for wheat or pasta? Use **gluten-free brown rice pasta**, **delicate rice noodles**, **spiralized zucchini ribbons (zoodles)**, or **quinoa** as a high-protein base!";
      } else if (lowerMsg.includes("garlic") || lowerMsg.includes("onion")) {
        specificIngredientSub = "If you have a sensitivity or lack garlic/onions, you can use **asafoetida (hing)** powder (just a tiny pinch fried in oil mimics onion-garlic flavor perfectly!), chopped **chives**, or the green parts of **scallions/spring onions**.";
      }


      // Kitchen knowledge base: real answers for the most common cooking questions when the AI model is offline
      const KITCHEN_KB: { keys: string[]; answer: string }[] = [
        { keys: ["rice"], answer: "**Fluffy rice, every time:**\n\n* **Rinse** the grains in cold water until it runs almost clear — that removes the surface starch that makes rice gummy.\n* **Ratio**: 1 cup long-grain white rice to 1½ cups water (basmati: 1 to 1¼; jasmine: 1 to 1⅓).\n* Bring to a boil, then **lower to the gentlest simmer, cover tightly** and cook 12–15 minutes. Never lift the lid.\n* **Rest** off the heat, covered, for 10 minutes, then fluff with a fork.\n\nA knob of butter or a drizzle of oil in the pot adds shine and keeps the grains separate." },
        { keys: ["pasta", "spaghetti", "noodle", "noodles"], answer: "**Perfect pasta:**\n\n* Use a **large pot** — roughly 1 litre of water per 100 g of pasta — and salt it generously (it should taste like a mild sea).\n* Add pasta only to **rapidly boiling** water and stir in the first minute so it doesn't clump.\n* Cook 1 minute **less than the packet** says, then finish it in the sauce.\n* **Save a cup of pasta water** — its starch makes the sauce silky and glossy.\n* Never rinse pasta (unless for a cold salad)." },
        { keys: ["egg", "eggs", "omelette", "omelet", "boil an egg", "poach"], answer: "**Eggs, done properly:**\n\n* **Soft-boiled**: lower cold-from-fridge eggs into boiling water for 6½ minutes, then straight into ice water.\n* **Hard-boiled**: 10–11 minutes, then ice water — this prevents the grey ring and makes peeling easy.\n* **Scrambled**: low heat, constant gentle stirring, and pull them off while still slightly wet — they finish cooking on the plate.\n* **Fried**: a hot pan, a little butter, and a lid for 30 seconds to set the whites." },
        { keys: ["steak", "sear", "searing", "browning", "crust"], answer: "**For a golden, restaurant-style sear:**\n\n* **Pat the surface completely dry** — moisture is the enemy of browning.\n* Use a **very hot, heavy pan** (cast iron is ideal) with a high-smoke-point oil.\n* **Don't overcrowd** the pan and **don't move the food** for the first 2–3 minutes — let the crust form and release naturally.\n* Season with salt just before cooking, and **rest the meat** for 5 minutes afterwards so the juices redistribute." },
        { keys: ["chicken"], answer: "**Juicy chicken:**\n\n* **Salt it ahead** — even 30 minutes (ideally overnight, uncovered in the fridge) seasons it deeply and keeps it moist.\n* Bring it to room temperature before cooking, and pat the skin dry for crispness.\n* Cook to **74°C / 165°F** at the thickest part (thighs are happier at 80°C+).\n* **Rest 5–10 minutes** before cutting. Skipping the rest is the most common reason chicken turns out dry." },
        { keys: ["onion", "onions", "caramelize", "caramelise"], answer: "**Onions:**\n\n* **Sweat** (soft, translucent): medium-low heat with a pinch of salt, 8–10 minutes.\n* **Caramelise** (deep, jammy gold): low heat and patience — **40–50 minutes**, stirring occasionally. A splash of water when they stick lifts the flavour off the pan.\n* To avoid tears, **chill the onion for 15 minutes** first and use a very sharp knife." },
        { keys: ["salt", "salty", "oversalted", "bland", "flat", "taste"], answer: "**Seasoning rescue:**\n\n* **Too salty?** Add acid (lemon, vinegar), a little sugar, or extra unsalted base (stock, coconut milk, tomatoes, potato) to dilute.\n* **Tastes flat?** It usually needs *acid* more than salt — finish with lemon juice or vinegar.\n* Season **in layers** — a pinch at each stage builds depth, and always taste before the final adjustment." },
        { keys: ["thicken", "thick", "runny", "watery", "too thin"], answer: "**Thickening a sauce or soup:**\n\n* **Reduce**: simmer uncovered — the simplest, most flavourful method.\n* **Slurry**: mix 1 tbsp cornflour with 2 tbsp cold water, stir in, and simmer 1–2 minutes.\n* **Roux**: cook equal parts butter and flour for a minute, then whisk in the liquid.\n* **Blend** a portion of beans, potato or vegetables back into the pot — naturally creamy, no extras needed." },
        { keys: ["bread", "dough", "yeast", "bake", "baking"], answer: "**Baking & bread basics:**\n\n* **Weigh ingredients** with a scale — cups vary wildly.\n* Yeast likes **warm (not hot) water** around 38°C / 100°F.\n* **Knead** until the dough passes the *windowpane test* (stretches thin without tearing).\n* Let it **rise until doubled**, and for crisp crusts bake with steam (a tray of hot water in the oven)." },
        { keys: ["vegetable", "vegetables", "roast", "roasting", "broccoli", "carrot", "potato", "potatoes"], answer: "**Brilliant roasted vegetables:**\n\n* **High heat** — 220°C / 425°F — is the secret to caramelised edges.\n* Cut pieces **evenly** and give them **space** on the tray; crowding makes them steam.\n* Toss with oil and salt, and **preheat the tray** so they sizzle on contact.\n* Finish with lemon juice, fresh herbs or a dusting of parmesan." },
        { keys: ["fish", "salmon", "shrimp", "prawn", "prawns", "seafood"], answer: "**Fish & seafood:**\n\n* Cook **hot and fast** — most fish needs just 3–4 minutes per side. Salmon is done at about 52–55°C (it should still look slightly translucent in the centre).\n* **Pat dry** and start skin-side down in a hot, oiled pan; press gently for 10 seconds so the skin stays flat.\n* Shrimp are ready the moment they turn **pink and curl into a loose 'C'** — a tight 'O' means overcooked." },
        { keys: ["beans", "lentils", "chickpeas", "pulses", "dal", "dhal"], answer: "**Beans & lentils:**\n\n* Soak dried beans overnight; **add salt to the cooking water** — it no longer toughens them and seasons them through.\n* Lentils need no soaking: red lentils ~15 min, brown/green 25–30 min.\n* Bloom spices in hot oil or ghee (a *tadka*) and pour over at the end for a huge flavour lift." },
        { keys: ["knife", "chop", "dice", "mince", "slice", "cutting"], answer: "**Knife skills:**\n\n* A **sharp knife is safer** than a dull one — it won't slip.\n* Use the **claw grip**: curl your fingertips under, and let your knuckles guide the blade.\n* Place a damp cloth under the board so it doesn't slide.\n* Cut pieces to **equal sizes** so everything cooks at the same rate." },
        { keys: ["store", "storage", "leftover", "leftovers", "fridge", "freeze", "freezer", "keep fresh"], answer: "**Storing food safely:**\n\n* Cool cooked food **within 2 hours**, then refrigerate in shallow, airtight containers.\n* Most leftovers keep **3–4 days** in the fridge; soups, stews and curries freeze well for 2–3 months.\n* **Reheat until steaming hot** all the way through. Cooked rice should be chilled quickly and eaten within a day." },
        { keys: ["marinate", "marinade", "marinating"], answer: "**Marinating:**\n\n* A good marinade = **fat + acid + salt + aromatics** (e.g. oil, lemon or yoghurt, soy or salt, garlic and spices).\n* Chicken: 2–12 hours. Fish & seafood: only **15–30 minutes** (acid will 'cook' them). Beef & lamb: 4–24 hours.\n* **Pat off excess** marinade before searing, or it will steam rather than brown." },
        { keys: ["soup", "stock", "broth"], answer: "**Soup & stock:**\n\n* Build flavour first: **sweat aromatics** (onion, carrot, celery, garlic) slowly, then add spices and tomato paste and let them toast briefly.\n* **Simmer, never boil hard** — gentle bubbles keep broths clear and flavours clean.\n* Finish with **acid and fresh herbs** (lemon, parsley, coriander) — it brightens the entire bowl." },
      ];
      const kbHit = KITCHEN_KB.find((entry) => hasWord(...entry.keys));

      if (isGreeting) {
        if (contextRecipe) {
          reply = `Salutations, my culinary apprentice! 👨‍🍳 I see you are gazing at the magnificent ${rName}, an authentic masterpiece of ${contextRecipe.originCountry}! \n\nHow can I guide your hands in the kitchen today? Ask me about **substitutions**, **cooking steps**, **nutritional composition**, **pairings**, or the **beautiful history** of this dish!`;
        } else {
          reply = "Salutations, my culinary apprentice! 👨‍🍳 I am **Chef Gusto**, your personal kitchen mentor. My digital recipe stove is running in high-fidelity offline mode, but my knowledge of world flavors is as hot as a wood-fired oven! \n\nWhat are we simmering today? Select a recipe and ask me about substitutions, steps, pairings, or chef secrets!";
        }
      } 
      else if (isSmallTalk) {
        reply = "My kitchen fires are burning bright and my copper pans are polished! 👨‍🍳 I am absolutely thrilled to help you master world flavors today. What ingredient or recipe secrets shall we unlock next, my friend?";
      }
      else if (isThankYou) {
        reply = "You are most welcome, my talented apprentice! 👨‍🍳 May your stove run hot and your seasonings be absolutely perfect. Remember: cooking is an art, and you are the artist! Let me know if you have any other questions!";
      }
      else if (isSpicyAdjustment) {
        reply = "Ah, adjusting the heat—the true mark of a seasoned chef! 🌶️ \n\n* **To raise the heat**: fold in minced fresh chilies, cayenne pepper, red pepper flakes, or a dash of sriracha. Toasting them in the oil early makes the heat blossom!\n* **To soothe the heat**: add a splash of cream, yogurt, or coconut milk. The fats naturally bind to the capsaicin to mellow it down. A sweet note (honey or sugar) or a squeeze of fresh lime juice also balances out excessive spice beautifully.";
      }
      else if (isSubstitution) {
        if (specificIngredientSub) {
          reply = `Ah! A brilliant culinary improvisation! \n\n${specificIngredientSub} \n\nDo you need any other swaps for this dish?`;
        } else if (contextRecipe) {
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
      else if (kbHit && !(contextRecipe && (isSteps || isTrivia))) {
        reply = `Ah, a wonderful question! 👨‍🍳\n\n${kbHit.answer}\n\nShall I help you with anything else in the kitchen?`;
      }
      else if (isSteps) {
        if (contextRecipe && Array.isArray(contextRecipe.instructions)) {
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
\n* **Calories**: approx. **${nf.calories || "N/A"}** kcal
* **Protein**: **${nf.protein || "N/A"}**
* **Carbohydrates**: **${nf.carbs || "N/A"}**
* **Healthy Fats**: **${nf.fat || "N/A"}**
* **Dietary Fiber**: **${nf.fiber || "N/A"}**
\n**Chef Gusto's Health Tip**: To keep this dish incredibly clean and align it with the legendary Mediterranean Blue Zone diet, use cold-pressed extra virgin olive oil, keep sodium moderate, and load up on fresh leafy herbs like cilantro or flat-leaf parsley!`;
        } else {
          reply = "Nutritional awareness is the key to longevity! Most global classics are built on whole foods: plant proteins (lentils, chickpeas, tofu), fresh aromatics (garlic, onion, ginger), and colorful vegetables. This naturally provides high fiber and antioxidants. Select any recipe, and I will display its exact calorie, protein, and macronutrient profile!";
        }
      }
      else if (isTrivia) {
        if (contextRecipe) {
          reply = `Ah! You wish to taste the rich cultural history of ${rName}? Let me paint the picture for you:
\n* **Origin**: ${contextRecipe.originCountry || "N/A"} (${contextRecipe.originRegion || "Ancient regional routes"})
* **History**: ${contextRecipe.cultureAndHistory || "N/A"}
\n**Did You Know?** ${contextRecipe.funFoodFact || "Every traditional recipe has evolved over centuries of migration and trade!"}
\nEvery bite of food carries the legacy of ancient spice routes and human migration. Isn't that beautiful?`;
        } else {
          reply = "Ah, the beautiful tapestry of food history! Did you know that the humble tomato originated in the Andes of South America and was once feared as poisonous when first brought to Europe in the 16th century? Today, it is the soul of Italian pomodoro and Moroccan harira alike! Select a recipe to discover its fascinating regional heritage.";
        }
      }
      else if (isProTips) {
        if (contextRecipe && Array.isArray(contextRecipe.proTips)) {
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
        const topic = message.length > 90 ? message.slice(0, 87) + "..." : message;
        if (contextRecipe) {
          reply = `Ah, a thoughtful question about ${rName}! 👨‍🍳 Here is what I can do from my recipe book right now:\n\n* Say **"steps"** and I'll walk you through the method\n* Say **"pro tips"** for my chef secrets\n* Ask about a **substitution**, **pairing**, **nutrition** or the **history** of the dish\n\nFor your question — *"${topic}"* — my full AI kitchen brain is resting at the moment, but the golden rule for this dish is: **season in layers, taste often, and finish with a touch of acid.**`;
        } else {
          reply = `Ah, a splendid question — *"${topic}"*! 👨‍🍳\n\nMy full AI kitchen brain is resting right now, but my recipe book is open. I can help instantly with:\n\n* **Techniques**: rice, pasta, eggs, searing, roasting, onions, thickening sauces, baking\n* **Substitutions** for almost any ingredient\n* **Pairings, nutrition and food history** for any recipe you open\n\nTry asking something like *"How do I cook perfect rice?"* or open a recipe and ask me for its **steps** or **pro tips**.`;
        }
      }

      return res.json({
        reply: reply,
        source: "fallback",
        fallbackReason: error.message
      });
    }
  });

  // API error handler to catch any unhandled route exceptions and return JSON instead of HTML
  app.use("/api", (err: any, req: any, res: any, next: any) => {
    console.error("Unhandled API error in /api endpoint:", err);
    res.status(500).json({ 
      error: "An internal server error occurred",
      message: err.message || "Unknown server error" 
    });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const PORT = Number(process.env.PORT) || 3000;

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const viteModule = "vite";
    const { createServer: createViteServer } = await import(/* @vite-ignore */ viteModule);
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

// On Vercel the Express app is mounted by the functions in /api instead of listening on a port.
if (!process.env.VERCEL) {
  startServer();
}

export default createApp;
