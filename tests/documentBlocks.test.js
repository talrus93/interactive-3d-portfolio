import test from "node:test";

import assert from "node:assert/strict";

import { getDocumentBlocks } from "../src/content/documentBlocks.js";

test("Description is converted into a paragraph", () => {
  const blocks = getDocumentBlocks({
    description: "Sample text",
  });

  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].type, "paragraph");
  assert.equal(blocks[0].text, "Sample text");
});

test("Existing paragraphs remain supported", () => {
  const blocks = getDocumentBlocks({
    paragraphs: ["First", "Second"],
  });

  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].text, "First");
  assert.equal(blocks[1].text, "Second");
});

test("Document blocks preserve formatting", () => {
  const blocks = getDocumentBlocks({
    blocks: [
      {
        type: "heading",
        text: "Introduction",
      },
      {
        type: "paragraph",
        text: "Important information",
        bold: true,
        italic: true,
        underline: true,
      },
    ],
  });

  assert.equal(blocks[0].type, "heading");
  assert.equal(blocks[1].bold, true);
  assert.equal(blocks[1].italic, true);
  assert.equal(blocks[1].underline, true);
});

test("Unsupported document blocks are ignored", () => {
  const blocks = getDocumentBlocks({
    blocks: [
      {
        type: "unknown",
        text: "Invalid",
      },
      {
        type: "paragraph",
        text: "Valid paragraph",
      },
    ],
  });

  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].text, "Valid paragraph");
});
