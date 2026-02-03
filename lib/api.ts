/**
 * TheMealDB API Service
 * 
 * This service handles all API interactions with TheMealDB API
 * and implements caching to improve performance and reduce API calls.
 * 
 * API Documentation: https://www.themealdb.com/api.php
 */

import { 
  Meal, 
  MealSummary, 
  Category, 
  Area, 
  MealResponse, 
  MealSummaryResponse, 
  CategoryResponse, 
  AreaResponse,
  Ingredient 
} from '@/types/meal';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

// Cache configuration
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class ApiCache {
  private cache = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    // Check if cache entry has expired
    if (Date.now() - entry.timestamp > CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

const apiCache = new ApiCache();

/**
 * Generic fetch function with error handling and caching
 */
async function fetchWithCache<T>(url: string, cacheKey: string): Promise<T> {
  // Check cache first
  const cachedData = apiCache.get<T>(cacheKey);
  if (cachedData) {
    return cachedData;
  }

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Cache the response
    apiCache.set(cacheKey, data);
    
    return data;
  } catch (error) {
    console.error(`API Error for ${url}:`, error);
    throw new Error(`Failed to fetch data: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Search meals by name
 */
export async function searchMeals(query: string): Promise<MealSummary[]> {
  if (!query.trim()) {
    return [];
  }

  const url = `${BASE_URL}/search.php?s=${encodeURIComponent(query)}`;
  const cacheKey = `search:${query.toLowerCase()}`;
  
  const response = await fetchWithCache<MealResponse>(url, cacheKey);
  
  return response.meals || [];
}

/**
 * Get meal details by ID
 */
export async function getMealById(id: string): Promise<Meal | null> {
  const url = `${BASE_URL}/lookup.php?i=${id}`;
  const cacheKey = `meal:${id}`;
  
  const response = await fetchWithCache<MealResponse>(url, cacheKey);
  
  return response.meals?.[0] || null;
}

/**
 * Get all categories
 */
export async function getCategories(): Promise<Category[]> {
  const url = `${BASE_URL}/categories.php`;
  const cacheKey = 'categories';
  
  const response = await fetchWithCache<CategoryResponse>(url, cacheKey);
  
  return response.categories || [];
}

/**
 * Get all areas/cuisines
 */
export async function getAreas(): Promise<Area[]> {
  const url = `${BASE_URL}/list.php?a=list`;
  const cacheKey = 'areas';
  
  const response = await fetchWithCache<AreaResponse>(url, cacheKey);
  
  return response.meals || [];
}

/**
 * Filter meals by category
 */
export async function getMealsByCategory(category: string): Promise<MealSummary[]> {
  const url = `${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`;
  const cacheKey = `category:${category.toLowerCase()}`;
  
  const response = await fetchWithCache<MealSummaryResponse>(url, cacheKey);
  
  return response.meals || [];
}

/**
 * Filter meals by area/cuisine
 */
export async function getMealsByArea(area: string): Promise<MealSummary[]> {
  const url = `${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`;
  const cacheKey = `area:${area.toLowerCase()}`;
  
  const response = await fetchWithCache<MealSummaryResponse>(url, cacheKey);
  
  return response.meals || [];
}

/**
 * Get random meal
 */
export async function getRandomMeal(): Promise<Meal | null> {
  const url = `${BASE_URL}/random.php`;
  // Don't cache random meals
  
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: MealResponse = await response.json();
    return data.meals?.[0] || null;
  } catch (error) {
    console.error('API Error for random meal:', error);
    throw new Error(`Failed to fetch random meal: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Advanced search with multiple filters
 * This combines results from different API endpoints to support multi-filter search
 */
export async function searchWithFilters(
  query?: string,
  categories?: string[],
  areas?: string[]
): Promise<MealSummary[]> {
  try {
    let results: MealSummary[] = [];

    // If we have a search query, start with that
    if (query && query.trim()) {
      results = await searchMeals(query);
    } else {
      // If no search query, we need to get all meals from filters
      // This is a limitation of the API - we'll need to combine category/area results
      if (categories && categories.length > 0) {
        const categoryResults = await Promise.all(
          categories.map(category => getMealsByCategory(category))
        );
        results = categoryResults.flat();
      }
      
      if (areas && areas.length > 0) {
        const areaResults = await Promise.all(
          areas.map(area => getMealsByArea(area))
        );
        
        if (results.length > 0) {
          // Intersect with existing results
          const areaIds = new Set(areaResults.flat().map(meal => meal.idMeal));
          results = results.filter(meal => areaIds.has(meal.idMeal));
        } else {
          results = areaResults.flat();
        }
      }
    }

    // Client-side filtering for categories and areas when we have search results
    if (query && (categories?.length || areas?.length)) {
      // We need to get full meal details to check category/area
      // This is not ideal but it's a limitation of the API
      const detailedMeals = await Promise.all(
        results.slice(0, 50).map(meal => getMealById(meal.idMeal)) // Limit to prevent too many API calls
      );

      const validMeals = detailedMeals.filter((meal): meal is Meal => meal !== null);

      const filteredMeals = validMeals.filter(meal => {
        const matchesCategory = !categories?.length || categories.includes(meal.strCategory);
        const matchesArea = !areas?.length || areas.includes(meal.strArea);
        return matchesCategory && matchesArea;
      });

      // Convert back to MealSummary format
      results = filteredMeals.map(meal => ({
        idMeal: meal.idMeal,
        strMeal: meal.strMeal,
        strMealThumb: meal.strMealThumb
      }));
    }

    // Remove duplicates
    const uniqueResults = results.filter((meal, index, self) => 
      index === self.findIndex(m => m.idMeal === meal.idMeal)
    );

    return uniqueResults;
  } catch (error) {
    console.error('Error in searchWithFilters:', error);
    throw error;
  }
}

/**
 * Parse ingredients and measurements from meal object
 */
export function parseIngredients(meal: Meal): Ingredient[] {
  const ingredients: Ingredient[] = [];
  
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}` as keyof Meal] as string;
    const measure = meal[`strMeasure${i}` as keyof Meal] as string;
    
    if (ingredient && ingredient.trim()) {
      ingredients.push({
        ingredient: ingredient.trim(),
        measure: measure?.trim() || ''
      });
    }
  }
  
  return ingredients;
}

/**
 * Clear API cache (useful for testing or manual cache invalidation)
 */
export function clearCache(): void {
  apiCache.clear();
}

/**
 * Get cache stats (useful for debugging)
 */
export function getCacheStats() {
  return {
    size: apiCache['cache'].size,
    entries: Array.from(apiCache['cache'].keys())
  };
}