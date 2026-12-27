import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  BranchedMenu,
  isSafeInternalHref,
  resolveActiveItemId,
  type BranchedMenuSection,
} from "./BranchedMenu";

const SAMPLE_SECTIONS: BranchedMenuSection[] = [
  {
    id: "learn",
    label: "Learn",
    defaultOpen: false,
    items: [
      { id: "roadmaps", label: "Roadmaps", href: "/sheets" },
      { id: "problems", label: "Problem Catalogue", href: "/problems" },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    defaultOpen: false,
    items: [
      { id: "visualizer", label: "Algorithm Visualizer", href: "/visualizer" },
      { id: "evil", label: "Blocked External", href: "https://evil.example/phish" },
    ],
  },
  {
    id: "empty",
    label: "Empty Section",
    items: [],
  },
];

describe("BranchedMenu security & routing helpers", () => {
  it("allows only safe single-slash internal routes", () => {
    expect(isSafeInternalHref("/")).toBe(true);
    expect(isSafeInternalHref("/sheets/blind-75")).toBe(true);
    expect(isSafeInternalHref("https://evil.example")).toBe(false);
    expect(isSafeInternalHref("//evil.example")).toBe(false);
    expect(isSafeInternalHref("/\\evil.example")).toBe(false);
    expect(isSafeInternalHref("javascript:alert(1)")).toBe(false);
  });

  it("matches deep nested routes to the longest matching prefix", () => {
    expect(
      resolveActiveItemId("/problems/two-sum", [{ id: "home", label: "Overview", href: "/" }], SAMPLE_SECTIONS)
    ).toBe("problems");
    expect(
      resolveActiveItemId("/", [{ id: "home", label: "Overview", href: "/" }], SAMPLE_SECTIONS)
    ).toBe("home");
  });

  it("auto-opens active parent section, sets aria-current, drops unsafe/empty items, and toggles", () => {
    render(
      <BranchedMenu
        standaloneItems={[{ id: "overview", label: "Overview", href: "/" }]}
        sections={SAMPLE_SECTIONS}
        pathname="/problems/two-sum"
        ariaLabel="Test sidebar"
      />
    );

    // Unsafe external link and empty section are omitted
    expect(screen.queryByText("Blocked External")).toBeNull();
    expect(screen.queryByText("Empty Section")).toBeNull();

    // Active parent branch opened automatically
    const learnBtn = screen.getByRole("button", { name: "Learn" });
    expect(learnBtn.getAttribute("aria-expanded")).toBe("true");

    // Current route link marked aria-current="page"
    const activeLink = screen.getByRole("link", { name: "Problem Catalogue" });
    expect(activeLink.getAttribute("aria-current")).toBe("page");

    // Toggle collapse and re-expand
    fireEvent.click(learnBtn);
    expect(learnBtn.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(learnBtn);
    expect(learnBtn.getAttribute("aria-expanded")).toBe("true");
  });
});
