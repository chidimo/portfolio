import Link from "next/link";
import { PageHeader } from "components/page-header";
import { getMetadata, myEmail } from "lib/constants";
import { flashcardsPlayUrl } from "lib/applications";

export const metadata = getMetadata({
  title: "Mobile Flashcards",
  path: "/applications/flashcards",
  description:
    "Mobile Flashcards: build flashcard decks, quiz yourself, and track your scores. An Android app by Chidi Orji.",
});

const features = [
  "Create decks and cards (Markdown, code blocks with syntax colours).",
  "Quizzes with pass marks and a scoreboard per deck.",
  "Import decks from a file, or ask an AI chat to make one with the built-in prompt.",
  "Search across all decks and cards; archive decks you are not using.",
  "Export all decks to one backup file and import it back.",
  "Optional sync across devices through your own Google Drive, Dropbox or OneDrive.",
];

const shots = [
  { file: "01-home", alt: "Deck list" },
  { file: "06-deck-cards", alt: "Cards in a deck" },
  { file: "08-quiz-question", alt: "A quiz question" },
  { file: "10-quiz-result", alt: "Quiz result" },
  { file: "11-scores", alt: "Scoreboard for a deck" },
];

const themes = ["light", "dark"] as const;

export default function FlashcardsPage() {
  return (
    <div className="max-w-prose">
      <PageHeader
        kicker="Application"
        title="Mobile Flashcards"
        intro="Build flashcard decks, quiz yourself, and track your scores."
      />

      <a
        href={flashcardsPlayUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block"
      >
        <img
          src="/GetItOnGooglePlay_Badge_Web_color_English.png"
          alt="Get Mobile Flashcards on Google Play"
          width={478}
          height={142}
          className="h-14 w-auto"
        />
      </a>

      <h2 className="mt-12 font-serif text-2xl font-bold">What it does</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
        {features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <h2 className="mt-12 font-serif text-2xl font-bold">Screenshots</h2>
      {themes.map((theme) => (
        <div key={theme} className="mt-5">
          <p className="label mb-3">{theme}</p>
          <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
            {shots.map((s) => (
              <li key={s.file} className="shrink-0">
                <img
                  src={`/images/flashcards/${theme}/${s.file}.jpg`}
                  alt={`${s.alt} (${theme} theme)`}
                  width={540}
                  height={1200}
                  loading="lazy"
                  className="h-72 w-auto border border-rule"
                />
              </li>
            ))}
          </ul>
        </div>
      ))}

      <h2 className="mt-12 font-serif text-2xl font-bold">Your data</h2>
      <p className="mt-4 text-muted">
        Your decks live on your device. Sync is optional and goes to your own
        cloud storage. Nothing is sent to the developer. Read the full{" "}
        <Link href="/applications/flashcards/privacy" className="a-link">
          privacy policy
        </Link>
        .
      </p>

      <h2 className="mt-12 font-serif text-2xl font-bold">Contact</h2>
      <p className="mt-4 text-muted">
        Questions or support requests:{" "}
        <a href={`mailto:${myEmail}`} className="a-link">
          {myEmail}
        </a>
        .
      </p>
    </div>
  );
}
