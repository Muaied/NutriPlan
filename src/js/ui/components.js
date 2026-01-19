/**
 * UI Component Templates
 * HTML template generators for various UI components
 */

/**
 * Create a meal/recipe card
 */
export function createMealCard(meal) {
    return `
        <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${meal.idMeal}">
            <div class="relative h-48 overflow-hidden">
                <img 
                    class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    src="${meal.strMealThumb}" 
                    alt="${meal.strMeal}"
                    loading="lazy"
                />
                <div class="absolute bottom-3 left-3 flex gap-2">
                    ${meal.strCategory ? `
                        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">
                            <i class="fa-solid fa-tag text-emerald-600 mr-1"></i>${meal.strCategory}
                        </span>
                    ` : ""}
                    ${meal.strArea ? `
                        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">
                            <i class="fa-solid fa-globe text-blue-600 mr-1"></i>${meal.strArea}
                        </span>
                    ` : ""}
                </div>
            </div>
            <div class="p-4">
                <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                    ${meal.strMeal}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                    ${meal.strInstructions ? meal.strInstructions.substring(0, 100) + "..." : "Delicious recipe to try!"}
                </p>
                <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-gray-900">
                        <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                        ${meal.strCategory || "Various"}
                    </span>
                    <span class="font-semibold text-gray-500">
                        <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                        ${meal.strArea || "International"}
                    </span>
                </div>
            </div>
        </div>
    `;
}

/**
 * Create a category card
 */
export function createCategoryCard(category) {
    const categoryStyles = {
        Beef: { bg: "from-red-50 to-rose-50", border: "border-red-200", icon: "fa-drumstick-bite" },
        Chicken: { bg: "from-amber-50 to-orange-50", border: "border-amber-200", icon: "fa-drumstick-bite" },
        Dessert: { bg: "from-pink-50 to-rose-50", border: "border-pink-200", icon: "fa-cake-candles" },
        Seafood: { bg: "from-cyan-50 to-blue-50", border: "border-cyan-200", icon: "fa-fish" },
        Vegetarian: { bg: "from-lime-50 to-green-50", border: "border-lime-200", icon: "fa-seedling" },
        Pasta: { bg: "from-yellow-50 to-amber-50", border: "border-yellow-200", icon: "fa-bowl-food" },
    };
    
    const style = categoryStyles[category.strCategory] || { 
        bg: "from-slate-50 to-gray-50", 
        border: "border-slate-200", 
        icon: "fa-utensils" 
    };
    
    return `
        <div class="category-card bg-gradient-to-br ${style.bg} rounded-xl p-3 border ${style.border} hover:shadow-md cursor-pointer transition-all group" data-category="${category.strCategory}">
            <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                    <i class="fa-solid ${style.icon} text-white text-sm"></i>
                </div>
                <div>
                    <h3 class="text-sm font-bold text-gray-900">${category.strCategory}</h3>
                </div>
            </div>
        </div>
    `;
}

/**
 * Create loading spinner
 */
export function createLoadingSpinner() {
    return `
        <div class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
    `;
}

/**
 * Create empty state message
 */
export function createEmptyState(message, icon = "fa-search") {
    return `
        <div class="flex flex-col items-center justify-center py-12 text-center">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <i class="fa-solid ${icon} text-gray-400 text-2xl"></i>
            </div>
            <p class="text-gray-500 text-lg">${message}</p>
        </div>
    `;
}

/**
 * Create area filter buttons
 */
export function createAreaFilters(areas, selectedArea = null) {
    return `
        <button class="area-filter-btn px-4 py-2 ${!selectedArea ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-700"} rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 hover:text-white transition-all" data-area="">
            All Cuisines
        </button>
        ${areas.map(area => `
            <button class="area-filter-btn px-4 py-2 ${selectedArea === area.strArea ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-700"} rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all" data-area="${area.strArea}">
                ${area.strArea}
            </button>
        `).join("")}
    `;
}

/**
 * Create skeleton loading card
 */
export function createSkeletonCard() {
    return `
        <div class="bg-white rounded-xl overflow-hidden shadow-sm animate-pulse">
            <div class="h-48 bg-gray-200"></div>
            <div class="p-4">
                <div class="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
                <div class="h-3 bg-gray-200 rounded mb-3 w-full"></div>
                <div class="flex justify-between">
                    <div class="h-3 bg-gray-200 rounded w-16"></div>
                    <div class="h-3 bg-gray-200 rounded w-12"></div>
                </div>
            </div>
        </div>
    `;
}