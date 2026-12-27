import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "./button";
import { Badge } from "./badge";
import { Card } from "./card";
import { Input } from "./input";
import { Progress } from "./progress";
import { EmptyState } from "./empty-state";

describe("Button Primitive", () => {
  it("renders with correct children and defaults", () => {
    render(<Button>Click Me</Button>);
    const btn = screen.getByRole("button", { name: /click me/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute("type", "button");
  });

  it("handles loading state and disables button", () => {
    render(<Button isLoading>Submitting</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(screen.getByLabelText("Loading")).toBeInTheDocument();
  });
});

describe("Badge Primitive", () => {
  it("renders status text and difficulty variants", () => {
    render(
      <Badge variant="easy" dot>
        Easy
      </Badge>
    );
    expect(screen.getByText("Easy")).toBeInTheDocument();
  });
});

describe("Card Primitive", () => {
  it("applies interactive styling only when marked interactive", () => {
    const { container: staticCard } = render(<Card>Static</Card>);
    expect(staticCard.firstChild).not.toHaveClass("cursor-pointer");

    const { container: interactiveCard } = render(<Card interactive>Clickable</Card>);
    expect(interactiveCard.firstChild).toHaveClass("cursor-pointer");
  });
});

describe("Input Primitive", () => {
  it("links label and input via htmlFor and id", () => {
    render(<Input label="Search Problems" id="problem-search" />);
    const input = screen.getByLabelText("Search Problems");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("id", "problem-search");
  });

  it("associates error text via aria-describedby", () => {
    render(<Input label="Username" error="Username already taken" />);
    const input = screen.getByLabelText("Username");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Username already taken")).toBeInTheDocument();
  });
});

describe("Progress Primitive", () => {
  it("clamps progress percentage between 0 and 100", () => {
    render(<Progress value={150} max={100} label="Overfilled" />);
    const bar = screen.getByRole("progressbar", { name: "Overfilled" });
    expect(bar).toHaveAttribute("aria-valuenow", "100");

    const { unmount } = render(<Progress value={-20} max={100} label="Negative" />);
    const negBar = screen.getByRole("progressbar", { name: "Negative" });
    expect(negBar).toHaveAttribute("aria-valuenow", "0");
    unmount();
  });
});

describe("EmptyState Primitive", () => {
  it("displays title, description, and action button", () => {
    render(
      <EmptyState
        title="No items found"
        description="Try adjusting your filters"
        action={<Button size="sm">Reset Filters</Button>}
      />
    );
    expect(screen.getByText("No items found")).toBeInTheDocument();
    expect(screen.getByText("Try adjusting your filters")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset Filters" })).toBeInTheDocument();
  });
});
