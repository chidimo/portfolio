import test from "node:test";
import assert from "node:assert/strict";
import {
  parseDeck,
  buildDeckFile,
  toImportJson,
  deckFileName,
  downloadName,
  isUuidV4,
} from "./deck.ts";

const ID1 = "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d";
const ID2 = "3d594650-3436-4c3b-8f0e-1a2b3c4d5e6f";

let n = 0;
const makeId = () => {
  n += 1;
  return `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
};

const deck = (over = {}) => ({
  id: ID1,
  title: "CSS Flexbox",
  passMark: 70,
  questions: [
    { id: ID2, question: "What does `gap` do?", answer: "Adds space.", hint: "Spacing" },
    { id: "2c5ea4d4-9d54-4f8f-a1f5-5f3a1f6b6b11", question: "Q2", answer: "A2" },
    { id: "4e2f2c63-5b3b-4c6d-8e6a-6b1f5e2a9d10", question: "Q3", answer: "A3" },
    { id: "5e2f2c63-5b3b-4c6d-9e6a-6b1f5e2a9d11", question: "Q4", answer: "A4" },
    { id: "6e2f2c63-5b3b-4c6d-ae6a-6b1f5e2a9d12", question: "Q5", answer: "A5" },
  ],
  ...over,
});

test("reads plain JSON", () => {
  const r = parseDeck(JSON.stringify(deck()), makeId);
  assert.equal(r.ok, true);
  assert.equal(r.deck.title, "CSS Flexbox");
  assert.equal(r.deck.questions.length, 5);
  assert.deepEqual(r.warnings, []);
});

test("reads JSON inside a Markdown code fence with chatter around it", () => {
  const text = "Here you go!\n```json\n" + JSON.stringify(deck(), null, 2) + "\n```\nHope that helps.";
  const r = parseDeck(text, makeId);
  assert.equal(r.ok, true);
  assert.equal(r.deck.id, ID1);
});

test("ignores a byte-order mark", () => {
  const r = parseDeck("﻿" + JSON.stringify(deck()), makeId);
  assert.equal(r.ok, true);
});

test("recovers curly quotes used as JSON quotes", () => {
  const curly = JSON.stringify(deck()).replace(/"/g, "“");
  const r = parseDeck(curly, makeId);
  assert.equal(r.ok, true);
  assert.equal(r.deck.title, "CSS Flexbox");
});

test("keeps legitimate curly quotes inside text when JSON is valid", () => {
  const d = deck();
  d.questions[1].question = "What’s “flex”?";
  const r = parseDeck(JSON.stringify(d), makeId);
  assert.equal(r.ok, true);
  assert.equal(r.deck.questions[1].question, "What’s “flex”?");
});

test("converts a string passMark to a number", () => {
  const r = parseDeck(JSON.stringify(deck({ passMark: "80" })), makeId);
  assert.equal(r.ok, true);
  assert.equal(r.deck.passMark, 80);
});

test("rejects an out-of-range or non-numeric passMark", () => {
  for (const passMark of [0, 101, "abc", null]) {
    const r = parseDeck(JSON.stringify(deck({ passMark })), makeId);
    assert.equal(r.ok, false, String(passMark));
    assert.match(r.errors.join(" "), /passMark/);
  }
});

test("replaces missing and non-v4 ids instead of rejecting", () => {
  const d = deck({ id: "not-a-uuid" });
  delete d.questions[0].id;
  d.questions[1].id = "11111111-1111-1111-1111-111111111111"; // version 1, not v4
  const r = parseDeck(JSON.stringify(d), makeId);
  assert.equal(r.ok, true);
  assert.ok(isUuidV4(r.deck.id));
  for (const q of r.deck.questions) assert.ok(isUuidV4(q.id), q.id);
});

test("makes duplicate question ids unique", () => {
  const d = deck();
  d.questions[1].id = d.questions[0].id;
  const r = parseDeck(JSON.stringify(d), makeId);
  assert.equal(r.ok, true);
  const ids = r.deck.questions.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("rejects an empty questions list", () => {
  const r = parseDeck(JSON.stringify(deck({ questions: [] })), makeId);
  assert.equal(r.ok, false);
  assert.match(r.errors.join(" "), /questions/);
});

test("names the card that has no answer", () => {
  const d = deck();
  d.questions[2].answer = "  ";
  const r = parseDeck(JSON.stringify(d), makeId);
  assert.equal(r.ok, false);
  assert.match(r.errors.join(" "), /Card 3 has no "answer"/);
});

test("rejects a missing title", () => {
  const r = parseDeck(JSON.stringify(deck({ title: "" })), makeId);
  assert.equal(r.ok, false);
  assert.match(r.errors.join(" "), /title/);
});

test("explains broken JSON and non-JSON text", () => {
  const broken = parseDeck('{"title": "x", ', makeId);
  assert.equal(broken.ok, false);
  const none = parseDeck("sorry, I can't do that", makeId);
  assert.equal(none.ok, false);
  assert.match(none.errors[0], /couldn't find a JSON deck/);
});

test("warns, but does not fail, on very small or very large decks", () => {
  const small = parseDeck(JSON.stringify(deck({ questions: deck().questions.slice(0, 2) })), makeId);
  assert.equal(small.ok, true);
  assert.equal(small.warnings.length, 1);
  const many = Array.from({ length: 101 }, (_, i) => ({ question: "Q" + i, answer: "A" }));
  const big = parseDeck(JSON.stringify(deck({ questions: many })), makeId);
  assert.equal(big.ok, true);
  assert.equal(big.warnings.length, 1);
});

test("buildDeckFile writes exactly the app's schemaVersion 1 shape", () => {
  const r = parseDeck(JSON.stringify(deck({ extra: "x" })), makeId);
  const now = "2026-12-06T10:00:00.000Z";
  const file = buildDeckFile(r.deck, now);
  assert.equal(file.schemaVersion, 1);
  assert.deepEqual(Object.keys(file), [
    "schemaVersion", "id", "title", "passMark", "addedOn", "updatedAt", "questions", "scores",
  ]);
  assert.equal(file.addedOn, now);
  assert.deepEqual(file.scores, []);
  assert.deepEqual(Object.keys(file.questions[0]), ["id", "question", "answer", "hint", "updatedAt"]);
  assert.deepEqual(Object.keys(file.questions[1]), ["id", "question", "answer", "updatedAt"]);
  for (const q of file.questions) assert.equal(q.updatedAt, now);
  assert.equal(deckFileName(file), `deck-${ID1}.json`);
});

test("toImportJson round-trips through parseDeck", () => {
  const r = parseDeck(JSON.stringify(deck()), makeId);
  const again = parseDeck(toImportJson(r.deck), makeId);
  assert.equal(again.ok, true);
  assert.deepEqual(again.deck, r.deck);
});

test("downloadName makes a safe file name", () => {
  assert.equal(downloadName("CSS Flexbox!"), "css-flexbox.json");
  assert.equal(downloadName("???"), "deck.json");
});
