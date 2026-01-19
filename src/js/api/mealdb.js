/**
 * TheMealDB API Module
 * Base URL: https://www.themealdb.com/api/json/v1/1/
 */

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

export async function searchMealsByName(query) {
    try {
        const response = await fetch(`${BASE_URL}/search.php?s=${encodeURIComponent(query)}`);
        const data = await response.json();
        return data.meals || [];
    } catch (error) {
        console.error("Error searching meals by name:", error);
        return [];
    }
}
export async function searchMealsByFirstLetter(letter) {
    try {
        const response = await fetch(`${BASE_URL}/search.php?f=${letter}`);
        const data = await response.json();
        return data.meals || [];
    } catch (error) {
        console.error("Error searching meals by letter:", error);
        return [];
    }
}

export async function filterMealsByCategory(category) {
    try {
        const response = await fetch(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
        const data = await response.json();
        return data.meals || [];
    } catch (error) {
        console.error("Error filtering meals by category:", error);
        return [];
    }
}

export async function filterMealsByArea(area) {
    try {
        const response = await fetch(`${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`);
        const data = await response.json();
        return data.meals || [];
    } catch (error) {
        console.error("Error filtering meals by area:", error);
        return [];
    }
}

export async function getAllCategories() {
    try {
        const response = await fetch(`${BASE_URL}/categories.php`);
        const data = await response.json();
        return data.categories || [];
    } catch (error) {
        console.error("Error fetching categories:", error);
        return [];
    }
}

export async function getAreaList() {
    try {
        const response = await fetch(`${BASE_URL}/list.php?a=list`);
        const data = await response.json();
        return data.meals || [];
    } catch (error) {
        console.error("Error fetching area list:", error);
        return [];
    }
}

export async function getMealById(id) {
    try {
        const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
        const data = await response.json();
        return data.meals ? data.meals[0] : null;
    } catch (error) {
        console.error("Error fetching meal by ID:", error);
        return null;
    }
}

export async function getRandomMeal() {
    try {
        const response = await fetch(`${BASE_URL}/random.php`);
        const data = await response.json();
        return data.meals ? data.meals[0] : null;
    } catch (error) {
        console.error("Error fetching random meal:", error);
        return null;
    }
}

export function extractIngredients(meal) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
            ingredients.push({
                ingredient: ingredient.trim(),
                measure: measure ? measure.trim() : ""
            });
        }
    }
    return ingredients;
}

export function parseInstructions(instructions) {
    if (!instructions) return [];
    
    return instructions
        .split(/(?:\r\n|\r|\n)+/)
        .map(step => step.trim())
        .filter(step => step.length > 0)
        .map(step => step.replace(/^\d+[\.\)]\s*/, ""));
}