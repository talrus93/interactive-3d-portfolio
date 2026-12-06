import test from "node:test";

import assert from "node:assert/strict";

import {
  getDocumentLink,
  parseDocumentLinks,
} from "../src/content/documentLinks.js";

test("Standalone URLs remain supported", () => {
  assert.deepEqual(parseDocumentLinks("https://github.com"), [
    {
      text: "https://github.com",
      href: "https://github.com/",
    },
  ]);
});

test("Named hyperlinks are recognized", () => {
  assert.deepEqual(parseDocumentLinks("Visit [GitHub](https://github.com)."), [
    { text: "Visit ", href: null },
    { text: "GitHub", href: "https://github.com/" },
    { text: ".", href: null },
  ]);
});

test("Unsupported protocols are rejected", () => {
  assert.equal(getDocumentLink("javascript:alert(1)"), null);
});
