import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn utility", () => {
  it("combines class names cleanly", () => {
    expect(cn("px-4", "py-2", "text-sm")).toBe("px-4 py-2 text-sm");
  });

  it("filters out falsey values", () => {
    expect(cn("base", false && "hidden", null, undefined, 0, "active")).toBe("base active");
  });

  it("handles conditional object notation", () => {
    expect(cn("btn", { "btn-primary": true, "btn-disabled": false })).toBe("btn btn-primary");
  });

  it("flattens nested arrays", () => {
    expect(cn(["p-2", ["m-1", false && "ignore"], "border"])).toBe("p-2 m-1 border");
  });
});
