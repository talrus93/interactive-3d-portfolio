import test from "node:test";

import assert from "node:assert/strict";

import { parseDocumentFormatting } from "../src/content/documentFormatting.js";

test("Bold formatting works inside ordinary text", () => {
  assert.deepEqual(parseDocumentFormatting("Visit **GitHub**."), [
    { text: "Visit ", href: null, bold: false },
    { text: "GitHub", href: null, bold: true },
    { text: ".", href: null, bold: false },
  ]);
});

test("Bold formatting preserves hyperlinks", () => {
  assert.deepEqual(
    parseDocumentFormatting("**[GitHub](https://github.com)**"),
    [
      {
        text: "GitHub",
        href: "https://github.com/",
        bold: true,
      },
    ],
  );
});
