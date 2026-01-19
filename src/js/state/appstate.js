/**
 * Application State Management
 * Handles state and localStorage persistence
 */

// Storage keys
const STORAGE_KEYS = {
    SAVED_RECIPES: "nutriplan_saved_recipes",
    DAILY_LOG: "nutriplan_daily_log",
    USER_SETTINGS: "nutriplan_user_settings",
};

// Default user settings
const DEFAULT_SETTINGS = {
    calorieGoal: 2000,
    proteinGoal: 50,
    carbsGoal: 250,
    fatGoal: 65,
    fiberGoal: 25,
    waterGoal: 2000,
    waterGlassSize: 250,
    weight: 70,
    height: 170,
    age: 30,
    gender: "male",
    activityLevel: "moderate",
};

// Application state
const state = {
    currentPage: "meals",
    searchQuery: "",
    selectedCategory: null,
    selectedArea: null,
    selectedMeal: null,
    categories: [],
    areas: [],
    meals: [],
    isLoading: false,
    error: null,
    savedRecipes: [],
    dailyLog: {},
    userSettings: { ...DEFAULT_SETTINGS },
};

/**
 * Initialize state from localStorage
 */
export function initializeState() {
    // Load saved recipes
    const savedRecipes = localStorage.getItem(STORAGE_KEYS.SAVED_RECIPES);
    if (savedRecipes) {
        state.savedRecipes = JSON.parse(savedRecipes);
    }
    
    // Load daily log
    const dailyLog = localStorage.getItem(STORAGE_KEYS.DAILY_LOG);
    if (dailyLog) {
        state.dailyLog = JSON.parse(dailyLog);
    }
    
    // Load user settings
    const userSettings = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    if (userSettings) {
        state.userSettings = JSON.parse(userSettings);
    }
    
    return state;
}

/**
 * Get current state
 */
export function getState() {
    return state;
}

export function updateState(updates, persist = false) {
    Object.assign(state, updates);
    
    if (persist) {
        if (updates.savedRecipes !== undefined) {
            localStorage.setItem(STORAGE_KEYS.SAVED_RECIPES, JSON.stringify(state.savedRecipes));
        }
        if (updates.dailyLog !== undefined) {
            localStorage.setItem(STORAGE_KEYS.DAILY_LOG, JSON.stringify(state.dailyLog));
        }
        if (updates.userSettings !== undefined) {
            localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(state.userSettings));
        }
    }
    
    // Dispatch custom event for state changes
    window.dispatchEvent(new CustomEvent("stateChange", { detail: updates }));
}

/**
 * Save a recipe
 */
export function saveRecipe(meal) {
    if (!state.savedRecipes.some(recipe => recipe.idMeal === meal.idMeal)) {
        state.savedRecipes.push({
            ...meal,
            savedAt: new Date().toISOString()
        });
        updateState({ savedRecipes: state.savedRecipes }, true);
    }
}

/**
 * Remove a saved recipe
 */
export function unsaveRecipe(mealId) {
    state.savedRecipes = state.savedRecipes.filter(recipe => recipe.idMeal !== mealId);
    updateState({ savedRecipes: state.savedRecipes }, true);
}

/**
 * Check if recipe is saved
 */
export function isRecipeSaved(mealId) {
    return state.savedRecipes.some(recipe => recipe.idMeal === mealId);
}

/**
 * Log daily nutrition
 */
export function logDailyNutrition(date, mealData) {
    if (!state.dailyLog[date]) {
        state.dailyLog[date] = {
            meals: [],
            totalCalories: 0,
            totalProtein: 0,
            totalCarbs: 0,
            totalFat: 0,
            water: 0
        };
    }
    
    state.dailyLog[date].meals.push(mealData);
    state.dailyLog[date].totalCalories += mealData.calories || 0;
    state.dailyLog[date].totalProtein += mealData.protein || 0;
    state.dailyLog[date].totalCarbs += mealData.carbs || 0;
    state.dailyLog[date].totalFat += mealData.fat || 0;
    
    updateState({ dailyLog: state.dailyLog }, true);
}

/**
 * Update user settings
 */
export function updateUserSettings(settings) {
    state.userSettings = {
        ...state.userSettings,
        ...settings
    };
    updateState({ userSettings: state.userSettings }, true);
}

/**
 * Get today's date string (YYYY-MM-DD)
 */
export function getTodayString() {
    return new Date().toISOString().split("T")[0];
}

/**
 * Get weekly summary
 */
export function getWeeklySummary() {
    const today = new Date();
    const dates = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dates.push(date.toISOString().split("T")[0]);
    }
    
    return dates.map(date => ({
        date: date,
        dayName: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        nutrition: state.dailyLog[date] || { totalCalories: 0 }
    }));
}