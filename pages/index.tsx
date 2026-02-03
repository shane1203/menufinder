import { useState, useEffect, useCallback } from "react";
import SearchBar from "@/components/SearchBar";
import FilterPanel from "@/components/FilterPanel";
import ActiveFilters from "@/components/ActiveFilters";
import MealCard from "@/components/MealCard";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import { searchWithFilters, getCategories, getAreas } from "@/lib/api";
import { Category, Area, MealSummary } from "@/types/meal";

// State types
interface AppState {
  // Data
  meals: MealSummary[];
  categories: Category[];
  areas: Area[];

  // UI State
  loading: boolean;
  error: string | null;

  // Search & Filters
  searchQuery: string;
  selectedCategories: string[];
  selectedAreas: string[];

  // Pagination
  currentPage: number;
  mealsPerPage: number;
}

/**
 * Home Page Component
 *
 * Main recipe finder interface with:
 * - Real-time search functionality
 * - Multi-filter support (categories and areas)
 * - Pagination for large result sets
 * - Error handling and loading states
 * - API caching for performance
 */
export default function Home() {
  // Initialize state
  const [state, setState] = useState<AppState>({
    meals: [],
    categories: [],
    areas: [],
    loading: false,
    error: null,
    searchQuery: "",
    selectedCategories: [],
    selectedAreas: [],
    currentPage: 1,
    mealsPerPage: 12,
  });

  // Load initial data (categories and areas)
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setState((prev) => ({ ...prev, loading: true, error: null }));

        const [categoriesData, areasData] = await Promise.all([
          getCategories(),
          getAreas(),
        ]);

        setState((prev) => ({
          ...prev,
          categories: categoriesData,
          areas: areasData,
          loading: false,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Failed to load data",
          loading: false,
        }));
      }
    };

    loadInitialData();
  }, []);

  // Search meals with current filters and query
  const searchMeals = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const results = await searchWithFilters(
        state.searchQuery,
        state.selectedCategories,
        state.selectedAreas,
      );

      setState((prev) => ({
        ...prev,
        meals: results,
        currentPage: 1, // Reset to first page on new search
        loading: false,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error:
          error instanceof Error ? error.message : "Failed to search meals",
        loading: false,
        meals: [],
      }));
    }
  }, [state.searchQuery, state.selectedCategories, state.selectedAreas]);

  // Trigger search when filters change
  useEffect(() => {
    if (
      state.searchQuery ||
      state.selectedCategories.length > 0 ||
      state.selectedAreas.length > 0
    ) {
      searchMeals();
    } else {
      // Clear results when no search query or filters
      setState((prev) => ({ ...prev, meals: [] }));
    }
  }, [
    searchMeals,
    state.searchQuery,
    state.selectedCategories.length,
    state.selectedAreas.length,
  ]);

  // Event handlers
  const handleSearch = (query: string) => {
    setState((prev) => ({ ...prev, searchQuery: query }));
  };

  const handleCategoryToggle = (category: string) => {
    setState((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(category)
        ? prev.selectedCategories.filter((c) => c !== category)
        : [...prev.selectedCategories, category],
    }));
  };

  const handleAreaToggle = (area: string) => {
    setState((prev) => ({
      ...prev,
      selectedAreas: prev.selectedAreas.includes(area)
        ? prev.selectedAreas.filter((a) => a !== area)
        : [...prev.selectedAreas, area],
    }));
  };

  const handleRemoveCategory = (category: string) => {
    handleCategoryToggle(category);
  };

  const handleRemoveArea = (area: string) => {
    handleAreaToggle(area);
  };

  const handlePageChange = (page: number) => {
    setState((prev) => ({ ...prev, currentPage: page }));
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Pagination calculations
  const totalPages = Math.ceil(state.meals.length / state.mealsPerPage);
  const startIndex = (state.currentPage - 1) * state.mealsPerPage;
  const paginatedMeals = state.meals.slice(
    startIndex,
    startIndex + state.mealsPerPage,
  );

  // Determine what to show
  const hasActiveFilters =
    state.searchQuery ||
    state.selectedCategories.length > 0 ||
    state.selectedAreas.length > 0;
  const showEmptyState =
    hasActiveFilters &&
    !state.loading &&
    state.meals.length === 0 &&
    !state.error;
  const showWelcomeState =
    !hasActiveFilters && !state.loading && state.meals.length === 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Recipe Finder</h1>
          <p className="text-gray-600">
            Search and discover delicious meals from around the world
          </p>
        </header>

        {/* Error Display */}
        {state.error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{state.error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6">
          <SearchBar
            placeholder="Search for meals..."
            onSearch={handleSearch}
            disabled={state.loading}
          />
        </div>

        {/* Layout: Filters on left, content on right */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar - Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <FilterPanel
              categories={state.categories}
              areas={state.areas}
              selectedCategories={state.selectedCategories}
              selectedAreas={state.selectedAreas}
              onCategoryToggle={handleCategoryToggle}
              onAreaToggle={handleAreaToggle}
            />
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Active Filters */}
            {(state.selectedCategories.length > 0 ||
              state.selectedAreas.length > 0) && (
              <ActiveFilters
                selectedCategories={state.selectedCategories}
                selectedAreas={state.selectedAreas}
                onRemoveCategory={handleRemoveCategory}
                onRemoveArea={handleRemoveArea}
              />
            )}

            {/* Loading State */}
            {state.loading && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading meals...</span>
              </div>
            )}

            {/* Welcome State */}
            {showWelcomeState && <EmptyState />}

            {/* Empty Search Results */}
            {showEmptyState && (
              <EmptyState
                searchQuery={state.searchQuery}
                selectedCategories={state.selectedCategories}
                selectedAreas={state.selectedAreas}
              />
            )}

            {/* Meal Grid */}
            {!state.loading && paginatedMeals.length > 0 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {paginatedMeals.map((meal) => (
                    <MealCard
                      key={meal.idMeal}
                      id={meal.idMeal}
                      name={meal.strMeal}
                      thumbnail={meal.strMealThumb}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={state.currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                )}

                {/* Results Summary */}
                <div className="text-center text-sm text-gray-500 mt-4">
                  Showing {startIndex + 1}-
                  {Math.min(
                    startIndex + state.mealsPerPage,
                    state.meals.length,
                  )}{" "}
                  of {state.meals.length} results
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
