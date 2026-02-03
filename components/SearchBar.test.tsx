/**
 * Tests for SearchBar component
 */

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import SearchBar from "./SearchBar";

const mockOnSearch = jest.fn();

const defaultProps = {
  onSearch: mockOnSearch,
};

describe("SearchBar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders search input with default placeholder", () => {
    render(<SearchBar {...defaultProps} />);

    expect(
      screen.getByPlaceholderText("Search for meals..."),
    ).toBeInTheDocument();
  });

  it("renders search input with custom placeholder", () => {
    render(<SearchBar {...defaultProps} placeholder="Custom placeholder" />);

    expect(
      screen.getByPlaceholderText("Custom placeholder"),
    ).toBeInTheDocument();
  });

  it("renders search button", () => {
    render(<SearchBar {...defaultProps} />);

    expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument();
  });

  it("accepts initial value", () => {
    render(<SearchBar {...defaultProps} defaultValue="pasta" />);

    const input = screen.getByDisplayValue("pasta");
    expect(input).toBeInTheDocument();
  });

  it("updates input value when typing", () => {
    render(<SearchBar {...defaultProps} />);

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "chicken" } });

    expect(input).toHaveValue("chicken");
  });

  it("calls onSearch with input value when form is submitted", () => {
    render(<SearchBar {...defaultProps} />);

    const input = screen.getByRole("textbox");
    const button = screen.getByRole("button", { name: /search/i });

    fireEvent.change(input, { target: { value: "chicken" } });
    fireEvent.click(button);

    expect(mockOnSearch).toHaveBeenCalledWith("chicken");
  });

  it("calls onSearch when Enter key is pressed", () => {
    render(<SearchBar {...defaultProps} />);

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "beef" } });
    fireEvent.submit(input.closest("form")!);

    expect(mockOnSearch).toHaveBeenCalledWith("beef");
  });

  it("prevents form submission when disabled", () => {
    render(<SearchBar {...defaultProps} disabled />);

    const input = screen.getByRole("textbox");
    const button = screen.getByRole("button", { name: /search/i });

    fireEvent.change(input, { target: { value: "chicken" } });
    fireEvent.click(button);

    expect(mockOnSearch).not.toHaveBeenCalled();
  });

  it("disables input when disabled prop is true", () => {
    render(<SearchBar {...defaultProps} disabled />);

    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.disabled).toBe(true);
  });

  it("disables button when disabled prop is true", () => {
    render(<SearchBar {...defaultProps} disabled />);

    const button = screen.getByRole("button", {
      name: /search/i,
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("applies disabled styling when disabled", () => {
    render(<SearchBar {...defaultProps} disabled />);

    const input = screen.getByRole("textbox");
    const button = screen.getByRole("button", { name: /search/i });

    expect(input).toHaveClass(
      "bg-gray-100",
      "text-gray-500",
      "cursor-not-allowed",
    );
    expect(button).toHaveClass(
      "bg-gray-400",
      "text-gray-200",
      "cursor-not-allowed",
    );
  });

  it("has proper accessibility labels", () => {
    render(<SearchBar {...defaultProps} />);

    const input = screen.getByLabelText("Search for meals");
    expect(input).toBeInTheDocument();
  });

  it("calls onSearch with empty string if input is empty", () => {
    render(<SearchBar {...defaultProps} />);

    const button = screen.getByRole("button", { name: /search/i });
    fireEvent.click(button);

    expect(mockOnSearch).toHaveBeenCalledWith("");
  });

  it("should render without crashing", () => {
    const { container } = render(<SearchBar onSearch={mockOnSearch} />);
    expect(container).toBeInTheDocument();
  });
});
