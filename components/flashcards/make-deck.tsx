"use client";

import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { conversationPrompt, pagePrompt } from "lib/flashcards/prompts";
import { downloadName, parseDeck, toImportJson } from "lib/flashcards/deck";
import { disconnect, DriveError, isSignedIn, sendDeck } from "lib/flashcards/drive";
import { googleClientId } from "lib/flashcards/config";

type Tone = "info" | "success" | "error";
type Status = { tone: Tone; text: string } | null;

const tabs = [
  { id: "page", label: "From a page I read", prompt: pagePrompt },
  { id: "chat", label: "From a conversation", prompt: conversationPrompt },
] as const;

const Step = ({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: ReactNode;
}) => (
  <section className="clip">
    <h2 className="font-serif text-xl font-bold">
      <span className="mr-2 text-accent">{n}.</span>
      {title}
    </h2>
    <div className="mt-4 space-y-4 text-muted">{children}</div>
  </section>
);

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

export const MakeDeck = () => {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("page");
  const [copied, setCopied] = useState<"prompt" | "json" | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const active = tabs.find((t) => t.id === tab) ?? tabs[0];
  const result = useMemo(
    () => (text.trim() ? parseDeck(text) : null),
    [text]
  );
  const deck = result?.ok ? result.deck : null;

  const flashCopied = (what: "prompt" | "json") => {
    setCopied(what);
    setTimeout(() => setCopied(null), 2000);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setText(await file.text());
    setStatus(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const onSend = async () => {
    if (!deck) return;
    setBusy(true);
    setStatus({ tone: "info", text: "Waiting for Google…" });
    try {
      const { created } = await sendDeck(googleClientId, deck);
      setSignedIn(isSignedIn());
      const n = deck.questions.length;
      setStatus({
        tone: "success",
        text: `Sent "${deck.title}" (${n} card${n === 1 ? "" : "s"})${
          created ? "" : ", updating the copy already in your Drive"
        }. Open Mobile Flashcards on your phone; the deck appears after the next sync (it syncs when you open the app, or tap the dot at the top right).`,
      });
    } catch (e) {
      setSignedIn(isSignedIn());
      setStatus({
        tone: e instanceof DriveError && e.kind === "cancelled" ? "info" : "error",
        text: e instanceof Error ? e.message : "Something went wrong. Try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  const onDownload = () => {
    if (!deck) return;
    const url = URL.createObjectURL(
      new Blob([toImportJson(deck)], { type: "application/json" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadName(deck.title);
    a.click();
    URL.revokeObjectURL(url);
  };

  const onCopyJson = async () => {
    if (!deck) return;
    if (await copyText(toImportJson(deck))) flashCopied("json");
    else setStatus({ tone: "error", text: "Couldn't copy. Use Download instead." });
  };

  const toneClass: Record<Tone, string> = {
    info: "text-muted",
    success: "text-success",
    error: "text-danger",
  };

  return (
    <div className="space-y-5">
      <Step n={1} title="Copy the prompt">
        <div role="tablist" aria-label="Prompt type" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="prompt-panel"
              onClick={() => setTab(t.id)}
              className={`rounded-[10px] border px-3 py-1.5 font-sans text-xs font-semibold ${
                tab === t.id
                  ? "border-accent bg-raised text-ink"
                  : "border-rule text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div id="prompt-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`}>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-[10px] border border-rule bg-raised p-3 font-mono text-xs leading-relaxed text-ink">
            {active.prompt}
          </pre>
        </div>
        <button
          type="button"
          className="btn btn-fill"
          onClick={async () => {
            if (await copyText(active.prompt)) flashCopied("prompt");
          }}
        >
          {copied === "prompt" ? "Copied" : "Copy prompt"}
        </button>
      </Step>

      <Step n={2} title="Paste it into your AI chat">
        <p>
          Paste the page&rsquo;s text, or its link if your AI can open links.
          Ask it to attach the result as a <code>.json</code> file or paste it
          in a code block.
        </p>
      </Step>

      <Step n={3} title="Paste the result here">
        <label htmlFor="deck-json" className="block text-sm text-ink">
          The AI&rsquo;s answer (JSON)
        </label>
        <textarea
          id="deck-json"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setStatus(null);
          }}
          rows={10}
          spellCheck={false}
          placeholder='{"title": "…", "passMark": 70, "questions": [ … ]}'
          className="w-full rounded-[10px] border border-rule bg-card p-3 font-mono text-xs text-ink placeholder:text-faint"
        />
        <div>
          <input
            ref={fileInput}
            id="deck-file"
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <label
            htmlFor="deck-file"
            className="btn btn-line cursor-pointer has-[:focus-visible]:outline"
          >
            Choose file
          </label>
        </div>
      </Step>

      <Step n={4} title="Preview and send">
        {!result ? (
          <p>Your deck will show up here once you paste it.</p>
        ) : result.ok ? (
          <div className="space-y-3">
            <p className="font-serif text-lg font-bold text-ink">
              {result.deck.title}
            </p>
            <p>
              {result.deck.questions.length} card
              {result.deck.questions.length === 1 ? "" : "s"} · pass mark{" "}
              {result.deck.passMark}%
            </p>
            <ol className="list-decimal space-y-1 pl-5">
              {result.deck.questions.slice(0, 3).map((q) => (
                <li key={q.id} className="whitespace-pre-line break-words">
                  {q.question}
                </li>
              ))}
            </ol>
            {result.warnings.map((w) => (
              <p key={w} className="text-ink">
                Heads up: {w}
              </p>
            ))}
          </div>
        ) : (
          <div role="alert" className="space-y-2 text-danger">
            <p className="font-semibold">This deck can&rsquo;t be used yet:</p>
            <ul className="list-disc space-y-1 pl-5">
              {result.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-fill disabled:opacity-50"
            disabled={!deck || busy || !googleClientId}
            onClick={onSend}
          >
            {busy ? "Sending…" : "Send to my app"}
          </button>
          <button
            type="button"
            className="btn btn-line disabled:opacity-50"
            disabled={!deck}
            onClick={onDownload}
          >
            Download .json
          </button>
          <button
            type="button"
            className="btn btn-line disabled:opacity-50"
            disabled={!deck}
            onClick={onCopyJson}
          >
            {copied === "json" ? "Copied" : "Copy JSON"}
          </button>
        </div>

        {!googleClientId ? (
          <p className="text-sm">
            Sending to Google Drive isn&rsquo;t switched on for this site yet.
            Download or copy the JSON and import it in the app instead (menu →
            Import deck).
          </p>
        ) : (
          <p className="text-sm">
            Sending signs you in with Google and saves the deck to the
            app&rsquo;s hidden folder in your own Drive. Nothing is sent to
            the developer, and the pasted text never leaves your browser.
          </p>
        )}

        <div aria-live="polite" className="min-h-6">
          {status ? (
            <p className={`text-sm font-semibold ${toneClass[status.tone]}`}>
              {status.text}
            </p>
          ) : null}
        </div>

        {signedIn ? (
          <button
            type="button"
            className="a-link text-sm"
            onClick={() => {
              disconnect();
              setSignedIn(false);
              setStatus({ tone: "info", text: "Disconnected from Google." });
            }}
          >
            Disconnect Google
          </button>
        ) : null}
      </Step>
    </div>
  );
};
