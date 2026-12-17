import React from "react";

/**
 * Normalizes markdown text before feeding into CommonMark / ReactMarkdown:
 * 1. Ensures ordered lists starting with any number (e.g. 4., 10.) that immediately
 *    follow paragraph text (like `**Part B — ...**\n4. ...`) are preceded by a blank line,
 *    preventing CommonMark from collapsing them into the preceding paragraph.
 * 2. Ensures unordered lists following non-list text have a blank line.
 * 3. Ensures GFM tables following paragraph text have a blank line.
 * 4. Leaves code blocks (fenced with ``` or ~~~) completely intact.
 */
export function normalizeMarkdown(md: string): string {
  if (!md) return "";

  const lines = md.split(/\r?\n/);
  const result: string[] = [];
  let inCode = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Check code fence toggle
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inCode = !inCode;
      result.push(line);
      continue;
    }

    if (!inCode && i > 0) {
      const prevLine = lines[i - 1];
      const prevTrimmed = prevLine.trim();

      const isOrderedList = /^\s*\d+\.\s+/.test(line);
      const isUnorderedList = /^\s*[-*+]\s+/.test(line);
      const isTableRow = /^\s*\|.*\|\s*$/.test(line);

      const prevIsList = /^\s*(\d+\.|[-*+])\s+/.test(prevLine);
      const prevIsTable = /^\s*\|.*\|\s*$/.test(prevLine);
      const prevIsBlank = prevTrimmed === "";
      const prevIsHeading = /^#{1,6}\s+/.test(prevTrimmed);

      if ((isOrderedList || isUnorderedList) && !prevIsBlank && !prevIsList) {
        result.push("");
      } else if (isTableRow && !prevIsBlank && !prevIsTable && !prevIsHeading) {
        result.push("");
      }
    }

    result.push(line);
  }

  return result.join("\n");
}

/**
 * Checks if a string contains ASCII/Unicode box-drawing or flowchart symbols.
 */
export function isBoxDrawingOrDiagram(text: string): boolean {
  return /[┌─┐│└┘├┤┬┴┼╔═╗║╚╝╠╣╦╩╬►◄▲▼▶◀▾▴]/.test(text);
}

/**
 * Formats a text line or string by wrapping wide geometric symbols
 * (such as ►, ▼, ◄, ▲, ▶, ◀) in a strict 1ch container so that they
 * occupy the exact same cell width as normal monospace characters,
 * preventing horizontal displacement in ASCII/Unicode diagrams.
 */
export function formatMonospaceSymbols(text: string): React.ReactNode {
  if (!text) return text;

  // Split on symbols that commonly cause cell-width misalignment
  const parts = text.split(/([►◄▲▼▶◀▾▴])/g);
  if (parts.length === 1) return text;

  return parts.map((part, idx) => {
    if (/^[►◄▲▼▶◀▾▴]$/.test(part)) {
      return (
        <span
          key={idx}
          className="ascii-sym"
          style={{
            display: "inline-block",
            width: "1ch",
            minWidth: "1ch",
            maxWidth: "1ch",
            textAlign: "center",
            overflow: "visible",
            verticalAlign: "baseline",
            lineHeight: 1,
          }}
        >
          {part}
        </span>
      );
    }
    return part;
  });
}
