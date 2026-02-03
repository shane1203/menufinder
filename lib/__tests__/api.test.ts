/**
 * Tests for API service functions
 * 
 * These tests validate:
 * - API endpoint interactions
 * - Caching functionality
 * - Error handling
 * - Data parsing utilities
 */

import {
  searchMeals,
  getMealById,
  getCategories,
  getAreas,
  getMealsByCategory,
  getMealsByArea,
  searchWithFilters,
  parseIngredients,
  clearCache,
  getCacheStats
} from '../api';

// Mock fetch globally
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

// Mock data
const mockMealResponse = {
  meals: [
    {
      idMeal: '52772',
      strMeal: 'Teriyaki Chicken Casserole',
      strMealThumb: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg'
    }
  ]
};

const mockCategoriesResponse = {
  categories: [
    {
      idCategory: '1',
      strCategory: 'Beef',
      strCategoryThumb: 'https://www.themealdb.com/images/categories/beef.png',
      strCategoryDescription: 'Beef Description'
    }
  ]
};

const mockAreasResponse = {
  meals: [
    { strArea: 'Italian' },
    { strArea: 'Mexican' }
  ]
};

const mockFullMeal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken Casserole',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions: 'Preheat oven to 200°C...',
  strMealThumb: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
  strTags: 'Meat,Casserole',
  strYoutube: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
  strIngredient1: 'soy sauce',
  strIngredient2: 'water',
  strIngredient3: 'brown sugar',
  strIngredient4: null,
  strIngredient5: null,
  strMeasure1: '3/4 cup',
  strMeasure2: '1/2 cup',
  strMeasure3: '1/4 cup',
  strMeasure4: null,
  strMeasure5: null,
  // Add remaining ingredient/measure properties as null for completeness
  strIngredient6: null, strIngredient7: null, strIngredient8: null, strIngredient9: null, strIngredient10: null,
  strIngredient11: null, strIngredient12: null, strIngredient13: null, strIngredient14: null, strIngredient15: null,
  strIngredient16: null, strIngredient17: null, strIngredient18: null, strIngredient19: null, strIngredient20: null,
  strMeasure6: null, strMeasure7: null, strMeasure8: null, strMeasure9: null, strMeasure10: null,
  strMeasure11: null, strMeasure12: null, strMeasure13: null, strMeasure14: null, strMeasure15: null,
  strMeasure16: null, strMeasure17: null, strMeasure18: null, strMeasure19: null, strMeasure20: null
};

describe('API Service', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    clearCache();
  });

  describe('searchMeals', () => {
    it('should return meals when search is successful', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      const result = await searchMeals('chicken');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/search.php?s=chicken'
      );
      expect(result).toEqual(mockMealResponse.meals);
    });

    it('should return empty array for empty query', async () => {
      const result = await searchMeals('');
      expect(result).toEqual([]);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return empty array when API returns null meals', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ meals: null }),
      } as Response);

      const result = await searchMeals('nonexistent');
      expect(result).toEqual([]);
    });

    it('should throw error when API request fails', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(searchMeals('chicken')).rejects.toThrow('Failed to fetch data');
    });

    it('should throw error when response is not ok', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      } as Response);

      await expect(searchMeals('chicken')).rejects.toThrow('Failed to fetch data');
    });
  });

  describe('getMealById', () => {
    it('should return meal details when found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ meals: [mockFullMeal] }),
      } as Response);

      const result = await getMealById('52772');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/lookup.php?i=52772'
      );
      expect(result).toEqual(mockFullMeal);
    });

    it('should return null when meal not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ meals: null }),
      } as Response);

      const result = await getMealById('nonexistent');
      expect(result).toBeNull();
    });
  });

  describe('getCategories', () => {
    it('should return categories', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockCategoriesResponse,
      } as Response);

      const result = await getCategories();

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/categories.php'
      );
      expect(result).toEqual(mockCategoriesResponse.categories);
    });
  });

  describe('getAreas', () => {
    it('should return areas', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAreasResponse,
      } as Response);

      const result = await getAreas();

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/list.php?a=list'
      );
      expect(result).toEqual(mockAreasResponse.meals);
    });
  });

  describe('getMealsByCategory', () => {
    it('should return meals for category', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      const result = await getMealsByCategory('Beef');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/filter.php?c=Beef'
      );
      expect(result).toEqual(mockMealResponse.meals);
    });
  });

  describe('getMealsByArea', () => {
    it('should return meals for area', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      const result = await getMealsByArea('Italian');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/filter.php?a=Italian'
      );
      expect(result).toEqual(mockMealResponse.meals);
    });
  });

  describe('parseIngredients', () => {
    it('should parse ingredients and measurements correctly', () => {
      const result = parseIngredients(mockFullMeal);

      expect(result).toEqual([
        { ingredient: 'soy sauce', measure: '3/4 cup' },
        { ingredient: 'water', measure: '1/2 cup' },
        { ingredient: 'brown sugar', measure: '1/4 cup' }
      ]);
    });

    it('should handle empty ingredients and measurements', () => {
      const mealWithEmptyIngredients = {
        ...mockFullMeal,
        strIngredient1: '',
        strIngredient2: null,
        strIngredient3: '  ',
        strIngredient4: 'flour'
      };

      const result = parseIngredients(mealWithEmptyIngredients as unknown as Meal);

      expect(result).toEqual([
        { ingredient: 'flour', measure: '' }
      ]);
    });
  });

  describe('Caching', () => {
    it('should cache API responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      // First call should make API request
      await searchMeals('chicken');
      expect(mockFetch).toHaveBeenCalledTimes(1);

      // Second call should use cache
      await searchMeals('chicken');
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should clear cache when requested', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      await searchMeals('chicken');
      expect(mockFetch).toHaveBeenCalledTimes(1);

      clearCache();

      await searchMeals('chicken');
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it('should provide cache stats', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      await searchMeals('chicken');
      
      const stats = getCacheStats();
      expect(stats.size).toBe(1);
      expect(stats.entries).toContain('search:chicken');
    });
  });

  describe('searchWithFilters', () => {
    it('should search with query only', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      const result = await searchWithFilters('chicken');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/search.php?s=chicken'
      );
      expect(result).toEqual(mockMealResponse.meals);
    });

    it('should search with categories only', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMealResponse,
      } as Response);

      const result = await searchWithFilters(undefined, ['Beef']);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://www.themealdb.com/api/json/v1/1/filter.php?c=Beef'
      );
      expect(result).toEqual(mockMealResponse.meals);
    });

    it('should return empty array with no filters', async () => {
      const result = await searchWithFilters();
      expect(result).toEqual([]);
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });
});