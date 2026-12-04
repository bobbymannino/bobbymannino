import { describe, expect, test } from "bun:test";
import { searchContent, toPlainText } from "./search.js";

describe("toPlainText", () => {
  test("drops markup but keeps prose, headings and code", () => {
    const text = toPlainText("## Heading\n\nSome **bold** & [a link](https://x.dev).\n\n```sql\nselect 1 < 2;\n```\n");

    expect(text).toBe("Heading Some bold & a link. select 1 < 2;");
  });
});

describe("searchContent", () => {
  const entries = [
    { slug: "one", text: "Postgres has window functions. Window functions are great." },
    { slug: "two", text: "SQL Server also has window functions, and so does Postgres." },
    { slug: "three", text: "Nothing to see here." },
  ];

  test("matches posts containing every word, case-insensitively", () => {
    expect(searchContent(entries, "WINDOW postgres").map((m) => m.slug)).toEqual(["one", "two"]);
    expect(searchContent(entries, "window server").map((m) => m.slug)).toEqual(["two"]);
  });

  test("ranks by occurrences", () => {
    expect(searchContent(entries, "window").map((m) => [m.slug, m.count])).toEqual([
      ["one", 2],
      ["two", 1],
    ]);
  });

  test("posts containing the exact phrase come first, with the snippet on it", () => {
    const results = searchContent(
      [
        { slug: "scattered", text: "Functions everywhere: functions, functions. Windows too." },
        { slug: "phrase", text: "Intro. Window functions compute over rows." },
      ],
      "window  functions",
    );

    expect(results.map((m) => [m.slug, m.phrase])).toEqual([
      ["phrase", true],
      ["scattered", false],
    ]);
    expect(results[0].snippet).toEqual({ before: "Intro. ", match: "Window functions", after: " compute over rows." });
  });

  test("an empty query matches nothing", () => {
    expect(searchContent(entries, "   ")).toEqual([]);
  });

  test("the snippet surrounds the first match, keeping its original case", () => {
    const [match] = searchContent(
      [{ slug: "a", text: "x".repeat(100) + " Lateral joins " + "y".repeat(100) }],
      "lateral",
      10,
    );

    expect(match.snippet).toEqual({ before: "…xxxxxxxxx ", match: "Lateral", after: " joins yyy…" });
  });

  test("no ellipses when the snippet reaches both ends", () => {
    const [match] = searchContent([{ slug: "a", text: "use lateral joins" }], "lateral");

    expect(match.snippet).toEqual({ before: "use ", match: "lateral", after: " joins" });
  });
});
