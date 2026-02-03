import type { Category, Area } from "@/types/meal";

/**
 * Props for the FilterPanel component
 */
interface FilterPanelProps {
  /** Array of available category options */
  categories: Category[];
  /** Array of available area/cuisine options */
  areas: Area[];
  /** Array of currently selected categories */
  selectedCategories: string[];
  /** Array of currently selected areas */
  selectedAreas: string[];
  /** Callback when a category is toggled */
  onCategoryToggle: (category: string) => void;
  /** Callback when an area is toggled */
  onAreaToggle: (area: string) => void;
}

/**
 * FilterPanel Component
 *
 * Provides filter functionality for categories and areas/cuisines.
 * Features:
 * - Collapsible sections for better UX
 * - Checkbox-style filters with counts
 * - Clear all functionality
 * - Responsive design
 **/
export default function FilterPanel({
  categories,
  areas,
  selectedCategories,
  selectedAreas,
  onCategoryToggle,
  onAreaToggle,
}: FilterPanelProps) {
  const hasActiveFilters =
    selectedCategories.length > 0 || selectedAreas.length > 0;

  const handleClearAll = () => {
    selectedCategories.forEach((category) => onCategoryToggle(category));
    selectedAreas.forEach((area) => onAreaToggle(area));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={handleClearAll}
            className="text-sm text-blue-600 hover:text-blue-800 underline"
            aria-label="Clear all filters"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Categories Filter */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Categories</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {categories.map((category) => (
              <label
                key={category.idCategory}
                className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded"
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category.strCategory)}
                  onChange={() => onCategoryToggle(category.strCategory)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  aria-describedby={`category-${category.idCategory}`}
                />
                <span className="text-sm text-gray-700 flex-1">
                  {category.strCategory}
                </span>
              </label>
            ))}
          </div>
          {categories.length === 0 && (
            <p className="text-sm text-gray-500 italic">
              No categories available
            </p>
          )}
        </div>

        {/* Areas/Cuisines Filter */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Cuisines</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {areas.map((area, index) => (
              <label
                key={`${area.strArea}-${index}`}
                className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded"
              >
                <input
                  type="checkbox"
                  checked={selectedAreas.includes(area.strArea)}
                  onChange={() => onAreaToggle(area.strArea)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  aria-describedby={`area-${area.strArea}`}
                />
                <span className="text-sm text-gray-700 flex-1">
                  {area.strArea}
                </span>
              </label>
            ))}
          </div>
          {areas.length === 0 && (
            <p className="text-sm text-gray-500 italic">
              No cuisines available
            </p>
          )}
        </div>
      </div>

      {/* Filter Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            {selectedCategories.length + selectedAreas.length} filter(s) active
          </span>
          <span>
            {categories.length} categories, {areas.length} cuisines
          </span>
        </div>
      </div>
    </div>
  );
}
