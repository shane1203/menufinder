/**
 * Integration tests for Home Page
 */

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Home from "../../pages/index";
import * as api from "@/lib/api";

// Mock API functions
jest.mock("@/lib/api");

const mockCategories = [
  {
    idCategory: "1",
    strCategory: "Beef",
    strCategoryThumb: "https://example.com/beef.png",
    strCategoryDescription: "Beef dishes",
  },
  {
    idCategory: "2",
    strCategory: "Chicken",
    strCategoryThumb: "https://example.com/chicken.png",
    strCategoryDescription: "Chicken dishes",
  },
];

const mockAreas = [{ strArea: "Italian" }, { strArea: "Mexican" }];

const mockMeals = [
  {
    idMeal: "52772",
    strMeal: "Teriyaki Chicken Casserole",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
  },
  {
    idMeal: "52944",
    strMeal: "Escovitch Fish",
    strMealThumb: "https://www.themealdb.com/images/media/meals/1520084413.jpg",
  },
];

describe("Home Page Integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default API mocks
    (api.getCategories as jest.Mock).mockResolvedValue(mockCategories);
    (api.getAreas as jest.Mock).mockResolvedValue(mockAreas);
    (api.searchWithFilters as jest.Mock).mockResolvedValue([]);
  });

  it("loads and displays initial data", async () => {
    render(<Home />);

    // Should load categories and areas
    await waitFor(() => {
      expect(api.getCategories).toHaveBeenCalled();
      expect(api.getAreas).toHaveBeenCalled();
    });

    // Should display filters
    await waitFor(() => {
      expect(screen.getByText("Beef")).toBeInTheDocument();
      expect(screen.getByText("Chicken")).toBeInTheDocument();
      expect(screen.getByText("Italian")).toBeInTheDocument();
      expect(screen.getByText("Mexican")).toBeInTheDocument();
    });
  });

  it("performs search when search bar is used", async () => {
    (api.searchWithFilters as jest.Mock).mockResolvedValue(mockMeals);

    render(<Home />);

    // Wait for initial load
    await waitFor(() => {
      expect(
        screen.getByPlaceholderText("Search for meals..."),
      ).toBeInTheDocument();
    });

    // Perform search
    const searchInput = screen.getByPlaceholderText("Search for meals...");
    const searchButton = screen.getByRole("button", { name: /search/i });

    fireEvent.change(searchInput, { target: { value: "chicken" } });
    fireEvent.click(searchButton);

    // Should call search API
    await waitFor(() => {
      expect(api.searchWithFilters).toHaveBeenCalledWith("chicken", [], []);
    });

    // Should display results
    await waitFor(() => {
      expect(
        screen.getByText("Teriyaki Chicken Casserole"),
      ).toBeInTheDocument();
      expect(screen.getByText("Escovitch Fish")).toBeInTheDocument();
    });
  });

  it("filters meals when category is selected", async () => {
    (api.searchWithFilters as jest.Mock).mockResolvedValue(mockMeals);

    render(<Home />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Beef")).toBeInTheDocument();
    });

    // Select category filter
    const beefCheckbox = screen.getByLabelText(/Beef/);
    fireEvent.click(beefCheckbox);

    // Should call search with filter
    await waitFor(() => {
      expect(api.searchWithFilters).toHaveBeenCalledWith("", ["Beef"], []);
    });

    // Should display active filter
    await waitFor(() => {
      expect(screen.getByText("1 filter(s) active")).toBeInTheDocument();
    });
  });

  it("filters meals when area is selected", async () => {
    (api.searchWithFilters as jest.Mock).mockResolvedValue(mockMeals);

    render(<Home />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Italian")).toBeInTheDocument();
    });

    // Select area filter
    const italianCheckbox = screen.getByLabelText(/Italian/);
    fireEvent.click(italianCheckbox);

    // Should call search with filter
    await waitFor(() => {
      expect(api.searchWithFilters).toHaveBeenCalledWith("", [], ["Italian"]);
    });
  });

  it("combines search and filters", async () => {
    (api.searchWithFilters as jest.Mock).mockResolvedValue(mockMeals);

    render(<Home />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Beef")).toBeInTheDocument();
    });

    // Search and filter
    const searchInput = screen.getByPlaceholderText("Search for meals...");
    const searchButton = screen.getByRole("button", { name: /search/i });
    const beefCheckbox = screen.getByLabelText(/Beef/);

    fireEvent.change(searchInput, { target: { value: "pasta" } });
    fireEvent.click(beefCheckbox);
    fireEvent.click(searchButton);

    // Should call search with both query and filters
    await waitFor(() => {
      expect(api.searchWithFilters).toHaveBeenCalledWith("pasta", ["Beef"], []);
    });
  });

  it("shows loading state during search", async () => {
    // Mock slow API response
    (api.searchWithFilters as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockMeals), 100)),
    );

    render(<Home />);

    // Wait for initial load and perform search
    await waitFor(() => {
      expect(
        screen.getByPlaceholderText("Search for meals..."),
      ).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Search for meals...");
    const searchButton = screen.getByRole("button", { name: /search/i });

    fireEvent.change(searchInput, { target: { value: "chicken" } });
    fireEvent.click(searchButton);

    // Should show loading state
    expect(screen.getByText("Loading meals...")).toBeInTheDocument();

    // Should hide loading after results come back
    await waitFor(() => {
      expect(screen.queryByText("Loading meals...")).not.toBeInTheDocument();
    });
  });

  it("shows error state when API fails", async () => {
    (api.getCategories as jest.Mock).mockRejectedValue(new Error("API Error"));

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText("Error")).toBeInTheDocument();
      expect(screen.getByText("API Error")).toBeInTheDocument();
    });
  });

  it("shows empty state when no results found", async () => {
    (api.searchWithFilters as jest.Mock).mockResolvedValue([]);

    render(<Home />);

    // Wait for initial load and perform search
    await waitFor(() => {
      expect(
        screen.getByPlaceholderText("Search for meals..."),
      ).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Search for meals...");
    const searchButton = screen.getByRole("button", { name: /search/i });

    fireEvent.change(searchInput, { target: { value: "nonexistent" } });
    fireEvent.click(searchButton);

    await waitFor(() => {
      expect(screen.getByText("No meals found")).toBeInTheDocument();
    });
  });

  it("shows welcome state initially", async () => {
    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText("Welcome to Recipe Finder")).toBeInTheDocument();
    });
  });

  it("can remove active filters", async () => {
    (api.searchWithFilters as jest.Mock).mockResolvedValue(mockMeals);

    render(<Home />);

    // Wait for initial load and add filter
    await waitFor(() => {
      expect(screen.getByText("Beef")).toBeInTheDocument();
    });

    const beefCheckbox = screen.getByLabelText(/Beef/);
    fireEvent.click(beefCheckbox);

    // Should show active filters and clear all option
    await waitFor(() => {
      expect(screen.getByText("Clear All")).toBeInTheDocument();
    });

    // Clear all filters
    fireEvent.click(screen.getByText("Clear All"));

    // Should remove all filters
    await waitFor(() => {
      expect(screen.queryByText("Clear All")).not.toBeInTheDocument();
      expect(screen.getByText("0 filter(s) active")).toBeInTheDocument();
    });
  });

  it("disables search during loading", async () => {
    (api.searchWithFilters as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockMeals), 100)),
    );

    render(<Home />);

    // Wait for initial load
    await waitFor(() => {
      expect(
        screen.getByPlaceholderText("Search for meals..."),
      ).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(
      "Search for meals...",
    ) as HTMLInputElement;
    const searchButton = screen.getByRole("button", {
      name: /search/i,
    }) as HTMLButtonElement;

    fireEvent.change(searchInput, { target: { value: "chicken" } });
    fireEvent.click(searchButton);

    // Input and button should be disabled during loading
    await waitFor(() => {
      expect(searchInput.disabled).toBe(true);
      expect(searchButton.disabled).toBe(true);
    });

    // Should be enabled again after loading
    await waitFor(() => {
      expect(searchInput.disabled).toBe(false);
      expect(searchButton.disabled).toBe(false);
    });
  });
});
