import { describe, expect, it } from "vitest";
import { interpret, resolvePath } from "./commands";

describe("resolvePath", () => {
  it("maps folder paths and aliases", () => {
    expect(resolvePath("projects/")).toBe("projects");
    expect(resolvePath("~/exp/work.log")).toBe("exp");
    expect(resolvePath("./about")).toBe("user");
    expect(resolvePath("projects/*.md")).toBe("projects");
    expect(resolvePath("CV.pdf")).toBe("cv");
  });

  it("treats empty and home paths as home", () => {
    expect(resolvePath("")).toBe("home");
    expect(resolvePath("~")).toBe("home");
    expect(resolvePath("..")).toBe("home");
  });

  it("returns null for unknown paths", () => {
    expect(resolvePath("secrets")).toBeNull();
  });
});

describe("interpret", () => {
  it("lists home with ls", () => {
    expect(interpret("ls")).toEqual([{ type: "view", view: "ls" }]);
    expect(interpret("ls -la ~")).toEqual([{ type: "view", view: "ls" }]);
  });

  it("opens folders with cd, cat and tree", () => {
    expect(interpret("cd projects")).toEqual([{ type: "view", view: "projects" }]);
    expect(interpret("cat user/about.txt")).toEqual([{ type: "view", view: "user" }]);
    expect(interpret("tree skills/")).toEqual([{ type: "view", view: "skills" }]);
  });

  it("opens the CV", () => {
    expect(interpret("open cv.pdf")[0]).toMatchObject({ type: "open", name: "cv.pdf" });
  });

  it("chains commands", () => {
    expect(interpret("clear && ls")).toEqual([{ type: "clear" }, { type: "view", view: "ls" }]);
  });

  it("reports unknown commands", () => {
    const [r] = interpret("hack");
    expect(r).toMatchObject({ type: "text", error: true });
  });

  it("ignores blank input", () => {
    expect(interpret("   ")).toEqual([]);
  });
});
