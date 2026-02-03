/**
 * Tests for FilterPanel component
 */

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import FilterPanel from "../FilterPanel";
import type { Category, Area } from "@/types/meal";

const mockCategories: Category[] = [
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

const mockAreas: Area[] = [
  { strArea: "Italian" },
  { strArea: "Mexican" },
  { strArea: "Chinese" },
];

const defaultProps = {
  categories: mockCategories,
  areas: mockAreas,
  selectedCategories: [],
  selectedAreas: [],
  onCategoryToggle: jest.fn(),
  onAreaToggle: jest.fn(),
};

describe("FilterPanel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders filter panel with title", () => {
    render(<FilterPanel {...defaultProps} />);

    expect(screen.getByText("Filters")).toBeInTheDocument();
  });

  it("renders category checkboxes", () => {
    render(<FilterPanel {...defaultProps} />);

    expect(screen.getByLabelText(/Beef/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Chicken/)).toBeInTheDocument();
  });

  it("renders area/cuisine checkboxes", () => {
    render(<FilterPanel {...defaultProps} />);

    expect(screen.getByLabelText(/Italian/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mexican/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Chinese/)).toBeInTheDocument();
  });

  it("shows checked state for selected categories", () => {
    render(<FilterPanel {...defaultProps} selectedCategories={["Beef"]} />);

    const beefCheckbox = screen.getByLabelText(/Beef/) as HTMLInputElement;
    const chickenCheckbox = screen.getByLabelText(
      /Chicken/,
    ) as HTMLInputElement;

    expect(beefCheckbox.checked).toBe(true);
    expect(chickenCheckbox.checked).toBe(false);
  });

  it("shows checked state for selected areas", () => {
    render(
      <FilterPanel {...defaultProps} selectedAreas={["Italian", "Mexican"]} />,
    );

    const italianCheckbox = screen.getByLabelText(
      /Italian/,
    ) as HTMLInputElement;
    const mexicanCheckbox = screen.getByLabelText(
      /Mexican/,
    ) as HTMLInputElement;
    const chineseCheckbox = screen.getByLabelText(
      /Chinese/,
    ) as HTMLInputElement;

    expect(italianCheckbox.checked).toBe(true);
    expect(mexicanCheckbox.checked).toBe(true);
    expect(chineseCheckbox.checked).toBe(false);
  });

  it("calls onCategoryToggle when category checkbox is clicked", () => {
    const onCategoryToggle = jest.fn();

    render(
      <FilterPanel {...defaultProps} onCategoryToggle={onCategoryToggle} />,
    );

    fireEvent.click(screen.getByLabelText(/Beef/));

    expect(onCategoryToggle).toHaveBeenCalledWith("Beef");
  });

  it("calls onAreaToggle when area checkbox is clicked", () => {
    const onAreaToggle = jest.fn();

    render(<FilterPanel {...defaultProps} onAreaToggle={onAreaToggle} />);

    fireEvent.click(screen.getByLabelText(/Italian/));

    expect(onAreaToggle).toHaveBeenCalledWith("Italian");
  });

  it("displays correct filter count in summary", () => {
    render(
      <FilterPanel
        {...defaultProps}
        selectedCategories={["Beef", "Chicken"]}
        selectedAreas={["Italian"]}
      />,
    );

    expect(screen.getByText("3 filter(s) active")).toBeInTheDocument();
  });

  it("displays clear all button when filters are active", () => {
    render(<FilterPanel {...defaultProps} selectedCategories={["Beef"]} />);

    expect(screen.getByText("Clear All")).toBeInTheDocument();
  });

  it("does not display clear all button when no filters are active", () => {
    render(<FilterPanel {...defaultProps} />);

    expect(screen.queryByText("Clear All")).not.toBeInTheDocument();
  });

  it("calls clear all functionality when Clear All is clicked", () => {
    const onCategoryToggle = jest.fn();
    const onAreaToggle = jest.fn();

    render(
      <FilterPanel
        {...defaultProps}
        selectedCategories={["Beef", "Chicken"]}
        selectedAreas={["Italian"]}
        onCategoryToggle={onCategoryToggle}
        onAreaToggle={onAreaToggle}
      />,
    );

    fireEvent.click(screen.getByText("Clear All"));

    expect(onCategoryToggle).toHaveBeenCalledWith("Beef");
    expect(onCategoryToggle).toHaveBeenCalledWith("Chicken");
    expect(onAreaToggle).toHaveBeenCalledWith("Italian");
  });

  it("displays empty state message when no categories available", () => {
    render(<FilterPanel {...defaultProps} categories={[]} />);

    expect(screen.getByText("No categories available")).toBeInTheDocument();
  });

  it("displays empty state message when no areas available", () => {
    render(<FilterPanel {...defaultProps} areas={[]} />);

    expect(screen.getByText("No cuisines available")).toBeInTheDocument();
  });

  it("displays correct counts in summary", () => {
    render(<FilterPanel {...defaultProps} />);

    expect(screen.getByText("2 categories, 3 cuisines")).toBeInTheDocument();
  });

  it("has accessible labels and roles", () => {
    render(<FilterPanel {...defaultProps} />);

    // Check that checkboxes have proper accessibility
    const beefCheckbox = screen.getByLabelText(/Beef/);
    expect(beefCheckbox).toHaveAttribute("type", "checkbox");

    const clearAllButton = screen.queryByLabelText("Clear all filters");
    if (clearAllButton) {
      expect(clearAllButton).toBeInTheDocument();
    }
  });
});
