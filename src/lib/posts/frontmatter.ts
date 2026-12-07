const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Reads a single frontmatter scalar
 *
 * Supports quoted strings, `YYYY-MM-DD` dates and bare words
 *
 * @param raw The trimmed text to the right of the `key:`
 * @returns The parsed value
 */
export function parseScalar(raw: string): string | Temporal.PlainDate {
  if (raw.startsWith('"') && raw.endsWith('"')) return raw.slice(1, -1);
  if (raw.startsWith("'") && raw.endsWith("'")) return raw.slice(1, -1);
  if (DATE.test(raw)) return Temporal.PlainDate.from(raw);
  return raw;
}

/**
 * Splits a markdown file into its frontmatter and its body
 *
 * The frontmatter is a small YAML subset: one `key: value` per line, where a
 * value is a quoted string, a bare word, a `YYYY-MM-DD` date or a `[a, b]` list
 *
 * @param file The raw contents of a markdown file
 * @returns The frontmatter data and the remaining content
 */
export function parseFrontmatter(file: string): { data: Record<string, unknown>; content: string } {
  const match = FRONTMATTER.exec(file);

  if (!match) return { data: {}, content: file };

  const entries: [key: string, value: string][] = [];

  for (const line of match[1].split(/\r?\n/)) {
    // Indented lines continue the previous value (formatters wrap long values)
    if (/^\s/.test(line) && entries.length) {
      const last = entries[entries.length - 1];
      last[1] = `${last[1]} ${line.trim()}`.trim();
      continue;
    }

    const separator = line.indexOf(":");
    if (separator < 0) continue;

    entries.push([line.slice(0, separator).trim(), line.slice(separator + 1).trim()]);
  }

  const data: Record<string, unknown> = {};

  for (const [key, value] of entries) {
    if (!key || !value) continue;

    data[key] =
      value.startsWith("[") && value.endsWith("]")
        ? value
            .slice(1, -1)
            .split(",")
            .map((item) => parseScalar(item.trim()))
            .filter((item) => item !== "")
        : parseScalar(value);
  }

  return { data, content: file.slice(match[0].length) };
}
