// Pure helpers for the deck maker: read an LLM's answer, validate it, and
// build the file the Mobile Flashcards app syncs. No imports, so it can be
// tested directly with `node --test`.

export type Question = {
  id: string;
  question: string;
  answer: string;
  hint?: string;
};

export type Deck = {
  id: string;
  title: string;
  passMark: number;
  questions: Question[];
};

export type ParseResult =
  | { ok: true; deck: Deck; warnings: string[] }
  | { ok: false; errors: string[] };

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isUuidV4 = (value: unknown): value is string =>
  typeof value === "string" && UUID_V4.test(value);

const straightenQuotes = (text: string) =>
  text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

/** Pull the JSON object out of whatever the chat app produced. */
const extractObject = (input: string): string | null => {
  const text = input.replace(/^﻿/, "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  return text.slice(start, end + 1);
};

const readJson = (
  input: string
): { ok: true; value: unknown } | { ok: false; error: string } => {
  const body = extractObject(input);
  if (!body) {
    return {
      ok: false,
      error:
        "I couldn't find a JSON deck in that text. It should start with { and end with }.",
    };
  }
  try {
    return { ok: true, value: JSON.parse(body) };
  } catch (first) {
    try {
      return { ok: true, value: JSON.parse(straightenQuotes(body)) };
    } catch {
      const reason = first instanceof Error ? first.message : String(first);
      return {
        ok: false,
        error: `That isn't valid JSON (${reason}). Ask the AI to return valid JSON only.`,
      };
    }
  }
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const nonEmptyString = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;

const readPassMark = (raw: unknown): number | null => {
  const n =
    typeof raw === "string" ? Number(raw.trim().replace(/%$/, "")) : raw;
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  const rounded = Math.round(n);
  return rounded >= 1 && rounded <= 100 ? rounded : null;
};

export const MIN_CARDS_WARNING = 5;
export const MAX_CARDS_WARNING = 100;

/**
 * Read and validate a deck. A missing or malformed id is replaced with a
 * fresh UUID v4 (never an error). Everything else that is wrong is reported
 * in plain language, with the card number where it applies.
 */
export const parseDeck = (
  input: string,
  makeId: () => string = () => crypto.randomUUID()
): ParseResult => {
  const read = readJson(input);
  if (!read.ok) return { ok: false, errors: [read.error] };
  const root = read.value;
  if (!isRecord(root)) {
    return { ok: false, errors: ["The JSON must be a single deck object."] };
  }

  const errors: string[] = [];

  if (!nonEmptyString(root.title)) {
    errors.push('"title" is missing or empty. A deck needs a title.');
  }

  const passMark = readPassMark(root.passMark);
  if (passMark === null) {
    errors.push('"passMark" must be a number from 1 to 100.');
  }

  const questions: Question[] = [];
  const seen = new Set<string>();
  const freshId = () => {
    let id = makeId();
    while (seen.has(id)) id = makeId();
    return id;
  };

  if (!Array.isArray(root.questions) || root.questions.length === 0) {
    errors.push('"questions" must be a list with at least one card.');
  } else {
    root.questions.forEach((item: unknown, i: number) => {
      const n = i + 1;
      if (!isRecord(item)) {
        errors.push(`Card ${n} isn't an object with a question and an answer.`);
        return;
      }
      if (!nonEmptyString(item.question)) {
        errors.push(`Card ${n} has no "question" text.`);
      }
      if (!nonEmptyString(item.answer)) {
        errors.push(`Card ${n} has no "answer" text.`);
      }
      const hintGiven = item.hint !== undefined && item.hint !== null;
      if (hintGiven && typeof item.hint !== "string") {
        errors.push(`Card ${n}: "hint" must be text.`);
      }
      const id =
        isUuidV4(item.id) && !seen.has(item.id.toLowerCase())
          ? item.id.toLowerCase()
          : freshId();
      seen.add(id);
      if (nonEmptyString(item.question) && nonEmptyString(item.answer)) {
        const card: Question = { id, question: item.question, answer: item.answer };
        if (typeof item.hint === "string" && item.hint.trim() !== "") {
          card.hint = item.hint;
        }
        questions.push(card);
      }
    });
  }

  if (errors.length > 0 || passMark === null || !nonEmptyString(root.title)) {
    return { ok: false, errors };
  }

  const deckId = isUuidV4(root.id) ? root.id.toLowerCase() : makeId();

  const warnings: string[] = [];
  if (questions.length < MIN_CARDS_WARNING) {
    warnings.push(
      `Only ${questions.length} card${questions.length === 1 ? "" : "s"}. Most decks work better with at least ${MIN_CARDS_WARNING}.`
    );
  } else if (questions.length > MAX_CARDS_WARNING) {
    warnings.push(
      `${questions.length} cards is a lot. Consider splitting it into smaller decks.`
    );
  }

  return {
    ok: true,
    deck: { id: deckId, title: root.title.trim(), passMark, questions },
    warnings,
  };
};

/** The shape the AI prompt asks for. Used for Download and Copy JSON. */
export const toImportJson = (deck: Deck): string =>
  JSON.stringify(
    {
      id: deck.id,
      title: deck.title,
      passMark: deck.passMark,
      questions: deck.questions.map((q) => ({
        id: q.id,
        question: q.question,
        answer: q.answer,
        ...(q.hint ? { hint: q.hint } : {}),
      })),
    },
    null,
    2
  );

export type DeckFile = {
  schemaVersion: 1;
  id: string;
  title: string;
  passMark: number;
  addedOn: string;
  updatedAt: string;
  questions: Array<Question & { updatedAt: string }>;
  scores: never[];
};

/** The file the app reads from its Drive folder (schemaVersion 1). */
export const buildDeckFile = (deck: Deck, nowIso: string): DeckFile => ({
  schemaVersion: 1,
  id: deck.id,
  title: deck.title,
  passMark: deck.passMark,
  addedOn: nowIso,
  updatedAt: nowIso,
  questions: deck.questions.map((q) => ({
    id: q.id,
    question: q.question,
    answer: q.answer,
    ...(q.hint ? { hint: q.hint } : {}),
    updatedAt: nowIso,
  })),
  scores: [],
});

export const deckFileName = (deck: Pick<Deck, "id">): string =>
  `deck-${deck.id}.json`;

/** A friendly download name, e.g. "CSS Flexbox" -> "css-flexbox.json". */
export const downloadName = (title: string): string => {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "deck"}.json`;
};
