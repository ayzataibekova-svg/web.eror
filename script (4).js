// Base URLs for TheMealDB API
const SEARCH_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_URL = "https://www.themealdb.com/api/json/v1/1/random.php";

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const randomBtn = document.getElementById("random-btn");
const recipesContainer = document.getElementById("recipes");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");

// Helper: show error
function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

// Helper: clear error
function clearError() {
  errorEl.textContent = "";
  errorEl.classList.add("hidden");
}

// Helper: create ingredients list from meal object
function getIngredients(meal) {
  const ingredients = [];

  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ing && ing.trim() !== "") {
      ingredients.push(`${ing} — ${measure || ""}`.trim());
    }
  }

  return ingredients;
}

// Render recipes
function renderRecipes(meals) {
  recipesContainer.innerHTML = "";

  if (!meals || meals.length === 0) {
    statusEl.textContent = "No recipes found. Try another keyword.";
    return;
  }

  statusEl.textContent = `Found ${meals.length} recipe(s).`;

  meals.forEach((meal) => {
    const card = document.createElement("div");
    card.className = "recipe-card";

    const img = document.createElement("img");
    img.src = meal.strMealThumb;
    img.alt = meal.strMeal;

    const body = document.createElement("div");
    body.className = "recipe-body";

    const title = document.createElement("h2");
    title.className = "recipe-title";
    title.textContent = meal.strMeal;

    const category = document.createElement("div");
    category.className = "recipe-category";
    category.textContent = `${meal.strCategory || ""} • ${meal.strArea || ""}`;

    const instructions = document.createElement("p");
    instructions.className = "recipe-instructions";
    instructions.textContent = meal.strInstructions;

    const ingredientsEl = document.createElement("div");
    ingredientsEl.className = "recipe-ingredients";
    const list = getIngredients(meal);
    ingredientsEl.innerHTML =
      "<strong>Ingredients:</strong>" +
      (list.length ? list.join("<br>") : "No data");

    body.appendChild(title);
    body.appendChild(category);
    body.appendChild(instructions);
    body.appendChild(ingredientsEl);

    card.appendChild(img);
    card.appendChild(body);

    recipesContainer.appendChild(card);
  });
}

// Fetch recipes by search term
async function searchRecipes(query) {
  clearError();
  statusEl.textContent = "Searching recipes...";
  recipesContainer.innerHTML = "";

  try {
    const res = await fetch(SEARCH_URL + encodeURIComponent(query));

    if (!res.ok) {
      throw new Error("Network error: " + res.status);
    }

    const data = await res.json();
    renderRecipes(data.meals);
  } catch (err) {
    console.error(err);
    showError("Failed to load recipes. Please try again later.");
    statusEl.textContent = "";
  }
}

// Fetch random recipe
async function getRandomRecipe() {
  clearError();
  statusEl.textContent = "Loading random recipe...";
  recipesContainer.innerHTML = "";

  try {
    const res = await fetch(RANDOM_URL);

    if (!res.ok) {
      throw new Error("Network error: " + res.status);
    }

    const data = await res.json();
    renderRecipes(data.meals);
  } catch (err) {
    console.error(err);
    showError("Failed to load a random recipe.");
    statusEl.textContent = "";
  }
}

// Event listeners
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (!query) {
    showError("Please enter a search term, e.g. 'chicken'.");
    return;
  }
  searchRecipes(query);
});

randomBtn.addEventListener("click", () => {
  getRandomRecipe();
});

// Enter key = search
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

// Load some default recipes on start (e.g. "chicken")
searchRecipes("chicken");
