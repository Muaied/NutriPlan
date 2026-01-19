/**
 * OpenFoodFacts API Module
 * Product nutrition database
 */

const BASE_URL = "https://world.openfoodfacts.org";

/**
 * Search products by name
 */
export async function searchProducts(query, nutritionGrade = null) {
    try {
        const params = new URLSearchParams({
            search_terms: query,
            page_size: 24,
            json: 1
        });
        
        if (nutritionGrade) {
            params.append('nutrition_grades_tags', nutritionGrade);
        }
        
        const response = await fetch(`${BASE_URL}/cgi/search.pl?${params}`);
        const data = await response.json();
        
        return {
            count: data.count || 0,
            products: (data.products || []).map(formatProduct)
        };
    } catch (error) {
        console.error("Error searching products:", error);
        return { count: 0, products: [] };
    }
}

/**
 * Get product by barcode
 */
export async function getProductByBarcode(barcode) {
    try {
        const response = await fetch(`${BASE_URL}/api/v0/product/${barcode}.json`);
        const data = await response.json();
        
        if (data.status === 0) return null;
        
        return formatProduct(data.product);
    } catch (error) {
        console.error("Error fetching product by barcode:", error);
        return null;
    }
}

/**
 * Get popular categories
 */
export function getPopularCategories() {
    return [
        { id: "breakfast_cereals", name: "Breakfast Cereals", icon: "fa-wheat-awn" },
        { id: "beverages", name: "Beverages", icon: "fa-bottle-water" },
        { id: "snacks", name: "Snacks", icon: "fa-cookie" },
        { id: "dairy", name: "Dairy Products", icon: "fa-cheese" },
        { id: "fruits", name: "Fruits", icon: "fa-apple-whole" },
        { id: "vegetables", name: "Vegetables", icon: "fa-carrot" },
        { id: "breads", name: "Breads", icon: "fa-bread-slice" },
    ];
}

/**
 * Format product data
 */
function formatProduct(product) {
    return {
        barcode: product.code || product._id,
        name: product.product_name || product.product_name_en || "Unknown Product",
        brand: product.brands || "",
        categories: product.categories || "",
        image: product.image_front_url || product.image_url || null,
        nutritionGrade: product.nutrition_grades || product.nutrition_grade_fr || null,
        novaGroup: product.nova_group || null,
        ingredients: product.ingredients_text || "",
        quantity: product.quantity || "",
        nutrition: {
            calories: product.nutriments?.["energy-kcal_100g"] || product.nutriments?.energy_100g || 0,
            fat: product.nutriments?.fat_100g || 0,
            saturatedFat: product.nutriments?.["saturated-fat_100g"] || 0,
            carbs: product.nutriments?.carbohydrates_100g || 0,
            sugar: product.nutriments?.sugars_100g || 0,
            fiber: product.nutriments?.fiber_100g || 0,
            protein: product.nutriments?.proteins_100g || 0,
            salt: product.nutriments?.salt_100g || 0,
            sodium: product.nutriments?.sodium_100g || 0
        }
    };
}