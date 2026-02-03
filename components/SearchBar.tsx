import { useState } from "react";

/**
 * Props for the SearchBar component
 */
interface SearchBarProps {
  /** Default value to pre-populate the search input */
  defaultValue?: string;
  /** Placeholder text for the search input */
  placeholder?: string;
  /** Whether the search bar should be disabled */
  disabled?: boolean;
  /** Callback function when search is submitted */
  onSearch: (query: string) => void;
}

/**
 * SearchBar Component
 *
 * Calls onSearch callback when the form is submitted.
 *
 * Features:
 * - Client-side form submission via callback
 * - Accessible with proper ARIA labels
 * - Default placeholder text provided
 *
 * @example
 * ```tsx
 * <SearchBar
 *   defaultValue="pasta"
 *   placeholder="Search for meals..."
 *   onSearch={(query) => console.log(query)}
 * />
 * ```
 */
export default function SearchBar({
  placeholder = "Search for meals...",
  defaultValue = "",
  disabled = false,
  onSearch,
}: SearchBarProps) {
  const [searchValue, setSearchValue] = useState(defaultValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disabled) {
      onSearch(searchValue);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2">
        <div className="flex-1">
          <SearchInput
            name="search"
            value={searchValue}
            onChange={setSearchValue}
            placeholder={placeholder}
            disabled={disabled}
            aria-label="Search for meals"
          />
        </div>
        <SearchButton disabled={disabled}>Search</SearchButton>
      </div>
    </form>
  );
}

// Search sub-components

interface SearchInputProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

function SearchInput({
  name,
  value,
  onChange,
  placeholder,
  disabled,
  ...props
}: SearchInputProps) {
  return (
    <input
      type="text"
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${
        disabled ? "bg-gray-100 text-gray-500 cursor-not-allowed" : ""
      }`}
      {...props}
    />
  );
}

interface SearchButtonProps {
  children: React.ReactNode;
  disabled?: boolean;
}

function SearchButton({ children, disabled }: SearchButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={`px-6 py-2 font-medium rounded-lg transition-colors ${
        disabled
          ? "bg-gray-400 text-gray-200 cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700 text-white"
      }`}
    >
      {children}
    </button>
  );
}
