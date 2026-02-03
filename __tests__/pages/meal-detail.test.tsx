/**
 * Tests for Meal Detail Page
 */

import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { useRouter } from "next/router";
import MealDetail from "../../pages/meals/[id]";
import * as api from "@/lib/api";

// Mock Next.js router
jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

// Mock API functions - preserve parseIngredients as it's a pure function
jest.mock("@/lib/api", () => ({
  ...jest.requireActual("@/lib/api"),
  getMealById: jest.fn(),
}));

const mockPush = jest.fn();
const mockReload = jest.fn();
const mockRouter = {
  query: { id: "52772" },
  push: mockPush,
  reload: mockReload,
};

const mockMeal = {
  idMeal: "52772",
  strMeal: "Teriyaki Chicken Casserole",
  strCategory: "Chicken",
  strArea: "Japanese",
  strInstructions:
    "Preheat oven to 200°C. Mix ingredients. Cook for 30 minutes.",
  strMealThumb:
    "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
  strTags: "Meat,Casserole,Japanese",
  strYoutube: "https://www.youtube.com/watch?v=4aZr5hZXP_s",
  strIngredient1: "soy sauce",
  strIngredient2: "water",
  strIngredient3: "brown sugar",
  strIngredient4: null,
  strMeasure1: "3/4 cup",
  strMeasure2: "1/2 cup",
  strMeasure3: "1/4 cup",
  strMeasure4: null,
  // Add all other ingredient/measure properties as null
  ...Object.fromEntries(
    Array.from({ length: 16 }, (_, i) => [`strIngredient${i + 5}`, null]),
  ),
  ...Object.fromEntries(
    Array.from({ length: 16 }, (_, i) => [`strMeasure${i + 5}`, null]),
  ),
};

describe("MealDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
  });

  it("shows loading state initially", () => {
    (api.getMealById as jest.Mock).mockImplementation(
      () => new Promise(() => {}),
    ); // Never resolves

    render(<MealDetail />);

    expect(screen.getByText("Loading meal details...")).toBeInTheDocument();
  });

  it("renders meal details when data is loaded", async () => {
    (api.getMealById as jest.Mock).mockResolvedValue(mockMeal);

    render(<MealDetail />);

    await waitFor(() => {
      expect(
        screen.getByText("Teriyaki Chicken Casserole"),
      ).toBeInTheDocument();
    });

    expect(screen.getByText("Chicken")).toBeInTheDocument();
    expect(screen.getAllByText("Japanese")).toHaveLength(2); // Cuisine and tag
    expect(screen.getByText("Ingredients")).toBeInTheDocument();
    expect(screen.getByText("Instructions")).toBeInTheDocument();
  });

  it("displays ingredients list correctly", async () => {
    (api.getMealById as jest.Mock).mockResolvedValue(mockMeal);

    render(<MealDetail />);

    await waitFor(() => {
      expect(screen.getByText("soy sauce")).toBeInTheDocument();
      expect(screen.getByText("3/4 cup")).toBeInTheDocument();
      expect(screen.getByText("water")).toBeInTheDocument();
      expect(screen.getByText("1/2 cup")).toBeInTheDocument();
      expect(screen.getByText("brown sugar")).toBeInTheDocument();
      expect(screen.getByText("1/4 cup")).toBeInTheDocument();
    });
  });

  it("displays tags when available", async () => {
    (api.getMealById as jest.Mock).mockResolvedValue(mockMeal);

    render(<MealDetail />);

    await waitFor(() => {
      expect(screen.getByText("Meat")).toBeInTheDocument();
      expect(screen.getByText("Casserole")).toBeInTheDocument();
      expect(screen.getAllByText("Japanese")).toHaveLength(2); // Cuisine and tag
    });
  });

  it("displays YouTube link when available", async () => {
    (api.getMealById as jest.Mock).mockResolvedValue(mockMeal);

    render(<MealDetail />);

    await waitFor(() => {
      expect(screen.getByText("Video Tutorial")).toBeInTheDocument();
      const youtubeLink = screen.getByText("Watch on YouTube");
      expect(youtubeLink).toHaveAttribute(
        "href",
        "https://www.youtube.com/watch?v=4aZr5hZXP_s",
      );
    });
  });

  it("shows error state when meal not found", async () => {
    (api.getMealById as jest.Mock).mockResolvedValue(null);

    render(<MealDetail />);

    await waitFor(() => {
      expect(screen.getByText("Meal Not Found")).toBeInTheDocument();
      expect(
        screen.getByText(
          "The meal you're looking for doesn't exist or has been removed.",
        ),
      ).toBeInTheDocument();
    });
  });

  it("shows error state when API call fails", async () => {
    (api.getMealById as jest.Mock).mockRejectedValue(
      new Error("Network error"),
    );

    render(<MealDetail />);

    await waitFor(() => {
      expect(screen.getByText("Error Loading Meal")).toBeInTheDocument();
      expect(screen.getByText("Network error")).toBeInTheDocument();
    });
  });

  it("renders back navigation link", async () => {
    (api.getMealById as jest.Mock).mockResolvedValue(mockMeal);

    render(<MealDetail />);

    await waitFor(() => {
      const backLink = screen.getByText("Back to Search");
      expect(backLink).toBeInTheDocument();
      expect(backLink.closest("a")).toHaveAttribute("href", "/");
    });
  });

  it("does not call API when id is not available", () => {
    (useRouter as jest.Mock).mockReturnValue({
      ...mockRouter,
      query: {},
    });

    render(<MealDetail />);

    expect(api.getMealById).not.toHaveBeenCalled();
  });

  it("displays meal image with proper alt text", async () => {
    (api.getMealById as jest.Mock).mockResolvedValue(mockMeal);

    render(<MealDetail />);

    await waitFor(() => {
      const image = screen.getByAltText("Teriyaki Chicken Casserole");
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute("src", mockMeal.strMealThumb);
    });
  });

  it("handles empty instructions gracefully", async () => {
    const mealWithEmptyInstructions = {
      ...mockMeal,
      strInstructions: "",
    };
    (api.getMealById as jest.Mock).mockResolvedValue(mealWithEmptyInstructions);

    render(<MealDetail />);

    await waitFor(() => {
      expect(screen.getByText("Instructions")).toBeInTheDocument();
      // Should not crash and should render the instructions section
    });
  });

  it("handles meal without tags", async () => {
    const mealWithoutTags = {
      ...mockMeal,
      strTags: null,
    };
    (api.getMealById as jest.Mock).mockResolvedValue(mealWithoutTags);

    render(<MealDetail />);

    await waitFor(() => {
      expect(
        screen.getByText("Teriyaki Chicken Casserole"),
      ).toBeInTheDocument();
      // Should not show tags section
      expect(screen.queryByText("Tags:")).not.toBeInTheDocument();
    });
  });

  it("handles meal without YouTube video", async () => {
    const mealWithoutYoutube = {
      ...mockMeal,
      strYoutube: "",
    };
    (api.getMealById as jest.Mock).mockResolvedValue(mealWithoutYoutube);

    render(<MealDetail />);

    await waitFor(() => {
      expect(
        screen.getByText("Teriyaki Chicken Casserole"),
      ).toBeInTheDocument();
      // Should not show video tutorial section
      expect(screen.queryByText("Video Tutorial")).not.toBeInTheDocument();
    });
  });
});
