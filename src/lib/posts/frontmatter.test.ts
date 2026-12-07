import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseFrontmatter } from "./frontmatter.js";

const post = (frontmatter: string, body = "# Body\n") => `---\n${frontmatter}\n---\n${body}`;

describe("parseFrontmatter", () => {
  test("reads quoted strings, bare words and dates", () => {
    const { data } = parseFrontmatter(
      post(`title: "Hello: World"\ntagline: 'single quoted'\nseries: which-editor\npublishedOn: 2026-09-27`),
    );

    expect(data.title).toBe("Hello: World");
    expect(data.tagline).toBe("single quoted");
    expect(data.series).toBe("which-editor");
    expect(data.publishedOn).toEqual(Temporal.PlainDate.from("2026-09-27"));
  });

  test("reads lists, dropping empty items", () => {
    const { data } = parseFrontmatter(post(`tags: ["github", "ci/cd", ]\nempty: []`));

    expect(data.tags).toEqual(["github", "ci/cd"]);
    expect(data.empty).toEqual([]);
  });

  test("joins indented lines onto the previous value", () => {
    const { data } = parseFrontmatter(post(`tagline: "A long tagline that a formatter\n  wrapped onto a second line"`));

    expect(data.tagline).toBe("A long tagline that a formatter wrapped onto a second line");
  });

  test("skips keys without a value", () => {
    const { data } = parseFrontmatter(post(`title: "Kept"\nthumbnailSrc:`));

    expect(data).toEqual({ title: "Kept" });
  });

  test("returns the body without the frontmatter", () => {
    const { content } = parseFrontmatter(post(`title: "T"`, "# Heading\n\nText\n"));

    expect(content).toBe("# Heading\n\nText\n");
  });

  test("handles Windows line endings", () => {
    const { data, content } = parseFrontmatter(`---\r\ntitle: "T"\r\npublishedOn: 2025-01-02\r\n---\r\nBody`);

    expect(data).toEqual({ title: "T", publishedOn: Temporal.PlainDate.from("2025-01-02") });
    expect(content).toBe("Body");
  });

  test("treats a file without frontmatter as all body", () => {
    expect(parseFrontmatter("# Just markdown\n")).toEqual({ data: {}, content: "# Just markdown\n" });
  });
});

describe("every post", () => {
  const dir = join(import.meta.dir);
  const files = readdirSync(dir).filter((file) => file.endsWith(".md"));

  test("there are posts to check", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  test.each(files)("%s has a title and tagline", (file) => {
    const { data } = parseFrontmatter(readFileSync(join(dir, file), "utf8"));

    expect(typeof data.title).toBe("string");
    expect(typeof data.tagline).toBe("string");
    if ("publishedOn" in data) expect(data.publishedOn).toBeInstanceOf(Temporal.PlainDate);
  });
});
