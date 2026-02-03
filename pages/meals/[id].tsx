import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { getMealById, parseIngredients } from "@/lib/api";
import { Meal } from "@/types/meal";

/**
 * Meal Detail Page Component
 *
 * Displays comprehensive information about a specific meal including:
 * - Full-size image
 * - Meal name, category, and cuisine
 * - Complete ingredients list with measurements
 * - Step-by-step cooking instructions
 * - Additional metadata (tags, YouTube video)
 * - Back navigation
 */
export default function MealDetail() {
  const router = useRouter();
  const { id } = router.query;

  const [meal, setMeal] = useState<Meal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMeal = async () => {
      if (!id || typeof id !== "string") {
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const mealData = await getMealById(id);

        if (!mealData) {
          setMeal(null);
          // Don't set error - let the !meal condition handle "not found"
        } else {
          setMeal(mealData);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load meal");
        setMeal(null);
      } finally {
        setLoading(false);
      }
    };

    loadMeal();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading meal details...</span>
          </div>
        </div>
      </div>
    );
  }

  // Error state or no meal found
  if (error || !meal) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center text-blue-600 hover:text-blue-800"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Search
            </Link>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.94-.833-2.73 0L5.084 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-red-900 mb-2">
              {error ? "Error Loading Meal" : "Meal Not Found"}
            </h2>
            <p className="text-red-700 mb-4">
              {error ||
                "The meal you're looking for doesn't exist or has been removed."}
            </p>
            <div className="flex justify-center space-x-3">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
              >
                Try Again
              </button>
              <Link
                href="/"
                className="inline-flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Only parse ingredients and tags if we have a valid meal
  const ingredients =
    meal && typeof meal === "object" ? parseIngredients(meal) : [];
  const tags = meal?.strTags
    ? meal.strTags.split(",").map((tag) => tag.trim())
    : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Navigation */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Search
          </Link>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Meal Image */}
          <div className="aspect-w-16 aspect-h-9 bg-gray-200">
            <img
              src={meal?.strMealThumb || "/api/placeholder/400/300"}
              alt={meal?.strMeal || "Meal Image"}
              className="w-full h-64 sm:h-80 object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "/api/placeholder/400/300";
              }}
            />
          </div>

          {/* Meal Details */}
          <div className="p-6 sm:p-8">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                {meal?.strMeal || "Unknown Meal"}
              </h1>

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center">
                  <span className="font-medium">Category:</span>
                  <span className="ml-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                    {meal?.strCategory || "Unknown"}
                  </span>
                </div>
                <div className="flex items-center">
                  <span className="font-medium">Cuisine:</span>
                  <span className="ml-2 px-3 py-1 bg-green-100 text-green-800 rounded-full">
                    {meal?.strArea || "Unknown"}
                  </span>
                </div>
              </div>

              {/* Tags */}
              {tags.length > 0 && (
                <div className="mt-4">
                  <span className="text-sm font-medium text-gray-700 mr-2">
                    Tags:
                  </span>
                  <div className="inline-flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Ingredients */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Ingredients
                </h2>
                <div className="bg-gray-50 rounded-lg p-4">
                  <ul className="space-y-2">
                    {(ingredients || []).map((ingredient, index) => (
                      <li
                        key={index}
                        className="flex justify-between items-center py-1"
                      >
                        <span className="text-gray-900">
                          {ingredient.ingredient}
                        </span>
                        <span className="text-gray-600 font-medium ml-4">
                          {ingredient.measure}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Instructions
                </h2>
                <div className="prose prose-sm max-w-none">
                  {(meal?.strInstructions || "No instructions available")
                    .split(/\r\n|\r|\n/)
                    .map(
                      (paragraph, index) =>
                        paragraph.trim() && (
                          <p
                            key={index}
                            className="mb-3 text-gray-700 leading-relaxed"
                          >
                            {paragraph.trim()}
                          </p>
                        ),
                    )}
                </div>
              </div>
            </div>

            {/* YouTube Video */}
            {meal.strYoutube && (
              <div className="mt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Video Tutorial
                </h2>
                <div className="bg-gray-100 rounded-lg p-4">
                  <a
                    href={meal.strYoutube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-red-600 hover:text-red-800 font-medium"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    Watch on YouTube
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
