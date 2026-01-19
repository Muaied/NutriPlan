/**
 * NutriPlan - Main Application Entry Point
 * Food, Nutrition & Fitness Planner
 */

import * as MealAPI from './api/mealdb.js';
import * as ProductAPI from './api/openfoodfacts.js';
import * as AppState from './state/appstate.js';
import * as UI from './ui/components.js';

class NutriPlanApp {
    constructor() {
        this.state = AppState.initializeState();
        this.currentPage = "meals";
        this.debounceTimer = null;
        this.init();
    }

    async init() {
        console.log("🥗 NutriPlan App Initializing...");
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load initial data
        await this.loadInitialData();
        
        // Render initial page
        this.renderPage("meals");
        
        // Hide loading overlay
        this.hideLoadingOverlay();
        
        console.log(" NutriPlan App Ready!");
    }

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Navigation links
        document.querySelectorAll("#sidebar nav a").forEach(link => {
            link.addEventListener("click", (e) => this.handleNavigation(e));
        });

        // Search input
        const searchInput = document.querySelector('#search-filters-section input[type="text"]');
        if (searchInput) {
            searchInput.addEventListener("input", (e) => this.handleSearch(e));
            searchInput.addEventListener("keypress", (e) => {
                if (e.key === "Enter") {
                    this.performSearch(e.target.value);
                }
            });
        }

        // Global click handlers
        document.addEventListener("click", (e) => this.handleGlobalClick(e));

        // State change listener
        window.addEventListener("stateChange", (e) => this.handleStateChange(e));
    }

    /**
     * Handle navigation between pages
     */
    handleNavigation(e) {
        e.preventDefault();
        const linkText = e.currentTarget.querySelector("span")?.textContent?.toLowerCase() || "";
        
        let page = "meals";
        if (linkText.includes("meals") || linkText.includes("recipes")) {
            page = "meals";
        } else if (linkText.includes("products") || linkText.includes("scanner")) {
            page = "products";
        } else if (linkText.includes("food log") || linkText.includes("log")) {
            page = "foodlog";
        } else if (linkText.includes("settings")) {
            page = "settings";
        }
        
        this.navigateTo(page);
    }

    /**
     * Navigate to a specific page
     */
    navigateTo(page) {
        this.currentPage = page;
        this.renderPage(page);
        this.updateActiveNavLink(page);
    }

    /**
     * Update active navigation link styling
     */
    updateActiveNavLink(page) {
        document.querySelectorAll("#sidebar nav a").forEach(link => {
            const linkText = link.querySelector("span")?.textContent?.toLowerCase() || "";
            let linkPage = "meals";
            
            if (linkText.includes("meals") || linkText.includes("recipes")) linkPage = "meals";
            else if (linkText.includes("products")) linkPage = "products";
            else if (linkText.includes("food log")) linkPage = "foodlog";
            else if (linkText.includes("settings")) linkPage = "settings";
            
            if (linkPage === page) {
                link.classList.add("bg-emerald-50", "text-emerald-700");
                link.classList.remove("text-gray-600", "hover:bg-gray-50");
            } else {
                link.classList.remove("bg-emerald-50", "text-emerald-700");
                link.classList.add("text-gray-600", "hover:bg-gray-50");
            }
        });
    }

    /**
     * Handle global click events
     */
    handleGlobalClick(e) {
        // Recipe card click
        if (e.target.closest(".recipe-card")) {
            const mealId = e.target.closest(".recipe-card").dataset.mealId;
            this.showMealDetail(mealId);
        }

        // Category card click
        if (e.target.closest(".category-card")) {
            const category = e.target.closest(".category-card").dataset.category;
            this.filterByCategory(category);
        }

        // Area filter click
        if (e.target.closest(".area-filter-btn")) {
            const area = e.target.closest(".area-filter-btn").dataset.area;
            this.filterByArea(area);
        }
    }

    /**
     * Handle search input with debouncing
     */
    handleSearch(e) {
        const query = e.target.value.trim();
        
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            if (query.length >= 2) {
                this.performSearch(query);
            } else if (query.length === 0) {
                this.loadAllRecipes();
            }
        }, 300);
    }

    /**
     * Perform search
     */
    async performSearch(query) {
        AppState.updateState({ isLoading: true, searchQuery: query });
        
        const grid = document.querySelector("#all-recipes-section .grid");
        if (grid) grid.innerHTML = UI.createLoadingSpinner();

        try {
            const meals = await MealAPI.searchMealsByName(query);
            AppState.updateState({ meals: meals, isLoading: false });
            this.renderRecipeGrid(meals);
            
            const countText = document.querySelector("#all-recipes-section p.text-gray-600");
            if (countText) {
                countText.textContent = `Showing ${meals.length} recipes for "${query}"`;
            }
        } catch (error) {
            console.error("Search error:", error);
            AppState.updateState({ isLoading: false, error: error.message });
        }
    }

    /**
     * Load initial data from API
     */
    async loadInitialData() {
        try {
            // Load categories
            const categories = await MealAPI.getAllCategories();
            AppState.updateState({ categories: categories });

            // Load areas
            const areas = await MealAPI.getAreaList();
            AppState.updateState({ areas: areas });

            // Load initial recipes
            const meals = await MealAPI.searchMealsByName("chicken");
            AppState.updateState({ meals: meals });
        } catch (error) {
            console.error("Error loading initial data:", error);
        }
    }

    /**
     * Load all recipes (default view)
     */
    async loadAllRecipes() {
        const meals = await MealAPI.searchMealsByName("chicken");
        AppState.updateState({ meals: meals });
        this.renderRecipeGrid(meals);
    }

    /**
     * Render the current page
     */
    renderPage(page) {
        this.updateHeader(page);
        
        switch (page) {
            case "meals":
                this.showMealsPage();
                break;
            case "products":
                this.showProductsPage();
                break;
            case "foodlog":
                this.showFoodLogPage();
                break;
            case "settings":
                this.showSettingsPage();
                break;
        }
    }

    /**
     * Update page header
     */
    updateHeader(page) {
        const titleEl = document.querySelector("#header h1");
        const subtitleEl = document.querySelector("#header p");
        
        const headers = {
            meals: {
                title: "Meals & Recipes",
                subtitle: "Discover delicious and nutritious recipes tailored for you"
            },
            products: {
                title: "Product Scanner",
                subtitle: "Search packaged foods by name or barcode"
            },
            foodlog: {
                title: "Food Log",
                subtitle: "Track your daily nutrition and food intake"
            },
            settings: {
                title: "Settings",
                subtitle: "Customize your goals and preferences"
            }
        };
        
        if (titleEl && headers[page]) titleEl.textContent = headers[page].title;
        if (subtitleEl && headers[page]) subtitleEl.textContent = headers[page].subtitle;
    }

    /**
     * Show meals page
     */
    showMealsPage() {
        this.toggleSections(["search-filters-section", "meal-categories-section", "all-recipes-section"], true);
        this.toggleSections(["products-section", "foodlog-section", "settings-section"], false);
        
        this.renderCategories();
        this.renderRecipeGrid(AppState.getState().meals);
        this.renderAreaFilters();
    }

    /**
     * Toggle section visibility
     */
    toggleSections(sectionIds, visible) {
        sectionIds.forEach(id => {
            const section = document.getElementById(id);
            if (section) {
                section.style.display = visible ? "" : "none";
            }
        });
    }

    /**
     * Render meal categories
     */
    renderCategories() {
        const categoriesSection = document.getElementById("meal-categories-section");
        if (!categoriesSection) return;
        
        const grid = categoriesSection.querySelector(".grid");
        if (!grid) return;
        
        const categories = AppState.getState().categories || [];
        grid.innerHTML = categories.slice(0, 12).map(cat => UI.createCategoryCard(cat)).join("");
    }

    /**
     * Render recipe grid
     */
    renderRecipeGrid(meals) {
        const grid = document.querySelector("#all-recipes-section .grid");
        if (!grid) return;

        if (!meals || meals.length === 0) {
            grid.innerHTML = UI.createEmptyState("No recipes found. Try a different search term.");
            return;
        }

        grid.innerHTML = meals.map(meal => UI.createMealCard(meal)).join("");
        
        const countText = document.querySelector("#all-recipes-section p.text-gray-600");
        if (countText) {
            countText.textContent = `Showing ${meals.length} recipes`;
        }
    }

    /**
     * Render area filters
     */
    renderAreaFilters() {
        const filterContainer = document.querySelector("#search-filters-section .flex.items-center.gap-3");
        if (!filterContainer) return;
        
        const areas = AppState.getState().areas || [];
        const selectedArea = AppState.getState().selectedArea;
        filterContainer.innerHTML = UI.createAreaFilters(areas.slice(0, 10), selectedArea);
    }

    /**
     * Filter recipes by category
     */
    async filterByCategory(category) {
        AppState.updateState({ selectedCategory: category, isLoading: true });
        
        const grid = document.querySelector("#all-recipes-section .grid");
        if (grid) grid.innerHTML = UI.createLoadingSpinner();

        try {
            const meals = await MealAPI.filterMealsByCategory(category);
            const fullMeals = await Promise.all(
                meals.slice(0, 20).map(meal => MealAPI.getMealById(meal.idMeal))
            );
            
            AppState.updateState({ meals: fullMeals.filter(m => m), isLoading: false });
            this.renderRecipeGrid(fullMeals.filter(m => m));
            
            const countText = document.querySelector("#all-recipes-section p.text-gray-600");
            if (countText) {
                countText.textContent = `Showing ${fullMeals.length} ${category} recipes`;
            }
        } catch (error) {
            console.error("Filter error:", error);
            AppState.updateState({ isLoading: false });
        }
    }

    /**
     * Filter recipes by area
     */
    async filterByArea(area) {
        AppState.updateState({ selectedArea: area, isLoading: true });
        
        const grid = document.querySelector("#all-recipes-section .grid");
        if (grid) grid.innerHTML = UI.createLoadingSpinner();

        try {
            let meals;
            if (area) {
                meals = await MealAPI.filterMealsByArea(area);
                const fullMeals = await Promise.all(
                    meals.slice(0, 20).map(meal => MealAPI.getMealById(meal.idMeal))
                );
                meals = fullMeals.filter(m => m);
            } else {
                meals = await MealAPI.searchMealsByName("chicken");
            }
            
            AppState.updateState({ meals: meals, isLoading: false });
            this.renderRecipeGrid(meals);
            
            const countText = document.querySelector("#all-recipes-section p.text-gray-600");
            if (countText) {
                countText.textContent = area ? `Showing ${meals.length} ${area} recipes` : `Showing ${meals.length} recipes`;
            }
        } catch (error) {
            console.error("Filter error:", error);
            AppState.updateState({ isLoading: false });
        }
    }

    /**
     * Show meal detail modal
     */
    async showMealDetail(mealId) {
        console.log("Opening meal detail for:", mealId);
        // Implementation for meal detail modal
    }

    /**
     * Show products page
     */
    showProductsPage() {
        this.toggleSections(["products-section"], true);
        this.toggleSections(["search-filters-section", "meal-categories-section", "all-recipes-section", "foodlog-section", "settings-section"], false);
        
        this.renderProductsSection();
    }

    /**
     * Render products section
     */
    async renderProductsSection() {
        let section = document.getElementById("products-section");
        
        if (!section) {
            section = document.createElement("section");
            section.id = "products-section";
            section.className = "px-8 py-8 bg-gray-50 min-h-screen";
            
            const mainContent = document.getElementById("main-content");
            const footer = document.getElementById("footer");
            mainContent.insertBefore(section, footer);
        }
        
        section.style.display = "";
        
        const categories = ProductAPI.getPopularCategories();
        
        section.innerHTML = `
            <div class="max-w-7xl mx-auto">
                <!-- Search Header -->
                <div class="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 mb-6 text-white">
                    <h2 class="text-2xl font-bold mb-2">
                        <i class="fa-solid fa-barcode mr-2"></i>
                        Product Search & Barcode Scanner
                    </h2>
                    <p class="opacity-90 mb-4">Search for packaged food products to view nutrition information</p>
                    
                    <div class="flex gap-3">
                        <div class="flex-1 relative">
                            <input type="text" id="product-search-input" 
                                placeholder="Search by product name (e.g., Cheerios, Nutella, Coca-Cola...)" 
                                class="w-full px-5 py-3.5 pr-12 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50"/>
                            <i class="fa-solid fa-search absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        </div>
                        <button id="search-product-btn" class="px-6 py-3.5 bg-white text-emerald-700 rounded-xl font-semibold hover:bg-gray-100 transition-all">
                            Search
                        </button>
                    </div>
                    
                    <div class="flex items-center gap-4 mt-4">
                        <div class="flex-1 h-px bg-white/30"></div>
                        <span class="text-sm opacity-80">or</span>
                        <div class="flex-1 h-px bg-white/30"></div>
                    </div>
                    
                    <div class="mt-4 flex gap-3">
                        <div class="flex-1 relative">
                            <input type="text" id="barcode-input" 
                                placeholder="Enter barcode number (e.g., 7613034626844)" 
                                class="w-full px-5 py-3.5 pr-12 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50"/>
                            <i class="fa-solid fa-barcode absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        </div>
                        <button id="lookup-barcode-btn" class="px-6 py-3.5 bg-amber-500 text-white rounded-xl font-semibold hover:bg-amber-600 transition-all">
                            <i class="fa-solid fa-search mr-2"></i>Lookup
                        </button>
                    </div>
                </div>
                
                <!-- Nutrition Grade Filter -->
                <div class="flex items-center gap-4 mb-6">
                    <span class="text-sm font-medium text-gray-700">Filter by Nutri-Score:</span>
                    <div class="flex gap-2">
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-gray-200 ring-2 ring-gray-900" data-grade="">All</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-green-100 text-green-700 hover:bg-green-200" data-grade="a">A</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-lime-100 text-lime-700 hover:bg-lime-200" data-grade="b">B</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-yellow-100 text-yellow-700 hover:bg-yellow-200" data-grade="c">C</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-orange-100 text-orange-700 hover:bg-orange-200" data-grade="d">D</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-red-100 text-red-700 hover:bg-red-200" data-grade="e">E</button>
                    </div>
                </div>
                
                <!-- Category Buttons -->
                <div class="mb-6">
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Browse by Category</h3>
                    <div class="flex gap-3 overflow-x-auto pb-2">
                        ${categories.map(cat => UI.createProductCategoryButton(cat)).join("")}
                    </div>
                </div>

                <!-- Results Info -->
                <div class="flex items-center justify-between mb-4">
                    <p id="products-count" class="text-sm text-gray-600">Search for products to see results</p>
                </div>

                <!-- Products Grid -->
                <div class="grid grid-cols-4 gap-5" id="products-grid">
                    <div class="col-span-4 text-center py-12">
                        <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="fa-solid fa-box-open text-gray-400 text-3xl"></i>
                        </div>
                        <p class="text-gray-500 text-lg mb-2">No products to display</p>
                        <p class="text-gray-400 text-sm">Search for a product or browse by category</p>
                    </div>
                </div>
            </div>
        `;
        
        this.setupProductsListeners();
    }

    /**
     * Setup product page event listeners
     */
    setupProductsListeners() {
        // Search button
        document.getElementById("search-product-btn")?.addEventListener("click", () => {
            const query = document.getElementById("product-search-input")?.value.trim();
            if (query) this.searchProducts(query);
        });
        
        // Search input enter key
        document.getElementById("product-search-input")?.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                const query = e.target.value.trim();
                if (query) this.searchProducts(query);
            }
        });
        
        // Barcode lookup button
        document.getElementById("lookup-barcode-btn")?.addEventListener("click", () => {
            const barcode = document.getElementById("barcode-input")?.value.trim();
            if (barcode) this.lookupBarcode(barcode);
        });
        
        // Barcode input enter key
        document.getElementById("barcode-input")?.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                const barcode = e.target.value.trim();
                if (barcode) this.lookupBarcode(barcode);
            }
        });
        
        // Nutri-score filters
        document.querySelectorAll(".nutri-score-filter").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".nutri-score-filter").forEach(b => {
                    b.classList.remove("ring-2", "ring-gray-900");
                });
                btn.classList.add("ring-2", "ring-gray-900");
                
                const grade = btn.dataset.grade;
                const query = document.getElementById("product-search-input")?.value.trim() || "";
                if (query) this.searchProducts(query, grade);
            });
        });
        
        // Product card clicks
        document.getElementById("products-grid")?.addEventListener("click", (e) => {
            const card = e.target.closest(".product-card");
            if (card) {
                const barcode = card.dataset.barcode;
                this.showProductDetail(barcode);
            }
        });
    }

    /**
     * Search products
     */
    async searchProducts(query, nutritionGrade = null) {
        const grid = document.getElementById("products-grid");
        const count = document.getElementById("products-count");
        
        if (!grid) return;
        
        grid.innerHTML = UI.createLoadingSpinner();
        
        try {
            const result = await ProductAPI.searchProducts(query, nutritionGrade);
            
            if (result.products.length > 0) {
                grid.innerHTML = result.products.map(p => UI.createProductCard(p)).join("");
                if (count) count.textContent = `Found ${result.count} products for "${query}"`;
            } else {
                grid.innerHTML = UI.createEmptyState(`No products found for "${query}"`, "fa-box-open");
                if (count) count.textContent = `No products found for "${query}"`;
            }
        } catch (error) {
            console.error("Product search error:", error);
            grid.innerHTML = UI.createEmptyState("Error searching products. Please try again.", "fa-exclamation-circle");
            this.showNotification("Failed to search products", "error");
        }
    }

    /**
     * Lookup product by barcode
     */
    async lookupBarcode(barcode) {
        const grid = document.getElementById("products-grid");
        const count = document.getElementById("products-count");
        
        if (!grid) return;
        
        grid.innerHTML = UI.createLoadingSpinner();
        
        try {
            const product = await ProductAPI.getProductByBarcode(barcode);
            
            if (product) {
                grid.innerHTML = UI.createProductCard(product);
                if (count) count.textContent = `Found product: ${product.name}`;
                this.showProductDetail(barcode);
            } else {
                grid.innerHTML = UI.createEmptyState(`No product found with barcode: ${barcode}`, "fa-barcode");
                if (count) count.textContent = `No product found with barcode: ${barcode}`;
                this.showNotification("Product not found in database", "error");
            }
        } catch (error) {
            console.error("Barcode lookup error:", error);
            grid.innerHTML = UI.createEmptyState("Error looking up barcode", "fa-exclamation-circle");
            this.showNotification("Failed to lookup barcode", "error");
        }
    }

    /**
     * Show product detail modal
     */
    async showProductDetail(barcode) {
        try {
            const product = await ProductAPI.getProductByBarcode(barcode);
            if (!product) {
                this.showNotification("Product not found", "error");
                return;
            }
            
            const modal = document.createElement("div");
            modal.className = "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4";
            modal.id = "product-detail-modal";
            
            modal.innerHTML = `
                <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                    <div class="p-6">
                        <div class="flex items-start gap-4 mb-6">
                            <div class="w-24 h-24 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                                ${product.image ? `
                                    <img src="${product.image}" alt="${product.name}" class="w-full h-full object-contain"/>
                                ` : `
                                    <i class="fa-solid fa-box text-gray-400 text-3xl"></i>
                                `}
                            </div>
                            <div class="flex-1">
                                <p class="text-sm text-emerald-600 font-semibold mb-1">${product.brand || "Unknown Brand"}</p>
                                <h2 class="text-xl font-bold text-gray-900 mb-2">${product.name}</h2>
                                <p class="text-sm text-gray-500">${product.quantity || ""}</p>
                            </div>
                            <button class="close-modal text-gray-400 hover:text-gray-600">
                                <i class="fa-solid fa-times text-2xl"></i>
                            </button>
                        </div>
                        
                        <div class="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 mb-4 border border-emerald-200">
                            <h3 class="font-bold text-gray-900 mb-3">Nutrition Facts (per 100g)</h3>
                            <div class="grid grid-cols-4 gap-3 mb-3">
                                <div class="text-center">
                                    <p class="text-lg font-bold text-emerald-600">${product.nutrition.protein.toFixed(1)}g</p>
                                    <p class="text-xs text-gray-500">Protein</p>
                                </div>
                                <div class="text-center">
                                    <p class="text-lg font-bold text-blue-600">${product.nutrition.carbs.toFixed(1)}g</p>
                                    <p class="text-xs text-gray-500">Carbs</p>
                                </div>
                                <div class="text-center">
                                    <p class="text-lg font-bold text-purple-600">${product.nutrition.fat.toFixed(1)}g</p>
                                    <p class="text-xs text-gray-500">Fat</p>
                                </div>
                                <div class="text-center">
                                    <p class="text-lg font-bold text-orange-600">${Math.round(product.nutrition.calories)}</p>
                                    <p class="text-xs text-gray-500">Calories</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="flex gap-3">
                            <button class="log-product-btn flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700">
                                <i class="fa-solid fa-clipboard-list mr-2"></i>Log to Food Diary
                            </button>
                            <button class="close-modal flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Close handlers
            modal.querySelectorAll(".close-modal").forEach(btn => {
                btn.addEventListener("click", () => modal.remove());
            });
            
            modal.addEventListener("click", (e) => {
                if (e.target === modal) modal.remove();
            });
            
            // Log product handler
            modal.querySelector(".log-product-btn")?.addEventListener("click", () => {
                this.logProductToFoodLog(product);
                modal.remove();
            });
            
        } catch (error) {
            console.error("Error showing product detail:", error);
            this.showNotification("Failed to load product details", "error");
        }
    }

    /**
     * Log product to food log
     */
    logProductToFoodLog(product) {
        const today = AppState.getTodayString();
        const dailyLog = AppState.getState().dailyLog || {};
        
        if (!dailyLog[today]) {
            dailyLog[today] = {
                meals: [],
                totalCalories: 0,
                totalProtein: 0,
                totalCarbs: 0,
                totalFat: 0
            };
        }
        
        dailyLog[today].meals.push({
            type: "product",
            name: product.name,
            brand: product.brand,
            barcode: product.barcode,
            nutrition: product.nutrition,
            loggedAt: new Date().toISOString()
        });
        
        dailyLog[today].totalCalories += Math.round(product.nutrition.calories);
        dailyLog[today].totalProtein += Math.round(product.nutrition.protein);
        dailyLog[today].totalCarbs += Math.round(product.nutrition.carbs);
        dailyLog[today].totalFat += Math.round(product.nutrition.fat);
        
        AppState.updateState({ dailyLog }, true);
        this.showNotification(`${product.name} logged to your food diary!`, "success");
    }

    /**
     * Show food log page
     */
    showFoodLogPage() {
        this.toggleSections(["foodlog-section"], true);
        this.toggleSections(["search-filters-section", "meal-categories-section", "all-recipes-section", "products-section", "settings-section"], false);
        
        this.renderFoodLogSection();
    }

    /**
     * Render food log section
     */
    renderFoodLogSection() {
        let section = document.getElementById("foodlog-section");
        
        if (!section) {
            section = document.createElement("section");
            section.id = "foodlog-section";
            section.className = "px-8 py-8 bg-gray-50 min-h-screen";
            
            const mainContent = document.getElementById("main-content");
            const footer = document.getElementById("footer");
            mainContent.insertBefore(section, footer);
        }
        
        section.style.display = "";
        
        const today = AppState.getTodayString();
        const dailyLog = AppState.getState().dailyLog || {};
        const todayData = dailyLog[today] || {
            meals: [],
            totalCalories: 0,
            totalProtein: 0,
            totalCarbs: 0,
            totalFat: 0
        };
        
        const weekData = this.getWeeklyData();
        
        section.innerHTML = `
            <div class="max-w-7xl mx-auto">
                <!-- Today's Nutrition Summary -->
                <div class="bg-white rounded-2xl p-6 mb-6 border-2 border-gray-200">
                    <h3 class="text-lg font-bold text-gray-900 mb-4">
                        <i class="fa-solid fa-fire text-orange-500 mr-2"></i>
                        Today's Nutrition
                    </h3>
                    
                    <!-- Progress Bars -->
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        ${this.renderNutritionProgress("Calories", todayData.totalCalories, 2000, "kcal", "emerald")}
                        ${this.renderNutritionProgress("Protein", todayData.totalProtein, 50, "g", "blue")}
                        ${this.renderNutritionProgress("Carbs", todayData.totalCarbs, 250, "g", "amber")}
                        ${this.renderNutritionProgress("Fat", todayData.totalFat, 65, "g", "purple")}
                    </div>
                    
                    <!-- Logged Items -->
                    <div class="border-t border-gray-200 pt-4">
                        <div class="flex items-center justify-between mb-3">
                            <h4 class="text-sm font-semibold text-gray-700">Logged Items (${todayData.meals.length})</h4>
                            ${todayData.meals.length > 0 ? `
                                <button id="clear-foodlog" class="text-red-500 hover:text-red-600 text-sm font-medium">
                                    <i class="fa-solid fa-trash mr-1"></i>Clear All
                                </button>
                            ` : ""}
                        </div>
                        
                        ${this.renderLoggedItems(todayData.meals)}
                    </div>
                </div>
                
                <!-- Weekly Overview -->
                <div class="bg-white rounded-2xl p-6 mb-6 border-2 border-gray-200">
                    <h3 class="text-lg font-bold text-gray-900 mb-4">
                        <i class="fa-solid fa-calendar-week text-indigo-500 mr-2"></i>
                        Weekly Overview
                    </h3>
                    
                    <div class="grid grid-cols-7 gap-2">
                        ${weekData.map(day => `
                            <div class="text-center ${day.isToday ? 'bg-indigo-100 rounded-xl p-2' : 'p-2'}">
                                <p class="text-xs text-gray-500 mb-1">${day.dayName}</p>
                                <p class="text-sm font-medium text-gray-900">${day.date}</p>
                                <div class="mt-2 ${day.calories > 0 ? 'text-emerald-600' : 'text-gray-300'}">
                                    <p class="text-lg font-bold">${day.calories}</p>
                                    <p class="text-xs">kcal</p>
                                </div>
                                ${day.itemCount > 0 ? `<p class="text-xs text-gray-400 mt-1">${day.itemCount} items</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        
        this.setupFoodLogListeners();
    }

    /**
     * Render nutrition progress bar
     */
    renderNutritionProgress(label, current, goal, unit, color) {
        const percentage = Math.min(Math.round((current / goal) * 100), 100);
        const isOver = current > goal;
        
        return `
            <div class="bg-gray-50 rounded-xl p-4">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-medium text-gray-700">${label}</span>
                    <span class="text-xs ${isOver ? 'text-red-500' : `text-${color}-600`}">${percentage}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                    <div class="h-2.5 rounded-full ${isOver ? 'bg-red-500' : `bg-${color}-500`}" style="width: ${percentage}%"></div>
                </div>
                <div class="flex items-center justify-between text-xs">
                    <span class="font-bold ${isOver ? 'text-red-600' : `text-${color}-600`}">${current} ${unit}</span>
                    <span class="text-gray-400">/ ${goal} ${unit}</span>
                </div>
            </div>
        `;
    }

    /**
     * Render logged food items
     */
    renderLoggedItems(meals) {
        if (meals.length === 0) {
            return `
                <div class="text-center py-12">
                    <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fa-solid fa-utensils text-gray-300 text-3xl"></i>
                    </div>
                    <p class="text-gray-500 font-medium mb-2">No food logged today</p>
                    <p class="text-gray-400 text-sm mb-4">Start tracking your nutrition by logging meals or scanning products</p>
                    <div class="flex justify-center gap-3">
                        <button class="browse-recipes-btn inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all">
                            <i class="fa-solid fa-plus"></i>
                            Browse Recipes
                        </button>
                        <button class="scan-product-btn inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all">
                            <i class="fa-solid fa-barcode"></i>
                            Scan Product
                        </button>
                    </div>
                </div>
            `;
        }
        
        return `
            <div class="space-y-3 max-h-96 overflow-y-auto">
                ${meals.map((meal, index) => `
                    <div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
                        <div class="flex items-center gap-4">
                            <div class="w-14 h-14 ${meal.type === 'product' ? 'bg-blue-100' : 'bg-emerald-100'} rounded-xl flex items-center justify-center">
                                <i class="fa-solid fa-${meal.type === 'product' ? 'box' : 'utensils'} ${meal.type === 'product' ? 'text-blue-600' : 'text-emerald-600'} text-xl"></i>
                            </div>
                            <div>
                                <p class="font-semibold text-gray-900">${meal.name}</p>
                                <p class="text-sm text-gray-500">
                                    ${meal.brand || 'Recipe'}
                                    <span class="mx-1">•</span>
                                    <span class="${meal.type === 'product' ? 'text-blue-600' : 'text-emerald-600'}">${meal.type === 'product' ? 'Product' : 'Recipe'}</span>
                                </p>
                                <p class="text-xs text-gray-400 mt-1">${new Date(meal.loggedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-4">
                            <div class="text-right">
                                <p class="text-lg font-bold text-emerald-600">${Math.round(meal.nutrition?.calories || 0)}</p>
                                <p class="text-xs text-gray-500">kcal</p>
                            </div>
                            <button class="remove-item text-gray-400 hover:text-red-500 transition-all p-2" data-index="${index}">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * Get weekly data
     */
    getWeeklyData() {
        const dailyLog = AppState.getState().dailyLog || {};
        const today = new Date();
        const weekData = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayData = dailyLog[dateStr] || { meals: [], totalCalories: 0 };
            
            weekData.push({
                dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
                date: date.getDate(),
                calories: dayData.totalCalories || 0,
                itemCount: dayData.meals?.length || 0,
                isToday: i === 0
            });
        }
        
        return weekData;
    }

    /**
     * Setup food log event listeners
     */
    setupFoodLogListeners() {
        // Clear all button
        document.getElementById("clear-foodlog")?.addEventListener("click", () => {
            if (confirm("Are you sure you want to clear all logged items for today?")) {
                const today = AppState.getTodayString();
                const dailyLog = AppState.getState().dailyLog || {};
                dailyLog[today] = {
                    meals: [],
                    totalCalories: 0,
                    totalProtein: 0,
                    totalCarbs: 0,
                    totalFat: 0
                };
                AppState.updateState({ dailyLog }, true);
                this.renderFoodLogSection();
                this.showNotification("Food log cleared", "success");
            }
        });
        
        // Remove individual items
        document.querySelectorAll(".remove-item").forEach(btn => {
            btn.addEventListener("click", () => {
                const index = parseInt(btn.dataset.index);
                this.removeLoggedItem(index);
            });
        });
        
        // Browse recipes button
        document.querySelector(".browse-recipes-btn")?.addEventListener("click", () => {
            this.navigateTo("meals");
        });
        
        // Scan product button
        document.querySelector(".scan-product-btn")?.addEventListener("click", () => {
            this.navigateTo("products");
        });
    }

    /**
     * Remove logged item
     */
    removeLoggedItem(index) {
        const today = AppState.getTodayString();
        const dailyLog = AppState.getState().dailyLog || {};
        
        if (!dailyLog[today] || !dailyLog[today].meals[index]) return;
        
        const meal = dailyLog[today].meals[index];
        
        dailyLog[today].totalCalories -= Math.round(meal.nutrition?.calories || 0);
        dailyLog[today].totalProtein -= Math.round(meal.nutrition?.protein || 0);
        dailyLog[today].totalCarbs -= Math.round(meal.nutrition?.carbs || 0);
        dailyLog[today].totalFat -= Math.round(meal.nutrition?.fat || 0);
        
        dailyLog[today].meals.splice(index, 1);
        
        AppState.updateState({ dailyLog }, true);
        this.renderFoodLogSection();
        this.showNotification("Item removed", "info");
    }

    /**
     * Show settings page
     */
    showSettingsPage() {
        this.toggleSections(["settings-section"], true);
        this.toggleSections(["search-filters-section", "meal-categories-section", "all-recipes-section", "products-section", "foodlog-section"], false);
        console.log("Settings page - to be implemented");
    }

    /**
     * Hide loading overlay
     */
    hideLoadingOverlay() {
        const overlay = document.getElementById("app-loading-overlay");
        if (overlay) {
            overlay.style.opacity = "0";
            overlay.style.transition = "opacity 0.5s ease-out";
            setTimeout(() => overlay.remove(), 500);
        }
    }

    /**
     * Handle state change events
     */
    handleStateChange(event) {
        console.log("State changed:", event.detail);
    }

    /**
     * Show notification toast
     */
    showNotification(message, type = "info") {
        const colors = {
            success: "bg-emerald-500",
            error: "bg-red-500",
            info: "bg-blue-500",
            warning: "bg-amber-500"
        };
        
        const toast = document.createElement("div");
        toast.className = `fixed bottom-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}

// Initialize app when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    window.nutriPlanApp = new NutriPlanApp();
});