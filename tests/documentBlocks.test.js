import test from "node:test";

import assert from "node:assert/strict";

import {
  getDocumentBlocks,
  documentToText,
  textToDocumentBlocks,
} from "../src/content/documentBlocks.js";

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

test("Editing preserves paragraph formatting", () => {
  const content = {
    blocks: [
      {
        type: "heading",
        text: "Introduction",
        fontSize: 24,
        italic: true,
        underline: true,
      },
    ],
  };

  const text = documentToText(content);

  const [block] = textToDocumentBlocks(text);

  assert.equal(block.type, "heading");
  assert.equal(block.text, "Introduction");
  assert.equal(block.fontSize, 24);
  assert.equal(block.italic, true);
  assert.equal(block.underline, true);
});

test("Existing bold paragraphs preserve their formatting", () => {
  const content = {
    blocks: [
      {
        type: "paragraph",
        text: "Important information",
        bold: true,
      },
    ],
  };

  assert.equal(documentToText(content), "**Important information**");
});
